// Lazy-loaded motion layer: GSAP + ScrollTrigger + Lenis.
// Loaded only when the visitor has not asked for reduced motion.
// Content is fully visible without this file; animation only enhances.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function initMotion() {
  const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Anchor links glide through Lenis; native behaviour stays as fallback.
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          history.replaceState(null, '', id);
          lenis.scrollTo(target, { offset: -88 });
        }
      }
    });
  });

  // Hero: MARIOTTI letters slam up, PESCE. slides in, dish settles tilted.
  // Near-final start states: hero is readable immediately, never washed out.
  gsap.from('.hero-letter', {
    yPercent: 22,
    duration: 0.7,
    ease: 'power4.out',
    stagger: 0.04,
  });
  gsap.from('.hero-pesce', { xPercent: -2, opacity: 0.92, duration: 0.7, ease: 'power3.out' });
  gsap.from('.hero-dish', { y: 20, rotate: -0.4, opacity: 0.96, duration: 0.8, ease: 'power3.out' });
  gsap.from('.hero-meta > *', { y: 10, opacity: 0.94, duration: 0.55, stagger: 0.06, ease: 'power3.out' });

  // Chapter words stay on the shared left margin (no sideways drift that
  // pushed GRIGLIA/PRENOTA off-alignment); a slight vertical settle instead.
  gsap.utils.toArray('.chapter-word').forEach((el) => {
    gsap.fromTo(el, { y: 26 }, {
      y: 0,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 55%', scrub: 0.6 },
    });
  });
  // No photo parallax scaling: it cropped dishes (salmon halved). Photos keep
  // their full 3:2 frame; the reveal below provides the motion.

  // Masked reveals for dish rows and blocks, once.
  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.from(el, {
      y: 26,
      opacity: 0.25,
      duration: 0.7,
      ease: 'power3.out',
      immediateRender: false,
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });

  // Rating number counts up when it enters.
  const rating = document.querySelector('[data-rating]');
  if (rating) {
    const target = parseFloat(rating.dataset.rating);
    const fmt = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: { trigger: rating, start: 'top 85%', once: true },
      onUpdate: () => { rating.textContent = fmt.format(obj.v); },
    });
  }

  // Footer wordmark rises out of the crop.
  gsap.from('.footer-word', {
    yPercent: 16,
    ease: 'none',
    scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
  });

  return () => {
    ScrollTrigger.getAll().forEach((t) => t.kill());
    lenis.destroy();
  };
}
