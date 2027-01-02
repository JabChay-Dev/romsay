import { useLayoutEffect } from 'react';

const sections = [
  '.intro-inner', '.section-heading', '.feature-card', '.quote-inner',
  '.step', '.support-banner', '.footer-grid',
  '.mood-journal .mood-card',
].join(', ');

export default function useSectionMotion() {
  useLayoutEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Only stage offscreen content so restored scroll positions and deep links stay visible.
    const targets = [...document.querySelectorAll(sections)].filter(
      element => element.getBoundingClientRect().top >= window.innerHeight,
    );
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('motion-pending');
        entry.target.classList.add('motion-enter');
        observer.unobserve(entry.target);
      }
    });

    for (const element of targets) {
      element.classList.add('motion-pending');
      observer.observe(element);
    }
    return () => {
      observer.disconnect();
      targets.forEach(element => element.classList.remove('motion-pending', 'motion-enter'));
    };
  }, []);
}
