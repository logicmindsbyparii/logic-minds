// Interface screens for the seven service visuals. Illustrative UI only: no client data,
// no invented results. Labels describe what each system does.
import { C } from "../palette";
import { F, canvasTexture, check, fillRR, font, lmp, strokeRR, text } from "./draw";

const MONO = (w, s) => font(w, s, F.mono);

/** A card with a header strip: the base for most screens. */
function base(ctx, w, h, title, { dark = false, tag } = {}) {
  fillRR(ctx, 0, 0, w, h, 28, dark ? C.navy : C.paperHi);
  if (!dark) strokeRR(ctx, 1.5, 1.5, w - 3, h - 3, 28, "rgba(11,26,60,0.12)", 2);
  text(ctx, title, 32, 52, { f: MONO(600, 17), color: dark ? C.techTint : C.tech });
  if (tag) {
    ctx.font = MONO(600, 15);
    const tw = ctx.measureText(tag).width + 28;
    fillRR(ctx, w - tw - 28, 28, tw, 34, 17, C.electric);
    text(ctx, tag, w - tw / 2 - 28, 51, { f: MONO(600, 15), color: C.paper, align: "center" });
  }
  ctx.fillStyle = dark ? "rgba(238,234,224,0.1)" : "rgba(11,26,60,0.08)";
  ctx.fillRect(32, 76, w - 64, 2);
}

const tex = (w, h, fn) => canvasTexture(w, h, (ctx) => fn(ctx, w, h));

/* ---------- 1 · Social media ---------- */

export function calendarTexture() {
  return tex(900, 560, (ctx, w, h) => {
    base(ctx, w, h, "CONTENT CALENDAR · THIS WEEK", { tag: "SCHEDULED" });
    const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    const cw = (w - 64 - 6 * 10) / 7;
    const kinds = [
      ["Reel", C.electric],
      ["Post", C.tech],
      ["Story", C.navy],
    ];
    days.forEach((d, i) => {
      const x = 32 + i * (cw + 10);
      text(ctx, d, x + 6, 118, { f: MONO(600, 14), alpha: 0.55 });
      fillRR(ctx, x, 132, cw, h - 164, 14, "rgba(217,211,199,0.45)");
      const n = [2, 1, 2, 1, 3, 2, 1][i];
      for (let k = 0; k < n; k++) {
        const [label, col] = kinds[(i + k) % 3];
        const y = 146 + k * 104;
        fillRR(ctx, x + 8, y, cw - 16, 92, 12, col);
        text(ctx, label, x + 20, y + 32, { f: font(700, 18), color: C.paper });
        text(ctx, `${10 + ((i * 3 + k * 4) % 9)}:00`, x + 20, y + 72, { f: MONO(500, 14), color: C.paper, alpha: 0.7 });
      }
    });
  });
}

export function postTexture(i) {
  return tex(420, 520, (ctx, w, h) => {
    fillRR(ctx, 0, 0, w, h, 26, C.paperHi);
    // header
    ctx.beginPath();
    ctx.arc(44, 44, 18, 0, Math.PI * 2);
    ctx.fillStyle = C.tech;
    ctx.fill();
    fillRR(ctx, 74, 32, 140, 12, 6, C.neutral);
    fillRR(ctx, 74, 52, 90, 10, 5, C.neutral);
    // artwork
    const art = [
      [C.navy, C.electric],
      [C.tech, C.paper],
      [C.electric, C.navy],
    ][i % 3];
    fillRR(ctx, 20, 84, w - 40, 300, 18, art[0]);
    if (i % 3 === 0) {
      text(ctx, "New menu", 44, 170, { f: font(780, 44), color: art[1] });
      text(ctx, "this weekend", 44, 216, { f: font(400, 30, F.serif, "italic"), color: C.paper, alpha: 0.8 });
    } else if (i % 3 === 1) {
      lmp(ctx, w / 2, 234, 190, C.paper);
    } else {
      ctx.beginPath();
      ctx.moveTo(w / 2 - 34, 190);
      ctx.lineTo(w / 2 + 44, 234);
      ctx.lineTo(w / 2 - 34, 278);
      ctx.closePath();
      ctx.fillStyle = C.paper;
      ctx.fill();
    }
    // actions
    [0, 1, 2].forEach((k) => {
      ctx.beginPath();
      ctx.arc(40 + k * 44, 418, 13, 0, Math.PI * 2);
      ctx.strokeStyle = C.navy;
      ctx.lineWidth = 3;
      ctx.stroke();
    });
    fillRR(ctx, 20, 452, w - 120, 12, 6, C.neutral);
    fillRR(ctx, 20, 476, w - 190, 12, 6, C.neutral);
  });
}

/* ---------- 2 · Digital marketing ---------- */

export function campaignTexture() {
  return tex(560, 640, (ctx, w, h) => {
    base(ctx, w, h, "CAMPAIGN", { tag: "LIVE" });
    ["Meta ads", "Google ads"].forEach((c, i) => {
      fillRR(ctx, 32 + i * 170, 100, 156, 44, 22, i ? C.tech : C.navy);
      text(ctx, c, 110 + i * 170, 129, { f: font(620, 17), color: C.paper, align: "center" });
    });
    fillRR(ctx, 32, 170, w - 64, 250, 20, C.navy);
    text(ctx, "Book a free", 60, 250, { f: font(780, 44), color: C.paper });
    text(ctx, "consultation", 60, 300, { f: font(780, 44), color: C.paper });
    fillRR(ctx, 60, 340, 170, 48, 24, C.electric);
    text(ctx, "Enquire now", 145, 371, { f: font(620, 17), color: C.paper, align: "center" });
    text(ctx, "Goal", 32, 476, { f: MONO(600, 15), alpha: 0.5 });
    text(ctx, "Enquiries, not just likes", 32, 510, { f: font(640, 24) });
    text(ctx, "Landing page", 32, 566, { f: MONO(600, 15), alpha: 0.5 });
    text(ctx, "Connected to CRM", 32, 600, { f: font(640, 24) });
  });
}

export function audienceTexture() {
  return tex(560, 640, (ctx, w, h) => {
    base(ctx, w, h, "AUDIENCE");
    const cx = w / 2;
    const cy = 300;
    [170, 120, 70].forEach((r, i) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = [C.neutral, C.tech, C.electric][i];
      ctx.globalAlpha = [0.6, 0.9, 1][i];
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    text(ctx, "Local", cx, cy + 8, { f: font(700, 22), color: C.paper, align: "center" });
    text(ctx, "Interested", cx, cy - 86, { f: font(600, 18), color: C.paper, align: "center" });
    text(ctx, "Everyone nearby", cx, cy - 138, { f: font(600, 16), align: "center", alpha: 0.7 });
    ["Location", "Interests", "Age range"].forEach((l, i) => {
      fillRR(ctx, 32 + i * 166, 530, 154, 44, 22, i === 1 ? C.navy : "rgba(217,211,199,0.7)");
      text(ctx, l, 109 + i * 166, 558, { f: font(600, 17), color: i === 1 ? C.paper : C.navy, align: "center" });
    });
  });
}

export function enquiriesTexture() {
  return tex(560, 640, (ctx, w, h) => {
    base(ctx, w, h, "ENQUIRIES → CRM");
    const rows = ["Instagram", "Google", "WhatsApp", "Website", "Instagram"];
    rows.forEach((src, i) => {
      const y = 100 + i * 100;
      fillRR(ctx, 32, y, w - 64, 82, 16, i === 0 ? "rgba(35,64,255,0.1)" : "rgba(217,211,199,0.45)");
      ctx.beginPath();
      ctx.arc(76, y + 41, 22, 0, Math.PI * 2);
      ctx.fillStyle = [C.electric, C.tech, C.navy, C.tech, C.electric][i];
      ctx.fill();
      text(ctx, "New enquiry", 116, y + 36, { f: font(680, 20) });
      text(ctx, `via ${src}`, 116, y + 62, { f: font(450, 16), alpha: 0.6 });
      fillRR(ctx, w - 160, y + 24, 104, 34, 17, C.navy);
      text(ctx, "To CRM", w - 108, y + 47, { f: MONO(600, 13), color: C.paper, align: "center" });
    });
  });
}

/* ---------- 4 · CRM ---------- */

export function pipelineTexture() {
  return tex(1000, 620, (ctx, w, h) => {
    base(ctx, w, h, "SALES PIPELINE", { tag: "FOLLOW-UPS ON" });
    const cols = ["New", "Contacted", "Proposal", "Won"];
    const cw = (w - 64 - 3 * 16) / 4;
    cols.forEach((c, i) => {
      const x = 32 + i * (cw + 16);
      fillRR(ctx, x, 100, cw, h - 132, 18, "rgba(217,211,199,0.42)");
      text(ctx, c, x + 18, 136, { f: font(700, 20) });
      fillRR(ctx, x + cw - 50, 116, 34, 28, 14, i === 3 ? C.electric : C.navy);
    });
  });
}

const SOURCES = ["Instagram", "Google", "WhatsApp", "Website", "Referral"];
export function leadTexture(i) {
  return tex(440, 170, (ctx, w, h) => {
    fillRR(ctx, 0, 0, w, h, 20, "#FFFFFF");
    strokeRR(ctx, 1, 1, w - 2, h - 2, 20, "rgba(11,26,60,0.12)", 2);
    ctx.beginPath();
    ctx.arc(52, 58, 26, 0, Math.PI * 2);
    ctx.fillStyle = [C.tech, C.electric, C.navy][i % 3];
    ctx.fill();
    text(ctx, String.fromCharCode(65 + ((i * 7) % 26)), 52, 67, { f: font(700, 24), color: C.paper, align: "center" });
    text(ctx, "New lead", 94, 52, { f: font(700, 24) });
    text(ctx, `via ${SOURCES[i % SOURCES.length]}`, 94, 82, { f: font(450, 18), alpha: 0.6 });
    fillRR(ctx, 26, 112, 180, 34, 17, "rgba(35,64,255,0.12)");
    text(ctx, "Follow up today", 116, 135, { f: MONO(600, 13), color: C.electric, align: "center" });
  });
}

/* ---------- 5 · ERP ---------- */

export function dashboardTexture() {
  return tex(900, 600, (ctx, w, h) => {
    base(ctx, w, h, "OPERATIONS DASHBOARD", { dark: true });
    const tiles = ["Invoices", "Stock", "Staff"];
    tiles.forEach((t, i) => {
      const x = 32 + i * 284;
      fillRR(ctx, x, 104, 268, 120, 18, C.navySoft);
      text(ctx, t, x + 22, 146, { f: MONO(600, 15), color: C.paper, alpha: 0.6 });
      fillRR(ctx, x + 22, 170, 140 + i * 30, 18, 9, [C.electric, C.techTint, C.paper][i]);
    });
    fillRR(ctx, 32, 248, 540, 320, 18, C.navySoft);
    text(ctx, "Billing · last 12 weeks", 56, 290, { f: MONO(600, 14), color: C.paper, alpha: 0.6 });
    const bars = [0.4, 0.55, 0.5, 0.62, 0.58, 0.7, 0.66, 0.74, 0.7, 0.82, 0.78, 0.9];
    bars.forEach((b, i) => fillRR(ctx, 60 + i * 41, 540 - b * 210, 26, b * 210, 6, i === 11 ? C.electric : C.tech));
    fillRR(ctx, 592, 248, 276, 320, 18, C.navySoft);
    text(ctx, "Low stock", 614, 290, { f: MONO(600, 14), color: C.paper, alpha: 0.6 });
    [0, 1, 2, 3].forEach((k) => {
      fillRR(ctx, 614, 314 + k * 58, 232, 44, 10, "rgba(238,234,224,0.06)");
      fillRR(ctx, 630, 330 + k * 58, 110, 12, 6, "rgba(238,234,224,0.5)");
      fillRR(ctx, 780, 326 + k * 58, 48, 20, 10, k === 0 ? C.electric : C.tech);
    });
  });
}

export function moduleTexture(label, glyph) {
  return tex(360, 200, (ctx, w, h) => {
    fillRR(ctx, 0, 0, w, h, 26, C.paperHi);
    strokeRR(ctx, 1, 1, w - 2, h - 2, 26, "rgba(11,26,60,0.12)", 2);
    fillRR(ctx, 28, 28, 64, 64, 18, C.tech);
    text(ctx, glyph, 60, 72, { f: font(760, 30), color: C.paper, align: "center" });
    text(ctx, label, 28, 150, { f: font(720, 30) });
  });
}

/* ---------- 6 · Healthcare ---------- */

export function appointmentTexture() {
  return tex(560, 660, (ctx, w, h) => {
    base(ctx, w, h, "APPOINTMENTS · TODAY", { tag: "CLINIC A" });
    ["09:30", "10:15", "11:00", "11:45", "12:30"].forEach((t, i) => {
      const y = 100 + i * 106;
      text(ctx, t, 32, y + 50, { f: MONO(600, 18), alpha: 0.6 });
      fillRR(ctx, 120, y + 8, w - 152, 84, 16, i === 1 ? C.electric : "rgba(217,211,199,0.5)");
      text(ctx, i === 1 ? "In consultation" : "Booked", 144, y + 46, { f: font(680, 21), color: i === 1 ? C.paper : C.navy });
      fillRR(ctx, 144, y + 62, 160, 10, 5, i === 1 ? "rgba(238,234,224,0.55)" : C.neutral);
    });
  });
}

export function patientTexture() {
  return tex(560, 660, (ctx, w, h) => {
    base(ctx, w, h, "PATIENT RECORD", { dark: true });
    ctx.beginPath();
    ctx.arc(80, 150, 44, 0, Math.PI * 2);
    ctx.fillStyle = C.tech;
    ctx.fill();
    // cross mark
    fillRR(ctx, 72, 124, 16, 52, 4, C.paper);
    fillRR(ctx, 54, 142, 52, 16, 4, C.paper);
    fillRR(ctx, 148, 128, 220, 20, 10, "rgba(238,234,224,0.7)");
    fillRR(ctx, 148, 160, 150, 14, 7, "rgba(238,234,224,0.35)");
    ["History", "Treatments", "Prescriptions", "Visits"].forEach((l, i) => {
      const y = 230 + i * 100;
      fillRR(ctx, 32, y, w - 64, 82, 16, C.navySoft);
      text(ctx, l, 56, y + 36, { f: font(650, 21), color: C.paper });
      fillRR(ctx, 56, y + 52, 240 - i * 30, 10, 5, "rgba(141,182,218,0.6)");
    });
  });
}

export function billingTexture() {
  return tex(560, 660, (ctx, w, h) => {
    base(ctx, w, h, "BILLING");
    ["Consultation", "Treatment", "Medicines"].forEach((l, i) => {
      const y = 112 + i * 76;
      text(ctx, l, 32, y + 30, { f: font(560, 22) });
      fillRR(ctx, w - 152, y + 12, 120, 22, 11, C.neutral);
      ctx.fillStyle = "rgba(11,26,60,0.08)";
      ctx.fillRect(32, y + 56, w - 64, 2);
    });
    text(ctx, "Total", 32, 382, { f: font(720, 26) });
    fillRR(ctx, w - 192, 358, 160, 32, 16, C.navy);
    fillRR(ctx, 32, 430, w - 64, 70, 35, C.electric);
    text(ctx, "Generate invoice", w / 2, 474, { f: font(660, 22), color: C.paper, align: "center" });
    ctx.beginPath();
    ctx.arc(64, 572, 20, 0, Math.PI * 2);
    ctx.fillStyle = C.tech;
    ctx.fill();
    check(ctx, 64, 572, 18, C.paper, 3);
    text(ctx, "Paid records kept per clinic", 100, 580, { f: font(520, 20), alpha: 0.7 });
  });
}

/* ---------- 7 · Apps ---------- */

export function phoneAppTexture() {
  return tex(380, 780, (ctx, w, h) => {
    fillRR(ctx, 0, 0, w, h, 44, C.paper);
    text(ctx, "9:41", 40, 50, { f: font(650, 18) });
    text(ctx, "Good morning", 32, 120, { f: font(450, 20), alpha: 0.6 });
    text(ctx, "Your orders", 32, 158, { f: font(780, 34) });
    fillRR(ctx, 32, 190, w - 64, 170, 26, C.navy);
    text(ctx, "Today", 58, 236, { f: MONO(600, 15), color: C.paper, alpha: 0.6 });
    [0.5, 0.8, 0.6, 0.9, 0.7].forEach((b, i) => fillRR(ctx, 58 + i * 52, 340 - b * 80, 30, b * 80, 6, i === 3 ? C.electric : C.tech));
    [0, 1, 2].forEach((k) => {
      const y = 390 + k * 104;
      fillRR(ctx, 32, y, w - 64, 88, 22, C.paperHi);
      fillRR(ctx, 52, y + 20, 48, 48, 14, [C.electric, C.tech, C.navy][k]);
      fillRR(ctx, 118, y + 26, 140, 14, 7, C.navy);
      fillRR(ctx, 118, y + 50, 90, 12, 6, C.neutral);
    });
    fillRR(ctx, 32, h - 90, w - 64, 60, 30, C.electric);
    text(ctx, "New order", w / 2, h - 52, { f: font(650, 20), color: C.paper, align: "center" });
  });
}

export function desktopAppTexture() {
  return tex(1000, 620, (ctx, w, h) => {
    fillRR(ctx, 0, 0, w, h, 18, C.paper);
    ctx.fillStyle = C.navy;
    ctx.fillRect(0, 0, 200, h);
    lmp(ctx, 54, 54, 50, C.paper);
    ["Dashboard", "Orders", "Customers", "Team", "Settings"].forEach((l, i) => {
      if (i === 0) fillRR(ctx, 16, 104, 168, 44, 12, C.electric);
      text(ctx, l, 36, 133 + i * 56, { f: font(560, 18), color: C.paper, alpha: i === 0 ? 1 : 0.65 });
    });
    text(ctx, "Dashboard", 236, 70, { f: font(760, 34) });
    [0, 1, 2].forEach((k) => {
      fillRR(ctx, 236 + k * 250, 100, 232, 120, 18, C.paperHi);
      fillRR(ctx, 256 + k * 250, 124, 90, 12, 6, C.neutral);
      fillRR(ctx, 256 + k * 250, 160, 130 + k * 20, 26, 8, [C.navy, C.tech, C.electric][k]);
    });
    fillRR(ctx, 236, 244, 482, 340, 18, C.paperHi);
    ctx.beginPath();
    const pts = [0.3, 0.42, 0.38, 0.55, 0.5, 0.64, 0.6, 0.78, 0.74, 0.86];
    pts.forEach((p, i) => {
      const x = 262 + i * 48;
      const y = 560 - p * 280;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.strokeStyle = C.electric;
    ctx.lineWidth = 5;
    ctx.stroke();
    fillRR(ctx, 736, 244, 232, 340, 18, C.navy);
    [0, 1, 2, 3].forEach((k) => fillRR(ctx, 756, 280 + k * 72, 192, 52, 12, C.navySoft));
  });
}
