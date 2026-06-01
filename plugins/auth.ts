export default defineNuxtPlugin(() => {
  const authStore = useAuthStore()
  const token = useCookie('irip_access_token')

  if (!token.value) {
    return
  }

  // Show UI immediately from cache; refresh profile in the background.
  authStore.hydrateFromStorage()

  if (import.meta.client) {
    void authStore.fetchUser({ silent: true })
  }
})
