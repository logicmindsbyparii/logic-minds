import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import Logo from "./Logo";
import { nav } from "../content/site";
import { getLenis, scrollToTarget } from "../lib/scroll";

/** Tracks which section is in the middle of the viewport. */
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const IDS = nav.map((n) => n.id);

export default function Navbar() {
  const active = useActiveSection(IDS);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Hide while scrolling down quickly, show on the way back up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 400 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const lenis = getLenis();
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id) => (e) => {
    e.preventDefault();
    setOpen(false);
    // Let the menu close (and Lenis restart) before scrolling.
    requestAnimationFrame(() => scrollToTarget(id));
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-3 z-50 md:top-4"
        animate={{ y: hidden && !open ? -110 : 0 }}
        transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
      >
        <div className="container-site">
          <div className="flex h-16 items-center justify-between gap-4 rounded-full border border-navy/8 bg-paper pr-2 pl-4 shadow-[0_18px_50px_-28px_rgb(11_26_60/0.45)] md:pl-5">
            <a href="#home" onClick={go("home")} aria-label="Logic Minds by Parii, home">
              <Logo />
            </a>

            <nav aria-label="Main" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {nav.map((item) => {
                  const isActive = active === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={go(item.id)}
                        aria-current={isActive ? "true" : undefined}
                        className={`type-label relative block rounded-full px-4 py-2.5 transition-colors duration-300 ${
                          isActive ? "text-paper" : "text-navy/70 hover:text-navy"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="nav-active"
                            className="absolute inset-0 rounded-full bg-navy"
                            transition={{ type: "spring", stiffness: 420, damping: 36 }}
                          />
                        )}
                        <span className="relative">{item.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <a href="#contact" onClick={go("contact")} className="btn btn-primary hidden !py-3 !text-sm sm:inline-flex">
                Start a project <ArrowRight className="size-4" />
              </a>
              <button
                type="button"
                className="grid size-12 place-items-center rounded-full bg-navy text-paper lg:hidden"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col bg-navy px-6 pt-28 pb-10 text-paper lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
          >
            <nav aria-label="Mobile">
              <ul className="flex flex-col gap-1">
                {nav.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.25, 1, 0.5, 1] }}
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={go(item.id)}
                      className={`flex items-baseline gap-4 py-2 text-[clamp(2.2rem,9vw,3.4rem)] leading-none font-[760] tracking-[-0.04em] ${
                        active === item.id ? "text-electric" : ""
                      }`}
                    >
                      <span className="type-mono text-paper/40">0{i + 1}</span>
                      {item.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.a
              href="#contact"
              onClick={go("contact")}
              className="btn btn-primary mt-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Start a project <ArrowRight className="size-4" />
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
