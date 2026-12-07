import * as THREE from 'three'

// Flame intensity incl. flicker, shared by the flame and its halo. 0 = darkness.
export const lightUniforms = {
  uLight: { value: 0 },
}

const worldVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export function glowMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uLight: lightUniforms.uLight, uOpacity: { value: 1 } },
    vertexShader: worldVertex,
    fragmentShader: /* glsl */ `
      uniform float uLight, uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r2 = dot(p, p);
        float a = exp(-r2 * 4.5) * 0.4 + exp(-r2 * 40.0) * 0.5;
        gl_FragColor = vec4(vec3(1.0, 0.702, 0.278) * a * uLight * uOpacity, 1.0);
      }
    `,
  })
}

export function flameMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uLight: lightUniforms.uLight, uTime: { value: 0 }, uOpacity: { value: 1 }, uLean: { value: 0 } },
    vertexShader: worldVertex,
    fragmentShader: /* glsl */ `
      uniform float uLight, uTime, uOpacity, uLean;
      varying vec2 vUv;
      void main() {
        // The plane is twice as wide as the flame, so the wind has room to bend it.
        vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y - 0.3);
        float h = max(vUv.y - 0.2, 0.0);
        float gust = abs(uLean);
        p.x += sin(uTime * (9.0 + 8.0 * gust) + vUv.y * 4.0) * (0.04 + 0.08 * gust) * vUv.y; // the tip sways
        p.x += uLean * 2.2 * h * h;                            // the wind bends the tip over
        p.y *= 1.0 + 0.35 * gust;                              // and flattens it a little
        p.x *= 1.0 + max(p.y, 0.0) * 3.2;                      // teardrop: narrow at the top
        float d = length(p * vec2(2.6, 1.15));
        float core = smoothstep(0.42, 0.05, d);
        vec3 c = mix(vec3(1.0, 0.55, 0.15), vec3(1.0, 0.93, 0.78), core);
        gl_FragColor = vec4(c * smoothstep(0.5, 0.2, d) * uLight * uOpacity, 1.0);
      }
    `,
  })
}

// A soft haze of candle light: a warm glow around the flame, broken up by slow drifting smoke.
export function hazeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uLight: lightUniforms.uLight, uTime: { value: 0 } },
    vertexShader: worldVertex,
    fragmentShader: /* glsl */ `
      uniform float uLight, uTime;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int k = 0; k < 4; k++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
        return v;
      }
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r2 = dot(p, p);
        float glow = exp(-r2 * 2.2) * 0.65 + exp(-r2 * 9.0) * 0.35;
        float smoke = fbm(p * 2.2 + vec2(uTime * 0.03, -uTime * 0.09));
        float a = glow * (0.45 + 0.75 * smoke) * 0.085 * uLight;
        gl_FragColor = vec4(vec3(1.0, 0.68, 0.32) * a, 1.0);
      }
    `,
  })
}
