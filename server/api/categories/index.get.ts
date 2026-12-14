import { db } from '../../utils/database'
import { sessionUser } from '../../utils/session'
import type { DirectoryEntry } from '../../../shared/types/api'
export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  if (user.role === 'Client') return []
  return (await (await db()).query<DirectoryEntry>('SELECT id,name FROM categories ORDER BY id')).rows
})
