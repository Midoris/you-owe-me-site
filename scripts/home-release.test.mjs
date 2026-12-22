import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { parseStaticPage } from '../tests/helpers/static-dom.mjs'
import { renderLocaleHtml } from './sync-site-locales.mjs'
import { completedCounterparts, localeOrigin } from '../content/site-locales.mjs'

const pages = completedCounterparts('/')
const file = name => new URL('..' + name, import.meta.url)

for (const { code, route } of pages) {
  test(route + ' has static search, native navigation and interactive product screens', () => {
    const html = readFileSync(file(route + 'index.html'), 'utf8')
    const doc = parseStaticPage(html.replace(/<template\b[^>]*>[\s\S]*?<\/template>/g, ''))
    const all = s => doc.querySelectorAll(s)
    const get = (s, a) => doc.querySelector(s)?.getAttribute(a)
    const canonical = localeOrigin + route
    const structured = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    assert.ok(structured.length)
    for (const [, json] of structured) assert.ok(JSON.parse(json))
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
    for (const placement of ['final','mobile-sticky','menu','navigation','homepage-definition','hero_cta']) {
      assert.equal(get('a[data-cta-location="' + placement + '"]','href'), hero)
    }
    const handoff = doc.querySelector('[data-iphone-handoff]')
    assert.equal(handoff.getAttribute('data-cta-location'), 'homepage_iphone_handoff')
    assert.equal(handoff.getAttribute('data-iphone-handoff-mode'), 'visible')
    assert.equal(handoff.querySelector('img[data-iphone-handoff-qr]').getAttribute('src'), get('img[data-qr-large]', 'src'))
    const steps = all('a[data-step-position]')
    assert.equal(steps.length, 3)
    for (const [i, link] of steps.entries()) {
      // Direct child spans are secondary copy and hidden in the compact layout.
      const label = link.children.find(child => child.tagName === 'strong')
      assert.ok(label?.textContent.trim(), 'missing visible label for ' + link.getAttribute('href'))
      assert.equal(link.getAttribute('data-track-event'), 'best_next_step_click')
      assert.equal(link.getAttribute('data-step-position'), String(i + 1))
    }
    if (code === 'en') {
      const offer = doc.querySelector('#loan-import-offer')
      assert.equal(offer.querySelector('[data-loan-import-open]').getAttribute('aria-controls'), 'loan-import-workspace')
      assert.ok(offer.querySelector('#loan-import-workspace'))
      assert.equal(offer.querySelector('a[href="/#loan-import-offer"]'), null)
      assert.ok(offer.querySelector('a[href="/blog/how-to-import-loan-history/"]'))
    }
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
    assert.equal(data.loan.length, 3)
    assert.equal(data.ticket.length, 2)
    assert.ok(data.pause && data.resume)
    // The second and third fields of each state are the two individual balances.
    const amount = value => Number(value.replace(/[٠-٩]/g, n => '٠١٢٣٤٥٦٧٨٩'.indexOf(n)).replace(/[^0-9]/g, ''))
    for (const [total, loan, ticket] of data.states) {
      assert.equal(amount(total), amount(loan) + amount(ticket))
    }
    assert.ok(amount(data.states[0][0]) > 0)
    assert.equal(amount(data.states.at(-1)[0]), 0)
    assert.equal(data.states[0][0], doc.querySelector('.sum').textContent)
    assert.ok(data.states.every(row => row.length === 4 && row.every(Boolean)))
    assert.ok(doc.querySelector('.faq').querySelectorAll('details').length >= 10)
  })
}
