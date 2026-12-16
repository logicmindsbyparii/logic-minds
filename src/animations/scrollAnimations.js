import { gsap, ScrollTrigger } from "../lib/scroll";

/**
 * Reveals for ordinary sections: any element with [data-reveal] rises into place
 * when it enters the viewport, and settles back when the visitor scrolls up past it.
 */
export function initSectionReveals(root = document) {
  const els = gsap.utils.toArray(root.querySelectorAll("[data-reveal]"));
  if (!els.length) return () => {};
  gsap.set(els, { autoAlpha: 0, y: 40 });
  const triggers = ScrollTrigger.batch(els, {
    start: "top 88%",
    onEnter: (batch) =>
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08, ease: "power3.out", overwrite: true }),
    onLeaveBack: (batch) => gsap.to(batch, { autoAlpha: 0, y: 40, duration: 0.5, ease: "power2.in", overwrite: true }),
  });
  return () => triggers.forEach((t) => t.kill());
}

/** Split a heading's words into masked spans for line reveals (see .reveal-word). */
export function splitWords(text) {
  return text.split(" ").map((w, i) => ({ key: `${w}-${i}`, word: w }));
}
