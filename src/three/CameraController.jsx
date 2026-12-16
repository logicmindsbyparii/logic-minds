import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ROBOT } from "./layout";

const pos = new THREE.Vector3();
const target = new THREE.Vector3();
const dir = new THREE.Vector3();
const right = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
// Phones: how much closer than a full fit, and how far the shot slides towards the robot.
const PORTRAIT_ZOOM = 0.8;
const ROBOT_FOCUS_X = 0.7;
const ROBOT_PULL = 0.82;
const ease = (x) => 1 - Math.pow(1 - THREE.MathUtils.clamp(x, 0, 1), 3);

/**
 * Places the camera from the timeline's keyframes. Portrait screens pull back so the
 * whole set stays in frame; the pointer adds a small, damped parallax; the opening
 * intro glides in from further away.
 */
export default function CameraController({ state }) {
  const sm = useRef({ x: 0, y: 0 });
  const view = useRef("");

  useFrame(({ camera, size }, delta) => {
    const c = state.cam;
    const aspect = size.width / size.height;
    const pull = aspect < 1.5 ? Math.pow(THREE.MathUtils.clamp(1.5 / aspect, 1, 3.1), 0.82) : 1;

    target.set(c.tx, c.ty, c.tz);
    // Portrait pulls back less than the full fit, so the robot reads larger on phones;
    // on the landing (before scrolling) the opening shot is the widest, so it closes in a little more.
    const landing = 1 - THREE.MathUtils.smoothstep(state.progress ?? 0, 0.004, 0.03);
    const fit = aspect < 1 ? pull * (PORTRAIT_ZOOM - 0.16 * landing) : pull;
    pos.set(c.px, c.py, c.pz).sub(target).multiplyScalar(fit).add(target);
    if (aspect < 1) {
      target.y += 0.15 * fit;
      // Slide the shot towards the robot so it sits near the centre of a phone screen.
      const dx = (ROBOT.base[0] + ROBOT_FOCUS_X - target.x) * ROBOT_PULL;
      target.x += dx;
      pos.x += dx;
    }

    // On wide screens, frame the subject right of centre so the story text has room on the left.
    if (aspect > 1.15) {
      dir.subVectors(target, pos);
      const dist = dir.length();
      right.crossVectors(dir, UP).normalize();
      // In the story chapters the copy column is on the left, so the shot moves further right
      // and steps back a little, keeping the robot clear of the text. The landing keeps its own framing.
      const story = 1 - landing;
      const off = (Math.min(0.16, (aspect - 1.15) * 0.25) + story * Math.min(0.1, (aspect - 1.15) * 0.2)) * dist;
      pos.addScaledVector(dir.normalize(), -story * 0.1 * dist);
      pos.addScaledVector(right, -off);
      target.addScaledVector(right, -off);
    }

    const m = sm.current;
    m.x = THREE.MathUtils.damp(m.x, state.mouse.x, 2.5, delta);
    m.y = THREE.MathUtils.damp(m.y, state.mouse.y, 2.5, delta);
    pos.x += m.x * 0.35;
    pos.y += m.y * 0.18;

    const i = 1 - ease(state.intro.k);
    pos.z += i * 5;
    pos.y += i * 1.6;
    pos.x -= i * 1.2;

    // Portrait: on the landing the copy sits at the bottom, so the shot rises to the top half;
    // in the story chapters the copy sits at the top, so the shot moves down. A view offset
    // shifts the image without changing perspective.
    if (aspect < 1) {
      const k = THREE.MathUtils.smoothstep(state.progress ?? 0, 0.004, 0.03);
      const y = Math.round(size.height * THREE.MathUtils.lerp(0.16, -0.13, k));
      const key = `${size.width}x${size.height}:${y}`;
      if (key !== view.current) {
        view.current = key;
        camera.setViewOffset(size.width, size.height, 0, y, size.width, size.height);
      }
    } else if (view.current) {
      view.current = "";
      camera.clearViewOffset();
    }

    camera.position.copy(pos);
    camera.lookAt(target);
    if (Math.abs(camera.fov - c.fov) > 0.01) {
      camera.fov = c.fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}
