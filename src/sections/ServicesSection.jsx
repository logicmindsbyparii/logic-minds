import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Minus, Plus } from "lucide-react";
import LazyCanvas from "../components/LazyCanvas";
import { scenes } from "../three/scenes";
import { Kicker } from "./AboutSection";
import { services, sides } from "../content/services";
import { getProject } from "../content/projects";
import { useMediaQuery } from "../hooks/useReducedMotion";
import { scrollToTarget } from "../lib/scroll";

const GROUPS = ["growth", "systems"];

function ServiceBlock({ service, index, active, onRef }) {
  const [open, setOpen] = useState(false);
  const proof = service.proof.map(getProject).filter(Boolean);
  const id = `service-${service.slug}`;
  return (
    <article
      ref={onRef}
      id={service.slug}
      data-index={index}
      aria-labelledby={`${id}-title`}
      className="flex min-h-[62svh] flex-col justify-center py-10 lg:min-h-[78svh]"
    >
      <div className={`transition-opacity duration-500 ${active ? "opacity-100" : "lg:opacity-35"}`}>
        <p className="type-mono flex items-center gap-3 text-tech">
          <span className="text-electric">{String(index + 1).padStart(2, "0")}</span>
          <span className="h-px w-6 bg-navy/25" />
          {sides[service.side].name}
        </p>
        <h3 id={`${id}-title`} className="type-display-2 mt-4 max-w-[14ch]">
          {service.name}
        </h3>
        <p className="type-lead mt-5 max-w-[40ch] text-ink-soft">{service.summary}</p>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Includes">
          {service.includes.slice(0, 3).map((f) => (
            <li key={f} className="type-label rounded-full border border-navy/15 px-3.5 py-2">
              {f}
            </li>
          ))}
          {service.includes.length > 3 && (
            <li className="type-label rounded-full px-2 py-2 text-ink-soft">+{service.includes.length - 3} more</li>
          )}
        </ul>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={`${id}-more`}
          className="group mt-8 inline-flex items-center gap-3 font-[640]"
        >
          <span className="grid size-10 place-items-center rounded-full bg-navy text-paper transition-colors duration-300 group-hover:bg-electric">
            {open ? <Minus className="size-4" /> : <Plus className="size-4" />}
          </span>
          {open ? "Show less" : "Learn more"}
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={`${id}-more`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-6 max-w-[34rem] rounded-2xl border border-line bg-[#F6F3EC] p-6">
                <p className="type-mono text-tech">What&rsquo;s included</p>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {service.includes.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-[0.98rem]">
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-electric text-paper">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                {proof.length > 0 && (
                  <p className="type-small mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-5">
                    <span className="text-ink-soft">Seen in</span>
                    {proof.map((p) => (
                      <a
                        key={p.slug}
                        href={`#project-${p.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToTarget(`project-${p.slug}`, { offset: -120 });
                        }}
                        className="link-underline font-[650] text-electric"
                      >
                        {p.name}
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </article>
  );
}

export default function ServicesSection() {
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const blocks = useRef([]);
  const wide = useMediaQuery("(min-width: 1024px)");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const i = Number(e.target.dataset.index);
          activeRef.current = i;
          setActive(i);
        });
      },
      // Below lg the sticky visual covers the top half of the screen, so the text being
      // read sits lower: watch a band in the lower part of the screen there.
      { rootMargin: wide ? "-45% 0px -45% 0px" : "-64% 0px -31% 0px" },
    );
    blocks.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [wide]);

  return (
    <section id="services" aria-labelledby="services-title" className="relative bg-paper pt-24 md:pt-36">
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div data-reveal>
              <Kicker>Our services</Kicker>
            </div>
            <h2 id="services-title" data-reveal className="type-display-1 mt-6 max-w-[13ch] uppercase">
              Growth and systems, one team.
            </h2>
          </div>
          <p data-reveal className="type-lead text-ink-soft lg:col-span-5">
            We bring customers in with social media and marketing, then build the software that serves them. Take one side
            or both.
          </p>
        </div>

        <div className="mt-10 grid lg:mt-20 lg:grid-cols-12 lg:gap-10">
          {/* Sticky 3D visual */}
          <div className="sticky top-20 z-10 -mx-[clamp(1.1rem,4vw,3.5rem)] h-[40svh] border-b border-line bg-paper lg:top-24 lg:order-2 lg:col-span-7 lg:mx-0 lg:h-[calc(100svh-8rem)] lg:border-0 lg:bg-transparent">
            <div className="relative h-full overflow-hidden lg:rounded-[2rem] lg:border lg:border-line lg:bg-[radial-gradient(70%_60%_at_50%_45%,#F6F3EC,#EEEAE0)]">
              <LazyCanvas id="services" load={scenes.services} className="absolute inset-0" activeRef={activeRef} />
              <div className="pointer-events-none absolute inset-x-5 bottom-4 flex items-center justify-between lg:inset-x-7 lg:bottom-6">
                <p className="type-mono text-ink-soft">
                  <span className="text-electric">{String(active + 1).padStart(2, "0")}</span> / 07 · {services[active].name}
                </p>
                <div className="hidden gap-1.5 sm:flex" aria-hidden>
                  {services.map((s, i) => (
                    <span key={s.slug} className={`h-1 rounded-full transition-all duration-500 ${i === active ? "w-6 bg-electric" : "w-1.5 bg-navy/20"}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* The list */}
          <div className="lg:order-1 lg:col-span-5">
            {GROUPS.map((side) => (
              <div key={side} className="pt-10 first:pt-4 lg:pt-16">
                <div className="flex items-center gap-4 border-b border-line pb-4">
                  <span className={`size-3 rounded-full ${side === "growth" ? "bg-tech" : "bg-electric"}`} />
                  <h3 className="type-display-3 uppercase">{sides[side].name}</h3>
                  <span className="type-small ml-auto text-right text-ink-soft">{sides[side].line}</span>
                </div>
                {services
                  .filter((s) => s.side === side)
                  .map((s) => {
                    const i = services.indexOf(s);
                    return (
                      <ServiceBlock
                        key={s.slug}
                        service={s}
                        index={i}
                        active={active === i}
                        onRef={(el) => (blocks.current[i] = el)}
                      />
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
