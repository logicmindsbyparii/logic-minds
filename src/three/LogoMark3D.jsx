import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { C } from "./palette";
import { LMP_CENTER, LMP_DOT, LMP_LETTERS } from "../lib/lmp";

function shapesFrom(d) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><path d="${d}" fill="#fff" fill-rule="evenodd"/></svg>`;
  return new SVGLoader().parse(svg).paths.flatMap((p) => p.toShapes());
}

function roundedSquare(size, r) {
  const s = size / 2;
  const sh = new THREE.Shape();
  sh.moveTo(-s + r, -s);
  sh.lineTo(s - r, -s);
  sh.quadraticCurveTo(s, -s, s, -s + r);
  sh.lineTo(s, s - r);
  sh.quadraticCurveTo(s, s, s - r, s);
  sh.lineTo(-s + r, s);
  sh.quadraticCurveTo(-s, s, -s, s - r);
  sh.lineTo(-s, -s + r);
  sh.quadraticCurveTo(-s, -s, -s + r, -s);
  return sh;
}

/**
 * The LMP mark from the brand logo, extruded as a physical tile.
 * Traced path from the original site; drawn in SVG space (y down), so y is flipped.
 */
export default function LogoMark3D({ size = 1.6, tile = true }) {
  const parts = useMemo(() => {
    const bevel = { bevelEnabled: true, bevelSegments: 3, curveSegments: 8 };
    const letters = new THREE.ExtrudeGeometry(shapesFrom(LMP_LETTERS), { ...bevel, depth: 24, bevelThickness: 4, bevelSize: 2 });
    const dot = new THREE.ExtrudeGeometry(shapesFrom(LMP_DOT), { ...bevel, depth: 24, bevelThickness: 4, bevelSize: 2 });
    letters.translate(-LMP_CENTER.x, -LMP_CENTER.y, 0);
    dot.translate(-LMP_CENTER.x, -LMP_CENTER.y, 0);
    const base = new THREE.ExtrudeGeometry(roundedSquare(360, 76), { ...bevel, depth: 18, bevelThickness: 12, bevelSize: 12, curveSegments: 16 });
    base.translate(0, 0, -30);
    return {
      letters,
      dot,
      base,
      letterMat: new THREE.MeshPhysicalMaterial({ color: C.paper, roughness: 0.3, clearcoat: 0.6, metalness: 0.05 }),
      tileMat: new THREE.MeshStandardMaterial({ color: C.tech, roughness: 0.5, metalness: 0.2 }),
    };
  }, []);
  useEffect(() => () => Object.values(parts).forEach((p) => p.dispose?.()), [parts]);

  const s = size / 360;
  return (
    <group scale={[s, -s, s]}>
      {tile && <mesh geometry={parts.base} material={parts.tileMat} />}
      <mesh geometry={parts.letters} material={parts.letterMat} />
      <mesh geometry={parts.dot} material={parts.letterMat} />
    </group>
  );
}
