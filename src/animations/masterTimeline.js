import { gsap } from "../lib/scroll";
import { BROWSER, SECTIONS, TRAY, TABLET } from "../three/layout";
import { C } from "../three/palette";
import { CODE_FILES } from "../three/textures/panelTextures";
import { CODE_PANELS, LINKS } from "./heroState";
import { revealIn, revealOut } from "./transitions";

const [BX, BY, BZ] = BROWSER.pos;
const SLOT_Z = BROWSER.depth / 2 + 0.012;
const DOWN = -Math.PI / 2;

/** Chapter boundaries on the 0–100 timeline, used by the progress indicator. */
export const CHAPTERS = [
  { id: "idea", label: "The Idea", start: 2, end: 14 },
  { id: "design", label: "UI Design", start: 14, end: 46 },
  { id: "code", label: "Development", start: 46, end: 66 },
  { id: "test", label: "Testing", start: 66, end: 84 },
  { id: "launch", label: "Launch", start: 84, end: 100 },
];
export const TIMELINE_LENGTH = 100;

/** Camera keyframes: [time, px, py, pz, tx, ty, tz]. */
const CAMERA = [
  [0, -0.9, 2.9, 11.6, -1.1, 1.6, 0],
  [2, -0.9, 2.85, 11.2, -1.1, 1.62, 0],
  [12, -0.4, 2.15, 6.3, 0.1, 1.78, 0.4],
  [16, -2.2, 2.6, 7.2, -1.2, 1.8, 0.6],
  [23, -0.4, 2.45, 7.2, 0.1, 1.8, 0.4],
  [31, 1.6, 2.35, 7.0, 0.7, 1.8, 0.3],
  [39, 3.0, 2.2, 6.4, 0.9, 1.75, 0.2],
  [45, 1.2, 2.3, 7.4, 0.7, 1.85, 0],
  [49, 0.5, 2.7, 8.8, 0.4, 2.2, 0],
  [52, -1.8, 3.0, 6.8, -1.4, 2.6, 0.1],
  [56, -0.2, 2.7, 6.4, -0.1, 2.4, 0.2],
  [60, 1.8, 2.7, 8.0, 1.2, 2.0, 0.2],
  [65, 0.7, 2.3, 8.8, 0.7, 1.8, 0.1],
  [70, -4.4, 2.9, 6.6, -2.2, 1.55, 0.3],
  [74, 0.9, 2.15, 5.5, 0.9, 1.65, 0.2],
  [78, 2.0, 2.5, 8.4, 1.3, 1.65, 0.5],
  [83, 0.9, 2.2, 8.0, 0.9, 1.72, 0.2],
  [88, 0.3, 2.1, 5.6, 0.3, 1.95, 0.3],
  [95, 0.55, 2.25, 6.4, 0.55, 1.95, 0.5],
  [100, -1.2, 4.9, 13.8, 0.4, 1.75, 0],
];

function cameraPath(tl, cam) {
  for (let i = 1; i < CAMERA.length; i++) {
    const [t0] = CAMERA[i - 1];
    const [t1, px, py, pz, tx, ty, tz] = CAMERA[i];
    tl.to(cam, { px, py, pz, tx, ty, tz, duration: t1 - t0, ease: "sine.inOut" }, t0);
  }
}

/** World point where the gripper holds a section: centred on its top edge. */
function grabPoint(i, p) {
  return { x: BX + p.x, y: BY + p.y + (SECTIONS[i].h * p.s) / 2 - 0.04, z: BZ + p.z };
}

/**
 * The robot picks section `i` off the rack, carries it in an arc to the browser,
 * slides it into its slot and lets go. The section and the gripper are tweened with
 * identical eases, so the part stays exactly in the robot's hand.
 */
function pickAndPlace(tl, state, i, at) {
  const v = state.sections[i];
  const arm = state.arm;
  const tray = { x: TRAY.x - BX, y: TRAY.ys[i] - BY, z: TRAY.z - BZ, ry: TRAY.rotY, s: TRAY.scale };
  const slot = { x: 0, y: SECTIONS[i].y, z: SLOT_Z, ry: 0, s: 1 };
  const front = { ...slot, z: SLOT_Z + 0.6 };
  const mid = {
    x: (tray.x + front.x) / 2,
    y: Math.max(tray.y, front.y) + 0.45,
    z: (tray.z + front.z) / 2 + 0.35,
    ry: (tray.ry + front.ry) / 2,
    s: (tray.s + front.s) / 2,
  };
  const g0 = grabPoint(i, tray);
  const gm = grabPoint(i, mid);
  const g1 = grabPoint(i, front);
  const g2 = grabPoint(i, slot);

  tl.to(arm, { x: g0.x, y: g0.y + 0.32, z: g0.z, pitch: DOWN, ry: tray.ry, duration: 0.9, ease: "power2.inOut" }, at);
  tl.to(arm, { y: g0.y, duration: 0.35, ease: "power1.inOut" }, at + 0.9);
  tl.to(arm, { grip: 1, glow: 1, duration: 0.25, ease: "power1.out" }, at + 1.25);

  const carry = (from, to, t, d, ease) => {
    tl.to(v, { x: to.p.x, y: to.p.y, z: to.p.z, ry: to.p.ry, s: to.p.s, duration: d, ease }, t);
    tl.to(arm, { x: to.g.x, y: to.g.y, z: to.g.z, ry: to.p.ry, duration: d, ease }, t);
  };
  carry(null, { p: mid, g: gm }, at + 1.5, 0.85, "sine.in");
  carry(null, { p: front, g: g1 }, at + 2.35, 0.85, "sine.out");
  carry(null, { p: slot, g: g2 }, at + 3.2, 0.45, "power2.inOut");

  tl.to(arm, { grip: 0, glow: 0.3, duration: 0.25 }, at + 3.65);
  tl.to(arm, { y: g2.y + 0.35, z: g2.z + 0.55, duration: 0.5, ease: "power2.out" }, at + 3.9);
  tl.to(v, { design: 1, duration: 1.3, ease: "power1.inOut" }, at + 4.0);
}

/** Move the gripper along a connection curve while the connection draws itself. */
function traceLink(tl, state, i, at, duration) {
  const arm = state.arm;
  const start = LINKS[i].getPoint(0);
  const end = LINKS[i].getPoint(1);
  tl.to(arm, { x: start.x, y: start.y, z: start.z, pitch: -0.35, grip: 0.6, glow: 1, duration: 1.0, ease: "power2.inOut" }, at);
  tl.set(arm, { follow: i, u: 0 }, at + 1.02);
  tl.to(arm, { u: 1, duration, ease: "sine.inOut" }, at + 1.05);
  tl.to(state.links[i], { draw: 1, duration, ease: "sine.inOut" }, at + 1.05);
  tl.set(arm, { follow: -1, x: end.x, y: end.y, z: end.z }, at + 1.05 + duration + 0.02);
}

/**
 * Builds the one timeline behind the hero: five chapters, from an empty artboard to a
 * live website. `dom` holds the overlay elements whose text is revealed in sync.
 */
export function buildMasterTimeline(state, dom) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
  const arm = state.arm;
  const b = state.browser;

  cameraPath(tl, state.cam);

  /* ---------- DOM: landing out, chapters in and out ---------- */
  if (dom.landing) tl.to(dom.landing, { autoAlpha: 0, y: -70, duration: 2.4, ease: "power1.in" }, 0.15);
  if (dom.cue) tl.to(dom.cue, { autoAlpha: 0, duration: 1 }, 0.1);
  const chapterTimes = [
    [3.2, 12.6],
    [15, 42.5],
    [47.6, 63.8],
    [67.8, 82.2],
    [91.8, null],
  ];
  dom.chapters.forEach((el, i) => {
    if (!el) return;
    const [tin, tout] = chapterTimes[i];
    revealIn(tl, el, tin);
    if (tout) revealOut(tl, el, tout);
  });
  if (dom.theme) {
    tl.to(dom.theme, { "--hero-ink": C.paper, "--hero-ink-soft": "rgba(238,234,224,0.72)", "--hero-veil": C.navy, duration: 1.5 }, 46.5);
    tl.to(dom.theme, { "--hero-ink": C.navy, "--hero-ink-soft": "rgba(11,26,60,0.66)", "--hero-veil": C.paper, duration: 1.5 }, 65.6);
  }

  /* ---------- 01 · The idea ---------- */
  tl.fromTo(state.brief, { o: 0, y: 0.95 }, { o: 1, y: 1.95, duration: 2.4, ease: "power3.out" }, 3);
  tl.to(arm, { x: -0.05, y: 2.0, z: 0.75, pitch: -0.5, duration: 1.8 }, 5.2);
  tl.to(arm, { x: 0.06, y: 1.96, z: 0.1, pitch: -0.12, glow: 1, duration: 1.2, ease: "power2.out" }, 7.0);
  tl.to(b, { touch: 1, duration: 1.4, ease: "power1.out" }, 8.1);
  tl.to(arm, { x: -1.0, y: 2.3, z: 1.2, pitch: -1.0, glow: 0.3, duration: 1.6 }, 9.4);
  tl.to(state.brief, { x: -2.0, y: 3.25, z: -0.1, s: 0.62, ry: 0.55, duration: 2.6 }, 11.2);
  tl.to(state.brief, { o: 0, duration: 1.2 }, 13.6);

  /* ---------- 02 · UI design ---------- */
  state.sections.forEach((v, i) => tl.to(v, { appear: 1, duration: 1, ease: "back.out(1.6)" }, 14 + i * 0.28));
  tl.to(b, { grid: 0.85, duration: 1.4 }, 15);
  tl.to(state.labels[0], { o: 1, duration: 1 }, 15.6);
  for (let i = 0; i < SECTIONS.length; i++) pickAndPlace(tl, state, i, 16.4 + i * 4.6);
  tl.to(b, { blank: 0, duration: 1.4 }, 20);
  tl.to(state.labels[1], { o: 1, duration: 1 }, 20.5);
  tl.to(state.labels[2], { o: 1, duration: 1 }, 26.4);
  tl.to(state.tokens, { o: 1, y: 1.85, duration: 1.6, ease: "power3.out" }, 26);
  tl.to(state.labels[3], { o: 1, duration: 1 }, 34.5);
  tl.to(b, { grid: 0, duration: 1.6 }, 40.6);
  state.labels.forEach((l, i) => tl.to(l, { o: 0, lift: 0.15, duration: 1.1 }, 41.2 + i * 0.15));
  tl.to(state.tokens, { o: 0, y: 2.1, duration: 1.3 }, 41.6);
  tl.to(arm, { x: -1.0, y: 2.35, z: 1.2, pitch: -1.1, ry: 0, duration: 1.8 }, 41.0);

  /* ---------- 03 · Development ---------- */
  tl.to(state.env, { dark: 1, duration: 2.4, ease: "power1.inOut" }, 46.2);
  CODE_PANELS.forEach((p, i) => {
    tl.to(state.code[i], { o: 1, duration: 1.3, ease: "power3.out" }, 47 + i * 0.5);
    tl.to(state.code[i], { chars: CODE_FILES[p.file].code.length, duration: 6.5 + i, ease: "none" }, 48 + i);
  });
  tl.to(state.tree, { o: 1, duration: 1.3, ease: "power3.out" }, 48.6);
  tl.to(state.tree, { lit: 6, duration: 8, ease: "none" }, 52);
  traceLink(tl, state, 0, 49.6, 2.6);
  traceLink(tl, state, 1, 53.5, 2.6);
  tl.to(state.links[2], { draw: 1, duration: 2.8, ease: "sine.inOut" }, 55.2);
  tl.to(arm, { x: -1.0, y: 2.4, z: 1.2, pitch: -1.1, grip: 0, glow: 0.3, duration: 1.6 }, 57.4);
  // The interface responds: a pointer travels to the call to action and presses it.
  tl.to(state.cursor, { o: 1, duration: 0.5 }, 58.4);
  tl.fromTo(state.cursor, { x: 0.5, y: -0.25 }, { x: -1.03, y: 0.105, duration: 2.0, ease: "power2.inOut" }, 58.6);
  tl.to(state.cursor, { press: 1, duration: 0.9, ease: "power1.out" }, 60.7);
  tl.to(state.cursor, { o: 0, duration: 0.6 }, 62.4);
  // Wrap up the coding workspace.
  state.code.forEach((c, i) => tl.to(c, { o: 0, duration: 1.2 }, 63.6 + i * 0.2));
  tl.to(state.tree, { o: 0, duration: 1.2 }, 63.8);
  state.links.forEach((l) => tl.to(l, { o: 0, duration: 1.2 }, 64.2));
  tl.to(state.env, { dark: 0.08, duration: 2.4, ease: "power1.inOut" }, 65.4);

  /* ---------- 04 · Testing ---------- */
  const feat = state.sections[2];
  // A first pass shows an unfinished card row, nudged out of line.
  tl.to(feat, { x: 0.12, rz: -0.035, z: SLOT_Z + 0.07, design: 0.62, duration: 0.8, ease: "back.out(2)" }, 66.6);
  tl.to(state.tablet, { o: 1, duration: 1.4, ease: "power3.out" }, 67);
  tl.to(state.phone, { o: 1, duration: 1.4, ease: "power3.out" }, 67.4);
  tl.to(state.checks, { o: 1, duration: 1.4, ease: "power3.out" }, 67.8);
  tl.to(state.checks, { step: 6, duration: 13, ease: "none" }, 68.6);

  // Tablet: scan, then the robot taps the layout into shape.
  tl.to(state.tablet, { scan: 1, duration: 1.8, ease: "none" }, 68.6);
  const tn = [Math.sin(TABLET.rotY), Math.cos(TABLET.rotY)];
  const tap = { x: TABLET.pos[0] + tn[0] * 0.07, y: TABLET.pos[1] + 0.1, z: TABLET.pos[2] + tn[1] * 0.07 };
  tl.to(arm, { x: tap.x + tn[0] * 0.3, y: tap.y, z: tap.z + tn[1] * 0.3, pitch: -0.05, ry: 0, duration: 1.2 }, 69.2);
  tl.to(arm, { x: tap.x, z: tap.z, glow: 1, duration: 0.5, ease: "power2.out" }, 70.4);
  tl.to(state.tablet, { fix: 1, duration: 1.3, ease: "power1.inOut" }, 70.8);
  tl.to(arm, { x: tap.x + tn[0] * 0.4, z: tap.z + tn[1] * 0.4, glow: 0.3, duration: 0.6 }, 72.1);

  // Desktop: grab the misaligned card row and seat it back in its slot.
  const fixFrom = { x: 0.12, y: SECTIONS[2].y, z: SLOT_Z + 0.07, s: 1 };
  const fixTo = { x: 0, y: SECTIONS[2].y, z: SLOT_Z, s: 1 };
  const f0 = grabPoint(2, fixFrom);
  const f1 = grabPoint(2, fixTo);
  tl.to(arm, { x: f0.x, y: f0.y + 0.3, z: f0.z, pitch: DOWN, ry: 0, duration: 1.0 }, 72.8);
  tl.to(arm, { y: f0.y, duration: 0.35, ease: "power1.inOut" }, 73.8);
  tl.to(arm, { grip: 1, glow: 1, duration: 0.25 }, 74.15);
  tl.to(feat, { x: 0, z: SLOT_Z, rz: 0, duration: 0.9, ease: "power2.inOut" }, 74.45);
  tl.to(arm, { x: f1.x, y: f1.y, z: f1.z, duration: 0.9, ease: "power2.inOut" }, 74.45);
  tl.to(feat, { design: 1, duration: 1.0 }, 75.4);
  tl.to(arm, { grip: 0, glow: 0.3, duration: 0.25 }, 75.4);
  tl.to(arm, { y: f1.y + 0.4, z: f1.z + 0.6, duration: 0.6, ease: "power2.out" }, 75.7);

  // Phone: scan and fix.
  tl.to(state.phone, { scan: 1, duration: 1.8, ease: "none" }, 76.2);
  tl.to(state.phone, { fix: 1, duration: 1.3, ease: "power1.inOut" }, 77.9);
  tl.to(arm, { x: -1.0, y: 2.35, z: 1.2, pitch: -1.1, duration: 1.8 }, 79);

  /* ---------- 05 · Launch ---------- */
  tl.to(state.tablet, { o: 0, duration: 1.4 }, 84);
  tl.to(state.phone, { o: 0, duration: 1.4 }, 84.2);
  tl.to(state.checks, { o: 0, duration: 1.4 }, 84.4);
  // The robot folds up and turns away: its work is done.
  tl.to(arm, { x: -3.0, y: 2.5, z: 2.05, pitch: DOWN, ry: 0, glow: 0.2, duration: 2.6 }, 84.2);
  tl.to(state.terminal, { o: 1, duration: 1.2, ease: "power3.out" }, 85.6);
  tl.to(state.terminal, { lines: 9.01, duration: 4.4, ease: "none" }, 86.4);
  tl.to(b, { live: 1, duration: 0.5 }, 90.6);
  tl.to(state.launch, { ring: 1, duration: 2.2, ease: "power1.out" }, 90.7);
  tl.to(state.launch, { flash: 1, duration: 0.5, ease: "power2.out" }, 90.7);
  tl.to(state.launch, { flash: 0, duration: 2.2, ease: "power2.in" }, 91.2);
  tl.to(state.env, { ring: 1, duration: 1.6 }, 90.8);
  tl.to(state.terminal, { o: 0, duration: 1.4 }, 92);
  tl.to(b, { x: 0.55, y: 1.98, z: 0.5, s: 1.3, glow: 0.65, duration: 5.4, ease: "power2.inOut" }, 89.6);

  tl.to({}, { duration: 0.001 }, TIMELINE_LENGTH - 0.001);
  return tl;
}
