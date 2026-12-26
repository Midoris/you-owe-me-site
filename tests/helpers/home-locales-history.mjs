// Older SEO and JA/ES tests pin the complete HTML at their respective releases.
// Invert just the homepage edits on those five paths. Unrecognized bytes, paths
// and the runtime/functional readers must always see the unmodified input.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const deltas = JSON.parse(readFileSync(new URL('../fixtures/home-locales-history.json', import.meta.url), 'utf8'))
const hash = value => createHash('sha256').update(value).digest('hex')

export function beforeHomeRefresh(source, file) {
  const delta = deltas[file]
  if (!delta || hash(source) !== delta.current) return source
  const current = Buffer.from(source)
  const chunks = []
  let cursor = 0
  // Ordered UTF-8 byte offsets, length of new text and the previous fragment.
  for (const [offset, length, previous] of delta.edits) {
    assert.ok(cursor <= offset && offset + length <= current.length && length < current.length)
    chunks.push(current.subarray(cursor, offset), Buffer.from(previous))
    cursor = offset + length
  }
  const parent = Buffer.concat([...chunks, current.subarray(cursor)])
  assert.equal(hash(parent), delta.parent, file + ' exact homepage parent')
  return Buffer.isBuffer(source) ? parent : parent.toString('utf8')
}
