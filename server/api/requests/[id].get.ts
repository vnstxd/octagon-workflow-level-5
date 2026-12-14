import { sessionUser } from '../../utils/session'
import { requestId, requireRequest } from '../../utils/workflow'

export default defineEventHandler(async event =>
  requireRequest(await sessionUser(event), requestId(getRouterParam(event,'id'))),
)
