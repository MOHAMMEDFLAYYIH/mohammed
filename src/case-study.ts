import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/subpages.css';

import { PROFILE, PROJECTS, UI_COPY, type Lang, type ProjectItem } from './data/portfolio';
import {
  applyTheme,
  bindVercelChrome,
  renderVercelFooter,
  renderVercelHeader,
  resolveInitialLang,
  resolveInitialTheme,
  type ThemeMode,
} from './shared/vercelChrome';

const root = document.getElementById('caseRoot')!;
const projectId = (document.body.dataset.project || 'mostar') as ProjectItem['id'];

let lang: Lang = resolveInitialLang();
let theme: ThemeMode = resolveInitialTheme();
let disposeChrome: (() => void) | null = null;

function render() {
  const idx = PROJECTS.findIndex((p) => p.id === projectId);
  const project = PROJECTS[idx] || PROJECTS[0];
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  const d = UI_COPY.drawer;

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = `${project.name[lang]} — ${PROFILE.brand[lang]}`;
  applyTheme(theme);

  disposeChrome?.();
  disposeChrome = null;

  const visual = project.realImage
    ? `<div class="v-spotlight" style="border:1px solid var(--ds-gray-400);border-radius:var(--radius-lg);overflow:hidden;max-height:460px;background:#0a0a0a;">
         <img src="${project.realImage}" alt="${project.name[lang]}" style="width:100%;height:100%;object-fit:cover;" />
       </div>`
    : `<div class="v-doc-window v-spotlight">
         <div class="v-doc-window__top">
           <span class="mono" style="color:var(--ds-gray-1000);">${project.id} / architecture</span>
           <span class="mono">${project.stageBadge}</span>
         </div>
         <div class="v-doc-main">
           <pre class="v-doc-code"><code>${project.stageLayers.map((l, i) => `0${i + 1}  ${l}`).join('\n')}</code></pre>
         </div>
       </div>`;

  const repoCta = project.githubUrl
    ? `<a class="v-pill-secondary" href="${project.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
    : '';

  root.innerHTML = `
    ${renderVercelHeader(lang, { isHome: false })}

    <main class="case-page">
      <div data-case-reveal>
        <div class="mono" style="font-size:12px;color:var(--ds-blue-700);">${project.index} · ${project.year}</div>
        <h1 class="case-hero-title">${project.name[lang]}</h1>
        <p class="case-hero-tag">${project.tagline[lang]}</p>
      </div>

      <div class="drawer-specs v-spotlight" data-case-reveal>
        <div class="drawer-specs__cell">
          <div class="drawer-specs__k">${d.specs.year[lang]}</div>
          <div class="drawer-specs__v mono">${project.year}</div>
        </div>
        <div class="drawer-specs__cell">
          <div class="drawer-specs__k">${d.specs.role[lang]}</div>
          <div class="drawer-specs__v">${project.role}</div>
        </div>
        <div class="drawer-specs__cell">
          <div class="drawer-specs__k">${d.specs.platform[lang]}</div>
          <div class="drawer-specs__v mono">${project.platform}</div>
        </div>
        <div class="drawer-specs__cell">
          <div class="drawer-specs__k">${d.specs.stack[lang]}</div>
          <div class="drawer-specs__v">${project.tags.slice(0, 2).join(' · ')}</div>
        </div>
      </div>

      <div data-case-reveal>${visual}</div>

      <section class="drawer-section" data-case-reveal>
        <h3>${d.headings.problem[lang]}</h3>
        <p>${project.problem[lang]}</p>
      </section>

      <section class="drawer-section" data-case-reveal>
        <h3>${d.headings.built[lang]}</h3>
        <div class="drawer-built-grid">
          ${project.built
            .map(
              (b) => `
              <div class="drawer-built-item v-spotlight">
                <h4>${b.title[lang]}</h4>
                <p>${b.detail[lang]}</p>
              </div>
            `,
            )
            .join('')}
        </div>
      </section>

      <section class="drawer-section" data-case-reveal>
        <h3>${d.headings.architecture[lang]}</h3>
        <p>${project.architecture[lang]}</p>
      </section>

      <blockquote class="drawer-quote" data-case-reveal>${project.quote[lang]}</blockquote>

      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;" data-case-reveal>
        <a class="v-pill-primary" href="/#contact">${lang === 'ar' ? 'ابدأ مشروعاً مشابهاً' : 'Start a similar project'}</a>
        ${repoCta}
      </div>

      <a class="drawer-next v-spotlight" href="${next.legacyPath}" data-case-reveal>
        <div>
          <div class="mono" style="font-size:12px;color:var(--ds-gray-800);margin-bottom:4px;">${d.nextProject[lang]}</div>
          <div style="font-size:18px;font-weight:500;">${next.index} · ${next.name[lang]}</div>
        </div>
        <span class="mono" style="font-size:18px;color:var(--ds-blue-700);">→</span>
      </a>
    </main>

    ${renderVercelFooter(lang, theme, false)}
  `;

  disposeChrome = bindVercelChrome(root, {
    onSelectLang: (nextLang) => {
      lang = nextLang;
      try {
        window.localStorage.setItem('mi_lang', lang);
      } catch {
        // Ignore
      }
      render();
    },
    onSelectTheme: (nextTheme) => {
      theme = nextTheme;
      applyTheme(theme);
    },
  });

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.querySelectorAll<HTMLElement>('[data-case-reveal]').forEach((el, i) => {
      el.style.animation = `v-hero-in 420ms cubic-bezier(0.16, 1, 0.3, 1) ${i * 45}ms both`;
    });
  }
}

render();
