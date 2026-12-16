import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { C } from "./palette";
import { ROBOT } from "./layout";
import { LINKS } from "../animations/heroState";

const { l1: L1, l2: L2, tool: TOOL, shoulderY } = ROBOT;
const YAW_Y = 0.58;
const tmp = new THREE.Vector3();

/**
 * Analytic inverse kinematics for a 6-axis style arm: base yaw, then a planar
 * shoulder–elbow–wrist chain that puts the tool tip on the target at the
 * requested tool pitch (absolute angle in the arm's plane; -π/2 points down).
 */
export function solveIK(base, target, pitch) {
  const dx = target.x - base[0];
  const dz = target.z - base[2];
  const yaw = Math.atan2(-dz, dx);
  const r = Math.hypot(dx, dz);
  const h = target.y - shoulderY;
  const wr = r - TOOL * Math.cos(pitch);
  const wh = h - TOOL * Math.sin(pitch);
  const d = THREE.MathUtils.clamp(Math.hypot(wr, wh), Math.abs(L1 - L2) + 0.05, L1 + L2 - 0.002);
  const c2 = THREE.MathUtils.clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1);
  const q2 = -Math.acos(c2); // elbow-up
  const q1 = Math.atan2(wh, wr) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
  const q3 = pitch - q1 - q2;
  return { yaw, q1, q2, q3 };
}

function useRobotMaterials() {
  return useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({
        color: C.paper,
        roughness: 0.34,
        metalness: 0.08,
        clearcoat: 0.85,
        clearcoatRoughness: 0.18,
      }),
      joint: new THREE.MeshStandardMaterial({ color: C.navy, roughness: 0.38, metalness: 0.55 }),
      steel: new THREE.MeshStandardMaterial({ color: C.neutral, roughness: 0.2, metalness: 1 }),
      rubber: new THREE.MeshStandardMaterial({ color: "#0a1430", roughness: 0.85, metalness: 0 }),
      tech: new THREE.MeshStandardMaterial({ color: C.tech, roughness: 0.4, metalness: 0.45 }),
      led: new THREE.MeshBasicMaterial({ color: C.electric, toneMapped: false }),
    }),
    [],
  );
}

/** A joint hub: a short cylinder whose axis runs along Z, with steel end caps. */
function Hub({ r, len, m }) {
  return (
    <group>
      <mesh rotation-x={Math.PI / 2} material={m.joint} castShadow>
        <cylinderGeometry args={[r, r, len, 40]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-z={len / 2 + 0.012} material={m.steel}>
        <cylinderGeometry args={[r * 0.55, r * 0.6, 0.024, 32]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-z={-len / 2 - 0.012} material={m.steel}>
        <cylinderGeometry args={[r * 0.6, r * 0.55, 0.024, 32]} />
      </mesh>
      <mesh position-z={len / 2 - 0.02} material={m.led}>
        <torusGeometry args={[r * 0.82, 0.008, 8, 48]} />
      </mesh>
    </group>
  );
}

export default function RoboticArm({ state, quality }) {
  const m = useRobotMaterials();
  const yawRef = useRef();
  const shoulderRef = useRef();
  const elbowRef = useRef();
  const wristRef = useRef();
  const rollRef = useRef();
  const fingerA = useRef();
  const fingerB = useRef();
  const ledMat = m.led;

  const cable = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, 0.12, 0.2),
      new THREE.Vector3(L1 * 0.35, 0.24, 0.21),
      new THREE.Vector3(L1 * 0.7, 0.22, 0.21),
      new THREE.Vector3(L1 - 0.05, 0.12, 0.2),
    ]);
    return new THREE.TubeGeometry(curve, 40, 0.022, 8, false);
  }, []);

  useFrame(({ clock }) => {
    const a = state.arm;
    const t = clock.elapsedTime;
    // Target: either a tweened point, or a point travelling along a connection curve.
    if (a.follow >= 0) LINKS[a.follow].getPoint(a.u, tmp);
    else tmp.set(a.x, a.y, a.z);
    // A slow breathing drift keeps the machine alive while the visitor reads.
    tmp.x += Math.sin(t * 0.7) * 0.012;
    tmp.y += Math.sin(t * 0.9 + 1) * 0.015;

    const { yaw, q1, q2, q3 } = solveIK(ROBOT.base, tmp, a.pitch);
    yawRef.current.rotation.y = yaw;
    shoulderRef.current.rotation.z = q1;
    elbowRef.current.rotation.z = q2;
    wristRef.current.rotation.z = q3;
    // Turn the gripper so its fingers close across the panel it is holding.
    const down = THREE.MathUtils.clamp(-Math.sin(a.pitch), 0, 1);
    rollRef.current.rotation.x = (yaw - a.ry) * down;
    const gap = THREE.MathUtils.lerp(0.085, 0.019, a.grip);
    fingerA.current.position.z = gap;
    fingerB.current.position.z = -gap;
    ledMat.color.setRGB(0.14 + a.glow * 0.2, 0.25 + a.glow * 0.2, 1);
  });

  const shadows = quality !== "low";

  return (
    <group position={ROBOT.base}>
      {/* Fixed base */}
      <mesh position-y={0.03} material={m.joint} receiveShadow castShadow={shadows}>
        <cylinderGeometry args={[0.6, 0.64, 0.06, 64]} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh
          key={i}
          position={[Math.cos((i / 6) * Math.PI * 2) * 0.52, 0.07, Math.sin((i / 6) * Math.PI * 2) * 0.52]}
          material={m.steel}
        >
          <cylinderGeometry args={[0.025, 0.025, 0.03, 12]} />
        </mesh>
      ))}
      <mesh position-y={0.32} material={m.paint} castShadow={shadows}>
        <cylinderGeometry args={[0.34, 0.42, 0.52, 64]} />
      </mesh>
      <mesh position-y={0.56} rotation-x={Math.PI / 2} material={m.led}>
        <torusGeometry args={[0.345, 0.01, 8, 64]} />
      </mesh>

      {/* Yaw axis */}
      <group ref={yawRef} position-y={YAW_Y}>
        <mesh position-y={0.07} material={m.joint} castShadow={shadows}>
          <cylinderGeometry args={[0.39, 0.39, 0.14, 64]} />
        </mesh>
        <RoundedBox args={[0.52, 0.56, 0.6]} radius={0.1} smoothness={4} position={[0, 0.4, 0]} material={m.paint} castShadow={shadows} />
        <mesh position={[0, 0.4, 0.305]} material={m.tech}>
          <boxGeometry args={[0.3, 0.3, 0.012]} />
        </mesh>

        {/* Shoulder */}
        <group ref={shoulderRef} position-y={shoulderY - YAW_Y}>
          <Hub r={0.21} len={0.66} m={m} />
          <RoundedBox args={[L1, 0.3, 0.34]} radius={0.1} smoothness={4} position={[L1 / 2, 0, 0]} material={m.paint} castShadow={shadows} />
          <mesh position={[L1 * 0.52, 0, 0]} material={m.joint}>
            <boxGeometry args={[L1 * 0.58, 0.12, 0.352]} />
          </mesh>
          <mesh geometry={cable} material={m.rubber} />

          {/* Elbow */}
          <group ref={elbowRef} position-x={L1}>
            <Hub r={0.17} len={0.5} m={m} />
            <RoundedBox args={[L2, 0.22, 0.26]} radius={0.08} smoothness={4} position={[L2 / 2, 0, 0]} material={m.paint} castShadow={shadows} />
            <mesh position={[L2 * 0.5, 0, 0]} material={m.joint}>
              <boxGeometry args={[L2 * 0.5, 0.08, 0.272]} />
            </mesh>

            {/* Wrist */}
            <group ref={wristRef} position-x={L2}>
              <Hub r={0.11} len={0.32} m={m} />
              <group ref={rollRef}>
                <mesh position-x={0.09} rotation-z={-Math.PI / 2} material={m.steel} castShadow={shadows}>
                  <cylinderGeometry args={[0.085, 0.095, 0.12, 32]} />
                </mesh>
                <mesh position-x={0.155} rotation-y={Math.PI / 2} material={m.led}>
                  <torusGeometry args={[0.088, 0.009, 8, 40]} />
                </mesh>
                <RoundedBox args={[0.12, 0.17, 0.26]} radius={0.03} smoothness={3} position={[0.22, 0, 0]} material={m.joint} castShadow={shadows} />
                <mesh ref={fingerA} position={[0.36, 0, 0.085]} material={m.steel} castShadow={shadows}>
                  <boxGeometry args={[0.17, 0.06, 0.022]} />
                </mesh>
                <mesh ref={fingerB} position={[0.36, 0, -0.085]} material={m.steel} castShadow={shadows}>
                  <boxGeometry args={[0.17, 0.06, 0.022]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
