import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import Panel from "./Panel";
import { canvasTexture } from "./textures/draw";
import { drawTerminal } from "./textures/panelTextures";

/** The build-and-deploy terminal that runs just before the site goes live. */
export default function LaunchScene({ state }) {
  const term = useRef();
  const tex = useMemo(() => canvasTexture(820, 420, (ctx, w, h) => drawTerminal(ctx, w, h, 0)), []);
  const drawn = useRef(-1);
  useEffect(() => () => tex.dispose(), [tex]);

  useFrame(() => {
    const v = state.terminal;
    term.current.set(v.o);
    term.current.group.position.set(-2.4, 2.35 - (1 - v.o) * 0.3, 0.45);
    const n = Math.floor(v.lines);
    if (v.o > 0.003 && n !== drawn.current) {
      drawn.current = n;
      tex.userData.redraw((ctx, w, h) => drawTerminal(ctx, w, h, n));
    }
  });

  return <Panel ref={term} texture={tex} width={1.3} height={0.666} rotation-y={0.45} />;
}
