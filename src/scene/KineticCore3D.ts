import * as THREE from 'three';

export type SceneTheme = 'dark' | 'light';

interface ModeConfig {
  noiseAmp: number;
  noiseFreq: number;
  noiseSpeed: number;
  orbitSpeed: number;
  wireOpacity: number;
  ring1Tilt: [number, number];
  ring2Tilt: [number, number];
  ring3Tilt: [number, number];
  accentHex: number;
  secondaryHex: number;
}

const MODE_PRESETS: ModeConfig[] = [
  // 0: iOS & Android — Vibrant liquid-titanium orb, brisk precision gyroscope
  {
    noiseAmp: 0.118,
    noiseFreq: 0.84,
    noiseSpeed: 1.05,
    orbitSpeed: 1.85,
    wireOpacity: 0.28,
    ring1Tilt: [0.54, 0.26],
    ring2Tilt: [-0.76, 0.44],
    ring3Tilt: [1.12, -0.36],
    accentHex: 0x0070f3,
    secondaryHex: 0x38bdf8,
  },
  // 1: Clean Architecture — Crisp flowing symmetry + lively tiered orbital rings
  {
    noiseAmp: 0.082,
    noiseFreq: 0.96,
    noiseSpeed: 0.88,
    orbitSpeed: 1.48,
    wireOpacity: 0.48,
    ring1Tilt: [1.18, 0.08],
    ring2Tilt: [1.26, -0.1],
    ring3Tilt: [1.1, 0.14],
    accentHex: 0x38bdf8,
    secondaryHex: 0xe2e8f0,
  },
  // 2: 120fps & Offline-First — High-energy liquid-mercury flow + sapphire/violet edge
  {
    noiseAmp: 0.148,
    noiseFreq: 0.9,
    noiseSpeed: 1.42,
    orbitSpeed: 2.45,
    wireOpacity: 0.34,
    ring1Tilt: [0.26, -0.68],
    ring2Tilt: [-0.94, -0.32],
    ring3Tilt: [0.64, 0.82],
    accentHex: 0x2563eb,
    secondaryHex: 0xa855f7,
  },
];

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uNoiseAmp;
  uniform float uNoiseFreq;
  uniform float uPulse;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewPos;
  varying float vDisplacement;
  varying float vWave;

  // Ashima 3D Simplex Noise
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float computeDisp(vec3 p) {
    float n1 = snoise(p * uNoiseFreq + vec3(uTime * 0.56, uTime * 0.38, -uTime * 0.46));
    float harmonic = sin(p.x * 2.5 + uTime * 1.15) * cos(p.y * 2.3 - uTime * 0.9) * 0.32;
    float autoWave = sin(p.y * 3.6 - uTime * 2.2) * 0.16;
    float pulseWave = sin(p.y * 4.8 - uPulse * 8.5) * exp(-abs(p.y * 1.35 - (uPulse * 3.0 - 1.5)) * 2.2) * uPulse * 0.12;
    return (n1 * 0.82 + harmonic + autoWave) * uNoiseAmp + pulseWave;
  }

  void main() {
    vec3 dir = normalize(position);
    float disp = computeDisp(dir);
    vec3 displaced = position + normal * disp;

    // Tangent-space finite differences for razor-sharp perturbed normal
    vec3 upRef = abs(dir.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(upRef, dir));
    vec3 bitangent = normalize(cross(dir, tangent));
    float eps = 0.025;

    vec3 pT = normalize(dir + tangent * eps);
    vec3 pB = normalize(dir + bitangent * eps);
    vec3 posT = pT * (length(position) + computeDisp(pT));
    vec3 posB = pB * (length(position) + computeDisp(pB));

    vec3 perturbedNormal = normalize(cross(posT - displaced, posB - displaced));
    if (dot(perturbedNormal, normal) < 0.0) perturbedNormal = -perturbedNormal;

    vDisplacement = disp;
    vWave = uPulse;
    vNormal = normalize(normalMatrix * perturbedNormal);

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    vec4 mvPos = viewMatrix * worldPosition;
    vViewPos = -mvPos.xyz;

    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uRimColor;
  uniform vec2 uPointer;
  uniform float uLightTheme;
  uniform float uTime;
  uniform float uPulse;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewPos;
  varying float vDisplacement;
  varying float vWave;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float NdotV = clamp(dot(N, V), 0.0, 1.0);

    // Continuously orbiting studio key + interactive pointer rim + cool back-kicker lights
    float lightOrbit = uTime * 0.62;
    vec3 keyDir = normalize(vec3(
      -0.55 + cos(lightOrbit) * 0.42 + uPointer.x * 0.42,
      0.72 + sin(lightOrbit * 0.85) * 0.28 - uPointer.y * 0.32,
      0.92
    ));
    vec3 rimDir = normalize(vec3(
      0.85 + sin(lightOrbit * 1.1) * 0.35 - uPointer.x * 0.3,
      -0.32 + cos(lightOrbit * 0.9) * 0.3 + uPointer.y * 0.3,
      -0.52
    ));
    vec3 topDir = normalize(vec3(sin(lightOrbit * 0.5) * 0.25, 1.0, 0.35));

    float keyDiff = max(dot(N, keyDir), 0.0);
    float topDiff = max(dot(N, topDir), 0.0);

    // Tight metallic mirror-chrome specular lobes
    vec3 H1 = normalize(keyDir + V);
    vec3 H2 = normalize(rimDir + V);
    vec3 H3 = normalize(topDir + V);

    float spec1 = pow(max(dot(N, H1), 0.0), 96.0);
    float spec2 = pow(max(dot(N, H2), 0.0), 36.0);
    float specBroad = pow(max(dot(N, H3), 0.0), 16.0);

    // Sleek Fresnel edge energy + thin-film chromatic sheen
    float fresnel = pow(1.0 - NdotV, 2.35);
    float fresnelSharp = pow(1.0 - NdotV, 4.6);

    float ridge = smoothstep(-0.06, 0.09, vDisplacement);
    vec3 iridescent = mix(uAccentColor, uSecondaryColor, clamp(N.y * 0.52 + 0.5 + sin(uTime * 0.45 + vWorldPos.x * 1.2) * 0.18, 0.0, 1.0));

    // Crisp studio softbox reflections across polished liquid titanium
    vec3 R = reflect(-V, N);
    float softboxTop = smoothstep(0.42, 0.86, R.y) * 0.78;
    float softboxArc = smoothstep(0.55, 0.94, dot(R, normalize(vec3(-0.65, 0.55, 0.52)))) * 0.82;
    float horizonStripe = smoothstep(-0.08, 0.04, R.y) * smoothstep(0.24, 0.04, R.y) * 0.34;

    vec3 color = uBaseColor;
    color += mix(vec3(0.08, 0.12, 0.22), vec3(0.32, 0.38, 0.48), uLightTheme) * keyDiff * 0.65;
    color += iridescent * (fresnel * (1.18 - uLightTheme * 0.22) + ridge * 0.22);
    color += uRimColor * (fresnelSharp * (1.15 - uLightTheme * 0.25));
    color += vec3(0.95, 0.98, 1.0) * (spec1 * 1.45 + specBroad * 0.26 + (softboxTop + softboxArc * 0.72 + horizonStripe) * (0.36 + uLightTheme * 0.22));
    color += uAccentColor * (spec2 * 0.95 + topDiff * 0.16);

    // Ambient breathing pulse ribbon sweeping continuously across surface
    float sweepBand = pow(max(0.0, sin(vWorldPos.y * 2.8 - uTime * 1.9 + vWorldPos.x * 0.9)), 6.0);
    color += iridescent * sweepBand * (0.28 - uLightTheme * 0.08);

    // Interactive pulse shockwave glow
    color += mix(uAccentColor, vec3(1.0), 0.58) * uPulse * (0.42 + fresnel * 1.05);

    // Smooth filmic tone compression
    color = color / (color + vec3(0.82));
    color = pow(max(color, vec3(0.0)), vec3(0.94));

    gl_FragColor = vec4(color, 1.0);
  }
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float drift = sin(uTime * 0.65 + aPhase) * 0.09;
    pos.y += drift;
    pos.x += cos(uTime * 0.45 + aPhase * 1.3) * 0.06;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aScale * uPixelRatio * (26.0 / -mvPos.z);

    float twinkle = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase * 2.0);
    vAlpha = twinkle;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(uColor, soft * soft * vAlpha * uOpacity);
  }
`;

/**
 * Interactive WebGL Three.js Kinetic Obsidian & Chrome Gyroscopic Core
 * - Custom GLSL liquid-titanium core with perturbed normals & Fresnel iridescence
 * - Procedural studio PMREM environment reflections (zero external HDRI requests)
 * - 3 precision machined orbital rings + instanced caliper ticks + data satellites
 * - Pointer parallax, grab-and-spin inertia, click shockwave, capability morphing, dark/light reactive
 */
export class KineticCore3D {
  private container: HTMLElement;
  private wrap: HTMLDivElement;
  private glowBack: HTMLDivElement;
  private hintBadge: HTMLDivElement;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private pmremGenerator: THREE.PMREMGenerator | null = null;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;

  private rootGroup: THREE.Group | null = null;
  private coreMesh: THREE.Mesh | null = null;
  private coreMat: THREE.ShaderMaterial | null = null;
  private wireMesh: THREE.LineSegments | null = null;
  private wireMat: THREE.LineBasicMaterial | null = null;

  private ring1Group: THREE.Group | null = null;
  private ring2Group: THREE.Group | null = null;
  private ring3Group: THREE.Group | null = null;

  private metalMat: THREE.MeshPhysicalMaterial | null = null;
  private accentRingMat: THREE.MeshBasicMaterial | null = null;
  private nodeMat: THREE.MeshStandardMaterial | null = null;
  private tickMat: THREE.MeshStandardMaterial | null = null;
  private particleMat: THREE.ShaderMaterial | null = null;
  private particles: THREE.Points | null = null;
  private satellites: Array<{ mesh: THREE.Mesh; radius: number; speed: number; phase: number; parent: THREE.Group }> = [];

  private rafId: number | null = null;
  private isVisible = true;
  private isDisposed = false;
  private reduced: boolean;
  private clockStart = performance.now();
  private lastFrameTime = performance.now();
  private simTime = 0;

  // Interactive physics state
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
  private pulseEnergy = 0;
  private introProgress = 0;

  // Smoothly morphed capability mode parameters
  private activeMode = 0;
  private curNoiseAmp = MODE_PRESETS[0].noiseAmp;
  private curNoiseFreq = MODE_PRESETS[0].noiseFreq;
  private curNoiseSpeed = MODE_PRESETS[0].noiseSpeed;
  private curOrbitSpeed = MODE_PRESETS[0].orbitSpeed;
  private curWireOpacity = MODE_PRESETS[0].wireOpacity;
  private curAccent = new THREE.Color(MODE_PRESETS[0].accentHex);
  private curSecondary = new THREE.Color(MODE_PRESETS[0].secondaryHex);
  private targetAccent = new THREE.Color(MODE_PRESETS[0].accentHex);
  private targetSecondary = new THREE.Color(MODE_PRESETS[0].secondaryHex);

  private resizeObserver: ResizeObserver;
  private intersectionObserver: IntersectionObserver;

  constructor(container: HTMLElement) {
    this.container = container;
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.wrap = document.createElement('div');
    this.wrap.className = 'v-core3d';

    this.glowBack = document.createElement('div');
    this.glowBack.className = 'v-core3d__aura';
    this.glowBack.setAttribute('aria-hidden', 'true');
    this.wrap.appendChild(this.glowBack);

    const pulseRing1 = document.createElement('div');
    pulseRing1.className = 'v-core3d__radar v-core3d__radar--1';
    pulseRing1.setAttribute('aria-hidden', 'true');
    const pulseRing2 = document.createElement('div');
    pulseRing2.className = 'v-core3d__radar v-core3d__radar--2';
    pulseRing2.setAttribute('aria-hidden', 'true');
    this.wrap.appendChild(pulseRing1);
    this.wrap.appendChild(pulseRing2);

    const isAr = document.documentElement.lang === 'ar';
    this.hintBadge = document.createElement('div');
    this.hintBadge.className = 'v-core3d__hint mono';
    this.hintBadge.setAttribute('aria-hidden', 'true');
    this.hintBadge.textContent = isAr ? '3D · اسحب للتدوير' : '3D · DRAG TO ORBIT';
    this.wrap.appendChild(this.hintBadge);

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

  private buildStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    this.pmremGenerator = pmrem;

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x06080f);

    // Overhead crisp softbox panel
    const keyPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
    );
    keyPanel.position.set(-4, 7, 5);
    keyPanel.lookAt(0, 0, 0);
    envScene.add(keyPanel);

    // Electric cobalt strip light
    const blueStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 4),
      new THREE.MeshBasicMaterial({ color: 0x0088ff, side: THREE.DoubleSide }),
    );
    blueStrip.position.set(7, 2, -4);
    blueStrip.lookAt(0, 0, 0);
    envScene.add(blueStrip);

    // Cool silver fill reflector
    const fillStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 6),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, side: THREE.DoubleSide }),
    );
    fillStrip.position.set(-7, -3, -3);
    fillStrip.lookAt(0, 0, 0);
    envScene.add(fillStrip);

    // Warm/violet subtle horizon rim
    const bottomAccent = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 4),
      new THREE.MeshBasicMaterial({ color: 0x6366f1, side: THREE.DoubleSide }),
    );
    bottomAccent.position.set(2, -7, 3);
    bottomAccent.lookAt(0, 0, 0);
    envScene.add(bottomAccent);

    const rt = pmrem.fromScene(envScene, 0.04);
    envScene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    return rt;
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
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'v-core3d__canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    this.wrap.insertBefore(renderer.domElement, this.hintBadge);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    this.scene = scene;

    this.envRenderTarget = this.buildStudioEnvironment(renderer);
    scene.environment = this.envRenderTarget.texture;

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0, 0, 7.15);
    this.camera = camera;

    // Subtle key & accent lights for metallic rings & satellites
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(-4, 6, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x0070f3, 18, 16, 1.5);
    rimLight.position.set(4.2, -1.8, 2.6);
    scene.add(rimLight);

    const topRim = new THREE.PointLight(0x7dd3fc, 12, 14, 1.5);
    topRim.position.set(-3.5, 4.0, -2.5);
    scene.add(topRim);

    const root = new THREE.Group();
    this.rootGroup = root;
    scene.add(root);

    // 1. Central Sculptural Liquid-Titanium Core (Custom GLSL Shader)
    const coreGeo = new THREE.IcosahedronGeometry(1.06, 48);
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uNoiseAmp: { value: this.curNoiseAmp },
        uNoiseFreq: { value: this.curNoiseFreq },
        uPulse: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uBaseColor: { value: new THREE.Color(0x06080f) },
        uAccentColor: { value: this.curAccent.clone() },
        uSecondaryColor: { value: this.curSecondary.clone() },
        uRimColor: { value: new THREE.Color(0xffffff) },
        uLightTheme: { value: 0 },
      },
    });
    this.coreMat = coreMat;
    this.coreMesh = new THREE.Mesh(coreGeo, coreMat);
    root.add(this.coreMesh);

    // 2. Architectural Geodesic Precision Cage around Core
    const cageSource = new THREE.IcosahedronGeometry(1.27, 1);
    const cageEdges = new THREE.EdgesGeometry(cageSource);
    cageSource.dispose();
    this.wireMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: this.curWireOpacity,
      depthWrite: false,
    });
    this.wireMesh = new THREE.LineSegments(cageEdges, this.wireMat);
    root.add(this.wireMesh);

    // Shared machined metallic material for gyroscope rings
    this.metalMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe4f0,
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.45,
    });

    this.accentRingMat = new THREE.MeshBasicMaterial({
      color: 0x0070f3,
      transparent: true,
      opacity: 0.82,
    });

    this.nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x0070f3,
      emissiveIntensity: 1.6,
      metalness: 0.3,
      roughness: 0.15,
    });

    this.tickMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.85,
      roughness: 0.25,
    });

    // 3. Ring 1 — Primary Machined Equatorial Gyroscope + Glowing Hairline Track
    this.ring1Group = new THREE.Group();
    const r1Main = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.024, 24, 128), this.metalMat);
    const r1Accent = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.006, 12, 128), this.accentRingMat);
    this.ring1Group.add(r1Main, r1Accent);
    this.ring1Group.rotation.set(MODE_PRESETS[0].ring1Tilt[0], MODE_PRESETS[0].ring1Tilt[1], 0);
    root.add(this.ring1Group);

    // 4. Ring 2 — Split Precision Caliper Arcs (2 opposing machined arcs)
    this.ring2Group = new THREE.Group();
    const arcGeo = new THREE.TorusGeometry(1.9, 0.018, 20, 88, Math.PI * 0.68);
    const arcA = new THREE.Mesh(arcGeo, this.metalMat);
    const arcB = new THREE.Mesh(arcGeo, this.metalMat);
    arcB.rotation.z = Math.PI;
    const r2Hairline = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.0045, 10, 120),
      new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.35 }),
    );
    this.ring2Group.add(arcA, arcB, r2Hairline);
    this.ring2Group.rotation.set(MODE_PRESETS[0].ring2Tilt[0], MODE_PRESETS[0].ring2Tilt[1], 0.4);
    root.add(this.ring2Group);

    // 5. Ring 3 — Outer Aerospace Degree Dial with 36 Instanced Micro Ticks
    this.ring3Group = new THREE.Group();
    const r3Hair = new THREE.Mesh(
      new THREE.TorusGeometry(2.14, 0.007, 12, 128),
      this.metalMat,
    );
    this.ring3Group.add(r3Hair);

    const tickCount = 36;
    const tickGeo = new THREE.BoxGeometry(0.012, 0.072, 0.012);
    const tickInst = new THREE.InstancedMesh(tickGeo, this.tickMat, tickCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const isMajor = i % 9 === 0;
      dummy.position.set(Math.cos(a) * 2.14, Math.sin(a) * 2.14, 0);
      dummy.rotation.set(0, 0, a - Math.PI / 2);
      dummy.scale.set(isMajor ? 1.5 : 0.85, isMajor ? 1.65 : 0.72, 1);
      dummy.updateMatrix();
      tickInst.setMatrixAt(i, dummy.matrix);
    }
    tickInst.instanceMatrix.needsUpdate = true;
    this.ring3Group.add(tickInst);
    this.ring3Group.rotation.set(MODE_PRESETS[0].ring3Tilt[0], MODE_PRESETS[0].ring3Tilt[1], -0.2);
    root.add(this.ring3Group);

    // 6. Luminous Data Satellites Orbiting Each Ring
    const satGeo = new THREE.SphereGeometry(0.056, 20, 20);
    const satSpecs: Array<{ radius: number; speed: number; phase: number; parent: THREE.Group }> = [
      { radius: 1.64, speed: 0.78, phase: 0.4, parent: this.ring1Group },
      { radius: 1.64, speed: 0.78, phase: Math.PI + 0.4, parent: this.ring1Group },
      { radius: 1.9, speed: -0.58, phase: 1.8, parent: this.ring2Group },
      { radius: 2.14, speed: 0.42, phase: 3.9, parent: this.ring3Group },
    ];
    satSpecs.forEach((spec) => {
      const sat = new THREE.Mesh(satGeo, this.nodeMat!);
      spec.parent.add(sat);
      this.satellites.push({ mesh: sat, ...spec });
    });

    // 7. Ambient 3D Orbital Micro-Particles
    const pCount = 135;
    const pPos = new Float32Array(pCount * 3);
    const pScale = new Float32Array(pCount);
    const pPhase = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) {
      const r = 1.85 + Math.random() * 1.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pPos[i * 3 + 2] = r * Math.cos(phi);
      pScale[i] = 0.55 + Math.random() * 1.35;
      pPhase[i] = Math.random() * Math.PI * 2;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('aScale', new THREE.BufferAttribute(pScale, 1));
    pGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhase, 1));

    this.particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uColor: { value: new THREE.Color(0x93c5fd) },
        uOpacity: { value: 0.72 },
      },
    });
    this.particles = new THREE.Points(pGeo, this.particleMat);
    root.add(this.particles);
  }

  private renderFallback() {
    // Graceful high-craft CSS metallic orb fallback if WebGL is unavailable
    const orb = document.createElement('div');
    orb.className = 'v-core3d__fallback';
    this.wrap.insertBefore(orb, this.hintBadge);
  }

  public setFocusMode(index: number) {
    const safeIdx = Math.max(0, Math.min(MODE_PRESETS.length - 1, index));
    this.activeMode = safeIdx;
    const preset = MODE_PRESETS[safeIdx];
    this.targetAccent.setHex(preset.accentHex);
    this.targetSecondary.setHex(preset.secondaryHex);
    // Subtle energy pulse on capability switch
    this.pulseEnergy = Math.max(this.pulseEnergy, 0.58);
    if (this.reduced) {
      this.curNoiseAmp = preset.noiseAmp;
      this.curNoiseFreq = preset.noiseFreq;
      this.curAccent.copy(this.targetAccent);
      this.curSecondary.copy(this.targetSecondary);
      this.renderSingleFrame(0);
    }
  }

  public redraw() {
    const light = this.isLightTheme();
    if (this.coreMat) {
      this.coreMat.uniforms.uBaseColor.value.setHex(light ? 0x161b26 : 0x05070d);
      this.coreMat.uniforms.uRimColor.value.setHex(light ? 0xe0f2fe : 0xffffff);
      this.coreMat.uniforms.uLightTheme.value = light ? 1.0 : 0.0;
    }
    if (this.metalMat) {
      this.metalMat.color.setHex(light ? 0x334155 : 0xe2e8f0);
      this.metalMat.roughness = light ? 0.22 : 0.15;
    }
    if (this.wireMat) {
      this.wireMat.color.setHex(light ? 0x0f172a : 0xe2e8f0);
    }
    if (this.tickMat) {
      this.tickMat.color.setHex(light ? 0x334155 : 0x94a3b8);
    }
    if (this.particleMat) {
      this.particleMat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      this.particleMat.uniforms.uColor.value.setHex(light ? 0x0070f3 : 0x93c5fd);
      this.particleMat.uniforms.uOpacity.value = light ? 0.5 : 0.72;
      this.particleMat.needsUpdate = true;
    }
    if (this.reduced) {
      this.renderSingleFrame(0);
    }
  }

  private resize() {
    if (!this.renderer || !this.camera) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(240, Math.round(rect.height));

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;

    // Pull camera slightly back on narrow/tall or very wide containers so the sculpture never clips
    const aspectScale = w < 320 ? 1.16 : w / h < 0.9 ? 1.1 : 1.0;
    this.camera.position.z = 7.0 * aspectScale;
    this.camera.updateProjectionMatrix();

    if (this.particleMat) {
      this.particleMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
    if (this.reduced) {
      this.renderSingleFrame(0);
    }
  }

  private onWindowPointerMove = (e: PointerEvent) => {
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    this.pointerX = nx;
    this.pointerY = ny;
  };

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.isDragging = true;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved = 0;
    this.wrap.classList.add('is-grabbing');
    this.hintBadge.classList.add('is-dismissed');
  };

  private onDragMove = (e: PointerEvent) => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved += Math.abs(dx) + Math.abs(dy);

    this.velRotY = dx * 0.0085;
    this.velRotX = dy * 0.0085;
    this.dragRotY += this.velRotY;
    this.dragRotX = Math.max(-1.1, Math.min(1.1, this.dragRotX + this.velRotX));
  };

  private onPointerUp = () => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.wrap.classList.remove('is-grabbing');
    // Tap/click without dragging triggers a shockwave energy pulse
    if (this.dragMoved < 10) {
      this.pulseEnergy = 1.0;
      this.velRotY += 0.065;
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

    const preset = MODE_PRESETS[this.activeMode] || MODE_PRESETS[0];
    const smooth = Math.min(1, dt * 4.5);

    // Smoothly morph mode characteristics
    this.curNoiseAmp += (preset.noiseAmp - this.curNoiseAmp) * smooth;
    this.curNoiseFreq += (preset.noiseFreq - this.curNoiseFreq) * smooth;
    this.curNoiseSpeed += (preset.noiseSpeed - this.curNoiseSpeed) * smooth;
    this.curOrbitSpeed += (preset.orbitSpeed - this.curOrbitSpeed) * smooth;
    this.curWireOpacity += (preset.wireOpacity - this.curWireOpacity) * smooth;
    this.curAccent.lerp(this.targetAccent, smooth);
    this.curSecondary.lerp(this.targetSecondary, smooth);

    this.simTime += dt * (0.7 + this.curNoiseSpeed * 0.55);
    this.pulseEnergy = Math.max(0, this.pulseEnergy - dt * 1.45);
    this.introProgress = Math.min(1, this.introProgress + dt * 1.35);

    // Pointer + inertial drag physics
    this.curPointerX += (this.pointerX - this.curPointerX) * Math.min(1, dt * 6);
    this.curPointerY += (this.pointerY - this.curPointerY) * Math.min(1, dt * 6);
    this.curScroll += (this.scrollProgress - this.curScroll) * Math.min(1, dt * 7);

    if (!this.isDragging) {
      this.dragRotY += this.velRotY;
      this.dragRotX = Math.max(-1.1, Math.min(1.1, this.dragRotX + this.velRotX));
      this.velRotX *= Math.pow(0.06, dt);
      this.velRotY *= Math.pow(0.06, dt);
      // Gentle elastic recentering on X pitch
      this.dragRotX *= Math.pow(0.55, dt);
    }

    // Intro ease-out scale + lively continuous levitation, breathing & idle orbital motion
    const introEase = 1 - Math.pow(1 - this.introProgress, 3);
    const breathe = 1 + Math.sin(this.simTime * 1.55) * 0.026;
    const scale = (0.86 + 0.14 * introEase) * breathe * (1 - this.curScroll * 0.14);
    this.rootGroup.scale.setScalar(scale);
    this.rootGroup.position.y = Math.sin(this.simTime * 1.35) * 0.14 - this.curScroll * 0.45;
    this.rootGroup.position.x = Math.cos(this.simTime * 0.85) * 0.055;
    this.rootGroup.rotation.y =
      this.simTime * 0.24 + this.curPointerX * 0.42 + this.dragRotY + this.curScroll * 0.7;
    this.rootGroup.rotation.x =
      Math.sin(this.simTime * 0.72) * 0.12 + this.curPointerY * 0.28 + this.dragRotX + (1 - introEase) * 0.45;

    // Update shader uniforms
    if (this.coreMat) {
      this.coreMat.uniforms.uTime.value = this.simTime;
      this.coreMat.uniforms.uNoiseAmp.value = this.curNoiseAmp;
      this.coreMat.uniforms.uNoiseFreq.value = this.curNoiseFreq;
      this.coreMat.uniforms.uPulse.value = this.pulseEnergy;
      this.coreMat.uniforms.uPointer.value.set(this.curPointerX, this.curPointerY);
      this.coreMat.uniforms.uAccentColor.value.copy(this.curAccent);
      this.coreMat.uniforms.uSecondaryColor.value.copy(this.curSecondary);
    }

    if (this.coreMesh) {
      this.coreMesh.rotation.y = this.simTime * 0.48;
      this.coreMesh.rotation.x = Math.cos(this.simTime * 0.42) * 0.22;
      this.coreMesh.rotation.z = Math.sin(this.simTime * 0.55) * 0.24;
    }

    if (this.wireMesh && this.wireMat) {
      this.wireMesh.rotation.y = -this.simTime * 0.42;
      this.wireMesh.rotation.x = this.simTime * 0.26;
      const wireScale = 1.0 + Math.sin(this.simTime * 1.7) * 0.022 + this.pulseEnergy * 0.065;
      this.wireMesh.scale.setScalar(wireScale);
      this.wireMat.opacity = this.curWireOpacity + Math.sin(this.simTime * 2.1) * 0.06 + this.pulseEnergy * 0.22;
    }

    // Lively continuous multi-axis gyroscopic precession & orbital spin
    const ringLerp = Math.min(1, dt * 3.8);
    const boost = 1 + this.pulseEnergy * 2.2;
    const t = this.simTime;

    if (this.ring1Group) {
      const tx1 = preset.ring1Tilt[0] + Math.sin(t * 0.95) * 0.18;
      const ty1 = preset.ring1Tilt[1] + Math.cos(t * 0.8) * 0.16;
      this.ring1Group.rotation.x += (tx1 - this.ring1Group.rotation.x) * ringLerp;
      this.ring1Group.rotation.y += (ty1 - this.ring1Group.rotation.y) * ringLerp;
      this.ring1Group.rotation.z += dt * 0.62 * this.curOrbitSpeed * boost;
    }
    if (this.ring2Group) {
      const tx2 = preset.ring2Tilt[0] + Math.cos(t * 0.82) * 0.22;
      const ty2 = preset.ring2Tilt[1] + Math.sin(t * 1.05) * 0.2;
      this.ring2Group.rotation.x += (tx2 - this.ring2Group.rotation.x) * ringLerp;
      this.ring2Group.rotation.y += (ty2 - this.ring2Group.rotation.y) * ringLerp;
      this.ring2Group.rotation.z -= dt * 0.52 * this.curOrbitSpeed * boost;
    }
    if (this.ring3Group) {
      const tx3 = preset.ring3Tilt[0] + Math.sin(t * 0.68 + 1.2) * 0.2;
      const ty3 = preset.ring3Tilt[1] + Math.cos(t * 0.74) * 0.18;
      this.ring3Group.rotation.x += (tx3 - this.ring3Group.rotation.x) * ringLerp;
      this.ring3Group.rotation.y += (ty3 - this.ring3Group.rotation.y) * ringLerp;
      this.ring3Group.rotation.z += dt * 0.38 * this.curOrbitSpeed * boost;
    }

    if (this.accentRingMat) {
      this.accentRingMat.color.copy(this.curAccent);
      this.accentRingMat.opacity = 0.72 + Math.sin(t * 2.6) * 0.2;
    }
    if (this.nodeMat) {
      this.nodeMat.emissive.copy(this.curAccent);
      this.nodeMat.emissiveIntensity = 1.65 + Math.sin(t * 3.2) * 0.45 + this.pulseEnergy * 1.5;
    }

    // Update satellite orbital positions (lively smooth orbit)
    const elapsed = (performance.now() - this.clockStart) / 1000;
    for (const sat of this.satellites) {
      const angle = elapsed * sat.speed * 1.45 * this.curOrbitSpeed + sat.phase;
      sat.mesh.position.set(Math.cos(angle) * sat.radius, Math.sin(angle) * sat.radius, 0);
    }

    if (this.particles && this.particleMat) {
      this.particles.rotation.y = this.simTime * 0.18;
      this.particles.rotation.x = Math.sin(this.simTime * 0.35) * 0.22;
      this.particleMat.uniforms.uTime.value = this.simTime * 1.4;
    }

    // Breathing + pointer-tracking background aura
    const gx = (this.curPointerX * 16 + Math.sin(t * 0.9) * 8).toFixed(1);
    const gy = (this.curPointerY * 12 + Math.cos(t * 0.75) * 8).toFixed(1);
    const auraScale = (1 + Math.sin(t * 1.6) * 0.06 + this.pulseEnergy * 0.1).toFixed(3);
    this.glowBack.style.transform = `translate3d(${gx}px, ${gy}px, 0) scale(${auraScale})`;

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

    this.scene?.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) {
        (obj as THREE.Mesh).geometry.dispose();
      }
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else if (mat) {
        mat.dispose();
      }
    });

    this.envRenderTarget?.dispose();
    this.pmremGenerator?.dispose();
    this.renderer?.dispose();
    this.wrap.remove();
  }
}
