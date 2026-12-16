import { useSyncExternalStore } from "react";

function subscribeTo(query) {
  return (callback) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
  };
}

export function useMediaQuery(query) {
  return useSyncExternalStore(
    subscribeTo(query),
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** Phones and small tablets get the lighter 3D build. */
export function useIsMobile() {
  return useMediaQuery("(max-width: 767px)");
}

export function useFinePointer() {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}
