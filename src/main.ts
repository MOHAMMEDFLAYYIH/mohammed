import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';

import { PROJECTS, type Lang, type ProjectItem } from './data/portfolio';
import { CaseDrawer } from './components/caseDrawer';
import { bindPageInteractions, renderPageMarkup } from './components/renderApp';
import { createScrollMotion, type MotionController } from './motion/timelines';
import { SystemNetwork3D } from './scene/SystemNetwork3D';
import {
  applyTheme,
  resolveInitialLang,
  resolveInitialTheme,
  type ThemeMode,
} from './shared/vercelChrome';

const appRoot = document.getElementById('app')!;
const drawerEl = document.getElementById('caseDrawer')!;

let currentLang: Lang = resolveInitialLang();
let currentTheme: ThemeMode = resolveInitialTheme();

let network3d: SystemNetwork3D | null = null;
let motionCtrl: MotionController | null = null;
let disposeInteractions: (() => void) | null = null;

const caseDrawer = new CaseDrawer(drawerEl, currentLang);

function syncDocumentLanguage(lang: Lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title =
    lang === 'ar'
      ? 'محمد إحسان — مطور تطبيقات Flutter'
      : 'Mohammed Ihsan — Flutter Engineer';
  try {
    window.localStorage.setItem('mi_lang', lang);
  } catch {
    // Ignore
  }
}

function mountApplication() {
  syncDocumentLanguage(currentLang);
  applyTheme(currentTheme);
  caseDrawer.setLang(currentLang);

  disposeInteractions?.();
  disposeInteractions = null;
  motionCtrl?.dispose();
  motionCtrl = null;
  network3d?.dispose();
  network3d = null;

  appRoot.innerHTML = renderPageMarkup(currentLang, currentTheme);

  disposeInteractions = bindPageInteractions(appRoot, currentLang, {
    onSelectLang: (nextLang) => {
      currentLang = nextLang;
      mountApplication();
    },
    onSelectTheme: (nextMode) => {
      currentTheme = nextMode;
      applyTheme(nextMode);
      network3d?.redraw();
    },
    onFocusCapability: (index) => {
      network3d?.setFocusMode(index);
    },
    onOpenCase: (id) => {
      caseDrawer.open(id);
    },
  });

  const prismHost = document.getElementById('prismHost');
  if (prismHost) {
    network3d = new SystemNetwork3D(prismHost);
  }

  motionCtrl = createScrollMotion(appRoot);
}

mountApplication();

const initialHash = window.location.hash;
if (initialHash.startsWith('#case=')) {
  const id = initialHash.replace('#case=', '') as ProjectItem['id'];
  if (PROJECTS.some((p) => p.id === id)) {
    window.setTimeout(() => caseDrawer.open(id), 250);
  }
}

window.addEventListener('pagehide', () => {
  disposeInteractions?.();
  network3d?.dispose();
  motionCtrl?.dispose();
  caseDrawer.dispose();
});
