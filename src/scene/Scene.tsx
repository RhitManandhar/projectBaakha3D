import { type RefObject, useRef } from 'react'
import type * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Composition } from './Composition'
import { Lantern } from './Lantern'
import type { LogoAsset } from './logo'
import { S } from './state'

interface Props {
  logo: LogoAsset
  slotRef: RefObject<HTMLElement | null>
  taglineRef: RefObject<HTMLElement | null>
}

export function Scene({ logo, slotRef, taglineRef }: Props) {
  const ambient = useRef<THREE.HemisphereLight>(null)
  useFrame(({ gl }) => {
    // A whisper of cool fill so dark metal and cloth keep their shape; none before the candle is lit.
    ambient.current!.intensity = 1.1 * S.light
    // Shadows only matter while the book is on stage; freeze them after (no shader recompiles).
    gl.shadowMap.autoUpdate = S.dock < 0.5
  })
  return (
    <>
      <color attach="background" args={['#0A0A0A']} />
      <hemisphereLight ref={ambient} args={['#8A8A8A', '#0A0A0A', 0]} />
      <Lantern />
      <Composition logo={logo} slotRef={slotRef} taglineRef={taglineRef} />
    </>
  )
}
