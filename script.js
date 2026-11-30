/* Mohammed Ihsan — v5.0 interactions */
let lang = 'ar';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ===== PRELOADER ===== */
function hidePreloader() {
  const pre = $('#preloader');
  if (pre) pre.classList.add('gone');
}
window.addEventListener('load', () => setTimeout(hidePreloader, 600));
setTimeout(hidePreloader, 3200);

/* ===== THEME ===== */
function updateThemeButtons(theme) {
  const iconName = theme === 'dark' ? 'sun' : 'moon';
  $$('.theme-toggle, #themeToggle').forEach((btn) => {
    const icon = btn.querySelector('.icon');
    if (icon && window.IhsanIcons) icon.innerHTML = window.IhsanIcons.oct(iconName);
    btn.setAttribute('aria-label', theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن');
    btn.setAttribute('title', theme === 'dark' ? 'Light mode' : 'Dark mode');
  });
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch (e) { }
  updateThemeButtons(theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#080b09' : '#f2efe7');
}

applyTheme(document.documentElement.dataset.theme || 'dark');
$$('.theme-toggle, #themeToggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
});

/* ===== LANGUAGE ===== */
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
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ===== RAIL ACTIVE ===== */
const sectionEls = $$('main section[id]');
const railLinks = $$('.rail-link');
function updateRail() {
  if (!railLinks.length) return;
  let current = 'top';
  sectionEls.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 220) current = section.id;
  });
  railLinks.forEach((link) => {
    link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
  });
}
window.addEventListener('scroll', updateRail, { passive: true });
updateRail();

/* ===== SCROLL PROGRESS ===== */
const progress = $('#scrollProgress');
function updateProgress() {
  if (!progress) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

/* ===== LOCAL TIME ===== */
function updateLocalTime() {
  const el = $('#localTime');
  if (!el) return;
  try {
    el.textContent = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Baghdad', hour: '2-digit', minute: '2-digit', hour12: false
    }).format(new Date());
  } catch (e) { }
}
updateLocalTime();
setInterval(updateLocalTime, 30000);

/* ===== PROJECT PREVIEW ===== */
const projectPreview = $('#projectPreview');
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (projectPreview && canHover) {
  const previewImg = projectPreview.querySelector('img');
  const rows = $$('.project-row[data-img]');
  const place = (e) => {
    const w = 300, h = 220, pad = 22;
    let x = e.clientX + pad;
    let y = e.clientY + 18;
    if (x + w > window.innerWidth - 16) x = e.clientX - w - pad;
    if (y < 16) y = 16;
    if (y + h > window.innerHeight - 16) y = e.clientY - h - 18;
    projectPreview.style.transform = `translate(${x}px, ${y}px)`;
  };
  rows.forEach((row) => {
    row.addEventListener('mouseenter', () => {
      if (previewImg) previewImg.src = row.dataset.img;
      projectPreview.classList.add('show');
    });
    row.addEventListener('mousemove', place);
    row.addEventListener('mouseleave', () => projectPreview.classList.remove('show'));
  });
  window.addEventListener('scroll', () => projectPreview.classList.remove('show'), { passive: true });
}

/* ===== SERVICES ACCORDION ===== */
$$('.service-item').forEach((item) => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      $$('.service-item').forEach((other) => {
        if (other !== item) other.open = false;
      });
    }
  });
});

/* ===== REVEAL (case pages / data-reveal) ===== */
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  $$('[data-reveal]').forEach((el) => {
    el.classList.add('reveal');
    observer.observe(el);
  });
  setTimeout(() => {
    $$('.reveal:not(.in)').forEach((el) => el.classList.add('in'));
  }, 2600);
}

/* ===== TOAST / COPY ===== */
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

/* ===== CONTACT ===== */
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

/* ===== COMMAND PALETTE ===== */
const cmdk = $('#cmdk');
const cmdkInput = $('#cmdkInput');
const cmdkList = $('#cmdkList');
const cmdkOpenBtn = $('#cmdkOpen');
const cmdkItems = $$('.cmdk-item');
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
