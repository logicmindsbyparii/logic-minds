import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import Panel from "./Panel";
import { C } from "./palette";
import { TRAY } from "./layout";
import { makeBriefTexture, makeLabelTexture, makeTokensTexture } from "./textures/panelTextures";

export const DESIGN_LABELS = [
  { text: "Layout", pos: [-0.62, 2.95, 0.45] },
  { text: "Components", pos: [1.85, 3.02, 0.42] },
  { text: "Typography", pos: [3.05, 2.5, 0.3] },
  { text: "Responsive Design", pos: [0.15, 0.66, 0.65] },
];

/** A floating label that always turns to face the camera. */
function Label({ index, state, texture }) {
  const ref = useRef();
  const mat = useRef();
  const h = 0.15;
  const w = h * texture.userData.aspect;
  useFrame(({ camera }) => {
    const l = state.labels[index];
    const g = ref.current;
    g.visible = l.o > 0.003;
    mat.current.opacity = l.o;
    const [x, y, z] = DESIGN_LABELS[index].pos;
    g.position.set(x, y + (1 - l.o) * -0.12 + l.lift, z);
    g.quaternion.copy(camera.quaternion);
  });
  return (
    <group ref={ref}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial ref={mat} map={texture} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

/** The rack that holds the wireframe sections before the robot assembles them. */
function TrayStand({ quality }) {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: C.neutral, metalness: 1, roughness: 0.25 }), []);
  const navy = useMemo(() => new THREE.MeshStandardMaterial({ color: C.navy, metalness: 0.5, roughness: 0.4 }), []);
  useEffect(
    () => () => {
      steel.dispose();
      navy.dispose();
    },
    [steel, navy],
  );
  const x = TRAY.x - Math.sin(TRAY.rotY) * 0.28;
  const z = TRAY.z - Math.cos(TRAY.rotY) * 0.28;
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.025} material={navy} receiveShadow castShadow={quality !== "low"}>
        <cylinderGeometry args={[0.36, 0.4, 0.05, 48]} />
      </mesh>
      <mesh position-y={1.5} material={steel} castShadow={quality !== "low"}>
        <cylinderGeometry args={[0.028, 0.028, 2.95, 16]} />
      </mesh>
      {TRAY.ys.map((y) => (
        <group key={y} position-y={y}>
          <mesh material={navy} rotation-y={TRAY.rotY}>
            <boxGeometry args={[0.08, 0.05, 0.3]} />
          </mesh>
          <mesh position={[Math.sin(TRAY.rotY) * 0.15, 0, Math.cos(TRAY.rotY) * 0.15]}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshBasicMaterial color={C.electric} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function DesignScene({ state, quality }) {
  const brief = useRef();
  const tokens = useRef();
  const tex = useMemo(
    () => ({
      brief: makeBriefTexture(),
      tokens: makeTokensTexture(),
      labels: DESIGN_LABELS.map((l) => makeLabelTexture(l.text)),
    }),
    [],
  );
  useEffect(
    () => () => {
      tex.brief.dispose();
      tex.tokens.dispose();
      tex.labels.forEach((t) => t.dispose());
    },
    [tex],
  );

  useFrame(({ clock }) => {
    const b = state.brief;
    const t = clock.elapsedTime;
    brief.current.set(b.o, b.s);
    brief.current.group.position.set(b.x, b.y + Math.sin(t * 0.8) * 0.02, b.z);
    brief.current.group.rotation.set(0, b.ry, Math.sin(t * 0.5) * 0.01);

    const k = state.tokens;
    tokens.current.set(k.o);
    tokens.current.group.position.set(3.05, k.y + Math.sin(t * 0.7 + 1) * 0.02, 0.05);
  });

  return (
    <group>
      <Panel ref={brief} texture={tex.brief} width={0.66} height={0.86} />
      <Panel ref={tokens} texture={tex.tokens} width={0.9} height={0.7} rotation-y={-0.5} />
      {DESIGN_LABELS.map((l, i) => (
        <Label key={l.text} index={i} state={state} texture={tex.labels[i]} />
      ))}
      <TrayStand quality={quality} />
    </group>
  );
}
