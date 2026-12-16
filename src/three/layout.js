// World layout for the development studio. Units are metres.
export const PX = 640; // texture pixels per world unit for website sections

export const BROWSER = {
  pos: [0.9, 1.78, 0],
  w: 2.6,
  h: 1.6,
  chrome: 0.15,
  bezel: 0.05,
  depth: 0.07,
};

const SECTION_HEIGHTS = [
  ["nav", 0.14],
  ["hero", 0.62],
  ["features", 0.42],
  ["cta", 0.24],
  ["footer", 0.18],
];

/** The five website sections the robot assembles, with their slot inside the browser (local y). */
export const SECTIONS = (() => {
  let top = BROWSER.h / 2;
  return SECTION_HEIGHTS.map(([key, h]) => {
    const y = top - h / 2;
    top -= h;
    return { key, h, w: BROWSER.w, y };
  });
})();

/** Where the sections wait before assembly: a glass rack beside the robot. */
export const TRAY = {
  x: -3.05,
  z: 1.05,
  rotY: 0.55,
  scale: 0.5,
  ys: [2.62, 2.2, 1.72, 1.3, 0.94],
};

export const ROBOT = {
  base: [-1.9, 0, 0.95],
  shoulderY: 1.22,
  l1: 2.05,
  l2: 1.85,
  tool: 0.42,
};

export const TABLET = { pos: [-2.35, 1.45, 0.12], rotY: 0.42, w: 0.92, h: 1.24 };
export const PHONE = { pos: [3.05, 1.32, 0.8], rotY: -0.38, w: 0.5, h: 1.02 };
