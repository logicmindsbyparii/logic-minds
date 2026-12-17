import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import RevealText from "../components/RevealText";
import { createHeroState } from "../animations/heroState";
import { buildMasterTimeline, CHAPTERS, TIMELINE_LENGTH } from "../animations/masterTimeline";
import { playHeroIntro } from "../animations/heroTimeline";
import { prepareReveal } from "../animations/transitions";
import { ScrollTrigger, scrollToTarget } from "../lib/scroll";
import { ensureFonts } from "../lib/fonts";
import { hasWebGL, pickQuality } from "../lib/webgl";
import { useFinePointer, useIsMobile, useReducedMotion } from "../hooks/useReducedMotion";

const HeroScene = lazy(() => import("../three/HeroScene.jsx"));

const STORY = [
  {
    kicker: "01 — The Idea",
    title: "Every great website starts with an idea.",
    body: "A blank artboard and a brief: what the business needs, who it serves, and what the site has to do.",
  },
  {
    kicker: "02 — UI Design",
    title: "From wireframe to design.",
    body: "Layout, typography and components are placed on a 12-column grid, then each wireframe becomes the finished interface.",
  },
  {
    kicker: "03 — Development",
    title: "Designed with precision. Built with technology.",
    body: "Every section becomes a real React component, wired into the page and checked as it is written.",
  },
  {
    kicker: "04 — Testing",
    title: "Tested. Optimized. Ready.",
    body: "Desktop, tablet and phone layouts are checked, unfinished pieces are fixed, and forms, links and images are verified.",
  },
  {
    kicker: "05 — Launch",
    title: "Your website is ready.",
    body: "From the first idea to the final launch, Logic Minds brings your digital vision to life.",
  },
];

function ChapterIndicator({ innerRef, onJump }) {
  return (
    <nav
      ref={innerRef}
      aria-label="Story chapters"
      className="pointer-events-auto absolute right-8 bottom-20 z-20 hidden opacity-0 transition-opacity duration-500 rail:block"
    >
      <div className="relative flex flex-col gap-5 pl-5">
        <span className="absolute top-1 bottom-1 left-0 w-px bg-[color:var(--hero-ink)] opacity-20" />
        <span data-fill className="absolute top-1 left-0 w-px origin-top bg-electric" style={{ height: "calc(100% - 0.5rem)", transform: "scaleY(0)" }} />
        {CHAPTERS.map((c, i) => (
          <button
            key={c.id}
            type="button"
            data-chapter={i}
            onClick={() => onJump(i)}
            className="group flex items-center gap-3 text-left text-[color:var(--hero-ink)] opacity-45 transition-opacity duration-300 hover:opacity-100 data-[active=true]:opacity-100"
          >
            <span className="type-mono">{String(i + 1).padStart(2, "0")}</span>
            <span className="type-label max-w-0 overflow-hidden whitespace-nowrap transition-[max-width] duration-500 group-hover:max-w-40 group-data-[active=true]:max-w-40">
              {c.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}

export default function HeroSection({ onReady, started }) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const finePointer = useFinePointer();
  const webgl = useMemo(() => hasWebGL(), []);
  const quality = useMemo(() => pickQuality(isMobile), [isMobile]);
  const state = useMemo(() => createHeroState(), []);

  const sectionRef = useRef();
  const themeRef = useRef();
  const landingRef = useRef();
  const cueRef = useRef();
  const indicatorRef = useRef();
  const chapterRefs = useRef([]);
  const stRef = useRef(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [active, setActive] = useState(true);
  const readyCalled = useRef(false);

  const signalReady = useCallback(() => {
    if (readyCalled.current) return;
    readyCalled.current = true;
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    let alive = true;
    ensureFonts().then(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  // Without WebGL there is no scene to wait for.
  useEffect(() => {
    if (fontsReady && !webgl) signalReady();
  }, [fontsReady, webgl, signalReady]);

  // The master timeline, scrubbed by scroll through the pinned section.
  useLayoutEffect(() => {
    const chapters = chapterRefs.current;
    chapters.forEach((el) => el && prepareReveal(el));
    // With reduced motion the timeline jumps to its end, so the landing copy is left out of it and stays on screen.
    const tl = buildMasterTimeline(state, {
      landing: reduced ? null : landingRef.current,
      cue: cueRef.current,
      chapters,
      theme: themeRef.current,
    });

    if (reduced) {
      // No scroll-driven motion: show the finished, launched site and every chapter as plain text.
      tl.progress(1);
      return () => tl.kill();
    }

    const indicator = indicatorRef.current;
    const fill = indicator?.querySelector("[data-fill]");
    const buttons = indicator ? [...indicator.querySelectorAll("[data-chapter]")] : [];
    let lastActive = -1;

    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: "bottom bottom",
      // A short scrub: the scene follows the scroll closely (Lenis already smooths the wheel).
      scrub: isMobile ? 0.5 : 0.6,
      animation: tl,
      onUpdate(self) {
        const t = self.progress * TIMELINE_LENGTH;
        state.progress = self.progress;
        if (!indicator) return;
        indicator.style.opacity = t > 2 ? "1" : "0";
        if (fill) fill.style.transform = `scaleY(${self.progress})`;
        let idx = CHAPTERS.findIndex((c) => t >= c.start && t < c.end);
        if (t >= TIMELINE_LENGTH - 0.001) idx = CHAPTERS.length - 1;
        if (idx !== lastActive) {
          lastActive = idx;
          buttons.forEach((b, i) => b.setAttribute("data-active", String(i === idx)));
        }
      },
    });
    stRef.current = st;
    return () => {
      st.kill();
      tl.kill();
      stRef.current = null;
    };
  }, [state, reduced, isMobile]);

  // Opening animation once the loader has gone.
  useEffect(() => {
    if (!started) return;
    const tl = playHeroIntro(state, landingRef.current, { reduced });
    return () => tl.kill();
  }, [started, state, reduced]);

  // Pause rendering when the hero is off screen.
  useEffect(() => {
    const el = sectionRef.current;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Subtle camera parallax from the pointer.
  useEffect(() => {
    if (!finePointer || reduced) return;
    const onMove = (e) => {
      state.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      state.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [finePointer, reduced, state]);

  const jumpTo = useCallback((i) => {
    const st = stRef.current;
    if (!st) return;
    const c = CHAPTERS[i];
    const t = i === CHAPTERS.length - 1 ? TIMELINE_LENGTH : c.start + (c.end - c.start) * 0.35;
    scrollToTarget(st.start + (st.end - st.start) * (t / TIMELINE_LENGTH));
  }, []);

  const height = reduced ? undefined : isMobile ? "760svh" : "1000vh";

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="From idea to a live website"
      className="relative"
      style={{ height }}
    >
      <div
        ref={themeRef}
        className={`${reduced ? "relative h-svh" : "sticky top-0 h-svh"} w-full overflow-hidden`}
        style={{
          "--hero-ink": "#0B1A3C",
          "--hero-ink-soft": "rgba(11,26,60,0.66)",
          "--hero-veil": "#EEEAE0",
        }}
      >
        {/* The 3D studio */}
        <div className="absolute inset-0 bg-paper">
          {webgl && fontsReady && (
            <Suspense fallback={null}>
              <HeroScene state={state} quality={quality} active={active} onReady={signalReady} />
            </Suspense>
          )}
          {!webgl && (
            <div className="absolute inset-0 grid place-items-center">
              <img src="/logo/logic-minds-mark.jpeg" alt="" className="w-40 rounded-3xl opacity-90" />
            </div>
          )}
        </div>

        {/* Soft veils keep the text legible over the scene. The left one follows the theme
            (paper, or navy in the development chapter) and sits behind the story copy. */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[46%] lg:block"
          style={{ background: "linear-gradient(to right, color-mix(in srgb, var(--hero-veil) 70%, transparent) 30%, transparent)" }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]"
          style={{ background: "linear-gradient(to top, color-mix(in srgb, var(--hero-veil) 78%, transparent), transparent)" }}
        />

        {/* Landing */}
        <div ref={landingRef} className="absolute inset-0 z-10 flex flex-col justify-end pb-[9svh] md:pb-[10svh]">
          {/* One column on the left, so the copy never sits on top of the robot and the browser.
              Past 1536px the copy follows the screen edge, not the centred container, because the 3D scene is framed to the screen. */}
          <div className="container-site 2xl:max-w-none 2xl:px-[6.5vw]">
            <div className="max-w-[min(100%,46rem)]">
              <p data-fade className="type-mono mb-5 flex items-center gap-2.5 text-tech">
                <span className="size-2 rounded-full bg-electric anim-live" />
                Logic Minds · Websites · Software · Growth
              </p>
              <RevealText as="h1" text="From idea to a live website." className="type-mega hero-title block max-w-[11ch] text-navy" />
              <p data-fade className="type-lead mt-6 max-w-[34ch] text-ink-soft md:mt-8">
                We design, develop and transform your business with powerful digital solutions.
              </p>
              <div data-fade className="mt-7 flex flex-wrap gap-3">
                <a href="#projects" onClick={(e) => (e.preventDefault(), scrollToTarget("projects"))} className="btn btn-primary">
                  Explore Our Work <ArrowRight className="size-4" />
                </a>
                <a href="#contact" onClick={(e) => (e.preventDefault(), scrollToTarget("contact"))} className="btn btn-ghost bg-paper/80">
                  Build Your Project
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Story chapters, revealed by the master timeline */}
        {!reduced &&
          STORY.map((s, i) => (
            <div
              key={s.kicker}
              ref={(el) => (chapterRefs.current[i] = el)}
              className="invisible pointer-events-none absolute inset-0 z-10 flex flex-col justify-start pt-24 md:justify-end md:pt-0 md:pb-[10svh]"
            >
              <div className="container-site 2xl:max-w-none 2xl:px-[6.5vw]">
                <div className="max-w-[min(100%,34rem)]">
                  <p data-fade className="type-mono mb-4 flex items-center gap-2.5" style={{ color: "var(--hero-ink)" }}>
                    <span className="h-px w-8 bg-electric" />
                    {s.kicker}
                  </p>
                  <RevealText
                    as="h2"
                    text={s.title.toUpperCase()}
                    className="block text-[clamp(1.75rem,0.9rem+2.1vw,3.1rem)] leading-[1.02] font-[720] tracking-[-0.03em] [font-stretch:104%] text-balance"
                    wordClassName="text-[color:var(--hero-ink)]"
                  />
                  <p data-fade className="mt-4 max-w-[38ch] text-[clamp(1rem,0.92rem+0.3vw,1.15rem)] leading-relaxed" style={{ color: "var(--hero-ink-soft)" }}>
                    {s.body}
                  </p>
                  {i === STORY.length - 1 && (
                    <div data-fade className="pointer-events-auto mt-8 flex flex-wrap gap-3">
                      <a href="#contact" onClick={(e) => (e.preventDefault(), scrollToTarget("contact"))} className="btn btn-primary">
                        Let&rsquo;s build your next project <ArrowRight className="size-4" />
                      </a>
                      <a href="#about" onClick={(e) => (e.preventDefault(), scrollToTarget("about"))} className="btn btn-ghost bg-paper/80">
                        Meet Logic Minds
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

        {!reduced && <ChapterIndicator innerRef={indicatorRef} onJump={jumpTo} />}

        {!reduced && (
          <div ref={cueRef} className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
            <span className="type-mono text-ink-soft">Scroll to build</span>
            <span className="relative h-9 w-px overflow-hidden bg-navy/15">
              <span className="anim-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-electric" />
            </span>
          </div>
        )}

        {!reduced && (
          <button
            type="button"
            onClick={() => scrollToTarget("about")}
            className="type-mono absolute right-4 bottom-5 z-20 flex items-center gap-1.5 rounded-full px-3 py-2 transition-colors hover:bg-navy/5 md:right-8"
            style={{ color: "var(--hero-ink-soft)" }}
          >
            Skip intro <ArrowDown className="size-3.5" />
          </button>
        )}
      </div>

      {/* With reduced motion, the build story is told as a plain list. */}
      {reduced && (
        <ol className="container-site grid gap-10 py-20 md:grid-cols-5 md:gap-6">
          {STORY.map((s) => (
            <li key={s.kicker} className="border-t border-line pt-5">
              <p className="type-mono text-tech">{s.kicker}</p>
              <h2 className="type-display-3 mt-3">{s.title}</h2>
              <p className="type-small mt-2 text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
