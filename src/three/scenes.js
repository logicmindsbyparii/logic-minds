// The section scenes, loaded on demand. One list, so the app can fetch them in the
// background once the hero is ready, and the sections find them already loaded.
export const scenes = {
  about: () => import("./AboutNetwork.jsx"),
  services: () => import("./ServicesScene.jsx"),
  process: () => import("./ProcessScene.jsx"),
  contact: () => import("./ContactScene.jsx"),
};

const idle = (fn) =>
  "requestIdleCallback" in window ? window.requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 300);

export function preloadScenes() {
  idle(() => Object.values(scenes).forEach((load) => load().catch(() => {})));
}

/* ---------- Mounting scenes while the page is still ----------
 * Creating a WebGL scene (context, textures, shaders) takes a moment of main-thread work.
 * Done mid-scroll it shows as a stutter, so scenes are mounted one at a time, only when
 * the visitor hasn't scrolled for a short while. LazyCanvas listens for these events. */
export const MOUNT_EVENT = "lm:mount-scene";
let lastScroll = 0;
let listening = false;

export function mountScenesWhenStill(keys) {
  if (!listening) {
    listening = true;
    window.addEventListener("scroll", () => (lastScroll = performance.now()), { passive: true });
  }
  const queue = [...keys];
  const next = () => {
    if (!queue.length) return;
    if (performance.now() - lastScroll < 400) {
      setTimeout(next, 250);
      return;
    }
    idle(() => {
      // The visitor may have started scrolling while we waited for idle time.
      if (performance.now() - lastScroll < 400) return setTimeout(next, 250);
      window.dispatchEvent(new CustomEvent(MOUNT_EVENT, { detail: queue.shift() }));
      setTimeout(next, 900);
    });
  };
  setTimeout(next, 600);
}
