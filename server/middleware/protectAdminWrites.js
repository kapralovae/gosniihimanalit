import {
  defineEventHandler,
  getMethod,
  getRequestURL,
  createError
} from 'h3'

import {
  adminSession,
  adminPasswordVersion,
  assertSameOrigin
} from '../utils/adminSecurity.js'

const adminAPI =
  /^\/api\/(?:products|arenda|books|models-3d|carousel|contacts|vacancies)(?:\/|$)/

const uploadAPI =
  /^\/api\/upload(?:-book|-model)?$/

const writeMethods = new Set([
  'POST', 'PUT', 'PATCH', 'DELETE'
])

export default defineEventHandler(async (event) => {
  if (!writeMethods.has(getMethod(event))) return

  const path = getRequestURL(event).pathname

  if (!adminAPI.test(path) && !uploadAPI.test(path)) {
    return
  }

  assertSameOrigin(event)

  const session = await adminSession(event)

  if (
    session.data?.admin !== true ||
    session.data?.version !== adminPasswordVersion()
  ) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Admin authentication required'
    })
  }
})
