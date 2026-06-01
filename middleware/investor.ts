import { requireRole } from '~/utils/auth-guard'

export default defineNuxtRouteMiddleware(() => {
  return requireRole('INVESTOR')
})
