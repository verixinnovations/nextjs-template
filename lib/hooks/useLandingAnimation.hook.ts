'use client';

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useRef } from 'react';
import { gsap } from 'gsap';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Landing-page entrance + scroll animation (GSAP + ScrollTrigger).
 *
 * - Hero: staggered fade/rise on mount (`.hero-item`).
 * - Below the fold: fade/rise once when scrolled into view (`.reveal`,
 *   `once: true` — no replay jank).
 * - Scoped via `useGSAP` + ref: cleanup/revert is automatic on unmount.
 * - `prefers-reduced-motion`: the GSAP `matchMedia` branch simply never
 *   runs, so content stays visible and static.
 * - Elements start visible in markup; GSAP only enhances. A JS failure
 *   can never leave the landing page blank.
 */
export function useLandingAnimation() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hero-item', {
          y: 24,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.12,
        });

        gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
          gsap.from(el, {
            y: 32,
            opacity: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          });
        });
      });

      return () => mm.revert();
    },
    { dependencies: [], scope }
  );

  return scope;
}
