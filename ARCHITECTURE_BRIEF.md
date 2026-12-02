# Creative Direction & Architecture Brief — Mohammed Ihsan (Flutter Engineer)

## 1. Concept
**"Architectural Mobile Craft from Baghdad."**
بدلاً من قوالب المطورين الداكنة المألوفة بالنيون والتدرجات، يعرض الموقع أعمال محمد إحسان كـ **دراسة معمارية وهندسية (Architectural Monograph)** تجمع صرامة الـ Swiss Grid مع دفء الحجر البغدادي وحساسية محرك Flutter Impeller بسرعة 120fps. كل تفصيل — من الخطوط الشعرية (1px drafting rules) إلى المجسّم ثلاثي الأبعاد القابل لتفكيك طبقات Clean Architecture — يبرهن على هندسة حقيقية لا زينة عشوائية.

## 2. Motion Language
- **Signature Easing**:
  - Primary Architectural Ease: `cubic-bezier(0.19, 1, 0.22, 1)` (`expo.out`, `0.85s`) — حركة حاسمة تتباطأ بدقة ميكانيكية بدون ارتداد كرتوني.
  - Micro Interaction Snap: `cubic-bezier(0.22, 1, 0.36, 1)` (`0.32s`).
  - Smooth Scroll: `Lenis` (`lerp: 0.085`, desktop pointer only; native scroll on touch & reduced motion).
- **Narrative Motion (Zero repetitive fade-ups)**:
  - **Preloader (`0.95s`)**: عداد هندسي `000 → 100` مع رسم خط فيرميليون عرضي ثم انكشاف ستاري `clip-path: inset(0 0 100% 0)`.
  - **Hero**: كشف نصي مقطوع بالخط الأساسي (`baseline mask clip-reveal`) + رسم خطوط الشبكة `scaleX` + تدوير المجسّم ثلاثي الأبعاد لزاوية العرض.
  - **Selected Work**: كشف صور ستاري (`clip-path: inset(12% 0 0 0) → inset(0)`) مع Parallax داخلي (`scale 1.1 → 1.0`) وتفاعلات حيّة داخل كل لوحة.
  - **Polarity Shift (`#about`)**: انتقال حاد من البازلت الداكن `#0C0B0A` إلى الحجر الجيري الدافئ `#EFEAE0` لإيقاع بصري سينمائي.
  - **Execution Pipeline (`#how`)**: مسطرة تقدم عمودية/أفقية مربوطة بالتمرير (Scrubbed `ScrollTrigger`) تحكي المراحل الثلاث.
  - **Cleanup**: جميع الـ Timelines منظمة داخل `gsap.context()` مع `ctx.revert()` عند التنظيف أو تبديل اللغة.

## 3. Storyboard (Section by Section)
1. **Kinetic Preloader**: `BAGHDAD 33.3152° N` · عداد `000–100` · انتقال فوري إلى الـ Hero.
2. **Architectural Top Rail (Fixed)**: العلامة `محمد إحسان.`، روابط مختصرة، ساعة بغداد الحيّة (`UTC+3`)، مبدّل لغة فوري `AR / EN` (يبدّل `dir="rtl"` ↔ `dir="ltr"` بالكامل)، ورابط السيرة `/resume.html`.
3. **Hero — Asymmetric 7:5 Split**: عنوان طباعي ضخم غير متمركز، سطر الهوية الحقيقي بدون حشو، شريط مؤشرات هندسية مدمج بخطوط شعرية، وبجانبه **المسرح ثلاثي الأبعاد (WebGL Monolith)** مع أزرار تبديل التطبيقات الأربعة (`01 Mostar` .. `04 Meney`) وزر `تفكيك الطبقات / Explode Architecture`.
4. **Section 01 — Selected Work (Asymmetric Editorial Plates)**: أربع لوحات غير متماثلة الأحجام (Wide Hero Plate لـ Mostar، Offset Frame لـ NewsLingo مع معاينة ترجمة تفاعلية، Bento Interactive Switcher لـ SplitEase بـ 3 ثيمات Light/Dark/AMOLED، Horizontal Index Plate لـ Meney). الضغط يفتح **Case Study Deep Drawer** كامل مع Deep-Link وروابط صفحات `/work/*.html`.
5. **Section 02 — System & Profile (Warm Limestone Polarity Shift `#EFEAE0`)**: صورة محمد إحسان الحقيقية بإطار معماري، فلسفة البناء، جدول البيانات و`NOW · 2026`، مصفوفة الترسانة التقنية التفاعلية، وشهادتي Meta وGoogle المعتمدة مع روابط Coursera.
6. **Section 03 — Execution Pipeline**: خط زمني هندسي من 3 مراحل (`الأسبوع 1`، `بناء أسبوعي`، `الإطلاق`) مع مخرجات واضحة ومؤشر تمرير فيرميليون.
7. **Section 04 — Engineering Notes**: ملاحظات معمارية قابلة للفتح (Clean Architecture Feature-First، Offline-First مع Hive وSupabase، قائمة فحص 120fps) مع شجرة الكود القابلة للنسخ.
8. **Section 05 — Direct Channel & Monumental Footer**: اختيار سريع لنوع المشروع (يبني رسالة واتساب والبريد تلقائياً)، نسخ البريد بضغطة، نموذج تواصل مباشر فعّال (`mailto` + WhatsApp fallback واضح)، روابط GitHub/LinkedIn/WhatsApp، وتوقيع طباعي ضخم.
9. **Dedicated Routes**: `/resume.html` (سيرة ذاتية إنجليزية كاملة قابلة للطباعة PDF + تحميل `Mohammed-Ihsan-CV.docx`) + صفحات دراسات الحالة المستقلة `/work/mostar.html`, `/work/newslingo.html`, `/work/splitease.html`, `/work/meney.html` للحفاظ على كل الروابط السابقة.

## 4. 3D Scene Architecture (Three.js WebGL)
- **المكان**: المسرح التفاعلي في الـ Hero.
- **النوع**: **Clean Architecture Kinetic Monolith** — مجسّم هاتف معماري مشطوف الحواف (Anodized Obsidian Titanium) بـ `MeshPhysicalMaterial` + 3 شرائح زجاجية/سلكية معمارية خلفه تمثل طبقات `Presentation / Domain / Data` تتباعد في عمق Z عند التفاعل أو الضغط على "تفكيك الطبقات"، وإطار ليزري رفيع بلون الفيرميليون `#E84A27`، مع عرض خامة التطبيق المختار (صورة Mostar الحقيقية + CanvasTextures فائقة الدقة لباقي التطبيقات) وانتقال Shader ناعم.
- **السبب السردي**: يجسّد جوهر عمل محمد (تطبيقات Flutter + Clean Architecture + 120fps) بدلاً من ديكور ثلاثي أبعاد عشوائي.
- **الضبط الهندسي**: Dynamic `import()` بعد الـ First Paint، إيقاف تلقائي لـ `rAF` عبر `IntersectionObserver` خارج مجال الرؤية، تقليل جودة تلقائي حسب `hardwareConcurrency` و`deviceMemory` وعرض الشاشة، Fallback ثابت خفيف على الأجهزة الضعيفة أو `prefers-reduced-motion`، ودالة `dispose()` شاملة لكل Geometry/Material/Texture/Renderer/Listeners.

## 5. Design System (Anti-AI Rules Verified)
- **Typography (2 Fonts Max)**:
  - Display & Body: `IBM Plex Sans Arabic` (300, 400, 500, 600, 700) — عربي + لاتيني بهوية موحدة.
  - Technical / Mono: `IBM Plex Mono` (400, 500) — الإحداثيات، الفهارس، التوقيتات، والكود.
- **Colors (Decisive Architectural Palette — Zero Purple/Blue/Neon Gradients)**:
  - Dark Basalt: `#0C0B0A`, Surface `#141311`, Elevated `#1C1A17`
  - Warm Limestone (Ink & Polarity Section): `#F2EDE4` / `#EFEAE0`, Muted `#9E978B`
  - Decisive Accent: `#E84A27` (Baghdad Vermilion / Signal Terracotta)
  - Status Dot Only: `#3FA66B`
- **Geometry**: حواف معمارية حادة (`0px` / `2px`) للوحات والشبكة + أقراص `999px` فقط لمؤشرات الحالة والأزرار المرجعية (تباين مقصود، لا زوايا موحدة).

## 6. Stack & Justification
- **Vite 6 (Multi-Page Static Build) + Vanilla TypeScript/ES Modules**: سرعة بناء فائقة، حزمة JS صغيرة جداً بدون حمل framework زائد، وتوليد صفحات ثابتة نقية (`/`, `/resume.html`, `/work/*.html`) مثالية لـ Cloudflare Pages/Workers بأسرع TTFB عالمي.
- **Three.js (Tree-shaken, Lazy-Loaded Chunk)**: مشاهد WebGL حقيقية بـ PBR + custom shader transitions مع تحكم كامل في الذاكرة والأداء.
- **GSAP + ScrollTrigger + Lenis**: توقيتات سينمائية وإدارة timelines منظمة وقابلة للتنظيف التام.

## 7. Performance Budget (Target: 60fps Desktop & Mobile)
- Initial Critical Bundle (HTML + CSS + Core JS before 3D chunk): `< 90KB` gzipped.
- 3D Chunk (`three` + scene): Lazy-loaded asynchronously, paused when offscreen.
- CLS: `0` (أبعاد صور محددة و`aspect-ratio` ثابت).
- Animation Properties: `transform`, `opacity`, `clip-path` فقط (GPU composited).
- Film Grain: Pre-rendered static SVG data URI at `2.8%` opacity (zero per-frame canvas cost).

## 8. Mobile & `prefers-reduced-motion` Plan
- **Mobile (`< 900px`)**: تعطيل الـ Custom Cursor وLenis (تمرير أصلي سلس)، تقليل DPR الـ WebGL إلى `1.0–1.25` وتبسيط الإضاءة مع دعم السحب باللمس، تحويل الشبكة غير المتناظرة إلى إيقاع عمودي نظيف بمساحات لمس ≥ `44px`.
- **`prefers-reduced-motion: reduce`**: تخطي الـ Preloader فوراً، تعطيل Lenis والـ Parallax والـ Scrubbing، إظهار كل العناصر مباشرة بدون إخفاء، وعرض لقطة ثابتة عالية الدقة للمجسّم بدلاً من حلقة WebGL المتحركة.
