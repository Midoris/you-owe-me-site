const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

for (const [route, campaign] of [["connect", "share_sync"], ["invite", "share_referral"]]) {
  test(route + " uses one fixed channel across all App Store actions", () => {
    const html = fs.readFileSync(path.join(__dirname, "..", route, "index.html"), "utf8");
    const links = [...html.matchAll(/href="(https:\/\/apps\.apple\.com\/[^"]+)"/g)];
    assert.ok(links.length > 0);
    for (const [, href] of links) {
      assert.equal(href, "https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670" +
        "?pt=117888502&amp;ct=" + campaign + "&amp;mt=8");
    }
  });
}
