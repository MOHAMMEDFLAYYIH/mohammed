/* Second-pass UX metrics for the 110 US portfolios.
   Run: NODE_PATH=/tmp/pw/node_modules node research/collect-metrics.cjs
   Output: research/ux-metrics.json */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const sites = require('./us-portfolios.json');
const OUT = path.join(__dirname, 'ux-metrics.json');

const CONCURRENCY = 5;

async function measure(page) {
  return page.evaluate(() => {
    const de = document.documentElement;
    const vw = innerWidth, vh = innerHeight;
    const cs = el => (el ? getComputedStyle(el) : null);
    const px = v => parseFloat(v) || 0;
    const rgb = s => {
      const m = String(s).match(/rgba?\(([^)]+)\)/);
      if (!m) return null;
      const p = m[1].split(',').map(x => parseFloat(x));
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    };
    const lum = c => {
      if (!c) return 0;
      const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
    };
    const contrast = (a, b) => {
      const l1 = lum(a), l2 = lum(b);
      return +(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
    };
    const sat = c => {
      if (!c) return 0;
      const r = c.r / 255, g = c.g / 255, b = c.b / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      const l = (mx + mn) / 2;
      const d = mx - mn;
      if (!d) return 0;
      return +(d / (1 - Math.abs(2 * l - 1))).toFixed(3);
    };
    const hex = c => c ? '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('') : null;
    const visible = el => {
      const s = cs(el);
      if (!s || s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };
    const inFold = el => {
      if (!visible(el)) return false;
      const r = el.getBoundingClientRect();
      return r.top < vh * 0.98 && r.bottom > 0;
    };
    const median = arr => {
      const a = arr.filter(n => Number.isFinite(n)).sort((x, y) => x - y);
      return a.length ? a[Math.floor(a.length / 2)] : null;
    };

    const bodyCS = cs(document.body);
    const htmlCS = cs(de);
    let bg = rgb(bodyCS.backgroundColor);
    if (!bg || bg.a < 0.5) bg = rgb(htmlCS.backgroundColor);
    if (!bg || bg.a < 0.5) bg = { r: 255, g: 255, b: 255, a: 1 };
    const fg = rgb(bodyCS.color) || { r: 0, g: 0, b: 0, a: 1 };

    const headers = [...document.querySelectorAll('header, nav')].filter(visible);
    const header = headers.sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0] || null;
    const hCS = cs(header);
    const headerLinks = header ? [...header.querySelectorAll('a[href]')].filter(visible) : [];
    const headerPos = hCS ? hCS.position : 'none';

    const h1s = [...document.querySelectorAll('h1')];
    const h1 = h1s[0] || null;
    const h1CS = cs(h1);
    const bodyFontSize = px(bodyCS.fontSize);
    const h1Size = h1 ? px(h1CS.fontSize) : null;
    const h1Family = h1 ? h1CS.fontFamily.split(',')[0].replace(/["']/g, '').trim() : null;
    const bodyFamily = bodyCS.fontFamily.split(',')[0].replace(/["']/g, '').trim();

    const heroEl = h1 ? (h1.closest('section') || h1.closest('main > div') || h1.parentElement) : null;
    const heroH = heroEl ? heroEl.getBoundingClientRect().height : null;

    const media = [...document.querySelectorAll('img, video, canvas, picture')].filter(el => inFold(el) && el.tagName !== 'PICTURE');
    const mediaInfo = media.map(el => {
      const r = el.getBoundingClientRect();
      return { tag: el.tagName.toLowerCase(), area: Math.round(r.width * r.height), w: Math.round(r.width), h: Math.round(r.height), ratio: +(r.width / Math.max(1, r.height)).toFixed(2) };
    }).sort((a, b) => b.area - a.area);
    const bigMedia = mediaInfo.filter(m => m.area > 40000);
    const heroType = mediaInfo.some(m => m.tag === 'canvas' && m.area > 30000) ? 'canvas'
      : mediaInfo.some(m => m.tag === 'video' && m.area > 30000) ? 'video'
      : bigMedia.length ? 'image' : 'type';
    const portrait = mediaInfo.some(m => m.tag === 'img' && m.h > 220 && m.ratio > 0.55 && m.ratio < 1.15);

    const buttons = [...document.querySelectorAll('a, button, [role="button"]')].filter(el => visible(el) && el.getBoundingClientRect().width > 40).slice(0, 400);
    let accent = null, best = 0;
    const radii = [];
    for (const b of buttons) {
      const s = cs(b);
      const c = rgb(s.backgroundColor);
      if (c && c.a > 0.25 && sat(c) > 0.18) {
        const l = (Math.max(c.r, c.g, c.b) + Math.min(c.r, c.g, c.b)) / 510;
        if (l > 0.1 && l < 0.9) {
          const sc = sat(c);
          if (sc > best) { best = sc; accent = c; }
        }
      }
      const r = px(s.borderTopLeftRadius);
      if (r >= 0) radii.push(r);
    }
    if (!accent) {
      const a = [...document.querySelectorAll('a')].map(x => rgb(cs(x).color)).find(c => c && sat(c) > 0.35);
      if (a) accent = a;
    }

    const ctaInFold = buttons.filter(b => inFold(b) && (b.tagName === 'BUTTON' || (cs(b).backgroundColor && rgb(cs(b).backgroundColor)?.a > 0.2) || /btn|button|cta/i.test(b.className))).length;

    const sections = [...document.querySelectorAll('section')].filter(s => !s.parentElement.closest('section'));
    const cards = [...document.querySelectorAll('[class*="card"], article')].filter(visible);
    const cardRadii = cards.slice(0, 120).map(c => px(cs(c).borderTopLeftRadius)).filter(n => n >= 0);

    const imgs = [...document.images];
    const missingAlt = imgs.filter(i => !i.hasAttribute('alt') || i.getAttribute('alt').trim() === '').length;
    const emptyLinks = [...document.querySelectorAll('a')].filter(a => visible(a) && !a.innerText.trim() && !a.getAttribute('aria-label') && !a.querySelector('img[alt]:not([alt=""])')).length;
    const inputs = [...document.querySelectorAll('input:not([type=hidden]), textarea, select')].filter(visible);
    const unlabeled = inputs.filter(i => !i.labels?.length && !i.getAttribute('aria-label') && !i.getAttribute('aria-labelledby') && !i.getAttribute('placeholder')).length;

    let reducedMotion = false;
    try {
      for (const sheet of document.styleSheets) {
        let rules; try { rules = sheet.cssRules; } catch { continue; }
        for (const r of rules || []) if (r.cssText && r.cssText.includes('prefers-reduced-motion')) { reducedMotion = true; break; }
        if (reducedMotion) break;
      }
    } catch {}

    const scriptSrc = [...document.scripts].map(s => s.src).join(' ').toLowerCase();
    const htmlCls = (de.className + ' ' + document.body.className).toLowerCase();

    const nav = performance.getEntriesByType('navigation')[0] || {};
    const res = performance.getEntriesByType('resource');

    return {
      bg: hex(bg), fg: hex(fg), contrast: contrast(bg, fg),
      accent: hex(accent), accentSat: accent ? sat(accent) : null,
      header: header ? header.tagName.toLowerCase() : null,
      headerPos, headerH: header ? Math.round(header.getBoundingClientRect().height) : null,
      navLinks: headerLinks.length,
      navLabels: header ? [...new Set(headerLinks.map(a => (a.innerText || a.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ')).filter(Boolean))].slice(0, 14) : [],
      h1Count: h1s.length,
      h1Size: h1Size ? Math.round(h1Size) : null,
      h1Weight: h1 ? h1CS.fontWeight : null,
      h1Family, bodyFamily, bodySize: Math.round(bodyFontSize),
      typeRatio: h1Size && bodyFontSize ? +(h1Size / bodyFontSize).toFixed(2) : null,
      h1Text: h1 ? h1.innerText.trim().replace(/\s+/g, ' ').slice(0, 160) : '',
      heroType, heroVH: heroH ? +(heroH / vh).toFixed(2) : null,
      portrait,
      sectionCount: sections.length,
      pageHeight: de.scrollHeight,
      imgCount: imgs.length,
      videoCount: document.querySelectorAll('video').length,
      missingAlt, emptyLinks, inputs: inputs.length, unlabeled,
      ctaInFold,
      cardRadius: median(cardRadii),
      radiusMedian: median(radii),
      formCount: document.querySelectorAll('form').length,
      mailto: document.querySelectorAll('a[href^="mailto:"]').length,
      tel: document.querySelectorAll('a[href^="tel:"]').length,
      themeToggle: !!document.querySelector('[class*="theme"],[id*="theme"],[aria-label*="theme" i],[aria-label*="dark" i],[title*="theme" i]'),
      customCursor: !!document.querySelector('[class*="cursor"],[id*="cursor"]'),
      gsap: !!window.gsap || scriptSrc.includes('gsap'),
      lenis: !!window.Lenis || scriptSrc.includes('lenis'),
      three: !!window.THREE || scriptSrc.includes('three'),
      aos: !!document.querySelector('[data-aos],.aos-init') || scriptSrc.includes('aos'),
      smoothScroll: htmlCS.scrollBehavior === 'smooth' || htmlCls.includes('lenis') || htmlCls.includes('smooth'),
      reducedMotion,
      resourceCount: res.length,
      transferKB: Math.round(res.reduce((n, r) => n + (r.transferSize || 0), 0) / 1024),
      ttfb: Math.round(nav.responseStart || 0),
      domReady: Math.round(nav.domContentLoadedEventEnd || 0),
      loadMs: Math.round(nav.loadEventEnd || 0),
      lang: de.lang || '',
      scrollW: de.scrollWidth, clientW: de.clientWidth,
    };
  });
}

async function runOne(browser, site, attempt = 1) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();
  page.on('dialog', d => d.dismiss().catch(() => {}));
  const t0 = Date.now();
  const out = { name: site.name, url: site.url };
  try {
    const resp = await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    out.status = resp ? resp.status() : 0;
    await page.waitForTimeout(1600);
    Object.assign(out, await measure(page));

    // mobile pass
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(700);
    out.mobile = await page.evaluate(() => {
      const de = document.documentElement;
      const overflow = de.scrollWidth > de.clientWidth + 2;
      const header = document.querySelector('header, nav');
      const hs = header ? getComputedStyle(header) : null;
      const burger = [...document.querySelectorAll('button,[role="button"],[class*="menu"],[class*="hamburger"]')]
        .filter(b => { const s = getComputedStyle(b); const r = b.getBoundingClientRect(); return s.display !== 'none' && r.width > 20 && r.height > 20; })
        .some(b => /menu|burger|toggle|nav/i.test((b.className || '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('aria-expanded') || '')));
      const bodySize = parseFloat(getComputedStyle(document.body).fontSize);
      const hero = document.querySelector('h1');
      return {
        overflow,
        headerPos: hs ? hs.position : null,
        headerH: header ? Math.round(header.getBoundingClientRect().height) : null,
        burger,
        bodySize: Math.round(bodySize),
        h1Size: hero ? Math.round(parseFloat(getComputedStyle(hero).fontSize)) : null,
        scrollW: de.scrollWidth, clientW: de.clientWidth,
      };
    });
    out.ms = Date.now() - t0;
    out.error = '';
  } catch (e) {
    out.error = String(e.message || e).slice(0, 200);
    out.ms = Date.now() - t0;
    if (attempt === 1) {
      await context.close();
      return runOne(browser, site, 2);
    }
  }
  await context.close();
  return out;
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const results = [];
  let i = 0;
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    while (i < sites.length) {
      const idx = i++;
      const s = sites[idx];
      const r = await runOne(browser, s);
      results[idx] = r;
      console.log(`${String(idx + 1).padStart(3)}/${sites.length} ${r.error ? 'ERR ' + r.error : 'ok ' + (r.status || '')} ${s.name}`);
      fs.writeFileSync(OUT, JSON.stringify(results.filter(Boolean), null, 1));
    }
  });
  await Promise.all(workers);
  await browser.close();
  fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
  console.log('DONE', results.length);
})();
