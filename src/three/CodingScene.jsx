import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import Panel from "./Panel";
import { createLinkMaterial } from "./materials";
import { CODE_FILES, drawCode, drawTree } from "./textures/panelTextures";
import { canvasTexture } from "./textures/draw";
import { CODE_ASPECT, CODE_PANELS, LINKS } from "../animations/heroState";

const CODE_W = 900;
const CODE_H = 640;

/** A code editor whose file types itself as the timeline advances. */
function CodePanel({ index, state }) {
  const ref = useRef();
  const cfg = CODE_PANELS[index];
  const file = CODE_FILES[cfg.file];
  const tex = useMemo(() => canvasTexture(CODE_W, CODE_H, (ctx, w, h) => drawCode(ctx, w, h, file, 0)), [file]);
  const drawn = useRef(-1);
  const lastDraw = useRef(-1);
  useEffect(() => () => tex.dispose(), [tex]);

  useFrame(({ clock }) => {
    const v = state.code[index];
    ref.current.set(v.o);
    const g = ref.current.group;
    g.position.set(cfg.pos[0], cfg.pos[1] - (1 - v.o) * 0.3, cfg.pos[2]);
    // Redraw only when another few characters have been typed, and at most every 70 ms,
    // so a fast scroll doesn't redraw and re-upload every panel on every frame.
    const chars = Math.round(v.chars / 3) * 3;
    const t = clock.elapsedTime;
    if (v.o > 0.003 && chars !== drawn.current && t - lastDraw.current > 0.07) {
      drawn.current = chars;
      lastDraw.current = t;
      tex.userData.redraw((ctx, w, h) => drawCode(ctx, w, h, file, chars));
    }
  });

  return <Panel ref={ref} texture={tex} width={cfg.w} height={cfg.w / CODE_ASPECT} rotation-y={cfg.ry} />;
}

function TreePanel({ state }) {
  const ref = useRef();
  const tex = useMemo(() => canvasTexture(720, 560, (ctx, w, h) => drawTree(ctx, w, h, 0)), []);
  const lit = useRef(0);
  useEffect(() => () => tex.dispose(), [tex]);
  useFrame(() => {
    const v = state.tree;
    ref.current.set(v.o);
    ref.current.group.position.set(3.15, 1.12 - (1 - v.o) * 0.3, 0.72);
    const n = Math.floor(v.lit);
    if (n !== lit.current) {
      lit.current = n;
      tex.userData.redraw((ctx, w, h) => drawTree(ctx, w, h, n));
    }
  });
  return <Panel ref={ref} texture={tex} width={0.95} height={0.74} rotation-y={-0.42} />;
}

/** A connection of light from a code file to the part of the page it builds. */
function Link({ index, state }) {
  const mat = useMemo(() => createLinkMaterial(), []);
  const geo = useMemo(() => new THREE.TubeGeometry(LINKS[index], 96, 0.012, 8, false), [index]);
  const ref = useRef();
  useEffect(
    () => () => {
      mat.dispose();
      geo.dispose();
    },
    [mat, geo],
  );
  useFrame(({ clock }) => {
    const v = state.links[index];
    ref.current.visible = v.draw > 0.002 && v.o > 0.003;
    mat.uniforms.draw.value = v.draw;
    mat.uniforms.opacity.value = v.o;
    mat.uniforms.time.value = clock.elapsedTime;
  });
  return <mesh ref={ref} geometry={geo} material={mat} />;
}

export default function CodingScene({ state }) {
  return (
    <group>
      {CODE_PANELS.map((p, i) => (
        <CodePanel key={p.file} index={i} state={state} />
      ))}
      <TreePanel state={state} />
      {LINKS.map((_, i) => (
        <Link key={i} index={i} state={state} />
      ))}
    </group>
  );
}
