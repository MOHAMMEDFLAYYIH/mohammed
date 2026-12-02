import { CERTIFICATIONS, PROFILE, PROJECTS, type Lang } from '../data/portfolio';

export type ThemeMode = 'dark' | 'light' | 'system';

export const DELTA_SVG = `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
  <polygon points="14,2 25,8.2 25,19.8 14,26 3,19.8 3,8.2" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/>
  <path d="M14 2v12m0 0 11-5.8M14 14 3 8.2" stroke="currentColor" stroke-width="1.35" stroke-opacity="0.55"/>
  <circle cx="14" cy="14" r="3" fill="currentColor"/>
</svg>`;
const CHEVRON_SVG = `<svg class="v-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const MONITOR_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`;
const SUN_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
const MOON_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

export function resolveInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('lang');
  if (q === 'en' || q === 'ar') return q;
  try {
    const saved = window.localStorage.getItem('mi_lang');
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // Ignore
  }
  return 'ar';
}

export function resolveInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('mi_theme') as ThemeMode | null;
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
  } catch {
    // Ignore
  }
  return 'dark';
}

export function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  const sysLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  const useLight = mode === 'light' || (mode === 'system' && sysLight);

  root.classList.toggle('light-theme', useLight);
  root.classList.toggle('dark-theme', !useLight);

  const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaTheme) metaTheme.content = useLight ? '#FFFFFF' : '#000000';

  try {
    window.localStorage.setItem('mi_theme', mode);
  } catch {
    // Ignore
  }

  document.querySelectorAll<HTMLButtonElement>('[data-theme-mode]').forEach((btn) => {
    btn.setAttribute('aria-checked', String(btn.dataset.themeMode === mode));
  });
}

export function renderVercelHeader(lang: Lang, opts?: { isHome?: boolean; hideLangToggle?: boolean }): string {
  const isHome = Boolean(opts?.isHome);
  const prefix = isHome ? '' : '/';

  const labels = {
    projects: { ar: 'الأعمال', en: 'Projects' },
    resources: { ar: 'الموارد', en: 'Resources' },
    arch: { ar: 'المعمارية', en: 'Architecture' },
    about: { ar: 'عني', en: 'Profile' },
    resume: { ar: 'السيرة', en: 'Resume' },
    contact: { ar: 'تواصل معي', en: 'Contact' },
  };

  const langBtn = opts?.hideLangToggle
    ? ''
    : `<button type="button" class="v-btn-sm-ghost v-hide-sm" data-toggle-lang="${lang === 'ar' ? 'en' : 'ar'}">${lang === 'ar' ? 'EN' : 'عربي'}</button>`;

  const mobileLangRow = opts?.hideLangToggle
    ? ''
    : `<button type="button" class="v-mobile-sheet__lang" data-toggle-lang="${lang === 'ar' ? 'en' : 'ar'}">${lang === 'ar' ? 'Switch to English (EN)' : 'التبديل إلى العربية (AR)'}</button>`;

  return `
    <header class="v-header" id="vHeader">
      <div class="v-scroll-progress" id="scrollProgressBar" aria-hidden="true"></div>
      <div class="v-header__inner">
        <div class="v-header__start">
          <a href="${isHome ? '#top' : '/'}" class="v-delta-btn" aria-label="${PROFILE.brand[lang]}">
            ${DELTA_SVG}
          </a>

          <nav class="v-nav" aria-label="Primary">
            <div class="v-nav__item" data-dropdown>
              <button type="button" class="v-nav__trigger" aria-expanded="false">
                <span>${labels.projects[lang]}</span>
                ${CHEVRON_SVG}
              </button>
              <div class="v-dropdown" role="menu">
                ${PROJECTS.map(
                  (p) => `
                  <a class="v-dropdown__link" href="${p.legacyPath}" role="menuitem">
                    <span class="v-dropdown__title">
                      <span>${p.name[lang]}</span>
                      <span class="mono" style="font-size:11px;color:var(--ds-gray-700);">${p.year}</span>
                    </span>
                    <span class="v-dropdown__sub">${p.category[lang]} · ${p.tags.slice(0, 2).join(', ')}</span>
                  </a>
                `,
                ).join('')}
              </div>
            </div>

            <div class="v-nav__item" data-dropdown>
              <button type="button" class="v-nav__trigger" aria-expanded="false">
                <span>${labels.resources[lang]}</span>
                ${CHEVRON_SVG}
              </button>
              <div class="v-dropdown" role="menu">
                <a class="v-dropdown__link" href="/resume.html" role="menuitem">
                  <span class="v-dropdown__title"><span>${lang === 'ar' ? 'السيرة الذاتية (EN)' : 'English Resume'}</span><span>↗</span></span>
                  <span class="v-dropdown__sub">${lang === 'ar' ? 'قابلة للطباعة والتحميل كـ PDF' : 'Print-ready CV & experience ledger'}</span>
                </a>
                <a class="v-dropdown__link" href="${PROFILE.cvDocx}" download role="menuitem">
                  <span class="v-dropdown__title"><span>Mohammed-Ihsan-CV.docx</span><span>↓</span></span>
                  <span class="v-dropdown__sub">${lang === 'ar' ? 'ملف Word مباشر' : 'Direct DOCX download'}</span>
                </a>
                <a class="v-dropdown__link" href="${CERTIFICATIONS[0].url}" target="_blank" rel="noopener noreferrer" role="menuitem">
                  <span class="v-dropdown__title"><span>Meta Mobile Capstone</span><span>↗</span></span>
                  <span class="v-dropdown__sub">Coursera Verified · June 2025</span>
                </a>
                <a class="v-dropdown__link" href="${CERTIFICATIONS[1].url}" target="_blank" rel="noopener noreferrer" role="menuitem">
                  <span class="v-dropdown__title"><span>Google Flutter &amp; Dart</span><span>↗</span></span>
                  <span class="v-dropdown__sub">Coursera Verified · May 2025</span>
                </a>
              </div>
            </div>

            <a class="v-nav__link" href="${prefix}#architecture">${labels.arch[lang]}</a>
            <a class="v-nav__link" href="${prefix}#about">${labels.about[lang]}</a>
          </nav>
        </div>

        <div class="v-header__end">
          ${langBtn}
          <a class="v-btn-sm-ghost v-hide-sm" href="/resume.html">${labels.resume[lang]}</a>
          <a class="v-btn-sm-solid v-hide-sm" href="${prefix}#contact">${labels.contact[lang]}</a>
          <button
            type="button"
            class="v-hamburger"
            id="mobileMenuBtn"
            aria-label="Open menu"
            aria-expanded="false"
            aria-controls="mobileDrawer"
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>

    <div class="v-mobile-sheet" id="mobileDrawer" hidden>
      <a href="${prefix}#work">${labels.projects[lang]}</a>
      <a href="${prefix}#architecture">${labels.arch[lang]}</a>
      <a href="${prefix}#about">${labels.about[lang]}</a>
      <a href="/resume.html">${labels.resume[lang]}</a>
      <a href="${prefix}#contact">${labels.contact[lang]}</a>
      ${mobileLangRow}
    </div>
  `;
}

export function renderVercelFooter(lang: Lang, themeMode: ThemeMode, isHome = false): string {
  const prefix = isHome ? '' : '/';
  const col = {
    c1: { ar: 'الأعمال', en: 'Projects' },
    c2: { ar: 'التقنيات', en: 'Stack' },
    c3: { ar: 'الوثائق', en: 'Credentials' },
    c4: { ar: 'التواصل', en: 'Social' },
    status: { ar: 'ALL SYSTEMS NORMAL · متاح للمشاريع', en: 'ALL SYSTEMS NORMAL.' },
  };

  return `
    <footer class="v-footer">
      <div class="v-footer__grid">
        <div class="v-footer__col">
          <h3>${col.c1[lang]}</h3>
          <ul>
            <li><a href="/work/mostar.html"><span>${PROJECTS[0].name[lang]}</span><span class="v-new-badge">New</span></a></li>
            <li><a href="/work/newslingo.html"><span>${PROJECTS[1].name[lang]}</span><span class="v-new-badge">New</span></a></li>
            <li><a href="/work/splitease.html"><span>${PROJECTS[2].name[lang]}</span></a></li>
            <li><a href="/work/meney.html"><span>${PROJECTS[3].name[lang]}</span></a></li>
          </ul>
        </div>

        <div class="v-footer__col">
          <h3>${col.c2[lang]}</h3>
          <ul>
            <li><a href="${prefix}#architecture">Flutter 3.x &amp; Dart</a></li>
            <li><a href="${prefix}#architecture">Clean Architecture</a></li>
            <li><a href="${prefix}#architecture">Supabase &amp; RLS</a></li>
            <li><a href="${prefix}#architecture">Hive Offline-First</a></li>
          </ul>
        </div>

        <div class="v-footer__col">
          <h3>${col.c3[lang]}</h3>
          <ul>
            <li><a href="/resume.html">English Resume</a></li>
            <li><a href="${PROFILE.cvDocx}" download>Download DOCX</a></li>
            <li><a href="${CERTIFICATIONS[0].url}" target="_blank" rel="noopener noreferrer">Meta Certificate</a></li>
            <li><a href="${CERTIFICATIONS[1].url}" target="_blank" rel="noopener noreferrer">Google Certificate</a></li>
          </ul>
        </div>

        <div class="v-footer__col">
          <h3>${col.c4[lang]}</h3>
          <ul>
            <li><a href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><a href="${PROFILE.linkedinUrl}" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            <li><a href="https://wa.me/${PROFILE.whatsappNumber}" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            <li><a href="mailto:${PROFILE.email}">Email</a></li>
          </ul>
        </div>
      </div>

      <div class="v-footer__logo-row">
        <a href="${isHome ? '#top' : '/'}" class="v-delta-btn" aria-label="Back to top">${DELTA_SVG}</a>
      </div>

      <div class="v-footer__bar">
        <div class="v-status">
          <span class="v-status__dot" aria-hidden="true"></span>
          <span>${col.status[lang]}</span>
        </div>

        <div class="v-footer__controls">
          <div class="v-theme-radio" role="radiogroup" aria-label="Theme">
            <button type="button" role="radio" data-theme-mode="system" aria-label="System theme" aria-checked="${themeMode === 'system'}">${MONITOR_SVG}</button>
            <button type="button" role="radio" data-theme-mode="light" aria-label="Light theme" aria-checked="${themeMode === 'light'}">${SUN_SVG}</button>
            <button type="button" role="radio" data-theme-mode="dark" aria-label="Dark theme" aria-checked="${themeMode === 'dark'}">${MOON_SVG}</button>
          </div>
        </div>
      </div>
    </footer>
  `;
}

export function bindVercelChrome(
  root: HTMLElement,
  opts: {
    onSelectLang?: (lang: Lang) => void;
    onSelectTheme: (mode: ThemeMode) => void;
  },
): () => void {
  const cleanups: Array<() => void> = [];

  // Header scroll hairline toggle + universal top scroll progress beam
  const header = root.querySelector<HTMLElement>('#vHeader');
  const progressBar = root.querySelector<HTMLElement>('#scrollProgressBar');
  if (header || progressBar) {
    let rafPending = false;
    const syncScrollUI = () => {
      rafPending = false;
      const y = window.scrollY;
      header?.classList.toggle('is-scrolled', y > 10);
      if (progressBar) {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, y / docH));
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };
    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(syncScrollUI);
    };
    syncScrollUI();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    cleanups.push(() => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    });
  }

  // Language switcher
  root.querySelectorAll<HTMLButtonElement>('[data-toggle-lang]').forEach((btn) => {
    const handler = () => {
      const next = btn.dataset.toggleLang as Lang;
      if (next) opts.onSelectLang?.(next);
    };
    btn.addEventListener('click', handler);
    cleanups.push(() => btn.removeEventListener('click', handler));
  });

  // Icon theme radio switcher
  root.querySelectorAll<HTMLButtonElement>('[data-theme-mode]').forEach((btn) => {
    const handler = () => {
      const mode = btn.dataset.themeMode as ThemeMode;
      if (mode) opts.onSelectTheme(mode);
    };
    btn.addEventListener('click', handler);
    cleanups.push(() => btn.removeEventListener('click', handler));
  });

  // Geist Header Dropdown Menus
  const dropdownItems = Array.from(root.querySelectorAll<HTMLElement>('[data-dropdown]'));
  const closeAllDropdowns = () => {
    dropdownItems.forEach((item) => {
      item.classList.remove('is-open');
      item.querySelector<HTMLButtonElement>('.v-nav__trigger')?.setAttribute('aria-expanded', 'false');
    });
  };

  dropdownItems.forEach((item) => {
    const trigger = item.querySelector<HTMLButtonElement>('.v-nav__trigger');
    if (!trigger) return;

    const open = () => {
      closeAllDropdowns();
      item.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    };

    const toggle = (e: MouseEvent) => {
      e.stopPropagation();
      const willOpen = !item.classList.contains('is-open');
      closeAllDropdowns();
      if (willOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    };

    trigger.addEventListener('click', toggle);
    item.addEventListener('pointerenter', open);
    item.addEventListener('pointerleave', closeAllDropdowns);
    cleanups.push(() => {
      trigger.removeEventListener('click', toggle);
      item.removeEventListener('pointerenter', open);
      item.removeEventListener('pointerleave', closeAllDropdowns);
    });
  });

  const onDocClick = () => closeAllDropdowns();
  const onEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeAllDropdowns();
  };
  document.addEventListener('click', onDocClick);
  window.addEventListener('keydown', onEsc);
  cleanups.push(() => {
    document.removeEventListener('click', onDocClick);
    window.removeEventListener('keydown', onEsc);
  });

  // Mobile 2-line hamburger toggle
  const menuBtn = root.querySelector<HTMLButtonElement>('#mobileMenuBtn');
  const mobileDrawer = root.querySelector<HTMLElement>('#mobileDrawer');
  if (menuBtn && mobileDrawer) {
    const closeMobile = () => {
      mobileDrawer.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    const toggleMobile = () => {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    menuBtn.addEventListener('click', toggleMobile);
    mobileDrawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMobile));
    cleanups.push(() => menuBtn.removeEventListener('click', toggleMobile));
  }

  // Pointer-tracking spotlight across all .v-spotlight surfaces (cached rect -> zero layout thrashing)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root.querySelectorAll<HTMLElement>('.v-spotlight').forEach((card) => {
      let cachedRect: DOMRect | null = null;
      let rafPending = false;
      let px = 0;
      let py = 0;

      const onEnter = () => {
        cachedRect = card.getBoundingClientRect();
      };
      const onMove = (e: PointerEvent) => {
        if (!cachedRect) cachedRect = card.getBoundingClientRect();
        px = e.clientX - cachedRect.left;
        py = e.clientY - cachedRect.top;
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          card.style.setProperty('--mx', `${px.toFixed(0)}px`);
          card.style.setProperty('--my', `${py.toFixed(0)}px`);
        });
      };
      const onLeave = () => {
        cachedRect = null;
      };

      card.addEventListener('pointerenter', onEnter, { passive: true });
      card.addEventListener('pointermove', onMove, { passive: true });
      card.addEventListener('pointerleave', onLeave, { passive: true });
      cleanups.push(() => {
        card.removeEventListener('pointerenter', onEnter);
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
      });
    });
  }

  return () => cleanups.forEach((fn) => fn());
}
