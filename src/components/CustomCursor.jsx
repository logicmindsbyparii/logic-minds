import { useEffect, useRef } from "react";
import { gsap } from "../lib/scroll";

/**
 * A ring that trails the pointer on desktop and grows over interactive elements.
 * Elements with data-cursor="View" show that word inside the ring.
 * The system cursor stays visible: this only adds feedback, it never replaces it.
 */
export default function CustomCursor() {
  const ring = useRef();
  const label = useRef();

  useEffect(() => {
    const el = ring.current;
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    let shown = false;
    let last = "";

    const onMove = (e) => {
      if (!shown) {
        shown = true;
        gsap.to(el, { autoAlpha: 1, duration: 0.3 });
      }
      xTo(e.clientX);
      yTo(e.clientY);
      const target = e.target.closest?.("a, button, [data-cursor], input, textarea, label");
      const text = target?.closest?.("[data-cursor]")?.getAttribute("data-cursor") || "";
      const field = target && /INPUT|TEXTAREA/.test(target.tagName);
      // Restyle the ring only when what is under the pointer changes, not on every move.
      const mode = text ? `t:${text}` : field ? "field" : target ? "link" : "none";
      if (mode === last) return;
      last = mode;
      label.current.textContent = text;
      gsap.to(el, {
        scale: text ? 2.4 : target && !field ? 1.6 : 1,
        backgroundColor: text ? "rgba(35,64,255,0.92)" : "rgba(35,64,255,0)",
        borderColor: text ? "rgba(35,64,255,0)" : "rgba(35,64,255,0.7)",
        autoAlpha: field ? 0 : 1,
        duration: 0.35,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    const onLeave = () => {
      shown = false;
      last = "";
      gsap.to(el, { autoAlpha: 0, duration: 0.3 });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={ring}
      aria-hidden
      className="pointer-events-none invisible fixed top-0 left-0 z-[90] -mt-4 -ml-4 grid size-8 place-items-center rounded-full border border-electric/70 opacity-0"
    >
      <span ref={label} className="type-mono text-[0.32rem] tracking-[0.12em] text-paper" />
    </div>
  );
}
