import {normalizeReviewedMoneyOwedAcquisitionSource} from "../tests/helpers/reviewed-language-copy.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { execFileSync } from "node:child_process";

const pagePath = new URL("../solutions/app-to-track-money-owed/index.html", import.meta.url);
const stylesheetPath = new URL("../styles/solution-detail.css", import.meta.url);
const appStoreUrl = "https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=0ad25f49-9026-4d8b-99ea-9581a98702db&amp;pt=117888502&amp;ct=website_cta&amp;mt=8";

function normalizeText(value) {
  return value
    .replaceAll("&mdash;", "—")
    .replaceAll("&bull;", "•")
    .replaceAll("&rsquo;", "’")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function firstMinuteSection(html) {
  const match = html.match(/<section\b[^>]*class=["'][^"']*\bmoney-owed-first-minute\b[^"']*["'][^>]*>[\s\S]*?<\/section>/i);
  assert.ok(match, "the first-minute reassurance section should be present");
  return match[0];
}

test("money-owed hero leads to a separate first-balance setup module", async () => {
  const rawHtml = await readFile(pagePath, "utf8");
  const html = normalizeReviewedMoneyOwedAcquisitionSource(rawHtml, "solutions/app-to-track-money-owed/index.html");
  const section = firstMinuteSection(html);
  const sectionText = normalizeText(section);
  const body = html.match(/<body\b[^>]*class=["']([^"']*)["'][^>]*>/i)?.[1] ?? "";

  for (const className of ["is-preload", "solutions-page", "solution-detail-page", "money-owed-solution-page", "site-nav-page"]) {
    assert.match(body, new RegExp(`\\b${className}\\b`), `body should retain ${className}`);
  }

  assert.equal((html.match(/<section\b[^>]*\bmoney-owed-first-minute\b/gi) ?? []).length, 1);
  assert.match(section, /aria-labelledby=["']money-owed-first-minute-title["']/i);
  assert.match(section, /<h2\b[^>]*id=["']money-owed-first-minute-title["'][^>]*>\s*Start with one real balance\s*<\/h2>/i);

  const heroCtaIndex = html.indexOf('data-track-location="solution_money_owed_hero_primary_cta"');
  const heroIndex = html.indexOf('<section class="lt-detailHero">');
  const heroEndIndex = html.indexOf('</section>', heroIndex);
  const sectionIndex = html.indexOf(section);
  const maintenanceProofIndex = html.indexOf('<p class="lt-maintenanceProof">');
  const anniversaryIndex = html.indexOf('<aside\n            class="lt-anniversaryNotice"');
  assert.ok(heroCtaIndex >= 0 && heroCtaIndex < heroEndIndex, "hero CTA should remain in the hero");
  assert.ok(heroEndIndex < sectionIndex && sectionIndex < anniversaryIndex, "setup follows the complete hero before the anniversary notice");
  assert.ok(maintenanceProofIndex > sectionIndex && maintenanceProofIndex < anniversaryIndex, "maintenance proof follows setup before the notice");

  for (const copy of [
    "Get started",
    "Start with one real balance",
    "Add one person",
    "For example, add Alex, who owes you money.",
    "Record the amount",
    "Record the $120 Alex owes you and what it was for.",
    "Log a repayment",
    "When Alex pays back $30, log the repayment. The app shows $90 still owed.",
    "Share when you’re ready. A Live Link opens in the other person’s browser without an app or account.",
    "Face ID / Touch ID app lock",
  ]) {
    assert.ok(sectionText.includes(copy), `first-minute block should include: ${copy}`);
  }

  assert.equal((section.match(/<li\b/gi) ?? []).length, 3, "first-minute block should have exactly three steps");
  assert.doesNotMatch(section, /<(?:a|button|details|script|form|input|select|textarea)\b/i);
  assert.doesNotMatch(section, /apps\.apple\.com|data-track-/i);

  assert.match(html, new RegExp(appStoreUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, /data-track-location="solution_money_owed_hero_primary_cta"/);
  assert.match(html, /href="#money-owed-first-minute-title"[\s\S]*?See how it works/);
  assert.match(html, /class="money-owed-download-reassurance"[\s\S]*?Free download &middot; In-app purchases available[\s\S]*?Core tracking works offline without an account\./);
  assert.doesNotMatch(html.slice(heroIndex, heroEndIndex), /solution-hero-highlights|(?:class|id)="money-owed-first-minute/);
  assert.match(html, /You Owe Me is a private record and communication tool\. It does not lend money, move money, collect debts, or replace accounting software\./);
  assert.match(html, /<p class="lt-maintenanceProof">/);
  const readerStyles = source => {
    assert.match(source, /<body class="reader-page reader-solution /);
    for (const href of ['/styles/reader.css', '/styles/reader-solutions.css', '/styles/reader-loan-import.css', '/styles/reader-money-owed.css']) {
      assert.equal((source.match(new RegExp('href="' + href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"', 'g')) ?? []).length, 1);
    }
    assert.doesNotMatch(source, /href="[^\"]*(?:solution-detail|site-nav|assets\/css\/main)\.css/);
    assert.match(source, /<h1>Simple App to Track <span class="solution-heading-accent">Who Owes You Money<\/span><\/h1>/);
  };
  readerStyles(rawHtml);
  for (const changed of [
    rawHtml.replace('href="/styles/reader.css"', 'href="/styles/wrong.css"'),
    rawHtml.replace('href="/styles/reader-solutions.css"', 'href="/styles/wrong.css"'),
    rawHtml.replace('href="/styles/reader-loan-import.css"', 'href="/styles/wrong.css"'),
    rawHtml.replace('href="/styles/reader-money-owed.css"', 'href="/styles/wrong.css"'),
    rawHtml.replace('<span class="solution-heading-accent">Who Owes You Money</span>', '<span class="wrong">Who Owes You Money</span>'),
    rawHtml.replace('<body class="reader-page reader-solution ', '<body class="wrong '),
  ]) {
    assert.notEqual(changed, rawHtml);
    assert.throws(() => readerStyles(changed));
  }
  const authoredCss = await readFile(new URL('../styles/reader-money-owed.css', import.meta.url), 'utf8');
  assert.match(authoredCss, /money-owed-first-minute__steps\{display:grid;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(authoredCss, /@media\(max-width:760px\)[\s\S]*money-owed-first-minute__steps\{grid-template-columns:1fr/);
  assert.match(authoredCss, /lt-textCta\[href="#money-owed-first-minute-title"\]:after\{content:"↓"\}/);
  assert.match(authoredCss, /@media\(prefers-reduced-motion:reduce\)/);
});

test('reader importer presentation is strictly bounded, accessible and keeps dynamic state/controllers unchanged', async () => {
  const prefix = 'body.reader-page #import-loan-history.loan-import';
  function validate(css) {
    const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const rules = [...clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    const declarations = new Map();
    for (const [, selector, body] of rules) {
      const parts = []; let depth = 0, start = 0;
      for (let i = 0; i < selector.length; i++) {
        if ('(['.includes(selector[i])) depth++;
        else if (')]'.includes(selector[i])) depth--;
        else if (selector[i] === ',' && depth === 0) { parts.push(selector.slice(start, i)); start = i + 1; }
      }
      parts.push(selector.slice(start));
      for (const part of parts) {
        const exact = part.trim();
        assert.ok(exact.startsWith(prefix), exact);
        assert.doesNotMatch(exact, /\[\s*hidden(?:\s|\])/);
        if (!declarations.has(exact)) declarations.set(exact, Object.fromEntries(body.split(';').filter(Boolean).map(pair => { const at = pair.indexOf(':'); return [pair.slice(0, at).trim(), pair.slice(at + 1).trim()]; })));
      }
    }
    assert.ok(rules.length > 40);
    const button = declarations.get(prefix + ' button'), primary = declarations.get(prefix + ' button.lt-primaryCta');
    assert.ok(parseFloat(button['min-height']) >= 44); assert.equal(button.color, '#103e32!important');
    assert.ok(parseFloat(primary['min-height']) >= 44); assert.equal(primary.background, '#103e32'); assert.equal(primary.color, '#fff!important');
    assert.equal(declarations.get(prefix + ' button.lt-primaryCta:hover').background, '#1b5945');
    assert.equal(declarations.get(prefix + ' :focus-visible').outline, '3px solid #287258');
    assert.ok(parseFloat(declarations.get(prefix + ' :is(input:not([type=checkbox]):not([type=file]),select,textarea)')['min-height']) >= 44);
    assert.match(clean, /@media\(max-width:640px\)/); assert.match(clean, /@media\(prefers-reduced-motion:reduce\)/);
    assert.doesNotMatch(clean, /#afe67e|#bcf18c|#f4f6f8/i);
  }
  const css = await readFile(new URL('../styles/reader-loan-import.css', import.meta.url), 'utf8'); validate(css);
  for (const changed of [
    css + '\nbutton{min-height:0}',
    css + '\n' + prefix + ' [hidden]{display:block!important}',
    css.replace('color:#103e32!important', 'color:#18212b!important'),
    css.replace('color:#fff!important', 'color:#18212b!important'),
    css.replace('min-height:48px', 'min-height:32px'),
    css.replace(':not([type=file])', ''),
    css.replace('prefers-reduced-motion:reduce', 'prefers-reduced-motion:no-preference'),
  ]) { assert.notEqual(changed, css); assert.throws(() => validate(changed)); }
  for (const file of ['styles/loan-import.css', 'scripts/loan-import.mjs', 'scripts/loan-import-ui.mjs', 'scripts/loan-import-entry.mjs']) {
    assert.deepEqual(await readFile(new URL('../' + file, import.meta.url)), execFileSync('git', ['show', '9f9ffa29:' + file]));
  }
});

test("first-minute reassurance styles remain page-scoped and responsive", async () => {
  const css = await readFile(stylesheetPath, "utf8");

  assert.match(css, /body\.money-owed-solution-page \.money-owed-first-minute\s*\{[\s\S]*?border: 1px solid rgba\(15, 23, 42, 0\.08\)[\s\S]*?border-radius: 20px[\s\S]*?background: rgba\(255, 255, 255, 0\.76\)/);
  assert.match(css, /body\.money-owed-solution-page \.money-owed-first-minute__steps\s*\{[\s\S]*?grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(css, /@media \(max-width: 736px\)\s*\{[\s\S]*?body\.money-owed-solution-page \.money-owed-first-minute__steps\s*\{[\s\S]*?grid-template-columns: 1fr/);
  assert.match(css, /body\.money-owed-solution-page #money-owed-first-minute-title\s*\{[\s\S]*?scroll-margin-top: 5rem/);
});
