import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { Kicker } from "./AboutSection";
import { projects } from "../content/projects";
import { gsap, ScrollTrigger, getLenis } from "../lib/scroll";
import { useFinePointer, useReducedMotion } from "../hooks/useReducedMotion";
import { LMP_DOT, LMP_LETTERS } from "../lib/lmp";

// Filters come from the projects themselves, so no filter is ever empty.
const KINDS = ["All", ...new Set(projects.map((p) => p.kind))];
const withImages = projects.filter((p) => p.image);

/** Browser-window frame used for every project preview. */
function BrowserFrame({ project, className = "", eager = false }) {
  return (
    <div className={`overflow-hidden rounded-[1.1rem] bg-navy shadow-[0_40px_80px_-40px_rgb(11_26_60/0.6)] ${className}`}>
      <div className="flex h-8 items-center gap-1.5 px-3.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`size-2 rounded-full ${i ? "bg-neutral/40" : "bg-neutral"}`} />
        ))}
        <span className="mx-auto max-w-[60%] truncate rounded-full bg-paper/10 px-4 py-0.5 font-mono text-[0.62rem] text-paper/70">
          {project.liveUrl ? project.liveUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") : project.slug}
        </span>
      </div>
      {project.image ? (
        <img
          src={project.image}
          alt={`${project.name} website, built by Logic Minds`}
          loading={eager ? "eager" : "lazy"}
          className="aspect-[16/10] w-full bg-paper object-cover object-top"
        />
      ) : (
        <ProjectPlaceholder project={project} />
      )}
    </div>
  );
}

/** For projects without a screenshot: a typographic card, never a stand-in image. */
function ProjectPlaceholder({ project }) {
  return (
    <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-[linear-gradient(150deg,#0D4C7E,#0B1A3C)] p-[6%] text-paper">
      <svg viewBox="95 95 310 310" className="pointer-events-none absolute -right-[12%] -bottom-[20%] w-[60%] text-paper/[0.06]" aria-hidden>
        <path d={LMP_LETTERS} fill="currentColor" fillRule="evenodd" />
        <path d={LMP_DOT} fill="currentColor" />
      </svg>
      <p className="type-mono text-paper/60">
        {project.industry} · {project.kind}
      </p>
      <div>
        <p className="text-[clamp(1.4rem,3.2vw,2.4rem)] leading-[1] font-[760] tracking-[-0.035em]">{project.name}</p>
        <p className="type-serif mt-2 text-[clamp(0.95rem,1.4vw,1.15rem)] text-paper/75">{project.tagline}</p>
      </div>
    </div>
  );
}

function ProjectModal({ project, onClose }) {
  const closeRef = useRef();
  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    const prev = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-navy/60 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        className="relative max-h-[92svh] w-full max-w-5xl overflow-y-auto rounded-[1.75rem] bg-paper p-5 sm:p-8"
        data-lenis-prevent
        initial={{ y: 60, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.55, ease: [0.25, 1, 0.5, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-navy text-paper transition-colors hover:bg-electric"
        >
          <X className="size-5" />
        </button>
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <BrowserFrame project={project} eager />
          </div>
          <div className="flex flex-col lg:col-span-5">
            <p className="type-mono text-tech">
              {project.industry} · {project.kind}
            </p>
            <h3 id="project-dialog-title" className="type-display-2 mt-3 pr-12">
              {project.name}
            </h3>
            <p className="type-serif mt-3 text-[1.2rem] text-ink-soft">{project.tagline}</p>
            <p className="mt-5">{project.summary}</p>
            <div className="mt-6">
              <p className="type-mono text-ink-soft">Services delivered</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.services.map((s) => (
                  <li key={s} className="type-label rounded-full border border-navy/15 px-3.5 py-2">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn btn-primary mt-8 self-start">
                Visit live website <ArrowUpRight className="size-4" />
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Pinned horizontal rail of the projects with real screens; cards turn like pages as they pass. */
function FeaturedRail({ onOpen }) {
  const wrap = useRef();
  const track = useRef();
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    // Only on wide landscape screens: on a tall portrait tablet the pinned rail left a large empty gap.
    mm.add("(min-width: 1024px) and (orientation: landscape)", () => {
      const cards = gsap.utils.toArray(track.current.querySelectorAll("[data-card]"));
      const distance = () => track.current.scrollWidth - window.innerWidth;
      const tween = gsap.to(track.current, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: wrap.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate() {
            const mid = window.innerWidth / 2;
            cards.forEach((c) => {
              const r = c.getBoundingClientRect();
              const d = (r.left + r.width / 2 - mid) / mid;
              const k = gsap.utils.clamp(-1.4, 1.4, d);
              c.style.transform = `perspective(1400px) rotateY(${k * -18}deg) translateZ(${-Math.abs(k) * 120}px)`;
              c.style.opacity = String(1 - Math.min(0.45, Math.abs(k) * 0.3));
            });
          },
        },
      });
      return () => tween.scrollTrigger?.kill();
    });
    return () => mm.revert();
  }, [reduced]);

  return (
    <div ref={wrap} className="relative overflow-hidden lg:portrait:mt-12 rail:flex rail:h-svh rail:flex-col rail:justify-center">
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-[clamp(1.1rem,4vw,3.5rem)] pb-6 will-change-transform rail:snap-none rail:gap-10 rail:overflow-visible rail:pr-[20vw] rail:pl-[clamp(1.1rem,4vw,3.5rem)]"
      >
        <div className="hidden shrink-0 flex-col justify-center rail:flex rail:w-[26vw]">
          <p className="type-mono text-tech">Live client sites</p>
          <p className="type-display-2 mt-4 max-w-[12ch]">Real screens from real launches.</p>
          <p className="mt-4 max-w-[30ch] text-ink-soft">Scroll to move through them. Open any project for the details.</p>
        </div>
        {withImages.map((p, i) => (
          <article
            key={p.slug}
            data-card
            className="w-[82vw] shrink-0 snap-center sm:w-[60vw] rail:w-[46vw] rail:xl:w-[40vw]"
            style={{ transformOrigin: "center" }}
          >
            <button
              type="button"
              data-cursor="View"
              onClick={() => onOpen(p)}
              className="group block w-full text-left"
              aria-label={`Open ${p.name} project details`}
            >
              <BrowserFrame project={p} className="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-2" />
            </button>
            <div className="mt-5 flex items-start justify-between gap-4">
              <div>
                <p className="type-mono text-ink-soft">
                  {String(i + 1).padStart(2, "0")} · {p.industry}
                </p>
                <h3 className="type-display-3 mt-2">{p.name}</h3>
                <p className="type-small mt-1 text-ink-soft">{p.tagline}</p>
              </div>
              {p.liveUrl && (
                <a
                  href={p.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="grid size-12 shrink-0 place-items-center rounded-full border border-navy/20 transition-colors hover:border-electric hover:bg-electric hover:text-paper"
                  aria-label={`Visit ${p.name} live website`}
                >
                  <ArrowUpRight className="size-5" />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/** Every project, filterable, with a floating preview that follows the pointer on desktop. */
function ProjectIndex({ onOpen }) {
  const [kind, setKind] = useState("All");
  const [hover, setHover] = useState(null);
  const preview = useRef();
  const fine = useFinePointer();
  const list = useMemo(() => (kind === "All" ? projects : projects.filter((p) => p.kind === kind)), [kind]);

  useEffect(() => {
    if (!fine) return;
    const xTo = gsap.quickTo(preview.current, "x", { duration: 0.6, ease: "power3.out" });
    const yTo = gsap.quickTo(preview.current, "y", { duration: 0.6, ease: "power3.out" });
    const onMove = (e) => {
      xTo(e.clientX + 28);
      yTo(e.clientY - 120);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine]);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [kind]);

  return (
    <div className="container-site pt-16 pb-24 md:pt-24 md:pb-36">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
        <h3 className="type-display-2">
          All projects <span className="align-top font-mono text-[0.4em] text-electric">{projects.length}</span>
        </h3>
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`type-label relative rounded-full px-4 py-2.5 transition-colors duration-300 ${kind === k ? "text-paper" : "border border-navy/15 hover:border-navy"}`}
            >
              {kind === k && <motion.span layoutId="kind-pill" className="absolute inset-0 rounded-full bg-navy" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <span className="relative">{k}</span>
            </button>
          ))}
        </div>
      </div>

      <ul onPointerLeave={() => setHover(null)}>
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((p, i) => (
            <motion.li
              key={p.slug}
              id={`project-${p.slug}`}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1], delay: Math.min(i, 8) * 0.025 }}
              className="scroll-mt-32 border-b border-line"
            >
              <button
                type="button"
                onClick={() => onOpen(p)}
                onPointerEnter={() => setHover(p)}
                onFocus={() => setHover(null)}
                data-cursor="Open"
                className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-1 py-6 text-left md:grid-cols-[3rem_1.4fr_1fr_1fr_auto] md:py-7"
              >
                <span className="type-mono text-ink-soft">{String(projects.indexOf(p) + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block text-[clamp(1.3rem,1rem+1.2vw,2.1rem)] leading-tight font-[720] tracking-[-0.03em] transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2 group-hover:text-electric">
                    {p.name}
                  </span>
                  <span className="type-small block text-ink-soft md:hidden">
                    {p.industry} · {p.kind}
                  </span>
                </span>
                <span className="type-small hidden text-ink-soft md:block">{p.industry}</span>
                <span className="type-small hidden text-ink-soft md:block">{p.services.join(" · ")}</span>
                <span className="flex items-center gap-3">
                  <span className="type-label hidden rounded-full border border-navy/15 px-3 py-1.5 lg:inline">{p.kind}</span>
                  <span className="grid size-10 place-items-center rounded-full bg-navy/5 transition-colors duration-300 group-hover:bg-electric group-hover:text-paper">
                    <ArrowUpRight className="size-4" />
                  </span>
                </span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {fine && (
        <div ref={preview} className="pointer-events-none fixed top-0 left-0 z-[55] hidden w-[22rem] md:block" aria-hidden>
          <AnimatePresence>
            {hover && (
              <motion.div
                key={hover.slug}
                initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
              >
                <BrowserFrame project={hover} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export default function ProjectsSection() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <section id="projects" aria-labelledby="projects-title" className="relative bg-paper">
      <div className="container-site pt-24 md:pt-36">
        <div className="grid gap-8 pb-12 lg:grid-cols-12 lg:items-end lg:pb-4">
          <div className="lg:col-span-8">
            <div data-reveal>
              <Kicker>Our projects</Kicker>
            </div>
            <h2 id="projects-title" data-reveal className="type-display-1 mt-6 max-w-[16ch] uppercase">
              Real businesses, running on our work today.
            </h2>
          </div>
          <p data-reveal className="type-lead text-ink-soft lg:col-span-4">
            Travel, retail, consulting and food: websites and online stores for real businesses, live today.
          </p>
        </div>
      </div>

      <FeaturedRail onOpen={setOpen} />
      <ProjectIndex onOpen={setOpen} />

      <AnimatePresence>{open && <ProjectModal project={open} onClose={close} />}</AnimatePresence>
    </section>
  );
}
