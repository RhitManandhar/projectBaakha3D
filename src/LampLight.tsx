import { useEffect, useRef, type CSSProperties } from 'react'
import { lampOnScreen, smooth } from './scene/layout'

// After the opening the 3D lantern fades as the logo docks, but its light stays where the flame
// was. Two layers, both centred on the flame
// (the glow is z-0, between the canvas and the content in page order, so it paints between them):
// - a faint amber glow under the page, so the dark paper there reads as lamplit;
// - a warm wash over the page (multiply: white changes nothing, the black page stays black), so
//   text and pictures that scroll under it turn warm amber-white, following the light's shape.
// The featured film sits above the wash (Featured.tsx), so its colours stay true.
// Text and covers near the light also cast a soft shadow away from it (useLampShadows).

const TEXT = 'main h2, main h3, main p, main a, footer h2, footer a, footer p'
const SKIP = 'lite-youtube, [data-film]'

let lamp = { x: 0, y: 0, r: 1 }

export function LampLight({ dock }: { dock: number }) {
  const glow = useRef<HTMLDivElement>(null)
  const wash = useRef<HTMLDivElement>(null)
  const on = smooth(0.35, 1, dock)

  useEffect(() => {
    const place = () => {
      lamp = lampOnScreen(window.innerWidth, window.innerHeight)
      for (const el of [glow.current, wash.current]) {
        if (!el) continue
        el.style.left = `${lamp.x - lamp.r}px`
        el.style.top = `${lamp.y - lamp.r}px`
        el.style.width = el.style.height = `${2 * lamp.r}px`
      }
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [])

  useLampShadows(on > 0.01, on)

  const style: CSSProperties = { opacity: on, visibility: on > 0.005 ? 'visible' : 'hidden' }
  return (
    <>
      <div ref={glow} className="lamp-glow pointer-events-none fixed z-0" style={style} aria-hidden="true" />
      <div ref={wash} className="lamp-wash pointer-events-none fixed z-20" style={style} aria-hidden="true" />
    </>
  )
}

interface Lit {
  el: HTMLElement
  lit: number
  lx: number
  ly: number
}

// Text and covers near the light cast a soft shadow pointing away from it, stronger the nearer
// they are. Measured from the nearest point of each box, so a wide line lights up as its end
// nears the lamp.
function useLampShadows(enabled: boolean, strength: number) {
  const strengthRef = useRef(strength)
  strengthRef.current = strength
  const scheduleRef = useRef<() => void>(() => {})

  useEffect(() => {
    if (!enabled) return
    let items: Lit[] = []
    const collect = () => {
      const els = [...document.querySelectorAll<HTMLElement>(`${TEXT}, .tilt`)].filter((el) => !el.closest(SKIP))
      // A link inside a lit paragraph or heading takes its shadow from it.
      items = els.filter((el) => !els.some((o) => o !== el && o.contains(el))).map((el) => ({ el, lit: -1, lx: 0, ly: 0 }))
      for (const it of items) it.el.dataset.lamp = it.el.classList.contains('tilt') ? 'cast' : 'text'
    }
    let frame = 0
    const update = () => {
      frame = 0
      const { x, y, r } = lamp
      const k = strengthRef.current
      for (const it of items) {
        const b = it.el.getBoundingClientRect()
        let lit = 0
        let lx = 0
        let ly = 0
        if (b.bottom > -r && b.top < innerHeight + r) {
          const nx = Math.min(Math.max(x, b.left), b.right)
          const ny = Math.min(Math.max(y, b.top), b.bottom)
          const dx = nx - x
          const dy = ny - y
          const d = Math.hypot(dx, dy)
          lit = (1 - smooth(0, r, d)) * k
          // Inside the box the direction comes from its centre, so the shadow still falls away.
          const cx = d > 1 ? dx : (b.left + b.right) / 2 - x
          const cy = d > 1 ? dy : (b.top + b.bottom) / 2 - y
          const len = Math.hypot(cx, cy) || 1
          const reach = 2 + 7 * lit
          lx = (cx / len) * reach
          ly = (cy / len) * reach
        }
        if (Math.abs(lit - it.lit) < 0.01 && Math.abs(lx - it.lx) < 0.25 && Math.abs(ly - it.ly) < 0.25) continue
        it.lit = lit
        it.lx = lx
        it.ly = ly
        const s = it.el.style
        s.setProperty('--lit', lit.toFixed(3))
        s.setProperty('--lx', lx.toFixed(2))
        s.setProperty('--ly', ly.toFixed(2))
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const refresh = () => {
      collect()
      schedule()
    }
    scheduleRef.current = schedule
    collect()
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', refresh)
    return () => {
      cancelAnimationFrame(frame)
      scheduleRef.current = () => {}
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', refresh)
      for (const it of items) {
        delete it.el.dataset.lamp
        it.el.style.removeProperty('--lit')
        it.el.style.removeProperty('--lx')
        it.el.style.removeProperty('--ly')
      }
    }
  }, [enabled])

  // The light's strength follows the dock while it fades in or out.
  useEffect(() => scheduleRef.current(), [strength])
}
