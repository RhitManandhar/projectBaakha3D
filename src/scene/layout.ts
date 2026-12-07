// Scene proportions shared by the lantern, book and logo. Units are metres-ish.
export const PAGE_W = 1.2
export const PAGE_H = 1.7
export const PAGE_ASPECT = PAGE_W / PAGE_H
export const COMP_W = 4.4 // hero width of the logo: the book and the text together
export const FLAME_Y = -1.035 // the flame, just above the wick, below the lantern's pivot (lantern units)
export const CAMERA_Z = 9
export const CAMERA_FOV = 35

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Scale factor and placements for the current viewport (world units at z = 0). */
export function layout(viewport: { width: number; height: number }) {
  const portrait = viewport.width / viewport.height < 0.8
  const s = portrait ? Math.min(1, viewport.width / 5.6) : Math.min(1, viewport.width / 9.4, viewport.height / 5.4)
  const comp = [(portrait ? 0 : -0.5) * s, (portrait ? -0.25 : 0.3) * s, 0.6] as const
  return {
    s,
    portrait,
    comp,
    compW: COMP_W * s,
    // The lantern hangs to the right, which the pages face (the book is turned as in the logo).
    // Landscape: the flame hangs level with the book, so the lit band (between the shadows of
    // the cap and the base) falls across the pages.
    lantern: [(portrait ? 1.2 : 3.0) * s, (portrait ? 3.0 : 1.4) * s, portrait ? 1.5 : 2.0] as const,
  }
}

/**
 * Where the resting candle flame is on screen, in CSS pixels, and the reach of the light it
 * leaves behind once the lantern has faded (LampLight.tsx). Pure maths, so it still works after
 * the canvas has stopped rendering.
 */
export function lampOnScreen(w: number, h: number) {
  const tan = Math.tan(((CAMERA_FOV / 2) * Math.PI) / 180)
  const vh = 2 * tan * CAMERA_Z // world height seen at z = 0
  const L = layout({ width: (vh * w) / h, height: vh })
  const [lx, ly, lz] = L.lantern
  const k = h / (2 * tan * (CAMERA_Z - lz)) // pixels per world unit at the lantern's depth
  const x = w / 2 + lx * k
  const y = h / 2 - (ly + FLAME_Y * L.s) * k
  const r = L.portrait ? 0.55 * w : 0.42 * Math.min(w, h)
  return { x, y: Math.max(y, 64 + 0.2 * r), r }
}
