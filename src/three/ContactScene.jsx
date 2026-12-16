import Prewarm from "./Prewarm";
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import LogoMark3D from "./LogoMark3D";
import { C } from "./palette";

function Mark() {
  const g = useRef();
  const rings = useRef();
  useFrame(({ clock, pointer }, dt) => {
    const t = clock.elapsedTime;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, pointer.x * 0.5 + Math.sin(t * 0.3) * 0.2, 2.5, dt);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, -pointer.y * 0.3, 2.5, dt);
    g.current.position.y = Math.sin(t * 0.7) * 0.08;
    rings.current.rotation.z = t * 0.15;
  });
  return (
    <group>
      <group ref={g}>
        <LogoMark3D size={2.4} />
      </group>
      <group ref={rings} rotation-x={1.15}>
        {[2.1, 2.6].map((r, i) => (
          <mesh key={r} rotation-z={i * 0.6}>
            <torusGeometry args={[r, 0.008, 8, 160]} />
            <meshBasicMaterial color={i ? C.techTint : C.electric} transparent opacity={0.7} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function ContactScene({ active, onReady }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ fov: 34, position: [0, 0, 8] }}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
    >
      <Prewarm onReady={onReady} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 3, 5]} intensity={2.4} />
      <pointLight position={[-3, -1, 2]} intensity={12} color={C.electric} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color={C.paper} position={[0, 3, 4]} scale={[6, 2, 1]} />
        <Lightformer form="ring" intensity={1.5} color={C.electric} position={[-4, 0, 2]} scale={2} />
      </Environment>
      <Mark />
    </Canvas>
  );
}
