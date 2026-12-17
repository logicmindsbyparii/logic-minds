import Prewarm from "./Prewarm";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { C } from "./palette";
import { createLinkMaterial } from "./materials";
import { canvasTexture, fillRR, font, text } from "./textures/draw";
import { process } from "../content/services";

const NODES = [
  [-4.2, 0, 0.6],
  [-2.1, 0.35, -0.5],
  [0, 0, 0.4],
  [2.1, 0.4, -0.5],
  [4.2, 0.1, 0.5],
].map((p) => new THREE.Vector3(...p));
const PATH = new THREE.CatmullRomCurve3(NODES, false, "catmullrom", 0.5);
const smooth = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);

function labelTexture(i, name) {
  return canvasTexture(420, 110, (ctx, w, h) => {
    fillRR(ctx, 2, 2, w - 4, h - 4, (h - 4) / 2, C.navy);
    text(ctx, String(i + 1).padStart(2, "0"), 44, 68, { f: font(600, 26, '"JetBrains Mono", monospace'), color: C.electricTint });
    text(ctx, name.toUpperCase(), 100, 70, { f: font(760, 34), color: C.paper });
  });
}

/* Stage objects: each one says what happens at that step. */
function Discover({ k }) {
  const sweep = useRef();
  useFrame((_, dt) => (sweep.current.rotation.z -= dt * 1.4));
  return (
    <group position-y={0.75} rotation-x={-Math.PI / 2.4}>
      {[0.55, 0.38, 0.2].map((r) => (
        <mesh key={r}>
          <torusGeometry args={[r, 0.012, 8, 64]} />
          <meshBasicMaterial color={C.tech} toneMapped={false} />
        </mesh>
      ))}
      <mesh ref={sweep}>
        <circleGeometry args={[0.55, 32, 0, Math.PI / 4]} />
        <meshBasicMaterial color={C.electric} transparent opacity={0.45} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Plan() {
  const tex = useMemo(
    () =>
      canvasTexture(400, 300, (ctx, w, h) => {
        fillRR(ctx, 0, 0, w, h, 20, C.tech);
        ctx.strokeStyle = "rgba(238,234,224,0.18)";
        for (let x = 20; x < w; x += 20) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 20; y < h; y += 20) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        ctx.strokeStyle = C.paper;
        ctx.lineWidth = 4;
        ctx.strokeRect(40, 40, 140, 90);
        ctx.strokeRect(220, 40, 140, 220);
        ctx.strokeRect(40, 170, 140, 90);
        fillRR(ctx, 236, 56, 90, 16, 8, C.electric);
      }),
    [],
  );
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position-y={0.7} rotation-x={-0.5}>
      <planeGeometry args={[1.2, 0.9]} />
      <meshBasicMaterial map={tex} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Build({ k }) {
  const refs = useRef([]);
  useFrame(() => {
    refs.current.forEach((m, i) => {
      if (!m) return;
      const p = smooth(0.15 + i * 0.22, 0.4 + i * 0.22, k.current);
      m.position.y = 0.17 + i * 0.27 + (1 - p) * 1.2;
      m.scale.setScalar(Math.max(0.001, p));
    });
  });
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <RoundedBox key={i} ref={(el) => (refs.current[i] = el)} args={[0.75 - i * 0.12, 0.24, 0.55 - i * 0.08]} radius={0.04} smoothness={3}>
          <meshStandardMaterial color={[C.paper, C.tech, C.electric][i]} roughness={0.4} metalness={0.1} />
        </RoundedBox>
      ))}
    </group>
  );
}

function Launch({ k }) {
  const panel = useRef();
  const trail = useRef();
  useFrame(({ clock }) => {
    const p = smooth(0.1, 1, k.current);
    // A shorter lift than before, so the launched screen stays below the section heading.
    panel.current.position.y = 0.6 + p * 0.25 + Math.sin(clock.elapsedTime * 1.5) * 0.04 * p;
    trail.current.scale.y = Math.max(0.001, p * 0.75);
    trail.current.position.y = 0.2 + p * 0.375;
  });
  return (
    <group>
      <mesh ref={trail}>
        <boxGeometry args={[0.02, 1, 0.02]} />
        <meshBasicMaterial color={C.electric} toneMapped={false} />
      </mesh>
      <RoundedBox ref={panel} args={[0.8, 0.5, 0.05]} radius={0.04} smoothness={3}>
        <meshStandardMaterial color={C.navy} metalness={0.5} roughness={0.3} />
      </RoundedBox>
    </group>
  );
}

function Grow({ k }) {
  const refs = useRef([]);
  useFrame(() => {
    refs.current.forEach((m, i) => {
      if (!m) return;
      const h = (0.3 + i * 0.28) * smooth(0.1 + i * 0.12, 0.6 + i * 0.12, k.current) + 0.001;
      m.scale.y = h;
      m.position.y = 0.08 + h / 2;
    });
  });
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} position-x={(i - 1.5) * 0.24}>
          <boxGeometry args={[0.16, 1, 0.16]} />
          <meshStandardMaterial color={i === 3 ? C.electric : C.tech} roughness={0.35} metalness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

const OBJECTS = [Discover, Plan, Build, Launch, Grow];

function Station({ index, progressRef }) {
  const group = useRef();
  const ring = useRef();
  const label = useRef();
  const k = useRef(0);
  const tex = useMemo(() => labelTexture(index, process[index].name), [index]);
  useEffect(() => () => tex.dispose(), [tex]);
  const Obj = OBJECTS[index];

  useFrame(() => {
    const p = progressRef.current * (NODES.length - 1);
    k.current = THREE.MathUtils.clamp(p - index + 1, 0, 1);
    // Lights up at the halfway point between stations, when the stage card switches too.
    const on = smooth(0.35, 0.65, k.current);
    ring.current.material.color.set(on > 0.5 ? C.electric : C.neutral);
    ring.current.scale.setScalar(1 + on * 0.12);
    group.current.position.y = NODES[index].y + on * 0.12;
    label.current.material.opacity = 0.35 + on * 0.65;
  });

  return (
    <group ref={group} position={NODES[index]}>
      <mesh position-y={0.04} receiveShadow>
        <cylinderGeometry args={[0.85, 0.9, 0.08, 64]} />
        <meshStandardMaterial color={C.paper} roughness={0.5} />
      </mesh>
      <mesh ref={ring} position-y={0.085} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.78, 0.84, 64]} />
        <meshBasicMaterial color={C.neutral} toneMapped={false} />
      </mesh>
      <Obj k={k} />
      <mesh ref={label} position={[0.4, 0.02, 1.15]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.15, 0.3]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Pipeline({ progressRef }) {
  const { geo, mat, base } = useMemo(() => {
    const m = createLinkMaterial();
    return {
      geo: new THREE.TubeGeometry(PATH, 200, 0.035, 8, false),
      mat: m,
      base: new THREE.MeshBasicMaterial({ color: C.neutral, toneMapped: false }),
    };
  }, []);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
      base.dispose();
    },
    [geo, mat, base],
  );
  const look = useMemo(() => new THREE.Vector3(), []);
  const cam = useMemo(() => new THREE.Vector3(), []);
  const smoothP = useRef(0);

  useFrame(({ camera, clock, size, pointer }, dt) => {
    smoothP.current = THREE.MathUtils.damp(smoothP.current, progressRef.current, 4, dt);
    const p = smoothP.current;
    mat.uniforms.draw.value = p;
    mat.uniforms.time.value = clock.elapsedTime;
    // The camera travels beside the path, looking slightly ahead.
    const portrait = size.width < size.height;
    // Portrait shows one station at a time: the camera dwells on each and moves quickly between them.
    const f = p * (NODES.length - 1);
    const stepped = (Math.floor(f) + smooth(0.3, 0.7, f - Math.floor(f))) / (NODES.length - 1);
    PATH.getPoint(portrait ? Math.min(stepped, 1) : THREE.MathUtils.clamp(p * 0.92 + 0.04, 0, 1), look);
    const back = portrait ? 9.5 : 6.6;
    // Landscape: at the start, frame the path to the left so the first station sits right of the step card;
    // the shift fades out along the path so the last station is not pushed off the right edge.
    const shift = portrait ? 0 : -1.1 * (1 - p);
    cam.set(look.x * (portrait ? 1 : 0.55) + shift + pointer.x * 0.4, 2.9 + pointer.y * 0.2, back);
    camera.position.lerp(cam, 1 - Math.exp(-dt * 4));
    // Short landscape screens (about 720px tall): aim a little higher so the scene sits lower, clear of the heading.
    const lift = portrait ? 0 : THREE.MathUtils.clamp((900 - size.height) / 180, 0, 1) * 0.35;
    camera.lookAt(look.x * (portrait ? 1 : 0.75) + shift, 0.6 + lift, 0);
  });

  return (
    <group>
      <mesh geometry={geo} material={base} position-y={-0.001} />
      <mesh geometry={geo} material={mat} scale={1.02} />
    </group>
  );
}

export default function ProcessScene({ active, progressRef, onReady }) {
  return (
    <Canvas
      dpr={[1, 1.25]}
      camera={{ fov: 36, position: [-2, 3, 7] }}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
    >
      <Prewarm onReady={onReady} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} color={C.paper} position={[0, 5, 3]} scale={[10, 3, 1]} />
      </Environment>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
        <planeGeometry args={[30, 12]} />
        <shadowMaterial opacity={0.12} />
      </mesh>
      <Pipeline progressRef={progressRef} />
      {NODES.map((_, i) => (
        <Station key={i} index={i} progressRef={progressRef} />
      ))}
    </Canvas>
  );
}
