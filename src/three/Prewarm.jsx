import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

const TEXTURE_KEYS = ["map", "alphaMap", "emissiveMap", "normalMap", "roughnessMap", "metalnessMap", "envMap"];

/**
 * Most of the studio is hidden until the scroll reaches it. Left alone, each part would
 * compile its shaders and upload its textures the first time it appears, which shows up
 * as a stutter mid-scroll. While the loader is still on screen, this shows everything
 * once, compiles every shader, uploads every texture, renders one frame (so the shadow
 * shaders are built too), restores the scene, and only then reports ready.
 */
export default function Prewarm({ onReady }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    const later = (fn, frames) => {
      raf = requestAnimationFrame(() => (frames > 1 ? later(fn, frames - 1) : fn()));
    };

    // Wait a couple of frames so every part has set its own starting visibility.
    later(() => {
      if (cancelled) return;
      const hidden = [];
      scene.traverse((o) => {
        if (!o.visible) {
          hidden.push(o);
          o.visible = true;
        }
      });
      try {
        gl.compile(scene, camera);
        scene.traverse((o) => {
          const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
          mats.forEach((m) =>
            TEXTURE_KEYS.forEach((k) => m[k]?.isTexture && gl.initTexture(m[k])),
          );
          mats.forEach((m) =>
            Object.values(m.uniforms ?? {}).forEach((u) => u?.value?.isTexture && gl.initTexture(u.value)),
          );
        });
        gl.render(scene, camera);
      } finally {
        hidden.forEach((o) => (o.visible = false));
      }
      // Let the normal frames run once more before the loader leaves.
      later(() => !cancelled && onReady?.(), 3);
    }, 2);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [gl, scene, camera, onReady]);

  return null;
}
