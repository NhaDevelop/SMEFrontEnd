import { navigateTo } from 'nuxt/app'
import { useAuthStore } from '~/stores/auth.store'

/** Restore cached user from localStorage before route guards run. */
export function hydrateAuthFromStorage(): void {
  useAuthStore().hydrateFromStorage()
}

export function hasAuthToken(): boolean {
  return !!useCookie('irip_access_token').value
}

/**
 * Redirect to home when there is no session.
 * Uses cached user + cookie so refresh does not wait on /auth/profile.
 */
export function requireAuthSession(): ReturnType<typeof navigateTo> | void {
  hydrateAuthFromStorage()
  const auth = useAuthStore()

  if (auth.user || hasAuthToken()) {
    return
  }

  return navigateTo('/')
}

export function requireRole(role: 'ADMIN' | 'SME' | 'INVESTOR'): ReturnType<typeof navigateTo> | void {
  const redirect = requireAuthSession()
  if (redirect) return redirect

  const auth = useAuthStore()
  const userRole = auth.role?.trim()

  if (userRole !== role) {
    return navigateTo('/')
  }
}
