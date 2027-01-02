'use client';

import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide GSAP ScrollTrigger choreography:
 * - Smooth, one-shot section & article staggered reveals
 * - Declarative hooks for `[data-gsap="parallax"]` and `[data-gsap="fade-up"]`
 * - Full `gsap.context().revert()` cleanup on route changes
 * - Respects `prefers-reduced-motion`
 */
export function GsapScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const main = document.getElementById('main-content');
    if (!main) return;

    const ctx = gsap.context(() => {
      // 1. Subtle scroll-triggered lift on below-the-fold sections
      const sections = gsap.utils.toArray<HTMLElement>('main section');
      sections.forEach((section, idx) => {
        if (idx === 0) return; // Keep hero immediately crisp at load
        gsap.fromTo(
          section,
          {y: 20},
          {
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: section,
              start: 'top 90%',
              once: true,
            },
          },
        );
      });

      // 2. Staggered batch reveals for cards/articles
      const articles = gsap.utils.toArray<HTMLElement>('main article');
      if (articles.length > 0) {
        gsap.set(articles, {y: 22, opacity: 0.01});
        ScrollTrigger.batch(articles, {
          start: 'top 92%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            });
          },
        });
      }

      // 3. Declarative fade-up hook
      const fadeUps = gsap.utils.toArray<HTMLElement>('[data-gsap="fade-up"]');
      fadeUps.forEach((el) => {
        gsap.fromTo(
          el,
          {y: 24, opacity: 0},
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      // 4. Declarative scrubbed parallax hook
      const parallaxItems = gsap.utils.toArray<HTMLElement>('[data-gsap="parallax"]');
      parallaxItems.forEach((el) => {
        gsap.fromTo(
          el,
          {yPercent: -5},
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          },
        );
      });
    }, main);

    // Refresh after layout/fonts settle
    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 180);

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
