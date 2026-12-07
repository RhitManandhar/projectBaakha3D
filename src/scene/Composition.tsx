import { useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Book, printPose } from './Book'
import type { LogoAsset } from './logo'
import { PRINT_WIDTH } from './logo'
import { easeInOut, layout, lerp, smooth } from './layout'
import { S } from './state'

// The logo, built backwards from its final frame. In logo units (the logo is 1 wide, centred
// on 0, facing the camera) the text ends exactly where the logo has it, and the 3D book
// turns from a plain open book (as in the reference video) into the pose of the logo's book.
// The whole group is the hero logo, and it docks.

// Open book lying at the edge of a table (not drawn), seen from above and a little to the side,
// so its left half reads as hanging over the edge.
const VIDEO_POS = new THREE.Vector3(0.12, -0.05, -0.18)
const VIDEO_ROT = new THREE.Euler(-0.8, 0.15, 0, 'YXZ')
const VIDEO_SCALE = 0.36
// The logo's book: tilted back, turned, leaning left (lined up with ?ref).
const LOGO_POS = new THREE.Vector3(-0.029, -0.006, -0.4)
const LOGO_ROT = new THREE.Euler(-0.15, 0.5, 0.12, 'YXZ')
const LOGO_SCALE = 0.384

const BACKDROP_Z = -0.5 // the dark "paper" behind everything, logo units below the logo plane
const SINK = -0.43 // where the finished logo rests: just off the backdrop, so its shadows are slight

// Dev aid: ?ref overlays the whole logo at half strength, to line the book up with it.
const showRef = import.meta.env.DEV && new URLSearchParams(location.search).has('ref')

interface Props {
  logo: LogoAsset
  slotRef: RefObject<HTMLElement | null> // header logo slot: the dock target
  taglineRef: RefObject<HTMLElement | null> // kept just under the logo
}

export function Composition({ logo, slotRef, taglineRef }: Props) {
  const { camera, size, viewport } = useThree()
  const group = useRef<THREE.Group>(null)
  const bookG = useRef<THREE.Group>(null)
  const text = useRef<THREE.Mesh>(null)
  const outline = useRef<THREE.Mesh>(null)
  const backdrop = useRef<THREE.Mesh>(null)

  const m = useMemo(() => {
    // Warm off-white, a little glossy, so the swinging candle leaves amber glints on the bevels.
    const logoMat = () =>
      new THREE.MeshStandardMaterial({
        color: '#F2ECE2',
        roughness: 0.34,
        metalness: 0.2,
        emissive: '#F2ECE2',
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
      })
    return {
      print: printPose(),
      vq: new THREE.Quaternion().setFromEuler(VIDEO_ROT),
      lq: new THREE.Quaternion().setFromEuler(LOGO_ROT),
      start: { position: new THREE.Vector3(), quaternion: new THREE.Quaternion() },
      end: new THREE.Vector3(logo.text.center.x, logo.text.center.y, 0),
      textMat: logoMat(),
      outlineMat: logoMat(),
      // Drawn first and never hiding anything: the book, bowed and turning, may reach past it.
      backMat: new THREE.MeshStandardMaterial({ color: '#2A2A2A', roughness: 0.92, depthWrite: false }),
      refMat: new THREE.MeshBasicMaterial({ map: logo.full, transparent: true, opacity: 0.5, depthWrite: false, depthTest: false, toneMapped: false }),
      identity: new THREE.Quaternion(),
      axis: new THREE.Vector2(),
      v: new THREE.Vector3(),
      lastTop: '',
    }
  }, [logo])

  useFrame(() => {
    const L = layout(viewport)
    const g = group.current!
    let [x, y] = L.comp
    let w = L.compW

    // Dock into the header slot: project the slot onto the plane the logo is seen on.
    const slot = slotRef.current
    if (slot && S.dock > 0) {
      const r = slot.getBoundingClientRect()
      const d = easeInOut(S.dock)
      const dist = camera.position.z - L.comp[2]
      const vh = 2 * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2)) * dist
      const vw = vh * (size.width / size.height)
      x = lerp(x, ((r.left + r.width / 2) / size.width - 0.5) * vw, d)
      y = lerp(y, (0.5 - (r.top + r.height / 2) / size.height) * vh, d)
      w = lerp(w, (r.width / size.width) * vw, d)
    }
    g.position.set(x, y, L.comp[2])
    g.scale.setScalar(w)

    // The backdrop stays put in the world (it does not dock) and fades with the lantern.
    const bd = backdrop.current!
    bd.position.set(L.comp[0], L.comp[1], L.comp[2] + BACKDROP_Z * L.compW)
    bd.scale.setScalar(L.compW)
    m.backMat.opacity = 1 - smooth(0, 0.7, S.dock)
    const fading = m.backMat.opacity < 1 // blended only while it fades out (the book is gone by then)
    if (m.backMat.transparent !== fading) {
      m.backMat.transparent = fading
      m.backMat.needsUpdate = true
    }
    bd.visible = m.backMat.opacity > 0.002
    // On phones the lantern hangs above the book, whose shadow would fall as a black block below it.
    bd.receiveShadow = !L.portrait

    // The book turns from the video's open book into the logo's book.
    const mo = easeInOut(S.morph)
    const bg = bookG.current!
    bg.position.lerpVectors(VIDEO_POS, LOGO_POS, mo)
    bg.quaternion.slerpQuaternions(m.vq, m.lq, mo)
    bg.scale.setScalar(lerp(VIDEO_SCALE, LOGO_SCALE, mo))

    // Camera distance (logo units) and the camera's axis: moving something back by dz while
    // scaling it about that axis by (dl - dz) / dl keeps it the same on screen.
    const dl = (camera.position.z - g.position.z) / w
    m.axis.set(-g.position.x / w, -g.position.y / w)

    // Then the book holds still while it fades down to its two open pages, which fade into the
    // logo (Book.tsx).
    bg.updateMatrix()
    // Where the lift starts: the print on the right-hand page, wherever the book is now.
    m.start.position.copy(m.print.position).applyMatrix4(bg.matrix)
    m.start.quaternion.copy(bg.quaternion).multiply(m.print.quaternion)
    const startScale = (m.print.width * PRINT_WIDTH * bg.scale.x) / logo.text.width

    // The finished logo settles back onto the backdrop. Scaling about the camera's axis keeps
    // its size and place on screen while it moves away, so only the light and shadows change.
    const sink = SINK * smooth(0.3, 1, S.settle)
    const k = (dl - sink) / dl
    const settle = (p: THREE.Vector3) => {
      p.x = m.axis.x + (p.x - m.axis.x) * k
      p.y = m.axis.y + (p.y - m.axis.y) * k
      p.z += sink
    }

    // The text lifts off the page, turns to face the camera and grows into place.
    const t = text.current!
    const e = easeInOut(S.lift)
    t.position.lerpVectors(m.start.position, m.end, e)
    t.position.z += Math.sin(Math.PI * e) * 0.12 // arcs toward the camera
    settle(t.position)
    t.quaternion.slerpQuaternions(m.start.quaternion, m.identity, e)
    t.scale.setScalar(lerp(startScale, 1, e) * k)

    const o = outline.current!
    o.position.set(0, 0, 0)
    settle(o.position)
    o.scale.setScalar(k)

    const out = 1 - smooth(0.9, 1, S.dock) // the header logo takes over
    m.textMat.opacity = smooth(0.02, 0.25, S.lift) * out
    m.outlineMat.opacity = smooth(0.1, 0.8, S.settle) * out // over the last two pages as they fade
    const glow = 0.1 + 0.15 * smooth(0.3, 1, S.lift) - 0.08 * smooth(0, 1, S.settle) + 0.4 * S.dock
    m.textMat.emissiveIntensity = glow
    m.outlineMat.emissiveIntensity = glow
    t.visible = m.textMat.opacity > 0.002
    o.visible = m.outlineMat.opacity > 0.002

    // Tagline sits under the logo's hero position.
    const tag = taglineRef.current
    if (tag) {
      m.v.set(L.comp[0], L.comp[1] - (L.compW * logo.boxH) / 2, L.comp[2]).project(camera)
      const top = `${Math.round(((1 - m.v.y) / 2) * size.height)}px`
      if (top !== m.lastTop) tag.style.top = m.lastTop = top
    }
  })

  return (
    <>
      <mesh ref={backdrop} material={m.backMat} renderOrder={-1} receiveShadow>
        <planeGeometry args={[8, 5]} />
      </mesh>
      <group ref={group}>
        <group ref={bookG}>
          <Book print={logo.print} />
        </group>
        <mesh ref={text} geometry={logo.text.geometry} material={m.textMat} renderOrder={10} castShadow />
        <mesh ref={outline} geometry={logo.book} material={m.outlineMat} renderOrder={9} castShadow />
        {showRef && (
          <mesh material={m.refMat} renderOrder={20}>
            <planeGeometry args={[1, logo.boxH]} />
          </mesh>
        )}
      </group>
    </>
  )
}
