import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { flameMaterial, glowMaterial, hazeMaterial, lightUniforms } from './shaders'
import { FLAME_Y, layout, smooth } from './layout'
import { S, pendulum, swingLantern } from './state'

// A hurricane lantern frame with a candle in it (no glass, so the wind reaches the flame),
// built from lathe and tube geometry. The origin is the top of the wire bail: the pendulum pivot.

const v2 = (r: number, y: number) => new THREE.Vector2(r, y)

function lathe(points: [number, number][], segments = 48) {
  return new THREE.LatheGeometry(points.map(([r, y]) => v2(r, y)), segments)
}

function tube(points: [number, number, number][], radius: number) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  return new THREE.TubeGeometry(curve, 48, radius, 10, false)
}

export function Lantern() {
  const { viewport } = useThree()
  const group = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)
  const tank = useRef<THREE.Mesh>(null)

  const g = useMemo(() => {
    // Dark, mostly matte iron: a grey silhouette, so the eye goes to the flame and the book.
    // The candle sits a hand's width from the iron and would paint it gold, so the frame
    // takes only a little of the candle's light (a warm rim) and keeps the cool fill.
    const iron = (color: string, roughness: number) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.2, transparent: true })
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <lights_fragment_begin>',
          THREE.ShaderChunk.lights_fragment_begin.replace(
            'getPointLightInfo( pointLight, geometryPosition, directLight );',
            'getPointLightInfo( pointLight, geometryPosition, directLight );\n\t\tdirectLight.color *= 0.06;',
          ),
        )
      }
      mat.customProgramCacheKey = () => 'iron'
      return mat
    }
    const metal = iron('#3A3A3A', 0.6)
    const darkMetal = iron('#202020', 0.7)
    // Wax, lit from within just under the flame.
    const wax = new THREE.MeshStandardMaterial({ color: '#E6E6E6', roughness: 0.55, transparent: true })
    wax.onBeforeCompile = (shader) => {
      shader.uniforms.uLight = lightUniforms.uLight
      shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying float vWaxY;\nvoid main() {\n  vWaxY = position.y;')
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'uniform float uLight;\nvarying float vWaxY;\nvoid main() {')
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          totalEmissiveRadiance += vec3(1.0, 0.6, 0.25) * 0.55 * smoothstep(-1.25, -1.11, vWaxY) * uLight;`,
        )
    }
    const glow = glowMaterial()
    glow.uniforms.uOpacity.value = 0.35
    return {
      metal,
      darkMetal,
      wax,
      flame: flameMaterial(),
      haze: hazeMaterial(),
      glow,
      bail: tube([[-0.34, -0.72, 0], [-0.33, -0.3, 0], [-0.16, -0.04, 0], [0, 0, 0], [0.16, -0.04, 0], [0.33, -0.3, 0], [0.34, -0.72, 0]], 0.011),
      ring: new THREE.TorusGeometry(0.045, 0.009, 8, 24),
      vent: lathe([[0.001, -0.3], [0.06, -0.3], [0.075, -0.33], [0.075, -0.42], [0.001, -0.42]], 32),
      cap: lathe([[0.001, -0.4], [0.1, -0.41], [0.22, -0.48], [0.31, -0.57], [0.33, -0.61], [0.28, -0.62], [0.001, -0.62]]),
      collar: lathe([[0.001, -1.3], [0.2, -1.3], [0.21, -1.35], [0.001, -1.35]]),
      tank: lathe([[0.001, -1.35], [0.24, -1.36], [0.31, -1.41], [0.335, -1.49], [0.32, -1.57], [0.26, -1.62], [0.001, -1.62]]),
      base: new THREE.TorusGeometry(0.26, 0.018, 10, 48),
      tubeL: tube([[-0.31, -1.42, 0], [-0.37, -1.3, 0], [-0.4, -1.0, 0], [-0.38, -0.7, 0], [-0.3, -0.58, 0]], 0.022),
      tubeR: tube([[0.31, -1.42, 0], [0.37, -1.3, 0], [0.4, -1.0, 0], [0.38, -0.7, 0], [0.3, -0.58, 0]], 0.022),
      guard: [-0.6, 0.6].map((a) => tube([[Math.sin(a) * 0.17, -0.64, Math.cos(a) * 0.17], [Math.sin(a) * 0.3, -0.97, Math.cos(a) * 0.3], [Math.sin(a) * 0.2, -1.3, Math.cos(a) * 0.2]], 0.008)),
      candle: lathe([[0.001, -1.3], [0.07, -1.3], [0.072, -1.2], [0.07, -1.118], [0.064, -1.106], [0.05, -1.112], [0.02, -1.116], [0.001, -1.116]], 32),
      wick: new THREE.CylinderGeometry(0.005, 0.006, 0.04, 8).rotateZ(0.08).translate(0, -1.1, 0),
      knob: new THREE.CylinderGeometry(0.035, 0.035, 0.03, 20).rotateZ(Math.PI / 2).translate(0.36, -1.38, 0),
    }
  }, [])

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30)
    const t = state.clock.elapsedTime
    const L = layout(viewport)

    // Clicks and gusts swing the pendulum; on top, the lantern sways steadily through the opening
    // (about 2 s a swing), and as S.sway eases out it slowly comes to rest.
    pendulum.omega += (-9.5 * Math.sin(pendulum.theta) - 0.75 * pendulum.omega - 0.6 * S.wind * Math.sin(t * 3.1)) * dt
    pendulum.theta += pendulum.omega * dt
    const grp = group.current!
    grp.position.set(...L.lantern)
    grp.scale.setScalar(L.s)
    const sway = 0.17 * S.sway * Math.sin(t * 3.0)
    grp.rotation.set(0, 0.35, pendulum.theta + sway) // turned a little toward the book

    // Flicker, and fade out (lantern and light) as the logo docks.
    const fade = 1 - smooth(0, 0.7, S.dock)
    const flicker = 1 + 0.07 * Math.sin(t * 11.3) + 0.045 * Math.sin(t * 23.1 + 1.3) + 0.035 * Math.sin(t * 5.7)
    // The wind (from the right) bends the flame over and makes it gutter.
    const lean = S.wind * (0.75 + 0.2 * Math.sin(t * 9.1) + 0.12 * Math.sin(t * 21.7))
    const lit = S.light * flicker * fade * (1 - 0.3 * S.wind * (0.5 + 0.5 * Math.sin(t * 17.3)))
    lightUniforms.uLight.value = lit
    const pl = light.current!
    pl.intensity = 11 * lit
    pl.distance = S.radius
    pl.position.x = -0.05 * lean
    for (const mat of [g.metal, g.darkMetal, g.wax]) mat.opacity = fade
    g.flame.uniforms.uTime.value = t
    g.haze.uniforms.uTime.value = t
    g.flame.uniforms.uLean.value = lean
    grp.visible = fade > 0.002
    // On portrait screens the lantern hangs above the book, which would sit in the tank's shadow.
    tank.current!.castShadow = !L.portrait
  })

  const onClick = (e: { stopPropagation: () => void; point: THREE.Vector3 }) => {
    e.stopPropagation()
    swingLantern(e.point.x < group.current!.position.x ? 1 : -1)
  }

  return (
    <group
      ref={group}
      onClick={onClick}
      onPointerOver={() => (document.body.style.cursor = S.dock < 0.5 ? 'pointer' : '')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <mesh geometry={g.ring} material={g.metal} position={[0, 0.03, 0]} />
      <mesh geometry={g.bail} material={g.metal} />
      <mesh geometry={g.vent} material={g.darkMetal} castShadow />
      <mesh geometry={g.cap} material={g.metal} castShadow />
      <mesh geometry={g.tubeL} material={g.metal} />
      <mesh geometry={g.tubeR} material={g.metal} />
      {g.guard.map((geo, i) => (
        <mesh key={i} geometry={geo} material={g.darkMetal} />
      ))}
      <mesh geometry={g.collar} material={g.darkMetal} castShadow />
      <mesh ref={tank} geometry={g.tank} material={g.metal} castShadow />
      <mesh geometry={g.base} material={g.darkMetal} position={[0, -1.6, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow />
      <mesh geometry={g.knob} material={g.darkMetal} />
      <mesh geometry={g.candle} material={g.wax} />
      <mesh geometry={g.wick} material={g.darkMetal} />

      {/* Flame, its halo, and the light it casts */}
      <mesh position={[0, FLAME_Y + 0.055, 0.01]} material={g.flame} renderOrder={3}>
        <planeGeometry args={[0.32, 0.34]} />
      </mesh>
      <mesh position={[0, FLAME_Y + 0.02, 0.05]} material={g.glow} renderOrder={4}>
        <planeGeometry args={[1.5, 1.5]} />
      </mesh>
      <mesh position={[0, FLAME_Y + 0.15, 0.1]} material={g.haze} renderOrder={5}>
        <planeGeometry args={[4.2, 4.2]} />
      </mesh>
      <pointLight
        ref={light}
        position={[0, FLAME_Y, 0.08]}
        color="#FFB347"
        decay={1.6}
        castShadow
        shadow-mapSize={[512, 512]}
        // Plain depth bias only: normalBias would push along the unflipped normal of turned
        // (back-facing) pages and shadow them by mistake.
        shadow-bias={-0.0018}
      />
    </group>
  )
}
