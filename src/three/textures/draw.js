import * as THREE from "three";
import { C } from "../palette";
import { LMP_DOT, LMP_LETTERS } from "../../lib/lmp";

export const F = {
  sans: '"Archivo Variable", "Archivo", system-ui, sans-serif',
  serif: '"Source Serif 4 Variable", Georgia, serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
};

export const font = (weight, size, fam = F.sans, style = "") => `${style} ${weight} ${size}px ${fam}`.trim();

/** A canvas-backed texture that can redraw itself in place. */
export function canvasTexture(w, h, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.userData.redraw = (fn) => {
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    fn(ctx, w, h);
    ctx.restore();
    tex.needsUpdate = true;
  };
  tex.userData.redraw(draw);
  return tex;
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function fillRR(ctx, x, y, w, h, r, color) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function strokeRR(ctx, x, y, w, h, r, color, width = 2, dash = null) {
  rr(ctx, x, y, w, h, r);
  ctx.setLineDash(dash || []);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.setLineDash([]);
}

export function text(ctx, str, x, y, { f, color = C.navy, align = "left", alpha = 1, base = "alphabetic" } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = f;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Grey placeholder bars that stand for text in a wireframe. */
export function bars(ctx, x, y, widths, h, gap, color = C.neutral) {
  widths.forEach((w, i) => fillRR(ctx, x, y + i * (h + gap), w, h, h / 2, color));
}

/** A wireframe image box: outline with a cross through it. */
export function imageBox(ctx, x, y, w, h, color = "rgba(11,26,60,0.28)") {
  strokeRR(ctx, x, y, w, h, 10, color, 2, [10, 8]);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 10);
  ctx.lineTo(x + w - 10, y + h - 10);
  ctx.moveTo(x + w - 10, y + 10);
  ctx.lineTo(x + 10, y + h - 10);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

const letters = typeof Path2D !== "undefined" ? new Path2D(LMP_LETTERS) : null;
const dot = typeof Path2D !== "undefined" ? new Path2D(LMP_DOT) : null;

/** The LMP mark centred on (cx, cy), `size` px across. */
export function lmp(ctx, cx, cy, size, color = C.paper) {
  ctx.save();
  const s = size / 300;
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.translate(-250, -247);
  ctx.fillStyle = color;
  ctx.fill(letters, "evenodd");
  ctx.fill(dot);
  ctx.restore();
}

export function dotGrid(ctx, w, h, step, color, r = 1.6) {
  ctx.fillStyle = color;
  for (let y = step / 2; y < h; y += step) {
    for (let x = step / 2; x < w; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function check(ctx, cx, cy, s, color, width = 3) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.5, cy + s * 0.02);
  ctx.lineTo(cx - s * 0.12, cy + s * 0.38);
  ctx.lineTo(cx + s * 0.55, cy - s * 0.36);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

/** Wrap a string to lines that fit `maxW` in the current font. */
export function wrap(ctx, str, maxW) {
  const words = str.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
