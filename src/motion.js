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
          lenis.scrollTo(target, { offset: -64 });
        }
      }
    });
  });

  // Hero: MARIOTTI letters slam up, PESCE. slides in, dish settles tilted.
  gsap.from('.hero-letter', {
    yPercent: 115,
    duration: 0.85,
    ease: 'power4.out',
    stagger: 0.045,
  });
  gsap.from('.hero-pesce', { xPercent: -8, opacity: 0, duration: 0.9, delay: 0.25, ease: 'power3.out' });
  gsap.from('.hero-dish', { y: 90, rotate: 3, opacity: 0, duration: 1, delay: 0.35, ease: 'power3.out' });
  gsap.from('.hero-meta > *', { y: 24, opacity: 0, duration: 0.6, delay: 0.55, stagger: 0.08, ease: 'power3.out' });

  // Giant chapter words drift sideways as you scroll through them.
  gsap.utils.toArray('.chapter-word').forEach((el) => {
    gsap.fromTo(el, { xPercent: 2 }, {
      xPercent: -6,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
  });

  // Dish photos parallax inside their frames, slight counter-rotation.
  gsap.utils.toArray('.chapter .dish-photo img, .sala-photo img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -6, scale: 1.14 }, {
      yPercent: 6,
      scale: 1.14,
      ease: 'none',
      scrollTrigger: { trigger: img.closest('.dish-photo'), start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
  });

  // Masked reveals for dish rows and blocks, once.
  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.from(el, {
      y: 44,
      opacity: 0,
      duration: 0.75,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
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
    yPercent: 45,
    ease: 'none',
    scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
  });

  return () => {
    ScrollTrigger.getAll().forEach((t) => t.kill());
    lenis.destroy();
  };
}
