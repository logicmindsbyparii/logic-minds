import { gsap } from "../lib/scroll";

/**
 * Text reveals used inside scrubbed timelines. Words rise from below a clipping line;
 * supporting elements marked [data-fade] follow. Every step is a tween or a set,
 * so scrolling backwards plays them in reverse.
 */
export function prepareReveal(el) {
  gsap.set(el, { autoAlpha: 0 });
  gsap.set(el.querySelectorAll(".reveal-word"), { yPercent: 115 });
  gsap.set(el.querySelectorAll("[data-fade]"), { autoAlpha: 0, y: 24 });
}

export function revealIn(tl, el, at) {
  tl.set(el, { autoAlpha: 1 }, at);
  tl.to(el.querySelectorAll(".reveal-word"), { yPercent: 0, duration: 1.1, stagger: 0.07, ease: "power3.out" }, at);
  tl.to(el.querySelectorAll("[data-fade]"), { autoAlpha: 1, y: 0, duration: 1, stagger: 0.12, ease: "power2.out" }, at + 0.5);
}

export function revealOut(tl, el, at) {
  tl.to(el.querySelectorAll(".reveal-word"), { yPercent: -115, duration: 0.9, stagger: 0.035, ease: "power2.in" }, at);
  tl.to(el.querySelectorAll("[data-fade]"), { autoAlpha: 0, y: -16, duration: 0.7, ease: "power2.in" }, at);
  tl.set(el, { autoAlpha: 0 }, at + 1.4);
}
