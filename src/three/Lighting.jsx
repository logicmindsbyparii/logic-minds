import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { C } from "./palette";

const paper = new THREE.Color(C.paper);
const tech = new THREE.Color(C.tech);

/**
 * Daylight studio lighting that cools into a night-time coding mood as `env.dark` rises.
 * Reflections come from a baked environment of soft boxes, so no HDR file is downloaded.
 */
export default function Lighting({ state, quality }) {
  const key = useRef();
  const hemi = useRef();
  const rim = useRef();
  const fill = useRef();

  useFrame(() => {
    const d = state.env.dark;
    key.current.intensity = THREE.MathUtils.lerp(2.6, 1.1, d);
    hemi.current.intensity = THREE.MathUtils.lerp(0.85, 0.35, d);
    hemi.current.color.copy(paper).lerp(tech, d * 0.6);
    rim.current.intensity = 2 + d * 26 + state.launch.flash * 30;
    fill.current.intensity = 0.55 + d * 0.6;
  });

  const shadows = quality !== "low";
  return (
    <>
      <hemisphereLight ref={hemi} args={[C.paper, C.neutral, 0.85]} />
      <directionalLight
        ref={key}
        position={[4.5, 9, 6.5]}
        intensity={2.6}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={6}
      />
      <directionalLight ref={fill} position={[-7, 4, 3]} intensity={0.55} color={C.techTint ?? "#8DB6DA"} />
      <pointLight ref={rim} position={[0.9, 2.6, -1.6]} color={C.electric} intensity={2} distance={9} decay={1.6} />

      <Environment resolution={quality === "high" ? 256 : 128} frames={1}>
        <color attach="background" args={[C.paper]} />
        <Lightformer form="rect" intensity={2.4} color={C.paper} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} color={C.paper} position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} color={C.paper} position={[6, 2.5, 1]} rotation-y={-Math.PI / 2} scale={[6, 1.5, 1]} />
        <Lightformer form="ring" intensity={1.4} color={C.electric} position={[0, 2, -6]} scale={2.5} />
        <Lightformer form="rect" intensity={0.8} color={C.tech} position={[0, -1, 6]} rotation-x={-Math.PI / 2} scale={[10, 3, 1]} />
      </Environment>
    </>
  );
}
