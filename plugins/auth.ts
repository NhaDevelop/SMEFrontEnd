export default defineNuxtPlugin(async (nuxtApp) => {
  const authStore = useAuthStore()

  // Fast server-side / client-side hydration via cookies
  const token = useCookie('irip_access_token')
  if (token.value) {
    // Hydrate the user store from the existing session
    await authStore.fetchUser()

    // ── Proactive token refresh timer ────────────────────────────────────
    // Read expires_in from localStorage (saved at login) and schedule a
    // silent refresh 5 minutes before expiry so users never hit a 401.
    if (process.client) {
      const scheduleRefresh = (expiresInSeconds: number) => {
        const refreshInMs = Math.max((expiresInSeconds - 5 * 60) * 1000, 10_000)
        console.info(`[Auth] Proactive refresh scheduled in ${Math.round(refreshInMs / 60000)} min.`)

        setTimeout(async () => {
          const stillLoggedIn = !!useCookie('irip_access_token').value
          if (!stillLoggedIn) return

          const refreshed = await authStore.refreshToken()
          if (refreshed) {
            // Reschedule for the next cycle using default TTL (1 hour)
            scheduleRefresh(expiresInSeconds)
          }
        }, refreshInMs)
      }

      // Backend returns expires_in (seconds) in the login response.
      // We store it so the plugin can use it on subsequent page loads.
      const storedExpiry = typeof localStorage !== 'undefined'
        ? Number(localStorage.getItem('irip_token_expires_in'))
        : 0

      if (storedExpiry > 0) {
        scheduleRefresh(storedExpiry)
      }
    }
  }
})
