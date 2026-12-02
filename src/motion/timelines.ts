import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface MotionController {
  dispose: () => void;
}

export function createScrollMotion(root: HTMLElement): MotionController {
  const reduced = prefersReducedMotion();
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isRtl = document.documentElement.dir === 'rtl';

  const cleanups: Array<() => void> = [];
  let lenis: Lenis | null = null;
  let sandboxInterval: number | null = null;

  // 1. Desktop Silky Inertia Scroll via Lenis synced to GSAP ticker
  if (!reduced && isFinePointer) {
    lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
      prevent: (node: HTMLElement) => Boolean(node.closest('.case-drawer')),
    });

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Pause Lenis cleanly while case study drawer is open
    const bodyObserver = new MutationObserver(() => {
      if (document.body.classList.contains('drawer-open')) {
        lenis?.stop();
      } else {
        lenis?.start();
      }
    });
    bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    cleanups.push(() => {
      bodyObserver.disconnect();
      gsap.ticker.remove(onTick);
      lenis?.destroy();
      lenis = null;
    });
  }

  // 2. Active nav highlight via IntersectionObserver
  const navMap = new Map<Element, HTMLAnchorElement>();
  ['work', 'architecture', 'about'].forEach((id) => {
    const sec = root.querySelector<HTMLElement>(`#${id}`);
    const link = root.querySelector<HTMLAnchorElement>(`.v-nav__link[href$="#${id}"]`);
    if (sec && link) navMap.set(sec, link);
  });

  if (navMap.size > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          navMap.get(entry.target)?.classList.toggle('is-active', entry.isIntersecting);
        });
      },
      { rootMargin: '-40% 0px -45% 0px' },
    );
    navMap.forEach((_, sec) => navObserver.observe(sec));
    cleanups.push(() => navObserver.disconnect());
  }

  // 3. GSAP Choreographed Timelines & ScrollTriggers
  if (!reduced) {
    const ctx = gsap.context(() => {
      // 3a. Hero Entrance Choreography (masked headline lines, CTAs, capability list, wordmarks)
      const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      const heroLines = root.querySelectorAll('.v-hero__h1 .v-line-inner');
      if (heroLines.length > 0) {
        heroTl.from(heroLines, {
          yPercent: 115,
          opacity: 0,
          duration: 0.92,
          stagger: 0.11,
          clearProps: 'transform,opacity',
        });
      }

      const heroScramble = root.querySelector('.v-hero__scramble');
      if (heroScramble) {
        heroTl.from(
          heroScramble,
          { y: 14, opacity: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' },
          '-=0.55',
        );
      }

      const heroBtns = root.querySelectorAll('.v-hero__btns > *');
      if (heroBtns.length > 0) {
        heroTl.from(
          heroBtns,
          {
            y: 18,
            opacity: 0,
            scale: 0.94,
            duration: 0.65,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.52',
        );
      }

      const capItems = root.querySelectorAll('.v-hero__list li');
      if (capItems.length > 0) {
        heroTl.from(
          capItems,
          {
            x: isRtl ? -20 : 20,
            opacity: 0,
            duration: 0.68,
            stagger: 0.085,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.58',
        );
      }

      const wordmarks = root.querySelectorAll('.v-wordmark');
      if (wordmarks.length > 0) {
        heroTl.from(
          wordmarks,
          {
            y: 16,
            opacity: 0,
            duration: 0.6,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.45',
        );
      }

      // 3c. Section Headings Kinetic Clip-Reveal
      root.querySelectorAll<HTMLElement>('[data-reveal-heading]').forEach((heading) => {
        gsap.from(heading, {
          y: 34,
          opacity: 0,
          clipPath: 'inset(0 0 26% 0)',
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: heading,
            start: 'top 87%',
            once: true,
          },
        });
      });

      // 3d. Band 2: Mostar Layered Mockup Entrance + Scroll Parallax + Right Copy Stagger
      const archSection = root.querySelector<HTMLElement>('#architecture');
      if (archSection) {
        const mockWrap = archSection.querySelector<HTMLElement>('.v-layered-mock');
        const backCard = archSection.querySelector<HTMLElement>('.v-back-card');
        const frontWin = archSection.querySelector<HTMLElement>('.v-front-window');
        const copyBlock = archSection.querySelectorAll('.v-twotone, .v-feat-kicker, .v-feat-list li');

        if (mockWrap) {
          gsap.from(mockWrap, {
            y: 40,
            opacity: 0,
            scale: 0.965,
            duration: 0.88,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: mockWrap,
              start: 'top 84%',
              once: true,
            },
          });
        }

        if (copyBlock.length > 0) {
          gsap.from(copyBlock, {
            y: 22,
            opacity: 0,
            duration: 0.68,
            stagger: 0.065,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: archSection.querySelector('.v-feature-grid') || archSection,
              start: 'top 80%',
              once: true,
            },
          });
        }

        // Scrubbed dual-plane parallax on desktop
        if (mockWrap && backCard && frontWin && window.innerWidth > 780) {
          gsap.fromTo(
            backCard,
            { y: 26, rotation: isRtl ? 1.4 : -1.4 },
            {
              y: -24,
              rotation: isRtl ? -0.6 : 0.6,
              ease: 'none',
              scrollTrigger: {
                trigger: mockWrap,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.65,
              },
            },
          );
          gsap.fromTo(
            frontWin,
            { y: -16 },
            {
              y: 22,
              ease: 'none',
              scrollTrigger: {
                trigger: mockWrap,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.65,
              },
            },
          );
        }
      }

      // 3e. Band 3: Hairline Draw + Capabilities Slide + Tabular Count-Up Metrics
      const metricsSplit = root.querySelector<HTMLElement>('.v-metrics-split');
      if (metricsSplit) {
        const leftItems = metricsSplit.querySelectorAll('.v-metrics-split__left span');
        const rightBtns = metricsSplit.querySelectorAll('.v-metrics-btns > *');
        const metricCols = metricsSplit.querySelectorAll('.v-metrics-3 > div');

        gsap.from(metricsSplit, {
          '--line-scale': 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: metricsSplit,
            start: 'top 85%',
            once: true,
          },
        });

        if (leftItems.length > 0) {
          gsap.from(leftItems, {
            x: isRtl ? 18 : -18,
            opacity: 0,
            duration: 0.62,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: metricsSplit,
              start: 'top 83%',
              once: true,
            },
          });
        }

        if (rightBtns.length > 0) {
          gsap.from(rightBtns, {
            y: 16,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: metricsSplit,
              start: 'top 83%',
              once: true,
            },
          });
        }

        if (metricCols.length > 0) {
          gsap.from(metricCols, {
            y: 24,
            opacity: 0,
            duration: 0.68,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: metricsSplit,
              start: 'top 82%',
              once: true,
            },
          });
        }

        // Smooth GSAP tabular count-up
        const counters = Array.from(metricsSplit.querySelectorAll<HTMLElement>('[data-count-target]'));
        counters.forEach((el, idx) => {
          const target = Number(el.dataset.countTarget || 0);
          const suffix = el.dataset.countSuffix || '';
          const proxy = { val: 0 };

          gsap.to(proxy, {
            val: target,
            duration: 1.15,
            delay: idx * 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: metricsSplit,
              start: 'top 82%',
              once: true,
            },
            onUpdate: () => {
              el.textContent = `${Math.round(proxy.val)}${suffix}`;
            },
            onComplete: () => {
              el.textContent = `${target}${suffix}`;
              gsap.fromTo(
                el,
                { scale: 1.07 },
                { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)', clearProps: 'transform' },
              );
            },
          });
        });
      }

      // 3f. Band 4: Workspace Doc Explorer + Credentials Stagger
      const aboutSection = root.querySelector<HTMLElement>('#about');
      if (aboutSection) {
        const docWin = aboutSection.querySelector<HTMLElement>('.v-doc-window');
        const sideItems = aboutSection.querySelectorAll('.v-doc-sidebar > *');
        const rightItems = aboutSection.querySelectorAll('.v-twotone, .v-feat-kicker, .v-feat-list li');

        if (docWin) {
          gsap.from(docWin, {
            y: 36,
            opacity: 0,
            scale: 0.97,
            duration: 0.84,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: docWin,
              start: 'top 84%',
              once: true,
            },
          });
        }

        if (sideItems.length > 0) {
          gsap.from(sideItems, {
            x: isRtl ? 12 : -12,
            opacity: 0,
            duration: 0.52,
            stagger: 0.055,
            delay: 0.18,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: docWin || aboutSection,
              start: 'top 82%',
              once: true,
            },
          });
        }

        if (rightItems.length > 0) {
          gsap.from(rightItems, {
            y: 20,
            opacity: 0,
            duration: 0.66,
            stagger: 0.065,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: aboutSection.querySelector('.v-feature-grid') || aboutSection,
              start: 'top 80%',
              once: true,
            },
          });
        }
      }

      // 3g. Band 5: Recently Shipped 3-Card Bento Grid + Floating NewsLingo Bubbles
      const shippedGrid = root.querySelector<HTMLElement>('.v-shipped-grid');
      if (shippedGrid) {
        const cards = shippedGrid.querySelectorAll<HTMLElement>('.v-ship-card');
        gsap.from(cards, {
          y: 44,
          opacity: 0,
          scale: 0.96,
          duration: 0.82,
          stagger: 0.13,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: shippedGrid,
            start: 'top 84%',
            once: true,
          },
        });

        const bubbles = shippedGrid.querySelectorAll<HTMLElement>('.v-agent-bubble-row');
        if (bubbles.length > 0) {
          gsap.from(bubbles, {
            y: 18,
            opacity: 0,
            scale: 0.94,
            duration: 0.62,
            stagger: 0.16,
            delay: 0.25,
            ease: 'back.out(1.4)',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: shippedGrid,
              start: 'top 80%',
              once: true,
            },
          });

          // Lively ambient floating + sequential active-message glow on NewsLingo speech bubbles
          bubbles.forEach((row, i) => {
            gsap.to(row, {
              y: -5.5,
              duration: 1.85 + i * 0.35,
              delay: i * 0.3,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
            });
          });
        }
      }

      // 3h. Band 6: Contact CTA Reveal
      const contactSec = root.querySelector<HTMLElement>('#contact');
      if (contactSec) {
        const ctaExtras = contactSec.querySelectorAll('.v-cta-center__btns > *, .v-cta-meta');
        if (ctaExtras.length > 0) {
          gsap.from(ctaExtras, {
            y: 22,
            opacity: 0,
            duration: 0.7,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: contactSec,
              start: 'top 82%',
              once: true,
            },
          });
        }
      }

      // 3i. Footer Staggered Reveal
      const footerCols = root.querySelectorAll('.v-footer__col');
      if (footerCols.length > 0) {
        gsap.from(footerCols, {
          y: 20,
          opacity: 0,
          duration: 0.62,
          stagger: 0.075,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.v-footer',
            start: 'top 92%',
            once: true,
          },
        });
      }
    }, root);

    cleanups.push(() => ctx.revert());

    // 4. Magnetic Pull Micro-Interaction on Primary / Secondary Pill Buttons
    if (isFinePointer) {
      const magnetics = root.querySelectorAll<HTMLElement>('.v-pill-primary, .v-pill-secondary');
      magnetics.forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.38, ease: 'power3.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.38, ease: 'power3.out' });

        const onMove = (e: PointerEvent) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
          xTo(Math.max(-10, Math.min(10, dx)));
          yTo(Math.max(-8, Math.min(8, dy)));
        };

        const onLeave = () => {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.65,
            ease: 'elastic.out(1, 0.42)',
            clearProps: 'transform',
          });
        };

        btn.addEventListener('pointermove', onMove, { passive: true });
        btn.addEventListener('pointerleave', onLeave, { passive: true });
        cleanups.push(() => {
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerleave', onLeave);
        });
      });

      // 5. Tactile 3D Perspective Tilt on Bento Project Cards
      const tiltCards = root.querySelectorAll<HTMLElement>('.v-ship-card');
      tiltCards.forEach((card) => {
        let rect: DOMRect | null = null;
        const rotX = gsap.quickTo(card, 'rotateX', { duration: 0.42, ease: 'power3.out' });
        const rotY = gsap.quickTo(card, 'rotateY', { duration: 0.42, ease: 'power3.out' });

        const onEnter = () => {
          rect = card.getBoundingClientRect();
          gsap.set(card, { transformPerspective: 960, transformOrigin: 'center center' });
        };

        const onMove = (e: PointerEvent) => {
          if (!rect) rect = card.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
          const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
          rotY(nx * 6.5);
          rotX(-ny * 6.5);
        };

        const onLeave = () => {
          rect = null;
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform',
          });
        };

        card.addEventListener('pointerenter', onEnter, { passive: true });
        card.addEventListener('pointermove', onMove, { passive: true });
        card.addEventListener('pointerleave', onLeave, { passive: true });
        cleanups.push(() => {
          card.removeEventListener('pointerenter', onEnter);
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    // 6. Cascading Diagonal Wave Pulse across SplitEase & Meney Isometric Sandbox Tiles
    const matrix = root.querySelector<HTMLElement>('#sandboxMatrix');
    if (matrix) {
      const tiles = Array.from(matrix.querySelectorAll<HTMLElement>('.v-sandbox-tile'));
      let waveStep = 0;
      let matrixVisible = false;

      const matrixObserver = new IntersectionObserver(
        (entries) => {
          matrixVisible = Boolean(entries[0]?.isIntersecting);
        },
        { threshold: 0.05 },
      );
      matrixObserver.observe(matrix);
      cleanups.push(() => matrixObserver.disconnect());

      // 4 columns x 3 rows -> diagonal wave sweep
      const waveOrder = [
        [0],
        [1, 4],
        [2, 5, 8],
        [3, 6, 9],
        [7, 10],
        [11],
      ];

      sandboxInterval = window.setInterval(() => {
        if (!matrixVisible || document.hidden || tiles.length === 0) return;
        tiles.forEach((t) => {
          t.classList.remove('is-lit');
          t.classList.remove('is-trail');
        });
        const prevGroup = waveOrder[(waveStep - 1 + waveOrder.length) % waveOrder.length];
        const currGroup = waveOrder[waveStep % waveOrder.length];
        prevGroup.forEach((i) => tiles[i]?.classList.add('is-trail'));
        currGroup.forEach((i) => tiles[i]?.classList.add('is-lit'));
        waveStep = (waveStep + 1) % waveOrder.length;
      }, 390);
    }

    // 7. Continuous Living Wave Highlights (Hero Wordmarks + NewsLingo Chat Bubbles)
    const wordmarkEls = Array.from(root.querySelectorAll<HTMLElement>('.v-wordmark'));
    const bubbleEls = Array.from(root.querySelectorAll<HTMLElement>('.v-agent-bubble'));
    let wmIdx = 0;
    let bubbleIdx = 0;

    const livingWaveTimer = window.setInterval(() => {
      if (document.hidden) return;
      if (wordmarkEls.length > 0) {
        wordmarkEls.forEach((el, i) => el.classList.toggle('is-pulse', i === wmIdx));
        wmIdx = (wmIdx + 1) % wordmarkEls.length;
      }
      if (bubbleEls.length > 0) {
        bubbleEls.forEach((el, i) => el.classList.toggle('is-live', i === bubbleIdx));
        bubbleIdx = (bubbleIdx + 1) % bubbleEls.length;
      }
    }, 1150);
    cleanups.push(() => window.clearInterval(livingWaveTimer));

    // Refresh ScrollTrigger measurements after fonts/layout settle
    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 240);
    cleanups.push(() => window.clearTimeout(refreshId));
  }

  // 7. Smooth Anchor Navigation (Lenis-aware with native fallback)
  const onAnchorClick = (e: Event) => {
    const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector<HTMLElement>(hash);
    if (!target) return;
    e.preventDefault();
    if (lenis && !reduced) {
      lenis.scrollTo(target, { offset: -72, duration: 1.05 });
    } else {
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  root.addEventListener('click', onAnchorClick);
  cleanups.push(() => root.removeEventListener('click', onAnchorClick));

  return {
    dispose: () => {
      cleanups.forEach((fn) => fn());
      if (sandboxInterval !== null) window.clearInterval(sandboxInterval);
    },
  };
}
