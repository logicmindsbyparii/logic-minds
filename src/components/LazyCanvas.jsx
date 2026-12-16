import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { MOUNT_EVENT } from "../three/scenes";

/**
 * Mounts a 3D scene well before its section reaches the viewport, lets it draw its
 * first frames off screen (so textures and shaders are ready), then fades it in.
 * While loading, a soft placeholder shows instead of an empty box. Rendering pauses
 * whenever the scene is off screen. `load` is a dynamic import of the scene module.
 */
export default function LazyCanvas({ load, id, className = "", placeholder = true, ...props }) {
  const ref = useRef();
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [Scene] = useState(() => lazy(load));
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const el = ref.current;
    const nearIO = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "1600px 0px" });
    const visIO = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px 0px" });
    nearIO.observe(el);
    visIO.observe(el);
    // The app may mount this scene early, while the page is still (see mountScenesWhenStill).
    const onMount = (e) => e.detail === id && setNear(true);
    window.addEventListener(MOUNT_EVENT, onMount);
    return () => {
      nearIO.disconnect();
      visIO.disconnect();
      window.removeEventListener(MOUNT_EVENT, onMount);
    };
  }, [id]);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {placeholder && (
        <div
          className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
        >
          <div className="size-40 animate-pulse rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-tech)_22%,transparent),transparent_70%)]" />
        </div>
      )}
      {near && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          <Suspense fallback={null}>
            {/* Until its first frames are drawn the scene keeps rendering, even off screen. */}
            {/* `active` keeps it drawing; `inView` is only true when the visitor can actually see it. */}
            <Scene active={visible || !ready} inView={visible} onReady={onReady} {...props} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
