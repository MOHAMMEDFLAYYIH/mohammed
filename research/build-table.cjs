const fs = require('fs');
const sites = require('./us-portfolios.json');
const m = require('./ux-metrics.json');
const t = require('./ux-theme3.json');
const dom = require('./ux-dominant.json');
const heroCol = require('./ux-herocolor.json');
const domByUrl = Object.fromEntries(sites.map((s, i) => [s.url, dom[i]]));
const heroByUrl = Object.fromEntries(sites.map((s, i) => [s.url, heroCol[i]]));
const byUrl = Object.fromEntries(m.map(x => [x.url, x]));
const themeByUrl = Object.fromEntries(t.map(x => [x.url, x]));

const cleanFont = f => {
  if (!f) return '';
  let s = String(f).replace(/["']/g, '').replace(/^__/, '').replace(/_/g, ' ').replace(/[_-][a-z0-9]{6,}$/i, '').replace(/\s+[a-f0-9]{5,}$/i, '').trim();
  if (/^-apple|^system-ui|^ui-sans|^ui-serif/i.test(s)) return 'System';
  if (/^Times/i.test(s)) return 'Times';
  return s.split(' ').map(w => w ? w[0].toUpperCase() + w.slice(1) : w).join(' ');
};

const cat = s => {
  const r = ((s.role || '') + ' ' + (s.title || '')).toLowerCase();
  if (/\b(ai|ml)\b|machine learning|llm|data scien|artificial intelligence/.test(r)) return 'AI/ML';
  if (/flutter|react native|mobile developer|ios developer|android developer/.test(r)) return 'موبايل';
  if (/product manager|product lead|product designer|\bcpo\b|product owner/.test(r)) return 'منتج';
  if (/design|ux\/ui|ui\/ux|ui engineer/.test(r)) return 'تصميم';
  if (/devops|cloud|sre|architect|security/.test(r)) return 'بنية/أمن';
  if (/full.?stack|mern|mean|software engineer|software developer|\bswe\b|\bsde\b/.test(r)) return 'Full-stack';
  if (/front.?end|react developer|vue/.test(r)) return 'Frontend';
  if (/back.?end|java|spring|\.net|api/.test(r)) return 'Backend';
  if (/data/.test(r)) return 'بيانات';
  if (/software engineer|software developer|developer|engineer/.test(((s.description || '') + ' ' + (s.title || '')).toLowerCase())) return 'Full-stack';
  return 'أخرى';
};

const themeOf = s => {
  const d = domByUrl[s.url];
  if (d) return d.darkRatio > 0.5 ? 'dark' : 'light';
  const th = themeByUrl[s.url] || {};
  if (th.darkVotes >= 4) return 'dark';
  if (th.darkVotes <= 2) return 'light';
  return s.light ? 'light' : 'dark';
};

const rgb = hex => hex && /^#[0-9a-f]{6}$/i.test(hex) ? {
  r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16)
} : null;
const lum = c => {
  if (!c) return 0;
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
};
const contrast = (a, b) => {
  if (!a || !b) return null;
  const l1 = lum(a), l2 = lum(b);
  return +(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
};

const colorName = hex => {
  const c = rgb(hex);
  if (!c) return '—';
  const l = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  if (l < 0.12) return 'أسود';
  if (l > 0.95) return 'أبيض';
  if (c.r > c.g && c.g >= c.b && c.r - c.b > 4 && l > 0.78) return 'كريمي';
  const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), d = mx - mn;
  const sat = mx ? d / mx : 0;
  if (sat < 0.18) {
    return l < 0.4 ? 'رمادي داكن' : 'رمادي فاتح';
  }
  let h = 0;
  if (mx === c.r) h = ((c.g - c.b) / d) % 6;
  else if (mx === c.g) h = (c.b - c.r) / d + 2;
  else h = (c.r - c.g) / d + 4;
  h = (h * 60 + 360) % 360;
  if (h < 18 || h >= 345) return 'أحمر';
  if (h < 42) return 'برتقالي';
  if (h < 68) return 'أصفر';
  if (h < 160) return 'أخضر';
  if (h < 200) return 'تركوازي';
  if (h < 235) return l < 0.28 ? 'كحلي' : 'أزرق';
  if (h < 300) return 'بنفسجي';
  return 'وردي';
};

const heroLabel = x => {
  const t = x.heroType;
  if (t === 'canvas') return 'تفاعلي/3D';
  if (t === 'video') return 'فيديو';
  if (t === 'image') return x.portrait ? 'صورة/بورتريه' : 'صورة';
  return 'طباعي';
};

const navLabel = x => {
  if (!x.header || x.headerPos === 'none') return 'بلا هيدر';
  const pos = x.headerPos === 'fixed' ? 'ثابت' : x.headerPos === 'sticky' ? 'لاصق' : x.headerPos === 'absolute' ? 'عائم' : 'ساكن';
  return `علوي ${pos}`;
};

const styleOf = (x, s) => {
  const dark = themeOf(s) === 'dark';
  const fams = [x.h1Family, x.bodyFamily, ...(s.fonts || []).map(f => String(f).split(',')[0])].filter(Boolean);
  const serif = fams.some(f => /serif|times|georgia|playfair|instrument|newsreader|editorial|lora|fraunces|crimson|garamond/i.test(f) && !/sans-serif/i.test(f));
  const mono = fams.some(f => /mono|jetbrains|geist mono|plex mono|space mono|fira code/i.test(f));
  const rad = x.radiusMedian;
  const typo = serif ? 'تحريري' : mono ? 'تقني' : rad !== null && rad >= 14 ? 'ناعم' : 'هندسي';
  const sat = x.accentSat;
  const tone = sat === null ? 'هادئ' : sat > 0.6 ? 'حيوي' : sat < 0.25 ? 'هادئ' : 'متوازن';
  return `${dark ? 'داكن' : 'فاتح'} ${typo} ${tone}`;
};

const strength = (x, s) => {
  const f = s.features || [];
  if (f.includes('caseStudy') && f.includes('blog')) return 'دراسات حالة + مدونة';
  if (f.includes('caseStudy')) return 'دراسات حالة بعمق';
  if (f.includes('testimonials') && f.includes('clients')) return 'شهادات + عملاء';
  if (f.includes('testimonials')) return 'شهادات ثقة';
  if (f.includes('booking')) return 'مسار حجز مباشر';
  if (f.includes('blog')) return 'مدونة/كتابات';
  if (f.includes('now')) return 'قسم Now حيّ';
  if (f.includes('process')) return 'منهجية عمل واضحة';
  if (f.includes('resume')) return 'مسار CV واضح';
  if (x.ctaInFold >= 2) return 'CTA واضح فوق الطية';
  if (x.heroType === 'canvas') return 'هيرو تفاعلي';
  return 'بنية أقسام متماسكة';
};

const weakness = (x, s, th) => {
  const f = s.features || [];
  if (x.mobile && x.mobile.overflow) return 'فيض أفقي على الموبايل';
  if (x.imgCount > 4 && x.missingAlt / x.imgCount > 0.5) return 'صور بلا alt';
  if (x.pageHeight > 15000) return 'صفحة طويلة جداً';
  if (x.navLinks > 8) return 'قائمة مزدحمة';
  if (x.ctaInFold === 0) return 'لا CTA فوق الطية';
  if (!x.reducedMotion && (x.gsap || x.aos || x.lenis)) return 'حركة بلا reduced-motion';
  if (x.h1Count > 1) return 'أكثر من H1';
  if (x.loadMs > 4000) return 'تحميل بطيء';
  if (x.emptyLinks > 5) return 'روابط بلا نص';
  if (x.pageHeight > 10000) return 'صفحة طويلة';
  if (x.formCount === 0 && x.mailto === 0 && x.tel === 0) return 'بلا قناة تواصل';
  if (x.formCount === 0) return 'تواصل بالبريد فقط';
  if (!f.includes('caseStudy')) return 'لا دراسة حالة';
  if (!f.includes('resume')) return 'لا مسار CV';
  return 'بلا مدونة';
};

const rows = sites.map((s, i) => {
  const x = byUrl[s.url] || {};
  const th = themeByUrl[s.url] || {};
  const d = domByUrl[s.url];
  const hex = heroByUrl[s.url]?.hex || d?.hex || th.bg || x.bg || '#ffffff';
  const color = `${colorName(hex)} ${hex}`;
  let font = cleanFont(x.h1Family) || cleanFont(x.bodyFamily) || cleanFont((s.fonts || [])[0]) || '—';
  const body = cleanFont(x.bodyFamily);
  if (body && font && font.toLowerCase() !== body.toLowerCase() && !/system/i.test(font)) font = `${font} / ${body}`;
  return {
    i: i + 1,
    name: s.name,
    cat: cat(s),
    style: styleOf(x, s),
    color,
    font,
    nav: navLabel(x),
    hero: heroLabel(x),
    strong: strength(x, s),
    weak: weakness(x, s, th),
  };
});

const esc = v => String(v).replace(/\|/g, '/');
const header = '| # | الموقع | الفئة | الأسلوب (3 كلمات) | اللون الغالب | الخط | التنقل | الهيرو | أقوى نقطة | أضعف نقطة |';
const sep = '|---:|---|---|---|---|---|---|---|---|---|';
const md = [header, sep, ...rows.map(r => `| ${r.i} | ${esc(r.name)} | ${r.cat} | ${r.style} | ${r.color} | ${esc(r.font)} | ${r.nav} | ${r.hero} | ${r.strong} | ${r.weak} |`)].join('\n');
fs.writeFileSync('research/table-110.md', md);
const wc = {};
rows.forEach(r => wc[r.weak] = (wc[r.weak] || 0) + 1);
console.log('weak distribution', Object.entries(wc).sort((a, b) => b[1] - a[1]));
console.log(md.split('\n').slice(0, 10).join('\n'));
