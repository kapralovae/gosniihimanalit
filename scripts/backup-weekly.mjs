
import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const root = path.resolve(import.meta.dirname, '..')
const backupDir = '/home/hima/backups/snapshots'
const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
const snapshot = path.join(backupDir, timestamp)
const working = `${snapshot}.incomplete`

const directories = [
  'public/images/products',
  'public/uploads',
  'public/books',
  'public/models'
]

function listSnapshots() {
  return fs.readdirSync(backupDir, { withFileTypes: true })
    .filter(e => e.isDirectory() &&
      /^\d{4}-\d{2}-\d{2}T.*Z$/.test(e.name))
    .map(e => e.name)
    .sort()
}

fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 })
fs.chmodSync(backupDir, 0o700)

if (fs.existsSync(working)) {
  throw new Error(`Незавершённый снимок уже существует: ${working}`)
}

const previous = listSnapshots().at(-1)
const previousPath = previous ? path.join(backupDir, previous) : null

try {
  fs.mkdirSync(working, { recursive: true, mode: 0o700 })

  console.log('Копирование файлов...')

  for (const dir of directories) {
    const source = path.join(root, dir)
    if (!fs.existsSync(source)) {
      throw new Error(`Отсутствует каталог: ${source}`)
    }

    const destination = path.join(working, dir)
    fs.mkdirSync(destination, { recursive: true })

    const args = [
      '-a',
      '--no-owner',
      '--no-group'
    ]

    if (previousPath) {
      args.push(
        '--link-dest=' + path.join(previousPath, dir)
      )
    }

    args.push(source + '/', destination + '/')
    execFileSync('rsync', args, { stdio: 'inherit' })
  }

  console.log('Создание резервной копии SQLite...')

  const db = new Database(
    path.join(root, 'data/database.sqlite'),
    { readonly: true, fileMustExist: true }
  )

  try {
    await db.backup(path.join(working, 'database.sqlite'))
  } finally {
    db.close()
  }

  const checkDb = new Database(path.join(working, 'database.sqlite'), {
    readonly: true,
    fileMustExist: true
  })

  try {
    if (checkDb.pragma('integrity_check', { simple: true }) !== 'ok') {
      throw new Error('Проверка резервной копии SQLite не пройдена')
    }
  } finally {
    checkDb.close()
  }

  if (!fs.existsSync(path.join(root, '.env'))) {
    throw new Error('Файл .env отсутствует')
  }

  fs.copyFileSync(
    path.join(root, '.env'),
    path.join(working, '.env')
  )

  fs.chmodSync(path.join(working, '.env'), 0o600)

  // Снимок становится доступным только после успешного завершения.
  fs.renameSync(working, snapshot)

  console.log(`Снимок создан: ${snapshot}`)

  const snapshots = listSnapshots()

  // Храним последние восемь завершённых снимков.
  for (const old of snapshots.slice(0, -8)) {
    const oldPath = path.join(backupDir, old)
    fs.rmSync(oldPath, { recursive: true, force: true })
    console.log(`Удалён старый снимок: ${old}`)
  }

  console.log('Резервное копирование завершено успешно')
} catch (error) {
  console.error('Ошибка:', error.message)
  process.exitCode = 1
}


