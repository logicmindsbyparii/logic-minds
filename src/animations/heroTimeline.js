import { gsap } from "../lib/scroll";

/**
 * The opening, played once when the studio is ready: the camera glides in,
 * the empty browser settles into place, and the headline rises word by word.
 */
export function playHeroIntro(state, landing, { reduced = false } = {}) {
  const words = landing ? landing.querySelectorAll(".reveal-word") : [];
  const fades = landing ? landing.querySelectorAll("[data-fade]") : [];
  if (reduced) {
    state.intro.k = 1;
    gsap.set(words, { yPercent: 0 });
    gsap.set(fades, { autoAlpha: 1, y: 0 });
    return gsap.timeline();
  }
  const tl = gsap.timeline();
  tl.to(state.intro, { k: 1, duration: 2.8, ease: "power3.out" }, 0);
  tl.fromTo(words, { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.06, ease: "power4.out" }, 0.35);
  tl.fromTo(fades, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, ease: "power2.out" }, 0.9);
  return tl;
}
