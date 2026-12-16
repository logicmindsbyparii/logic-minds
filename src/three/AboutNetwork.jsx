import Prewarm from "./Prewarm";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import LogoMark3D from "./LogoMark3D";
import { C } from "./palette";
import { createLinkMaterial } from "./materials";
import { canvasTexture, fillRR, font, text, wrap } from "./textures/draw";
import { services } from "../content/services";
import { gsap } from "../lib/scroll";

const NODE_W = 1.25;
const NODE_H = 0.5;

/** Positions: growth on the left arc, systems on the right. */
function layout() {
  const growth = services.filter((s) => s.side === "growth");
  const systems = services.filter((s) => s.side === "systems");
  const place = (list, side) =>
    list.map((s, i) => {
      const n = list.length;
      const a = ((i - (n - 1) / 2) / Math.max(1, n - 1)) * 1.5;
      return { s, side, pos: new THREE.Vector3(side * (2.55 + Math.cos(a) * 0.15), Math.sin(a) * 1.75, -Math.abs(a) * 0.6) };
    });
  return [...place(growth, -1), ...place(systems, 1)];
}

function nodeTexture(service, side) {
  return canvasTexture(500, 200, (ctx, w, h) => {
    fillRR(ctx, 0, 0, w, h, 34, C.paperHi);
    fillRR(ctx, 30, 30, 56, 56, 16, side < 0 ? C.tech : C.electric);
    text(ctx, side < 0 ? "G" : "S", 58, 69, { f: font(760, 26), color: C.paper, align: "center" });
    text(ctx, side < 0 ? "GROWTH" : "SYSTEMS", 104, 66, { f: font(600, 17, '"JetBrains Mono", monospace'), color: C.tech });
    ctx.font = font(700, 32);
    wrap(ctx, service.name, w - 60).slice(0, 2).forEach((line, i) => text(ctx, line, 30, 135 + i * 38, { f: font(700, 32) }));
  });
}

function Network({ inView }) {
  const group = useRef();
  const nodes = useMemo(() => layout(), []);
  const textures = useMemo(() => nodes.map((n) => nodeTexture(n.s, n.side < 0 ? -1 : 1)), [nodes]);
  const links = useMemo(
    () =>
      nodes.map((n) => {
        const start = n.pos.clone().add(new THREE.Vector3(-Math.sign(n.pos.x) * NODE_W * 0.5, 0, 0));
        const mid = new THREE.Vector3(n.pos.x * 0.45, n.pos.y * 0.35, 0.6);
        const curve = new THREE.CatmullRomCurve3([start, mid, new THREE.Vector3(Math.sign(n.pos.x) * 0.55, n.pos.y * 0.12, 0.1)]);
        const mat = createLinkMaterial();
        if (n.side < 0) mat.uniforms.color.value.set(C.techTint);
        return { geo: new THREE.TubeGeometry(curve, 48, 0.012, 6, false), mat };
      }),
    [nodes],
  );
  const drawn = useRef({ v: 0 });
  const started = useRef(false);

  useEffect(
    () => () => {
      textures.forEach((t) => t.dispose());
      links.forEach((l) => {
        l.geo.dispose();
        l.mat.dispose();
      });
    },
    [textures, links],
  );

  // The links draw in the first time the section is actually on screen (not while it warms up).
  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    gsap.to(drawn.current, { v: 1, duration: 2.4, ease: "power2.inOut", delay: 0.2 });
  }, [inView]);

  useFrame(({ clock, pointer }) => {
    const t = clock.elapsedTime;
    const g = group.current;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.x * 0.28 + Math.sin(t * 0.25) * 0.08, 3, 1 / 60);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.12, 3, 1 / 60);
    links.forEach((l, i) => {
      l.mat.uniforms.time.value = t;
      l.mat.uniforms.draw.value = THREE.MathUtils.clamp(drawn.current.v * 1.6 - i * 0.08, 0, 1);
    });
    g.children.forEach((c) => {
      if (c.userData.float !== undefined) c.position.y = c.userData.baseY + Math.sin(t * 0.8 + c.userData.float) * 0.05;
    });
  });

  return (
    <group ref={group}>
      <group rotation-y={0} scale={1}>
        <LogoMark3D size={1.5} />
      </group>
      {nodes.map((n, i) => (
        <group key={n.s.slug} position={n.pos} userData={{ float: i * 1.3, baseY: n.pos.y }} rotation-y={-Math.sign(n.pos.x) * 0.25}>
          <RoundedBox args={[NODE_W + 0.04, NODE_H + 0.04, 0.05]} radius={0.04} smoothness={3} position-z={-0.03}>
            <meshStandardMaterial color={C.neutral} roughness={0.5} />
          </RoundedBox>
          <mesh>
            <planeGeometry args={[NODE_W, NODE_H]} />
            <meshBasicMaterial map={textures[i]} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {links.map((l, i) => (
        <mesh key={i} geometry={l.geo} material={l.mat} />
      ))}
    </group>
  );
}

export default function AboutNetwork({ active, inView, onReady }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ fov: 32, position: [0, 0.2, 9.5] }}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
    >
      <Prewarm onReady={onReady} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 4, 6]} intensity={2.2} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} color={C.paper} position={[0, 4, 4]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1} color={C.electric} position={[-5, 0, 2]} scale={[3, 3, 1]} />
      </Environment>
      <Network inView={inView} />
    </Canvas>
  );
}
