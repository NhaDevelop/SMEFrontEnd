import { requireAuthSession } from '~/utils/auth-guard'

export default defineNuxtRouteMiddleware(() => {
  return requireAuthSession()
})
