/* Mohammed Ihsan — v6.0 Motion, Effects & Editorial Interactions */
let lang = 'ar';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ===== AMBIENT LAYERS (AUTO-INJECT FOR ALL PAGES) ===== */
(function initAmbientDom() {
  if (!prefersReduced) {
    if (!$('.grain-overlay')) {
      const grain = document.createElement('div');
      grain.className = 'grain-overlay';
      grain.setAttribute('aria-hidden', 'true');
      document.body.appendChild(grain);
    }
    if (canHover && !$('#cursorGlow')) {
      const glow = document.createElement('div');
      glow.id = 'cursorGlow';
      glow.className = 'cursor-glow';
      glow.setAttribute('aria-hidden', 'true');
      document.body.appendChild(glow);
    }
    if (canHover && !$('#cursorRing')) {
      const ring = document.createElement('div');
      ring.id = 'cursorRing';
      ring.className = 'cursor-ring';
      ring.setAttribute('aria-hidden', 'true');
      ring.innerHTML = '<span class="cursor-label"></span>';
      document.body.appendChild(ring);
    }
  }
  if (!$('#pageCurtain')) {
    const curtain = document.createElement('div');
    curtain.id = 'pageCurtain';
    curtain.className = 'page-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(curtain);
  }
})();

/* ===== KINETIC PRELOADER + HERO CHOREOGRAPHY ===== */
let heroTriggered = false;
function triggerHeroEntrance() {
  if (heroTriggered) return;
  heroTriggered = true;
  document.body.classList.add('hero-ready');
  startCounters();
}

(function initPreloader() {
  const pre = $('#preloader');
  if (!pre || prefersReduced) {
    if (pre) pre.classList.add('gone');
    requestAnimationFrame(triggerHeroEntrance);
    return;
  }
  const pctEl = $('#preloaderPct');
  const barEl = $('#preloaderBar');
  let val = 0;
  let loaded = document.readyState === 'complete';
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    if (pctEl) pctEl.textContent = '100%';
    if (barEl) barEl.style.transform = 'scaleX(1)';
    setTimeout(() => {
      pre.classList.add('gone');
      setTimeout(triggerHeroEntrance, 140);
    }, 140);
  };

  const step = () => {
    if (done) return;
    const target = loaded ? 100 : 84;
    val += Math.max(2, (target - val) * (loaded ? 0.28 : 0.12));
    if (val > 99.2 && loaded) {
      finish();
      return;
    }
    const shown = Math.min(99, Math.round(val));
    if (pctEl) pctEl.textContent = String(shown).padStart(2, '0') + '%';
    if (barEl) barEl.style.transform = 'scaleX(' + (shown / 100) + ')';
    requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
  window.addEventListener('load', () => { loaded = true; });
  setTimeout(() => { loaded = true; finish(); }, 2200);
})();

/* ===== ANIMATED STAT COUNTERS ===== */
let countersStarted = false;
function startCounters() {
  if (countersStarted) return;
  const counters = $$('[data-count]');
  if (!counters.length) return;
  countersStarted = true;
  if (prefersReduced) {
    counters.forEach((el) => {
      el.textContent = el.dataset.count + (el.dataset.suffix || '');
    });
    return;
  }
  counters.forEach((el, idx) => {
    const end = parseInt(el.dataset.count, 10) || 0;
    const suffix = el.dataset.suffix || '';
    const duration = 900 + idx * 140;
    const startDelay = 280 + idx * 90;
    el.textContent = '0' + suffix;
    setTimeout(() => {
      const startTime = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(end * eased) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, startDelay);
  });
}

/* ===== THEME (WITH VIEW TRANSITION CIRCULAR RIPPLE) ===== */
function updateThemeButtons(theme) {
  const iconName = theme === 'dark' ? 'sun' : 'moon';
  $$('.theme-toggle, #themeToggle').forEach((btn) => {
    const icon = btn.querySelector('.icon');
    if (icon && window.IhsanIcons) icon.innerHTML = window.IhsanIcons.oct(iconName);
    btn.setAttribute('aria-label', theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن');
    btn.setAttribute('title', theme === 'dark' ? 'Light mode' : 'Dark mode');
  });
}

function applyTheme(theme, event) {
  const commit = () => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch (e) { }
    updateThemeButtons(theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#080b09' : '#f2efe7');
  };

  if (
    event &&
    !prefersReduced &&
    typeof document.startViewTransition === 'function'
  ) {
    const rect = event.currentTarget?.getBoundingClientRect?.();
    const x = rect ? rect.left + rect.width / 2 : (event.clientX || window.innerWidth / 2);
    const y = rect ? rect.top + rect.height / 2 : (event.clientY || window.innerHeight / 2);
    const r = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    document.documentElement.style.setProperty('--vt-x', x + 'px');
    document.documentElement.style.setProperty('--vt-y', y + 'px');
    document.documentElement.style.setProperty('--vt-r', r + 'px');
    document.startViewTransition(commit);
  } else {
    commit();
  }
}

applyTheme(document.documentElement.dataset.theme || 'dark');
$$('.theme-toggle, #themeToggle').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', e);
  });
});

/* ===== LANGUAGE ===== */
let activeNoteId = null;

function setLang(l) {
  lang = l;
  const isAr = l === 'ar';
  document.documentElement.lang = l;
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  document.body.classList.toggle('en', !isAr);
  document.body.style.direction = isAr ? 'rtl' : 'ltr';

  $$('.lang-toggle, #langToggle').forEach((btn) => {
    btn.textContent = isAr ? 'EN' : 'عربي';
  });

  $$('[data-ar][data-en]').forEach((el) => {
    const val = isAr ? el.dataset.ar : el.dataset.en;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.placeholder = val;
    } else if (el.childElementCount === 0) {
      el.textContent = val;
    }
  });
  try { localStorage.setItem('lang', l); } catch (e) { }
  if (activeNoteId) renderNoteContent(activeNoteId);
  requestAnimationFrame(updateRailIndicator);
}

$$('.lang-toggle, #langToggle').forEach((btn) => {
  btn.addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));
});
const savedLang = (() => { try { return localStorage.getItem('lang'); } catch (e) { return null; } })();
if (savedLang) setLang(savedLang);

/* ===== MOBILE MENU ===== */
const mobileMenu = $('#mobileMenu');
const menuToggle = $('#menuToggle');
const menuClose = $('#menuClose');

function openMenu() {
  if (!mobileMenu) return;
  mobileMenu.classList.add('open');
  mobileMenu.setAttribute('aria-hidden', 'false');
  menuToggle?.classList.add('open');
  menuToggle?.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  if (!mobileMenu) return;
  mobileMenu.classList.remove('open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  menuToggle?.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

menuToggle?.addEventListener('click', () => {
  mobileMenu?.classList.contains('open') ? closeMenu() : openMenu();
});
menuClose?.addEventListener('click', closeMenu);
$$('[data-close-menu]').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileMenu?.classList.contains('open')) closeMenu();
});

/* ===== SMOOTH SCROLL ===== */
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  });
});

/* ===== EDITORIAL PAGE TRANSITION CURTAIN ===== */
(function initPageTransitions() {
  const curtain = $('#pageCurtain');
  if (!curtain || prefersReduced) return;
  window.addEventListener('pageshow', () => curtain.classList.remove('active'));
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http')) return;
    e.preventDefault();
    curtain.classList.add('active');
    setTimeout(() => { window.location.href = link.href; }, 220);
  });
})();

/* ===== RAIL ACTIVE + SLIDING INDICATOR ===== */
const sectionEls = $$('main section[id]');
const railLinks = $$('.rail-link');
const railIndicator = $('#railIndicator');

function updateRailIndicator() {
  if (!railIndicator || !railLinks.length) return;
  const active = $('.rail-link.is-active');
  if (!active) return;
  const y = active.offsetTop + active.offsetHeight / 2 - 3;
  railIndicator.style.transform = `translateY(${y}px)`;
  railIndicator.classList.add('ready');
}

function updateRail() {
  if (!railLinks.length) return;
  let current = 'top';
  const scrollPos = window.scrollY + 240;
  sectionEls.forEach((section) => {
    if (scrollPos >= section.offsetTop) current = section.id;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
    current = sectionEls[sectionEls.length - 1]?.id || current;
  }
  railLinks.forEach((link) => {
    link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
  });
  updateRailIndicator();
}
window.addEventListener('scroll', updateRail, { passive: true });
window.addEventListener('resize', updateRailIndicator);
updateRail();

/* ===== SCROLL PROGRESS + PORTRAIT PARALLAX + MARQUEE VELOCITY ===== */
const progress = $('#scrollProgress');
const portraitImg = $('#portraitFrame img');
const marqueeTracks = $$('.ticker-track, .footer-marquee-track');
let lastScrollY = window.scrollY;
let marqueeBoostTimer;

function onScrollEffects() {
  const y = window.scrollY;
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
  }
  if (!prefersReduced) {
    if (portraitImg && y < window.innerHeight * 1.2) {
      const shift = Math.min(36, y * 0.055);
      portraitImg.style.transform = `translateY(${shift}px) scale(1.06)`;
    }
    const delta = Math.abs(y - lastScrollY);
    if (delta > 6 && marqueeTracks.length) {
      const rate = Math.min(2.6, 1 + delta * 0.03);
      marqueeTracks.forEach((track) => {
        track.getAnimations?.().forEach((anim) => { anim.playbackRate = rate; });
      });
      clearTimeout(marqueeBoostTimer);
      marqueeBoostTimer = setTimeout(() => {
        marqueeTracks.forEach((track) => {
          track.getAnimations?.().forEach((anim) => { anim.playbackRate = 1; });
        });
      }, 140);
    }
  }
  lastScrollY = y;
}
window.addEventListener('scroll', onScrollEffects, { passive: true });
window.addEventListener('resize', onScrollEffects);
onScrollEffects();

/* ===== LOCAL TIME (WITH TICKING COLON) ===== */
function updateLocalTime() {
  const el = $('#localTime');
  if (!el) return;
  try {
    const str = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Baghdad', hour: '2-digit', minute: '2-digit', hour12: false
    }).format(new Date());
    const parts = str.split(':');
    if (parts.length === 2) {
      el.innerHTML = parts[0] + '<span class="clock-sep">:</span>' + parts[1];
    } else {
      el.textContent = str;
    }
  } catch (e) { }
}
updateLocalTime();
setInterval(updateLocalTime, 30000);

/* ===== UNIFIED PHYSICS LOOP: CURSOR GLOW + KINETIC RING + PROJECT PREVIEW ===== */
if (canHover && !prefersReduced) {
  const glow = $('#cursorGlow');
  const ring = $('#cursorRing');
  const ringLabel = ring?.querySelector('.cursor-label');
  const projectPreview = $('#projectPreview');
  const previewImg = projectPreview?.querySelector('img');
  const previewTitle = $('#previewTitle');
  const previewYear = $('#previewYear');

  let mx = -400, my = -400;
  let rx = -400, ry = -400;
  let px = -400, py = -400;
  let ptx = -400, pty = -400;
  let previewOpen = false;
  let pointerSeen = false;
  let rafId = null;

  const scheduleTick = () => {
    if (!rafId) rafId = requestAnimationFrame(tickPhysics);
  };

  const tickPhysics = () => {
    rafId = null;
    let keepGoing = false;

    if (ring && pointerSeen) {
      const dx = mx - rx;
      const dy = my - ry;
      rx += dx * 0.2;
      ry += dy * 0.2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) keepGoing = true;
    }

    if (projectPreview && previewOpen) {
      const dx = ptx - px;
      const dy = pty - py;
      px += dx * 0.15;
      py += dy * 0.15;
      const tilt = Math.max(-7, Math.min(7, dx * 0.16));
      projectPreview.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35 || Math.abs(tilt) > 0.1) keepGoing = true;
    }

    if (keepGoing) rafId = requestAnimationFrame(tickPhysics);
  };

  const computePreviewTarget = (clientX, clientY) => {
    const w = 316, h = 236, pad = 26;
    let x = clientX + pad;
    let y = clientY - h * 0.42;
    if (x + w > window.innerWidth - 16) x = clientX - w - pad;
    if (y < 16) y = 16;
    if (y + h > window.innerHeight - 16) y = window.innerHeight - h - 16;
    ptx = x;
    pty = y;
  };

  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    if (!pointerSeen) {
      pointerSeen = true;
      rx = mx;
      ry = my;
      glow?.classList.add('active');
      ring?.classList.add('visible');
    }
    if (glow) {
      glow.style.setProperty('--cx', mx + 'px');
      glow.style.setProperty('--cy', my + 'px');
    }
    if (previewOpen) computePreviewTarget(mx, my);
    scheduleTick();
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    ring?.classList.remove('visible');
    glow?.classList.remove('active');
  });
  document.addEventListener('pointerenter', () => {
    if (pointerSeen) {
      ring?.classList.add('visible');
      glow?.classList.add('active');
    }
  });

  /* Cursor morphing on interactive elements */
  const hoverSelector = 'a, button, summary, input, textarea';
  document.addEventListener('pointerover', (e) => {
    if (!ring) return;
    const labeled = e.target.closest('[data-cursor]');
    if (labeled) {
      const mode = labeled.dataset.cursor;
      const text = mode === 'read'
        ? (lang === 'ar' ? 'قراءة ↗' : 'Read ↗')
        : (lang === 'ar' ? 'عرض ↗' : 'View ↗');
      if (ringLabel) ringLabel.textContent = text;
      ring.classList.add('is-label');
      ring.classList.remove('is-hover');
      return;
    }
    if (e.target.closest(hoverSelector)) {
      ring.classList.add('is-hover');
      ring.classList.remove('is-label');
    }
  });
  document.addEventListener('pointerout', (e) => {
    if (!ring) return;
    if (e.target.closest('[data-cursor]')) ring.classList.remove('is-label');
    if (e.target.closest(hoverSelector)) ring.classList.remove('is-hover');
  });

  /* Project hover preview with smooth physics & preloaded images */
  if (projectPreview) {
    const rows = $$('.project-row[data-img]');
    rows.forEach((row) => {
      const img = new Image();
      img.src = row.dataset.img;
      row.addEventListener('pointerenter', (e) => {
        if (previewImg && row.dataset.img) previewImg.src = row.dataset.img;
        if (previewTitle) previewTitle.textContent = row.dataset.title || '';
        if (previewYear) previewYear.textContent = row.dataset.year || '';
        computePreviewTarget(e.clientX, e.clientY);
        if (!previewOpen) {
          px = ptx;
          py = pty;
        }
        previewOpen = true;
        projectPreview.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(0deg)`;
        projectPreview.classList.add('show');
        scheduleTick();
      });
      row.addEventListener('pointerleave', () => {
        previewOpen = false;
        projectPreview.classList.remove('show');
      });
    });
    window.addEventListener('scroll', () => {
      if (previewOpen) {
        previewOpen = false;
        projectPreview.classList.remove('show');
      }
    }, { passive: true });
  }
}

/* ===== HERO PORTRAIT 3D TILT + SHEEN ===== */
(function initPortraitTilt() {
  const frame = $('#portraitFrame');
  if (!frame || !canHover || prefersReduced) return;
  frame.addEventListener('pointermove', (e) => {
    const rect = frame.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 10;
    const ry = (x - 0.5) * 10;
    frame.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
    frame.style.setProperty('--px', (x * 100).toFixed(1) + '%');
    frame.style.setProperty('--py', (y * 100).toFixed(1) + '%');
  });
  frame.addEventListener('pointerleave', () => {
    frame.style.transform = '';
  });
})();

/* ===== INTERACTIVE POINTER SPOTLIGHT CARDS ===== */
(function initSpotlights() {
  if (!canHover || prefersReduced) return;
  $$('[data-spotlight]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });
})();

/* ===== MAGNETIC BUTTONS ===== */
(function initMagnetic() {
  if (!canHover || prefersReduced) return;
  $$('[data-magnetic]').forEach((el) => {
    const strength = el.classList.contains('btn') ? 0.16 : 0.26;
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
})();

/* ===== SMOOTH ANIMATED ACCORDIONS (SERVICES & FAQ) ===== */
(function initAccordions() {
  const detailsList = $$('.service-item, .faq-row');
  if (!detailsList.length) return;

  function animateDetails(details, shouldOpen) {
    const summary = details.querySelector('summary');
    if (!summary) return;
    if (prefersReduced || typeof details.animate !== 'function') {
      details.open = shouldOpen;
      return;
    }
    if (details._anim) details._anim.cancel();

    if (shouldOpen) {
      const startH = details.offsetHeight;
      details.open = true;
      const endH = details.offsetHeight;
      details._anim = details.animate(
        [{ height: startH + 'px' }, { height: endH + 'px' }],
        { duration: 360, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      );
      details._anim.onfinish = () => { details._anim = null; };
    } else {
      const startH = details.offsetHeight;
      const endH = summary.offsetHeight;
      details._anim = details.animate(
        [{ height: startH + 'px' }, { height: endH + 'px' }],
        { duration: 280, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      );
      details._anim.onfinish = () => {
        details.open = false;
        details._anim = null;
      };
    }
  }

  detailsList.forEach((details) => {
    const summary = details.querySelector('summary');
    if (!summary) return;
    summary.addEventListener('click', (e) => {
      e.preventDefault();
      const opening = !details.open;
      if (opening && details.classList.contains('service-item')) {
        $$('.service-item[open]').forEach((other) => {
          if (other !== details) animateDetails(other, false);
        });
      }
      animateDetails(details, opening);
    });
  });
})();

/* ===== SCROLL REVEAL (HOMEPAGE + CASE STUDIES + RESUME) ===== */
(function initReveals() {
  const els = $$('[data-reveal]');
  if (!els.length) return;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('reveal', 'in'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

  els.forEach((el) => {
    el.classList.add('reveal');
    observer.observe(el);
  });

  /* Safety fallback so nothing is ever left hidden on short viewports */
  setTimeout(() => {
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.15) el.classList.add('in');
    });
  }, 1600);
})();

/* ===== ENGINEERING NOTES READER DRAWER (REPORT PATTERN #7) ===== */
const NOTES_DATA = {
  'clean-arch': {
    tag: 'Architecture',
    time: { ar: '4 د قراءة', en: '4 min read' },
    title: {
      ar: 'Clean Architecture في Flutter بدون تعقيد زائد',
      en: 'Clean Architecture in Flutter without over-engineering'
    },
    body: {
      ar: `
        <p>أكبر خطأ يقع فيه مطورو Flutter عند تطبيق Clean Architecture هو نسخ شجرة مجلدات ضخمة لمجرد أن التطبيق يحتوي على 5 شاشات. النتيجة: 6 ملفات لإضافة زر واحد.</p>
        <h3>القاعدة التي أعتمدها في مشاريعي</h3>
        <p>في تطبيقات مثل <strong>Mostar</strong> و<strong>Meney</strong>، أبدأ بتنظيم الكود حسب الميزة (<code>feature-first</code>) وليس حسب الطبقة، وأفصل ثلاث مسؤوليات فقط عند الحاجة:</p>
        <ul>
          <li><strong>Data</strong> — التعامل المباشر مع <code>Supabase</code> أو <code>Hive</code> أو <code>REST APIs</code> وتحويل الـ JSON إلى نماذج نظيفة.</li>
          <li><strong>Domain</strong> — قواعد العمل الأساسية والواجهات المجردة (<code>Repositories</code>) عندما يكون هناك منطق حقيقي قابل للاختبار أو أكثر من مصدر بيانات.</li>
          <li><strong>Presentation</strong> — واجهة Flutter + <code>BLoC / Cubit</code> بدون أي منطق شبكة داخل الـ Widgets.</li>
        </ul>
        <h3>متى تختصر الطبقات؟</h3>
        <p>إذا كانت الميزة مجرد شاشة عرض بسيطة تقرأ من جدول واحد، لا تضف <code>UseCase</code> فارغ يمرر الاستدعاء كما هو. المعمارية الجيدة تُسهّل التغيير بعد 6 أشهر — لا تُبطئك في الأسبوع الأول.</p>
      `,
      en: `
        <p>The biggest trap with Clean Architecture in Flutter is blindly copying a massive folder template for a 5-screen app. You end up touching six files just to add one field.</p>
        <h3>The pragmatic rule I use in production</h3>
        <p>Across apps like <strong>Mostar</strong> and <strong>Meney</strong>, I organize <code>feature-first</code> and enforce clean boundaries only where change actually happens:</p>
        <ul>
          <li><strong>Data</strong> — Talks directly to <code>Supabase</code>, <code>Hive</code>, or <code>REST APIs</code>, mapping raw payloads into typed models.</li>
          <li><strong>Domain</strong> — Holds real business rules and abstract <code>Repositories</code> whenever multiple data sources or non-trivial invariants exist.</li>
          <li><strong>Presentation</strong> — Pure Flutter widgets + <code>BLoC / Cubit</code>, keeping networking and storage completely out of UI code.</li>
        </ul>
        <h3>When to skip ceremony</h3>
        <p>If a feature is a straightforward read view, don't write a pass-through <code>UseCase</code> class that adds zero logic. Good architecture makes month-six edits effortless without slowing week one.</p>
      `
    }
  },
  'offline-first': {
    tag: 'Data & Sync',
    time: { ar: '5 د قراءة', en: '5 min read' },
    title: {
      ar: 'تجربة Offline-First: مزامنة Hive مع Supabase',
      en: 'Offline-first UX: Hive + Supabase sync patterns'
    },
    body: {
      ar: `
        <p>المستخدم على الجوال لا يهتم إن كان الاتصال بطيئاً في موقع بناء أو داخل مصعد. التطبيق الذي يعرض شاشة تحميل بيضاء مع كل فتح يشعره بالبطء فوراً.</p>
        <h3>القراءة المحلية أولاً خلال أقل من 16ms</h3>
        <p>في <strong>NewsLingo</strong> و<strong>SplitEase</strong>، المصدر الأول للواجهة هو <code>Hive</code>. فور فتح الشاشة، تُعرض البيانات المخزّنة محلياً بدون انتظار الشبكة.</p>
        <ul>
          <li><strong>Stale-while-revalidate</strong> — اعرض النسخة المحلية فوراً، واطلب التحديث من <code>Supabase</code> في الخلفية ثم حدّث الـ Cubit بهدوء.</li>
          <li><strong>طابور عمليات محلي (Outbox)</strong> — عند تعديل مصروف أو مهمة بدون إنترنت، تُحفظ العملية محلياً مع طابع زمني وتُرفع تلقائياً عند عودة الشبكة.</li>
          <li><strong>واجهة صادقة</strong> — مؤشر صغير وهادئ لحالة المزامنة أفضل بكثير من رسائل خطأ مزعجة تقطع تجربة المستخدم.</li>
        </ul>
        <h3>النتيجة</h3>
        <p>التطبيق يبدو سريعاً بشكل استثنائي حتى على شبكة 3G ضعيفة، لأن الشبكة أصبحت تفصيلة خلفية وليست شرطاً للعرض.</p>
      `,
      en: `
        <p>Mobile users don't care whether they're on a construction site or in an elevator with weak signal. An app that blocks on a spinner every launch immediately feels sluggish.</p>
        <h3>Read local first in under 16ms</h3>
        <p>In <strong>NewsLingo</strong> and <strong>SplitEase</strong>, the UI always reads from <code>Hive</code> first. Screens render instantly from local state before a single network byte moves.</p>
        <ul>
          <li><strong>Stale-while-revalidate</strong> — Paint cached records immediately, fetch fresh rows from <code>Supabase</code> in the background, and emit an updated Cubit state silently.</li>
          <li><strong>Local outbox queue</strong> — Offline edits are persisted locally with timestamps and flushed idempotently once connectivity returns.</li>
          <li><strong>Calm sync status</strong> — A subtle indicator beats modal error dialogs that interrupt the user's flow.</li>
        </ul>
        <h3>Why it matters</h3>
        <p>The product feels instantaneous even on shaky 3G because the network is treated as a background sync channel rather than a render blocker.</p>
      `
    }
  },
  'flutter-60fps': {
    tag: 'Performance',
    time: { ar: '4 د قراءة', en: '4 min read' },
    title: {
      ar: 'تطبيقات Flutter بسرعة 60/120 إطار: قائمة فحص عملية',
      en: 'Keeping Flutter at 60/120fps: a practical checklist'
    },
    body: {
      ar: `
        <p>سلاسة التطبيق ليست رفاهية بصرية — هي أول إشارة يلتقطها المستخدم ليحكم إن كان المنتج احترافياً. هذه القائمة القصيرة أراجعها قبل كل إطلاق:</p>
        <ul>
          <li><strong>تقليص نطاق إعادة البناء</strong> — استخدم <code>BlocSelector</code> أو <code>buildWhen</code> حتى لا تعيد بناء شاشة كاملة بسبب تغيّر عدّاد صغير.</li>
          <li><strong>عزل الرسوميات المكلفة</strong> — ضع <code>RepaintBoundary</code> حول الرسوم المتحركة المستمرة أو البطاقات ذات الظلال المعقدة.</li>
          <li><strong>ضبط أبعاد الصور في الذاكرة</strong> — استخدم <code>cacheWidth</code> و<code>cacheHeight</code> للصور داخل القوائم الطويلة لتجنب استهلاك الذاكرة وتقطيع السكرول.</li>
          <li><strong>الاختبار في وضع Profile</strong> — لا تحكم أبداً على الأداء في وضع Debug؛ افحص <code>Flutter DevTools</code> على جهاز أندرويد متوسط حقيقي.</li>
        </ul>
        <h3>الخلاصة</h3>
        <p>معظم مشاكل التقطيع في Flutter لا تأتي من المحرك نفسه، بل من إعادة بناء غير ضرورية أو صور ضخمة غير مضبوطة الحجم.</p>
      `,
      en: `
        <p>Frame smoothness isn't polish you tack on at the end — it's the first signal users feel when judging product craft. Here is the short checklist I run before every release:</p>
        <ul>
          <li><strong>Scope rebuilds tightly</strong> — Use <code>BlocSelector</code> and <code>buildWhen</code> so a tiny badge change never rebuilds an entire page tree.</li>
          <li><strong>Isolate heavy layers</strong> — Wrap continuous animations or complex blurred cards in <code>RepaintBoundary</code>.</li>
          <li><strong>Size decoded images</strong> — Pass <code>cacheWidth</code> / <code>cacheHeight</code> for list thumbnails so high-res photos don't spike memory or jank scrolling.</li>
          <li><strong>Profile on real hardware</strong> — Never judge smoothness in Debug mode; inspect frame timings in <code>Flutter DevTools</code> on a real mid-range Android device.</li>
        </ul>
        <h3>Bottom line</h3>
        <p>Most Flutter jank isn't the engine — it's accidental tree rebuilds and oversized uncached images.</p>
      `
    }
  }
};

const noteDrawer = $('#noteDrawer');
const noteDrawerTitle = $('#noteDrawerTitle');
const noteDrawerTag = $('#noteDrawerTag');
const noteDrawerTime = $('#noteDrawerTime');
const noteDrawerBody = $('#noteDrawerBody');
const noteDrawerScroll = $('#noteDrawerScroll');
const noteDrawerProgress = $('#noteDrawerProgress');

function renderNoteContent(id) {
  const note = NOTES_DATA[id];
  if (!note) return;
  if (noteDrawerTag) noteDrawerTag.textContent = note.tag;
  if (noteDrawerTime) noteDrawerTime.textContent = note.time[lang] || note.time.en;
  if (noteDrawerTitle) noteDrawerTitle.textContent = note.title[lang] || note.title.en;
  if (noteDrawerBody) noteDrawerBody.innerHTML = note.body[lang] || note.body.en;
}

function openNote(id) {
  if (!noteDrawer || !NOTES_DATA[id]) return;
  activeNoteId = id;
  renderNoteContent(id);
  if (noteDrawerScroll) noteDrawerScroll.scrollTop = 0;
  if (noteDrawerProgress) noteDrawerProgress.style.transform = 'scaleX(0)';
  noteDrawer.classList.add('open');
  noteDrawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeNote() {
  if (!noteDrawer) return;
  noteDrawer.classList.remove('open');
  noteDrawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  activeNoteId = null;
}

if (noteDrawer) {
  $$('.note-row[data-note]').forEach((btn) => {
    btn.addEventListener('click', () => openNote(btn.dataset.note));
  });
  $('#noteDrawerClose')?.addEventListener('click', closeNote);
  $$('[data-note-close]').forEach((el) => el.addEventListener('click', closeNote));
  noteDrawerScroll?.addEventListener('scroll', () => {
    if (!noteDrawerProgress) return;
    const max = noteDrawerScroll.scrollHeight - noteDrawerScroll.clientHeight;
    noteDrawerProgress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, noteDrawerScroll.scrollTop / max) : 0) + ')';
  }, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && noteDrawer.classList.contains('open')) closeNote();
  });
}

/* ===== TOAST / COPY EMAIL ===== */
let toastTimer;
function showToast(message) {
  let toast = $('#toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

async function copyEmail() {
  const email = 'mohammedihsanflayyih@gmail.com';
  try {
    await navigator.clipboard.writeText(email);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = email;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (err) { }
    ta.remove();
  }
  showToast(lang === 'ar' ? 'تم نسخ البريد الإلكتروني' : 'Email copied');
}

const copyEmailBtn = $('#copyEmailBtn');
if (copyEmailBtn) {
  let copyResetTimer;
  copyEmailBtn.addEventListener('click', async () => {
    await copyEmail();
    const icon = copyEmailBtn.querySelector('.icon');
    const label = copyEmailBtn.querySelector('[data-ar][data-en]');
    copyEmailBtn.classList.add('copied');
    if (icon && window.IhsanIcons) icon.innerHTML = window.IhsanIcons.oct('check');
    if (label) label.textContent = lang === 'ar' ? 'تم النسخ' : 'Copied';
    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      copyEmailBtn.classList.remove('copied');
      if (icon && window.IhsanIcons) icon.innerHTML = window.IhsanIcons.oct('copy');
      if (label) label.textContent = lang === 'ar' ? label.dataset.ar : label.dataset.en;
    }, 2000);
  });
}

/* ===== CONTACT FORM (REAL GO BACKEND) ===== */
const form = $('#contactForm');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#submitBtn');
    if (!btn || btn.disabled) return;

    const api = window.IHSAN_API || '';
    const orig = btn.innerHTML;
    const payload = {
      name: ($('#fname')?.value || '').trim(),
      email: ($('#femail')?.value || '').trim(),
      subject: ($('#fsubject')?.value || '').trim(),
      message: ($('#fmessage')?.value || '').trim(),
      website: ($('#fwebsite')?.value || '').trim()
    };
    const sending = lang === 'ar' ? 'جارٍ الإرسال…' : 'Sending…';
    const success = lang === 'ar' ? 'تم إرسال رسالتك!' : 'Message sent!';
    const failure = lang === 'ar' ? 'تعذّر الإرسال، حاول مرة أخرى' : 'Could not send, please try again';

    btn.disabled = true;
    btn.innerHTML = '<span>' + sending + '</span>';

    try {
      if (!api) throw new Error('API is not configured');
      const res = await fetch(api + '/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'request failed');
      btn.innerHTML = '<span>✓ ' + success + '</span>';
      form.reset();
    } catch (err) {
      btn.innerHTML = '<span>✕ ' + failure + '</span>';
    } finally {
      setTimeout(() => {
        btn.innerHTML = orig;
        btn.disabled = false;
      }, 3500);
    }
  });
}

/* ===== COMMAND PALETTE + KEYBOARD CHORDS (G + W/A/S/P/N/C/R) ===== */
const cmdk = $('#cmdk');
const cmdkInput = $('#cmdkInput');
const cmdkList = $('#cmdkList');
const cmdkOpenBtn = $('#cmdkOpen');
const cmdkItems = $$('.cmdk-item');
let cmdkIndex = 0;
let lastChordKey = '';
let lastChordTime = 0;

function cmdkVisible() {
  return cmdkItems.filter((item) => item.style.display !== 'none');
}
function setCmdkActive() {
  const visible = cmdkVisible();
  cmdkItems.forEach((item) => item.classList.remove('active'));
  if (!visible.length) return;
  cmdkIndex = (cmdkIndex + visible.length) % visible.length;
  visible[cmdkIndex].classList.add('active');
  visible[cmdkIndex].scrollIntoView({ block: 'nearest' });
}
function filterCmdk(query) {
  const q = (query || '').trim().toLowerCase();
  cmdkItems.forEach((item) => {
    const label = item.querySelector('[data-ar][data-en]');
    const hay = (item.textContent + ' ' + (label ? label.dataset.ar + ' ' + label.dataset.en : '')).toLowerCase();
    item.style.display = (!q || hay.includes(q)) ? '' : 'none';
  });
  const visible = cmdkVisible();
  let empty = $('#cmdkEmpty');
  if (!visible.length) {
    if (!empty) {
      empty = document.createElement('div');
      empty.id = 'cmdkEmpty';
      empty.className = 'cmdk-empty';
      empty.textContent = lang === 'ar' ? 'لا توجد نتائج' : 'No results';
      cmdkList?.appendChild(empty);
    }
  } else if (empty) {
    empty.remove();
  }
  cmdkIndex = 0;
  setCmdkActive();
}
function openCmdk() {
  if (!cmdk) return;
  cmdk.classList.add('open');
  cmdk.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  if (cmdkInput) cmdkInput.value = '';
  filterCmdk('');
  setTimeout(() => cmdkInput && cmdkInput.focus(), 40);
}
function closeCmdk() {
  if (!cmdk) return;
  cmdk.classList.remove('open');
  cmdk.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
function runCmd(cmd) {
  const section = document.getElementById(cmd);
  if (section) {
    closeCmdk();
    section.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    return;
  }
  if (cmd === 'theme') {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    showToast(document.documentElement.dataset.theme === 'dark'
      ? (lang === 'ar' ? 'الوضع الداكن' : 'Dark mode')
      : (lang === 'ar' ? 'الوضع الفاتح' : 'Light mode'));
  } else if (cmd === 'lang') {
    setLang(lang === 'ar' ? 'en' : 'ar');
  } else if (cmd === 'resume') {
    window.location.href = 'resume.html';
    return;
  } else if (cmd === 'cv') {
    const a = document.createElement('a');
    a.href = 'MOHAMMED%20FLAYYIH.CV%20.docx';
    a.download = 'Mohammed-Ihsan-CV.docx';
    a.click();
  } else if (cmd === 'email') {
    copyEmail();
  } else if (cmd === 'chat') {
    closeCmdk();
    document.getElementById('chatToggleBtn')?.click();
    return;
  }
  closeCmdk();
}

if (cmdk) {
  cmdkOpenBtn?.addEventListener('click', openCmdk);
  cmdkInput?.addEventListener('input', () => filterCmdk(cmdkInput.value));
  cmdk.addEventListener('click', (e) => {
    if (e.target.hasAttribute('data-cmdk-close')) closeCmdk();
  });
  cmdkList?.addEventListener('click', (e) => {
    const item = e.target.closest('.cmdk-item');
    if (item) runCmd(item.dataset.cmd);
  });
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      cmdk.classList.contains('open') ? closeCmdk() : openCmdk();
      return;
    }
    if (e.key === 'Escape' && cmdk.classList.contains('open')) {
      closeCmdk();
      return;
    }
    if (!typing && !cmdk.classList.contains('open') && !noteDrawer?.classList.contains('open')) {
      if (e.key === '/') {
        e.preventDefault();
        openCmdk();
        return;
      }
      const k = e.key.toLowerCase();
      const now = Date.now();
      if (lastChordKey === 'g' && now - lastChordTime < 700) {
        const chordMap = { w: 'work', a: 'about', s: 'services', p: 'process', n: 'notes', c: 'contact', r: 'resume' };
        if (chordMap[k]) {
          e.preventDefault();
          runCmd(chordMap[k]);
          lastChordKey = '';
          return;
        }
      }
      if (k === 'g' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        lastChordKey = 'g';
        lastChordTime = now;
      } else {
        lastChordKey = '';
      }
    }
    if (!cmdk.classList.contains('open')) return;
    const visible = cmdkVisible();
    if (!visible.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      cmdkIndex++;
      setCmdkActive();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      cmdkIndex--;
      setCmdkActive();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      visible[cmdkIndex]?.click();
    }
  });
}

/* ===== CHATBOT ===== */
const botReplies = {
  ar: {
    services: 'أقدّم تطبيقات iOS وAndroid عبر Flutter، تحويل تصميم Figma لواجهات، إدارة حالة ومعمارية Clean، ربط APIs وFirebase/Supabase، تحسين الأداء، والنشر على المتاجر.',
    projects: 'أبرز مشاريعي: Mostar لإدارة مشاريع البناء، NewsLingo لتعلم الإنجليزية عبر الأخبار، SplitEase لتقسيم الفواتير، وMeney لإدارة التمويل الشخصي. التفاصيل في قسم الأعمال.',
    available: 'نعم، محمد متاح حالياً للعمل الحر والعقود والدوام الكامل أو الجزئي. يسعدني ترتيب التواصل معه.',
    contact: 'تقدر تتواصل عبر البريد mohammedihsanflayyih@gmail.com أو واتساب ‎+964 775 533 2607، أو عبر نموذج التواصل في أسفل الصفحة.'
  },
  en: {
    services: 'I build iOS and Android apps with Flutter, convert Figma designs into UI, set up Clean Architecture and state management, integrate APIs/Firebase/Supabase, optimize performance, and publish to the stores.',
    projects: 'Key projects: Mostar (construction management), NewsLingo (English through news), SplitEase (bill splitting), and Meney (personal finance). Full details are in the Work section.',
    available: 'Yes, Mohammed is currently available for freelance, contract, and full/partial-time work. Happy to connect you.',
    contact: 'Reach Mohammed at mohammedihsanflayyih@gmail.com, WhatsApp +964 775 533 2607, or the contact form at the bottom of the page.'
  }
};

const chatToggleBtn = $('#chatToggleBtn');
const chatWindow = $('#chatWindow');
const chatCloseBtn = $('#chatCloseBtn');
const chatMessages = $('#chatMessages');
const chatInput = $('#chatInput');
const chatSendBtn = $('#chatSendBtn');

if (chatToggleBtn && chatWindow) {
  const chatTooltip = $('#chatTooltip');
  if (chatTooltip) {
    setTimeout(() => { if (window.scrollY < 120) chatTooltip.classList.add('show'); }, 1900);
    setTimeout(() => chatTooltip.classList.remove('show'), 11900);
    window.addEventListener('scroll', () => chatTooltip.classList.remove('show'), { passive: true });
  }
  if (chatSendBtn) chatSendBtn.disabled = true;

  chatToggleBtn.addEventListener('click', () => {
    chatWindow.classList.toggle('open');
    chatToggleBtn.classList.toggle('open');
    if (chatTooltip) chatTooltip.classList.remove('show');
    if (chatWindow.classList.contains('open') && chatInput) chatInput.focus();
  });
  chatCloseBtn?.addEventListener('click', () => {
    chatWindow.classList.remove('open');
    chatToggleBtn.classList.remove('open');
  });

  function escapeChatHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function formatChat(str) {
    return escapeChatHtml(str).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  }
  function addChatMessage(textAr, textEn, sender) {
    const msg = document.createElement('div');
    msg.className = 'chat-msg ' + sender;
    msg.dataset.ar = textAr;
    msg.dataset.en = textEn;
    msg.innerHTML = formatChat(lang === 'ar' ? textAr : textEn);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  function showChatTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'chat-msg bot typing';
    indicator.id = 'chatTypingIndicator';
    indicator.innerHTML = '<div class="chat-typing-dots"><span class="chat-typing-dot"></span><span class="chat-typing-dot"></span><span class="chat-typing-dot"></span></div>';
    chatMessages.appendChild(indicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  function removeChatTypingIndicator() {
    $('#chatTypingIndicator')?.remove();
  }
  function detectIntent(text) {
    const t = text.toLowerCase();
    if (t.includes('خدم') || t.includes('service') || t.includes('تطور') || t.includes('برمج') || t.includes('flutter')) return 'services';
    if (t.includes('مشروع') || t.includes('project') || t.includes('work') || t.includes('تطبيق') || t.includes('app')) return 'projects';
    if (t.includes('متاح') || t.includes('توظيف') || t.includes('hire') || t.includes('avail') || t.includes('job')) return 'available';
    if (t.includes('تواصل') || t.includes('contact') || t.includes('email') || t.includes('ايميل') || t.includes('واتس') || t.includes('whatsapp')) return 'contact';
    return '';
  }
  let chatBusy = false;
  async function fetchBotReply(text, key) {
    const api = window.IHSAN_API || '';
    if (api) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 30000);
        const res = await fetch(api + '/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, lang: lang }),
          signal: controller.signal
        });
        clearTimeout(timer);
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.reply) return data.reply;
      } catch (err) { }
    }
    const intent = key || detectIntent(text);
    if (intent && botReplies[lang]?.[intent]) return botReplies[lang][intent];
    return lang === 'ar'
      ? 'تعذّر الوصول للمساعد حالياً. تقدر تتواصل مباشرة عبر البريد mohammedihsanflayyih@gmail.com أو واتساب ‎+964 775 533 2607.'
      : 'The assistant is unavailable right now. Reach Mohammed at mohammedihsanflayyih@gmail.com or WhatsApp +964 775 533 2607.';
  }
  async function answerChat(promptAr, promptEn, key) {
    if (chatBusy) return;
    chatBusy = true;
    addChatMessage(promptAr, promptEn, 'user');
    showChatTypingIndicator();
    try {
      const reply = await fetchBotReply(lang === 'ar' ? promptAr : promptEn, key);
      removeChatTypingIndicator();
      addChatMessage(reply, reply, 'bot');
    } finally {
      chatBusy = false;
    }
  }
  const sugKeys = ['services', 'projects', 'available', 'contact'];
  $$('.chat-sug-btn').forEach((btn, index) => {
    btn.addEventListener('click', () => answerChat(btn.dataset.ar, btn.dataset.en, sugKeys[index]));
  });
  if (chatInput && chatSendBtn) {
    chatInput.addEventListener('input', () => {
      const hasText = chatInput.value.trim().length > 0;
      chatSendBtn.classList.toggle('active', hasText);
      chatSendBtn.disabled = !hasText;
    });
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        chatSendBtn.click();
      }
    });
    chatSendBtn.addEventListener('click', () => {
      const text = chatInput.value.trim();
      if (!text || chatBusy) return;
      chatInput.value = '';
      chatSendBtn.classList.remove('active');
      chatSendBtn.disabled = true;
      answerChat(text, text, '');
    });
  }
}
