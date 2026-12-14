import { canTransition } from '../../shared/utils/status'
import { z } from 'zod'
import type { ApiRequest, SessionUser } from '../../shared/types/api'
import { priorities, statuses } from '../../shared/utils/requests'
import { db } from './database'

const visible = "(($1 = 'Client' AND r.owner_id = $2) OR ($1 = 'Agent' AND r.assignee_id = $2) OR $1 IN ('Operator','Admin'))"
const projection = `r.id,r.title,r.description,r.status,r.priority,r.created_on::text AS date,
  owner.name AS author,coalesce(assignee.name,'') AS assignee,
  ARRAY(SELECT body FROM comments WHERE request_id=r.id ORDER BY id) AS comments`
const from = `FROM workflow_requests r JOIN workflow_users owner ON owner.id=r.owner_id
  LEFT JOIN workflow_users assignee ON assignee.id=r.assignee_id`
export const requestInput = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(3000),
  priority: z.enum(priorities).default('Обычный'),
})
export const changes = z.discriminatedUnion('field', [
  z.object({ field: z.literal('priority'), value: z.enum(priorities) }),
  z.object({ field: z.literal('status'), value: z.enum(statuses) }),
  z.object({ field: z.literal('assignee'), value: z.string().trim().max(120) }),
  z.object({ field: z.literal('comment'), value: z.string().trim().min(1).max(1000), submissionKey: z.uuid().optional() }),
])
export function requestId(value: unknown) {
  const id = z.coerce.number().int().min(1).max(2147483647).safeParse(value)
  if (!id.success) throw createError({ statusCode: 400 })
  return id.data
}
export async function visibleRequests(user: SessionUser, id?: number) {
  const { rows } = await (await db()).query<ApiRequest>(
    `SELECT ${projection} ${from} WHERE ${visible}${id === undefined ? '' : ' AND r.id=$3'} ORDER BY r.id`,
    id === undefined ? [user.role, user.id] : [user.role, user.id, id])
  return rows
}
export async function requireRequest(user: SessionUser, id: number) {
  const [item] = await visibleRequests(user, id)
  if (!item) throw createError({ statusCode: 404 })
  return item
}
export async function addComment(user: SessionUser, id: number, body: string, submissionKey?: string) {
  const database = await db()
  await database.query(`INSERT INTO comments(request_id,author_id,body,submission_key)
    SELECT r.id,$2,$4,$5 FROM workflow_requests r WHERE ${visible} AND r.id=$3
    ON CONFLICT (request_id,author_id,submission_key) DO NOTHING`,
    [user.role,user.id,id,body,submissionKey ?? null])
  return requireRequest(user,id)
}
export async function updateRequest(user: SessionUser, id: number, change: z.infer<typeof changes>) {
  const item = await requireRequest(user,id)
  if (change.field === 'comment') return addComment(user,id,change.value,change.submissionKey)
  if (user.role === 'Client' || (user.role === 'Agent' && change.field !== 'status')) {
    throw createError({ statusCode: 403 })
  }
  const database = await db()
  let updated
  if (change.field === 'status') {
    if (!canTransition(item.status, change.value)) throw createError({ statusCode: 409 })
    updated = await database.query(`UPDATE workflow_requests r SET status=$4
      WHERE ${visible} AND r.id=$3 AND r.status=$5 RETURNING r.id`, [user.role,user.id,id,change.value,item.status])
  } else if (change.field === 'priority') {
    updated = await database.query(`UPDATE workflow_requests r SET priority=$4
      WHERE ${visible} AND r.id=$3 RETURNING r.id`, [user.role,user.id,id,change.value])
  } else {
    updated = await database.query(`UPDATE workflow_requests r SET assignee_id=(
      SELECT id FROM workflow_users WHERE active AND role='Agent' AND name=$4 ORDER BY id LIMIT 1
    ) WHERE ${visible} AND r.id=$3 AND ($4='' OR EXISTS (
      SELECT 1 FROM workflow_users WHERE active AND role='Agent' AND name=$4
    )) RETURNING r.id`, [user.role,user.id,id,change.value])
  }
  if (!updated.rows.length) throw createError({ statusCode: 409 })
  return requireRequest(user,id)
}

