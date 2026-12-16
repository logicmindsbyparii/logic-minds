import * as THREE from "three";
import { C } from "./palette";

const electric = new THREE.Color(C.electric);

/**
 * Reveals texture B over texture A with a travelling edge of electric blue.
 * `dir` weights the sweep: (1,0) left→right, (0,1) top→bottom.
 */
export function createWipeMaterial(a, b, dir = [0.72, 0.28]) {
  return new THREE.ShaderMaterial({
    uniforms: {
      mapA: { value: a },
      mapB: { value: b },
      progress: { value: 0 },
      opacity: { value: 1 },
      dir: { value: new THREE.Vector2(dir[0], dir[1]) },
      edgeColor: { value: electric.clone() },
    },
    transparent: true,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D mapA;
      uniform sampler2D mapB;
      uniform float progress;
      uniform float opacity;
      uniform vec2 dir;
      uniform vec3 edgeColor;
      varying vec2 vUv;
      void main() {
        vec4 a = texture2D(mapA, vUv);
        vec4 b = texture2D(mapB, vUv);
        float coord = vUv.x * dir.x + (1.0 - vUv.y) * dir.y;
        float front = progress * 1.08;
        float m = 1.0 - smoothstep(front - 0.035, front, coord);
        vec4 col = mix(a, b, m);
        float band = 1.0 - smoothstep(0.0, 0.012, abs(coord - front + 0.012));
        band *= step(0.001, progress) * step(progress, 0.999);
        col.rgb = mix(col.rgb, edgeColor, band * 0.95);
        gl_FragColor = vec4(col.rgb, col.a * opacity);
        #include <colorspace_fragment>
      }
    `,
  });
}

/** A glowing connection that draws itself along a tube, with pulses flowing toward the target. */
export function createLinkMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      draw: { value: 0 },
      opacity: { value: 1 },
      time: { value: 0 },
      color: { value: electric.clone() },
    },
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float draw;
      uniform float opacity;
      uniform float time;
      uniform vec3 color;
      varying vec2 vUv;
      void main() {
        if (vUv.x > draw) discard;
        float pulse = smoothstep(0.75, 1.0, fract(vUv.x * 6.0 - time * 0.9));
        float head = smoothstep(draw - 0.06, draw, vUv.x);
        float a = (0.55 + pulse * 0.45 + head * 0.8) * opacity;
        gl_FragColor = vec4(color * (1.0 + head * 1.5), a);
        #include <colorspace_fragment>
      }
    `,
  });
}
