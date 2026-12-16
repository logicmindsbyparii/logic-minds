import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** The one Lenis instance, set by useSmoothScroll. Null when reduced motion is on. */
let lenis = null;
export const setLenis = (instance) => {
  lenis = instance;
};
export const getLenis = () => lenis;

/** Scroll to a section id or a pixel offset, through Lenis when it is running. */
export function scrollToTarget(target, { offset = 0, immediate = false, duration } = {}) {
  const el = typeof target === "string" ? document.getElementById(target) : null;
  const y =
    typeof target === "number"
      ? target
      : el
        ? el.getBoundingClientRect().top + window.scrollY + offset
        : 0;
  if (lenis) {
    lenis.scrollTo(y, { immediate, duration: duration ?? Math.min(2.6, 0.9 + Math.abs(y - window.scrollY) / 4000) });
  } else {
    window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
  }
}

export { gsap, ScrollTrigger };
