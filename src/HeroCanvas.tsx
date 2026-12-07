// Everything three.js lives behind this lazy-loaded module, so the page shell paints first.
import type { RefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { Scene } from './scene/Scene'
import { CAMERA_FOV, CAMERA_Z } from './scene/layout'
import type { LogoAsset } from './scene/logo'

interface Props {
  logo: LogoAsset
  active: boolean
  slotRef: RefObject<HTMLElement | null>
  taglineRef: RefObject<HTMLElement | null>
}

// Dev aid: ?noshadow renders without shadows.
const noShadow = import.meta.env.DEV && new URLSearchParams(location.search).has('noshadow')
const small = typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 600

export default function HeroCanvas({ logo, active, slotRef, taglineRef }: Props) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV }}
      dpr={[1, small ? 1.5 : 2]}
      shadows={noShadow ? false : { type: THREE.PCFShadowMap }}
      gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
    >
      <Scene logo={logo} slotRef={slotRef} taglineRef={taglineRef} />
    </Canvas>
  )
}
