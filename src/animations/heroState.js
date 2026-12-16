import * as THREE from "three";
import { BROWSER, SECTIONS, TRAY } from "../three/layout";

/** Code panels in the development scene (world space). */
export const CODE_PANELS = [
  { file: "app", pos: [-3.0, 2.85, 0.0], ry: 0.5, w: 1.45 },
  { file: "hero", pos: [-0.72, 3.42, -0.4], ry: 0.12, w: 1.45 },
  { file: "enquiry", pos: [3.3, 2.6, 0.12], ry: -0.45, w: 1.45 },
];
export const CODE_ASPECT = 900 / 640;

/** World position of a section's slot inside the browser at its design-time transform. */
export function slotWorld(i, dx = 0, dy = 0) {
  return new THREE.Vector3(BROWSER.pos[0] + dx, BROWSER.pos[1] + SECTIONS[i].y + dy, BROWSER.pos[2] + 0.06);
}

/** Connections the robot draws from code to the interface. */
export const LINKS = [
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.36, 2.72, -0.3),
    new THREE.Vector3(-1.5, 3.15, 0.5),
    new THREE.Vector3(-0.5, 2.8, 0.45),
    slotWorld(0, -0.7, 0),
  ]),
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.72, 2.9, -0.3),
    new THREE.Vector3(-0.45, 2.6, 0.5),
    new THREE.Vector3(-0.05, 2.25, 0.45),
    slotWorld(1, -0.62, 0.05),
  ]),
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.6, 2.45, -0.16),
    new THREE.Vector3(2.55, 1.85, 0.55),
    new THREE.Vector3(2.15, 1.45, 0.4),
    slotWorld(3, 0.95, 0),
  ]),
];

/**
 * Every value the 3D scene reads each frame. The master timeline tweens these;
 * components read them in useFrame, so scrolling never re-renders React.
 */
export function createHeroState() {
  const [bx, by, bz] = BROWSER.pos;
  return {
    progress: 0,
    intro: { k: 0 },
    mouse: { x: 0, y: 0 },
    // Matches the first CAMERA keyframe in masterTimeline.js.
    cam: { px: -0.9, py: 2.9, pz: 11.6, tx: -1.1, ty: 1.6, tz: 0, fov: 38 },
    arm: { x: -1.0, y: 2.35, z: 1.25, pitch: -Math.PI / 2, ry: 0, grip: 0, glow: 0.3, follow: -1, u: 0 },
    env: { dark: 0, ring: 0.15 },
    browser: { x: bx, y: by, z: bz, s: 1, blank: 1, grid: 0, live: 0, touch: 0, glow: 0 },
    brief: { o: 0, x: -0.25, y: 0.9, z: 1.1, ry: 0.42, s: 0.9 },
    tokens: { o: 0, y: 1.6 },
    labels: [0, 1, 2, 3].map(() => ({ o: 0, lift: 0 })),
    // Section positions are local to the browser group.
    sections: SECTIONS.map((s, i) => ({
      x: TRAY.x - bx,
      y: TRAY.ys[i] - by,
      z: TRAY.z - bz,
      ry: TRAY.rotY,
      rz: 0,
      s: TRAY.scale,
      appear: 0,
      design: 0,
    })),
    code: CODE_PANELS.map(() => ({ o: 0, chars: 0, rise: 0 })),
    tree: { o: 0, lit: 0 },
    links: LINKS.map(() => ({ draw: 0, o: 1 })),
    cursor: { o: 0, x: 0.2, y: -0.2, press: 0 },
    tablet: { o: 0, fix: 0, scan: 0 },
    phone: { o: 0, fix: 0, scan: 0 },
    checks: { o: 0, step: 0 },
    terminal: { o: 0, lines: 0 },
    launch: { ring: 0, flash: 0 },
  };
}
