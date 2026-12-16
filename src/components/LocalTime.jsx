import { useEffect, useState } from "react";
import { site } from "../content/site";

/** The time in Surat now, and whether the studio is open (India time, hours from site.js). */
export default function LocalTime({ light = false }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    weekday: "short",
  }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t)?.value ?? "";
  const h24 = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hour12: false }).format(now),
  );
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const open = site.hours.days.includes(day) && h24 >= site.hours.open && h24 < site.hours.close;
  return (
    <p className={`type-mono flex flex-wrap items-center gap-x-3 gap-y-1 ${light ? "text-paper/70" : "text-ink-soft"}`}>
      <span className={`size-2 rounded-full ${open ? "bg-electric anim-live" : "bg-neutral"}`} />
      <span>
        {site.city.split(",")[0]} · {get("hour")}:{get("minute")} {get("dayPeriod").toUpperCase()}
      </span>
      <span className={light ? "text-paper/45" : "text-ink-soft/70"}>{open ? "Open now" : site.hours.label}</span>
    </p>
  );
}
