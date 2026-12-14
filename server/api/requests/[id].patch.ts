import { sessionUser } from '../../utils/session'
import { requestId, changes, updateRequest } from '../../utils/workflow'

export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  const body = await readBody(event)
  const parsed = changes.safeParse(body)
  if (!parsed.success) throw createError({ statusCode: 400, data: parsed.error.flatten() })
  if (process.env.NODE_ENV === 'development' && (body.simulate === 409 || body.simulate === 500)) {
    throw createError({ statusCode: body.simulate })
  }
  return updateRequest(user, requestId(getRouterParam(event,'id')), parsed.data)
})
