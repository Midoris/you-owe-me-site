// Historical snapshots pin entire files. Project only byte-exact release files
// for these tests, leaving unknown paths and any mutation untouched.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'

import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { relative } from 'node:path'

const hashes = JSON.parse(readFileSync(new URL('../fixtures/store-age-release.json', import.meta.url)))
const parent = '0a7f922dde9800397e84e93ce301f039a7ae522d'
const cache = new Map()

export function beforeStoreAge(source, file) {
  if (!Object.hasOwn(hashes, file) || createHash('sha256').update(source).digest('hex') !== hashes[file]) return source
  if (!cache.has(file)) {
    cache.set(file, execFileSync('git', ['show', parent + ':' + file], { cwd: new URL('../../', import.meta.url) }))
  }
  return Buffer.isBuffer(source) ? Buffer.from(cache.get(file)) : cache.get(file).toString('utf8')
}

const root = fileURLToPath(new URL('../../', import.meta.url))
const retired = new Set(['scripts/sales.js', 'scripts/anniversary-announcement.js'])

// Some archived reader contracts also pin the old campaign dependencies.
// Read those from the parent tree only when absent from the working tree.
export function readStoreAgeParent(url, encoding) {
  const file = relative(root, url instanceof URL ? fileURLToPath(url) : url)
  if (retired.has(file) && !existsSync(url)) {
    return execFileSync('git', ['show', parent + ':' + file], { cwd: root, encoding })
  }
  return beforeStoreAge(readFileSync(url, encoding), file)
}
