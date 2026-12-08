import { createHash, scryptSync, timingSafeEqual } from 'node:crypto'
import { useSession, createError, getHeader } from 'h3'

export function adminPasswordVersion() {
  return createHash('sha256')
    .update(process.env.ADMIN_PASSWORD_HASH || '')
    .digest('hex')
    .slice(0, 24)
}

export function verifyAdminPassword(value) {
  const [saltHex, hashHex] =
    (process.env.ADMIN_PASSWORD_HASH || '').split(':')

  if (!saltHex || !hashHex ||
      typeof value !== 'string' || value.length > 256) {
    return false
  }

  const expected = Buffer.from(hashHex, 'hex')
  if (expected.length !== 32) return false

  const actual = scryptSync(
    value,
    Buffer.from(saltHex, 'hex'),
    32
  )

  return timingSafeEqual(actual, expected)
}

export async function adminSession(event) {
  const secret = process.env.ADMIN_SESSION_SECRET

  if (!secret || secret.length < 32) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Admin session is not configured'
    })
  }

  return useSession(event, {
    name: 'hima_admin',
    password: secret,
    maxAge: 8 * 60 * 60,
    cookie: {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    }
  })
}

export function assertSameOrigin(event) {
  const origin = getHeader(event, 'origin')
  if (!origin) return

  const host = getHeader(event, 'host')

  try {
    const url = new URL(origin)

    if (
      ['http:', 'https:'].includes(url.protocol) &&
      url.host === host
    ) return
  } catch {}

  throw createError({
    statusCode: 403,
    statusMessage: 'Forbidden origin'
  })
}
