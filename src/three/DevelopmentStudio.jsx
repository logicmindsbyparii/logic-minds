import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { C } from "./palette";
import Lighting from "./Lighting";
import CameraController from "./CameraController";
import RoboticArm from "./RoboticArm";
import WebsiteCanvas from "./WebsiteCanvas";
import DesignScene from "./DesignScene";
import CodingScene from "./CodingScene";
import TestingScene from "./TestingScene";
import LaunchScene from "./LaunchScene";

const paper = new THREE.Color(C.paper);
const navy = new THREE.Color(C.navy);
const neutral = new THREE.Color(C.neutral);
const navySoft = new THREE.Color(C.navySoft);
const bg = new THREE.Color();

/** Curved wall of architectural fins with a lit backdrop between them. */
function FinWall({ state, count }) {
  const fins = useRef();
  const backdrop = useRef();
  const R = 9.6;
  const center = [0.6, 0, 2.4];
  const span = 1.0;

  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(1, 1, 1);
    const p = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const a = -span + (i / (count - 1)) * span * 2;
      p.set(center[0] + Math.sin(a) * R, 3.4, center[2] - Math.cos(a) * R);
      q.setFromEuler(new THREE.Euler(0, -a, 0));
      m.compose(p, q, s);
      fins.current.setMatrixAt(i, m);
    }
    fins.current.instanceMatrix.needsUpdate = true;
  }, [count]);

  useFrame(() => {
    const d = state.env.dark;
    backdrop.current.color.copy(paper).lerp(navySoft, d * 0.9);
    backdrop.current.color.offsetHSL(0, 0, state.launch.flash * 0.1);
  });

  return (
    <group>
      <instancedMesh ref={fins} args={[null, null, count]} castShadow={false} receiveShadow>
        <boxGeometry args={[0.16, 6.8, 0.7]} />
        <meshStandardMaterial color={C.paper} roughness={0.7} metalness={0.02} />
      </instancedMesh>
      <mesh position={[center[0], 3.4, center[2]]} rotation-y={Math.PI}>
        <cylinderGeometry args={[R + 0.6, R + 0.6, 6.8, 64, 1, true, -span - 0.05, span * 2 + 0.1]} />
        <meshBasicMaterial ref={backdrop} color={C.paper} side={THREE.BackSide} toneMapped={false} fog />
      </mesh>
    </group>
  );
}

/**
 * Data lanes behind the work: thin vertical channels with packets travelling up them,
 * like requests moving through a system. Structured, not scattered.
 */
function DataLanes({ state, lanes }) {
  const packets = useRef();
  const PER_LANE = 3;
  const Z = -3.6;
  const H = 5.6;
  const xs = useMemo(() => Array.from({ length: lanes }, (_, i) => -3.4 + (i / (lanes - 1)) * 8.6), [lanes]);
  const seeds = useMemo(
    () =>
      xs.flatMap((x, l) =>
        Array.from({ length: PER_LANE }, (_, k) => ({ x, off: (k / PER_LANE + l * 0.137) % 1, speed: 0.05 + (l % 3) * 0.018 })),
      ),
    [xs],
  );
  const mats = useMemo(
    () => ({
      lane: new THREE.MeshBasicMaterial({ color: C.tech, transparent: true, opacity: 0.16, toneMapped: false, depthWrite: false }),
      packet: new THREE.MeshBasicMaterial({ color: C.electric, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false }),
    }),
    [],
  );
  useEffect(
    () => () => {
      mats.lane.dispose();
      mats.packet.dispose();
    },
    [mats],
  );
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    seeds.forEach((d, i) => {
      const k = (d.off + t * d.speed) % 1;
      p.set(d.x, 0.3 + k * H, Z + 0.02);
      sc.set(0.035, Math.max(0.001, 0.24 * Math.sin(k * Math.PI)), 1);
      m.compose(p, q, sc);
      packets.current.setMatrixAt(i, m);
    });
    packets.current.instanceMatrix.needsUpdate = true;
    const d = state.env.dark;
    mats.lane.opacity = 0.16 + d * 0.22;
    mats.packet.opacity = 0.5 + d * 0.5;
  });

  return (
    <group>
      {xs.map((x) => (
        <mesh key={x} position={[x, 0.3 + H / 2, Z]} material={mats.lane}>
          <planeGeometry args={[0.01, H]} />
        </mesh>
      ))}
      <instancedMesh ref={packets} args={[null, null, seeds.length]} material={mats.packet}>
        <planeGeometry />
      </instancedMesh>
    </group>
  );
}

export default function DevelopmentStudio({ state, quality }) {
  const { scene } = useThree();
  const floor = useRef();
  const ring = useRef();
  const platform = useRef();

  useEffect(() => {
    scene.background = new THREE.Color(C.paper);
    scene.fog = new THREE.Fog(C.paper, 13, 34);
    return () => {
      scene.background = null;
      scene.fog = null;
    };
  }, [scene]);

  useFrame(() => {
    const d = state.env.dark;
    bg.copy(paper).lerp(navy, d);
    scene.background.copy(bg);
    scene.fog.color.copy(bg);
    floor.current.color.copy(neutral).lerp(navySoft, d);
    platform.current.color.copy(paper).lerp(navy, d * 0.75);
    ring.current.color.setRGB(0.14, 0.25, 1).multiplyScalar(0.4 + state.env.ring * 1.6);
  });

  const low = quality === "low";
  return (
    <>
      <Lighting state={state} quality={quality} />
      <CameraController state={state} />

      {/* Floor and work platform */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial ref={floor} color={C.neutral} roughness={0.92} metalness={0} />
      </mesh>
      <mesh position={[0.4, 0.025, 0.9]} receiveShadow>
        <cylinderGeometry args={[4.7, 4.75, 0.05, 96]} />
        <meshStandardMaterial ref={platform} color={C.paper} roughness={0.42} metalness={0.06} />
      </mesh>
      <mesh position={[0.4, 0.052, 0.9]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[4.48, 4.52, 160]} />
        <meshBasicMaterial ref={ring} color={C.electric} toneMapped={false} />
      </mesh>
      <mesh position={[0.4, 0.051, 0.9]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[3.2, 3.21, 128]} />
        <meshBasicMaterial color={C.tech} transparent opacity={0.35} toneMapped={false} />
      </mesh>

      <FinWall state={state} count={low ? 30 : 46} />
      <DataLanes state={state} lanes={low ? 7 : 11} />

      <RoboticArm state={state} quality={quality} />
      <WebsiteCanvas state={state} quality={quality} />
      <DesignScene state={state} quality={quality} />
      <CodingScene state={state} />
      <TestingScene state={state} quality={quality} />
      <LaunchScene state={state} />
    </>
  );
}
