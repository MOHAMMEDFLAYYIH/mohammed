import {
  CERTIFICATIONS,
  PROFILE,
  PROJECTS,
  type Lang,
  type ProjectItem,
} from '../data/portfolio';
import {
  bindVercelChrome,
  renderVercelFooter,
  renderVercelHeader,
  type ThemeMode,
} from '../shared/vercelChrome';

export interface AppCallbacks {
  onSelectLang: (lang: Lang) => void;
  onSelectTheme: (mode: ThemeMode) => void;
  onFocusCapability: (index: number) => void;
  onOpenCase: (id: ProjectItem['id']) => void;
}

const DOC_TABS = {
  arch: `lib/features/wallet/
├── data/          // Supabase DTOs, Hive boxes, Repository impl
├── domain/        // Entities, failure types & business rules
└── presentation/  // Cubit / BLoC states + pure Flutter Widgets`,
  offline: `// Stale-While-Revalidate + Outbox Queue (NewsLingo & SplitEase)
Stream<List<Article>> watchFeed() async* {
  yield hiveBox.values.toList();            // < 16ms local first paint
  final fresh = await supabase.from('articles').select();
  await hiveBox.putAll(fresh.asMap());      // silent background sync
  yield fresh;
}`,
  fps: `// 120fps Impeller Release Checklist
1. BlocSelector / buildWhen + const constructors -> zero wasted rebuilds
2. RepaintBoundary around continuous animations -> isolated raster layer
3. Image.network(url, cacheWidth: 640)          -> low decoded RAM
4. flutter run --profile on physical hardware   -> verified 8.3ms frame budget`,
} as const;

const COPY = {
  hero: {
    h1Line1: { ar: 'محمد إحسان', en: 'Mohammed Ihsan' },
    h1Line2: { ar: 'مطور Flutter', en: 'Flutter Engineer' },
    primaryBtn: { ar: 'استكشف الأعمال', en: 'View work' },
    secondaryBtn: { ar: 'تواصل معي', en: 'Get in touch' },
    rightLines: [
      { ar: 'تطبيقات iOS وAndroid', en: 'For iOS & Android apps' },
      { ar: 'معمارية Clean Architecture', en: 'Built with Clean Architecture' },
      { ar: 'أداء 120fps وOffline-First', en: '120fps & Offline-first' },
    ],
  },
  band2: {
    h2: {
      ar: 'ابنِ تطبيقات جوال على معمارية تعيش وتتوسع معها',
      en: 'Build mobile apps on architecture that scales with them',
    },
    winTitle: { ar: 'Mostar · Flutter App', en: 'Mostar · Flutter App' },
    winHeading: { ar: 'كيف يدير Mostar موقع البناء؟', en: 'How can Mostar help on-site?' },
    winActions: [
      {
        icon: '01',
        ar: 'حاسبة تكاليف المشروع والإجماليات تلقائياً',
        en: 'Calculate itemized project costs',
        out: 'cost_engine.compute(siteId: "baghdad-04") -> 18 items synced · 11ms ✓',
      },
      {
        icon: '02',
        ar: 'سجل منظم للعمال والمهام والأجور اليومية',
        en: 'Manage crew rosters & daily wages',
        out: 'labor_roster.activeCrews() -> 12 workers logged · Hive cached ✓',
      },
      {
        icon: '03',
        ar: 'محفظة مالية محمية بقواعد Supabase RLS',
        en: 'Run RLS-secured wallet transactions',
        out: 'supabase.rls.verify(auth.uid() == owner_id) -> Policy PASS · 14ms ✓',
      },
    ],
    twoTone: {
      ar: '<strong>يدير Mostar مواقع البناء كاملة</strong> في تطبيق Flutter واحد للتكاليف والعمال والمواد بدل الأوراق والملفات المتفرقة.',
      en: '<strong>Mostar unifies construction sites</strong> into one reliable Flutter system for costs, labor, and materials.',
    },
    featuresLabel: { ar: 'المزايا', en: 'Features' },
    features: [
      'Clean Architecture',
      'Supabase Postgres & RLS',
      'Cost & Materials Engine',
      'iOS & Android Production',
    ],
  },
  band3: {
    h2: {
      ar: 'شحن تطبيقات سريعة تعمل دون اتصال من أول لمسة',
      en: 'Ship apps that feel instant from the very first frame',
    },
    leftList: [
      'Flutter 3.x & Impeller 120fps',
      'BLoC / Cubit State Management',
      'Hive Offline-First Local DB',
      'Figma to Flutter Precision UI',
    ],
    btnResume: { ar: 'عرض السيرة الذاتية', en: 'Open English Resume' },
    btnDocx: { ar: 'تحميل ملف DOCX', en: 'Download CV (.docx)' },
    metrics: [
      { target: 4, suffix: '+', sub: { ar: 'تطبيقات إنتاجية مكتملة', en: 'Production Flutter apps' } },
      { target: 120, suffix: ' FPS', sub: { ar: 'أداء رسومي سلس على الأجهزة', en: 'Impeller frame fluidity' } },
      { target: 2, suffix: ' Certs', sub: { ar: 'شهادات Meta وGoogle المعتمدة', en: 'Meta & Google verified certs' } },
    ],
  },
  band4: {
    h2: {
      ar: 'هندسة برمجيات من بغداد، من الفكرة إلى المتجر',
      en: 'End-to-end engineering from Baghdad to the stores',
    },
    twoTone: {
      ar: '<strong>محمد إحسان فليح</strong> مهندس ومطور Flutter وطالب هندسة حاسوب بالجامعة التكنولوجية في بغداد (2027).',
      en: '<strong>Mohammed Ihsan Flayyih</strong> is a Flutter engineer and Computer Engineering student in Baghdad (2027).',
    },
    linksLabel: { ar: 'الشهادات والملفات', en: 'Verified credentials' },
    copyCode: { ar: 'نسخ', en: 'Copy' },
    copied: { ar: 'نُسخ ✓', en: 'Copied ✓' },
  },
  shipped: {
    h2: { ar: 'الأعمال المنشورة', en: 'Recently shipped' },
    tallTitle: { ar: 'Mostar مسطر', en: 'Mostar' },
    tallDesc: {
      ar: 'منصة إدارة مشاريع البناء: حاسبة تكاليف، سجل عمال، كتالوج مواد، ومحفظة Supabase RLS.',
      en: 'Construction management platform with cost calculator, labor roster, materials catalog, and Supabase RLS wallet.',
    },
    topRightTitle: { ar: 'NewsLingo', en: 'NewsLingo' },
    topRightDesc: {
      ar: 'تعلّم الإنجليزية من أخبار حقيقية بواجهة عربية RTL ومعمارية Offline-First عبر Hive.',
      en: 'Learn English through real news with native Arabic RTL UI and offline-first Hive caching.',
    },
    botRightTitle: { ar: 'SplitEase & Meney', en: 'SplitEase & Meney' },
    botRightDesc: {
      ar: 'تقسيم الفواتير بواجهة Bento وAMOLED، ومتابعة المصاريف الشخصية بمزامنة Supabase Realtime.',
      en: 'Bento Grid AMOLED bill splitting with Hive, plus real-time personal finance syncing via Supabase.',
    },
  },
  bottomCta: {
    h2: { ar: 'عندك فكرة تطبيق؟ لنبنِها الآن', en: 'Built with clean code, shipped to stores' },
    wa: { ar: 'تواصل عبر واتساب', en: 'Message on WhatsApp' },
    copy: { ar: 'نسخ البريد الإلكتروني', en: 'Copy email' },
    copied: { ar: 'تم النسخ ✓', en: 'Copied ✓' },
  },
} as const;

export function renderPageMarkup(lang: Lang, themeMode: ThemeMode): string {
  const c = COPY;
  const sandboxTiles = Array.from({ length: 12 }, (_, idx) => {
    const isCenter = idx === 5;
    return `
      <div class="v-sandbox-tile ${isCenter ? 'is-lit' : ''}">
        <span class="v-sandbox-dots"><i></i><i></i><i></i></span>
        <span class="v-sandbox-focus">[ ]</span>
      </div>
    `;
  }).join('');

  return `
    <a class="skip-link" href="#mainContent">${lang === 'ar' ? 'تجاوز إلى المحتوى' : 'Skip to content'}</a>

    ${renderVercelHeader(lang, { isHome: true })}

    <main id="mainContent">
      <!-- BAND 1: INTERACTIVE 3D KINETIC CORE HERO (Desktop 3-Col + Mobile Top 3D & Scramble) -->
      <section class="v-hero" id="top">
        <div class="v-hero__grid-bg" aria-hidden="true"></div>
        <div class="v-hero__stage">
          <div class="v-hero__copy" data-hero-stagger>
            <h1 class="v-hero__h1">
              <span class="v-line-mask"><span class="v-line-inner">${c.hero.h1Line1[lang]}</span></span>
              <span class="v-line-mask"><span class="v-line-inner">${c.hero.h1Line2[lang]}</span></span>
            </h1>
            <div class="v-hero__scramble" id="heroScramble">${c.hero.rightLines[0][lang]}</div>
            <div class="v-hero__btns">
              <a class="v-pill-primary" href="#work"><span>${c.hero.primaryBtn[lang]}</span></a>
              <a class="v-pill-secondary" href="#contact"><span>${c.hero.secondaryBtn[lang]}</span></a>
            </div>
          </div>

          <div class="v-prism-host" id="prismHost"></div>

          <ul class="v-hero__list" data-hero-stagger>
            ${c.hero.rightLines
              .map(
                (line, idx) => `
                <li>
                  <button
                    type="button"
                    class="v-hero__cap-btn ${idx === 0 ? 'is-active' : ''}"
                    data-cap-index="${idx}"
                  ><span class="v-cap-dot" aria-hidden="true"></span><span>${line[lang]}</span><span class="v-cap-bar" aria-hidden="true"></span></button>
                </li>
              `,
              )
              .join('')}
          </ul>
        </div>

        <div class="v-wordmarks ltr-isolate" aria-label="Core Ecosystem">
          <span class="v-wordmark">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.3 2L4 12.3l3.1 3.1L20.5 2h-6.2zm0 9.6L8.7 17.2l3.1 3.1 3.1-3.1 5.6-5.6h-6.2zM11.8 20.3l2.5 2.5h6.2l-5.6-5.6-3.1 3.1z"/></svg>
            <span>Flutter</span>
          </span>
          <span class="v-wordmark">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 6.5L13 3l7.5 7.5v8.5h-8.5L4.5 11.5 5.5 6.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M5.5 6.5L19 20" stroke="currentColor" stroke-width="1.9"/></svg>
            <span style="letter-spacing:0.08em;font-weight:700;font-size:14px;">DART</span>
          </span>
          <span class="v-wordmark">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 2.5L4.8 13.4h6.8L10.8 21.5l8.4-10.9h-6.8l.8-8.1z"/></svg>
            <span>Supabase</span>
          </span>
          <span class="v-wordmark">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 18.2L8.4 4.2l4 7.5 3.6-4.2 2.5 10.7L12 21.5l-6.5-3.3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
            <span>Firebase</span>
          </span>
          <span class="v-wordmark">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 15.5c0-3.2 1.8-6.5 3.8-6.5 1.8 0 2.9 2.2 3.7 3.7.8-1.5 1.9-3.7 3.7-3.7 2 0 3.8 3.3 3.8 6.5 0 1.6-.9 2.5-2.1 2.5-1.6 0-2.8-1.8-5.4-5.7-2.6 3.9-3.8 5.7-5.4 5.7-1.2 0-2.1-.9-2.1-2.5z" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>
            <span>Meta</span>
          </span>
          <span class="v-wordmark">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.8c-.2 1.1-.9 2.1-1.9 2.7v2.2h3c1.8-1.6 2.6-4 2.6-6.5zM12 20.8c2.4 0 4.4-.8 5.9-2.1l-3-2.2c-.8.5-1.8.9-2.9.9-2.3 0-4.2-1.5-4.9-3.6H4v2.3c1.5 2.9 4.5 4.7 8 4.7zm-4.9-7c-.2-.5-.3-1.1-.3-1.8s.1-1.3.3-1.8V7.9H4C3.4 9.1 3 10.5 3 12s.4 2.9 1 4.1l3.1-2.3zM12 6.6c1.3 0 2.5.4 3.4 1.3l2.5-2.5C16.4 3.9 14.4 3.2 12 3.2 8.5 3.2 5.5 5 4 7.9l3.1 2.3C7.8 8.1 9.7 6.6 12 6.6z"/></svg>
            <span>Google</span>
          </span>
        </div>
      </section>

      <!-- BAND 2: OVERLAPPING DARK APP WINDOW + TWO-TONE COPY -->
      <section class="v-band" id="architecture">
        <div class="v-wrap">
          <h2 class="v-heading-56" data-reveal-heading>${c.band2.h2[lang]}</h2>

          <div class="v-feature-grid">
            <div class="v-layered-mock">
              <div class="v-back-card" aria-hidden="true">
                <div class="v-app-badge">M</div>
                <div class="v-back-card__title">Mostar</div>
              </div>

              <div class="v-front-window v-spotlight">
                <div class="v-front-window__bar">
                  <span class="v-front-window__title"><span class="v-live-dot" aria-hidden="true"></span>${c.band2.winTitle[lang]} ▾</span>
                  <div class="v-front-window__icons">
                    <button type="button" style="color:var(--ds-gray-900);font-size:12px;" data-open-case="mostar">↗</button>
                  </div>
                </div>

                <div class="v-front-avatar-circle" aria-hidden="true">M</div>
                <div class="v-front-window__heading">${c.band2.winHeading[lang]}</div>

                <div class="v-action-rows">
                  ${c.band2.winActions
                    .map(
                      (act, i) => `
                      <button
                        type="button"
                        class="v-action-btn ${i === 0 ? 'is-active' : ''}"
                        data-mostar-cmd="${i}"
                      >
                        <span>${act.icon}</span>
                        <span>${act[lang]}</span>
                      </button>
                    `,
                    )
                    .join('')}
                </div>

                <div class="v-prompt-box">
                  <div class="v-prompt-chips">
                    <span class="v-prompt-chip">@mostar</span>
                    <span class="v-prompt-chip">Supabase RLS</span>
                    <span class="v-prompt-chip">Clean Arch</span>
                  </div>
                  <div class="v-stream-out ltr-isolate">
                    <span id="mostarStreamText">${c.band2.winActions[0].out}</span><span class="v-cursor-blink" aria-hidden="true"></span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <p class="v-twotone">${c.band2.twoTone[lang]}</p>
              <div class="v-feat-kicker">${c.band2.featuresLabel[lang]}</div>
              <ul class="v-feat-list">
                ${c.band2.features.map((f) => `<li>${f}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- BAND 3: RIGHT-ALIGNED H2 + SPLIT CAPABILITIES & METRICS -->
      <section class="v-band">
        <div class="v-wrap">
          <h2 class="v-heading-56 v-heading-56--end" data-reveal-heading>${c.band3.h2[lang]}</h2>

          <div class="v-metrics-split">
            <span class="v-metrics-signal" aria-hidden="true"></span>
            <div class="v-metrics-split__left">
              ${c.band3.leftList.map((item) => `<span>${item}</span>`).join('')}
            </div>

            <div class="v-metrics-split__right">
              <div class="v-metrics-btns">
                <a class="v-btn-sm-ghost" style="background:var(--ds-gray-100);" href="/resume.html">${c.band3.btnResume[lang]}</a>
                <a class="v-btn-sm-ghost" href="${PROFILE.cvDocx}" download>${c.band3.btnDocx[lang]}</a>
              </div>

              <div class="v-metrics-3">
                ${c.band3.metrics
                  .map(
                    (m) => `
                    <div>
                      <div class="v-metrics-3__num ltr-isolate" data-count-target="${m.target}" data-count-suffix="${m.suffix}">${m.target}${m.suffix}</div>
                      <div class="v-metrics-3__sub">${m.sub[lang]}</div>
                    </div>
                  `,
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- BAND 4: LIVE TABBED WORKSPACE DOC WINDOW + RIGHT PROFILE -->
      <section class="v-band" id="about">
        <div class="v-wrap">
          <h2 class="v-heading-56" data-reveal-heading>${c.band4.h2[lang]}</h2>

          <div class="v-feature-grid">
            <div class="v-doc-window v-spotlight">
              <div class="v-doc-window__top">
                <span class="mono" style="color:var(--ds-gray-1000);">mohammed-ihsan</span>
                <div class="v-doc-tabs" role="tablist" aria-label="Architecture notes">
                  <span class="v-doc-tab-pill" id="docTabPill" aria-hidden="true"></span>
                  <button type="button" role="tab" class="v-doc-tab" data-doc-tab="arch" aria-selected="true">Architecture</button>
                  <button type="button" role="tab" class="v-doc-tab" data-doc-tab="offline" aria-selected="false">Offline-First</button>
                  <button type="button" role="tab" class="v-doc-tab" data-doc-tab="fps" aria-selected="false">120fps</button>
                </div>
                <button type="button" class="mono" id="copyDocCodeBtn" style="font-size:11.5px;color:var(--ds-gray-900);">
                  ${c.band4.copyCode[lang]}
                </button>
              </div>

              <div class="v-doc-window__body">
                <div class="v-doc-sidebar">
                  <strong>Overview</strong>
                  <span>Clean Architecture</span>
                  <span>BLoC / Cubit</span>
                  <span>Hive + Supabase</span>
                  <span>App Store &amp; Play</span>
                </div>

                <div class="v-doc-main">
                  <div class="v-doc-profile-row">
                    <div style="display:flex;align-items:center;gap:12px;">
                      <div class="v-doc-avatar">
                        <img src="${PROFILE.avatar}" alt="${PROFILE.fullName[lang]}" width="520" height="520" loading="lazy" />
                      </div>
                      <div>
                        <div style="font-size:14px;font-weight:500;color:var(--ds-gray-1000);">${PROFILE.fullName[lang]}</div>
                        <div style="font-size:12.5px;color:var(--ds-gray-800);">${PROFILE.education.degree[lang]} · ${PROFILE.education.institution[lang]}</div>
                      </div>
                    </div>
                  </div>

                  <pre class="v-doc-code"><code id="docCodeBlock">${DOC_TABS.arch}</code></pre>
                </div>
              </div>
            </div>

            <div>
              <p class="v-twotone">${c.band4.twoTone[lang]}</p>
              <div class="v-feat-kicker">${c.band4.linksLabel[lang]}</div>
              <ul class="v-feat-list">
                <li><a href="${CERTIFICATIONS[0].url}" target="_blank" rel="noopener noreferrer">Meta Mobile Capstone ↗</a></li>
                <li><a href="${CERTIFICATIONS[1].url}" target="_blank" rel="noopener noreferrer">Google Flutter &amp; Dart ↗</a></li>
                <li><a href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub ${PROFILE.githubHandle} ↗</a></li>
                <li><a href="${PROFILE.linkedinUrl}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- BAND 5: "RECENTLY SHIPPED" 1:1 3-CARD BENTO GRID -->
      <section class="v-band" id="work">
        <div class="v-wrap">
          <h2 class="v-heading-56" data-reveal-heading>${c.shipped.h2[lang]}</h2>

          <div class="v-shipped-grid">
            <!-- Tall Left Card: Mostar + Exact Vercel Blue Peeled Corner -->
            <article class="v-ship-card v-ship-card--tall v-spotlight" data-open-case="mostar" tabindex="0" role="button">
              <div class="v-ship-card__title">${c.shipped.tallTitle[lang]}</div>
              <p class="v-ship-card__desc">${c.shipped.tallDesc[lang]}</p>
              <div class="v-card-sublinks">
                <a class="v-card-sublink" href="/work/mostar.html" onclick="event.stopPropagation();">mostar.html ↗</a>
              </div>
              <div class="v-peel-blue" aria-hidden="true"></div>
              <div class="v-peel-flap" aria-hidden="true"></div>
            </article>

            <!-- Top-Right Card: NewsLingo + Exact Agents Speech Bubbles + Circular Icon -->
            <article class="v-ship-card v-spotlight" data-open-case="newslingo" tabindex="0" role="button">
              <div class="v-agent-bubbles" aria-hidden="true">
                <div class="v-agent-bubble-row">
                  <div class="v-agent-bubble"><strong>@newslingo</strong> Offline-first apps read from Hive first.</div>
                </div>
                <div class="v-agent-bubble-row">
                  <div class="v-agent-bubble">Cached article &amp; Arabic RTL deck in 12ms.</div>
                </div>
                <div class="v-agent-bubble-row">
                  <span class="v-agent-icon">AR</span>
                  <div class="v-agent-bubble">Zero signal needed — BLoC state synced.</div>
                </div>
              </div>

              <div class="v-ship-card__title">${c.shipped.topRightTitle[lang]}</div>
              <p class="v-ship-card__desc">${c.shipped.topRightDesc[lang]}</p>
              <div class="v-card-sublinks">
                <a class="v-card-sublink" href="${PROJECTS[1].githubUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();">GitHub ↗</a>
                <a class="v-card-sublink" href="/work/newslingo.html" onclick="event.stopPropagation();">Case ↗</a>
              </div>
            </article>

            <!-- Bottom-Right Card: SplitEase & Meney + Exact Sandbox Mini-Windows -->
            <article class="v-ship-card v-spotlight" data-open-case="splitease" tabindex="0" role="button">
              <div class="v-sandbox-matrix" id="sandboxMatrix" aria-hidden="true">
                ${sandboxTiles}
              </div>

              <div class="v-ship-card__title">${c.shipped.botRightTitle[lang]}</div>
              <p class="v-ship-card__desc">${c.shipped.botRightDesc[lang]}</p>
              <div class="v-card-sublinks">
                <button type="button" class="v-card-sublink" data-open-case="splitease" onclick="event.stopPropagation();">SplitEase</button>
                <button type="button" class="v-card-sublink" data-open-case="meney" onclick="event.stopPropagation();">Meney</button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- BAND 6: CENTERED BOTTOM CTA -->
      <section class="v-cta-center" id="contact">
        <div class="v-cta-aurora" aria-hidden="true"></div>
        <div class="v-wrap">
          <h2 data-reveal-heading>${c.bottomCta.h2[lang]}</h2>
          <div class="v-cta-center__btns">
            <a
              class="v-pill-primary"
              href="https://wa.me/${PROFILE.whatsappNumber}"
              target="_blank"
              rel="noopener noreferrer"
            ><span>${c.bottomCta.wa[lang]}</span></a>
            <button type="button" class="v-pill-secondary" id="copyEmailBtn"><span>${c.bottomCta.copy[lang]}</span></button>
          </div>
          <div class="v-cta-meta mono ltr-isolate" style="font-size:13px;color:var(--ds-gray-700);margin-top:16px;">
            ${PROFILE.email} · ${PROFILE.phoneDisplay}
          </div>
        </div>
      </section>
    </main>

    ${renderVercelFooter(lang, themeMode, true)}
  `;
}

export function bindPageInteractions(root: HTMLElement, lang: Lang, callbacks: AppCallbacks): () => void {
  const disposeChrome = bindVercelChrome(root, {
    onSelectLang: callbacks.onSelectLang,
    onSelectTheme: callbacks.onSelectTheme,
  });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phrases = COPY.hero.rightLines.map((l) => l[lang]);
  const capBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-cap-index]'));
  const scrambleEl = root.querySelector<HTMLElement>('#heroScramble');

  let activeCap = 0;
  let scrambleFrame: number | null = null;

  const runScrambleDecode = (target: string) => {
    if (!scrambleEl) return;
    if (reduced) {
      scrambleEl.textContent = target;
      return;
    }
    if (scrambleFrame !== null) window.clearInterval(scrambleFrame);
    const chars = lang === 'en' ? 'abcdefghijklmnopqrstuvwxyz0123456789' : 'أبجدهوزحطيكلمنسعفصقرشت';
    let iteration = 0;
    scrambleFrame = window.setInterval(() => {
      scrambleEl.textContent = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < iteration) return target[idx];
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join('');
      iteration += 0.85;
      if (iteration >= target.length && scrambleFrame !== null) {
        scrambleEl.textContent = target;
        window.clearInterval(scrambleFrame);
        scrambleFrame = null;
      }
    }, 26);
  };

  const setActiveCap = (idx: number) => {
    activeCap = idx;
    capBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
    callbacks.onFocusCapability(idx);
    runScrambleDecode(phrases[idx] || phrases[0]);
  };

  capBtns.forEach((btn) => {
    const idx = Number(btn.dataset.capIndex || 0);
    btn.addEventListener('pointerenter', () => setActiveCap(idx));
    btn.addEventListener('click', () => setActiveCap(idx));
  });

  // Auto-cycle hero capability + scramble decode every 3.8s (just like vercel.com)
  const capCycleTimer = reduced
    ? null
    : window.setInterval(() => {
        if (document.hidden) return;
        setActiveCap((activeCap + 1) % phrases.length);
      }, 3800);

  // Interactive Mostar command window (manual click + continuous live auto-stream when visible)
  let streamTimer: number | null = null;
  let mostarAutoTimer: number | null = null;
  let mostarActiveIdx = 0;
  let mostarVisible = false;
  let mostarHovered = false;
  const frontWinEl = root.querySelector<HTMLElement>('.v-front-window');
  const streamEl = root.querySelector<HTMLElement>('#mostarStreamText');
  const cmdBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mostar-cmd]'));

  const triggerMostarCmd = (idx: number) => {
    mostarActiveIdx = idx;
    const targetText = COPY.band2.winActions[idx]?.out || '';
    cmdBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
    if (!streamEl) return;
    if (streamTimer !== null) window.clearInterval(streamTimer);
    if (reduced) {
      streamEl.textContent = targetText;
      return;
    }
    let pos = 0;
    streamEl.textContent = '';
    streamTimer = window.setInterval(() => {
      pos += 3;
      streamEl.textContent = targetText.slice(0, pos);
      if (pos >= targetText.length && streamTimer !== null) {
        window.clearInterval(streamTimer);
        streamTimer = null;
      }
    }, 16);
  };

  cmdBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.mostarCmd || 0);
      triggerMostarCmd(idx);
    });
  });

  let mostarObserver: IntersectionObserver | null = null;
  const onMostarEnter = () => {
    mostarHovered = true;
  };
  const onMostarLeave = () => {
    mostarHovered = false;
  };
  if (frontWinEl && !reduced) {
    frontWinEl.addEventListener('pointerenter', onMostarEnter, { passive: true });
    frontWinEl.addEventListener('pointerleave', onMostarLeave, { passive: true });
    mostarObserver = new IntersectionObserver(
      (entries) => {
        mostarVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.15 },
    );
    mostarObserver.observe(frontWinEl);
    mostarAutoTimer = window.setInterval(() => {
      if (!mostarVisible || mostarHovered || document.hidden || cmdBtns.length === 0) return;
      triggerMostarCmd((mostarActiveIdx + 1) % cmdBtns.length);
    }, 3900);
  }

  // Live 3-Tab Workspace Code Explorer + Sliding Pill Indicator + Copy
  const docCodeEl = root.querySelector<HTMLElement>('#docCodeBlock');
  const docTabsWrap = root.querySelector<HTMLElement>('.v-doc-tabs');
  const docTabPill = root.querySelector<HTMLElement>('#docTabPill');
  const docTabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-doc-tab]'));
  let activeTabKey: keyof typeof DOC_TABS = 'arch';

  const positionDocPill = (tab: HTMLButtonElement | undefined, instant = false) => {
    if (!tab || !docTabPill || !docTabsWrap) return;
    const left = tab.offsetLeft;
    const width = tab.offsetWidth;
    if (instant) {
      docTabPill.style.transition = 'none';
    }
    docTabPill.style.width = `${width}px`;
    docTabPill.style.transform = `translate3d(${left}px, 0, 0)`;
    if (instant) {
      void docTabPill.offsetWidth;
      docTabPill.style.transition = '';
    }
  };

  requestAnimationFrame(() => positionDocPill(docTabs[0], true));
  const onDocResize = () => {
    const activeBtn = docTabs.find((t) => t.getAttribute('aria-selected') === 'true') || docTabs[0];
    positionDocPill(activeBtn, true);
  };
  window.addEventListener('resize', onDocResize, { passive: true });

  docTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.docTab as keyof typeof DOC_TABS;
      if (!key || !DOC_TABS[key] || !docCodeEl) return;
      activeTabKey = key;
      docTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      positionDocPill(tab, false);
      docCodeEl.style.opacity = '0';
      docCodeEl.style.transform = 'translateY(6px)';
      window.setTimeout(() => {
        docCodeEl.textContent = DOC_TABS[key];
        docCodeEl.style.opacity = '1';
        docCodeEl.style.transform = 'translateY(0)';
      }, 110);
    });
  });

  const copyDocBtn = root.querySelector<HTMLButtonElement>('#copyDocCodeBtn');
  copyDocBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(DOC_TABS[activeTabKey]);
      copyDocBtn.textContent = COPY.band4.copied[lang];
      window.setTimeout(() => {
        copyDocBtn.textContent = COPY.band4.copyCode[lang];
      }, 1500);
    } catch {
      // Ignore
    }
  });

  // Case study triggers
  root.querySelectorAll<HTMLElement>('[data-open-case]').forEach((el) => {
    const id = el.dataset.openCase as ProjectItem['id'];
    el.addEventListener('click', () => callbacks.onOpenCase(id));
    if (el.getAttribute('role') === 'button') {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          callbacks.onOpenCase(id);
        }
      });
    }
  });

  // Copy Email
  const copyBtn = root.querySelector<HTMLButtonElement>('#copyEmailBtn');
  const copyBtnLabel = copyBtn?.querySelector('span') || copyBtn;
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      if (copyBtnLabel) copyBtnLabel.textContent = COPY.bottomCta.copied[lang];
      copyBtn.classList.add('is-copied');
      window.setTimeout(() => {
        if (copyBtnLabel) copyBtnLabel.textContent = COPY.bottomCta.copy[lang];
        copyBtn.classList.remove('is-copied');
      }, 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  });

  return () => {
    disposeChrome();
    window.removeEventListener('resize', onDocResize);
    mostarObserver?.disconnect();
    frontWinEl?.removeEventListener('pointerenter', onMostarEnter);
    frontWinEl?.removeEventListener('pointerleave', onMostarLeave);
    if (streamTimer !== null) window.clearInterval(streamTimer);
    if (mostarAutoTimer !== null) window.clearInterval(mostarAutoTimer);
    if (scrambleFrame !== null) window.clearInterval(scrambleFrame);
    if (capCycleTimer !== null) window.clearInterval(capCycleTimer);
  };
}
