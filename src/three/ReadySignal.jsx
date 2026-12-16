import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

/** Calls onReady once the scene has drawn a few frames (textures uploaded, shaders compiled). */
export default function ReadySignal({ onReady, frames = 3 }) {
  const count = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    count.current += 1;
    if (count.current > frames) {
      done.current = true;
      onReady?.();
    }
  });
  return null;
}
