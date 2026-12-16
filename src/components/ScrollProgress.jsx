import { useEffect, useRef } from "react";
import { gsap } from "../lib/scroll";

/** A thin electric-blue bar across the top showing how far down the page the visitor is. */
export default function ScrollProgress() {
  const bar = useRef();
  useEffect(() => {
    const tween = gsap.to(bar.current, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]" aria-hidden>
      <div ref={bar} className="h-full origin-left scale-x-0 bg-electric" />
    </div>
  );
}
