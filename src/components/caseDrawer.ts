import gsap from 'gsap';
import { PROJECTS, UI_COPY, type Lang, type ProjectItem } from '../data/portfolio';

export class CaseDrawer {
  private el: HTMLElement;
  private bodyEl: HTMLElement;
  private metaEl: HTMLElement;
  private closeBtn: HTMLButtonElement;
  private activeId: ProjectItem['id'] | null = null;
  private lang: Lang;
  private lastFocused: HTMLElement | null = null;

  constructor(el: HTMLElement, initialLang: Lang) {
    this.el = el;
    this.lang = initialLang;
    this.bodyEl = el.querySelector<HTMLElement>('#caseDrawerBody')!;
    this.metaEl = el.querySelector<HTMLElement>('#caseDrawerMeta')!;
    this.closeBtn = el.querySelector<HTMLButtonElement>('#caseDrawerClose')!;

    this.closeBtn.addEventListener('click', () => this.close());
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.close();
    });
    window.addEventListener('keydown', this.onKeyDown);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.activeId) this.close();
  };

  public setLang(lang: Lang) {
    this.lang = lang;
    this.closeBtn.textContent = `${UI_COPY.drawer.close[lang]} ✕`;
    if (this.activeId) this.renderProject(this.activeId);
  }

  public open(id: ProjectItem['id']) {
    this.lastFocused = document.activeElement as HTMLElement | null;
    this.activeId = id;
    this.renderProject(id);
    this.el.setAttribute('aria-hidden', 'false');
    this.el.classList.add('is-open');
    document.body.classList.add('drawer-open');
    this.closeBtn.focus();
  }

  public close() {
    this.activeId = null;
    this.el.classList.remove('is-open');
    this.el.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
    this.lastFocused?.focus();
  }

  private renderProject(id: ProjectItem['id']) {
    const idx = PROJECTS.findIndex((p) => p.id === id);
    const project = PROJECTS[idx] || PROJECTS[0];
    const nextProject = PROJECTS[(idx + 1) % PROJECTS.length];
    const l = this.lang;
    const d = UI_COPY.drawer;

    this.metaEl.textContent = `${project.index} / ${project.name[l]} · ${project.year}`;
    this.closeBtn.textContent = `${d.close[l]} ✕`;

    const heroVisual = project.realImage
      ? `<div style="border:1px solid var(--ds-gray-300);border-radius:var(--radius-md);overflow:hidden;max-height:380px;background:#111;">
           <img src="${project.realImage}" alt="${project.name[l]}" style="width:100%;height:100%;object-fit:cover;" />
         </div>`
      : '';

    const repoCta = project.githubUrl
      ? `<a class="v-pill-secondary" href="${project.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
      : '';

    this.bodyEl.innerHTML = `
      <div>
        <h2 style="font-size:clamp(26px,4vw,40px);font-weight:500;letter-spacing:-0.03em;line-height:1.12;margin-bottom:8px;">${project.name[l]}</h2>
        <p style="font-size:16px;color:var(--ds-gray-900);max-width:52ch;">${project.tagline[l]}</p>
      </div>

      <div class="drawer-specs">
        <div class="drawer-specs__cell">
          <div class="drawer-specs__k">${d.specs.year[l]}</div>
          <div class="drawer-specs__v mono">${project.year}</div>
        </div>
        <div class="drawer-specs__cell">
          <div class="drawer-specs__k">${d.specs.role[l]}</div>
          <div class="drawer-specs__v">${project.role}</div>
        </div>
        <div class="drawer-specs__cell">
          <div class="drawer-specs__k">${d.specs.platform[l]}</div>
          <div class="drawer-specs__v mono">${project.platform}</div>
        </div>
        <div class="drawer-specs__cell">
          <div class="drawer-specs__k">${d.specs.stack[l]}</div>
          <div class="drawer-specs__v">${project.tags.slice(0, 2).join(' · ')}</div>
        </div>
      </div>

      ${heroVisual}

      <div class="drawer-section">
        <h3>${d.headings.problem[l]}</h3>
        <p>${project.problem[l]}</p>
      </div>

      <div class="drawer-section">
        <h3>${d.headings.built[l]}</h3>
        <div class="drawer-built-grid">
          ${project.built
            .map(
              (item) => `
              <div class="drawer-built-item">
                <h4>${item.title[l]}</h4>
                <p>${item.detail[l]}</p>
              </div>
            `,
            )
            .join('')}
        </div>
      </div>

      <div class="drawer-section">
        <h3>${d.headings.architecture[l]}</h3>
        <p>${project.architecture[l]}</p>
      </div>

      <blockquote class="drawer-quote">${project.quote[l]}</blockquote>

      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;">
        <a class="v-pill-primary" href="${project.legacyPath}">${UI_COPY.workSection.standaloneLabel[l]}</a>
        ${repoCta}
      </div>

      <button type="button" class="drawer-next" data-next-case="${nextProject.id}">
        <div style="text-align:start;">
          <div class="mono" style="font-size:12px;color:var(--ds-gray-800);margin-bottom:4px;">${d.nextProject[l]}</div>
          <div style="font-size:18px;font-weight:500;">${nextProject.index} · ${nextProject.name[l]}</div>
        </div>
        <span class="mono" style="font-size:18px;color:var(--ds-blue-700);">→</span>
      </button>
    `;

    this.bodyEl.querySelector<HTMLButtonElement>('[data-next-case]')?.addEventListener('click', () => {
      this.activeId = nextProject.id;
      this.renderProject(nextProject.id);
      this.el.querySelector('.case-drawer__panel')?.scrollTo({ top: 0, behavior: 'smooth' });
    });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.from(Array.from(this.bodyEl.children), {
        y: 18,
        opacity: 0,
        duration: 0.45,
        stagger: 0.045,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }
  }

  public dispose() {
    window.removeEventListener('keydown', this.onKeyDown);
  }
}
