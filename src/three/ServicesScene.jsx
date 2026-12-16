import Prewarm from "./Prewarm";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { C } from "./palette";
import { SECTIONS } from "./layout";
import { createLinkMaterial } from "./materials";
import { makeSectionTextures } from "./textures/siteTextures";
import * as T from "./textures/serviceTextures";

const PX_PER_UNIT = 360;
const size = (tex) => [tex.image.width / PX_PER_UNIT, tex.image.height / PX_PER_UNIT];

function useTextures(factory) {
  const t = useMemo(factory, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(
    () => () => {
      const all = Array.isArray(t) ? t : Object.values(t);
      all.flat().forEach((x) => x?.dispose?.());
    },
    [t],
  );
  return t;
}

/** A screen on a thin neutral slab. */
function Card({ map, scale = 1, slab = C.neutral, children, ...props }) {
  const [w, h] = size(map).map((v) => v * scale);
  return (
    <group {...props}>
      <RoundedBox args={[w + 0.05, h + 0.05, 0.05]} radius={0.035} smoothness={3} position-z={-0.03}>
        <meshStandardMaterial color={slab} roughness={0.45} metalness={0.1} />
      </RoundedBox>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
      {children}
    </group>
  );
}

/** A flowing connection along fixed points. */
function Flow({ points, color = C.electric, radius = 0.014 }) {
  const { geo, mat } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const m = createLinkMaterial();
    m.uniforms.color.value.set(color);
    m.uniforms.draw.value = 1;
    return { geo: new THREE.TubeGeometry(curve, 64, radius, 6, false), mat: m };
  }, [points, color, radius]);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  useFrame(({ clock }) => (mat.uniforms.time.value = clock.elapsedTime));
  return <mesh geometry={geo} material={mat} />;
}

/** Wraps one service visual: it grows in when active and sinks away otherwise. */
function Slot({ index, activeRef, children }) {
  const ref = useRef();
  const w = useRef(index === 0 ? 1 : 0);
  useFrame((_, dt) => {
    const target = activeRef.current === index ? 1 : 0;
    w.current = THREE.MathUtils.damp(w.current, target, target ? 3.2 : 5, dt);
    const k = w.current;
    const g = ref.current;
    g.visible = k > 0.005;
    const e = 1 - Math.pow(1 - k, 3);
    g.scale.setScalar(0.72 + 0.28 * e);
    g.position.y = (1 - e) * (target ? -0.9 : 0.9);
    g.rotation.y = (1 - e) * (index % 2 ? 0.7 : -0.7);
  });
  return <group ref={ref}>{children}</group>;
}

/* ---------- 1 · Social media ---------- */
function Social() {
  const t = useTextures(() => ({ cal: T.calendarTexture(), posts: [0, 1, 2].map((i) => T.postTexture(i)) }));
  const refs = useRef([]);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      // Each post takes its turn to be "published": it lifts and turns to the viewer.
      const phase = (time * 0.35 + i / 3) % 1;
      const pub = Math.sin(Math.min(1, phase * 3) * Math.PI);
      g.position.y = -0.62 + pub * 0.22 + Math.sin(time + i) * 0.02;
      g.rotation.y = (1 - i) * 0.32 * (1 - pub);
    });
  });
  return (
    <group>
      <Card map={t.cal} position={[0, 0.42, -0.7]} />
      {t.posts.map((m, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)} position={[(i - 1) * 1.12, -0.62, 0.45 + (i === 1 ? 0.2 : 0)]}>
          <Card map={m} scale={0.95} rotation-z={(1 - i) * 0.05} />
        </group>
      ))}
    </group>
  );
}

/* ---------- 2 · Digital marketing ---------- */
function Marketing() {
  const t = useTextures(() => [T.campaignTexture(), T.audienceTexture(), T.enquiriesTexture()]);
  const pts1 = useMemo(() => [[-1.05, -0.95, 0.35], [-0.7, -1.2, 0.6], [-0.35, -0.95, 0.45]], []);
  const pts2 = useMemo(() => [[0.35, -0.95, 0.45], [0.7, -1.2, 0.6], [1.05, -0.95, 0.35]], []);
  return (
    <group position-y={0.15}>
      {t.map((m, i) => (
        <Card key={i} map={m} scale={0.62} position={[(i - 1) * 1.4, 0, i === 1 ? 0.3 : 0]} rotation-y={(1 - i) * 0.28} />
      ))}
      <Flow points={pts1} />
      <Flow points={pts2} />
    </group>
  );
}

/* ---------- 3 · Websites & SEO ---------- */
function Websites() {
  const t = useTextures(() => makeSectionTextures().map((s) => (s.wire.dispose(), s.design)));
  const refs = useRef([]);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime % 7;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const start = 0.4 + i * 0.55;
      const k = THREE.MathUtils.clamp((time - start) / 0.7, 0, 1);
      const out = THREE.MathUtils.clamp((time - 6.2) / 0.6, 0, 1);
      const e = 1 - Math.pow(1 - k, 3);
      g.position.x = (1 - e) * 1.6;
      g.position.z = 0.05 + (1 - e) * 0.8 + out * 0.4;
      g.rotation.y = (1 - e) * -0.6;
      g.scale.setScalar(Math.max(0.001, e * (1 - out)));
    });
  });
  const W = 2.6;
  return (
    <group scale={0.95}>
      <RoundedBox args={[W + 0.1, 1.6 + 0.25, 0.07]} radius={0.04} smoothness={3} position={[0, 0.06, -0.04]}>
        <meshStandardMaterial color={C.navy} metalness={0.5} roughness={0.35} />
      </RoundedBox>
      <mesh position-z={0.0}>
        <planeGeometry args={[W, 1.6]} />
        <meshBasicMaterial color={C.paperHi} toneMapped={false} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-1.18 + i * 0.1, 0.885, 0.001]}>
          <circleGeometry args={[0.025, 16]} />
          <meshBasicMaterial color={C.neutral} toneMapped={false} />
        </mesh>
      ))}
      {SECTIONS.map((s, i) => (
        <group key={s.key} position-y={s.y}>
          <group ref={(el) => (refs.current[i] = el)}>
            <mesh>
              <planeGeometry args={[s.w, s.h]} />
              <meshBasicMaterial map={t[i]} toneMapped={false} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/* ---------- 4 · CRM ---------- */
function CRM() {
  const t = useTextures(() => ({ board: T.pipelineTexture(), leads: [0, 1, 2, 3, 4, 5].map((i) => T.leadTexture(i)) }));
  const refs = useRef([]);
  const [bw, bh] = size(t.board).map((v) => v * 0.95);
  const colX = (c) => -bw / 2 + ((32 + c * 238 + 111) / 1000) * bw;
  const topY = bh / 2 - (170 / 620) * bh;
  useFrame(({ clock }) => {
    const time = clock.elapsedTime * 0.32;
    refs.current.forEach((g, i) => {
      if (!g) return;
      // Leads advance column by column; easing makes each move a deliberate hand-off.
      const p = (time + i * 0.62) % 4;
      const col = Math.floor(p);
      const f = THREE.MathUtils.smootherstep(p - col, 0.65, 1);
      const x = THREE.MathUtils.lerp(colX(col), colX(Math.min(3, col + 1)), col === 3 ? 0 : f);
      const slot = i % 3;
      g.position.set(x, topY - slot * 0.42 - 0.05, 0.08 + f * 0.15 * (col === 3 ? 0 : 1));
      g.rotation.z = Math.sin(f * Math.PI) * -0.06;
    });
  });
  return (
    <group>
      <Card map={t.board} scale={0.95} position-z={-0.1} />
      {t.leads.map((m, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)}>
          <Card map={m} scale={0.42} slab={C.paper} />
        </group>
      ))}
    </group>
  );
}

/* ---------- 5 · ERP ---------- */
const MODULES = [
  ["Billing", "₹", [-1.4, 0.85, 0.5]],
  ["Inventory", "□", [1.4, 0.85, 0.5]],
  ["Staff", "◎", [-1.4, -0.85, 0.5]],
  ["Reports", "▤", [1.4, -0.85, 0.5]],
];
const ERP_FLOWS = MODULES.map(([, , p]) => [
  [p[0] * 0.78, p[1] * 0.8, 0.45],
  [p[0] * 0.55, p[1] * 0.5, 0.3],
  [p[0] * 0.25, p[1] * 0.2, 0.0],
]);
function ERP() {
  const t = useTextures(() => ({ dash: T.dashboardTexture(), mods: MODULES.map(([l, g]) => T.moduleTexture(l, g)) }));
  const refs = useRef([]);
  useFrame(({ clock }) => {
    refs.current.forEach((g, i) => g && (g.position.y = MODULES[i][2][1] + Math.sin(clock.elapsedTime * 0.9 + i * 1.6) * 0.05));
  });
  return (
    <group>
      <Card map={t.dash} scale={0.95} position-z={-0.2} slab={C.navy} />
      {t.mods.map((m, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)} position={MODULES[i][2]}>
          <Card map={m} scale={0.75} rotation-y={-Math.sign(MODULES[i][2][0]) * 0.25} />
        </group>
      ))}
      {ERP_FLOWS.map((pts, i) => (
        <Flow key={i} points={pts} />
      ))}
    </group>
  );
}

/* ---------- 6 · Hospital & clinic ---------- */
const CARE_FLOWS = [
  [[-0.95, 0.75, 0.2], [-0.7, 1.0, 0.4], [-0.4, 0.8, 0.35]],
  [[0.4, 0.8, 0.35], [0.7, 1.0, 0.4], [0.95, 0.75, 0.2]],
];
function Healthcare() {
  const t = useTextures(() => [T.appointmentTexture(), T.patientTexture(), T.billingTexture()]);
  const glow = useRef();
  useFrame(({ clock }) => {
    // A highlight walks the patient's journey: booking, consultation, billing.
    const p = (clock.elapsedTime * 0.3) % 3;
    const i = Math.floor(p);
    glow.current.position.x = (i - 1) * 1.38;
    glow.current.material.opacity = Math.sin((p - i) * Math.PI) * 0.9;
  });
  return (
    <group position-y={0.1}>
      {t.map((m, i) => (
        <Card key={i} map={m} scale={0.58} position={[(i - 1) * 1.38, 0, i === 1 ? 0.3 : 0]} rotation-y={(1 - i) * 0.25} slab={i === 1 ? C.navy : C.neutral} />
      ))}
      <mesh ref={glow} position={[0, -1.12, 0.4]}>
        <planeGeometry args={[1.0, 0.04]} />
        <meshBasicMaterial color={C.electric} transparent toneMapped={false} />
      </mesh>
      <Flow points={CARE_FLOWS[0]} />
      <Flow points={CARE_FLOWS[1]} />
    </group>
  );
}

/* ---------- 7 · Mobile & web apps ---------- */
function Apps() {
  const t = useTextures(() => ({ phone: T.phoneAppTexture(), desk: T.desktopAppTexture() }));
  const phone = useRef();
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    phone.current.rotation.y = -0.3 + Math.sin(time * 0.5) * 0.12;
    phone.current.position.y = -0.2 + Math.sin(time * 0.8) * 0.05;
  });
  const [pw, ph] = size(t.phone).map((v) => v * 0.55);
  return (
    <group>
      <group position={[-0.45, 0.2, -0.3]}>
        <RoundedBox args={[2.9, 1.85, 0.08]} radius={0.05} smoothness={3} position-z={-0.05}>
          <meshStandardMaterial color={C.navy} metalness={0.55} roughness={0.32} />
        </RoundedBox>
        <mesh>
          <planeGeometry args={[2.78, 1.72]} />
          <meshBasicMaterial map={t.desk} toneMapped={false} />
        </mesh>
      </group>
      <group ref={phone} position={[1.4, -0.2, 0.6]}>
        <RoundedBox args={[pw + 0.08, ph + 0.1, 0.08]} radius={0.06} smoothness={4} position-z={-0.05}>
          <meshStandardMaterial color={C.navy} metalness={0.6} roughness={0.3} />
        </RoundedBox>
        <mesh>
          <planeGeometry args={[pw, ph]} />
          <meshBasicMaterial map={t.phone} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

const VISUALS = [Social, Marketing, Websites, CRM, ERP, Healthcare, Apps];

function Rig({ children }) {
  const ref = useRef();
  useFrame(({ pointer }, dt) => {
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, pointer.x * 0.18, 3, dt);
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, -pointer.y * 0.08, 3, dt);
  });
  return <group ref={ref}>{children}</group>;
}

export default function ServicesScene({ active, activeRef, onReady }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ fov: 34, position: [0, 0.1, 7.4] }}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
    >
      <Prewarm onReady={onReady} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 5, 6]} intensity={2} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} color={C.paper} position={[0, 4, 4]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={0.8} color={C.electric} position={[5, 0, 2]} scale={[3, 3, 1]} />
      </Environment>
      <Rig>
        {VISUALS.map((V, i) => (
          <Slot key={i} index={i} activeRef={activeRef}>
            <V />
          </Slot>
        ))}
      </Rig>
    </Canvas>
  );
}
