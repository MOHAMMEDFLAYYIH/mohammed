/* Mohammed Ihsan Portfolio - script.js */
let lang = 'ar';

/* ===== PRELOADER ===== */
window.addEventListener('load', () => {
  const pre = document.getElementById('preloader');
  const nav = document.getElementById('navbar');
  setTimeout(() => {
    pre.classList.add('gone');
    nav.classList.add('show');
    // Animate hero elements
    document.querySelectorAll('.hero .h-anim').forEach((el, i) => {
      setTimeout(() => el.classList.add('vis'), i * 200 + 100);
    });
    // Float pills
    document.querySelectorAll('.float-pill').forEach((p, i) => {
      setTimeout(() => p.classList.add('vis'), i * 150 + 600);
    });
  }, 1400);
});

/* ===== NAVBAR SCROLL ===== */
window.addEventListener('scroll', () => {
  const nb = document.getElementById('navbar');
  if (window.scrollY > 60) {
    nb.style.background = 'rgba(255,255,255,0.96)';
    nb.style.borderColor = '#d0d7de';
    nb.style.boxShadow = '0 8px 24px rgba(140,149,159,0.16)';
  } else {
    nb.style.background = 'rgba(255,255,255,0.92)';
    nb.style.borderColor = '#d0d7de';
    nb.style.boxShadow = 'none';
  }
}, { passive: true });

/* ===== HAMBURGER ===== */
const ham = document.getElementById('hamburger');
const mob = document.getElementById('mobileMenu');
ham.addEventListener('click', () => {
  ham.classList.toggle('open');
  mob.classList.toggle('open');
  document.body.style.overflow = mob.classList.contains('open') ? 'hidden' : '';
});
document.querySelectorAll('.mobile-link, .mobile-cta').forEach(l => {
  l.addEventListener('click', () => {
    ham.classList.remove('open');
    mob.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ===== LANGUAGE TOGGLE ===== */
const langBtn = document.getElementById('langToggle');
function setLang(l) {
  lang = l;
  const isAr = l === 'ar';
  document.documentElement.lang = l;
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  document.body.classList.toggle('en', !isAr);
  document.body.style.direction = isAr ? 'rtl' : 'ltr';
  langBtn.textContent = isAr ? 'English' : 'العربية';
  // Update all translatable
  document.querySelectorAll('[data-ar][data-en]').forEach(el => {
    const val = isAr ? el.dataset.ar : el.dataset.en;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.placeholder = val;
    } else if (el.childElementCount === 0) {
      el.textContent = val;
    }
  });
  localStorage.setItem('lang', l);
}
langBtn.addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));
// Load saved
const saved = localStorage.getItem('lang');
if (saved) setLang(saved);

/* ===== SCROLL REVEAL ===== */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      // Stagger children
      const items = e.target.querySelectorAll('.service-card, .service-card-shell-ar, .project-card-big, .proj-card-ar, .timeline-item, .contact-card, .about-stat, .hiw-step-ar');
      if (items.length) {
        items.forEach((item, i) => {
          item.style.opacity = '0';
          item.style.transform = 'translateY(24px)';
          item.style.transition = `opacity .6s ease ${i * .1}s, transform .6s ease ${i * .1}s`;
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
          }, 50);
        });
      }
      e.target.classList.add('vis');
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.section-header, .projects-list, .timeline, .contact-grid, .about-center, .about-stats, .hiw-steps, .services-deck-inner').forEach(el => {
  el.classList.add('reveal');
  revealObs.observe(el);
});

/* ===== ACTIVE NAV ===== */
const sects = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
window.addEventListener('scroll', () => {
  let cur = '';
  sects.forEach(s => {
    if (window.scrollY >= s.offsetTop - 150) cur = s.id;
  });
  navLinks.forEach(l => {
    const active = l.getAttribute('href') === '#' + cur;
    l.classList.toggle('active', active);
  });
}, { passive: true });

/* ===== SMOOTH SCROLL ===== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const h = a.getAttribute('href');
    if (h === '#') return;
    const t = document.querySelector(h);
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

/* ===== HERO GLOW FOLLOW ===== */
document.addEventListener('mousemove', e => {
  const g = document.querySelector('.hero-bg-glow');
  if (!g) return;
  const h = document.querySelector('.hero');
  if (!h) return;
  const r = h.getBoundingClientRect();
  if (e.clientY > r.bottom) return;
  const x = ((e.clientX - r.left) / r.width) * 100;
  const y = ((e.clientY - r.top) / r.height) * 100;
  g.style.background = `radial-gradient(ellipse at ${x}% ${y}%, rgba(9,105,218,0.07) 0%, transparent 60%)`;
});

/* ===== CONTACT FORM (real Go API) ===== */
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    if (!btn || btn.disabled) return;

    const api = window.IHSAN_API || '';
    const orig = btn.innerHTML;
    const payload = {
      name: (document.getElementById('fname')?.value || '').trim(),
      email: (document.getElementById('femail')?.value || '').trim(),
      subject: (document.getElementById('fsubject')?.value || '').trim(),
      message: (document.getElementById('fmessage')?.value || '').trim(),
      website: (document.getElementById('fwebsite')?.value || '').trim()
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
      btn.innerHTML = '<span>✅ ' + success + '</span>';
      form.reset();
    } catch (err) {
      btn.innerHTML = '<span>❌ ' + failure + '</span>';
    } finally {
      setTimeout(() => {
        btn.innerHTML = orig;
        btn.disabled = false;
      }, 3500);
    }
  });
}

/* ===== SERVICES STICKY DECK ANIMATION ===== */
function initServicesDeck() {
  const container = document.querySelector('.services-deck-container');
  const shells = document.querySelectorAll('.service-card-shell-ar');
  if (!container || !shells.length) return;

  function updateDeck() {
    if (window.innerWidth <= 768) {
      shells.forEach((shell) => {
        const card = shell.querySelector('.service-card-inner');
        if (card) {
          card.style.transform = '';
          card.style.opacity = '';
        }
      });
      return;
    }

    const rect = container.getBoundingClientRect();
    const totalHeight = rect.height;
    const viewportHeight = window.innerHeight;
    const scrollable = totalHeight - viewportHeight;

    // If section is not visible in viewport, exit
    if (rect.top > viewportHeight || rect.bottom < 0) return;

    // Progress goes from 0 (start of section) to 1 (end of section)
    const progress = Math.max(0, Math.min(1, -rect.top / (scrollable || 1)));

    const numCards = shells.length;
    // Each segment represents card transition
    const segment = 1 / (numCards - 1);

    shells.forEach((shell, index) => {
      const card = shell.querySelector('.service-card-inner');
      if (!card) return;

      const start = (index - 1) * segment;
      const end = index * segment;

      let cardProgress = 0;
      if (index === 0) {
        cardProgress = 1; // first card is fully visible at start
      } else {
        cardProgress = Math.max(0, Math.min(1, (progress - start) / segment));
      }

      let scale = 1;
      let opacity = 1;
      let translateY = 0;

      // Card is scroll-past (behind subsequent cards)
      if (progress > end && index < numCards - 1) {
        scale = 1;       // Do not scale
        opacity = 1;     // Do not fade
        translateY = 0;  // Stay completely still
      }
      // Card is not yet visible (below viewport)
      else if (index > 0 && progress < start) {
        translateY = window.innerHeight; // Start completely off screen
        opacity = 1; // Must be 1 so it doesn't look transparent when sliding in
        scale = 1;
      }
      // Card is transitioning in
      else if (index > 0) {
        const t = (1 - cardProgress);
        translateY = t * window.innerHeight; // Slide in from bottom
        opacity = 1; // Full opacity to cover the card below cleanly
        scale = 1;
      }

      card.style.transform = `translateY(${translateY}px) scale(${scale})`;
      card.style.opacity = opacity;
    });
  }

  window.addEventListener('scroll', updateDeck, { passive: true });
  window.addEventListener('resize', updateDeck, { passive: true });
  updateDeck(); // Init on load
}

// Call on load
initServicesDeck();

/* ===== TIMELINE DYNAMIC SCROLL ===== */
function initTimelineScroll() {
  const container = document.querySelector('.hiw-steps');
  const progressLine = document.querySelector('.hiw-line-progress');
  if (!container || !progressLine) return;

  function updateTimeline() {
    try {
      const rect = container.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // How far the viewport center has scrolled past the top of the timeline container
      const trigger = viewportHeight / 2;
      const progressVal = (trigger - rect.top) / (rect.height || 1);
      
      const scale = Math.max(0, Math.min(1, progressVal));
      progressLine.style.transform = `scaleY(${scale})`;
    } catch (err) {
      console.error("Timeline scroll error:", err);
    }
  }

  window.addEventListener('scroll', updateTimeline, { passive: true });
  window.addEventListener('resize', updateTimeline, { passive: true });
  updateTimeline(); // run once on load
}

initTimelineScroll();

/* ===== INTERACTIVE CHATBOT ("اسأل محمد") ===== */
const botReplies = {
  ar: {
    services: "أقدم خدمات متكاملة لتطوير تطبيقات الجوال باستخدام Flutter، بما في ذلك:\n- تطوير تطبيقات iOS & Android بكود موحد.\n- تحويل تصاميم Figma بدقة بكسل-بيكسل.\n- إدارة الحالة باستخدام BLoC و GetX.\n- ربط خوادم REST APIs و Firebase/Supabase.\n- فحص وتحسين أداء التطبيقات وتقليص حجمها.\n- نشر التطبيقات على App Store و Google Play.",
    projects: "لقد قمت ببناء العديد من التطبيقات المميزة:\n1. **Mostar (مسطر)**: تطبيق إدارة مشاريع البناء (Supabase، معمارية Clean Architecture).\n2. **NewsLingo**: تطبيق لتعلم اللغة الإنجليزية لمتحدثي العربية (Offline-First، باستخدام Hive DB و BLoC/Cubit).\n3. **SplitEase**: تطبيق تقسيم الفواتير مع واجهة Bento Grid (Hive DB، عملات متعددة).\n4. **Meney**: تطبيق إدارة التمويل الشخصي (Supabase ومزامنة فورية).",
    available: "نعم! أنا متاح للعمل حالياً كـ Freelancer أو للتعاقد والمشاريع بدوام كامل أو جزئي. لنتحدث عن فكرتك ونحولها لتطبيق حقيقي!",
    contact: "يمكنك التواصل معي مباشرة عبر:\n- ✉️ البريد الإلكتروني: mohammedihsanflayyih@gmail.com\n- 💬 واتساب: بالنقر على الزر العائم أسفل اليسار.\n- 📝 أو املأ نموذج الاتصال في أسفل الصفحة وسأرد عليك فوراً!"
  },
  en: {
    services: "I provide end-to-end mobile development services using Flutter, including:\n- Cross-Platform iOS & Android development.\n- Figma to Flutter UI conversion (pixel-perfect).\n- State management with BLoC & GetX.\n- REST APIs & Firebase/Supabase integration.\n- Performance profiling & size optimization.\n- Publishing to App Store & Google Play Store.",
    projects: "I have built several professional apps:\n1. **Mostar**: Construction Project Management App (Supabase, Clean Architecture).\n2. **NewsLingo**: English-Learning App for Arabic speakers (Offline-First, Hive, BLoC/Cubit).\n3. **SplitEase**: Bento Grid Bill-Splitting App (Hive DB, multi-currency).\n4. **Meney**: Personal Finance Management App (Supabase, real-time sync).",
    available: "Yes! I am currently available for freelance work, contract roles, or full/part-time opportunities. Let's discuss your project!",
    contact: "You can reach me directly via:\n- ✉️ Email: mohammedihsanflayyih@gmail.com\n- 💬 WhatsApp: Click the floating button in the bottom-left.\n- 📝 Or fill out the contact form below and I'll reply instantly!"
  }
};

const chatToggleBtn = document.getElementById('chatToggleBtn');
const chatWindow = document.getElementById('chatWindow');
const chatCloseBtn = document.getElementById('chatCloseBtn');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const chatSendBtn = document.getElementById('chatSendBtn');

if (chatToggleBtn && chatWindow) {
  const chatTooltip = document.getElementById('chatTooltip');
  if (chatTooltip) {
    // Show tooltip with a slight delay after preloader
    setTimeout(() => {
      chatTooltip.classList.add('show');
    }, 1900);
    
    // Auto-hide tooltip after 10 seconds
    setTimeout(() => {
      chatTooltip.classList.remove('show');
    }, 11900);
  }

  // Initially disable send button
  if (chatSendBtn) {
    chatSendBtn.disabled = true;
  }

  // Toggle Chat window
  chatToggleBtn.addEventListener('click', () => {
    chatWindow.classList.toggle('open');
    chatToggleBtn.classList.toggle('open');
    if (chatTooltip) {
      chatTooltip.classList.remove('show');
    }
    if (chatWindow.classList.contains('open') && chatInput) {
      chatInput.focus();
    }
  });

  if (chatCloseBtn) {
    chatCloseBtn.addEventListener('click', () => {
      chatWindow.classList.remove('open');
      chatToggleBtn.classList.remove('open');
    });
  }

  // Function to add chat bubbles
  function escapeChatHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function formatChat(str) {
    return escapeChatHtml(str)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }
  function addChatMessage(textAr, textEn, sender) {
    const msg = document.createElement('div');
    msg.className = `chat-msg ${sender}`;
    msg.dataset.ar = textAr;
    msg.dataset.en = textEn;

    msg.innerHTML = formatChat(lang === 'ar' ? textAr : textEn);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Function to show/hide typing indicator
  function showChatTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'chat-msg bot typing';
    indicator.id = 'chatTypingIndicator';
    indicator.innerHTML = `
      <div class="chat-typing-dots">
        <span class="chat-typing-dot"></span>
        <span class="chat-typing-dot"></span>
        <span class="chat-typing-dot"></span>
      </div>
    `;
    chatMessages.appendChild(indicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function removeChatTypingIndicator() {
    const indicator = document.getElementById('chatTypingIndicator');
    if (indicator) {
      indicator.remove();
    }
  }

  // Ask the real Go + Workers AI backend, then fall back to local answers.
  let chatBusy = false;

  function detectIntent(text) {
    const t = text.toLowerCase();
    if (t.includes('خدم') || t.includes('service') || t.includes('تطور') || t.includes('برمج') || t.includes('flutter')) return 'services';
    if (t.includes('مشروع') || t.includes('project') || t.includes('work') || t.includes('تطبيق') || t.includes('app')) return 'projects';
    if (t.includes('متاح') || t.includes('توظيف') || t.includes('hire') || t.includes('avail') || t.includes('job')) return 'available';
    if (t.includes('تواصل') || t.includes('contact') || t.includes('email') || t.includes('ايميل') || t.includes('واتس') || t.includes('whatsapp')) return 'contact';
    return '';
  }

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
      } catch (err) {
        // fall through to the local knowledge base
      }
    }
    const intent = key || detectIntent(text);
    if (intent && botReplies[lang] && botReplies[lang][intent]) {
      return botReplies[lang][intent];
    }
    return lang === 'ar'
      ? 'تعذّر الوصول للمساعد حالياً. يمكنك التواصل مباشرة عبر البريد mohammedihsanflayyih@gmail.com أو واتساب ‎+964 775 533 2607.'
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

  // Handle suggestion prompts
  const sugKeys = ['services', 'projects', 'available', 'contact'];
  document.querySelectorAll('.chat-sug-btn').forEach((btn, index) => {
    btn.addEventListener('click', () => {
      answerChat(btn.dataset.ar, btn.dataset.en, sugKeys[index]);
    });
  });

  // Handle text area change and sending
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

/* ===== CONTRIBUTION PLACEHOLDER (replaced by real API data) ===== */
(function initContribGraph() {
  const graph = document.getElementById('contribGraph');
  if (!graph) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 53 * 7; i++) {
    const cell = document.createElement('i');
    cell.className = 'c0';
    frag.appendChild(cell);
  }
  graph.appendChild(frag);
})();

/* ===== REAL DATA FROM THE GO API ===== */
function renderContribGraph(days) {
  const graph = document.getElementById('contribGraph');
  if (!graph || !Array.isArray(days) || !days.length) return;
  const frag = document.createDocumentFragment();
  const first = new Date(days[0].date + 'T00:00:00Z');
  const pad = isNaN(first.getTime()) ? 0 : first.getUTCDay();
  for (let i = 0; i < pad; i++) {
    const c = document.createElement('i');
    c.className = 'c0';
    c.style.visibility = 'hidden';
    frag.appendChild(c);
  }
  days.forEach((d) => {
    const c = document.createElement('i');
    const level = Math.max(0, Math.min(4, Number(d.level) || 0));
    c.className = 'c' + level;
    c.title = d.date + ': ' + d.count;
    frag.appendChild(c);
  });
  graph.replaceChildren(frag);
}

function setContribTotal(total) {
  const el = document.getElementById('contribTotal');
  if (!el || typeof total !== 'number') return;
  el.dataset.ar = total + ' مساهمة على GitHub في آخر سنة';
  el.dataset.en = total + ' GitHub contributions in the last year';
  el.textContent = lang === 'ar' ? el.dataset.ar : el.dataset.en;
}

function setContribUnavailable() {
  const el = document.getElementById('contribTotal');
  if (!el) return;
  el.dataset.ar = 'نشاط GitHub غير متاح حالياً';
  el.dataset.en = 'GitHub activity is unavailable right now';
  el.textContent = lang === 'ar' ? el.dataset.ar : el.dataset.en;
}

async function loadRealData() {
  const api = window.IHSAN_API;
  if (!api) {
    setContribUnavailable();
    return;
  }

  try {
    const res = await fetch(api + '/api/contributions');
    const data = await res.json();
    if (res.ok && Array.isArray(data.days) && data.days.length) {
      renderContribGraph(data.days);
      setContribTotal(data.total);
    } else {
      setContribUnavailable();
    }
  } catch (err) {
    setContribUnavailable();
  }

  try {
    const res = await fetch(api + '/api/github');
    const data = await res.json();
    if (res.ok && data.stats) {
      const s = data.stats;
      const el = document.getElementById('ghStats');
      if (el) {
        el.dataset.ar = s.followers + ' متابع · ' + s.publicRepos + ' مستودع · ' + s.totalStars + ' نجمة';
        el.dataset.en = s.followers + ' followers · ' + s.publicRepos + ' repos · ' + s.totalStars + ' stars';
        el.textContent = lang === 'ar' ? el.dataset.ar : el.dataset.en;
      }
    }
  } catch (err) { /* ignore */ }
}

loadRealData();
