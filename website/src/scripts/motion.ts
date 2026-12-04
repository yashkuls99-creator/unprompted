/**
 * Scroll storytelling with GSAP + ScrollTrigger.
 * Native scrolling is preserved (no scroll-jacking). Everything is skipped
 * for visitors who prefer reduced motion, and simplified on small screens.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initMotion() {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (reduce) {
    root.classList.remove('js');
    root.classList.add('motion-ready');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('motion-ready');

  // --- Scroll progress bar
  gsap.to('.progress', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
  });

  // --- Hero entrance (runs immediately; does not block interaction)
  const heroLines = gsap.utils.toArray<HTMLElement>('.hero .line-inner');
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to(heroLines, { yPercent: 0, y: 0, duration: 1.4, stagger: 0.12, delay: 0.1 })
    .to('.hero [data-reveal]', { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, '-=1.0');
  gsap.set(heroLines, { yPercent: 105, y: 0 });
  gsap.set('.hero [data-reveal]', { y: 24 });

  // Draw the market lines
  document.querySelectorAll<SVGPathElement>('.hero__chart [data-draw]').forEach((p, i) => {
    const len = p.getTotalLength();
    gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.8, delay: 0.3 + i * 0.25, ease: 'power2.inOut' });
  });

  // Hero recedes as you scroll into the story
  gsap.to('[data-hero-copy]', {
    scale: 0.94, opacity: 0.25, yPercent: -6, transformOrigin: '0% 100%', ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to('.hero__rings', { rotate: 40, yPercent: 20, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__chart', { yPercent: 25, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // --- Line reveals for section headings (outside the hero)
  gsap.utils.toArray<HTMLElement>('h1, h2').forEach((h) => {
    if (h.closest('.hero')) return;
    const lines = h.querySelectorAll('.line-inner');
    if (!lines.length) return;
    gsap.fromTo(lines, { yPercent: 105, y: 0 }, {
      yPercent: 0, y: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: h, start: 'top 88%', once: true },
    });
  });

  // --- Generic fade/slide reveals
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    if (el.closest('.hero')) return;
    gsap.fromTo(el, { opacity: 0, y: 32 }, {
      opacity: 1, y: 0, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });

  // --- Staggered video card entrances
  ScrollTrigger.batch('[data-card]:not([hidden])', {
    start: 'top 92%',
    once: true,
    onEnter: (batch) =>
      gsap.fromTo(batch, { opacity: 0, y: 60, scale: 0.96 }, {
        opacity: 1, y: 0, scale: 1, duration: 1.1, stagger: 0.09, ease: 'expo.out', overwrite: true,
      }),
  });
  gsap.set('[data-card]:not([hidden])', { opacity: 0 });
  // Cards revealed later with "Show more" just need fresh trigger positions
  document.querySelectorAll('[data-show-more]').forEach((btn) =>
    btn.addEventListener('click', () => requestAnimationFrame(() => ScrollTrigger.refresh())),
  );

  // --- Stat counters
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count || '0');
    const decimals = (el.dataset.count?.split('.')[1] || '').length;
    const obj = { v: 0 };
    el.textContent = (0).toFixed(decimals);
    gsap.to(obj, {
      v: target, duration: 1.8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => (el.textContent = obj.v.toFixed(decimals)),
    });
  });

  // --- Section numbers roll in
  gsap.utils.toArray<HTMLElement>('.section-num b span').forEach((el) =>
    gsap.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }),
  );

  // --- Editorial sheet lifts into place
  const sheet = document.querySelector('[data-sheet]');
  if (sheet) {
    gsap.fromTo(sheet, { scale: 0.92, y: 80 }, {
      scale: 1, y: 0, ease: 'none',
      scrollTrigger: { trigger: sheet, start: 'top bottom', end: 'top 35%', scrub: true },
    });
  }

  // --- Founder portraits: clip-path reveal + gentle parallax
  gsap.utils.toArray<HTMLElement>('[data-portrait]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(18% 12% 18% 12% round 36px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 36px)', duration: 1.6, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
    const inner = el.firstElementChild;
    if (inner) gsap.fromTo(inner, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // --- Closing section: illuminated build-up
  gsap.fromTo('.closing__glow', { scale: 0.6, opacity: 0.2 }, {
    scale: 1.1, opacity: 0.7, ease: 'none',
    scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'center center', scrub: true },
  });
  gsap.fromTo('.closing__orbits', { scale: 0.8, rotate: -20 }, {
    scale: 1, rotate: 0, ease: 'none',
    scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'bottom bottom', scrub: true },
  });

  // --- Desktop-only refinements
  if (finePointer) {
    root.classList.add('has-pointer');
    // Cursor-responsive light
    let mx = innerWidth / 2, my = innerHeight / 2, raf = 0;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!raf) raf = requestAnimationFrame(() => {
        root.style.setProperty('--mx', `${mx}px`);
        root.style.setProperty('--my', `${my}px`);
        raf = 0;
      });
    }, { passive: true });

    // Magnetic buttons
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    // Subtle parallax on the atmosphere
    gsap.to('.atmos__aurora', { yPercent: 30, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } });
  }

  // Recalculate positions once fonts/images settle.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
