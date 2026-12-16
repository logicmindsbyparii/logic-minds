import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import Prewarm from "./Prewarm";
import DevelopmentStudio from "./DevelopmentStudio";

// Pixel-ratio range per quality tier. Large high-DPI screens were the main cost,
// so the top of each range stays modest.
const DPR = { high: [1, 1.5], mid: [1, 1.25], low: [1, 1.25] };

/**
 * The hero studio. If the frame rate drops, the pixel ratio steps down (and back up
 * when there is headroom), so scrolling stays smooth on slower machines.
 */
export default function HeroScene({ state, quality, active, onReady }) {
  const [max, min] = [DPR[quality][1], 1];
  const [dpr, setDpr] = useState(max);

  return (
    <Canvas
      className="!absolute inset-0"
      shadows={quality === "low" ? false : "percentage"}
      dpr={dpr}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.NeutralToneMapping,
        toneMappingExposure: 1,
      }}
      camera={{ fov: 38, near: 0.1, far: 90, position: [0.5, 4, 15] }}
      frameloop={active ? "always" : "never"}
      aria-hidden="true"
    >
      <PerformanceMonitor
        flipflops={3}
        // One step down rather than several: each resize costs a moment.
        onDecline={() => setDpr(min)}
        onIncline={() => setDpr((d) => Math.min(max, +(d + 0.25).toFixed(2)))}
        onFallback={() => setDpr(min)}
      >
        <Suspense fallback={null}>
          <DevelopmentStudio state={state} quality={quality} />
          <Prewarm onReady={onReady} />
        </Suspense>
      </PerformanceMonitor>
    </Canvas>
  );
}
