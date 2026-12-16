import { ArrowUp, ArrowUpRight } from "lucide-react";
import LocalTime from "./LocalTime";
import { nav, site, socialLinks } from "../content/site";
import { services, sides } from "../content/services";
import { scrollToTarget } from "../lib/scroll";

const go = (id) => (e) => {
  e.preventDefault();
  scrollToTarget(id);
};

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="grain relative overflow-hidden bg-navy text-paper">
      <div className="container-site">
        <div className="grid gap-10 border-b border-paper/10 py-16 md:py-24 lg:grid-cols-12">
          <p className="type-display-1 max-w-[12ch] lg:col-span-7">From first like to final invoice.</p>
          <div className="flex flex-col justify-end gap-6 md:max-w-xl lg:col-span-5 lg:max-w-none">
            <LocalTime light />
            <a
              href={`mailto:${site.email}`}
              className="group flex items-center justify-between gap-4 border-b border-paper/25 pb-4 text-[clamp(1.05rem,0.5rem+2.6vw,2.2rem)] font-[680] lg:text-[clamp(1.3rem,-0.4rem+2.4vw,1.8rem)] tracking-[-0.02em] transition-colors hover:border-electric"
            >
              <span className="min-w-0 truncate">{site.email}</span>
              <ArrowUpRight className="size-7 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </a>
            <a href="#contact" onClick={go("contact")} className="btn btn-primary self-start">
              Start a project
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-14 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-4">
            <img
              src="/logo/logic-minds-lockup.jpeg"
              alt="Logic Minds by Parii"
              loading="lazy"
              className="w-56 rounded-2xl"
            />
            <p className="type-small mt-6 max-w-[32ch] text-paper/60">
              Social media, digital marketing and custom software for businesses across India.
            </p>
            {socialLinks.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {socialLinks.map((s) => (
                  <li key={s.label}>
                    <a href={s.url} target="_blank" rel="noreferrer" className="type-label inline-block rounded-full border border-paper/20 px-3.5 py-1.5 hover:border-paper">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {Object.entries(sides).map(([side, info]) => (
            <nav key={side} aria-label={`${info.name} services`} className="lg:col-span-3">
              <h2 className="type-mono flex items-center gap-2 text-paper/50">
                <span className={`size-2 rounded-full ${side === "growth" ? "bg-[#8DB6DA]" : "bg-electric"}`} />
                {info.name}
              </h2>
              <ul className="type-small mt-5 space-y-3">
                {services
                  .filter((s) => s.side === side)
                  .map((s) => (
                    <li key={s.slug}>
                      <a href={`#${s.slug}`} onClick={go(s.slug)} className="text-paper/75 transition-colors hover:text-paper">
                        {s.name}
                      </a>
                    </li>
                  ))}
              </ul>
            </nav>
          ))}

          <nav aria-label="Studio" className="lg:col-span-2">
            <h2 className="type-mono text-paper/50">Studio</h2>
            <ul className="type-small mt-5 space-y-3">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} onClick={go(n.id)} className="text-paper/75 transition-colors hover:text-paper">
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={site.mapUrl} target="_blank" rel="noreferrer" className="text-paper/75 transition-colors hover:text-paper">
                  {site.city}
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div className="relative border-t border-paper/10 bg-navy">
        <div className="container-site type-small flex flex-wrap items-center justify-between gap-4 py-6 text-paper/55">
          <p>
            © {year} {site.byline}. Made in {site.city.split(",")[0]}.
          </p>
          <button type="button" onClick={() => scrollToTarget(0)} className="flex items-center gap-2 transition-colors hover:text-paper">
            Back to top <ArrowUp className="size-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
