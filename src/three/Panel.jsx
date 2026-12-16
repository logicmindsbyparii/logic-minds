import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { C } from "./palette";

/**
 * A floating interface panel: the texture on a face, with a thin glass slab behind it
 * so it reads as a physical object in the studio rather than a flat sticker.
 * The ref exposes { group, set(o, scale) } so the parent can fade it from useFrame.
 */
const Panel = forwardRef(function Panel({ texture, width, height, glass = true, children, ...props }, ref) {
  const group = useRef();
  const face = useMemo(
    () => new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }),
    [texture],
  );
  const slab = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: C.paper,
        roughness: 0.12,
        metalness: 0,
        clearcoat: 1,
        transparent: true,
        opacity: 0.45,
      }),
    [],
  );
  useEffect(
    () => () => {
      face.dispose();
      slab.dispose();
    },
    [face, slab],
  );

  useImperativeHandle(ref, () => ({
    group: group.current,
    set(o, scale = 1) {
      const g = group.current;
      if (!g) return;
      g.visible = o > 0.003;
      face.opacity = o;
      slab.opacity = 0.45 * o;
      g.scale.setScalar(scale * (0.9 + 0.1 * o));
    },
  }));

  return (
    <group ref={group} {...props}>
      {glass && (
        <RoundedBox args={[width + 0.05, height + 0.05, 0.02]} radius={0.012} smoothness={2} position-z={-0.014} material={slab} />
      )}
      <mesh material={face}>
        <planeGeometry args={[width, height]} />
      </mesh>
      {children}
    </group>
  );
});

export default Panel;
