import path from 'node:path'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import {
  defineEventHandler,
  readMultipartFormData,
  getHeader,
  createError
} from 'h3'

import {
  adminSession,
  adminPasswordVersion,
  assertSameOrigin
} from '../utils/adminSecurity.js'

const execFileAsync = promisify(execFile)
const MAX_SIZE = 10 * 1024 * 1024

const WEBP_BIN =
  '/home/hima/tools/libwebp-1.6.0-linux-x86-64/bin/cwebp'

function imageExtension(data) {
  if (
    data.length >= 8 &&
    data.subarray(0, 8).equals(
      Buffer.from('89504e470d0a1a0a', 'hex')
    )
  ) return '.png'

  if (
    data.length >= 3 &&
    data[0] === 0xff &&
    data[1] === 0xd8 &&
    data[2] === 0xff
  ) return '.jpg'

  if (
    data.length >= 12 &&
    data.toString('ascii', 0, 4) === 'RIFF' &&
    data.toString('ascii', 8, 12) === 'WEBP'
  ) return '.webp'

  return null
}

export default defineEventHandler(async (event) => {
  // Дополнительная проверка авторизации прямо в загрузчике.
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

  const contentLength = Number(getHeader(event, 'content-length') || 0)
  if (contentLength > MAX_SIZE + 65536) {
    throw createError({ statusCode: 413 })
  }

  const parts = await readMultipartFormData(event)

  const file = parts?.find(
    part => part.name === 'image' && part.filename && part.data
  )

  if (!file) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Файл не передан'
    })
  }

  if (file.data.length > MAX_SIZE) {
    throw createError({
      statusCode: 413,
      statusMessage: 'Максимальный размер — 10 МБ'
    })
  }

  const ext = imageExtension(file.data)

  if (!ext) {
    throw createError({
      statusCode: 415,
      statusMessage: 'Разрешены PNG, JPEG и WebP'
    })
  }

  const destination = parts.find(
    part => part.name === 'destination'
  )?.data.toString('utf8').trim() || 'uploads'

  if (!['products', 'uploads'].includes(destination)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Недопустимый каталог'
    })
  }

  const directory = destination === 'products'
    ? path.join(process.cwd(), 'public/images/products')
    : path.join(process.cwd(), 'public/uploads')

  const originalName = path.parse(file.filename).name

  const safeName = originalName
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^\.+/, '')
    .slice(0, 70) || 'image'

  const unique = `${Date.now()}-${randomBytes(4).toString('hex')}`
  const fileName = `${safeName}-${unique}${ext}`
  const filePath = path.join(directory, fileName)

  const previewName = `${safeName}-${unique}.webp`
  const previewPath = path.join(directory, 'previews', previewName)

  await fs.mkdir(directory, { recursive: true })

  try {
    await fs.writeFile(filePath, file.data, { flag: 'wx' })

    if (destination === 'products' && ext !== '.webp') {
      await fs.mkdir(
        path.join(directory, 'previews'),
        { recursive: true }
      )

      await execFileAsync(WEBP_BIN, [
        '-q', '85',
        '-m', '6',
        '-mt',
        '-resize', '800', '0',
        filePath,
        '-o', previewPath
      ], {
        timeout: 60000,
        maxBuffer: 1024 * 1024
      })
    }
  } catch (error) {
    await fs.rm(filePath, { force: true }).catch(() => {})
    await fs.rm(previewPath, { force: true }).catch(() => {})

    console.error('Ошибка загрузки изображения:', error)

    throw createError({
      statusCode: 500,
      statusMessage: 'Не удалось сохранить изображение'
    })
  }

  const category = destination === 'products'
    ? 'products'
    : 'uploads'

  const baseURL = `/api/media/${category}`

  return {
    success: true,
    url: `${baseURL}/${encodeURIComponent(fileName)}`,
    previewUrl:
      destination === 'products' && ext !== '.webp'
        ? `${baseURL}/previews/${encodeURIComponent(previewName)}`
        : null
  }
})
