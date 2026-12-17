import LazyCanvas from "../components/LazyCanvas";
import { scenes } from "../three/scenes";
import { principles, sides } from "../content/services";
import { site } from "../content/site";

function Kicker({ children, light = false }) {
  return (
    <p className={`type-mono flex items-center gap-3 ${light ? "text-paper/60" : "text-tech"}`}>
      <span className="h-px w-8 bg-electric" />
      {children}
    </p>
  );
}

export { Kicker };

export default function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-hidden bg-paper py-24 md:py-36">
      <div className="container-site">
        <div data-reveal>
          <Kicker>About Logic Minds</Kicker>
        </div>
        <h2 id="about-title" data-reveal className="type-display-1 mt-6 max-w-[14ch] uppercase">
          Marketers and engineers, one team.
        </h2>

        <div className="mt-14 grid items-center gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p data-reveal className="type-lead text-navy">
              Logic Minds is a team in {site.city.split(",")[0]} that handles social media and digital marketing, and builds
              CRMs, ERPs, hospital systems and apps. Founders and owners work directly with us, from the first call onwards.
            </p>
            <p data-reveal className="mt-6 text-ink-soft">
              We bring customers in with social media and marketing, then build the software that serves them. Take one side
              or both: the campaigns and the systems are planned together, so every enquiry lands somewhere it gets answered.
            </p>

            <dl className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {Object.entries(sides).map(([key, side]) => (
                <div key={key} data-reveal className="bg-paper p-6">
                  <dt className="flex items-center gap-2.5 font-[700]">
                    <span className={`size-2.5 rounded-full ${key === "growth" ? "bg-tech" : "bg-electric"}`} />
                    {side.name}
                  </dt>
                  <dd className="type-small mt-2 text-ink-soft">{side.line}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-line bg-[radial-gradient(70%_60%_at_50%_45%,#F6F3EC,#EEEAE0)]">
              <LazyCanvas id="about" load={scenes.about} className="absolute inset-0" />
              <p className="type-mono pointer-events-none absolute bottom-5 left-6 text-ink-soft">
                Growth and systems, connected through one team
              </p>
            </div>
          </div>
        </div>

        {/* Founder and principles */}
        <div className="mt-24 grid gap-12 md:mt-36 lg:grid-cols-12 lg:gap-10">
          <figure data-reveal className="lg:col-span-4">
            <div className="overflow-hidden rounded-[1.75rem] bg-neutral">
              <img
                src="/team/founder.jpeg"
                alt="The founder of Logic Minds at a business networking meeting"
                loading="lazy"
                // One retry if the first request fails (a dropped connection would otherwise leave a broken image).
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.retried) return;
                  img.dataset.retried = "1";
                  img.src = `/team/founder.jpeg?retry=${Date.now()}`;
                }}
                width="853"
                height="1280"
                className="aspect-[4/5] w-full object-cover object-bottom transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] hover:scale-[1.03]"
              />
            </div>
            <figcaption className="mt-4 flex items-baseline justify-between gap-4">
              <span className="font-[680]">Founder</span>
              <span className="type-small text-ink-soft">{site.byline}</span>
            </figcaption>
          </figure>

          <div className="lg:col-span-7 lg:col-start-6">
            <h3 data-reveal className="type-display-2">What we believe</h3>
            <ol className="mt-10">
              {principles.map((p, i) => (
                <li key={p.name} data-reveal className="group grid gap-3 border-t border-line py-8 sm:grid-cols-[4rem_1fr]">
                  <span className="type-mono pt-1.5 text-electric">0{i + 1}</span>
                  <div>
                    <h4 className="type-display-3 transition-colors duration-300 group-hover:text-electric">{p.name}</h4>
                    <p className="mt-3 max-w-[52ch] text-ink-soft">{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
