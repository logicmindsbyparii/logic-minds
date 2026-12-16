import { ArrowRight, ArrowUpRight } from "lucide-react";
import { scrollToTarget } from "../lib/scroll";

/**
 * Pill button. `to` scrolls to a section id; `href` links out (new tab when external).
 * variant: primary | ghost | light | outline-light
 */
export default function Button({ to, href, variant = "primary", icon = "arrow", children, className = "", ...rest }) {
  const Icon = icon === "external" ? ArrowUpRight : icon === "arrow" ? ArrowRight : null;
  const cls = `btn btn-${variant} group ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      {Icon && <Icon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />}
    </>
  );
  if (to) {
    return (
      <a
        href={`#${to}`}
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget(to);
        }}
        className={cls}
        {...rest}
      >
        {inner}
      </a>
    );
  }
  if (href) {
    const external = /^https?:/.test(href);
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <button className={cls} {...rest}>
      {inner}
    </button>
  );
}
