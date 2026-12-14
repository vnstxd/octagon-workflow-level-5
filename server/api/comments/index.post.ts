import { z } from 'zod'
import { sessionUser } from '../../utils/session'
import { addComment, requestId } from '../../utils/workflow'
const input = z.object({ requestId: z.number().int().positive(), body: z.string().trim().min(1).max(1000), submissionKey: z.uuid().optional() })

export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  const parsed = input.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400 })
  setResponseStatus(event,201)
  return addComment(user,requestId(parsed.data.requestId),parsed.data.body,parsed.data.submissionKey)
})

