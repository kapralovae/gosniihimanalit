import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import {
  defineEventHandler,
  getRequestURL,
  createError,
  setHeader,
  sendStream
} from 'h3'

const mimeTypes = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
}

export default defineEventHandler(async (event) => {
  const pathname = getRequestURL(event).pathname

  const match = pathname.match(
    /^\/api\/media\/(products|uploads)\/(?:(previews)\/)?([^/]+)$/
  )

  if (!match) {
    throw createError({ statusCode: 404 })
  }

  const [, category, preview, rawName] = match

  if (preview && category !== 'products') {
    throw createError({ statusCode: 404 })
  }

  let name

  try {
    name = decodeURIComponent(rawName)
  } catch {
    throw createError({ statusCode: 400 })
  }

  if (
    name === '.' ||
    name === '..' ||
    !/^[\p{L}\p{N}._-]{1,180}$/u.test(name)
  ) {
    throw createError({ statusCode: 400 })
  }

  const ext = path.extname(name).toLowerCase()
  const mime = mimeTypes[ext]

  if (!mime) {
    throw createError({ statusCode: 404 })
  }

  const directory = category === 'products'
    ? path.join(process.cwd(), 'public/images/products')
    : path.join(process.cwd(), 'public/uploads')

  const filePath = path.join(
    directory,
    ...(preview ? ['previews'] : []),
    name
  )

  const stat = await fsp.stat(filePath).catch(() => null)

  if (!stat?.isFile()) {
    throw createError({ statusCode: 404 })
  }

  setHeader(event, 'Content-Type', mime)
  setHeader(event, 'Content-Length', String(stat.size))
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
  setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')

  return sendStream(event, fs.createReadStream(filePath))
})
