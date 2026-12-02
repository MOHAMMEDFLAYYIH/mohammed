import * as THREE from 'three';

type NodeId = 'mobile' | 'api' | 'db' | 'web';

interface NodeSpec {
  id: NodeId;
  label: string;
  sub: { ar: string; en: string };
  pos: [number, number, number];
  labelOffsetY: number;
  accentHex: number;
  floatPhase: number;
}

interface EdgeSpec {
  id: string;
  from: NodeId;
  to: NodeId;
  arcOffset: [number, number, number];
  primary: boolean;
  packetCount: number;
  speed: number;
}

interface RuntimeNode {
  spec: NodeSpec;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  glassMat: THREE.MeshPhysicalMaterial;
  edgeMat: THREE.LineBasicMaterial;
  coreMat: THREE.MeshStandardMaterial;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  innerSpin: THREE.Object3D;
  labelEl: HTMLButtonElement;
  basePos: THREE.Vector3;
  curHighlight: number;
}

interface RuntimePacket {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  glowMesh: THREE.Mesh;
  glowMat: THREE.MeshBasicMaterial;
  t: number;
  dir: 1 | -1;
  speedMul: number;
}

interface RuntimeEdge {
  spec: EdgeSpec;
  curve: THREE.CatmullRomCurve3;
  tubeMat: THREE.MeshBasicMaterial;
  coreLineMat: THREE.LineBasicMaterial;
  packets: RuntimePacket[];
  curHighlight: number;
  burstBoost: number;
}

const NODE_SPECS: NodeSpec[] = [
  {
    id: 'mobile',
    label: 'Mobile App',
    sub: { ar: 'Flutter · iOS & Android', en: 'Flutter · iOS & Android' },
    pos: [-1.44, 0.72, 0.36],
    labelOffsetY: -0.64,
    accentHex: 0x0070f3,
    floatPhase: 0.0,
  },
  {
    id: 'api',
    label: 'API',
    sub: { ar: 'REST · GraphQL · Auth', en: 'REST · GraphQL · Auth' },
    pos: [0.0, 0.24, 0.82],
    labelOffsetY: 0.72,
    accentHex: 0x38bdf8,
    floatPhase: 1.5,
  },
  {
    id: 'db',
    label: 'Database',
    sub: { ar: 'Supabase · Hive Sync', en: 'Supabase · Hive Sync' },
    pos: [0.04, -1.16, -0.32],
    labelOffsetY: -0.62,
    accentHex: 0x06b6d4,
    floatPhase: 3.1,
  },
  {
    id: 'web',
    label: 'Web',
    sub: { ar: 'Edge App · Realtime', en: 'Edge App · Realtime' },
    pos: [1.44, 0.68, -0.34],
    labelOffsetY: -0.58,
    accentHex: 0x6366f1,
    floatPhase: 4.6,
  },
];

const EDGE_SPECS: EdgeSpec[] = [
  // Primary system highway: Mobile App <-> API <-> Database <-> Web
  { id: 'mobile-api', from: 'mobile', to: 'api', arcOffset: [-0.12, 0.24, 0.34], primary: true, packetCount: 3, speed: 0.44 },
  { id: 'api-db', from: 'api', to: 'db', arcOffset: [0.22, -0.08, 0.28], primary: true, packetCount: 3, speed: 0.48 },
  { id: 'web-api', from: 'web', to: 'api', arcOffset: [0.14, 0.22, 0.3], primary: true, packetCount: 3, speed: 0.42 },
  // Secondary direct sync & realtime channels
  { id: 'mobile-db', from: 'mobile', to: 'db', arcOffset: [-0.52, -0.38, -0.18], primary: false, packetCount: 2, speed: 0.34 },
  { id: 'web-db', from: 'web', to: 'db', arcOffset: [0.52, -0.36, -0.26], primary: false, packetCount: 2, speed: 0.36 },
  { id: 'mobile-web', from: 'mobile', to: 'web', arcOffset: [0.0, 0.54, -0.44], primary: false, packetCount: 2, speed: 0.3 },
];

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.7 + aPhase) * 0.08;
    pos.x += cos(uTime * 0.5 + aPhase * 1.2) * 0.06;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aScale * uPixelRatio * (24.0 / -mvPos.z);
    vAlpha = 0.45 + 0.55 * sin(uTime * 1.5 + aPhase * 2.0);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.06, d);
    gl_FragColor = vec4(uColor, soft * soft * vAlpha * uOpacity);
  }
`;

/**
 * Interactive 3D Full-Stack Architecture Glass Network (Three.js)
 * Nodes: Mobile App <-> API <-> Database <-> Web
 * - Translucent frosted-glass architectural nodes with unique 3D inner glyphs
 * - Continuous bidirectional luminous data packets streaming along 3D fiber curves
 * - 3D pointer parallax + grab-to-orbit inertia
 * - Real Raycaster hover (and HUD pill hover) illuminating all connected routes & bursting packets
 */
export class SystemNetwork3D {
  private container: HTMLElement;
  private wrap: HTMLDivElement;
  private glowBack: HTMLDivElement;
  private labelLayer: HTMLDivElement;
  private hintBadge: HTMLDivElement;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private pmremGenerator: THREE.PMREMGenerator | null = null;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;

  private rootGroup: THREE.Group | null = null;
  private baseRingGroup: THREE.Group | null = null;
  private baseRingMat: THREE.MeshBasicMaterial | null = null;
  private particles: THREE.Points | null = null;
  private particleMat: THREE.ShaderMaterial | null = null;

  private nodes = new Map<NodeId, RuntimeNode>();
  private edges: RuntimeEdge[] = [];
  private hitMeshes: THREE.Mesh[] = [];
  private raycaster = new THREE.Raycaster();
  private mouseNdc = new THREE.Vector2(-99, -99);
  private projVec = new THREE.Vector3();
  private packetAxis = new THREE.Vector3(0, 1, 0);
  private tempTan = new THREE.Vector3();
  private tempPos = new THREE.Vector3();

  private rafId: number | null = null;
  private isVisible = true;
  private isDisposed = false;
  private reduced: boolean;
  private lastFrameTime = performance.now();
  private simTime = 0;

  // Pointer parallax & drag orbit physics
  private pointerX = 0;
  private pointerY = 0;
  private curPointerX = 0;
  private curPointerY = 0;
  private isPointerOverCanvas = false;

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

  // Hover & capability focus state
  private raycastHoveredId: NodeId | null = null;
  private labelHoveredId: NodeId | null = null;
  private activeFocusMode = 0;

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

    const pulseRing1 = document.createElement('div');
    pulseRing1.className = 'v-core3d__radar v-core3d__radar--1';
    pulseRing1.setAttribute('aria-hidden', 'true');
    const pulseRing2 = document.createElement('div');
    pulseRing2.className = 'v-core3d__radar v-core3d__radar--2';
    pulseRing2.setAttribute('aria-hidden', 'true');
    this.wrap.appendChild(pulseRing1);
    this.wrap.appendChild(pulseRing2);

    this.labelLayer = document.createElement('div');
    this.labelLayer.className = 'v-net3d__labels';
    this.wrap.appendChild(this.labelLayer);

    const isAr = document.documentElement.lang === 'ar';
    this.hintBadge = document.createElement('div');
    this.hintBadge.className = 'v-core3d__hint mono';
    this.hintBadge.setAttribute('aria-hidden', 'true');
    this.hintBadge.textContent = isAr ? '3D · حرّك الماوس أو قف على عقدة' : '3D · HOVER NODE · DRAG TO ORBIT';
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

  private getEffectiveHoveredNode(): NodeId | null {
    return this.labelHoveredId || this.raycastHoveredId;
  }

  private buildStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    this.pmremGenerator = pmrem;

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x060a14);

    const panels: Array<{ pos: [number, number, number]; size: [number, number]; color: number }> = [
      { pos: [-4, 7, 5], size: [14, 14], color: 0xffffff },
      { pos: [7, 2, -3], size: [12, 5], color: 0x0088ff },
      { pos: [-7, -2, -3], size: [10, 6], color: 0x38bdf8 },
      { pos: [2, -7, 3], size: [10, 4], color: 0x6366f1 },
    ];

    panels.forEach((p) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(p.size[0], p.size[1]),
        new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide }),
      );
      m.position.set(...p.pos);
      m.lookAt(0, 0, 0);
      envScene.add(m);
    });

    const rt = pmrem.fromScene(envScene, 0.04);
    envScene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    return rt;
  }

  private createNodeGeometry(id: NodeId): {
    shellGeo: THREE.BufferGeometry;
    innerGroup: THREE.Group;
    haloRadius: number;
  } {
    const innerGroup = new THREE.Group();

    if (id === 'mobile') {
      // Sleek vertical glass phone monolith
      const shellGeo = new THREE.BoxGeometry(0.56, 0.88, 0.24);
      // Inner illuminated phone screen frame + notch indicator
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.66, 0.06),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 }),
      );
      const bar1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.06, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }),
      );
      bar1.position.set(0, 0.14, 0.02);
      const bar2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.14, 0.08),
        new THREE.MeshBasicMaterial({ color: 0x0070f3, transparent: true, opacity: 0.85 }),
      );
      bar2.position.set(0, -0.06, 0.02);
      innerGroup.add(screen, bar1, bar2);
      return { shellGeo, innerGroup, haloRadius: 0.62 };
    }

    if (id === 'api') {
      // Central precision hexagonal / octahedral glass routing hub
      const shellGeo = new THREE.OctahedronGeometry(0.54, 0);
      const nucleus = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.21, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0x38bdf8,
          emissiveIntensity: 1.5,
          metalness: 0.4,
          roughness: 0.15,
        }),
      );
      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.015, 12, 64),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 }),
      );
      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.012, 12, 64),
        new THREE.MeshBasicMaterial({ color: 0x0070f3, transparent: true, opacity: 0.72 }),
      );
      ringB.rotation.x = Math.PI * 0.48;
      innerGroup.add(nucleus, ringA, ringB);
      return { shellGeo, innerGroup, haloRadius: 0.72 };
    }

    if (id === 'db') {
      // Stacked 3-tier crystalline database vault cylinder
      const shellGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.68, 8);
      const discMat = new THREE.MeshStandardMaterial({
        color: 0x99f6e4,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.0,
        metalness: 0.75,
        roughness: 0.2,
      });
      [-0.18, 0, 0.18].forEach((y) => {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.075, 24), discMat);
        disc.position.y = y;
        innerGroup.add(disc);
      });
      return { shellGeo, innerGroup, haloRadius: 0.62 };
    }

    // 'web': Sleek wide glass viewport frame with inner globe/browser planes
    const shellGeo = new THREE.BoxGeometry(0.84, 0.56, 0.22);
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.06, 0.07),
      new THREE.MeshBasicMaterial({ color: 0xa5b4fc, transparent: true, opacity: 0.9 }),
    );
    bar.position.set(0, 0.16, 0.02);
    const globeWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.18, 0)),
      new THREE.LineBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.9 }),
    );
    globeWire.position.set(0, -0.06, 0.02);
    innerGroup.add(bar, globeWire);
    return { shellGeo, innerGroup, haloRadius: 0.64 };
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
    renderer.toneMappingExposure = 1.24;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'v-core3d__canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    this.wrap.insertBefore(renderer.domElement, this.labelLayer);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    this.scene = scene;

    this.envRenderTarget = this.buildStudioEnvironment(renderer);
    scene.environment = this.envRenderTarget.texture;

    const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 40);
    camera.position.set(0, 0.08, 6.95);
    this.camera = camera;

    // Crisp studio lighting for glass refraction & specular rims
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(-4.5, 6.5, 6.5);
    scene.add(keyLight);

    const cobaltLight = new THREE.PointLight(0x0070f3, 22, 18, 1.4);
    cobaltLight.position.set(-3.5, 1.8, 3.2);
    scene.add(cobaltLight);

    const cyanLight = new THREE.PointLight(0x38bdf8, 18, 18, 1.4);
    cyanLight.position.set(3.8, -1.6, 2.5);
    scene.add(cyanLight);

    const root = new THREE.Group();
    this.rootGroup = root;
    scene.add(root);

    // Subtle architectural outer orbital reference rings framing the topology
    this.baseRingGroup = new THREE.Group();
    this.baseRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
    });
    const outerRingA = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.006, 12, 128), this.baseRingMat);
    outerRingA.rotation.x = Math.PI * 0.44;
    outerRingA.rotation.y = 0.18;
    const outerRingB = new THREE.Mesh(
      new THREE.TorusGeometry(1.92, 0.005, 10, 128),
      new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.14 }),
    );
    outerRingB.rotation.x = -Math.PI * 0.32;
    outerRingB.rotation.z = 0.3;
    this.baseRingGroup.add(outerRingA, outerRingB);
    root.add(this.baseRingGroup);

    const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';

    // 1. Build the 4 Glass Architectural Nodes
    NODE_SPECS.forEach((spec) => {
      const nodeGroup = new THREE.Group();
      const basePos = new THREE.Vector3(...spec.pos);
      nodeGroup.position.copy(basePos);

      const { shellGeo, innerGroup, haloRadius } = this.createNodeGeometry(spec.id);

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        emissive: spec.accentHex,
        emissiveIntensity: 0.24,
        metalness: 0.18,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transparent: true,
        opacity: 0.68,
        envMapIntensity: 2.1,
        side: THREE.DoubleSide,
      });

      const shellMesh = new THREE.Mesh(shellGeo, glassMat);
      nodeGroup.add(shellMesh);

      // Crisp faceted glass wireframe outline
      const edgeMat = new THREE.LineBasicMaterial({
        color: spec.accentHex,
        transparent: true,
        opacity: 0.78,
      });
      const edgeLines = new THREE.LineSegments(new THREE.EdgesGeometry(shellGeo), edgeMat);
      edgeLines.scale.setScalar(1.015);
      nodeGroup.add(edgeLines);

      // Inner architectural icon group
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: spec.accentHex,
        emissiveIntensity: 1.2,
      });
      nodeGroup.add(innerGroup);

      // Subtle glowing halo ring around each node
      const haloMat = new THREE.MeshBasicMaterial({
        color: spec.accentHex,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
      });
      const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(haloRadius, 0.009, 10, 64), haloMat);
      haloMesh.rotation.x = Math.PI * 0.42;
      nodeGroup.add(haloMesh);

      // Invisible generous raycast hit sphere for effortless hovering
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitMesh.userData.nodeId = spec.id;
      nodeGroup.add(hitMesh);
      this.hitMeshes.push(hitMesh);

      root.add(nodeGroup);

      // Projected crisp interactive HTML label pill
      const labelEl = document.createElement('button');
      labelEl.type = 'button';
      labelEl.className = 'v-net3d__pill';
      labelEl.dataset.nodeId = spec.id;
      labelEl.style.setProperty('--node-accent', `#${spec.accentHex.toString(16).padStart(6, '0')}`);
      labelEl.innerHTML = `
        <span class="v-net3d__pill-dot" aria-hidden="true"></span>
        <span class="v-net3d__pill-text">
          <strong class="mono">${spec.label}</strong>
          <small>${spec.sub[lang]}</small>
        </span>
      `;
      labelEl.addEventListener('pointerenter', () => {
        this.labelHoveredId = spec.id;
        this.hintBadge.classList.add('is-dismissed');
        this.triggerNodeBurst(spec.id);
      });
      labelEl.addEventListener('pointerleave', () => {
        if (this.labelHoveredId === spec.id) this.labelHoveredId = null;
      });
      labelEl.addEventListener('click', (e) => {
        e.stopPropagation();
        this.triggerNodeBurst(spec.id);
      });
      this.labelLayer.appendChild(labelEl);

      this.nodes.set(spec.id, {
        spec,
        group: nodeGroup,
        hitMesh,
        glassMat,
        edgeMat,
        coreMat,
        haloMesh,
        haloMat,
        innerSpin: innerGroup,
        labelEl,
        basePos,
        curHighlight: 0.4,
      });
    });

    // 2. Build 3D Curved Fiber-Optic Paths & Bidirectional Luminous Data Packets
    const packetGeo = new THREE.CapsuleGeometry(0.017, 0.14, 6, 10);
    const glowGeo = new THREE.CapsuleGeometry(0.042, 0.24, 6, 10);

    EDGE_SPECS.forEach((spec) => {
      const fromNode = this.nodes.get(spec.from)!;
      const toNode = this.nodes.get(spec.to)!;

      const p0 = fromNode.basePos.clone();
      const p2 = toNode.basePos.clone();
      const mid = p0.clone().add(p2).multiplyScalar(0.5);
      mid.x += spec.arcOffset[0];
      mid.y += spec.arcOffset[1];
      mid.z += spec.arcOffset[2];

      const curve = new THREE.CatmullRomCurve3([p0, mid, p2]);

      // Outer translucent glass conduit tube
      const tubeGeo = new THREE.TubeGeometry(curve, 44, spec.primary ? 0.017 : 0.011, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: spec.primary ? 0x38bdf8 : 0x64748b,
        transparent: true,
        opacity: spec.primary ? 0.24 : 0.13,
        depthWrite: false,
      });
      root.add(new THREE.Mesh(tubeGeo, tubeMat));

      // Crisp bright inner core fiber line
      const pts = curve.getPoints(48);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const coreLineMat = new THREE.LineBasicMaterial({
        color: spec.primary ? 0x7dd3fc : 0x94a3b8,
        transparent: true,
        opacity: spec.primary ? 0.52 : 0.24,
        depthWrite: false,
      });
      root.add(new THREE.Line(lineGeo, coreLineMat));

      // Bidirectional glowing data packets streaming along curve
      const packets: RuntimePacket[] = [];
      for (let i = 0; i < spec.packetCount; i++) {
        const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
        const pColor = dir === 1 ? fromNode.spec.accentHex : toNode.spec.accentHex;

        const mat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(packetGeo, mat);

        const glowMat = new THREE.MeshBasicMaterial({
          color: pColor,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const glowMesh = new THREE.Mesh(glowGeo, glowMat);
        mesh.add(glowMesh);
        root.add(mesh);

        packets.push({
          mesh,
          mat,
          glowMesh,
          glowMat,
          t: i / spec.packetCount,
          dir,
          speedMul: 0.88 + (i % 3) * 0.16,
        });
      }

      this.edges.push({
        spec,
        curve,
        tubeMat,
        coreLineMat,
        packets,
        curHighlight: spec.primary ? 0.55 : 0.3,
        burstBoost: 0,
      });
    });

    // 3. Ambient 3D Spatial Star/Data Particles
    const pCount = 110;
    const pPos = new Float32Array(pCount * 3);
    const pScale = new Float32Array(pCount);
    const pPhase = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) {
      const r = 1.9 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pPos[i * 3 + 2] = r * Math.cos(phi);
      pScale[i] = 0.55 + Math.random() * 1.25;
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
        uOpacity: { value: 0.65 },
      },
    });
    this.particles = new THREE.Points(pGeo, this.particleMat);
    root.add(this.particles);
  }

  private renderFallback() {
    const fallback = document.createElement('div');
    fallback.className = 'v-core3d__fallback';
    this.wrap.insertBefore(fallback, this.labelLayer);
  }

  private triggerNodeBurst(nodeId: NodeId) {
    this.edges.forEach((edge) => {
      if (edge.spec.from === nodeId || edge.spec.to === nodeId) {
        edge.burstBoost = 1.0;
      }
    });
  }

  public setFocusMode(index: number) {
    this.activeFocusMode = Math.max(0, Math.min(2, index));
    // Pulse the nodes relevant to the selected hero capability
    const modeTargets: NodeId[] = ['mobile', 'api', 'db'];
    this.triggerNodeBurst(modeTargets[this.activeFocusMode] || 'api');
  }

  public redraw() {
    const light = this.isLightTheme();
    this.nodes.forEach((node) => {
      node.glassMat.color.setHex(light ? 0xe2e8f0 : 0x0b1220);
      node.glassMat.opacity = light ? 0.78 : 0.66;
      node.glassMat.emissiveIntensity = light ? 0.14 : 0.26;
    });

    this.edges.forEach((edge) => {
      edge.packets.forEach((p) => {
        p.mat.color.setHex(light ? 0x0f172a : 0xffffff);
        p.glowMat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
        p.glowMat.needsUpdate = true;
      });
    });

    if (this.baseRingMat) {
      this.baseRingMat.color.setHex(light ? 0x0070f3 : 0x38bdf8);
      this.baseRingMat.opacity = light ? 0.18 : 0.16;
    }

    if (this.particleMat) {
      this.particleMat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      this.particleMat.uniforms.uColor.value.setHex(light ? 0x0070f3 : 0x93c5fd);
      this.particleMat.uniforms.uOpacity.value = light ? 0.45 : 0.65;
      this.particleMat.needsUpdate = true;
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

    // Fit full 4-node glass topology + floating labels comfortably across aspect ratios
    const aspectScale = w < 360 ? 1.24 : w / h < 0.92 ? 1.15 : 1.0;
    this.camera.position.z = 6.95 * aspectScale;
    this.camera.updateProjectionMatrix();

    if (this.particleMat) {
      this.particleMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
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
    this.raycastHoveredId = null;
    this.mouseNdc.set(-99, -99);
    this.wrap.classList.remove('is-node-hover');
  };

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement | null)?.closest('.v-net3d__pill')) return;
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

    this.velRotY = dx * 0.008;
    this.velRotX = dy * 0.007;
    this.dragRotY += this.velRotY;
    this.dragRotX = Math.max(-0.85, Math.min(0.85, this.dragRotX + this.velRotX));
  };

  private onPointerUp = () => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.wrap.classList.remove('is-grabbing');
    if (this.dragMoved < 10) {
      const hovered = this.getEffectiveHoveredNode();
      if (hovered) {
        this.triggerNodeBurst(hovered);
      } else {
        // Click anywhere in network sends a system-wide data burst from API hub
        this.triggerNodeBurst('api');
        this.velRotY += 0.045;
      }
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

    const light = this.isLightTheme();
    this.simTime += dt;
    this.introProgress = Math.min(1, this.introProgress + dt * 1.4);

    // Smooth pointer parallax & drag inertia
    this.curPointerX += (this.pointerX - this.curPointerX) * Math.min(1, dt * 6.5);
    this.curPointerY += (this.pointerY - this.curPointerY) * Math.min(1, dt * 6.5);
    this.curScroll += (this.scrollProgress - this.curScroll) * Math.min(1, dt * 7);

    if (!this.isDragging) {
      this.dragRotY += this.velRotY;
      this.dragRotX = Math.max(-0.85, Math.min(0.85, this.dragRotX + this.velRotX));
      this.velRotX *= Math.pow(0.06, dt);
      this.velRotY *= Math.pow(0.06, dt);
      this.dragRotX *= Math.pow(0.5, dt);
    }

    const t = this.simTime;
    const introEase = 1 - Math.pow(1 - this.introProgress, 3);
    const scale = (0.86 + 0.14 * introEase) * (1 - this.curScroll * 0.12);

    // Continuous living 3D orbital sway + strong interactive mouse perspective shift
    this.rootGroup.scale.setScalar(scale);
    this.rootGroup.position.y = Math.sin(t * 1.15) * 0.08 - this.curScroll * 0.4;
    this.rootGroup.rotation.y =
      Math.sin(t * 0.42) * 0.28 + this.curPointerX * 0.52 + this.dragRotY + this.curScroll * 0.55;
    this.rootGroup.rotation.x =
      Math.cos(t * 0.36) * 0.1 + this.curPointerY * 0.34 + this.dragRotX + (1 - introEase) * 0.35;

    // Subtle camera perspective offset reacting to mouse
    this.camera.position.x = this.curPointerX * 0.38;
    this.camera.position.y = 0.08 - this.curPointerY * 0.26;
    this.camera.lookAt(0, -0.02, 0);

    // Subtle continuous spin on architectural frame rings
    if (this.baseRingGroup) {
      this.baseRingGroup.rotation.z = t * 0.18;
      this.baseRingGroup.rotation.y = -t * 0.14;
    }

    // Raycast against 3D glass nodes when pointer is over the canvas
    if (this.isPointerOverCanvas && !this.isDragging) {
      this.raycaster.setFromCamera(this.mouseNdc, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitMeshes, false);
      const hitNodeId = (hits[0]?.object?.userData?.nodeId as NodeId | undefined) || null;
      if (hitNodeId !== this.raycastHoveredId) {
        this.raycastHoveredId = hitNodeId;
        if (hitNodeId) {
          this.hintBadge.classList.add('is-dismissed');
          this.triggerNodeBurst(hitNodeId);
        }
      }
      this.wrap.classList.toggle('is-node-hover', Boolean(hitNodeId));
    }

    const hoveredId = this.getEffectiveHoveredNode();
    const smooth = Math.min(1, dt * 8.0);

    // Compute which nodes are connected to the hovered node
    const connectedNodes = new Set<NodeId>();
    if (hoveredId) {
      connectedNodes.add(hoveredId);
      this.edges.forEach((edge) => {
        if (edge.spec.from === hoveredId) connectedNodes.add(edge.spec.to);
        if (edge.spec.to === hoveredId) connectedNodes.add(edge.spec.from);
      });
    }

    // Update each 3D glass node (levitation, inner animation, glow emphasis)
    const width = this.wrap.clientWidth || 400;
    const height = this.wrap.clientHeight || 400;

    this.nodes.forEach((node) => {
      const id = node.spec.id;
      const isHovered = hoveredId === id;
      const isConnected = hoveredId !== null && connectedNodes.has(id);
      const isFocusHighlight =
        hoveredId === null &&
        ((this.activeFocusMode === 0 && (id === 'mobile' || id === 'api')) ||
          (this.activeFocusMode === 1 && (id === 'api' || id === 'db')) ||
          (this.activeFocusMode === 2 && (id === 'mobile' || id === 'db' || id === 'web')));

      const targetHighlight = isHovered ? 1.0 : isConnected ? 0.72 : hoveredId ? 0.16 : isFocusHighlight ? 0.65 : 0.42;
      node.curHighlight += (targetHighlight - node.curHighlight) * smooth;

      // Continuous individual floating + gentle self-rotation
      const floatY = Math.sin(t * 1.45 + node.spec.floatPhase) * 0.085;
      node.group.position.set(node.basePos.x, node.basePos.y + floatY, node.basePos.z);

      const hoverScale = 1 + node.curHighlight * 0.12 + (isHovered ? 0.08 : 0);
      node.group.scale.setScalar(hoverScale);

      // Unique subtle continuous rotation inside each architectural node
      node.innerSpin.rotation.y = t * (id === 'api' ? 1.15 : 0.55) + node.spec.floatPhase;
      if (id === 'api') {
        node.innerSpin.rotation.x = Math.sin(t * 0.9) * 0.45;
      }

      // Halo ring continuous spin + glow
      node.haloMesh.rotation.z = t * (0.7 + node.curHighlight * 0.9);
      node.haloMesh.scale.setScalar(1 + Math.sin(t * 2.2 + node.spec.floatPhase) * 0.05 + (isHovered ? 0.14 : 0));
      node.haloMat.opacity = 0.18 + node.curHighlight * 0.68;

      // Glass shell & crystalline edge luminescence
      node.glassMat.emissiveIntensity = (light ? 0.08 : 0.16) + node.curHighlight * (light ? 0.34 : 0.68);
      node.edgeMat.opacity = 0.25 + node.curHighlight * 0.75;

      // Project 3D node position to 2D crisp HUD pill coordinates
      node.group.updateWorldMatrix(true, false);
      this.projVec.set(0, node.spec.labelOffsetY, 0).applyMatrix4(node.group.matrixWorld).project(this.camera!);
      const sx = (this.projVec.x * 0.5 + 0.5) * width;
      const sy = (-this.projVec.y * 0.5 + 0.5) * height;

      // Clamp gracefully inside viewport bounds so pills never clip
      const clampedX = Math.max(66, Math.min(width - 66, sx));
      const clampedY = Math.max(26, Math.min(height - 46, sy));

      node.labelEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      node.labelEl.classList.toggle('is-active', isHovered);
      node.labelEl.classList.toggle('is-linked', !isHovered && isConnected);
      node.labelEl.classList.toggle('is-dim', hoveredId !== null && !isConnected);
    });

    // Update all 3D curved fiber paths & continuously moving luminous data packets
    this.edges.forEach((edge) => {
      const isEdgeLinked =
        hoveredId !== null && (edge.spec.from === hoveredId || edge.spec.to === hoveredId);
      const isModeActive =
        hoveredId === null &&
        ((this.activeFocusMode === 0 && (edge.spec.from === 'mobile' || edge.spec.to === 'mobile')) ||
          (this.activeFocusMode === 1 && edge.spec.primary) ||
          (this.activeFocusMode === 2 &&
            (edge.spec.id === 'mobile-db' || edge.spec.id === 'api-db' || edge.spec.id === 'web-api')));

      const targetHL = isEdgeLinked
        ? 1.0
        : hoveredId !== null
          ? 0.08
          : isModeActive
            ? 0.72
            : edge.spec.primary
              ? 0.52
              : 0.28;

      edge.curHighlight += (targetHL - edge.curHighlight) * smooth;
      edge.burstBoost = Math.max(0, edge.burstBoost - dt * 1.4);

      const energy = Math.min(1.25, edge.curHighlight + edge.burstBoost * 0.5);

      edge.tubeMat.opacity = 0.04 + energy * (light ? 0.36 : 0.44);
      edge.coreLineMat.opacity = 0.08 + energy * (light ? 0.72 : 0.88);
      if (isEdgeLinked) {
        const activeHex = this.nodes.get(hoveredId!)!.spec.accentHex;
        edge.tubeMat.color.setHex(activeHex);
        edge.coreLineMat.color.setHex(light ? activeHex : 0xffffff);
      } else {
        edge.tubeMat.color.setHex(edge.spec.primary ? 0x38bdf8 : 0x64748b);
        edge.coreLineMat.color.setHex(edge.spec.primary ? (light ? 0x0070f3 : 0x7dd3fc) : 0x94a3b8);
      }

      // Advance every luminous data packet smoothly along the 3D spline
      const speedFactor = (0.72 + energy * 1.15) * (this.activeFocusMode === 2 ? 1.28 : 1.0);
      for (const p of edge.packets) {
        p.t += dt * edge.spec.speed * p.speedMul * speedFactor * p.dir;
        if (p.t > 1) p.t -= 1;
        if (p.t < 0) p.t += 1;

        edge.curve.getPointAt(p.t, this.tempPos);
        edge.curve.getTangentAt(p.t, this.tempTan).normalize();
        if (p.dir === -1) this.tempTan.negate();

        p.mesh.position.copy(this.tempPos);
        p.mesh.quaternion.setFromUnitVectors(this.packetAxis, this.tempTan);

        const pScale = 0.65 + energy * 0.68;
        p.mesh.scale.set(pScale, pScale * (1 + energy * 0.35), pScale);

        // Fade softly right at node entry/exit
        const endFade = Math.sin(p.t * Math.PI);
        p.mat.opacity = Math.min(1, (0.2 + energy * 0.85) * Math.pow(endFade, 0.35));
        p.glowMat.opacity = Math.min(0.95, (0.14 + energy * 0.72) * Math.pow(endFade, 0.35));
      }
    });

    if (this.particles && this.particleMat) {
      this.particles.rotation.y = t * 0.14;
      this.particles.rotation.x = Math.sin(t * 0.28) * 0.15;
      this.particleMat.uniforms.uTime.value = t * 1.3;
    }

    // Breathing background aura
    const gx = (this.curPointerX * 18 + Math.sin(t * 0.9) * 8).toFixed(1);
    const gy = (this.curPointerY * 14 + Math.cos(t * 0.75) * 8).toFixed(1);
    const auraScale = (1 + Math.sin(t * 1.5) * 0.06 + (hoveredId ? 0.08 : 0)).toFixed(3);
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
    this.wrap.removeEventListener('pointermove', this.onCanvasPointerMove);
    this.wrap.removeEventListener('pointerleave', this.onCanvasPointerLeave);

    this.scene?.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });

    this.envRenderTarget?.dispose();
    this.pmremGenerator?.dispose();
    this.renderer?.dispose();
    this.wrap.remove();
  }
}
