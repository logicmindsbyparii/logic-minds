import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import Panel from "./Panel";
import { C } from "./palette";
import { PHONE, TABLET } from "./layout";
import { createWipeMaterial } from "./materials";
import { makeDeviceTextures } from "./textures/siteTextures";
import { canvasTexture } from "./textures/draw";
import { drawChecks } from "./textures/panelTextures";

const TABLET_TEX = [552, 744];
const PHONE_TEX = [368, 750];

/** A tablet or phone showing the page; a scan line sweeps it and the fixed layout replaces the broken one. */
function Device({ cfg, kind, texSize, stateKey, state, shadows }) {
  const group = useRef();
  const scan = useRef();
  const tex = useMemo(() => makeDeviceTextures(kind, texSize), [kind, texSize]);
  const screen = useMemo(() => createWipeMaterial(tex.broken, tex.fixed, [0, 1]), [tex]);
  const frame = useMemo(
    () => new THREE.MeshStandardMaterial({ color: C.navy, roughness: 0.3, metalness: 0.65, transparent: true }),
    [],
  );
  useEffect(
    () => () => {
      tex.broken.dispose();
      tex.fixed.dispose();
      screen.dispose();
      frame.dispose();
    },
    [tex, screen, frame],
  );

  useFrame(() => {
    const v = state[stateKey];
    const g = group.current;
    g.visible = v.o > 0.003;
    g.position.set(cfg.pos[0], cfg.pos[1] - (1 - v.o) * 0.5, cfg.pos[2]);
    g.scale.setScalar(0.85 + 0.15 * v.o);
    screen.uniforms.progress.value = v.fix;
    screen.uniforms.opacity.value = v.o;
    frame.opacity = v.o;
    const s = scan.current;
    s.visible = v.scan > 0.01 && v.scan < 0.99;
    s.position.y = cfg.h / 2 - v.scan * cfg.h;
  });

  return (
    <group ref={group} rotation-y={cfg.rotY}>
      <RoundedBox
        args={[cfg.w + 0.08, cfg.h + 0.12, 0.05]}
        radius={0.04}
        smoothness={4}
        position-z={-0.028}
        material={frame}
        castShadow={shadows}
      />
      <mesh material={screen}>
        <planeGeometry args={[cfg.w, cfg.h]} />
      </mesh>
      <mesh ref={scan} position-z={0.01}>
        <planeGeometry args={[cfg.w + 0.06, 0.012]} />
        <meshBasicMaterial color={C.electric} toneMapped={false} transparent opacity={0.95} />
      </mesh>
    </group>
  );
}

export default function TestingScene({ state, quality }) {
  const checks = useRef();
  const tex = useMemo(() => canvasTexture(680, 600, (ctx, w, h) => drawChecks(ctx, w, h, 0)), []);
  const drawn = useRef(-1);
  useEffect(() => () => tex.dispose(), [tex]);

  useFrame(() => {
    const v = state.checks;
    checks.current.set(v.o);
    checks.current.group.position.set(3.32, 2.68 - (1 - v.o) * 0.3, 0.05);
    // Redraw in small steps so the running spinner advances smoothly.
    const step = Math.round(v.step * 12) / 12;
    if (v.o > 0.003 && step !== drawn.current) {
      drawn.current = step;
      tex.userData.redraw((ctx, w, h) => drawChecks(ctx, w, h, step));
    }
  });

  const shadows = quality !== "low";
  return (
    <group>
      <Device cfg={TABLET} kind="tablet" texSize={TABLET_TEX} stateKey="tablet" state={state} shadows={shadows} />
      <Device cfg={PHONE} kind="phone" texSize={PHONE_TEX} stateKey="phone" state={state} shadows={shadows} />
      <Panel ref={checks} texture={tex} width={0.86} height={0.76} rotation-y={-0.45} />
    </group>
  );
}
