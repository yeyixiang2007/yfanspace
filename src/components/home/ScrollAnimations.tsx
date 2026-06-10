"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP ScrollTrigger animations for the homepage.
 *
 * Targets elements with data-gsap attributes:
 * - [data-gsap="hero-card"] — staggered reveal of card children
 * - [data-gsap="section"] — fade-in sections on scroll
 *
 * Respects prefers-reduced-motion.
 */
export function ScrollAnimations() {
  useEffect(() => {
    // Respect reduced motion preference
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // ── Hero card: stagger children ──
      const heroCard = document.querySelector('[data-gsap="hero-card"]');
      if (heroCard) {
        const children = heroCard.querySelectorAll("[data-gsap-child]");
        gsap.from(children, {
          y: 20,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: "power2.out",
          delay: 0.3,
        });
      }

      // ── Sections: fade in on scroll ──
      const sections = document.querySelectorAll('[data-gsap="section"]');
      sections.forEach((section) => {
        gsap.from(section, {
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            once: true,
          },
          y: 30,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
        });
      });
    });

    return () => ctx.revert();
  }, []);

  return null;
}
