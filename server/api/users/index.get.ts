import { db } from '../../utils/database'
import { sessionUser } from '../../utils/session'
import type { DirectoryEntry } from '../../../shared/types/api'
export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  if (user.role !== 'Operator' && user.role !== 'Admin') return []
  return (await (await db()).query<DirectoryEntry>("SELECT id,name FROM workflow_users WHERE active AND role='Agent' ORDER BY name")).rows
})
