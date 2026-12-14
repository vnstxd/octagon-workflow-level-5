import { db } from '../../utils/database'
import { sessionUser } from '../../utils/session'
import { requestInput, requireRequest } from '../../utils/workflow'

export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  if (user.role === 'Agent') throw createError({ statusCode: 403 })
  const body = requestInput.safeParse(await readBody(event))
  if (!body.success) throw createError({ statusCode: 400, data: body.error.flatten() })
  const { title, description, priority } = body.data
  const { rows } = await (await db()).query<{ id: number }>(
    'INSERT INTO workflow_requests(owner_id,title,description,status,priority) VALUES ($1,$2,$3,$4,$5) RETURNING id',
    [user.id,title,description,'Новая',priority])
  setResponseStatus(event,201)
  return requireRequest(user,rows[0]!.id)
})
