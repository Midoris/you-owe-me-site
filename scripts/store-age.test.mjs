import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { renderLocaleHtml } from './sync-site-locales.mjs'
import { beforeStoreAge } from '../tests/helpers/store-age-history.mjs'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const english = '/solutions/app-to-track-money-owed/'
const routes = {
  en: english,
  es: '/es/soluciones/app-para-registrar-dinero-adeudado/',
  ja: '/ja' + english,
}

for (const [lang, route] of Object.entries(routes)) {
  test(lang + ' download and QR keep the localized App Store proof through regeneration', () => {
    const html = read(route.slice(1) + 'index.html')
    const home = read(lang === 'en' ? 'index.html' : lang + '/index.html')
    assert.equal(renderLocaleHtml(html, english, lang), html)
    const badges = html.match(/<span class="store-age">.*?<\/span>/g)
    assert.equal(badges?.length, 2)
    assert.equal(badges[0], badges[1])
    for (const tag of ['b', 'small']) {
      const text = badges[0].match(new RegExp('<' + tag + '>[^<]+</' + tag + '>'))[0]
      assert.ok(home.includes(text), text)
    }
    assert.match(html, /id="money-owed-hero-primary-download"[^>]*>\s*(?:<span class="sr-only">[^<]+<\/span>\s*)?<img[^>]*>\s*<\/a>\s*<span class="store-age">/)
    assert.match(html, /<div class="store-age-qr">\s*<img [^>]*data-iphone-handoff-qr[^>]*>\s*<span class="store-age">/)
    assert.ok(html.includes('href="/styles/reader-store-age.css"'))
  })
}

test('campaign cleanup preserves all other links, tracking attributes, QR images and structured data', () => {
  const files = Object.keys(JSON.parse(read('tests/fixtures/store-age-release.json'))).filter(f => f.endsWith('.html'))
  assert.equal(files.length, 141)
  const preserved = source => source
    .replace(/<(aside|p)\s+class="lt-anniversary(?:Inline|Notice)"\s+data-anniversary-announcement[^>]*>[\s\S]*?<\/\1>/g, '')
    .replace(/ data-campaign-(primary|secondary)\b/g, '')
    .match(/<a\s[^>]*>|<img\s[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>|\sdata-(?:track|cta)-[\w-]+="[^"]*"/g)
  for (const file of files) {
    const html = read(file)
    const prior = beforeStoreAge(html, file)
    assert.notEqual(prior, html, file + ' needs review before updating the release snapshot')
    assert.match(prior, /\/scripts\/sales\.js/, file)
    assert.deepEqual(preserved(html), preserved(prior), file)
    assert.equal(html.includes('class="store-age"'), Object.values(routes).includes('/' + file.slice(0, -10)), file)
  }
})

test('historical projections never replace changed content or a different route', () => {
  const file = english.slice(1) + 'index.html'
  const html = read(file)
  assert.equal(beforeStoreAge(html + '!', file), html + '!')
  assert.equal(beforeStoreAge(html, 'index.html'), html)
  assert.ok(Buffer.isBuffer(beforeStoreAge(Buffer.from(html), file)))
})
