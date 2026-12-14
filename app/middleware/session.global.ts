import type { SessionUser } from '#shared/types/api'

export default defineNuxtRouteMiddleware(async (to, from) => {
  if (to.path === '/' || to.path === '/login') return
  const user = useState<SessionUser | null>('workflow-user', () => null)
  if (import.meta.client && to.path === from.path && user.value) return
  try {
    user.value = await useRequestFetch()<SessionUser>('/api/auth/session')
  } catch {
    user.value = null
    return navigateTo('/login')
  }
})

