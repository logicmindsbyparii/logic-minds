import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { C } from "./palette";
import { BROWSER, SECTIONS } from "./layout";
import { createWipeMaterial } from "./materials";
import { makeBlankTexture, makeChromeTexture, makeGridTexture, makeSectionTextures } from "./textures/siteTextures";

const SLOT_Z = BROWSER.depth / 2 + 0.012;
const FRAME_W = BROWSER.w + BROWSER.bezel * 2;
const FRAME_H = BROWSER.h + BROWSER.chrome + BROWSER.bezel * 2;
const FRAME_Y = BROWSER.chrome / 2;

const ease = (x) => 1 - Math.pow(1 - THREE.MathUtils.clamp(x, 0, 1), 3);

/** One website section: a thin card whose front face reveals the design over the wireframe. */
function Section({ index, state, textures, edgeMat, shadows }) {
  const ref = useRef();
  const s = SECTIONS[index];
  const front = useMemo(() => createWipeMaterial(textures.wire, textures.design), [textures]);
  const materials = useMemo(() => [edgeMat, edgeMat, edgeMat, edgeMat, front, edgeMat], [edgeMat, front]);
  useEffect(() => () => front.dispose(), [front]);

  useFrame(() => {
    const v = state.sections[index];
    const g = ref.current;
    g.position.set(v.x, v.y, v.z);
    g.rotation.set(0, v.ry, v.rz);
    g.scale.setScalar(Math.max(0.0001, v.s * ease(v.appear)));
    g.visible = v.appear > 0.001;
    front.uniforms.progress.value = v.design;
  });

  return (
    <group ref={ref}>
      <mesh material={materials} castShadow={shadows}>
        <boxGeometry args={[s.w, s.h, 0.014]} />
      </mesh>
    </group>
  );
}

/** A minimal pointer, used to show the built interface responding. */
function Cursor({ state }) {
  const ref = useRef();
  const ripple = useRef();
  const shape = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(0, -0.11);
    sh.lineTo(0.03, -0.083);
    sh.lineTo(0.052, -0.125);
    sh.lineTo(0.068, -0.117);
    sh.lineTo(0.047, -0.076);
    sh.lineTo(0.085, -0.074);
    sh.closePath();
    return new THREE.ShapeGeometry(sh);
  }, []);
  useFrame(() => {
    const c = state.cursor;
    ref.current.visible = c.o > 0.01;
    ref.current.position.set(c.x, c.y, SLOT_Z + 0.04);
    ref.current.scale.setScalar(1 - c.press * 0.18);
    ripple.current.visible = c.press > 0.01;
    ripple.current.position.set(c.x + 0.01, c.y - 0.02, SLOT_Z + 0.035);
    ripple.current.scale.setScalar(0.2 + c.press * 1.4);
    ripple.current.material.opacity = (1 - c.press) * 0.9 * c.o;
  });
  return (
    <>
      <group ref={ref}>
        <mesh geometry={shape} position-z={0.001}>
          <meshBasicMaterial color={C.navy} toneMapped={false} />
        </mesh>
        <mesh geometry={shape} scale={1.18} position={[-0.006, 0.008, 0]}>
          <meshBasicMaterial color={C.paper} toneMapped={false} />
        </mesh>
      </group>
      <mesh ref={ripple}>
        <ringGeometry args={[0.05, 0.062, 48]} />
        <meshBasicMaterial color={C.electric} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </>
  );
}

export default function WebsiteCanvas({ state, quality }) {
  const group = useRef();
  const blankMat = useRef();
  const gridMat = useRef();
  const liveMat = useRef();
  const touchRef = useRef();
  const ringRef = useRef();
  const glowRef = useRef();
  const shadows = quality !== "low";

  const tex = useMemo(
    () => ({
      sections: makeSectionTextures(),
      blank: makeBlankTexture(),
      grid: makeGridTexture(),
      chromeDev: makeChromeTexture(false),
      chromeLive: makeChromeTexture(true),
    }),
    [],
  );
  const mats = useMemo(
    () => ({
      frame: new THREE.MeshStandardMaterial({ color: C.navy, roughness: 0.32, metalness: 0.6 }),
      edge: new THREE.MeshStandardMaterial({ color: C.neutral, roughness: 0.6, metalness: 0.1 }),
    }),
    [],
  );
  const glowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(35,64,255,0.9)");
    g.addColorStop(0.45, "rgba(35,64,255,0.25)");
    g.addColorStop(1, "rgba(35,64,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useEffect(
    () => () => {
      tex.sections.forEach((s) => {
        s.wire.dispose();
        s.design.dispose();
      });
      [tex.blank, tex.grid, tex.chromeDev, tex.chromeLive, glowTex].forEach((t) => t.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    },
    [tex, mats, glowTex],
  );

  useFrame(({ clock }) => {
    const b = state.browser;
    const intro = ease(state.intro.k);
    group.current.position.set(b.x, b.y + (1 - intro) * -0.25, b.z);
    group.current.scale.setScalar(b.s * (0.86 + 0.14 * intro));
    blankMat.current.opacity = b.blank * intro;
    gridMat.current.opacity = b.grid;
    liveMat.current.opacity = b.live;
    // Touch ripple when the robot first taps the empty artboard.
    const tr = touchRef.current;
    tr.visible = b.touch > 0.01 && b.touch < 0.99;
    tr.scale.setScalar(0.15 + b.touch * 2.2);
    tr.material.opacity = (1 - b.touch) * 0.8;
    // Launch: a ring of light leaves the browser, and a soft glow blooms behind it.
    const l = state.launch;
    ringRef.current.visible = l.ring > 0.01 && l.ring < 0.99;
    ringRef.current.scale.setScalar(1 + l.ring * 2.4);
    ringRef.current.material.opacity = (1 - l.ring) * 0.9;
    glowRef.current.material.opacity = b.glow * (0.85 + Math.sin(clock.elapsedTime * 1.6) * 0.15);
  });

  return (
    <group ref={group}>
      <mesh ref={glowRef} position={[0, FRAME_Y, -0.3]} scale={[FRAME_W * 2.1, FRAME_H * 2.1, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={glowTex} transparent depthWrite={false} toneMapped={false} opacity={0} />
      </mesh>

      <RoundedBox
        args={[FRAME_W, FRAME_H, BROWSER.depth]}
        radius={0.035}
        smoothness={4}
        position-y={FRAME_Y}
        material={mats.frame}
        castShadow={shadows}
        receiveShadow={shadows}
      />
      {/* Address bar: dev server, then the live domain */}
      <mesh position={[0, BROWSER.h / 2 + BROWSER.chrome / 2, BROWSER.depth / 2 + 0.002]}>
        <planeGeometry args={[FRAME_W - 0.02, BROWSER.chrome]} />
        <meshBasicMaterial map={tex.chromeDev} toneMapped={false} />
      </mesh>
      <mesh position={[0, BROWSER.h / 2 + BROWSER.chrome / 2, BROWSER.depth / 2 + 0.003]}>
        <planeGeometry args={[FRAME_W - 0.02, BROWSER.chrome]} />
        <meshBasicMaterial ref={liveMat} map={tex.chromeLive} transparent opacity={0} toneMapped={false} />
      </mesh>

      {/* Page base and the empty artboard */}
      <mesh position-z={BROWSER.depth / 2 + 0.001}>
        <planeGeometry args={[BROWSER.w, BROWSER.h]} />
        <meshBasicMaterial color={C.paper} toneMapped={false} />
      </mesh>
      <mesh position-z={BROWSER.depth / 2 + 0.002}>
        <planeGeometry args={[BROWSER.w, BROWSER.h]} />
        <meshBasicMaterial ref={blankMat} map={tex.blank} transparent toneMapped={false} />
      </mesh>
      <mesh ref={touchRef} position={[-0.7, 0.12, BROWSER.depth / 2 + 0.006]}>
        <ringGeometry args={[0.08, 0.095, 64]} />
        <meshBasicMaterial color={C.electric} transparent toneMapped={false} depthWrite={false} />
      </mesh>

      {SECTIONS.map((s, i) => (
        <Section key={s.key} index={i} state={state} textures={tex.sections[i]} edgeMat={mats.edge} shadows={shadows} />
      ))}

      {/* 12-column grid laid over the page while it is designed */}
      <mesh position-z={SLOT_Z + 0.02}>
        <planeGeometry args={[BROWSER.w, BROWSER.h]} />
        <meshBasicMaterial ref={gridMat} map={tex.grid} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>

      <Cursor state={state} />

      <mesh ref={ringRef} position={[0, FRAME_Y, 0.05]}>
        <ringGeometry args={[1.62, 1.66, 128]} />
        <meshBasicMaterial color={C.electric} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

export { SLOT_Z };
