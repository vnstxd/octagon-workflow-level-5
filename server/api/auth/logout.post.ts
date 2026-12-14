import { clearWorkflowSession } from '../../utils/session'
export default defineEventHandler(async event => {
  await clearWorkflowSession(event)
  setResponseStatus(event, 204)
})

