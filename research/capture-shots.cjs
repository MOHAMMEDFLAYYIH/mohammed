/* Capture 110 above-the-fold screenshots for a visual contact sheet. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const sites = require('./us-portfolios.json');
const DIR = '/tmp/shots';
fs.mkdirSync(DIR, { recursive: true });
const CONCURRENCY = 5;

async function shot(browser, site, i) {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 750 } });
  const page = await ctx.newPage();
  page.on('dialog', d => d.dismiss().catch(() => {}));
  try {
    await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForTimeout(4000);
    await page.screenshot({ path: path.join(DIR, String(i + 1).padStart(3, '0') + '.png'), type: 'png', timeout: 20000 });
    await ctx.close();
    return true;
  } catch (e) {
    await ctx.close();
    return false;
  }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  let i = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (i < sites.length) {
      const idx = i++;
      const ok = await shot(browser, sites[idx], idx);
      console.log(idx + 1, ok ? 'ok' : 'ERR', sites[idx].name);
    }
  }));
  await browser.close();
  console.log('DONE');
})();
