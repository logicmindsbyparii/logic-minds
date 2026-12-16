import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Covers the page while fonts load and the 3D studio compiles. The counter eases
 * toward 90 while waiting and completes only when the studio has actually drawn.
 */
export default function Loader({ ready }) {
  const [shown, setShown] = useState(true);
  const [count, setCount] = useState(0);
  const value = useRef(0);

  useEffect(() => {
    let raf;
    const tick = () => {
      const goal = ready ? 100 : 90;
      value.current += (goal - value.current) * (ready ? 0.16 : 0.025);
      const v = Math.min(100, Math.round(value.current));
      setCount(v);
      if (ready && v >= 100) {
        setTimeout(() => setShown(false), 250);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  useEffect(() => {
    document.documentElement.style.overflow = shown ? "hidden" : "";
  }, [shown]);

  return (
    <AnimatePresence>
      {shown && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label={ready ? "Ready" : "Loading the Logic Minds studio"}
          className="fixed inset-0 z-[100] flex flex-col bg-navy text-paper"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
        >
          <div className="container-site flex flex-1 flex-col justify-between py-8">
            <div className="flex items-center justify-between">
              <img src="/logo/logic-minds-mark.jpeg" alt="" className="size-11 rounded-xl" />
              <span className="type-mono text-paper/50">Surat · India</span>
            </div>

            <div>
              <p className="type-mono mb-4 text-paper/55">{ready ? "Studio ready" : "Preparing the studio"}</p>
              <div className="flex items-end justify-between gap-6">
                <p className="text-[clamp(2.4rem,1rem+5vw,6rem)] leading-[0.9] font-[780] tracking-[-0.045em] uppercase [font-stretch:114%]">
                  Logic Minds
                </p>
                <p className="font-mono text-[clamp(2rem,1rem+4vw,5rem)] leading-none text-electric tabular-nums">
                  {String(count).padStart(3, "0")}
                </p>
              </div>
              <div className="relative mt-6 h-px w-full overflow-hidden bg-paper/15">
                <div className="absolute inset-y-0 left-0 bg-electric" style={{ width: `${count}%` }} />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
