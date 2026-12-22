import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { parseStaticPage } from '../tests/helpers/static-dom.mjs'
import { renderLocaleHtml } from './sync-site-locales.mjs'
import { completedCounterparts, localeOrigin } from '../content/site-locales.mjs'

const pages = completedCounterparts('/')
const released = ['en', 'es', 'de', 'ar', 'fr', 'ja', 'pt', 'it', 'pl']
const file = name => new URL('..' + name, import.meta.url)

for (const { code, route } of pages.filter(p => released.includes(p.code))) {
  test(route + ' has static search, native navigation and interactive product screens', () => {
    const html = readFileSync(file(route + 'index.html'), 'utf8')
    const doc = parseStaticPage(html.replace(/<template\b[^>]*>[\s\S]*?<\/template>/g, ''))
    const all = s => doc.querySelectorAll(s)
    const get = (s, a) => doc.querySelector(s)?.getAttribute(a)
    const canonical = localeOrigin + route
    assert.equal(get('link[rel="canonical"]','href'), canonical)
    assert.equal(get('meta[name="robots"]','content'), 'index, follow')
    assert.equal(get('meta[property="og:url"]','content'), canonical)
    assert.match(get('meta[name="apple-itunes-app"]','content'), /1147058670/)
    assert.equal(all('h1').length, 1)
    assert.equal(all('link[hreflang]').length, pages.length + 1)
    assert.equal(get('link[hreflang="x-default"]','href'), localeOrigin + '/')
    for (const other of pages) {
      const attr = '[hreflang="' + other.code + '"]'
      assert.equal(get('link' + attr, 'href'), localeOrigin + other.route)
      assert.equal(doc.querySelector('.langs').querySelector('a' + attr)?.getAttribute('href'), other.route)
    }
    assert.equal(renderLocaleHtml(html, '/', code), html, 'locale sync should be idempotent')
    for (const a of all('.brand')) assert.equal(a.getAttribute('href'), route)
    const hero = get('a[data-cta-location="hero"]','href')
    assert.match(hero, /apps\.apple\.com.*1147058670.*website_cta/)
    for (const placement of ['final','mobile-sticky','menu','navigation']) {
      assert.equal(get('a[data-cta-location="' + placement + '"]','href'), hero)
    }
    assert.equal(all('a[data-step-position]').length, 3)
    assert.equal(all('.quote').length, 21)
    assert.equal(all('.feat').length, 4)
    assert.equal(all('.ledger')[0].querySelectorAll('img[data-mark]').length, 2)
    if (code !== 'en') {
      const native = doc.querySelector('.native')
      assert.equal(native.querySelector('a[aria-current="page"]').getAttribute('href'), route)
      for (const img of doc.querySelector('.display').querySelectorAll('img')) {
        assert.ok(img.getAttribute('src').startsWith('/images/home/' + code + '/'))
        assert.ok(img.getAttribute('alt').length)
      }
    }
    assert.equal(all('[data-pos]').length, 3)
    assert.equal(all('.studioTabs')[0].querySelectorAll('button').length, 3)
    for (const node of [...all('[data-screen]'), ...all('img[src]')]) {
      const src = node.getAttribute('data-screen') || node.getAttribute('src')
      const url = new URL(src, canonical)
      if (url.origin === localeOrigin) assert.ok(existsSync(file(url.pathname)), src)
    }
    for (const a of all('a[href]')) {
      const u = new URL(a.getAttribute('href'), canonical)
      if (u.origin + u.pathname === canonical && u.hash) assert.ok(doc.querySelector(u.hash), u.hash)
    }
    const data = JSON.parse(html.match(/id="home-data">([\s\S]*?)<\/script>/)[1])
    assert.equal(data.states.length, 6)
    assert.equal(data.states[0][0], doc.querySelector('.sum').textContent)
    assert.ok(data.states.every(row => row.length === 4 && row.every(Boolean)))
    assert.ok(doc.querySelector('.faq').querySelectorAll('details').length >= 10)
  })
}
