import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { beforeHomeRefresh } from '../tests/helpers/home-locales-history.mjs'

const root = new URL('../', import.meta.url)
const parent = '56d82359646896d35ae37922226ed546c844d07e'
for (const file of ['index.html', 'de/index.html', 'pl/index.html', 'ja/index.html', 'es/index.html']) {
  test(file + ' preserves prior SEO inputs and only projects the exact localized refresh', () => {
    const old = execFileSync('git', ['show', parent + ':' + file], { cwd: root, encoding: 'utf8' })
    const current = readFileSync(new URL(file, root), 'utf8')
    const metadata = html => html
      .replace(/(href="\/styles\/home(?:-i18n)?\.css)\?v=20261226-home"/g, '$1"')
      .match(/<(?:title|h1)\b[^>]*>.*?<\/(?:title|h1)>|<meta\b[^>]*>|<link\b[^>]*>/gs)
    assert.deepEqual(metadata(current), metadata(old))
    assert.notEqual(current, old)
    assert.equal(beforeHomeRefresh(current, file), old)
    assert.deepEqual(beforeHomeRefresh(Buffer.from(current), file), Buffer.from(old))
    assert.equal(beforeHomeRefresh(old, file), old)
    assert.equal(beforeHomeRefresh(current, 'other/' + file), current)
    for (const value of [current + ' ', current.replace('timeline-tickets', 'timeline-other')]) {
      assert.equal(beforeHomeRefresh(value, file), value)
      const bytes = Buffer.from(value)
      assert.equal(beforeHomeRefresh(bytes, file), bytes)
    }
  })
}
