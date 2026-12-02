import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type NodeId = 'mobile' | 'api' | 'db' | 'web';

interface NodeMeta {
  id: NodeId;
  title: string;
  telemetry: { ar: string; en: string };
  pos: [number, number, number];
  rot: [number, number, number];
  floatPhase: number;
}

interface BusRouteSpec {
  id: string;
  from: NodeId;
  to: NodeId;
  lanes: number;
  laneSpread: [number, number, number];
  waypoints: Array<[number, number, number]>;
  primary: boolean;
  speed: number;
}

interface RuntimeNode {
  meta: NodeMeta;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  chassisMats: THREE.MeshStandardMaterial[];
  rimMats: THREE.MeshBasicMaterial[];
  auraMat: THREE.MeshBasicMaterial;
  screenMat: THREE.MeshPhysicalMaterial | null;
  floatGlass: THREE.Object3D | null;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  curFocus: number;
  curLiftZ: number;
}

interface RuntimeFiber {
  from: NodeId;
  to: NodeId;
  primary: boolean;
  coreMat: THREE.ShaderMaterial;
  bloomMat: THREE.ShaderMaterial;
  curEnergy: number;
  burst: number;
}

const NODE_METAS: NodeMeta[] = [
  {
    id: 'mobile',
    title: 'MOBILE APP',
    telemetry: {
      ar: 'MOBILE APP ⇄ API ⇄ DB · تطبيقات Flutter بسرعة 120fps',
      en: 'MOBILE APP ⇄ API ⇄ DB · Flutter iOS & Android · 120fps',
    },
    pos: [-1.84, 0.62, 0.36],
    rot: [-0.12, 0.42, -0.04],
    floatPhase: 0.0,
  },
  {
    id: 'api',
    title: 'API CORE',
    telemetry: {
      ar: 'API GATEWAY · موزع النظام المركزي (REST · GraphQL · Auth)',
      en: 'API GATEWAY · Core System Router (REST · GraphQL · Auth)',
    },
    pos: [0.0, 0.16, 0.56],
    rot: [-0.24, -0.22, 0.02],
    floatPhase: 1.6,
  },
  {
    id: 'web',
    title: 'WEB',
    telemetry: {
      ar: 'WEB CLIENT ⇄ API · لوحات تحكم وتطبيقات ويب متزامنة',
      en: 'WEB CLIENT ⇄ API · Edge Web Apps & Realtime Dashboards',
    },
    pos: [1.86, 0.58, 0.22],
    rot: [-0.14, -0.44, 0.03],
    floatPhase: 3.1,
  },
  {
    id: 'db',
    title: 'DATABASE',
    telemetry: {
      ar: 'DATABASE CLUSTER · تخزين ومزامنة Supabase Postgres & Hive',
      en: 'DATABASE CLUSTER · Supabase Postgres RLS & Hive Sync',
    },
    pos: [0.0, -1.34, 0.18],
    rot: [0.34, 0.16, 0.0],
    floatPhase: 4.7,
  },
];

// Wide architectural waveguide bridges with clear visible runs between all 4 hardware modules
const BUS_SPECS: BusRouteSpec[] = [
  {
    id: 'mobile-api',
    from: 'mobile',
    to: 'api',
    lanes: 2,
    laneSpread: [0, 0.09, 0],
    waypoints: [
      [-1.34, 0.52, 0.42],
      [-0.92, 0.36, 0.54],
      [-0.54, 0.22, 0.56],
    ],
    primary: true,
    speed: 0.56,
  },
  {
    id: 'web-api',
    from: 'web',
    to: 'api',
    lanes: 2,
    laneSpread: [0, 0.09, 0],
    waypoints: [
      [1.22, 0.48, 0.34],
      [0.86, 0.34, 0.48],
      [0.54, 0.22, 0.56],
    ],
    primary: true,
    speed: 0.52,
  },
  {
    id: 'api-db',
    from: 'api',
    to: 'db',
    lanes: 3,
    laneSpread: [0.11, 0, 0],
    waypoints: [
      [0.0, -0.32, 0.52],
      [0.0, -0.68, 0.4],
      [0.0, -0.98, 0.26],
    ],
    primary: true,
    speed: 0.62,
  },
  {
    id: 'mobile-db',
    from: 'mobile',
    to: 'db',
    lanes: 1,
    laneSpread: [0, 0, 0],
    waypoints: [
      [-1.78, -0.24, 0.24],
      [-1.46, -1.06, 0.14],
      [-0.72, -1.32, 0.18],
    ],
    primary: false,
    speed: 0.44,
  },
  {
    id: 'web-db',
    from: 'web',
    to: 'db',
    lanes: 1,
    laneSpread: [0, 0, 0],
    waypoints: [
      [1.78, -0.22, 0.16],
      [1.46, -1.04, 0.1],
      [0.72, -1.32, 0.18],
    ],
    primary: false,
    speed: 0.46,
  },
  {
    id: 'mobile-web',
    from: 'mobile',
    to: 'web',
    lanes: 1,
    laneSpread: [0, 0, 0],
    waypoints: [
      [-1.24, 1.24, 0.06],
      [0.0, 1.48, -0.06],
      [1.24, 1.22, 0.02],
    ],
    primary: false,
    speed: 0.38,
  },
];

// Custom GLSL Photonic Optical Waveguide Shader (zero chunky capsules — pure liquid laser streaks!)
const FIBER_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FIBER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uDirection;
  uniform float uPhase;
  uniform float uEnergy;
  uniform float uIsBloom;
  uniform float uLightMode;
  uniform vec3 uBaseColor;
  uniform vec3 uPulseColor;
  uniform vec3 uHotColor;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  float packetWave(float x, float pos, float tailLen) {
    float d = mod(pos - x + 1.0, 1.0);
    float head = smoothstep(0.045, 0.0, d);
    float tail = exp(-d / tailLen) * step(d, tailLen * 4.8);
    return max(head * 1.15, tail * 0.96);
  }

  void main() {
    float coord = uDirection > 0.0 ? vUv.x : (1.0 - vUv.x);
    float speed = uSpeed * (0.78 + uEnergy * 0.95);
    float p1 = fract(uTime * speed + uPhase);
    float p2 = fract(uTime * speed + uPhase + 0.5);

    float w1 = packetWave(coord, p1, 0.17 + uEnergy * 0.08);
    float w2 = packetWave(coord, p2, 0.14 + uEnergy * 0.07);
    float stream = clamp(w1 + w2 * 0.9, 0.0, 1.35);

    float endFade = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
    float radial = pow(max(0.0, abs(dot(vNormal, vViewDir))), 1.4);

    if (uIsBloom > 0.5) {
      // Soft volumetric outer optical laser aura around traveling packets
      float bloomAlpha = stream * radial * (0.28 + uEnergy * 0.62) * endFade;
      vec3 bloomCol = mix(uPulseColor, uHotColor, 0.35);
      gl_FragColor = vec4(bloomCol, clamp(bloomAlpha, 0.0, 0.92));
      return;
    }

    float rim = pow(1.0 - abs(dot(vNormal, vViewDir)), 1.5);
    vec3 baseCol = uBaseColor * (0.72 + rim * 0.65);
    vec3 glowCol = mix(uPulseColor, uHotColor, smoothstep(0.38, 0.96, stream));

    vec3 finalCol = mix(baseCol, glowCol, clamp(stream * (0.68 + uEnergy * 0.65), 0.0, 1.0));
    float baseAlpha = (0.22 + uEnergy * 0.36) * (0.65 + rim * 0.45);
    float pulseAlpha = stream * (0.65 + uEnergy * 0.45);
    float alpha = clamp(max(baseAlpha, pulseAlpha), 0.0, 1.0) * endFade;

    if (uLightMode > 0.5) {
      alpha = clamp(max(0.24 + uEnergy * 0.34, stream * (0.78 + uEnergy * 0.25)), 0.0, 1.0) * endFade;
    }

    gl_FragColor = vec4(finalCol, alpha);
  }
`;

/**
 * High-Craft Industrial 3D System Architecture Sculpture
 * (Linear / Apple Silicon / Vercel Hardware Aesthetic)
 * - Precision beveled titanium & smoked-quartz modules (`RoundedBoxGeometry` + `RoomEnvironment` PBR)
 * - High-DPI Retina OLED/Silicon etched surfaces (`CanvasTexture`) embedded directly in 3D geometry
 * - Structured parallel optical waveguide buses with custom GLSL photonic comet-tail shaders
 * - Raycaster node hover lifts module in Z, illuminates recessed hardware LEDs & connected buses
 */
export class SystemNetwork3D {
  private container: HTMLElement;
  private wrap: HTMLDivElement;
  private glowBack: HTMLDivElement;
  private statusPill: HTMLDivElement;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private pmremGenerator: THREE.PMREMGenerator | null = null;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;

  private rootGroup: THREE.Group | null = null;
  private backplaneMat: THREE.LineBasicMaterial | null = null;

  private nodes = new Map<NodeId, RuntimeNode>();
  private fibers: RuntimeFiber[] = [];
  private hitMeshes: THREE.Mesh[] = [];
  private generatedTextures: THREE.Texture[] = [];

  private raycaster = new THREE.Raycaster();
  private mouseNdc = new THREE.Vector2(-99, -99);
  private isPointerOverCanvas = false;
  private hoveredNodeId: NodeId | null = null;
  private activeFocusMode = 0;

  private rafId: number | null = null;
  private isVisible = true;
  private isDisposed = false;
  private reduced: boolean;
  private lastFrameTime = performance.now();
  private simTime = 0;

  private pointerX = 0;
  private pointerY = 0;
  private curPointerX = 0;
  private curPointerY = 0;

  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = 0;
  private dragRotX = 0;
  private dragRotY = 0;
  private velRotX = 0;
  private velRotY = 0;

  private scrollProgress = 0;
  private curScroll = 0;
  private introProgress = 0;

  private resizeObserver: ResizeObserver;
  private intersectionObserver: IntersectionObserver;

  constructor(container: HTMLElement) {
    this.container = container;
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.wrap = document.createElement('div');
    this.wrap.className = 'v-core3d v-net3d';

    this.glowBack = document.createElement('div');
    this.glowBack.className = 'v-core3d__aura';
    this.glowBack.setAttribute('aria-hidden', 'true');
    this.wrap.appendChild(this.glowBack);

    this.statusPill = document.createElement('div');
    this.statusPill.className = 'v-core3d__hint v-net3d__telemetry mono';
    this.statusPill.setAttribute('aria-hidden', 'true');
    this.updateTelemetryText(null);
    this.wrap.appendChild(this.statusPill);

    this.container.appendChild(this.wrap);

    this.initWebGL();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.isVisible = Boolean(entries[0]?.isIntersecting);
        if (this.isVisible) {
          this.lastFrameTime = performance.now();
          this.startLoop();
        } else {
          this.stopLoop();
        }
      },
      { threshold: 0.02 },
    );
    this.intersectionObserver.observe(this.container);

    window.addEventListener('pointermove', this.onWindowPointerMove, { passive: true });
    window.addEventListener('scroll', this.onScroll, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    this.wrap.addEventListener('pointerdown', this.onPointerDown);
    this.wrap.addEventListener('pointermove', this.onCanvasPointerMove, { passive: true });
    this.wrap.addEventListener('pointerleave', this.onCanvasPointerLeave, { passive: true });
    window.addEventListener('pointermove', this.onDragMove, { passive: true });
    window.addEventListener('pointerup', this.onPointerUp);

    this.resize();
    this.redraw();

    if (this.reduced) {
      this.introProgress = 1;
      this.renderSingleFrame(0);
    } else {
      this.startLoop();
    }
  }

  private isLightTheme(): boolean {
    return document.documentElement.classList.contains('light-theme');
  }

  private updateTelemetryText(nodeId: NodeId | null) {
    const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    if (!nodeId) {
      this.statusPill.textContent =
        lang === 'ar'
          ? 'MOBILE ⇄ API ⇄ DATABASE ⇄ WEB · قف على أي وحدة'
          : 'MOBILE ⇄ API ⇄ DATABASE ⇄ WEB · HOVER MODULE';
      this.statusPill.classList.remove('is-locked');
      return;
    }
    const meta = NODE_METAS.find((m) => m.id === nodeId);
    if (meta) {
      this.statusPill.textContent = meta.telemetry[lang];
      this.statusPill.classList.add('is-locked');
    }
  }

  private makeCanvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    this.generatedTextures.push(tex);
    return tex;
  }

  private createMobileScreenTexture(): THREE.CanvasTexture {
    return this.makeCanvasTexture(512, 896, (ctx, w, h) => {
      // Deep OLED glass black
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#090d16');
      bg.addColorStop(1, '#04060b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle inner glass hairline border
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 18, w - 36, h - 36);

      // Dynamic Island capsule
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.roundRect(w / 2 - 74, 42, 148, 32, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Header label: MOBILE
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 24px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('FLUTTER · 120FPS', 48, 134);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 44px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Mobile App', 48, 192);

      // Glass metric card
      ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
      ctx.beginPath();
      ctx.roundRect(44, 232, w - 88, 210, 24);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Telemetry waveform inside card
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      const pts = [
        [74, 382],
        [135, 344],
        [195, 362],
        [262, 295],
        [330, 318],
        [395, 268],
        [436, 282],
      ];
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();

      // Subtle glow fill under curve
      const waveGrad = ctx.createLinearGradient(0, 265, 0, 415);
      waveGrad.addColorStop(0, 'rgba(56, 189, 248, 0.32)');
      waveGrad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
      ctx.lineTo(436, 415);
      ctx.lineTo(74, 415);
      ctx.closePath();
      ctx.fillStyle = waveGrad;
      ctx.fill();

      // Two lower clean bento rows
      [476, 616].forEach((y, idx) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.roundRect(44, y, w - 88, 112, 20);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = idx === 0 ? '#0070f3' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(88, y + 56, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '600 25px ui-monospace, Menlo, monospace';
        ctx.fillText(idx === 0 ? 'BLoC · Clean Arch' : 'Hive Offline Sync', 120, y + 64);
      });

      // Bottom home indicator bar
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.roundRect(w / 2 - 78, h - 42, 156, 8, 4);
      ctx.fill();
    });
  }

  private createApiDieTexture(): THREE.CanvasTexture {
    return this.makeCanvasTexture(768, 768, (ctx, w, h) => {
      // Brushed dark silicon die surface
      const bg = ctx.createRadialGradient(w * 0.35, h * 0.3, 40, w * 0.5, h * 0.5, w * 0.72);
      bg.addColorStop(0, '#161f30');
      bg.addColorStop(1, '#070a11');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle micro-circuit etched grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 2;
      for (let i = 64; i < w; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }

      // Precision corner registration brackets
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 5;
      const m = 58;
      const L = 46;
      [
        [m, m, 1, 1],
        [w - m, m, -1, 1],
        [m, h - m, 1, -1],
        [w - m, h - m, -1, -1],
      ].forEach(([x, y, sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(x, y + sy * L);
        ctx.lineTo(x, y);
        ctx.lineTo(x + sx * L, y);
        ctx.stroke();
      });

      // Center precision ring
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 235, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp Silicon Die Typography: API
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 132px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('API', w / 2, h / 2 + 22);

      ctx.fillStyle = '#7dd3fc';
      ctx.font = '600 30px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('EDGE · REST · RLS', w / 2, h / 2 + 96);

      ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
      ctx.font = '500 24px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('CORE ROUTER', w / 2, h / 2 - 118);
    });
  }

  private createWebScreenTexture(): THREE.CanvasTexture {
    return this.makeCanvasTexture(896, 576, (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0b101b');
      bg.addColorStop(1, '#05070d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Browser top chrome bar
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, 76);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 76);
      ctx.lineTo(w, 76);
      ctx.stroke();

      // Monochrome window dots
      [44, 72, 100].forEach((x, i) => {
        ctx.fillStyle = i === 0 ? '#64748b' : '#334155';
        ctx.beginPath();
        ctx.arc(x, 38, 8, 0, Math.PI * 2);
        ctx.fill();
      });

      // URL pill
      ctx.fillStyle = '#060911';
      ctx.beginPath();
      ctx.roundRect(w / 2 - 190, 18, 380, 40, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.textAlign = 'center';
      ctx.font = '600 21px ui-monospace, Menlo, monospace';
      ctx.fillText('https://app.edge/realtime', w / 2, 45);

      // Main Web Title + Bento Dashboard Grid
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 54px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Web Platform', 52, 164);

      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 24px ui-monospace, Menlo, monospace';
      ctx.fillText('EDGE SSR · REALTIME SYNC', 54, 206);

      // Left bento chart panel
      ctx.fillStyle = 'rgba(30, 41, 59, 0.5)';
      ctx.beginPath();
      ctx.roundRect(52, 244, 490, 276, 20);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.stroke();

      // Bar metrics inside left panel
      const heights = [90, 135, 112, 175, 152, 205, 190];
      heights.forEach((bh, i) => {
        const bx = 92 + i * 62;
        const by = 486 - bh;
        ctx.fillStyle = i >= 5 ? '#38bdf8' : 'rgba(148, 163, 184, 0.35)';
        ctx.beginPath();
        ctx.roundRect(bx, by, 38, bh, 8);
        ctx.fill();
      });

      // Right status panel
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(570, 244, 274, 276, 20);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 22px ui-monospace, Menlo, monospace';
      ctx.fillText('LATENCY', 602, 304);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 58px ui-monospace, Menlo, monospace';
      ctx.fillText('14ms', 602, 378);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 21px ui-monospace, Menlo, monospace';
      ctx.fillText('● LIVE STREAM', 602, 444);
    });
  }

  private createDbCapTexture(): THREE.CanvasTexture {
    return this.makeCanvasTexture(768, 512, (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#111827');
      bg.addColorStop(1, '#060911');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, w - 48, h - 48);

      // Machined server vents on right
      ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.roundRect(w - 170, 74 + i * 62, 108, 22, 6);
        ctx.fill();
      }

      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 28px ui-monospace, Menlo, monospace';
      ctx.fillText('SUPABASE · HIVE', 64, 150);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 76px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Database', 64, 252);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 28px ui-monospace, Menlo, monospace';
      ctx.fillText('RLS · REPLICA · CACHE', 64, 326);
    });
  }

  private buildMobileHardware(): Omit<RuntimeNode, 'meta' | 'basePos' | 'baseRot' | 'curFocus' | 'curLiftZ'> {
    const group = new THREE.Group();
    const chassisMats: THREE.MeshStandardMaterial[] = [];
    const rimMats: THREE.MeshBasicMaterial[] = [];

    // Beveled Space-Black Titanium iPhone Chassis
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x161a23,
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 0.6,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.9,
    });
    chassisMats.push(bodyMat);

    const body = new THREE.Mesh(new RoundedBoxGeometry(0.86, 1.44, 0.12, 5, 0.11), bodyMat);
    group.add(body);

    // Brushed metallic titanium bezel rim highlight
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.95,
      roughness: 0.18,
      envMapIntensity: 2.1,
    });
    chassisMats.push(bezelMat);
    const bezel = new THREE.Mesh(new RoundedBoxGeometry(0.885, 1.465, 0.08, 5, 0.115), bezelMat);
    bezel.position.z = -0.005;
    group.add(bezel);

    // Luminous hover halo rim behind chassis
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x0070f3,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraShell = new THREE.Mesh(new RoundedBoxGeometry(0.95, 1.53, 0.06, 4, 0.13), auraMat);
    auraShell.position.z = -0.03;
    group.add(auraShell);

    // Side tactile buttons & optical transceiver port on right edge
    const btnGeo = new RoundedBoxGeometry(0.025, 0.16, 0.035, 2, 0.008);
    const btn1 = new THREE.Mesh(btnGeo, bezelMat);
    btn1.position.set(-0.445, 0.28, 0);
    const btn2 = new THREE.Mesh(btnGeo, bezelMat);
    btn2.position.set(-0.445, 0.06, 0);
    group.add(btn1, btn2);

    // High-DPI OLED Display Surface
    const screenTex = this.createMobileScreenTexture();
    const screenMat = new THREE.MeshPhysicalMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.78,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.6,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.33), screenMat);
    screen.position.z = 0.062;
    group.add(screen);

    // Extruded floating 3D holographic glass widget card hovering above phone screen (real multi-plane 3D parallax!)
    const floatGlass = new THREE.Group();
    const glassLayerMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
      roughness: 0.05,
      metalness: 0.1,
      clearcoat: 1.0,
      envMapIntensity: 2.2,
    });
    const card3d = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.34, 0.022, 3, 0.04), glassLayerMat);
    const cardRimMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.65 });
    rimMats.push(cardRimMat);
    const cardEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.64, 0.34, 0.024)), cardRimMat);
    floatGlass.add(card3d, cardEdge);
    floatGlass.position.set(0, 0.12, 0.125);
    group.add(floatGlass);

    // Subtle recessed glowing edge LED strip + side optical port
    const rimMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 });
    rimMats.push(rimMat);
    const ledBar = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.02), rimMat);
    ledBar.position.set(0, -0.735, 0.02);
    ledBar.rotation.x = Math.PI / 2;
    const portSocket = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.22, 0.05, 2, 0.012), rimMat);
    portSocket.position.set(0.44, -0.04, 0);
    group.add(ledBar, portSocket);

    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 1.72, 0.55),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitMesh.userData.nodeId = 'mobile';
    group.add(hitMesh);
    this.hitMeshes.push(hitMesh);

    return { group, hitMesh, chassisMats, rimMats, auraMat, screenMat, floatGlass };
  }

  private buildApiSiliconHardware(): Omit<RuntimeNode, 'meta' | 'basePos' | 'baseRot' | 'curFocus' | 'curLiftZ'> {
    const group = new THREE.Group();
    const chassisMats: THREE.MeshStandardMaterial[] = [];
    const rimMats: THREE.MeshBasicMaterial[] = [];

    // 1. Anodized dark-titanium BGA substrate carrier
    const subMat = new THREE.MeshPhysicalMaterial({
      color: 0x121722,
      metalness: 0.88,
      roughness: 0.25,
      clearcoat: 0.5,
      envMapIntensity: 1.85,
    });
    chassisMats.push(subMat);
    const substrate = new THREE.Mesh(new RoundedBoxGeometry(1.06, 1.06, 0.13, 5, 0.08), subMat);
    group.add(substrate);

    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraShell = new THREE.Mesh(new RoundedBoxGeometry(1.18, 1.18, 0.07, 4, 0.1), auraMat);
    auraShell.position.z = -0.04;
    group.add(auraShell);

    // 2. Machined silver heat-spreader frame
    const spreaderMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: 2.2,
    });
    chassisMats.push(spreaderMat);
    const spreader = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.92, 0.15, 5, 0.07), spreaderMat);
    spreader.position.z = 0.016;
    group.add(spreader);

    // 3. Instanced metallic micro-pins along all 4 sides of the processor package
    const pinGeo = new THREE.BoxGeometry(0.032, 0.016, 0.022);
    const pinCount = 32;
    const pins = new THREE.InstancedMesh(pinGeo, spreaderMat, pinCount);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i < 8; i++) {
        const offset = -0.34 + (i / 7) * 0.68;
        if (side === 0) {
          dummy.position.set(offset, 0.54, 0);
          dummy.rotation.set(0, 0, Math.PI / 2);
        } else if (side === 1) {
          dummy.position.set(offset, -0.54, 0);
          dummy.rotation.set(0, 0, Math.PI / 2);
        } else if (side === 2) {
          dummy.position.set(0.54, offset, 0);
          dummy.rotation.set(0, 0, 0);
        } else {
          dummy.position.set(-0.54, offset, 0);
          dummy.rotation.set(0, 0, 0);
        }
        dummy.updateMatrix();
        pins.setMatrixAt(idx++, dummy.matrix);
      }
    }
    pins.instanceMatrix.needsUpdate = true;
    group.add(pins);

    // 4. Recessed luminous photonic ring channel around silicon die
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });
    rimMats.push(rimMat);
    const glowFrame = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.78, 0.17, 4, 0.055), rimMat);
    glowFrame.position.z = 0.028;
    group.add(glowFrame);

    // 5. Raised mirror-polished Silicon Core Die with etched `API` typography
    const dieBody = new THREE.Mesh(new RoundedBoxGeometry(0.74, 0.74, 0.19, 5, 0.05), subMat);
    dieBody.position.z = 0.042;
    group.add(dieBody);

    const dieTex = this.createApiDieTexture();
    const screenMat = new THREE.MeshPhysicalMaterial({
      map: dieTex,
      emissiveMap: dieTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.86,
      roughness: 0.05,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.0,
    });
    const dieCap = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), screenMat);
    dieCap.position.z = 0.139;
    group.add(dieCap);

    // Floating precision optical quartz lens ring hovering above silicon die
    const floatGlass = new THREE.Group();
    const lensRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.012, 12, 64),
      rimMat,
    );
    floatGlass.add(lensRing);
    floatGlass.position.set(0, 0, 0.185);
    group.add(floatGlass);

    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 1.36, 0.55),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitMesh.userData.nodeId = 'api';
    group.add(hitMesh);
    this.hitMeshes.push(hitMesh);

    return { group, hitMesh, chassisMats, rimMats, auraMat, screenMat, floatGlass };
  }

  private buildWebHardware(): Omit<RuntimeNode, 'meta' | 'basePos' | 'baseRot' | 'curFocus' | 'curLiftZ'> {
    const group = new THREE.Group();
    const chassisMats: THREE.MeshStandardMaterial[] = [];
    const rimMats: THREE.MeshBasicMaterial[] = [];

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x151a24,
      metalness: 0.88,
      roughness: 0.2,
      clearcoat: 0.7,
      envMapIntensity: 1.9,
    });
    chassisMats.push(bodyMat);

    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.94,
      roughness: 0.18,
      envMapIntensity: 2.1,
    });
    chassisMats.push(bezelMat);

    const chassis = new THREE.Mesh(new RoundedBoxGeometry(1.38, 0.92, 0.11, 5, 0.075), bodyMat);
    const trim = new THREE.Mesh(new RoundedBoxGeometry(1.405, 0.945, 0.07, 5, 0.08), bezelMat);
    trim.position.z = -0.005;
    group.add(chassis, trim);

    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraShell = new THREE.Mesh(new RoundedBoxGeometry(1.48, 1.02, 0.05, 4, 0.09), auraMat);
    auraShell.position.z = -0.035;
    group.add(auraShell);

    const webTex = this.createWebScreenTexture();
    const screenMat = new THREE.MeshPhysicalMaterial({
      map: webTex,
      emissiveMap: webTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.78,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.7,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.82), screenMat);
    screen.position.z = 0.057;
    group.add(screen);

    const rimMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 });
    rimMats.push(rimMat);

    // Floating 3D glass telemetry panel hovered over web viewport
    const floatGlass = new THREE.Group();
    const glassPanel = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.42, 0.02, 3, 0.035),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.18,
        roughness: 0.05,
        clearcoat: 1.0,
        envMapIntensity: 2.2,
      }),
    );
    const panelEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.42, 0.42, 0.022)), rimMat);
    floatGlass.add(glassPanel, panelEdge);
    floatGlass.position.set(0.36, -0.1, 0.115);
    group.add(floatGlass);

    const statusStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.018), rimMat);
    statusStrip.position.set(0, 0.474, 0.02);
    statusStrip.rotation.x = -Math.PI / 2;
    const portSocket = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.22, 0.05, 2, 0.012), rimMat);
    portSocket.position.set(-0.7, -0.04, 0);
    group.add(statusStrip, portSocket);

    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 1.18, 0.55),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitMesh.userData.nodeId = 'web';
    group.add(hitMesh);
    this.hitMeshes.push(hitMesh);

    return { group, hitMesh, chassisMats, rimMats, auraMat, screenMat, floatGlass };
  }

  private buildDatabaseHardware(): Omit<RuntimeNode, 'meta' | 'basePos' | 'baseRot' | 'curFocus' | 'curLiftZ'> {
    const group = new THREE.Group();
    const chassisMats: THREE.MeshStandardMaterial[] = [];
    const rimMats: THREE.MeshBasicMaterial[] = [];

    const bladeMat = new THREE.MeshPhysicalMaterial({
      color: 0x131823,
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 0.65,
      envMapIntensity: 1.95,
    });
    chassisMats.push(bladeMat);

    const railMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.95,
      roughness: 0.18,
      envMapIntensity: 2.1,
    });
    chassisMats.push(railMat);

    const ledMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.82,
    });
    rimMats.push(ledMat);

    // 3 Stacked Precision NVMe / Cloud Database Rack Blades
    const bladeGeo = new RoundedBoxGeometry(1.24, 0.19, 0.78, 4, 0.045);
    const yOffsets = [-0.24, 0, 0.24];

    yOffsets.forEach((y, i) => {
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.y = y;
      group.add(blade);

      // Front recessed brushed trim bar + glowing telemetry LED strip
      const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.055, 0.02), railMat);
      frontTrim.position.set(0, y, 0.388);
      group.add(frontTrim);

      const ledBar = new THREE.Mesh(new THREE.PlaneGeometry(0.32 - i * 0.04, 0.022), ledMat);
      ledBar.position.set(-0.34 + i * 0.02, y, 0.401);
      group.add(ledBar);

      // Activity status dot on right side of blade
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), ledMat);
      dot.position.set(0.48, y, 0.401);
      group.add(dot);
    });

    // Vertical machined spine pillars uniting the 3 blades
    const pillarGeo = new THREE.BoxGeometry(0.05, 0.68, 0.05);
    [-0.54, 0.54].forEach((x) => {
      const p = new THREE.Mesh(pillarGeo, railMat);
      p.position.set(x, 0, -0.28);
      group.add(p);
    });

    // Etched OLED Top Plate on Upper Blade (`Database · SUPABASE · HIVE`)
    const dbTex = this.createDbCapTexture();
    const screenMat = new THREE.MeshPhysicalMaterial({
      map: dbTex,
      emissiveMap: dbTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.8,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.8,
    });
    const topPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.68), screenMat);
    topPlate.position.set(0, 0.337, 0);
    topPlate.rotation.x = -Math.PI / 2;
    group.add(topPlate);

    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraShell = new THREE.Mesh(new RoundedBoxGeometry(1.34, 0.78, 0.86, 4, 0.08), auraMat);
    group.add(auraShell);

    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.94, 1.02),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitMesh.userData.nodeId = 'db';
    group.add(hitMesh);
    this.hitMeshes.push(hitMesh);

    return { group, hitMesh, chassisMats, rimMats, auraMat, screenMat, floatGlass: null };
  }

  private buildArchitecturalBackplane(): THREE.Group {
    const planeGroup = new THREE.Group();
    planeGroup.position.set(0, -0.1, -0.36);

    const pts: THREE.Vector3[] = [];
    const cols = 7;
    const rows = 5;
    const step = 0.62;
    const cHalf = ((cols - 1) * step) / 2;
    const rHalf = ((rows - 1) * step) / 2;

    // Subtle precision CAD crosshairs (+) at grid intersections
    const arm = 0.045;
    for (let cx = 0; cx < cols; cx++) {
      for (let cy = 0; cy < rows; cy++) {
        const x = cx * step - cHalf;
        const y = cy * step - rHalf;
        pts.push(new THREE.Vector3(x - arm, y, 0), new THREE.Vector3(x + arm, y, 0));
        pts.push(new THREE.Vector3(x, y - arm, 0), new THREE.Vector3(x, y + arm, 0));
      }
    }

    // Outer subtle architectural bounding frame corners
    const fw = cHalf + 0.25;
    const fh = rHalf + 0.25;
    const corner = 0.22;
    [
      [-fw, fh, 1, -1],
      [fw, fh, -1, -1],
      [-fw, -fh, 1, 1],
      [fw, -fh, -1, 1],
    ].forEach(([x, y, sx, sy]) => {
      pts.push(new THREE.Vector3(x, y, 0), new THREE.Vector3(x + sx * corner, y, 0));
      pts.push(new THREE.Vector3(x, y, 0), new THREE.Vector3(x, y + sy * corner, 0));
    });

    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    this.backplaneMat = new THREE.LineBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.26,
    });
    planeGroup.add(new THREE.LineSegments(geo, this.backplaneMat));
    return planeGroup;
  }

  private initWebGL() {
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      this.renderFallback();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'v-core3d__canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    this.wrap.insertBefore(renderer.domElement, this.statusPill);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    this.scene = scene;

    // Official Three.js Studio RoomEnvironment for authentic PBR metal & glass specular reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.pmremGenerator = pmrem;
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    scene.environment = this.envRenderTarget.texture;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0.05, 7.35);
    this.camera = camera;

    // Crisp directional studio key + cool sapphire edge rim lights
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(-4, 6, 7);
    scene.add(keyLight);

    const rimBlue = new THREE.PointLight(0x38bdf8, 16, 16, 1.5);
    rimBlue.position.set(3.8, 2.5, 3.2);
    scene.add(rimBlue);

    const rimBottom = new THREE.PointLight(0x0070f3, 14, 15, 1.5);
    rimBottom.position.set(-3.2, -2.6, 2.8);
    scene.add(rimBottom);

    const root = new THREE.Group();
    this.rootGroup = root;
    scene.add(root);

    // Subtle CAD backplane crosshairs behind hardware
    root.add(this.buildArchitecturalBackplane());

    // 1. Instantiate the 4 Industrial Hardware Modules
    NODE_METAS.forEach((meta) => {
      const built =
        meta.id === 'mobile'
          ? this.buildMobileHardware()
          : meta.id === 'api'
            ? this.buildApiSiliconHardware()
            : meta.id === 'web'
              ? this.buildWebHardware()
              : this.buildDatabaseHardware();

      const basePos = new THREE.Vector3(...meta.pos);
      const baseRot = new THREE.Euler(...meta.rot);
      built.group.position.copy(basePos);
      built.group.rotation.copy(baseRot);
      root.add(built.group);

      this.nodes.set(meta.id, {
        meta,
        ...built,
        basePos,
        baseRot,
        curFocus: 0.45,
        curLiftZ: 0,
      });
    });

    // 2. Instantiate Multi-Lane Optical Waveguide Buses with Custom GLSL Laser Shaders
    BUS_SPECS.forEach((bus, busIdx) => {
      const fromNode = this.nodes.get(bus.from)!;
      const toNode = this.nodes.get(bus.to)!;

      for (let lane = 0; lane < bus.lanes; lane++) {
        const laneOffset = bus.lanes > 1 ? lane - (bus.lanes - 1) / 2 : 0;
        const ox = bus.laneSpread[0] * laneOffset;
        const oy = bus.laneSpread[1] * laneOffset;
        const oz = bus.laneSpread[2] * laneOffset;

        const pts: THREE.Vector3[] = [
          fromNode.basePos.clone().add(new THREE.Vector3(ox, oy, oz - 0.03)),
          ...bus.waypoints.map(([wx, wy, wz]) => new THREE.Vector3(wx + ox, wy + oy, wz + oz)),
          toNode.basePos.clone().add(new THREE.Vector3(ox, oy, oz - 0.03)),
        ];

        const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
        const coreRadius = bus.primary ? 0.022 : 0.015;
        const bloomRadius = bus.primary ? 0.056 : 0.038;
        const coreGeo = new THREE.TubeGeometry(curve, 76, coreRadius, 10, false);
        const bloomGeo = new THREE.TubeGeometry(curve, 64, bloomRadius, 8, false);

        const dir = lane % 2 === 0 ? 1.0 : -1.0;
        const phase = (busIdx * 0.23 + lane * 0.37) % 1.0;
        const baseEnergy = bus.primary ? 0.62 : 0.32;

        const coreMat = new THREE.ShaderMaterial({
          vertexShader: FIBER_VERTEX_SHADER,
          fragmentShader: FIBER_FRAGMENT_SHADER,
          transparent: true,
          depthWrite: false,
          uniforms: {
            uTime: { value: 0 },
            uSpeed: { value: bus.speed * (0.92 + lane * 0.12) },
            uDirection: { value: dir },
            uPhase: { value: phase },
            uEnergy: { value: baseEnergy },
            uIsBloom: { value: 0 },
            uLightMode: { value: 0 },
            uBaseColor: { value: new THREE.Color(0x334155) },
            uPulseColor: { value: new THREE.Color(0x38bdf8) },
            uHotColor: { value: new THREE.Color(0xffffff) },
          },
        });

        const bloomMat = new THREE.ShaderMaterial({
          vertexShader: FIBER_VERTEX_SHADER,
          fragmentShader: FIBER_FRAGMENT_SHADER,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uTime: { value: 0 },
            uSpeed: { value: bus.speed * (0.92 + lane * 0.12) },
            uDirection: { value: dir },
            uPhase: { value: phase },
            uEnergy: { value: baseEnergy },
            uIsBloom: { value: 1 },
            uLightMode: { value: 0 },
            uBaseColor: { value: new THREE.Color(0x334155) },
            uPulseColor: { value: new THREE.Color(0x0070f3) },
            uHotColor: { value: new THREE.Color(0x38bdf8) },
          },
        });

        root.add(new THREE.Mesh(coreGeo, coreMat));
        root.add(new THREE.Mesh(bloomGeo, bloomMat));

        this.fibers.push({
          from: bus.from,
          to: bus.to,
          primary: bus.primary,
          coreMat,
          bloomMat,
          curEnergy: baseEnergy,
          burst: 0,
        });
      }
    });
  }

  private renderFallback() {
    const fallback = document.createElement('div');
    fallback.className = 'v-core3d__fallback';
    this.wrap.insertBefore(fallback, this.statusPill);
  }

  private triggerBurst(nodeId: NodeId) {
    this.fibers.forEach((f) => {
      if (f.from === nodeId || f.to === nodeId) {
        f.burst = 1.0;
      }
    });
  }

  public setFocusMode(index: number) {
    this.activeFocusMode = Math.max(0, Math.min(2, index));
    const map: NodeId[] = ['mobile', 'api', 'db'];
    this.triggerBurst(map[this.activeFocusMode] || 'api');
    if (!this.hoveredNodeId) {
      this.updateTelemetryText(null);
    }
  }

  public redraw() {
    const light = this.isLightTheme();
    this.updateTelemetryText(this.hoveredNodeId);

    this.nodes.forEach((node) => {
      // Dark obsidian titanium in dark mode, sleek dark slate-graphite hardware in light mode (high contrast!)
      if (node.chassisMats[0]) {
        node.chassisMats[0].color.setHex(light ? 0x1e293b : 0x131823);
      }
      if (node.chassisMats[1]) {
        node.chassisMats[1].color.setHex(light ? 0x94a3b8 : 0x64748b);
      }
    });

    this.fibers.forEach((f) => {
      f.coreMat.uniforms.uLightMode.value = light ? 1.0 : 0.0;
      f.coreMat.uniforms.uBaseColor.value.setHex(light ? 0x94a3b8 : 0x334155);
      f.coreMat.uniforms.uPulseColor.value.setHex(light ? 0x0070f3 : 0x38bdf8);
      f.coreMat.uniforms.uHotColor.value.setHex(light ? 0x0284c7 : 0xffffff);

      f.bloomMat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      f.bloomMat.uniforms.uPulseColor.value.setHex(0x0070f3);
      f.bloomMat.needsUpdate = true;
    });

    if (this.backplaneMat) {
      this.backplaneMat.color.setHex(light ? 0x94a3b8 : 0x475569);
      this.backplaneMat.opacity = light ? 0.35 : 0.26;
    }

    if (this.reduced) {
      this.renderSingleFrame(0);
    }
  }

  private resize() {
    if (!this.renderer || !this.camera) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(260, Math.round(rect.height));

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;

    // Ensure full 4-module hardware constellation never clips on narrow viewports
    const aspect = w / h;
    const pullBack = aspect < 0.85 ? 1.28 : aspect < 1.02 ? 1.14 : 1.04;
    this.camera.position.z = 7.75 * pullBack;
    this.camera.updateProjectionMatrix();

    if (this.reduced) {
      this.renderSingleFrame(0);
    }
  }

  private onWindowPointerMove = (e: PointerEvent) => {
    this.pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    this.pointerY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
  };

  private onCanvasPointerMove = (e: PointerEvent) => {
    const rect = this.wrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.isPointerOverCanvas = true;
  };

  private onCanvasPointerLeave = () => {
    this.isPointerOverCanvas = false;
    if (this.hoveredNodeId !== null) {
      this.hoveredNodeId = null;
      this.updateTelemetryText(null);
    }
    this.mouseNdc.set(-99, -99);
    this.wrap.classList.remove('is-node-hover');
  };

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.isDragging = true;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved = 0;
    this.wrap.classList.add('is-grabbing');
  };

  private onDragMove = (e: PointerEvent) => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved += Math.abs(dx) + Math.abs(dy);

    this.velRotY = dx * 0.0075;
    this.velRotX = dy * 0.0065;
    this.dragRotY = Math.max(-0.85, Math.min(0.85, this.dragRotY + this.velRotY));
    this.dragRotX = Math.max(-0.65, Math.min(0.65, this.dragRotX + this.velRotX));
  };

  private onPointerUp = () => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.wrap.classList.remove('is-grabbing');
    if (this.dragMoved < 10) {
      this.triggerBurst(this.hoveredNodeId || 'api');
    }
  };

  private onScroll = () => {
    this.scrollProgress = Math.min(1, Math.max(0, window.scrollY / 680));
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.stopLoop();
    } else if (this.isVisible && !this.reduced) {
      this.lastFrameTime = performance.now();
      this.startLoop();
    }
  };

  private startLoop() {
    if (this.isDisposed || this.reduced || this.rafId !== null || !this.renderer) return;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (now: number) => {
    if (this.isDisposed || !this.isVisible) {
      this.rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    this.renderSingleFrame(dt);
    this.rafId = requestAnimationFrame(this.tick);
  };

  private renderSingleFrame(dt: number) {
    if (!this.renderer || !this.scene || !this.camera || !this.rootGroup) return;

    this.simTime += dt;
    this.introProgress = Math.min(1, this.introProgress + dt * 1.4);

    this.curPointerX += (this.pointerX - this.curPointerX) * Math.min(1, dt * 6.5);
    this.curPointerY += (this.pointerY - this.curPointerY) * Math.min(1, dt * 6.5);
    this.curScroll += (this.scrollProgress - this.curScroll) * Math.min(1, dt * 7.0);

    if (!this.isDragging) {
      this.dragRotY = Math.max(-0.85, Math.min(0.85, this.dragRotY + this.velRotY));
      this.dragRotX = Math.max(-0.65, Math.min(0.65, this.dragRotX + this.velRotX));
      this.velRotX *= Math.pow(0.05, dt);
      this.velRotY *= Math.pow(0.05, dt);
      // Smooth elastic return toward architectural front-isometric viewing angle
      this.dragRotX *= Math.pow(0.45, dt);
      this.dragRotY *= Math.pow(0.45, dt);
    }

    const t = this.simTime;
    const introEase = 1 - Math.pow(1 - this.introProgress, 3);
    const scale = (0.88 + 0.12 * introEase) * (1 - this.curScroll * 0.12);

    // Continuous smooth orbital sway + responsive 3D mouse perspective
    this.rootGroup.scale.setScalar(scale);
    this.rootGroup.position.y = Math.sin(t * 1.1) * 0.06 - this.curScroll * 0.38;
    this.rootGroup.rotation.y =
      Math.sin(t * 0.55) * 0.18 + this.curPointerX * 0.44 + this.dragRotY + this.curScroll * 0.35;
    this.rootGroup.rotation.x =
      0.06 + Math.cos(t * 0.46) * 0.08 + this.curPointerY * 0.28 + this.dragRotX + (1 - introEase) * 0.3;

    this.camera.position.x = this.curPointerX * 0.32;
    this.camera.position.y = 0.05 - this.curPointerY * 0.22;
    this.camera.lookAt(0, -0.06, 0);

    // Raycast hover detection on the 4 hardware modules
    if (this.isPointerOverCanvas && !this.isDragging) {
      this.raycaster.setFromCamera(this.mouseNdc, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitMeshes, false);
      const hitId = (hits[0]?.object?.userData?.nodeId as NodeId | undefined) || null;
      if (hitId !== this.hoveredNodeId) {
        this.hoveredNodeId = hitId;
        this.updateTelemetryText(hitId);
        if (hitId) this.triggerBurst(hitId);
      }
      this.wrap.classList.toggle('is-node-hover', Boolean(hitId));
    }

    const hovered = this.hoveredNodeId;
    const smooth = Math.min(1, dt * 8.5);

    const linkedSet = new Set<NodeId>();
    if (hovered) {
      linkedSet.add(hovered);
      BUS_SPECS.forEach((b) => {
        if (b.from === hovered) linkedSet.add(b.to);
        if (b.to === hovered) linkedSet.add(b.from);
      });
    }

    // Update 4 Hardware Modules (subtle float, Z-elevation on hover, OLED & rim intensity)
    this.nodes.forEach((node) => {
      const id = node.meta.id;
      const isHovered = hovered === id;
      const isLinked = hovered !== null && linkedSet.has(id);
      const isCapTarget =
        hovered === null &&
        ((this.activeFocusMode === 0 && (id === 'mobile' || id === 'api')) ||
          (this.activeFocusMode === 1 && (id === 'api' || id === 'db')) ||
          (this.activeFocusMode === 2 && (id === 'mobile' || id === 'db' || id === 'web')));

      const targetFocus = isHovered ? 1.0 : isLinked ? 0.68 : hovered !== null ? 0.14 : isCapTarget ? 0.74 : 0.5;
      const targetLift = isHovered ? 0.3 : isLinked ? 0.07 : 0;

      node.curFocus += (targetFocus - node.curFocus) * smooth;
      node.curLiftZ += (targetLift - node.curLiftZ) * smooth;

      const floatY = Math.sin(t * 1.35 + node.meta.floatPhase) * 0.05;
      node.group.position.set(node.basePos.x, node.basePos.y + floatY, node.basePos.z + node.curLiftZ);

      // Livelier 3D multi-axis micro-tilt so specular studio reflections glide across beveled titanium & glass
      node.group.rotation.set(
        node.baseRot.x + Math.sin(t * 0.95 + node.meta.floatPhase) * 0.055,
        node.baseRot.y + Math.cos(t * 0.82 + node.meta.floatPhase) * 0.075,
        node.baseRot.z,
      );

      const s = 1 + (isHovered ? 0.065 : 0);
      node.group.scale.setScalar(node.group.scale.x + (s - node.group.scale.x) * smooth);

      if (node.screenMat) {
        node.screenMat.emissiveIntensity = 0.24 + node.curFocus * 0.82;
      }

      if (node.floatGlass) {
        if (id === 'api') {
          node.floatGlass.rotation.z = t * 1.1;
          node.floatGlass.position.z = 0.18 + Math.sin(t * 2.0) * 0.02 + (isHovered ? 0.05 : 0);
        } else {
          node.floatGlass.position.z = 0.12 + Math.sin(t * 1.8 + node.meta.floatPhase) * 0.018 + (isHovered ? 0.055 : 0);
        }
      }

      node.auraMat.opacity = isHovered ? 0.52 : isLinked ? 0.18 : 0.04;

      const pulse = 0.5 + 0.5 * Math.sin(t * 3.0 + node.meta.floatPhase);
      node.rimMats.forEach((rm) => {
        rm.opacity = 0.16 + node.curFocus * 0.78 + pulse * 0.1;
      });
    });

    // Update Optical Waveguide Shaders (continuous photonic pulses + route illumination on hover)
    this.fibers.forEach((f) => {
      const isRouteActive = hovered !== null && (f.from === hovered || f.to === hovered);
      const isModeActive =
        hovered === null &&
        ((this.activeFocusMode === 0 && (f.from === 'mobile' || f.to === 'mobile')) ||
          (this.activeFocusMode === 1 && f.primary) ||
          (this.activeFocusMode === 2 && (f.to === 'db' || f.from === 'web')));

      const targetE = isRouteActive
        ? 1.15
        : hovered !== null
          ? 0.03
          : isModeActive
            ? 0.82
            : f.primary
              ? 0.58
              : 0.28;

      f.curEnergy += (targetE - f.curEnergy) * smooth;
      f.burst = Math.max(0, f.burst - dt * 1.5);

      const totalE = Math.min(1.4, f.curEnergy + f.burst * 0.5);
      f.coreMat.uniforms.uTime.value = t;
      f.coreMat.uniforms.uEnergy.value = totalE;
      f.bloomMat.uniforms.uTime.value = t;
      f.bloomMat.uniforms.uEnergy.value = totalE;
    });

    const gx = (this.curPointerX * 16 + Math.sin(t * 0.85) * 6).toFixed(1);
    const gy = (this.curPointerY * 12 + Math.cos(t * 0.75) * 6).toFixed(1);
    this.glowBack.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;

    this.renderer.render(this.scene, this.camera);
  }

  public dispose() {
    if (this.isDisposed) return;
    this.isDisposed = true;
    this.stopLoop();
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    window.removeEventListener('pointermove', this.onWindowPointerMove);
    window.removeEventListener('pointermove', this.onDragMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('scroll', this.onScroll);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.wrap.removeEventListener('pointerdown', this.onPointerDown);
    this.wrap.removeEventListener('pointermove', this.onCanvasPointerMove);
    this.wrap.removeEventListener('pointerleave', this.onCanvasPointerLeave);

    this.scene?.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });

    this.generatedTextures.forEach((tex) => tex.dispose());
    this.envRenderTarget?.dispose();
    this.pmremGenerator?.dispose();
    this.renderer?.dispose();
    this.wrap.remove();
  }
}
