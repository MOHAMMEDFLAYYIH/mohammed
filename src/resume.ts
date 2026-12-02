import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/subpages.css';

import gsap from 'gsap';
import {
  applyTheme,
  bindVercelChrome,
  renderVercelFooter,
  renderVercelHeader,
  resolveInitialTheme,
  type ThemeMode,
} from './shared/vercelChrome';

let theme: ThemeMode = resolveInitialTheme();
applyTheme(theme);

const headerSlot = document.getElementById('resumeHeaderSlot');
const footerSlot = document.getElementById('resumeFooterSlot');

if (headerSlot) {
  headerSlot.innerHTML = renderVercelHeader('en', { isHome: false, hideLangToggle: true });
}
if (footerSlot) {
  footerSlot.innerHTML = renderVercelFooter('en', theme, false);
}

bindVercelChrome(document.body, {
  onSelectTheme: (nextTheme) => {
    theme = nextTheme;
    applyTheme(theme);
  },
});

const printBtn = document.getElementById('printResumeBtn');
printBtn?.addEventListener('click', () => window.print());

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.from('.resume-wrap, .resume-block', {
    y: 14,
    opacity: 0,
    duration: 0.55,
    stagger: 0.045,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });
}
