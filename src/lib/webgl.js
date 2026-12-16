let cached = null;
/** True when the browser can create a WebGL2 or WebGL context. */
export function hasWebGL() {
  if (cached !== null) return cached;
  try {
    const c = document.createElement("canvas");
    cached = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    cached = false;
  }
  return cached;
}

/** A rough quality tier from screen size and hardware hints. */
export function pickQuality(isMobile) {
  if (isMobile) return "low";
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 8;
  if (cores <= 4 || memory <= 4) return "mid";
  return "high";
}
