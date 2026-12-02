export type Lang = 'ar' | 'en';

export interface BilingualText {
  ar: string;
  en: string;
}

export interface ProjectFeature {
  title: BilingualText;
  detail: BilingualText;
}

export interface ProjectItem {
  id: 'mostar' | 'newslingo' | 'splitease' | 'meney';
  index: string;
  name: BilingualText;
  year: string;
  category: BilingualText;
  badge: BilingualText;
  platform: string;
  role: string;
  tagline: BilingualText;
  summary: BilingualText;
  overview: BilingualText;
  problem: BilingualText;
  built: ProjectFeature[];
  architecture: BilingualText;
  outcome: BilingualText;
  quote: BilingualText;
  tags: string[];
  stageBadge: string;
  stageLayers: [string, string, string];
  legacyPath: string;
  githubUrl?: string;
  accentHex: string;
  realImage?: string;
}

export interface EngineeringNote {
  index: string;
  meta: BilingualText;
  title: BilingualText;
  intro: BilingualText;
  code?: string;
  points: {
    label: string;
    body: BilingualText;
  }[];
}

export interface PipelineStep {
  index: string;
  cadence: BilingualText;
  title: BilingualText;
  body: BilingualText;
  deliverable: BilingualText;
}

export const PROFILE = {
  fullName: {
    ar: 'محمد إحسان فليح',
    en: 'Mohammed Ihsan Flayyih',
  },
  brand: {
    ar: 'محمد إحسان.',
    en: 'Mohammed Ihsan.',
  },
  role: {
    ar: 'مهندس ومطور تطبيقات Flutter',
    en: 'Flutter Engineer · Mobile Applications',
  },
  coordinates: '33.3152° N, 44.3661° E',
  city: {
    ar: 'بغداد',
    en: 'Baghdad',
  },
  locationFull: {
    ar: 'بغداد، العراق (UTC+3)',
    en: 'Baghdad, Iraq (UTC+3)',
  },
  email: 'mohammedihsanflayyih@gmail.com',
  phoneDisplay: '+964 775 533 2607',
  phoneHref: 'tel:+9647755332607',
  whatsappNumber: '9647755332607',
  githubUrl: 'https://github.com/MOHAMMEDFLAYYIH',
  githubHandle: '@MOHAMMEDFLAYYIH',
  linkedinUrl: 'https://www.linkedin.com/in/mohammed-flayyih-947045259/',
  linkedinHandle: 'mohammed-flayyih',
  avatar: '/assets/profile-avatar.jpg',
  cvDocx: '/assets/cv/Mohammed-Ihsan-CV.docx',
  education: {
    degree: {
      ar: 'بكالوريوس هندسة الحاسوب',
      en: 'B.Sc. Computer Engineering',
    },
    institution: {
      ar: 'الجامعة التكنولوجية، بغداد',
      en: 'University of Technology, Baghdad',
    },
    status: {
      ar: 'المرحلة الثالثة · تخرج متوقع يونيو 2027',
      en: 'Third-year student · Expected June 2027',
    },
  },
  languages: {
    ar: 'العربية (أم) · الإنجليزية (إتقان تقني) · الألمانية (نحو B2)',
    en: 'Arabic (Native) · English (Technical) · German (Toward B2)',
  },
  workModel: {
    ar: 'عن بُعد · مشاريع كاملة · فرق منتجات',
    en: 'Remote · Full MVP Builds · Product Teams',
  },
} as const;

export const UI_COPY = {
  nav: {
    work: { ar: 'الأعمال', en: 'Work' },
    about: { ar: 'النظام وعني', en: 'Profile' },
    how: { ar: 'المنهجية', en: 'Process' },
    notes: { ar: 'المعمارية', en: 'Notes' },
    contact: { ar: 'تواصل', en: 'Contact' },
    resume: { ar: 'السيرة ↗', en: 'Resume ↗' },
  },
  preloader: {
    label: {
      ar: 'تهيئة المعمارية ومسرح 120fps',
      en: 'Initializing Architecture & 120fps Stage',
    },
    skip: { ar: 'تخطي', en: 'Skip' },
  },
  hero: {
    eyebrow: {
      ar: 'متاح لمشاريع Flutter وفرق المنتجات',
      en: 'Available for Flutter Projects & Product Teams',
    },
    headlineLines: {
      ar: ['أصنع تطبيقات', 'تنبض بالحياة', 'وتُشحن للمستخدمين.'],
      en: ['Mobile systems', 'engineered for', '120fps reality.'],
    },
    bio: {
      ar: 'أنا محمد إحسان — مهندس برمجيات ومطور Flutter من بغداد. أحوّل المنتجات المعقدة إلى تطبيقات iOS وAndroid بسرعة 120 إطاراً في الثانية، بمعمارية Clean Architecture، وتجربة Offline-First، وواجهات مصقولة من أول بكسل حتى النشر على المتاجر.',
      en: 'I am Mohammed Ihsan — a Flutter engineer and Computer Engineering student in Baghdad. I turn complex product requirements into 120fps iOS & Android apps built with Clean Architecture, Offline-First data layers, and Figma-accurate interfaces from day one to store release.',
    },
    ctaPrimary: { ar: 'استكشف التطبيقات', en: 'Explore Work' },
    ctaSecondary: { ar: 'ابدأ مشروعك', en: 'Start a Project' },
    ctaResume: { ar: 'السيرة الذاتية ↗', en: 'English Resume ↗' },
    explodeBtn: { ar: 'تفكيك الطبقات 3D', en: 'Explode 3D Layers' },
    collapseBtn: { ar: 'دمج الطبقات', en: 'Assemble Layers' },
    openCase: { ar: 'دراسة الحالة ↗', en: 'Read Case Study ↗' },
    stageHint: {
      ar: 'اسحب للتدوير · بدّل التطبيقات',
      en: 'Drag to orbit · Switch builds',
    },
  },
  stats: [
    {
      value: '04',
      unit: 'APPS',
      label: { ar: 'تطبيقات إنتاجية مكتملة', en: 'Completed Flutter apps' },
    },
    {
      value: '120',
      unit: 'FPS',
      label: { ar: 'أداء رسومي سلس في Flutter', en: 'Impeller frame fluidity' },
    },
    {
      value: '02',
      unit: 'CERTS',
      label: { ar: 'شهادات Meta وGoogle المعتمدة', en: 'Meta & Google verified' },
    },
    {
      value: '<24',
      unit: 'HRS',
      label: { ar: 'زمن استجابة مباشر', en: 'Direct response time' },
    },
  ],
  workSection: {
    index: '01',
    eyebrow: { ar: 'SELECTED WORK · أعمال مختارة', en: 'SELECTED WORK · PRODUCTION BUILDS' },
    title: { ar: 'منتجات حقيقية، بعمق هندسي.', en: 'Real mobile products, engineered cleanly.' },
    subtitle: {
      ar: 'أربعة تطبيقات Flutter بنيتها من الصفر حتى الإطلاق. تفاعل مباشرة مع نماذج الواجهة أو افتح دراسة الحالة الكاملة.',
      en: 'Four Flutter applications built from architecture to release. Interact with live UI modules or inspect each full case study.',
    },
    openLabel: { ar: 'افتح دراسة الحالة', en: 'Inspect Case Study' },
    standaloneLabel: { ar: 'صفحة مستقلة ↗', en: 'Standalone Page ↗' },
    repoLabel: { ar: 'مستودع GitHub ↗', en: 'GitHub Repo ↗' },
  },
  aboutSection: {
    index: '02',
    eyebrow: { ar: 'SYSTEM & PROFILE · النظام وعني', en: 'SYSTEM & PROFILE · ENGINEERING ETHOS' },
    title: { ar: 'هندسة دقيقة، بعين مصمّم.', en: 'Disciplined engineering, design-first eye.' },
    subtitle: {
      ar: 'أجمع بين انضباط هندسة البرمجيات وحساسية التصميم التفاعلي — بحيث يخرج التطبيق سريعاً، قابلاً للصيانة، ومقنعاً من أول لمسة.',
      en: 'Combining software engineering rigor with tactile UI craft — delivering apps that stay fast, readable, and maintainable a year after launch.',
    },
    philosophyHeading: {
      ar: 'لا أبني شاشات جامدة، بل أنظمة جوال متكاملة تعيش طويلاً.',
      en: 'Not static screens — durable mobile systems built to last.',
    },
    philosophyP1: {
      ar: 'أعمل كمطور Flutter في بغداد، وأتولى دورة حياة التطبيق كاملة: من تفكيك المنتج وتصميم الواجهة، إلى بناء معمارية Clean Architecture واضحة، وربط Supabase / Firebase / REST APIs، حتى الاختبار والنشر على App Store وGoogle Play.',
      en: 'Based in Baghdad, I handle the full mobile lifecycle: product scoping, Figma-to-Flutter UI precision, Clean Architecture layering, Supabase / Firebase / REST API integration, and shipping to App Store & Google Play.',
    },
    philosophyP2: {
      ar: 'أدرس هندسة الحاسوب في الجامعة التكنولوجية ببغداد (تخرج متوقع 2027). أفضّل الكود البسيط، الواضح، والقابل للتعديل بعد سنة على التعقيد الاستعراضي.',
      en: 'Studying Computer Engineering at the University of Technology in Baghdad (expected June 2027). I choose clear, adaptable architecture over theatrical complexity.',
    },
    availableBadge: { ar: 'متاح للعمل الآن', en: 'Available Now' },
    nowTitle: { ar: 'الآن في 2026', en: 'NOW · 2026' },
    nowItems: [
      {
        key: { ar: 'أبني', en: 'Building' },
        val: {
          ar: 'تطبيقات Flutter إنتاجية بمعمارية Clean وحركات واجهة 60/120fps.',
          en: 'Production Flutter applications with Clean Architecture and 60/120fps UI motion.',
        },
      },
      {
        key: { ar: 'أدرس', en: 'Studying' },
        val: {
          ar: 'المرحلة الثالثة في هندسة الحاسوب (الجامعة التكنولوجية) + اللغة الألمانية نحو مستوى B2.',
          en: 'Third year in Computer Engineering (University of Technology) + German toward B2.',
        },
      },
      {
        key: { ar: 'متاح', en: 'Open To' },
        val: {
          ar: 'بناء MVP كامل خلال 3–5 أسابيع، أو الانضمام لفريق منتج عن بُعد.',
          en: 'Full MVP delivery in 3–5 weeks, or joining a remote product engineering team.',
        },
      },
    ],
    factsLabels: {
      location: { ar: 'الموقع', en: 'Location' },
      education: { ar: 'التعليم', en: 'Education' },
      languages: { ar: 'اللغات', en: 'Languages' },
      model: { ar: 'نموذج العمل', en: 'Engagement' },
    },
    matrixTitle: { ar: 'الترسانة التقنية', en: 'Technical Stack Matrix' },
    certsTitle: { ar: 'الشهادات المعتمدة', en: 'Verified Certifications' },
  },
  howSection: {
    index: '03',
    eyebrow: { ar: 'EXECUTION PIPELINE · المنهجية', en: 'EXECUTION PIPELINE · HOW I WORK' },
    title: { ar: 'ثلاث مراحل واضحة، بلا مفاجآت.', en: 'Three transparent stages, zero surprises.' },
    subtitle: {
      ar: 'من أول مكالمة حتى رفع التطبيق على المتجر — مسار هندسي شفاف يضمن السرعة، جودة الكود، والالتزام بالموعد.',
      en: 'From initial scoping call to store release — an engineering cadence designed for speed, code quality, and predictable delivery.',
    },
    deliverablePrefix: { ar: 'المخرج:', en: 'Deliverable:' },
  },
  notesSection: {
    index: '04',
    eyebrow: { ar: 'ENGINEERING NOTES · ملاحظات معمارية', en: 'ENGINEERING NOTES · FIELD DECISIONS' },
    title: { ar: 'قرارات هندسية من أرض الواقع.', en: 'Architecture notes from real builds.' },
    subtitle: {
      ar: 'خلاصة تجارب حقيقية من بناء تطبيقات Flutter — افتح أي ملاحظة لقراءة المنطق والكود المعماري.',
      en: 'Practical engineering decisions extracted from building Flutter apps — expand any note to read the pattern and folder structure.',
    },
    copyCode: { ar: 'نسخ الشجرة', en: 'Copy Tree' },
    copied: { ar: 'تم النسخ ✓', en: 'Copied ✓' },
  },
  contactSection: {
    index: '05',
    eyebrow: { ar: 'DIRECT CHANNEL · تواصل مباشر', en: 'DIRECT CHANNEL · START A BUILD' },
    title: { ar: 'عندك منتج قادم؟ لنبنهِ بمعيار عالمي.', en: 'Building a mobile product? Let’s ship it right.' },
    subtitle: {
      ar: 'سواء كنتَ تؤسس تطبيقاً جديداً من الصفر، أو تبحث عن مهندس Flutter لتطوير منتج قائم — أرسل فكرة المشروع أو احجز مكالمة سريعة، وسأرد خلال أقل من 24 ساعة.',
      en: 'Whether shipping a new MVP from zero or strengthening an existing Flutter team — send your brief or book a quick call. I reply in under 24 hours.',
    },
    scopePrompt: { ar: 'اختر مسارك سريعاً:', en: 'Quick scope preset:' },
    scopes: [
      { id: 'mvp', ar: 'تطبيق MVP كامل', en: 'Full MVP App' },
      { id: 'figma', ar: 'Figma إلى Flutter', en: 'Figma to Flutter' },
      { id: 'team', ar: 'انضمام لفريق منتج', en: 'Join Product Team' },
    ],
    copyEmail: { ar: 'نسخ البريد', en: 'Copy Email' },
    emailCopied: { ar: 'نُسخ البريد ✓', en: 'Email Copied ✓' },
    whatsappCta: { ar: 'مكالمة 15 دقيقة عبر واتساب ↗', en: '15-min WhatsApp Call ↗' },
    formTitle: { ar: 'أرسل رسالة مباشرة', en: 'Send a Direct Brief' },
    formSub: { ar: 'تُفتح مباشرة عبر البريد أو واتساب — بدون وسطاء', en: 'Dispatches directly via Email or WhatsApp — zero friction' },
    nameLabel: { ar: 'الاسم', en: 'Name' },
    namePlaceholder: { ar: 'اسمك الكريم', en: 'Your name' },
    emailLabel: { ar: 'البريد الإلكتروني', en: 'Email' },
    emailPlaceholder: { ar: 'name@company.com', en: 'name@company.com' },
    detailsLabel: { ar: 'تفاصيل المشروع', en: 'Project Brief' },
    detailsPlaceholder: {
      ar: 'فكرة التطبيق، المنصات المستهدفة، والجدول الزمني المتوقع…',
      en: 'App concept, target platforms (iOS/Android), and expected timeline…',
    },
    sendEmailBtn: { ar: 'إرسال عبر البريد ↗', en: 'Send via Email ↗' },
    sendWaBtn: { ar: 'إرسال عبر واتساب ↗', en: 'Send via WhatsApp ↗' },
  },
  drawer: {
    close: { ar: 'إغلاق', en: 'Close' },
    specs: {
      year: { ar: 'السنة', en: 'Year' },
      role: { ar: 'الدور', en: 'Role' },
      platform: { ar: 'المنصة', en: 'Platform' },
      stack: { ar: 'التقنيات', en: 'Stack' },
    },
    headings: {
      overview: { ar: 'نظرة عامة', en: 'Overview' },
      problem: { ar: 'المشكلة', en: 'The Problem' },
      built: { ar: 'ما بنيته', en: 'What I Built' },
      architecture: { ar: 'المعمارية والتقنيات', en: 'Architecture & Stack' },
      outcome: { ar: 'النتيجة', en: 'Outcome' },
    },
    nextProject: { ar: 'المشروع التالي', en: 'Next Project' },
  },
  footer: {
    copyright: {
      ar: '© 2026 محمد إحسان فليح — صُمم وبُني في بغداد.',
      en: '© 2026 Mohammed Ihsan Flayyih — Designed & engineered in Baghdad.',
    },
    backTop: { ar: 'الأعلى ↑', en: 'Back to top ↑' },
  },
} as const;

export const TECH_MATRIX = [
  {
    code: '01',
    group: { ar: 'الواجهات والنواة · CORE & UI', en: 'CORE & UI' },
    items: ['Flutter 3.x', 'Dart', 'iOS', 'Android', 'Impeller 120fps', 'Custom Animations', 'Figma-to-Flutter'],
  },
  {
    code: '02',
    group: { ar: 'المعمارية والحالة · ARCHITECTURE', en: 'ARCHITECTURE & STATE' },
    items: ['Clean Architecture', 'SOLID', 'BLoC / Cubit', 'GetX', 'Offline-First', 'Feature-First'],
  },
  {
    code: '03',
    group: { ar: 'البيانات والخلفيات · BACKEND & DATA', en: 'BACKEND & DATA' },
    items: ['Supabase (Postgres + RLS)', 'Firebase', 'Hive Local DB', 'REST APIs', 'Git & GitHub', 'CI/CD'],
  },
] as const;

export const CERTIFICATIONS = [
  {
    issuer: 'Meta',
    title: 'Mobile App Development Capstone',
    date: { ar: 'Coursera · يونيو 2025', en: 'Coursera · June 9, 2025' },
    url: 'https://coursera.org/share/dfed3e7c7d3f510a9be678e4610cbf7c',
  },
  {
    issuer: 'Google',
    title: 'Flutter & Dart: Developing iOS, Android, and Mobile Apps',
    date: { ar: 'Coursera · مايو 2025', en: 'Coursera · May 31, 2025' },
    url: 'https://coursera.org/share/eef297d024c5c0b483ad6574677da0d9',
  },
] as const;

export const PIPELINE_STEPS: PipelineStep[] = [
  {
    index: '01',
    cadence: { ar: 'الأسبوع 1', en: 'Week 01' },
    title: { ar: 'تفكيك النطاق والمعمارية', en: 'Scope & Architecture Blueprint' },
    body: {
      ar: 'نحدّد رحلة المستخدم، الشاشات الأساسية، هيكل قاعدة البيانات (Supabase / Hive)، وخطة الإطلاق قبل كتابة سطر كود واحد.',
      en: 'We map user flows, core screens, Supabase/Hive data schema, and release milestones before writing a single line of Dart.',
    },
    deliverable: {
      ar: 'مخطط معماري + نطاق واضح',
      en: 'Architecture blueprint + locked scope',
    },
  },
  {
    index: '02',
    cadence: { ar: 'بناء أسبوعي', en: 'Weekly Cadence' },
    title: { ar: 'تطوير Flutter وتسليم حيّ', en: 'Flutter Engineering & Live Builds' },
    body: {
      ar: 'بناء الواجهات، إدارة الحالة بـ BLoC/Cubit، وربط الـ API مع تسليم نسخة قابلة للتجربة على هاتفك كل أسبوع لمراجعة التقدم فعلياً.',
      en: 'Implementing pixel-true interfaces, predictable BLoC/Cubit state, and API sync with testable builds delivered directly to your phone weekly.',
    },
    deliverable: {
      ar: 'نسخ APK / TestFlight أسبوعية',
      en: 'Weekly APK / TestFlight builds',
    },
  },
  {
    index: '03',
    cadence: { ar: 'الإطلاق', en: 'Release' },
    title: { ar: 'ضبط الأداء والنشر للمتاجر', en: '120fps Profiling & Store Release' },
    body: {
      ar: 'فحص الأداء في وضع Profile (60/120fps)، إعداد الشهادات ومتطلبات App Store وGoogle Play، ثم الدعم والصيانة بعد الإطلاق.',
      en: 'Real-device Profile mode benchmarking (60/120fps), store signing & compliance for App Store and Google Play, plus post-launch support.',
    },
    deliverable: {
      ar: 'تطبيق منشور + كود موثّق بالكامل',
      en: 'Published app + documented source',
    },
  },
];

export const ENGINEERING_NOTES: EngineeringNote[] = [
  {
    index: '01',
    meta: { ar: 'Architecture · Feature-First · 4 دقائق قراءة', en: 'Architecture · Feature-First · 4 min read' },
    title: {
      ar: 'Clean Architecture في Flutter بدون تعقيد زائد',
      en: 'Pragmatic Clean Architecture in Flutter without folder bloat',
    },
    intro: {
      ar: 'أكبر خطأ شائع في مشاريع Flutter هو استنساخ شجرة مجلدات معقدة لكل ميزة صغيرة، فتجد نفسك تعدّل 7 ملفات لإضافة زر واحد. النهج الذي أطبقه في Mostar يعتمد feature-first مع فصل صارم بين ثلاث طبقات فقط عند وجود منطق فعلي:',
      en: 'The most common mistake in Flutter codebases is cloning rigid boilerplate folders for tiny features until adding one button touches seven files. In Mostar, I apply pragmatic feature-first layering strictly where domain logic lives:',
    },
    code: `lib/
 └── features/
      └── wallet/
           ├── data/          // Supabase DTOs, Hive boxes, Repository impl
           ├── domain/        // Entities, failure types & business rules
           └── presentation/  // Cubit / BLoC states + pure Flutter Widgets`,
    points: [
      {
        label: 'Data',
        body: {
          ar: 'تتكفل بالشبكة، التخزين المحلي، وتحويل الـ JSON إلى نماذج آمنة.',
          en: 'Owns network calls, local persistence, and safe JSON/DTO parsing.',
        },
      },
      {
        label: 'Domain',
        body: {
          ar: 'تحفظ قواعد العمل بمعزل عن أي مكتبة خارجية.',
          en: 'Isolates business rules and failure contracts from third-party SDKs.',
        },
      },
      {
        label: 'Presentation',
        body: {
          ar: 'واجهات نقية تستمع لحالات Cubit / BLoC فقط دون أي استدعاء شبكة مباشر.',
          en: 'Pure Flutter widgets reacting strictly to Cubit/BLoC states — zero direct HTTP calls.',
        },
      },
    ],
  },
  {
    index: '02',
    meta: { ar: 'Data & Sync · Local-First · 5 دقائق قراءة', en: 'Data & Sync · Local-First · 5 min read' },
    title: {
      ar: 'Offline-First: كيف تجعل التطبيق فورياً مع Hive وSupabase',
      en: 'Offline-First: Instant-boot mobile apps with Hive & Supabase',
    },
    intro: {
      ar: 'المستخدم في موقع بناء أو أثناء التنقل لا يقبل شاشة تحميل بيضاء عند ضعف الشبكة. في NewsLingo وSplitEase، الواجهة تقرأ دائماً من Hive أولاً:',
      en: 'A site manager on a construction plot or a commuter reading lessons will not tolerate a blank spinner on spotty cellular connections. In NewsLingo and SplitEase, the UI always hydrates from Hive first:',
    },
    points: [
      {
        label: 'Stale-While-Revalidate',
        body: {
          ar: 'عرض البيانات المحلية خلال أقل من 16ms، ثم جلب التحديثات من Supabase في الخلفية.',
          en: 'Paint local records in under 16ms while revalidating fresh rows from Supabase silently.',
        },
      },
      {
        label: 'Outbox Queue',
        body: {
          ar: 'أي عملية كتابة بدون إنترنت تُسجّل محلياً بطابع زمني وتُرفع تلقائياً فور عودة الاتصال.',
          en: 'Offline mutations are timestamped locally and flushed automatically once connectivity returns.',
        },
      },
      {
        label: 'Calm Feedback',
        body: {
          ar: 'شارة مزامنة صغيرة في الزاوية بدل نوافذ خطأ تقطع تجربة المستخدم.',
          en: 'Subtle corner sync indicator instead of disruptive blocking error dialogs.',
        },
      },
    ],
  },
  {
    index: '03',
    meta: { ar: 'Performance · Impeller · 4 دقائق قراءة', en: 'Performance · Impeller · 4 min read' },
    title: {
      ar: 'الوصول إلى 120 إطاراً في الثانية: قائمة فحص أداء Flutter',
      en: 'Hitting 120fps on real phones: My Flutter performance checklist',
    },
    intro: {
      ar: 'الفرق بين تطبيق هاوٍ وتطبيق احترافي يظهر في أول تمريرة إصبع (Scroll). هذه القواعد الأربع أساسية في كل مشروع أسلّمه:',
      en: 'The difference between a demo app and a production product is felt in the very first thumb scroll. These four rules are mandatory in every release I ship:',
    },
    points: [
      {
        label: 'Minimal Rebuilds',
        body: {
          ar: 'استخدام BlocSelector وbuildWhen وconst widgets لعزل التحديثات.',
          en: 'Isolate widget invalidations using BlocSelector, buildWhen, and const constructors.',
        },
      },
      {
        label: 'RepaintBoundary',
        body: {
          ar: 'وضع الحركات المستمرة داخل RepaintBoundary لمنع إعادة رسم الشاشة كاملة.',
          en: 'Wrap continuous animations in RepaintBoundary to stop full-viewport layer repaints.',
        },
      },
      {
        label: 'Memory Sizing',
        body: {
          ar: 'تحديد cacheWidth دائماً لتجنب فك ضغط صورة 4K داخل بطاقة صغيرة.',
          en: 'Always specify cacheWidth on decoded images so 4K assets never bloat small cards.',
        },
      },
      {
        label: 'Real Hardware Profile',
        body: {
          ar: 'القياس دائماً بوضع flutter run --profile على جهاز حقيقي وليس على المحاكي فقط.',
          en: 'Benchmark frame times via flutter run --profile on physical phones, never simulators alone.',
        },
      },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'mostar',
    index: '01',
    name: { ar: 'Mostar مسطر', en: 'Mostar · مسطر' },
    year: '2024',
    category: { ar: 'إدارة إنشائية', en: 'Construction Management' },
    badge: { ar: '01 / FEATURED · iOS & Android', en: '01 / FEATURED · iOS & Android' },
    platform: 'iOS · Android',
    role: 'Design + Flutter',
    tagline: {
      ar: 'موقع البناء في جيبك — التكاليف، العمال، والمواد في مكان واحد.',
      en: 'The job site in your pocket — costs, labor, and materials unified.',
    },
    summary: {
      ar: 'منصة متكاملة لإدارة مشاريع البناء: حاسبة تكاليف، دليل عمال وأجور، كتالوج مواد، ومحفظة مالية محمية بسياسات Supabase RLS بدل الفوضى الورقية.',
      en: 'End-to-end construction project platform: cost calculator, labor & wage directory, materials catalog, and a Supabase RLS-secured wallet replacing paper chaos.',
    },
    overview: {
      ar: 'Mostar تطبيق لإدارة مشاريع البناء صُمم لفرق العمل الصغيرة التي تدير أكثر من موقع. يجمع حاسبة التكاليف، دليل العمال، ودليل المواد في تجربة واحدة بدل الأوراق والملفات المتفرقة.',
      en: 'Mostar is a construction management app built for small crews coordinating multiple job sites. It unifies cost estimation, labor tracking, and material catalogs in one reliable mobile system.',
    },
    problem: {
      ar: 'مديرو المواقع يتنقلون بين دفاتر، جداول Excel، ومحادثات واتساب. النتيجة: تكاليف غير واضحة، عمال بلا سجل، ومواد تُطلب مرتين.',
      en: 'Site managers juggle notebooks, spreadsheets, and scattered WhatsApp threads — resulting in untracked costs, missing worker logs, and duplicate material orders.',
    },
    built: [
      {
        title: { ar: 'حاسبة التكاليف', en: 'Cost Calculator' },
        detail: { ar: 'تقدير بنود المشروع وحساب الإجماليات داخل التطبيق.', en: 'Itemized project estimates and automated totals directly inside the app.' },
      },
      {
        title: { ar: 'دليل العمال', en: 'Labor Directory' },
        detail: { ar: 'سجل منظم للعمال والمهام والأجور.', en: 'Structured roster of crews, assigned tasks, and daily wages.' },
      },
      {
        title: { ar: 'دليل المواد', en: 'Materials Catalog' },
        detail: { ar: 'كتالوج مواد مع الأسعار والكميات.', en: 'Searchable construction materials catalog with live unit pricing and quantities.' },
      },
      {
        title: { ar: 'محفظة آمنة', en: 'Secured Wallet' },
        detail: { ar: 'تعاملات مالية محمية بقواعد أمان في Supabase.', en: 'Financial ledger protected by strict Supabase Row-Level Security policies and storage rules.' },
      },
    ],
    architecture: {
      ar: 'Flutter مع Clean Architecture لفصل الواجهة عن منطق العمل والبيانات، وSupabase للمصادقة وقاعدة البيانات، مع قواعد أمان للمحفظة الإلكترونية.',
      en: 'Flutter structured with Clean Architecture to isolate UI from domain logic and data sources, powered by Supabase Auth, PostgreSQL, storage bucket policies, and wallet RLS.',
    },
    outcome: {
      ar: 'منتج كامل وقابل للتوسع يمنح الفريق مصدر حقيقة واحداً للتكاليف والعمال والمواد — بدل خمس أدوات منفصلة.',
      en: 'A scalable mobile product giving construction teams one single source of truth for costs, crews, and materials instead of five disconnected tools.',
    },
    quote: {
      ar: '«الهدف لم يكن تطبيقاً آخر لإدارة المهام، بل أداة تُستخدم فعلاً في الموقع.»',
      en: '“The goal was never another generic task manager — it was a tool crews actually use on-site.”',
    },
    tags: ['Flutter', 'Supabase', 'Clean Architecture', 'Wallet RLS'],
    stageBadge: 'Clean + Supabase RLS',
    stageLayers: ['PRESENTATION · FLUTTER UI', 'DOMAIN · WALLET RULES', 'DATA · SUPABASE RLS'],
    legacyPath: '/work/mostar.html',
    accentHex: '#1F5F5B',
    realImage: '/assets/covers/mostar-clean.jpg',
  },
  {
    id: 'newslingo',
    index: '02',
    name: { ar: 'NewsLingo', en: 'NewsLingo' },
    year: '2024',
    category: { ar: 'تعليم اللغات · EdTech', en: 'EdTech · Language Learning' },
    badge: { ar: '02 / EDTECH · Offline-First', en: '02 / EDTECH · Offline-First' },
    platform: 'iOS · Android',
    role: 'Design + Flutter',
    tagline: {
      ar: 'تعلّم الإنجليزية من الأخبار التي تقرأها أصلاً.',
      en: 'Learn English through the real news you already read.',
    },
    summary: {
      ar: 'تطبيق لتعلّم الإنجليزية للناطقين بالعربية عبر مقالات إخبارية حقيقية، مع ترجمة سياقية، بطاقات مراجعة، ومعمارية Offline-First تعمل بدون اتصال.',
      en: 'An English learning app crafted natively in Arabic RTL around real news articles, contextual inline translation, review cards, and Offline-First Hive storage.',
    },
    overview: {
      ar: 'NewsLingo يحوّل المقالات الإخبارية الحقيقية إلى دروس قصيرة لمتحدثي العربية. الواجهة عربية بالكامل، والمحتوى يعمل دون اتصال بعد التحميل.',
      en: 'NewsLingo transforms authentic news articles into focused bite-sized English lessons for Arabic speakers, with a true RTL experience that works seamlessly offline once cached.',
    },
    problem: {
      ar: 'المتعلم العربي يحتاج سياقاً حقيقياً، لا جُملاً معزولة. كثير من التطبيقات عامة، مزدحمة، وتحتاج اتصالاً دائماً.',
      en: 'Arabic learners need authentic real-world context, not robotic isolated sentences. Most apps feel cluttered, translated as an afterthought, and break without constant internet.',
    },
    built: [
      {
        title: { ar: 'دروس من أخبار حقيقية', en: 'Real-News Lessons' },
        detail: { ar: 'مفردات وسياق من مقالات حقيقية.', en: 'Contextual vocabulary and reading drills extracted from real articles.' },
      },
      {
        title: { ar: 'واجهة عربية RTL', en: 'Native Arabic RTL' },
        detail: { ar: 'تصميم أصلي من اليمين لليسار، لا ترجمة لاحقة.', en: 'Designed right-to-left from the first wireframe rather than mirrored afterward.' },
      },
      {
        title: { ar: 'يعمل دون اتصال', en: 'Offline-First Hive' },
        detail: { ar: 'تخزين محلي عبر Hive بعد تحميل المقال.', en: 'Articles and vocabulary decks stay readable offline via Hive local boxes.' },
      },
      {
        title: { ar: 'حالة مستقرة', en: 'Predictable BLoC State' },
        detail: { ar: 'إدارة حالة عبر BLoC/Cubit.', en: 'Clean unidirectional state transitions powered by BLoC / Cubit.' },
      },
    ],
    architecture: {
      ar: 'Flutter وHive لتخزين البيانات محلياً، وBLoC/Cubit لإدارة الحالة، مع تدفق Offline-First يجعل التطبيق صالحاً للاستخدام في أي شبكة.',
      en: 'Flutter paired with Hive for instant local caching and BLoC/Cubit for deterministic state management across offline and online transitions.',
    },
    outcome: {
      ar: 'تجربة تعلم تعمل دون اتصال وتحافظ على سياق عربي كامل — من أول كلمة لآخر تمرين.',
      en: 'An offline-resilient language companion preserving natural Arabic context from the first headline to the last review card.',
    },
    quote: {
      ar: '«أفضل درس هو الذي تشعر أنه جزء من حياتك اليومية، لا واجب إضافي.»',
      en: '“The best lesson feels like part of your daily reading, never an extra chore.”',
    },
    tags: ['Flutter', 'Hive', 'BLoC / Cubit', 'Arabic RTL'],
    stageBadge: 'Offline-First + BLoC',
    stageLayers: ['PRESENTATION · RTL READER', 'DOMAIN · VOCAB DECKS', 'DATA · HIVE LOCAL BOX'],
    legacyPath: '/work/newslingo.html',
    githubUrl: 'https://github.com/MOHAMMEDFLAYYIH/newslingo',
    accentHex: '#156A4C',
  },
  {
    id: 'splitease',
    index: '03',
    name: { ar: 'SplitEase', en: 'SplitEase' },
    year: '2024',
    category: { ar: 'أداة مالية · FinTech Utility', en: 'FinTech Utility' },
    badge: { ar: '03 / FINTECH · Bento UI', en: '03 / FINTECH · Bento UI' },
    platform: 'iOS · Android',
    role: 'Design + Flutter',
    tagline: {
      ar: 'اقسم الفاتورة، لا الصداقة.',
      en: 'Split the bill, never the friendship.',
    },
    summary: {
      ar: 'تقسيم الفواتير والمصاريف الجماعية بواجهة Bento Grid سريعة، ثلاثة أنماط مظهر (فاتح، داكن، AMOLED)، تعدد عملات، وتخزين فوري بدون حساب إجباري.',
      en: 'Instant group bill splitting powered by a tactile Bento Grid interface, three curated themes (Light, Dark, pure AMOLED), multi-currency math, and local-first Hive storage.',
    },
    overview: {
      ar: 'SplitEase يعيد تصميم تجربة تقسيم الفواتير: واجهة Bento Grid، مظهر AMOLED، عملات متعددة، وكل شيء محفوظ محلياً.',
      en: 'SplitEase rethinks group expense splitting around speed and visual clarity: modular Bento cards, true AMOLED contrast, multi-currency precision, and zero mandatory sign-up.',
    },
    problem: {
      ar: 'تقسيم المصاريف بين الأصدقاء فوضوي: حسابات ذهنية، رسائل متفرقة، وتطبيقات مليئة بالخيارات غير الضرورية.',
      en: 'Splitting expenses among friends quickly turns messy — mental arithmetic, scattered chat messages, and bloated apps demanding accounts for a simple dinner bill.',
    },
    built: [
      {
        title: { ar: 'Bento Grid', en: 'Modular Bento Grid' },
        detail: { ar: 'تخطيط بصري واضح بدل قوائم طويلة.', en: 'Scannable visual tiles replacing endless accounting lists.' },
      },
      {
        title: { ar: 'ثلاثة مظاهر', en: 'Three Theme Modes' },
        detail: { ar: 'فاتح، داكن، وAMOLED.', en: 'Engineered Light, Dark, and battery-saving pure black AMOLED themes.' },
      },
      {
        title: { ar: 'عملات متعددة', en: 'Multi-Currency Engine' },
        detail: { ar: 'تقسيم دقيق بدون تحويل يدوي.', en: 'Accurate multi-currency splitting with zero manual conversion friction.' },
      },
      {
        title: { ar: 'محلي أولاً', en: 'Local-First Hive' },
        detail: { ar: 'بيانات فورية محفوظة عبر Hive.', en: 'Zero-latency local persistence via Hive with no forced onboarding wall.' },
      },
    ],
    architecture: {
      ar: 'Flutter مع Hive للتخزين المحلي، ونظام تخطيط Bento قابل لإعادة الاستخدام، وثلاث مجموعات ألوان كاملة.',
      en: 'Flutter with Hive local storage, a reusable Bento layout primitive system, and three token-driven theme palettes.',
    },
    outcome: {
      ar: 'تجربة تقسيم سريعة وواضحة تعمل بدون إنترنت، وتبدو جيدة في كل مظهر.',
      en: 'A crisp offline-ready utility that resolves group bills in seconds across every lighting environment.',
    },
    quote: {
      ar: '«التصميم الجيد يختصر الحساب قبل أن يبدأ المستخدم بالضغط.»',
      en: '“Good design finishes the math before the user even taps.”',
    },
    tags: ['Flutter', 'Hive', 'Bento Grid', 'Multi-Currency'],
    stageBadge: 'Bento UI + AMOLED',
    stageLayers: ['PRESENTATION · BENTO GRID', 'DOMAIN · SPLIT ENGINE', 'DATA · HIVE PERSISTENCE'],
    legacyPath: '/work/splitease.html',
    accentHex: '#D17A22',
  },
  {
    id: 'meney',
    index: '04',
    name: { ar: 'Meney', en: 'Meney' },
    year: '2023',
    category: { ar: 'مالية شخصية · Personal Finance', en: 'Personal Finance' },
    badge: { ar: '04 / FINANCE · Realtime Sync', en: '04 / FINANCE · Realtime Sync' },
    platform: 'iOS · Android',
    role: 'Design + Flutter',
    tagline: {
      ar: 'أموالك، في الوقت الحقيقي.',
      en: 'Your money, visible in real time.',
    },
    summary: {
      ar: 'إدارة المصاريف والدخل الشخصي بتصنيفات مرنة، ميزانيات شهرية واضحة، ومزامنة لحظية عبر الأجهزة باستخدام Supabase Realtime.',
      en: 'Personal expense and income tracker featuring flexible categories, clear monthly budget views, and live multi-device sync via Supabase Realtime.',
    },
    overview: {
      ar: 'Meney تطبيق لإدارة المصاريف والتمويل الشخصي، مبني حول فكرة واحدة: صورة واضحة للمال الآن، لا بعد نهاية الشهر.',
      en: 'Meney is built around one clear idea: give people an immediate, calm snapshot of their money right now — not an intimidating statement at the end of the month.',
    },
    problem: {
      ar: 'تطبيقات الميزانية غالباً تشبه جداول المحاسبة: إدخال يدوي طويل، مزامنة بطيئة، وتصنيفات لا تناسب الحياة الواقعية.',
      en: 'Budget apps often mimic rigid accounting sheets — tedious entry flows, lagging sync, and rigid categories disconnected from everyday spending.',
    },
    built: [
      {
        title: { ar: 'مزامنة فورية', en: 'Realtime Sync' },
        detail: { ar: 'تحديث فوري عبر Supabase.', en: 'Live balance and ledger updates across devices with Supabase Realtime.' },
      },
      {
        title: { ar: 'ميزانيات ذكية', en: 'Smart Budgets' },
        detail: { ar: 'حدود شهرية وتنبيهات واضحة.', en: 'Monthly spending caps paired with clear, readable visual feedback.' },
      },
      {
        title: { ar: 'تصنيف مرن', en: 'Flexible Categories' },
        detail: { ar: 'تصنيفات تناسب المصاريف اليومية.', en: 'Customizable expense and income categories shaped around real habits.' },
      },
      {
        title: { ar: 'مصادقة آمنة', en: 'Secured Auth' },
        detail: { ar: 'حساب شخصي عبر Supabase Auth.', en: 'Private personal accounts authenticated cleanly via Supabase Auth.' },
      },
    ],
    architecture: {
      ar: 'Flutter وSupabase للمصادقة وقاعدة البيانات والمزامنة الفورية، مع واجهة تركز على إدخال سريع وقراءة فورية للأرقام.',
      en: 'Flutter integrated with Supabase Auth, PostgreSQL, and Realtime subscriptions — optimized for rapid transaction entry and instant glanceable analytics.',
    },
    outcome: {
      ar: 'تطبيق مالي يشعر أنه أسرع من الملاحظات، وأوضح من كشف الحساب.',
      en: 'A personal finance experience that feels faster than taking a note and clearer than a bank statement.',
    },
    quote: {
      ar: '«المال موضوع عاطفي؛ التصميم يجب أن يقلل القلق لا أن يزيده.»',
      en: '“Money is emotional; good product design should reduce anxiety, never amplify it.”',
    },
    tags: ['Flutter', 'Supabase', 'Realtime', 'Analytics UI'],
    stageBadge: 'Supabase Realtime',
    stageLayers: ['PRESENTATION · ANALYTICS UI', 'DOMAIN · BUDGET LIMITS', 'DATA · SUPABASE REALTIME'],
    legacyPath: '/work/meney.html',
    accentHex: '#358865',
  },
];
