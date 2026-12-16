import { C } from "../palette";
import { F, canvasTexture, check, fillRR, font, rr, strokeRR, text } from "./draw";

/* ---------- project brief ---------- */

export function makeBriefTexture() {
  const w = 660;
  const h = 860;
  return canvasTexture(w, h, (ctx) => {
    fillRR(ctx, 0, 0, w, h, 28, C.paperHi);
    strokeRR(ctx, 1, 1, w - 2, h - 2, 28, "rgba(11,26,60,0.14)", 2);
    text(ctx, "PROJECT BRIEF  ·  001", 48, 72, { f: font(600, 17, F.mono), color: C.tech });
    fillRR(ctx, w - 150, 46, 102, 36, 18, C.electric);
    text(ctx, "NEW", w - 99, 70, { f: font(700, 15, F.mono), color: C.paper, align: "center" });
    text(ctx, "A website that", 48, 150, { f: font(760, 46) });
    text(ctx, "brings enquiries", 48, 202, { f: font(760, 46) });
    ctx.fillStyle = "rgba(11,26,60,0.12)";
    ctx.fillRect(48, 236, w - 96, 2);
    const rows = [
      ["GOAL", "Turn visitors into enquiries"],
      ["PAGES", "Home · Services · Work · Contact"],
      ["MUST HAVE", "Fast, responsive, search-friendly"],
      ["STACK", "React · Vite · Three.js"],
    ];
    rows.forEach(([k, v], i) => {
      const y = 290 + i * 74;
      text(ctx, k, 48, y, { f: font(600, 14, F.mono), alpha: 0.5 });
      text(ctx, v, 48, y + 32, { f: font(560, 24) });
    });
    // napkin sketch of the page
    const sx = 48;
    const sy = 600;
    strokeRR(ctx, sx, sy, w - 96, 210, 16, "rgba(13,76,126,0.55)", 2.5, [10, 8]);
    ctx.save();
    ctx.strokeStyle = "rgba(13,76,126,0.65)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx + 24, sy + 34);
    ctx.lineTo(sx + 160, sy + 34);
    ctx.moveTo(sx + 24, sy + 76);
    ctx.lineTo(sx + 250, sy + 76);
    ctx.moveTo(sx + 24, sy + 104);
    ctx.lineTo(sx + 200, sy + 104);
    ctx.stroke();
    ctx.strokeRect(sx + 300, sy + 56, 230, 110);
    ctx.beginPath();
    ctx.moveTo(sx + 300, sy + 56);
    ctx.lineTo(sx + 530, sy + 166);
    ctx.moveTo(sx + 530, sy + 56);
    ctx.lineTo(sx + 300, sy + 166);
    ctx.stroke();
    ctx.restore();
    fillRR(ctx, sx + 24, sy + 140, 120, 36, 18, C.electric);
    text(ctx, "idea.sketch", sx + 24, sy + 236, { f: font(400, 20, F.serif, "italic"), alpha: 0.5 });
  });
}

/* ---------- design tokens ---------- */

export function makeTokensTexture() {
  const w = 720;
  const h = 560;
  return canvasTexture(w, h, (ctx) => {
    fillRR(ctx, 0, 0, w, h, 26, C.paperHi);
    strokeRR(ctx, 1, 1, w - 2, h - 2, 26, "rgba(11,26,60,0.14)", 2);
    text(ctx, "DESIGN TOKENS", 40, 62, { f: font(600, 16, F.mono), color: C.tech });
    const sw = [
      [C.paper, "#EEEAE0"],
      [C.navy, "#0B1A3C"],
      [C.electric, "#2340FF"],
      [C.tech, "#0D4C7E"],
      [C.neutral, "#D9D3C7"],
    ];
    sw.forEach(([col, hex], i) => {
      const x = 40 + i * 128;
      fillRR(ctx, x, 92, 110, 110, 18, col);
      strokeRR(ctx, x, 92, 110, 110, 18, "rgba(11,26,60,0.15)", 1.5);
      text(ctx, hex, x, 232, { f: font(500, 14, F.mono), alpha: 0.7 });
    });
    text(ctx, "Aa", 40, 420, { f: font(780, 150) });
    const scale = [
      ["Display", "64 / 0.95"],
      ["Heading", "32 / 1.1"],
      ["Body", "17 / 1.6"],
      ["Mono", "12 / caps"],
    ];
    scale.forEach(([k, v], i) => {
      const y = 316 + i * 52;
      text(ctx, k, 330, y, { f: font(i === 0 ? 760 : i === 1 ? 680 : 480, 24 - i * 2) });
      text(ctx, v, w - 40, y, { f: font(500, 15, F.mono), align: "right", alpha: 0.55 });
      ctx.fillStyle = "rgba(11,26,60,0.08)";
      ctx.fillRect(330, y + 16, w - 370, 1.5);
    });
    text(ctx, "Archivo · Source Serif · JetBrains Mono", 40, 510, { f: font(500, 16), alpha: 0.55 });
  });
}

/* ---------- floating labels ---------- */

export function makeLabelTexture(label, dark = true) {
  const h = 72;
  const measure = document.createElement("canvas").getContext("2d");
  measure.font = font(640, 30);
  const w = Math.ceil(measure.measureText(label).width) + 96;
  const tex = canvasTexture(w, h, (ctx) => {
    fillRR(ctx, 2, 2, w - 4, h - 4, (h - 4) / 2, dark ? C.navy : C.paperHi);
    ctx.beginPath();
    ctx.arc(36, h / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = C.electric;
    ctx.fill();
    text(ctx, label, 60, h / 2 + 11, { f: font(640, 30), color: dark ? C.paper : C.navy });
  });
  tex.userData.aspect = w / h;
  return tex;
}

/* ---------- code editors ---------- */

const TOKEN_RE =
  /(\/\/.*$)|("[^"]*"|'[^']*'|`[^`]*`)|(<\/?[A-Za-z][\w.]*|\/?>)|\b(import|from|export|default|function|return|const|let|if|else|async|await|new|true|false)\b|([A-Za-z_]\w*)(?==)|(\b\d+(?:\.\d+)?\b)/g;

const TOKEN_COLORS = {
  comment: "rgba(217,211,199,0.42)",
  string: C.techTint,
  tag: C.electricTint,
  keyword: "#B3BCFF",
  attr: C.neutral,
  number: C.techTint,
  plain: "rgba(238,234,224,0.92)",
};

function tokenize(line) {
  const out = [];
  let last = 0;
  line.replace(TOKEN_RE, (m, com, str, tag, kw, attr, num, offset) => {
    if (offset > last) out.push(["plain", line.slice(last, offset)]);
    const type = com ? "comment" : str ? "string" : tag ? "tag" : kw ? "keyword" : attr ? "attr" : "number";
    out.push([type, m]);
    last = offset + m.length;
    return m;
  });
  if (last < line.length) out.push(["plain", line.slice(last)]);
  return out;
}

export const CODE_FILES = {
  app: {
    name: "App.jsx",
    tabs: ["App.jsx", "main.jsx"],
    code: `import { Navbar } from "./components/Navbar";
import { Hero } from "./sections/Hero";
import { Features } from "./sections/Features";
import { CallToAction } from "./sections/CallToAction";
import { Footer } from "./components/Footer";

export default function App() {
  return (
    <>
      <Navbar links={["Work", "Services", "About"]} />
      <main>
        <Hero />
        <Features items={services} />
        <CallToAction href="#contact" />
      </main>
      <Footer />
    </>
  );
}`,
  },
  hero: {
    name: "Hero.jsx",
    tabs: ["Hero.jsx", "Button.jsx"],
    code: `import { motion } from "framer-motion";
import { Button } from "../components/Button";

export function Hero() {
  return (
    <section className="hero">
      <motion.h1
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        Growth and systems, one team.
      </motion.h1>
      <p>We bring customers in, then build
         the software that serves them.</p>
      <Button href="#contact">Start a project</Button>
    </section>
  );
}`,
  },
  enquiry: {
    name: "useEnquiry.js",
    tabs: ["useEnquiry.js", "validate.js"],
    code: `import { useState } from "react";
import { validate } from "./validate";

// Checks the form before the enquiry is sent.
export function useEnquiry() {
  const [errors, setErrors] = useState({});

  function submit(form) {
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return false;
    return compose(form);
  }

  return { errors, submit };
}`,
  },
};

/** Draws a code file with `chars` characters typed so far. */
export function drawCode(ctx, w, h, file, chars) {
  fillRR(ctx, 0, 0, w, h, 22, C.navy);
  ctx.save();
  rr(ctx, 0, 0, w, h, 22);
  ctx.clip();
  ctx.fillStyle = C.navySoft;
  ctx.fillRect(0, 0, w, 52);
  [0, 1, 2].forEach((i) => {
    ctx.beginPath();
    ctx.arc(28 + i * 22, 26, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(217,211,199,0.4)";
    ctx.fill();
  });
  file.tabs.forEach((t, i) => {
    const x = 110 + i * 170;
    if (i === 0) {
      ctx.fillStyle = C.navy;
      ctx.fillRect(x, 8, 158, 44);
      ctx.fillStyle = C.electric;
      ctx.fillRect(x, 8, 158, 3);
    }
    text(ctx, t, x + 18, 37, { f: font(500, 16, F.mono), color: C.paper, alpha: i === 0 ? 0.95 : 0.45 });
  });

  const lh = 27;
  const x0 = 64;
  let remaining = chars;
  let cursor = null;
  const lines = file.code.split("\n");
  ctx.font = font(400, 18, F.mono);
  const cw = ctx.measureText("M").width;
  for (let i = 0; i < lines.length; i++) {
    const y = 90 + i * lh;
    if (y > h - 16) break;
    text(ctx, String(i + 1).padStart(2, " "), 20, y, { f: font(400, 16, F.mono), color: C.paper, alpha: 0.25 });
    if (remaining <= 0) continue;
    const line = lines[i].slice(0, remaining);
    remaining -= lines[i].length + 1;
    let x = x0;
    for (const [type, str] of tokenize(line)) {
      text(ctx, str, x, y, { f: font(type === "keyword" ? 600 : 400, 18, F.mono), color: TOKEN_COLORS[type] });
      x += str.length * cw;
    }
    if (remaining <= 0) cursor = [x, y];
  }
  if (cursor) {
    ctx.fillStyle = C.electric;
    ctx.fillRect(cursor[0] + 2, cursor[1] - 19, 10, 24);
  }
  // status bar
  ctx.fillStyle = C.navySoft;
  ctx.fillRect(0, h - 34, w, 34);
  text(ctx, "JSX  ·  UTF-8  ·  Prettier ✓", 20, h - 11, { f: font(500, 13, F.mono), color: C.paper, alpha: 0.5 });
  ctx.restore();
}

export function codeLength(file) {
  return file.code.length;
}

/* ---------- component tree ---------- */

const TREE = ["App", "Navbar", "Hero", "Features", "CallToAction", "Footer"];

export function drawTree(ctx, w, h, lit) {
  fillRR(ctx, 0, 0, w, h, 24, C.navy);
  text(ctx, "COMPONENT TREE", 36, 54, { f: font(600, 15, F.mono), color: C.techTint });
  const rootX = 60;
  const rootY = 96;
  const nodeH = 54;
  const draw = (label, x, y, on) => {
    ctx.font = font(560, 20, F.mono);
    const tw = ctx.measureText(`<${label} />`).width + 40;
    fillRR(ctx, x, y, tw, nodeH, 14, on ? C.electric : C.navySoft);
    strokeRR(ctx, x, y, tw, nodeH, 14, on ? C.electric : "rgba(141,182,218,0.3)", 2);
    text(ctx, `<${label} />`, x + 20, y + 35, { f: font(560, 20, F.mono), color: C.paper, alpha: on ? 1 : 0.6 });
  };
  draw(TREE[0], rootX, rootY, lit > 0);
  for (let i = 1; i < TREE.length; i++) {
    const y = rootY + 22 + i * 70;
    ctx.strokeStyle = i < lit ? C.electric : "rgba(141,182,218,0.35)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(rootX + 28, rootY + nodeH);
    ctx.lineTo(rootX + 28, y + nodeH / 2);
    ctx.lineTo(rootX + 90, y + nodeH / 2);
    ctx.stroke();
    draw(TREE[i], rootX + 90, y, i < lit);
  }
}

/* ---------- QA checklist ---------- */

const CHECKS = [
  "Layout · desktop",
  "Layout · tablet",
  "Layout · mobile",
  "Forms & validation",
  "Links & navigation",
  "Images & loading",
];

/** `step` counts finished checks; the next one shows as running. */
export function drawChecks(ctx, w, h, step) {
  fillRR(ctx, 0, 0, w, h, 24, C.paperHi);
  strokeRR(ctx, 1, 1, w - 2, h - 2, 24, "rgba(11,26,60,0.14)", 2);
  text(ctx, "QA  ·  RELEASE CHECKS", 36, 56, { f: font(600, 15, F.mono), color: C.tech });
  const done = Math.min(CHECKS.length, Math.floor(step));
  CHECKS.forEach((c, i) => {
    const y = 108 + i * 68;
    const cx = 56;
    const cy = y - 8;
    if (i < done) {
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.fillStyle = C.electric;
      ctx.fill();
      check(ctx, cx, cy, 16, C.paper, 3.2);
    } else if (i === done) {
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(11,26,60,0.15)";
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      const a = (step % 1) * Math.PI * 2;
      ctx.arc(cx, cy, 16, -Math.PI / 2, -Math.PI / 2 + Math.max(0.4, a));
      ctx.strokeStyle = C.electric;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(11,26,60,0.2)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    text(ctx, c, 94, y, { f: font(i < done ? 600 : 500, 23), alpha: i <= done ? 1 : 0.45 });
    const status = i < done ? "PASS" : i === done ? "RUNNING" : "QUEUED";
    text(ctx, status, w - 36, y, {
      f: font(600, 14, F.mono),
      align: "right",
      color: i < done ? C.electric : C.navy,
      alpha: i < done ? 1 : 0.45,
    });
  });
  ctx.fillStyle = "rgba(11,26,60,0.1)";
  ctx.fillRect(36, h - 74, w - 72, 2);
  text(ctx, `${done} of ${CHECKS.length} checks passed`, 36, h - 32, { f: font(620, 20), alpha: 0.8 });
}

export const CHECK_COUNT = CHECKS.length;

/* ---------- terminal ---------- */

const TERMINAL = [
  ["$ npm run build", "cmd"],
  ["vite building for production…", "dim"],
  ["✓ modules transformed", "ok"],
  ["dist/index.html", "dim"],
  ["dist/assets/index.css", "dim"],
  ["dist/assets/index.js", "dim"],
  ["✓ built for production", "ok"],
  ["$ deploy --prod", "cmd"],
  ["✓ Live at https://logic-minds.vercel.app", "live"],
];

export function drawTerminal(ctx, w, h, lines) {
  fillRR(ctx, 0, 0, w, h, 22, C.navy);
  ctx.fillStyle = C.navySoft;
  rr(ctx, 0, 0, w, 46, [22, 22, 0, 0]);
  ctx.fill();
  text(ctx, "terminal — logic-minds", w / 2, 30, { f: font(500, 15, F.mono), color: C.paper, align: "center", alpha: 0.5 });
  const shown = Math.min(TERMINAL.length, Math.floor(lines));
  for (let i = 0; i < shown; i++) {
    const [str, kind] = TERMINAL[i];
    const color = kind === "ok" || kind === "live" ? C.techTint : C.paper;
    const alpha = kind === "dim" ? 0.5 : 1;
    if (kind === "live") fillRR(ctx, 22, 70 + i * 36 - 24, w - 44, 34, 8, "rgba(35,64,255,0.35)");
    text(ctx, str, 34, 70 + i * 36, { f: font(kind === "cmd" || kind === "live" ? 600 : 400, 19, F.mono), color, alpha });
  }
  if (shown < TERMINAL.length) {
    ctx.fillStyle = C.electric;
    ctx.fillRect(34, 70 + shown * 36 - 18, 11, 22);
  }
}

export const TERMINAL_LINES = TERMINAL.length;
