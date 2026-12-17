import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import LazyCanvas from "../components/LazyCanvas";
import { scenes } from "../three/scenes";
import { Kicker } from "./AboutSection";
import { process } from "../content/services";
import { ScrollTrigger } from "../lib/scroll";
import { useIsMobile, useReducedMotion } from "../hooks/useReducedMotion";

export default function ProcessSection() {
  const section = useRef();
  const progressRef = useRef(0);
  const fill = useRef();
  const [stage, setStage] = useState(0);
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();

  useLayoutEffect(() => {
    if (reduced) {
      progressRef.current = 1;
      setStage(process.length - 1);
      return;
    }
    let last = -1;
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate(self) {
        progressRef.current = self.progress;
        if (fill.current) fill.current.style.transform = `scaleX(${self.progress})`;
        // Stations sit at even steps along the path, so the nearest one is the active stage.
        const i = Math.round(self.progress * (process.length - 1));
        if (i !== last) {
          last = i;
          setStage(i);
        }
      },
    });
    return () => st.kill();
  }, [reduced]);

  const s = process[stage];
  return (
    <section
      id="process"
      ref={section}
      aria-labelledby="process-title"
      className="relative bg-paper"
      style={{ height: reduced ? undefined : isMobile ? "340svh" : "420vh" }}
    >
      <div className={`${reduced ? "relative min-h-svh" : "sticky top-0 h-svh"} overflow-hidden`}>
        <LazyCanvas id="process" load={scenes.process} className="absolute inset-0" progressRef={progressRef} />

        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pt-28 pb-8 md:pt-32 md:pb-12">
          <div className="container-site 2xl:max-w-none 2xl:px-[6.5vw]">
            <Kicker>Our process</Kicker>
            <h2 id="process-title" className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[clamp(1.5rem,0.8rem+2.4vw,3.4rem)] leading-none font-[760] tracking-[-0.04em] uppercase [font-stretch:112%]">
              {process.map((p, i) => (
                <Fragment key={p.name}>
                  <span className={`transition-colors duration-500 ${i <= stage ? "text-navy" : "text-navy/20"}`}>{p.name}</span>
                  {i < process.length - 1 && (
                    <ArrowRight className={`size-[0.7em] transition-colors duration-500 ${i < stage ? "text-electric" : "text-navy/20"}`} aria-hidden />
                  )}
                </Fragment>
              ))}
            </h2>
          </div>

          <div className="container-site 2xl:max-w-none 2xl:px-[6.5vw]">
            <div className="max-w-[30rem] rounded-[1.5rem] border border-line bg-paper/92 p-6 md:p-8" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div
                  key={s.name}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
                >
                  <p className="type-mono text-electric">Step {String(stage + 1).padStart(2, "0")} of 05</p>
                  <h3 className="type-display-2 mt-2">{s.name}</h3>
                  <p className="type-lead mt-3 text-ink-soft">{s.text}</p>
                </motion.div>
              </AnimatePresence>
              {!reduced && (
                <div className="mt-6 h-[3px] overflow-hidden rounded-full bg-navy/10">
                  <div ref={fill} className="h-full origin-left scale-x-0 rounded-full bg-electric" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {reduced && (
        <ol className="container-site grid gap-8 py-16 md:grid-cols-5">
          {process.map((p, i) => (
            <li key={p.name} className="border-t border-line pt-5">
              <p className="type-mono text-electric">0{i + 1}</p>
              <h3 className="type-display-3 mt-2">{p.name}</h3>
              <p className="type-small mt-2 text-ink-soft">{p.text}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
