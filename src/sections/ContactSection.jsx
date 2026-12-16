import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, CircleAlert, Copy, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import LazyCanvas from "../components/LazyCanvas";
import { scenes } from "../three/scenes";
import LocalTime from "../components/LocalTime";
import { Kicker } from "./AboutSection";
import { hasPhone, hasWhatsApp, site, socialLinks } from "../content/site";

// Fields and options from the original site's contact form.
const NEEDS = ["Social media", "Digital marketing", "Website", "CRM", "ERP", "Hospital system", "Mobile app", "Not sure yet"];
const BUDGETS = ["Not sure yet", "Under ₹50k", "₹50k – 2 lakh", "₹2 – 5 lakh", "₹5 lakh +"];
const NEXT = [
  { title: "You send a message", text: "A few lines about your business is enough." },
  { title: "We call you", text: "A short call to understand what you need." },
  { title: "You get a plan", text: "Scope, timeline and price, in writing." },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  const c = v.contact.trim();
  const digits = c.replace(/\D/g, "");
  if (!c) e.contact = "Please add a phone number or email so we can reply.";
  else if (!EMAIL_RE.test(c) && !(digits.length >= 10 && digits.length <= 13 && /^[+\d\s()-]+$/.test(c)))
    e.contact = "That doesn’t look like a phone number or email address.";
  if (v.message.trim().length < 10) e.message = "Tell us a little more: at least a sentence about your business.";
  return e;
}

function compose(v) {
  return [
    `Hi Logic Minds, I'm ${v.name.trim()}.`,
    `Looking for: ${v.needs.length ? v.needs.join(", ") : "not sure yet"}`,
    `Budget: ${v.budget}`,
    "",
    v.message.trim(),
    "",
    `Reach me at: ${v.contact.trim()}`,
  ].join("\n");
}

const field =
  "mt-2 w-full rounded-xl border bg-[#F6F3EC] px-4 py-3.5 text-[1rem] text-navy placeholder:text-ink-soft/60 transition-[border-color,box-shadow,background-color] duration-200 focus:bg-paper focus:outline-none focus:ring-4 focus:ring-electric/15";
const chip =
  "type-label inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-navy/12 px-3.5 py-2 transition-colors duration-200 hover:border-navy/40 has-[:checked]:border-electric has-[:checked]:bg-electric has-[:checked]:text-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-electric";

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="type-label">
        {label}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="type-small mt-2 flex items-center gap-1.5 text-electric"
          >
            <CircleAlert className="size-4 shrink-0" /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function ContactForm() {
  const uid = useId();
  const id = (n) => `${uid}-${n}`;
  const [values, setValues] = useState({ name: "", contact: "", needs: [], message: "", budget: BUDGETS[0] });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const [handoff, setHandoff] = useState(null); // { via, text }
  const [copied, setCopied] = useState(false);

  const set = (k) => (e) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched) setErrors(validate(next));
  };
  const toggleNeed = (n) =>
    setValues((v) => ({ ...v, needs: v.needs.includes(n) ? v.needs.filter((x) => x !== n) : [...v.needs, n] }));

  const submit = (via) => (e) => {
    e.preventDefault();
    setTouched(true);
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(id(Object.keys(found)[0]))?.focus();
      return;
    }
    const text = compose(values);
    if (via === "whatsapp") {
      window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    } else {
      const subject = `New enquiry from ${values.name.trim()}`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    }
    setHandoff({ via, text });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(handoff.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (handoff) {
    return (
      <div role="status" className="flex h-full flex-col justify-center py-6">
        <span className="grid size-14 place-items-center rounded-full bg-electric text-paper">
          <Check className="size-7" strokeWidth={2.5} />
        </span>
        <h3 className="type-display-3 mt-6">
          {handoff.via === "whatsapp" ? "Your message is ready in WhatsApp" : "Your message is ready in your email app"}
        </h3>
        <p className="mt-3 max-w-[44ch] text-ink-soft">
          It hasn&rsquo;t been sent yet: press send there and it reaches the team. If nothing opened, copy the message and
          email it to{" "}
          <a href={`mailto:${site.email}`} className="link-underline font-[640] text-electric">
            {site.email}
          </a>
          .
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={copy} className="btn btn-ghost">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Copy message"}
          </button>
          <button type="button" onClick={() => setHandoff(null)} className="btn btn-ghost">
            Edit message
          </button>
        </div>
      </div>
    );
  }

  const describedBy = (k) => (errors[k] ? `${id(k)}-error` : undefined);
  const border = (k) => (errors[k] ? "border-electric" : "border-transparent");

  return (
    <form noValidate onSubmit={submit("email")}>
      <h3 className="type-display-3">Send us a message</h3>
      <p className="type-small mt-1.5 text-ink-soft">Takes about a minute. Fields marked * are required.</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Field id={id("name")} label="Your name *" error={errors.name}>
          <input
            id={id("name")}
            name="name"
            autoComplete="name"
            placeholder="Full name"
            value={values.name}
            onChange={set("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy("name")}
            className={`${field} ${border("name")}`}
          />
        </Field>
        <Field id={id("contact")} label="Phone or email *" error={errors.contact}>
          <input
            id={id("contact")}
            name="contact"
            autoComplete="email"
            placeholder="So we can reply"
            value={values.contact}
            onChange={set("contact")}
            aria-invalid={Boolean(errors.contact)}
            aria-describedby={describedBy("contact")}
            className={`${field} ${border("contact")}`}
          />
        </Field>
      </div>

      <fieldset className="mt-7">
        <legend className="type-label">What do you need?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {NEEDS.map((n) => (
            <label key={n} className={chip}>
              <input type="checkbox" className="sr-only" checked={values.needs.includes(n)} onChange={() => toggleNeed(n)} />
              {n}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-7">
        <Field id={id("message")} label="Tell us about your business *" error={errors.message}>
          <textarea
            id={id("message")}
            name="message"
            rows={4}
            placeholder="What you do, what isn't working yet, and any deadline."
            value={values.message}
            onChange={set("message")}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={describedBy("message")}
            className={`${field} resize-y ${border("message")}`}
            data-lenis-prevent
          />
        </Field>
      </div>

      <fieldset className="mt-7">
        <legend className="type-label">Budget</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {BUDGETS.map((b) => (
            <label key={b} className={chip}>
              <input
                type="radio"
                name="budget"
                className="sr-only"
                checked={values.budget === b}
                onChange={() => setValues((v) => ({ ...v, budget: b }))}
              />
              {b}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-9 flex flex-wrap items-center gap-3 border-t border-line pt-7">
        <button type="submit" className="btn btn-primary">
          <Mail className="size-4" /> Send by email
        </button>
        {hasWhatsApp && (
          <button type="button" onClick={submit("whatsapp")} className="btn btn-ghost">
            <MessageCircle className="size-4" /> Send on WhatsApp
          </button>
        )}
        <p className="type-small w-full text-ink-soft">
          Your message opens, already written, in your email app{hasWhatsApp ? " or WhatsApp" : ""}. You send it from there.
        </p>
      </div>
    </form>
  );
}

export default function ContactSection() {
  const channels = [
    { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
    hasWhatsApp && { icon: MessageCircle, label: "WhatsApp", value: "Chat with the team", href: `https://wa.me/${site.whatsapp}` },
    hasPhone && { icon: Phone, label: "Call", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    { icon: MapPin, label: "Visit", value: site.address, href: site.mapUrl },
  ].filter(Boolean);

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative bg-paper py-24 md:py-36">
      <div className="container-site">
        <div className="grid gap-8 pb-12 lg:grid-cols-12 lg:items-end md:pb-16">
          <div className="lg:col-span-8">
            <div data-reveal>
              <Kicker>Contact</Kicker>
            </div>
            <h2 id="contact-title" data-reveal className="type-display-1 mt-6 max-w-[12ch] uppercase">
              Let&rsquo;s build something powerful.
            </h2>
          </div>
          <p data-reveal className="type-lead text-ink-soft lg:col-span-4">
            Tell us where you&rsquo;re stuck. We&rsquo;ll reply with questions, a plan and a price range.
          </p>
        </div>

        <div className="grid overflow-hidden rounded-[2rem] bg-[#F6F3EC] shadow-[0_50px_100px_-50px_rgb(11_26_60/0.45)] ring-1 ring-navy/5 lg:grid-cols-12">
          {/* Brand panel */}
          <div className="grain relative isolate overflow-hidden bg-navy p-7 text-paper sm:p-10 lg:col-span-5 lg:p-12">
            {/* Only on large screens: on phones the logo would sit on top of the text. */}
            <LazyCanvas id="contact" load={scenes.contact} placeholder={false} className="pointer-events-none absolute -right-24 -bottom-24 -z-10 hidden size-[28rem] opacity-90 lg:block" />
            <LocalTime light />

            <ul className="mt-10 divide-y divide-paper/12 border-y border-paper/12">
              {channels.map(({ icon: Icon, label, value, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noreferrer" : undefined}
                    className="group flex items-center gap-4 py-4"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-paper/10 ring-1 ring-paper/15 transition-colors duration-300 group-hover:bg-electric">
                      <Icon className="size-[1.1rem]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.8rem] text-paper/60">{label}</span>
                      {/* Long values (the email) wrap after the @ on narrow screens instead of being cut off. */}
                      <span className="block font-[600] [overflow-wrap:anywhere]">
                        {value.includes("@") ? (
                          <>
                            {value.split("@")[0]}@<wbr />
                            {value.split("@")[1]}
                          </>
                        ) : (
                          value
                        )}
                      </span>
                    </span>
                    <ArrowRight className="size-5 text-paper/50 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-paper" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <h3 className="type-mono text-paper/60">What happens next</h3>
              <ol className="mt-5 space-y-4">
                {NEXT.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-paper/30 font-mono text-[0.75rem]">{i + 1}</span>
                    <span>
                      <span className="block font-[620]">{s.title}</span>
                      <span className="type-small block text-paper/65">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {socialLinks.length > 0 && (
              <ul className="mt-10 flex flex-wrap gap-2">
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

          {/* Form */}
          <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
