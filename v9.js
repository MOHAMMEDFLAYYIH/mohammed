/* ==========================================================================
   v9.0 — SPATIAL 3D STUDIO & KINETIC INTERACTION ENGINE
   Zero external libraries · Progressive enhancement · Reduced-motion safe
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  /* ---------------------------------------------------------
     1. Base UI: Clock, Mobile Menu, Year, Copy Email, Topics, Contact Form
     --------------------------------------------------------- */

  /* Live Baghdad Clock (UTC+3) */
  var clockEl = $('#baghdadClock');
  function updateClock() {
    if (!clockEl) return;
    try {
      var fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Baghdad',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      clockEl.textContent = fmt.format(new Date());
    } catch (e) {
      var d = new Date();
      clockEl.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* Footer year */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Mobile menu (<details>) */
  var menu = $('.mobile-menu') || $('.menu');
  if (menu) {
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () { menu.removeAttribute('open'); });
    });
    document.addEventListener('click', function (e) {
      if (menu.hasAttribute('open') && !menu.contains(e.target)) menu.removeAttribute('open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.hasAttribute('open')) {
        menu.removeAttribute('open');
      }
    });
  }

  /* Copy Email */
  var copyBtn = $('#copyEmail');
  var EMAIL = 'mohammedihsanflayyih@gmail.com';
  if (copyBtn) {
    var copyTimer;
    copyBtn.addEventListener('click', function () {
      var origText = 'نسخ البريد';
      function done() {
        copyBtn.textContent = 'تم النسخ ✓';
        copyBtn.classList.add('copied');
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyBtn.textContent = origText;
          copyBtn.classList.remove('copied');
        }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(done).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
      function fallbackCopy() {
        var ta = document.createElement('textarea');
        ta.value = EMAIL;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { window.location.href = 'mailto:' + EMAIL; }
        document.body.removeChild(ta);
      }
    });
  }

  /* Quick Topic Chips -> Prefill Contact Textarea */
  var topicChips = $$('.topic-chip');
  var msgBox = $('#fmessage');
  if (topicChips.length && msgBox) {
    topicChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var topic = chip.getAttribute('data-topic') || '';
        topicChips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        if (!msgBox.value.trim()) {
          msgBox.value = 'مرحباً محمد، أرغب في التعاون حول: ' + topic + '\n\nتفاصيل المشروع: ';
        } else if (msgBox.value.indexOf(topic) === -1) {
          msgBox.value = '[' + topic + ']\n' + msgBox.value;
        }
        msgBox.focus();
      });
    });
  }

  /* Contact Form -> Go Cloudflare Worker API */
  var form = $('#contactForm');
  if (form) {
    var statusEl = $('#formStatus');
    var submitBtn = $('#submitBtn');
    var submitOrig = submitBtn ? submitBtn.innerHTML : '';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!submitBtn || submitBtn.disabled) return;

      var name = (($('#fname') || {}).value || '').trim();
      var email = (($('#femail') || {}).value || '').trim();
      var message = (($('#fmessage') || {}).value || '').trim();
      var website = (($('#fwebsite') || {}).value || '').trim();

      if (!name || !email || !message) {
        setStatus('يرجى إدخال الاسم والبريد الإلكتروني وتفاصيل المشروع.', 'err');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setStatus('يرجى التحقق من صحة البريد الإلكتروني.', 'err');
        return;
      }

      var api = window.IHSAN_API || '';
      if (!api) {
        setStatus('تعذّر الاتصال بالخادم، يرجى المراسلة عبر البريد مباشرة.', 'err');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'جارٍ الإرسال…';
      setStatus('', '');

      fetch(api + '/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          email: email,
          subject: 'رسالة من موقع البورتفوليو (v9)',
          message: message,
          website: website
        })
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            return { ok: res.ok, data: data };
          });
        })
        .then(function (r) {
          if (!r.ok || !r.data.ok) throw new Error((r.data && r.data.error) || 'failed');
          form.reset();
          topicChips.forEach(function (c) { c.classList.remove('is-active'); });
          setStatus('تم استلام رسالتك بنجاح — سأرد عليك خلال أقل من 24 ساعة.', 'ok');
        })
        .catch(function () {
          setStatus('تعذّر الإرسال حالياً. جرّب مرة أخرى أو تواصل عبر واتساب/البريد.', 'err');
        })
        .then(function () {
          submitBtn.disabled = false;
          submitBtn.innerHTML = submitOrig;
        });
    });

    function setStatus(text, kind) {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.className = 'form-status' + (kind ? ' ' + kind : '');
    }
  }

  /* ---------------------------------------------------------
     2. Interactive 3D Phone App Switcher (Works even with reduced motion)
     --------------------------------------------------------- */
  var stageTabs = $$('.stage-tab');
  var heroStage = $('#heroStage');
  var phoneScreen = $('#phoneScreen');
  var phoneScreenImg = $('#phoneScreenImg');
  var phoneBadge = $('#phoneBadge');
  var phoneTitle = $('#phoneTitle');
  var phoneMeta = $('#phoneMeta');
  var phoneLink = $('#phoneLink');
  var chipArchText = $('#chipArchText');
  var activeAppIdx = 0;
  var autoCycleTimer = null;
  var userInteractedWithStage = false;

  function selectStageApp(tab, kick3d) {
    if (!tab) return;
    stageTabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    var img = tab.getAttribute('data-img');
    var badge = tab.getAttribute('data-badge');
    var title = tab.getAttribute('data-title');
    var meta = tab.getAttribute('data-meta');
    var arch = tab.getAttribute('data-arch');
    var href = tab.getAttribute('data-href');
    var accent = tab.getAttribute('data-accent') || '#c8ff3d';

    if (heroStage) heroStage.style.setProperty('--stage-accent', accent);
    if (phoneScreen) phoneScreen.classList.add('is-switching');

    /* Subtle 3D impulse rotation when switching app */
    if (kick3d && !reduce && heroStage) {
      var idx = parseInt(tab.getAttribute('data-app') || '0', 10);
      var angleY = (idx % 2 === 0 ? 18 : -16);
      heroStage.style.setProperty('--ry', angleY + 'deg');
      heroStage.style.setProperty('--rx', '-6deg');
    }

    setTimeout(function () {
      if (phoneScreenImg && img) phoneScreenImg.src = img;
      if (phoneBadge && badge) phoneBadge.textContent = badge;
      if (phoneTitle && title) phoneTitle.textContent = title;
      if (phoneMeta && meta) phoneMeta.textContent = meta;
      if (chipArchText && arch) chipArchText.textContent = arch;
      if (phoneLink && href) phoneLink.href = href;
      if (phoneScreen) phoneScreen.classList.remove('is-switching');
    }, reduce ? 0 : 160);
  }

  if (stageTabs.length) {
    stageTabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        userInteractedWithStage = true;
        activeAppIdx = idx;
        selectStageApp(tab, true);
      });
    });

    if (!reduce) {
      autoCycleTimer = setInterval(function () {
        if (userInteractedWithStage || document.hidden) return;
        activeAppIdx = (activeAppIdx + 1) % stageTabs.length;
        selectStageApp(stageTabs[activeAppIdx], true);
      }, 4600);
    }
  }

  /* ---------------------------------------------------------
     3. Motion, 3D Physics & Spatial Canvas (Skipped if prefers-reduced-motion)
     --------------------------------------------------------- */
  if (reduce) {
    $$('.reveal').forEach(function (el) { el.classList.add('is-in'); });
    return;
  }

  /* 3A. Interactive 3D Starfield & Constellation Canvas */
  (function initSpatialCanvas() {
    var canvas = $('#bgCanvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var nodes = [];
    var count = window.innerWidth < 768 ? 28 : 54;
    var pointerX = 0.5, pointerY = 0.35;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (var i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        z: 0.3 + Math.random() * 0.9,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: 1 + Math.random() * 1.6,
        lime: Math.random() > 0.38
      });
    }

    if (fine) {
      window.addEventListener('pointermove', function (e) {
        pointerX = e.clientX / Math.max(1, w);
        pointerY = e.clientY / Math.max(1, h);
      }, { passive: true });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      var ox = (pointerX - 0.5) * 34;
      var oy = (pointerY - 0.5) * 34;

      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx * n.z;
        n.y += n.vy * n.z;
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;

        var px = n.x + ox * n.z;
        var py = n.y + oy * n.z;

        ctx.beginPath();
        ctx.arc(px, py, n.r * n.z, 0, Math.PI * 2);
        ctx.fillStyle = n.lime
          ? 'rgba(200, 255, 61, ' + (0.22 * n.z).toFixed(2) + ')'
          : 'rgba(56, 189, 248, ' + (0.2 * n.z).toFixed(2) + ')';
        ctx.fill();

        /* Connect nearby nodes in 3D projection */
        for (var j = i + 1; j < nodes.length; j++) {
          var m = nodes[j];
          var mx = m.x + ox * m.z;
          var my = m.y + oy * m.z;
          var dx = px - mx;
          var dy = py - my;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(mx, my);
            ctx.strokeStyle = 'rgba(200, 255, 61, ' + ((1 - dist / 130) * 0.065).toFixed(3) + ')';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  /* 3B. 3D Phone Stage Pointer Tracking */
  if (heroStage && fine) {
    var heroSection = $('.hero') || heroStage;
    heroSection.addEventListener('pointermove', function (e) {
      userInteractedWithStage = true;
      var rect = heroStage.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width * 0.65)));
      var dy = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height * 0.65)));

      var ry = (dx * 22).toFixed(2) + 'deg';
      var rx = (-dy * 16).toFixed(2) + 'deg';
      var gx = Math.round(50 + dx * 40) + '%';
      var gy = Math.round(45 + dy * 40) + '%';

      heroStage.style.setProperty('--ry', ry);
      heroStage.style.setProperty('--rx', rx);
      heroStage.style.setProperty('--gx', gx);
      heroStage.style.setProperty('--gy', gy);
    }, { passive: true });

    heroSection.addEventListener('pointerleave', function () {
      userInteractedWithStage = false;
      heroStage.style.setProperty('--ry', '16deg');
      heroStage.style.setProperty('--rx', '-8deg');
      heroStage.style.setProperty('--gx', '50%');
      heroStage.style.setProperty('--gy', '35%');
    });
  }

  /* 3C. 3D Tilt Cards + Spotlight Pointer Tracking */
  if (fine) {
    $$('[data-tilt-card]').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / Math.max(1, r.width);
        var py = (e.clientY - r.top) / Math.max(1, r.height);
        var ry = ((px - 0.5) * 9).toFixed(2) + 'deg';
        var rx = ((0.5 - py) * 7).toFixed(2) + 'deg';
        card.style.setProperty('--rx', rx);
        card.style.setProperty('--ry', ry);
        card.style.setProperty('--sx', Math.round(px * 100) + '%');
        card.style.setProperty('--sy', Math.round(py * 100) + '%');
      }, { passive: true });

      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });

    $$('[data-spotlight]').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--sx', Math.round(e.clientX - r.left) + 'px');
        card.style.setProperty('--sy', Math.round(e.clientY - r.top) + 'px');
      }, { passive: true });
    });

    /* Magnetic Buttons */
    $$('[data-magnetic]').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.24;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.24;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      }, { passive: true });
      btn.addEventListener('pointerleave', function () {
        btn.style.transform = '';
      });
    });
  }

  /* 3D. Custom Kinetic Cursor + Work Preview State */
  (function initCursorAndPreview() {
    if (!fine) return;
    var cursor = $('#cursor');
    var labelEl = $('#cursorLabel');
    var preview = $('#workPreview');
    var previewImg = $('#workPreviewImg');
    if (!cursor) return;

    var mx = -100, my = -100, cx = -100, cy = -100;
    var visible = false;

    window.addEventListener('pointermove', function (e) {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        cx = mx;
        cy = my;
        cursor.classList.add('is-visible');
      }
      if (preview && preview.classList.contains('is-on')) {
        preview.style.transform = 'translate3d(' + mx + 'px, ' + my + 'px, 0) scale(1)';
      }
    }, { passive: true });

    document.addEventListener('pointerover', function (e) {
      var target = e.target && e.target.closest ? e.target.closest('a, button, summary, [data-cursor]') : null;
      if (!target) {
        cursor.classList.remove('is-hover', 'has-label');
        return;
      }
      cursor.classList.add('is-hover');
      var customLabel = target.getAttribute('data-cursor') ||
        (target.closest('[data-cursor]') && target.closest('[data-cursor]').getAttribute('data-cursor'));
      if (customLabel && labelEl) {
        labelEl.textContent = customLabel;
        cursor.classList.add('has-label');
      } else {
        cursor.classList.remove('has-label');
      }
    });

    /* Toggle #workPreview.is-on when hovering a work card or work item */
    $$('.work-card, .work-item').forEach(function (item) {
      item.addEventListener('pointerenter', function () {
        if (!preview) return;
        var img = $('img', item);
        if (previewImg && img) previewImg.src = img.currentSrc || img.src;
        preview.classList.add('is-on');
      });
      item.addEventListener('pointerleave', function () {
        if (!preview) return;
        preview.classList.remove('is-on');
      });
    });

    function tick() {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      cursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px, ' + cy.toFixed(1) + 'px, 0)';
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  /* 3E. Word-by-word Heading Split & Scroll Reveal Choreography */
  (function initReveals() {
    $$('.section-head h2').forEach(function (h) {
      /* Preserve inner span structure while animating section headers */
      h.classList.add('title-animated');
    });

    var groups = [
      { nodes: $$('.section-head'), step: 0 },
      { nodes: $$('.work-card, .work-item'), step: 0.08 },
      { nodes: $$('.bento-card'), step: 0.08 },
      { nodes: $$('.pipeline-card'), step: 0.09 },
      { nodes: $$('.note-card'), step: 0.07 },
      { nodes: $$('.contact-shell'), step: 0 },
      { nodes: $$('[data-reveal]'), step: 0.05 }
    ];

    var all = [];
    groups.forEach(function (g) {
      g.nodes.forEach(function (el, idx) {
        if (!el.classList.contains('reveal')) {
          el.classList.add('reveal');
          if (!el.style.getPropertyValue('--d')) {
            el.style.setProperty('--d', (idx * g.step).toFixed(2) + 's');
          }
        }
        all.push(el);
      });
    });

    if (!('IntersectionObserver' in window)) {
      all.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

    all.forEach(function (el) { io.observe(el); });

    /* Safety fallback: ensure everything visible in viewport or after fast scroll gets revealed */
    function checkVisible() {
      var vh = window.innerHeight;
      all.forEach(function (el) {
        if (el.classList.contains('is-in')) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 1.05) el.classList.add('is-in');
      });
    }
    window.addEventListener('scroll', checkVisible, { passive: true });
    setTimeout(checkVisible, 300);
  })();

  /* 3F. Telemetry Counter Animation */
  (function initCounters() {
    var counters = $$('[data-count]');
    if (!counters.length) return;

    function animateCounter(el) {
      var target = parseInt(el.getAttribute('data-count') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      var t0 = performance.now();
      var dur = 1200;

      function step(now) {
        var p = Math.min(1, (now - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    counters.forEach(animateCounter);
  })();

  /* 3G. Scroll Progress + Sliding Nav Pill + Smart Header Hide/Show */
  (function initScrollSync() {
    var progressBar = $('#scrollBar');
    var header = $('#siteHeader') || $('.site-header');
    var nav = $('.site-nav');
    var navLinks = $$('.site-nav a');
    var navPill = $('#navPill');
    var sections = $$('main section[id]');
    var lastY = window.scrollY;
    var ticking = false;

    function movePillTo(link) {
      if (!nav || !navPill || !link) return;
      var navRect = nav.getBoundingClientRect();
      var linkRect = link.getBoundingClientRect();
      if (linkRect.width === 0) return;
      var left = linkRect.left - navRect.left;
      navPill.style.width = linkRect.width + 'px';
      navPill.style.transform = 'translate3d(' + left.toFixed(1) + 'px, 0, 0)';
      navPill.classList.add('ready');
    }

    function update() {
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar) {
        var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progressBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      }

      if (header) {
        if (y > 220 && y > lastY + 8) {
          header.classList.add('is-hidden');
        } else if (y < lastY - 8 || y <= 140) {
          header.classList.remove('is-hidden');
        }
      }
      lastY = y;

      if (sections.length && navLinks.length) {
        var currentId = sections[0].id;
        var probe = y + window.innerHeight * 0.34;
        sections.forEach(function (sec) {
          if (sec.offsetTop <= probe) currentId = sec.id;
        });
        if (currentId === 'top') currentId = 'work';
        var activeLink = null;
        navLinks.forEach(function (a) {
          var match = a.getAttribute('href') === '#' + currentId;
          a.classList.toggle('is-active', match);
          if (match) activeLink = a;
        });
        if (activeLink) movePillTo(activeLink);
      }

      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      var active = $('.site-nav a.is-active');
      if (active) movePillTo(active);
    }, { passive: true });

    setTimeout(update, 120);
  })();

})();
