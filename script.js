/* Mohammed Ihsan — portfolio interactions */
let lang = 'ar';

/* ===== PRELOADER + HERO INTRO ===== */
function revealHero() {
  const heroItems = document.querySelectorAll('.hero .h-anim');
  heroItems.forEach((el, i) => {
    setTimeout(() => el.classList.add('vis'), i * 120 + 80);
  });
}

window.addEventListener('load', () => {
  const pre = document.getElementById('preloader');
  if (pre) {
    setTimeout(() => {
      pre.classList.add('gone');
      revealHero();
    }, 700);
  } else {
    revealHero();
  }
});

// Safety net if load never fires (cached edge cases)
setTimeout(() => {
  const pre = document.getElementById('preloader');
  if (pre && !pre.classList.contains('gone')) pre.classList.add('gone');
  document.querySelectorAll('.hero .h-anim').forEach((el) => el.classList.add('vis'));
}, 3200);

/* ===== HEADER SCROLL ===== */
const navbar = document.getElementById('navbar');
function updateHeader() {
  if (!navbar) return;
  navbar.classList.toggle('scrolled', window.scrollY > 12);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

/* ===== MOBILE MENU ===== */
const ham = document.getElementById('hamburger');
const mob = document.getElementById('mobileMenu');
if (ham && mob) {
  ham.addEventListener('click', () => {
    const open = ham.classList.toggle('open');
    mob.classList.toggle('open', open);
    ham.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  document.querySelectorAll('.mobile-link, .mobile-cta').forEach((link) => {
    link.addEventListener('click', () => {
      ham.classList.remove('open');
      mob.classList.remove('open');
      ham.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

/* ===== LANGUAGE TOGGLE ===== */
const langBtn = document.getElementById('langToggle');
function setLang(l) {
  lang = l;
  const isAr = l === 'ar';
  document.documentElement.lang = l;
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  document.body.classList.toggle('en', !isAr);
  document.body.style.direction = isAr ? 'rtl' : 'ltr';
  if (langBtn) langBtn.textContent = isAr ? 'EN' : 'عربي';

  document.querySelectorAll('[data-ar][data-en]').forEach((el) => {
    const val = isAr ? el.dataset.ar : el.dataset.en;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.placeholder = val;
    } else if (el.childElementCount === 0) {
      el.textContent = val;
    }
  });
  localStorage.setItem('lang', l);
}
if (langBtn) {
  langBtn.addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));
}
const savedLang = localStorage.getItem('lang');
if (savedLang) setLang(savedLang);

/* ===== THEME ===== */
function updateThemeIcon(theme) {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const icon = btn.querySelector('.icon');
  if (icon && window.IhsanIcons) {
    icon.innerHTML = window.IhsanIcons.oct(theme === 'dark' ? 'sun' : 'moon');
  }
  btn.setAttribute('aria-label', theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن');
  btn.setAttribute('title', theme === 'dark' ? 'Light mode' : 'Dark mode');
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch (e) { }
  updateThemeIcon(theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0a100d' : '#f4f2ec');
}

const initialTheme = document.documentElement.dataset.theme || 'light';
applyTheme(initialTheme);

const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
}

/* ===== SCROLL PROGRESS ===== */
const progressBar = document.getElementById('scrollProgress');
function updateProgress() {
  if (!progressBar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const value = max > 0 ? Math.min(1, window.scrollY / max) : 0;
  progressBar.style.transform = 'scaleX(' + value + ')';
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

/* ===== LOCAL TIME (BAGHDAD) ===== */
function updateLocalTime() {
  const el = document.getElementById('localTime');
  if (!el) return;
  try {
    el.textContent = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Baghdad',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(new Date());
  } catch (e) { }
}
updateLocalTime();
setInterval(updateLocalTime, 30000);

/* ===== TOAST ===== */
let toastTimer;
function showToast(message) {
  let toast = document.getElementById('toast');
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

/* ===== COMMAND PALETTE ===== */
const cmdk = document.getElementById('cmdk');
const cmdkInput = document.getElementById('cmdkInput');
const cmdkList = document.getElementById('cmdkList');
const cmdkOpenBtn = document.getElementById('cmdkOpen');
const cmdkItems = [...document.querySelectorAll('.cmdk-item')];
let cmdkIndex = 0;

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
    const hay = (
      item.textContent + ' ' +
      (label ? label.dataset.ar + ' ' + label.dataset.en : '')
    ).toLowerCase();
    const show = !q || hay.includes(q);
    item.style.display = show ? '' : 'none';
  });
  const visible = cmdkVisible();
  let empty = document.getElementById('cmdkEmpty');
  if (!visible.length) {
    if (!empty) {
      empty = document.createElement('div');
      empty.id = 'cmdkEmpty';
      empty.className = 'cmdk-empty';
      empty.textContent = lang === 'ar' ? 'لا توجد نتائج' : 'No results';
      cmdkList.appendChild(empty);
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
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (cmd === 'theme') {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    showToast(document.documentElement.dataset.theme === 'dark'
      ? (lang === 'ar' ? 'الوضع الداكن' : 'Dark mode')
      : (lang === 'ar' ? 'الوضع الفاتح' : 'Light mode'));
  } else if (cmd === 'lang') {
    setLang(lang === 'ar' ? 'en' : 'ar');
  } else if (cmd === 'cv') {
    const a = document.createElement('a');
    a.href = 'MOHAMMED%20FLAYYIH.CV%20.docx';
    a.download = 'Mohammed-Ihsan-CV.docx';
    a.click();
  } else if (cmd === 'resume') {
    window.location.href = 'resume.html';
    return;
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
    if (e.key === '/' && !typing && !cmdk.classList.contains('open')) {
      e.preventDefault();
      openCmdk();
      return;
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

/* ===== SMOOTH SCROLL ===== */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ===== ACTIVE NAV ===== */
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav-link');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach((s) => {
    if (window.scrollY >= s.offsetTop - 180) current = s.id;
  });
  navLinks.forEach((l) => {
    const active = l.getAttribute('href') === '#' + current;
    l.classList.toggle('active', active);
    if (active) l.setAttribute('aria-current', 'page');
    else l.removeAttribute('aria-current');
  });
}, { passive: true });

/* ===== SCROLL REVEAL ===== */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('[data-reveal]').forEach((el) => {
  el.classList.add('reveal');
  revealObs.observe(el);
});

// Never leave content invisible if the observer misses an element.
setTimeout(() => {
  document.querySelectorAll('.reveal:not(.in)').forEach((el) => el.classList.add('in'));
}, 2600);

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

const chatToggleBtn = document.getElementById('chatToggleBtn');
const chatWindow = document.getElementById('chatWindow');
const chatCloseBtn = document.getElementById('chatCloseBtn');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const chatSendBtn = document.getElementById('chatSendBtn');

if (chatToggleBtn && chatWindow) {
  const chatTooltip = document.getElementById('chatTooltip');
  if (chatTooltip) {
    setTimeout(() => chatTooltip.classList.add('show'), 1900);
    setTimeout(() => chatTooltip.classList.remove('show'), 11900);
  }

  if (chatSendBtn) chatSendBtn.disabled = true;

  chatToggleBtn.addEventListener('click', () => {
    chatWindow.classList.toggle('open');
    chatToggleBtn.classList.toggle('open');
    if (chatTooltip) chatTooltip.classList.remove('show');
    if (chatWindow.classList.contains('open') && chatInput) chatInput.focus();
  });

  if (chatCloseBtn) {
    chatCloseBtn.addEventListener('click', () => {
      chatWindow.classList.remove('open');
      chatToggleBtn.classList.remove('open');
    });
  }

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
    const indicator = document.getElementById('chatTypingIndicator');
    if (indicator) indicator.remove();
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
      } catch (err) {
        // fall back to the local knowledge base
      }
    }
    const intent = key || detectIntent(text);
    if (intent && botReplies[lang] && botReplies[lang][intent]) return botReplies[lang][intent];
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
  document.querySelectorAll('.chat-sug-btn').forEach((btn, index) => {
    btn.addEventListener('click', () => {
      answerChat(btn.dataset.ar, btn.dataset.en, sugKeys[index]);
    });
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
