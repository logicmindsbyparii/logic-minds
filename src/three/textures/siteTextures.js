// The website the robot builds: Logic Minds' own home page, drawn section by section,
// first as a wireframe and then as the finished design.
import { C } from "../palette";
import { BROWSER, PX, SECTIONS } from "../layout";
import {
  F,
  bars,
  canvasTexture,
  check,
  dotGrid,
  fillRR,
  font,
  imageBox,
  lmp,
  rr,
  strokeRR,
  text,
} from "./draw";

const WIRE_BG = C.paperHi;
const WIRE_LINE = "rgba(11,26,60,0.3)";

function wireFrame(ctx, w, h, label) {
  ctx.fillStyle = WIRE_BG;
  ctx.fillRect(0, 0, w, h);
  strokeRR(ctx, 6, 6, w - 12, h - 12, 10, WIRE_LINE, 2, [14, 10]);
  text(ctx, label, w - 24, h - 18, { f: font(600, 15, F.mono), color: C.tech, align: "right", alpha: 0.8 });
}

/* ---------- section drawers ---------- */

function nav(ctx, w, h, design) {
  if (!design) {
    wireFrame(ctx, w, h, "NAV");
    imageBox(ctx, 40, 20, 50, 50);
    bars(ctx, 104, 34, [170], 20, 0);
    [0, 1, 2, 3].forEach((i) => fillRR(ctx, 980 + i * 120, 37, 86, 16, 8, C.neutral));
    strokeRR(ctx, 1470, 22, 150, 46, 23, WIRE_LINE, 2);
    return;
  }
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, w, h);
  fillRR(ctx, 40, 19, 52, 52, 12, C.tech);
  lmp(ctx, 66, 45, 44, C.paper);
  text(ctx, "LOGIC MINDS", 106, 46, { f: font(760, 23) });
  text(ctx, "BY PARII", 247, 64, { f: font(650, 10), align: "right", alpha: 0.6 });
  ["Work", "Services", "About", "Process"].forEach((l, i) =>
    text(ctx, l, 990 + i * 118, 52, { f: font(520, 19), alpha: 0.75 }),
  );
  fillRR(ctx, 1460, 20, 164, 50, 25, C.electric);
  text(ctx, "Start a project", 1542, 51, { f: font(620, 17), color: C.paper, align: "center" });
  ctx.fillStyle = "rgba(11,26,60,0.1)";
  ctx.fillRect(0, h - 2, w, 2);
}

function hero(ctx, w, h, design) {
  if (!design) {
    wireFrame(ctx, w, h, "HERO");
    bars(ctx, 64, 60, [300], 14, 0);
    bars(ctx, 64, 98, [640, 470], 52, 18);
    bars(ctx, 64, 250, [560, 380], 16, 14);
    strokeRR(ctx, 64, 318, 210, 52, 26, WIRE_LINE, 2);
    strokeRR(ctx, 292, 318, 190, 52, 26, WIRE_LINE, 2);
    imageBox(ctx, 1000, 34, 600, 330);
    return;
  }
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, w, h);
  text(ctx, "SOCIAL  ·  MARKETING  ·  SOFTWARE", 64, 74, { f: font(600, 15, F.mono), color: C.tech });
  text(ctx, "Growth and systems,", 60, 150, { f: font(780, 66) });
  text(ctx, "one team.", 60, 222, { f: font(780, 66) });
  text(ctx, "We bring customers in, then build the", 64, 272, { f: font(400, 24, F.serif, "italic"), alpha: 0.72 });
  text(ctx, "software that serves them.", 64, 302, { f: font(400, 24, F.serif, "italic"), alpha: 0.72 });
  fillRR(ctx, 64, 322, 214, 52, 26, C.electric);
  text(ctx, "Start a project", 171, 355, { f: font(620, 18), color: C.paper, align: "center" });
  strokeRR(ctx, 294, 322, 190, 52, 26, "rgba(11,26,60,0.35)", 2);
  text(ctx, "See our work", 389, 355, { f: font(620, 18), align: "center" });

  // Brand visual: the mark on a technology-blue panel, with two floating UI cards.
  const g = ctx.createLinearGradient(1000, 34, 1600, 364);
  g.addColorStop(0, C.tech);
  g.addColorStop(1, C.navy);
  rr(ctx, 1000, 34, 600, 330, 28);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  rr(ctx, 1000, 34, 600, 330, 28);
  ctx.clip();
  ctx.strokeStyle = "rgba(238,234,224,0.08)";
  ctx.lineWidth = 1;
  for (let x = 1000; x < 1600; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 34);
    ctx.lineTo(x, 364);
    ctx.stroke();
  }
  ctx.restore();
  lmp(ctx, 1300, 199, 250, C.paper);
  fillRR(ctx, 950, 70, 230, 70, 16, C.paper);
  fillRR(ctx, 966, 88, 34, 34, 10, C.electric);
  text(ctx, "New enquiry", 1012, 101, { f: font(650, 16) });
  text(ctx, "WhatsApp · just now", 1012, 124, { f: font(450, 14), alpha: 0.6 });
  fillRR(ctx, 1430, 270, 200, 76, 16, C.paper);
  [26, 40, 32, 52, 46].forEach((bh, i) =>
    fillRR(ctx, 1450 + i * 18, 330 - bh, 11, bh, 3, i === 3 ? C.electric : C.neutral),
  );
  text(ctx, "Leads", 1556, 302, { f: font(650, 15) });
  text(ctx, "this week", 1556, 322, { f: font(450, 13), alpha: 0.6 });
}

const FEATURES = [
  ["Social & ads", "Reels, posts and campaigns", "aimed at enquiries."],
  ["Websites & SEO", "Fast, search-friendly sites that", "turn visitors into orders."],
  ["CRM, ERP & apps", "Software built around how your", "business already works."],
];

function features(ctx, w, h, design) {
  const cw = 496;
  const gap = 24;
  const x0 = (w - (cw * 3 + gap * 2)) / 2;
  if (!design) {
    wireFrame(ctx, w, h, "CARDS ×3");
    for (let i = 0; i < 3; i++) {
      const x = x0 + i * (cw + gap);
      strokeRR(ctx, x, 30, cw, 200, 18, WIRE_LINE, 2, [10, 8]);
      imageBox(ctx, x + 30, 56, 56, 56);
      bars(ctx, x + 30, 132, [240], 22, 0);
      bars(ctx, x + 30, 170, [380, 300], 12, 12);
    }
    return;
  }
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, w, h);
  const iconBg = [C.electric, C.tech, C.navy];
  FEATURES.forEach(([title, l1, l2], i) => {
    const x = x0 + i * (cw + gap);
    fillRR(ctx, x, 30, cw, 200, 18, C.paperHi);
    strokeRR(ctx, x, 30, cw, 200, 18, "rgba(11,26,60,0.1)", 2);
    fillRR(ctx, x + 30, 56, 56, 56, 14, iconBg[i]);
    // simple glyphs
    ctx.save();
    ctx.strokeStyle = C.paper;
    ctx.fillStyle = C.paper;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    if (i === 0) {
      rr(ctx, x + 46, 70, 24, 30, 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 55, 79);
      ctx.lineTo(x + 63, 85);
      ctx.lineTo(x + 55, 91);
      ctx.closePath();
      ctx.fill();
    } else if (i === 1) {
      rr(ctx, x + 42, 70, 32, 26, 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 42, 78);
      ctx.lineTo(x + 74, 78);
      ctx.stroke();
    } else {
      [0, 1, 2].forEach((k) => fillRR(ctx, x + 44 + k * 10, 96 - (k + 1) * 8, 6, (k + 1) * 8, 2, C.paper));
    }
    ctx.restore();
    text(ctx, title, x + 30, 152, { f: font(720, 26) });
    text(ctx, l1, x + 30, 186, { f: font(450, 18), alpha: 0.62 });
    text(ctx, l2, x + 30, 210, { f: font(450, 18), alpha: 0.62 });
  });
}

function cta(ctx, w, h, design) {
  if (!design) {
    wireFrame(ctx, w, h, "CTA");
    strokeRR(ctx, 64, 20, w - 128, 114, 24, WIRE_LINE, 2, [10, 8]);
    bars(ctx, 110, 58, [520], 36, 0);
    strokeRR(ctx, w - 330, 52, 200, 52, 26, WIRE_LINE, 2);
    return;
  }
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createLinearGradient(64, 0, w - 64, 0);
  g.addColorStop(0, C.electric);
  g.addColorStop(1, "#1A33D6");
  rr(ctx, 64, 20, w - 128, 114, 24);
  ctx.fillStyle = g;
  ctx.fill();
  text(ctx, "Let’s grow your business", 110, 92, { f: font(760, 42), color: C.paper });
  fillRR(ctx, w - 330, 52, 200, 52, 26, C.paper);
  text(ctx, "Start a project", w - 230, 85, { f: font(620, 18), align: "center" });
}

function footer(ctx, w, h, design) {
  if (!design) {
    wireFrame(ctx, w, h, "FOOTER");
    bars(ctx, 64, 34, [200], 20, 0);
    bars(ctx, 64, 70, [320], 12, 0);
    [0, 1, 2].forEach((i) => bars(ctx, 1000 + i * 200, 30, [90, 120, 100], 10, 12));
    return;
  }
  ctx.fillStyle = C.navy;
  ctx.fillRect(0, 0, w, h);
  text(ctx, "LOGIC MINDS", 64, 52, { f: font(760, 22), color: C.paper });
  text(ctx, "From first like to final invoice.", 64, 84, {
    f: font(400, 18, F.serif, "italic"),
    color: C.paper,
    alpha: 0.7,
  });
  [
    ["GROWTH", "Social media", "Ads"],
    ["SYSTEMS", "CRM · ERP", "Apps"],
    ["STUDIO", "Surat, Gujarat", "Contact"],
  ].forEach(([hdr, a, b], i) => {
    const x = 1000 + i * 210;
    text(ctx, hdr, x, 38, { f: font(600, 12, F.mono), color: C.paper, alpha: 0.5 });
    text(ctx, a, x, 64, { f: font(480, 15), color: C.paper, alpha: 0.8 });
    text(ctx, b, x, 88, { f: font(480, 15), color: C.paper, alpha: 0.8 });
  });
}

const DRAW = { nav, hero, features, cta, footer };

/** Two textures per section: the wireframe and the finished design. */
export function makeSectionTextures() {
  return SECTIONS.map((s) => {
    const w = Math.round(s.w * PX);
    const h = Math.round(s.h * PX);
    return {
      wire: canvasTexture(w, h, (ctx) => DRAW[s.key](ctx, w, h, false)),
      design: canvasTexture(w, h, (ctx) => DRAW[s.key](ctx, w, h, true)),
    };
  });
}

/** The empty artboard the project starts from. */
export function makeBlankTexture() {
  const w = Math.round(BROWSER.w * PX);
  const h = Math.round(BROWSER.h * PX);
  return canvasTexture(w, h, (ctx) => {
    ctx.fillStyle = C.paperHi;
    ctx.fillRect(0, 0, w, h);
    dotGrid(ctx, w, h, 32, "rgba(11,26,60,0.12)", 1.5);
    strokeRR(ctx, 40, 40, w - 80, h - 80, 14, "rgba(13,76,126,0.45)", 2, [16, 12]);
    ctx.strokeStyle = "rgba(35,64,255,0.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 28, h / 2);
    ctx.lineTo(w / 2 + 28, h / 2);
    ctx.moveTo(w / 2, h / 2 - 28);
    ctx.lineTo(w / 2, h / 2 + 28);
    ctx.stroke();
    text(ctx, "ARTBOARD / HOME — 1440 × 900", 64, 84, { f: font(600, 18, F.mono), color: C.tech, alpha: 0.8 });
    text(ctx, "Untitled website", w / 2, h / 2 + 80, { f: font(650, 30), align: "center", alpha: 0.45 });
    text(ctx, "Waiting for an idea…", w / 2, h / 2 + 116, {
      f: font(400, 22, F.serif, "italic"),
      align: "center",
      alpha: 0.4,
    });
  });
}

/** The 12-column layout grid laid over the browser during design. */
export function makeGridTexture() {
  const w = Math.round(BROWSER.w * PX);
  const h = Math.round(BROWSER.h * PX);
  return canvasTexture(w, h, (ctx) => {
    const margin = 64;
    const gutter = 24;
    const col = (w - margin * 2 - gutter * 11) / 12;
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = "rgba(35,64,255,0.07)";
      ctx.fillRect(margin + i * (col + gutter), 0, col, h);
      ctx.fillStyle = "rgba(35,64,255,0.35)";
      ctx.fillRect(margin + i * (col + gutter), 0, 1.5, h);
      ctx.fillRect(margin + i * (col + gutter) + col - 1.5, 0, 1.5, h);
    }
  });
}

/** Browser chrome: traffic dots, address bar, and the LIVE badge after launch. */
export function makeChromeTexture(live) {
  const w = Math.round((BROWSER.w + BROWSER.bezel * 2) * PX);
  const h = Math.round(BROWSER.chrome * PX);
  return canvasTexture(w, h, (ctx) => {
    ctx.fillStyle = C.navy;
    ctx.fillRect(0, 0, w, h);
    [0, 1, 2].forEach((i) => {
      ctx.beginPath();
      ctx.arc(48 + i * 30, h / 2, 9, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? C.neutral : "rgba(217,211,199,0.45)";
      ctx.fill();
    });
    const pw = 620;
    fillRR(ctx, w / 2 - pw / 2, h / 2 - 26, pw, 52, 26, "rgba(238,234,224,0.1)");
    // lock glyph
    ctx.save();
    ctx.strokeStyle = live ? C.techTint : "rgba(238,234,224,0.6)";
    ctx.lineWidth = 2.5;
    rr(ctx, w / 2 - pw / 2 + 26, h / 2 - 4, 18, 14, 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2 - pw / 2 + 35, h / 2 - 4, 6, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
    text(ctx, live ? "https://logic-minds.vercel.app" : "localhost:5173", w / 2 - pw / 2 + 60, h / 2 + 8, {
      f: font(500, 21, F.mono),
      color: C.paper,
      alpha: 0.85,
    });
    if (live) {
      fillRR(ctx, w - 190, h / 2 - 22, 140, 44, 22, C.electric);
      ctx.beginPath();
      ctx.arc(w - 160, h / 2, 6, 0, Math.PI * 2);
      ctx.fillStyle = C.paper;
      ctx.fill();
      text(ctx, "LIVE", w - 104, h / 2 + 8, { f: font(700, 19, F.mono), color: C.paper, align: "center" });
    } else {
      text(ctx, "DEV", w - 110, h / 2 + 8, { f: font(600, 18, F.mono), color: C.paper, align: "center", alpha: 0.5 });
    }
  });
}

/* ---------- responsive device pages ---------- */

/**
 * The same home page reflowed for tablet or phone. `broken` draws the first,
 * untested layout: overflowing headline, overlapping cards, a button off the edge.
 */
export function drawDevicePage(ctx, w, h, kind, broken) {
  const phone = kind === "phone";
  const pad = phone ? 22 : 30;
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, w, h);
  // nav
  fillRR(ctx, pad, 22, 30, 30, 8, C.tech);
  lmp(ctx, pad + 15, 37, 26, C.paper);
  text(ctx, "LOGIC MINDS", pad + 40, 43, { f: font(760, phone ? 13 : 15) });
  [0, 1, 2].forEach((i) => fillRR(ctx, w - pad - 26, 28 + i * 7, 26, 3, 2, C.navy));
  ctx.fillStyle = "rgba(11,26,60,0.1)";
  ctx.fillRect(0, 70, w, 1.5);

  let y = 110;
  const hs = phone ? 34 : 44;
  text(ctx, "SOCIAL · MARKETING · SOFTWARE", pad, y - 12, { f: font(600, phone ? 9 : 11, F.mono), color: C.tech });
  if (broken) {
    // The desktop headline, unchanged: it runs off the screen.
    text(ctx, "Growth and systems, one team.", pad, y + hs, { f: font(780, hs * 1.25) });
    strokeRR(ctx, pad - 6, y + 4, w - pad * 2 + 12, hs * 1.35, 8, C.electric, 2.5, [8, 6]);
    y += hs * 1.9;
  } else {
    text(ctx, "Growth and", pad, y + hs, { f: font(780, hs) });
    text(ctx, "systems, one", pad, y + hs * 2.02, { f: font(780, hs) });
    text(ctx, "team.", pad, y + hs * 3.04, { f: font(780, hs) });
    y += hs * 3.6;
  }
  text(ctx, "We bring customers in, then build", pad, y, { f: font(400, phone ? 15 : 17, F.serif, "italic"), alpha: 0.7 });
  text(ctx, "the software that serves them.", pad, y + (phone ? 20 : 24), {
    f: font(400, phone ? 15 : 17, F.serif, "italic"),
    alpha: 0.7,
  });
  y += phone ? 44 : 52;
  const bw = phone ? w - pad * 2 : 190;
  const bx = broken ? w - bw * 0.55 : pad;
  fillRR(ctx, bx, y, bw, 44, 22, C.electric);
  text(ctx, "Start a project", bx + bw / 2, y + 28, { f: font(620, 15), color: C.paper, align: "center" });
  if (broken) strokeRR(ctx, bx - 6, y - 6, bw + 12, 56, 12, C.electric, 2.5, [8, 6]);
  y += 70;

  // visual panel
  const vh = phone ? 150 : 190;
  const g = ctx.createLinearGradient(0, y, w, y + vh);
  g.addColorStop(0, C.tech);
  g.addColorStop(1, C.navy);
  rr(ctx, pad, y, w - pad * 2, vh, 18);
  ctx.fillStyle = g;
  ctx.fill();
  lmp(ctx, w / 2, y + vh / 2, vh * 0.7, C.paper);
  y += vh + 22;

  // cards
  const cols = phone ? 1 : 2;
  const gap = 14;
  const cw = (w - pad * 2 - gap * (cols - 1)) / cols;
  const ch = phone ? 92 : 110;
  const titles = ["Social & ads", "Websites & SEO", "CRM, ERP & apps", "Support"];
  const n = phone ? 3 : 4;
  for (let i = 0; i < n; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    let x = pad + c * (cw + gap);
    let yy = y + r * (ch + gap);
    let cwi = cw;
    if (broken) {
      // Desktop widths squeezed in: cards collide and overflow.
      cwi = cw * 1.35;
      x += c * -cw * 0.28;
      yy -= r * ch * 0.35;
    }
    fillRR(ctx, x, yy, cwi, ch, 14, C.paperHi);
    strokeRR(ctx, x, yy, cwi, ch, 14, "rgba(11,26,60,0.12)", 1.5);
    fillRR(ctx, x + 16, yy + 16, 30, 30, 8, [C.electric, C.tech, C.navy, C.tech][i]);
    text(ctx, titles[i], x + 16, yy + 70, { f: font(700, 16) });
    fillRR(ctx, x + 16, yy + 80, cwi * 0.55, 7, 4, C.neutral);
    if (broken && i === 1) strokeRR(ctx, x - 6, yy - 6, cwi + 12, ch + 12, 14, C.electric, 2.5, [8, 6]);
  }
  y += Math.ceil(n / cols) * (ch + gap) + 10;

  fillRR(ctx, pad, y, w - pad * 2, 80, 16, C.electric);
  text(ctx, "Let’s grow your business", pad + 18, y + 47, { f: font(740, phone ? 17 : 20), color: C.paper });
  y += 100;
  ctx.fillStyle = C.navy;
  ctx.fillRect(0, y, w, h - y);
  text(ctx, "LOGIC MINDS", pad, y + 36, { f: font(760, 14), color: C.paper });

  if (broken) {
    // issue markers
    [
      [w - 26, 128],
      [w - 26, h * 0.62],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fillStyle = C.electric;
      ctx.fill();
      text(ctx, "!", cx, cy + 7, { f: font(800, 19), color: C.paper, align: "center" });
    });
  }
}

export function makeDeviceTextures(kind, size) {
  const [w, h] = size;
  return {
    broken: canvasTexture(w, h, (ctx) => drawDevicePage(ctx, w, h, kind, true)),
    fixed: canvasTexture(w, h, (ctx) => drawDevicePage(ctx, w, h, kind, false)),
  };
}

export { check };
