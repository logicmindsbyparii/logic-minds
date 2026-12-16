import { useLayoutEffect, useRef } from "react";
import { Blocks, Code2, Megaphone, RefreshCw, Target, Wrench } from "lucide-react";
import { Kicker } from "./AboutSection";
import { gsap } from "../lib/scroll";
import { useReducedMotion } from "../hooks/useReducedMotion";

// Each point uses Logic Minds' own words from the original site.
const REASONS = [
  {
    icon: Megaphone,
    title: "Marketing and technology together",
    text: "We bring customers in with social media and marketing, then build the software that serves them.",
  },
  {
    icon: Blocks,
    title: "Custom-built solutions",
    text: "Billing, stock, staff and operations in one system built around how your business already works.",
  },
  {
    icon: Wrench,
    title: "Practical business software",
    text: "We build around how your staff already work, then train them. A system nobody opens isn’t a system.",
  },
  {
    icon: Code2,
    title: "Modern web development",
    text: "Fast, search-friendly websites and online stores that turn visitors into enquiries and orders.",
  },
  {
    icon: Target,
    title: "Business-focused digital solutions",
    text: "Marketing that fills an inbox nobody checks is wasted. We connect campaigns to a CRM so every enquiry gets a reply.",
  },
  {
    icon: RefreshCw,
    title: "Ongoing improvements",
    text: "Monthly reports, fixes and improvements for as long as you need them.",
  },
];

const VERBS = ["We design", "We code", "We develop", "We test", "We launch"];

function Marquee({ reverse = false }) {
  const row = [...VERBS, ...VERBS];
  return (
    <div data-marquee={reverse ? "rev" : "fwd"} className="flex w-max gap-[4vw] whitespace-nowrap will-change-transform">
      {row.map((v, i) => (
        <span key={i} className="flex items-center gap-[4vw]">
          <span className={i % 2 ? "text-transparent [-webkit-text-stroke:1.5px_rgb(238_234_224/0.45)]" : "text-paper"}>{v}.</span>
          <span className="size-[0.22em] rounded-full bg-electric" />
        </span>
      ))}
    </div>
  );
}

export default function WhyUsSection() {
  const root = useRef();
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-marquee='fwd']",
        { xPercent: 0 },
        { xPercent: -30, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 } },
      );
      gsap.fromTo(
        "[data-marquee='rev']",
        { xPercent: -30 },
        { xPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 } },
      );
      gsap.from("[data-why-card]", {
        y: 80,
        rotateX: -12,
        autoAlpha: 0,
        stagger: 0.09,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-why-grid]", start: "top 80%", toggleActions: "play none none reverse" },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section ref={root} id="why" aria-labelledby="why-title" className="grain relative overflow-hidden bg-navy py-24 text-paper md:py-36">
      <div className="type-mega space-y-2 select-none" aria-hidden>
        <Marquee />
        <Marquee reverse />
      </div>

      <div className="container-site mt-20 md:mt-28">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Kicker light>Why Logic Minds</Kicker>
            <h2 id="why-title" className="type-display-1 mt-6 max-w-[13ch] uppercase">
              One team from first like to final invoice.
            </h2>
          </div>
          <blockquote className="border-l-2 border-electric pl-6 lg:col-span-5">
            <p className="type-serif text-[clamp(1.15rem,1rem+0.6vw,1.5rem)] leading-snug text-paper/85">
              &ldquo;Our own social media team works out of Logic Minds Social, a system we built. We fix what we feel.&rdquo;
            </p>
            <footer className="type-mono mt-4 text-paper/50">We run on what we build</footer>
          </blockquote>
        </div>

        <ul data-why-grid className="mt-14 grid gap-4 [perspective:1200px] sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {REASONS.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              data-why-card
              onPointerMove={onMove}
              className="group relative overflow-hidden rounded-[1.5rem] border border-paper/10 bg-[#0F2148] p-7 transition-colors duration-500 hover:border-electric/60 md:p-9"
            >
              <span
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: "radial-gradient(420px circle at var(--mx) var(--my), rgb(35 64 255 / 0.22), transparent 60%)" }}
                aria-hidden
              />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-paper/8 text-paper transition-colors duration-500 group-hover:bg-electric">
                    <Icon className="size-5" />
                  </span>
                  <span className="type-mono text-paper/35">0{i + 1}</span>
                </div>
                <h3 className="type-display-3 mt-10">{title}</h3>
                <p className="mt-3 text-paper/65">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
