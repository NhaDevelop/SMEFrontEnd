export const useApi = () => {
  const config = useRuntimeConfig()
  
  return $fetch.create({
    baseURL: config.public.apiBase,
    onRequest({ options }: any) {
      // Ensure headers exist
      options.headers = options.headers || {}
      
      // Use a consistent way to set headers that works with both plain objects and Headers objects
      const setHeader = (name: string, value: string) => {
        if (options.headers instanceof Headers) {
          options.headers.set(name, value)
        } else {
          options.headers[name] = value
        }
      }

      setHeader('Accept', 'application/json')
      
      // Inject Authorization token if it exists
      const token = useCookie('irip_access_token').value || (typeof localStorage !== 'undefined' ? localStorage.getItem('irip_access_token') : null)
      
      if (token) {
        setHeader('Authorization', `Bearer ${token}`)
      } else {
        console.warn(`[useApi] No token found for request: ${options.url}`)
      }
    },
    onResponse({ response, options }) {
      // Centrally handle the new backend response structure where data is wrapped in a 'data' property
      // BUT, do not unwrap if it looks like a paginated response (has total or current_page)
      // as the store needs that metadata for pagination to work.
      const isPaginated = response._data && typeof response._data === 'object' && 
                         ('current_page' in response._data || 'total' in response._data);

      const hasDataWrapper = response._data && typeof response._data === 'object' && 
                            'success' in response._data && 'data' in response._data;

      // ----- GLOBAL TOAST INJECTION (SUCCESS) -----
      // Only auto-toast on POST, PUT, DELETE, PATCH to prevent spam on every GET page load
      // Individual requests can pass { noToast: true } to silence this.
      if (
        process.client && 
        response._data?.message && 
        response._data?.success === true &&
        options.method && options.method.toUpperCase() !== 'GET' &&
        !(options as any).noToast
      ) {
        const { success } = useToast()
        success(response._data.message)
      }

      if (hasDataWrapper && !isPaginated) {
        response._data = response._data.data
      }
    },
    async onResponseError({ response, options, request }) {
      const reqUrl = request?.toString() || response.url || ''

      // ----- GLOBAL TOAST INJECTION (ERRORS) -----
      if (process.client && (options as any).ignoreErrors !== true) {
        const { error } = useToast()
        const errMsg = response._data?.message
          || response._data?.error
          || 'An unexpected error occurred. Please try again.'

        // Don't toast 401 — we handle it silently below
        if (response.status !== 401) {
          error(errMsg)
        }
      }

      // Log for debugging
      console.error(`[API Error] ${response.status} ${reqUrl}`, {
        data: response._data,
        method: options.method,
        headers: options.headers,
      })

      // ── Auto-refresh on 401 ──────────────────────────────────────────────
      // Skip for login/refresh endpoints to prevent infinite loops
      const isAuthEndpoint = reqUrl.includes('/auth/login') || reqUrl.includes('/auth/refresh')

      if (response.status === 401 && !isAuthEndpoint && process.client) {
        console.warn('[useApi] 401 received — attempting silent token refresh...')

        const { useAuthStore } = await import('~/stores/auth.store')
        const authStore = useAuthStore()
        const refreshed = await authStore.refreshToken()

        if (refreshed) {
          // Retry the original request with the new token
          const newToken = useCookie('irip_access_token').value
            ?? (typeof localStorage !== 'undefined' ? localStorage.getItem('irip_access_token') : null)

          console.info('[useApi] Refresh succeeded — retrying original request.')

          // Re-issue with updated Authorization header
          try {
            const retryHeaders: Record<string, string> = {
              'Accept': 'application/json',
              ...(newToken ? { 'Authorization': `Bearer ${newToken}` } : {})
            }
            type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS' | 'CONNECT' | 'TRACE'
            const retried = await $fetch(request as string, {
              ...options,
              method: (options.method?.toUpperCase() ?? 'GET') as HttpMethod,
              headers: retryHeaders,
            })
            // Overwrite the failed response data with the successful retry
            response._data = retried
            return
          } catch (retryErr) {
            console.error('[useApi] Retry after refresh also failed.', retryErr)
          }
        }

        // Refresh failed — clear session and redirect
        console.warn('[useApi] Refresh failed — clearing session and redirecting to login.')
        const cookie = useCookie('irip_access_token')
        cookie.value = null
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem('irip_access_token')
          localStorage.removeItem('irip_user_data')
        }
        window.location.href = '/login'
      }
    }
  })
}
