const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('the permanent anniversary story preserves the native and App Store destinations', () => {
  const html = read('10-years/index.html');
  assert.match(html, /August 26, 2016/);
  assert.match(html, /href="youoweme:\/\/events\/anniversary" data-cta-location="ten_years_campaign_native"/);
  assert.match(html, /href="https:\/\/apps.apple.com\/[^"]+id1147058670\?pt=117888502&amp;ct=website_cta&amp;mt=8" data-cta-location="ten_years_campaign_app_store"/);
  assert.doesNotMatch(html, /eventid=|anniversary offer|limited upgrade|data-campaign-|ten-years\.js/i);
});

test('no locale can re-enable a seasonal badge or upgrade announcement', () => {
  const pages = fs.readdirSync(root, { recursive: true }).filter(file => file.endsWith('index.html'));
  assert.ok(pages.length >= 169);
  for (const file of pages) {
    assert.doesNotMatch(read(file), /lt-salePill|data-anniversary-announcement|(?:sales|anniversary-announcement)\.js|limited-time event/i, file);
  }
  for (const file of ['sales.js', 'anniversary-announcement.js', 'ten-years.js']) {
    assert.equal(fs.existsSync(path.join(root, 'scripts', file)), false);
  }
  assert.doesNotMatch(read('scripts/analytics.js'), /YouOweMeSaleState|sale-changed|sale_badge_visible/);
});
