import {
  defineEventHandler,
  getMethod,
  readBody,
  createError,
  getHeader,
  setHeader
} from 'h3'

import { isIP } from 'node:net'

import {
  adminSession,
  adminPasswordVersion,
  verifyAdminPassword,
  assertSameOrigin
} from '../../utils/adminSecurity.js'

const MAX_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000
const BLOCK_MS = 15 * 60 * 1000

// Счётчик хранится в памяти процесса Nuxt.
const attempts = new Map()

function clientIP(event) {
  const remote = (
    event.node.req.socket.remoteAddress || ''
  ).replace(/^::ffff:/, '')

  // Nginx передаёт реальный IP.
  // Доверяем заголовку только от локального прокси.
  if (remote === '127.0.0.1' || remote === '::1') {
    const forwarded = getHeader(event, 'x-real-ip')
    if (forwarded && isIP(forwarded)) {
      return forwarded
    }
  }

  return remote || 'unknown'
}

function checkLimit(event, ip) {
  const now = Date.now()
  const state = attempts.get(ip)

  if (!state) return

  if (state.blockedUntil > now) {
    setHeader(
      event,
      'Retry-After',
      String(Math.ceil((state.blockedUntil - now) / 1000))
    )

    throw createError({
      statusCode: 429,
      statusMessage: 'Too many login attempts'
    })
  }

  // После окончания окна или блокировки начинаем заново.
  if (
    state.blockedUntil ||
    now - state.firstFailure >= WINDOW_MS
  ) {
    attempts.delete(ip)
  }
}

function registerFailure(event, ip) {
  const now = Date.now()
  let state = attempts.get(ip)

  if (!state || now - state.firstFailure >= WINDOW_MS) {
    state = {
      count: 0,
      firstFailure: now,
      blockedUntil: 0
    }
  }

  state.count += 1

  if (state.count >= MAX_ATTEMPTS) {
    state.blockedUntil = now + BLOCK_MS
  }

  attempts.set(ip, state)

  // Удаляем устаревшие записи при накоплении большого числа IP.
  if (attempts.size > 5000) {
    for (const [key, value] of attempts) {
      const expires = value.blockedUntil ||
        value.firstFailure + WINDOW_MS

      if (expires <= now) attempts.delete(key)
    }
  }

  if (state.blockedUntil > now) {
    setHeader(event, 'Retry-After', String(BLOCK_MS / 1000))

    throw createError({
      statusCode: 429,
      statusMessage: 'Too many login attempts'
    })
  }
}

export default defineEventHandler(async (event) => {
  const method = getMethod(event)
  const session = await adminSession(event)

  const authenticated =
    session.data?.admin === true &&
    session.data?.version === adminPasswordVersion()

  if (method === 'GET') {
    return { authenticated }
  }

  assertSameOrigin(event)

  if (method === 'DELETE') {
    await session.clear()
    return { authenticated: false }
  }

  if (method === 'POST') {
    const ip = clientIP(event)

    checkLimit(event, ip)

    const body = await readBody(event)

    if (!verifyAdminPassword(body?.password)) {
      registerFailure(event, ip)

      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid credentials'
      })
    }

    // Успешный вход сбрасывает счётчик.
    attempts.delete(ip)

    await session.update({
      admin: true,
      version: adminPasswordVersion()
    })

    return { authenticated: true }
  }

  throw createError({
    statusCode: 405,
    statusMessage: 'Method not allowed'
  })
})
