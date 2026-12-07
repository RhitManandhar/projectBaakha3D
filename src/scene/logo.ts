import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'

export const LOGO_URL = `${import.meta.env.BASE_URL}logo/project-baakha-logo.svg`

export const PRINT_WIDTH = 0.8 // share of the page's width the printed text covers

// The traced logo is a book (two paths) with "PROJECT BaAkha" and the Newa word over it.
// The trace merged the E of PROJECT into the book's outline: this box (viewBox units) holds it.
const E_BOX = { x0: 645, y0: 304, x1: 702, y1: 396 }
// The book's outline loses the E from a little lower down, so its page line runs on under the
// top of the text E (which sits just in front) and meets it with no seam.
const BOOK_CUT = { x0: 645, y0: 312, x1: 702, y1: 396 }
// Text paths all end above this line (viewBox y); the book's two paths reach below it.
const BOOK_BELOW = 560

export interface LogoAsset {
  /** Logo units: the logo's bounding box is 1 wide, centred on 0, y up. */
  text: {
    geometry: THREE.BufferGeometry // extruded text, centred on its own box, front face at z = 0
    center: THREE.Vector2 // where the text sits in the logo
    width: number
  }
  /** The book's outline, extruded like the text and placed in logo units (front face at z = 0). */
  book: THREE.BufferGeometry
  boxH: number // logo height in logo units (width is 1)
  aspect: number // width / height of the whole logo
  print: THREE.CanvasTexture // the text in white ink, centred on one page
  full: THREE.CanvasTexture // the whole logo, for the ?ref overlay
  headerUrl: string // the whole logo in white, cropped to the same box, for the header
}

interface Box {
  x0: number
  y0: number
  x1: number
  y1: number
}

// Mirror a geometry in y and fix the triangle winding, so faces still point outwards.
function flipY(geo: THREE.BufferGeometry) {
  geo.scale(1, -1, 1)
  for (const attr of Object.values(geo.attributes) as THREE.BufferAttribute[]) {
    const a = attr.array as Float32Array
    const n = attr.itemSize
    for (let t = 0; t < attr.count; t += 3) {
      for (let k = 0; k < n; k++) {
        const i1 = (t + 1) * n + k
        const i2 = (t + 2) * n + k
        const tmp = a[i1]
        a[i1] = a[i2]
        a[i2] = tmp
      }
    }
    attr.needsUpdate = true
  }
}

// Split a closed outline by a box that holds one end of it: `outside` drops the run of points
// inside the box, `inside` keeps only that run; both join straight across where the outline
// enters and leaves the box. (Clipping the whole outline to the box instead would fold the rest
// of it onto the box's edges as zero-width slivers, which show once bevelled.)
function splitBox(points: THREE.Vector2[], b: Box) {
  const inside = (p: THREE.Vector2) => p.x > b.x0 && p.x < b.x1 && p.y > b.y0 && p.y < b.y1
  // Liang-Barsky: where the segment a -> c enters and leaves the box (0..1 along it).
  const span = (a: THREE.Vector2, c: THREE.Vector2): [number, number] => {
    let t0 = 0
    let t1 = 1
    const dx = c.x - a.x
    const dy = c.y - a.y
    for (const [p, q] of [[-dx, a.x - b.x0], [dx, b.x1 - a.x], [-dy, a.y - b.y0], [dy, b.y1 - a.y]]) {
      if (p === 0) continue
      const r = q / p
      if (p < 0) t0 = Math.max(t0, r)
      else t1 = Math.min(t1, r)
    }
    return [t0, t1]
  }
  const outside: THREE.Vector2[] = []
  const within: THREE.Vector2[] = []
  const n = points.length
  for (let i = 0; i < n; i++) {
    const a = points[(i + n - 1) % n]
    const c = points[i]
    const ai = inside(a)
    const ci = inside(c)
    if (!ai && ci) {
      const p = a.clone().lerp(c, span(a, c)[0])
      outside.push(p)
      within.push(p, c)
    } else if (ai && !ci) {
      const p = a.clone().lerp(c, span(a, c)[1])
      outside.push(p, c)
      within.push(p)
    } else if (ai) within.push(c)
    else outside.push(c)
  }
  return { outside, inside: within }
}

function merge(geos: THREE.BufferGeometry[]) {
  // By hand (positions + normals) to avoid pulling in BufferGeometryUtils.
  const parts = geos.map((g) => (g.index ? g.toNonIndexed() : g))
  const count = parts.reduce((n, g) => n + g.attributes.position.count, 0)
  const pos = new Float32Array(count * 3)
  const nor = new Float32Array(count * 3)
  let o = 0
  for (const g of parts) {
    pos.set(g.attributes.position.array as Float32Array, o * 3)
    nor.set(g.attributes.normal.array as Float32Array, o * 3)
    o += g.attributes.position.count
    g.dispose()
  }
  const merged = new THREE.BufferGeometry()
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  merged.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
  return merged
}

const EXTRUDE = { depth: 26, bevelEnabled: true, bevelThickness: 7, bevelSize: 3.5, bevelSegments: 2, curveSegments: 8 }

/** pageAspect: width / height of one page of the book. */
export async function loadLogo(pageAspect: number): Promise<LogoAsset> {
  const text = await (await fetch(LOGO_URL)).text()
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
  const ds = [...doc.querySelectorAll('path')].map((p) => new Path2D(p.getAttribute('d')!))
  const groupTransform = doc.querySelector('g')!.getAttribute('transform')!

  // Split the paths into book and text by where they reach.
  const data = new SVGLoader().parse(text)
  const all: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
  const isBook: boolean[] = []
  const shapes: THREE.Shape[][] = data.paths.map((path, i) => {
    const s = path.toShapes()
    const b: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
    for (const shape of s)
      for (const p of shape.getPoints(8)) {
        b.x0 = Math.min(b.x0, p.x)
        b.y0 = Math.min(b.y0, p.y)
        b.x1 = Math.max(b.x1, p.x)
        b.y1 = Math.max(b.y1, p.y)
      }
    isBook[i] = b.y1 > BOOK_BELOW
    all.x0 = Math.min(all.x0, b.x0)
    all.y0 = Math.min(all.y0, b.y0)
    all.x1 = Math.max(all.x1, b.x1)
    all.y1 = Math.max(all.y1, b.y1)
    return s
  })
  const W = all.x1 - all.x0
  const H = all.y1 - all.y0
  const cx = (all.x0 + all.x1) / 2
  const cy = (all.y0 + all.y1) / 2

  // 3D text: the text paths, plus the E cut out of the book's outline.
  // 3D book outline: the book paths with the E cut out of their outline (BOOK_CUT).
  const geos: THREE.BufferGeometry[] = []
  const bookGeos: THREE.BufferGeometry[] = []
  shapes.forEach((s, i) => {
    if (!isBook[i]) {
      for (const shape of s) geos.push(new THREE.ExtrudeGeometry(shape, EXTRUDE))
      return
    }
    for (const shape of s) {
      const { shape: outer, holes } = shape.extractPoints(8)
      const e = splitBox(outer, E_BOX).inside
      if (e.length > 2) geos.push(new THREE.ExtrudeGeometry(new THREE.Shape(e), EXTRUDE))
      const book = new THREE.Shape(splitBox(outer, BOOK_CUT).outside)
      book.holes = holes.map((h) => new THREE.Path(h))
      bookGeos.push(new THREE.ExtrudeGeometry(book, EXTRUDE))
    }
  })
  // Logo units: centre at 0, y up, front face at z = 0, 1 wide.
  const textRaw = merge(geos)
  textRaw.computeBoundingBox()
  const front = textRaw.boundingBox!.max.z // same extrusion for both, so the same front face
  const toLogoUnits = (g: THREE.BufferGeometry) => {
    flipY(g) // SVG y points down
    g.translate(-cx, cy, -front)
    g.scale(1 / W, 1 / W, 1 / W)
    g.computeBoundingBox()
    return g
  }
  const book = toLogoUnits(merge(bookGeos))
  book.translate(0, 0, -0.0015) // a hair behind the text, where the two meet at the E
  const geometry = toLogoUnits(textRaw)
  const tb = geometry.boundingBox!
  const center = new THREE.Vector2((tb.min.x + tb.max.x) / 2, (tb.min.y + tb.max.y) / 2)
  const textWidth = tb.max.x - tb.min.x
  geometry.translate(-center.x, -center.y, 0)

  // 2D drawing of a part of the logo, in white. `toCanvas` maps viewBox units to the canvas.
  const fill = (ctx: CanvasRenderingContext2D, part: 'text' | 'book' | 'all') => {
    ctx.fillStyle = '#F2F2F2'
    const [tx, ty, sx, sy] = groupTransform.match(/-?[\d.]+/g)!.map(Number)
    const inPathUnits = () => {
      ctx.translate(tx, ty)
      ctx.scale(sx, sy)
    }
    ds.forEach((d, i) => {
      ctx.save()
      if (isBook[i] && part !== 'all') {
        // The book path also carries the E: keep it for the text, drop it from the book.
        const clip = new Path2D()
        clip.rect(E_BOX.x0, E_BOX.y0, E_BOX.x1 - E_BOX.x0, E_BOX.y1 - E_BOX.y0)
        if (part === 'book') clip.rect(-1e4, -1e4, 2e4, 2e4)
        ctx.clip(clip, 'evenodd')
      } else if (isBook[i] !== (part === 'book') && part !== 'all') {
        ctx.restore()
        return
      }
      inPathUnits()
      ctx.fill(d)
      ctx.restore()
    })
  }
  const texture = (canvas: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(canvas)
    t.anisotropy = 8
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }

  // Print: the text alone, centred on one page.
  const ph = 1024
  const pw = Math.round(ph * pageAspect)
  const printCanvas = Object.assign(document.createElement('canvas'), { width: pw, height: ph })
  {
    const ctx = printCanvas.getContext('2d')!
    const k = (pw * PRINT_WIDTH) / (textWidth * W)
    const tcx = cx + center.x * W // text centre, viewBox units
    const tcy = cy - center.y * W
    ctx.translate(pw / 2, ph / 2)
    ctx.scale(k, k)
    ctx.translate(-tcx, -tcy)
    fill(ctx, 'text')
  }

  // Outline and full logo: canvases covering the logo box.
  const boxCanvas = (part: 'book' | 'all') => {
    const cw = 2048
    const c = Object.assign(document.createElement('canvas'), { width: cw, height: Math.round((cw * H) / W) })
    const ctx = c.getContext('2d')!
    ctx.scale(cw / W, cw / W)
    ctx.translate(-all.x0, -all.y0)
    fill(ctx, part)
    return c
  }

  const cropped = text
    .replace(/viewBox="[^"]*"/, `viewBox="${all.x0} ${all.y0} ${W} ${H}"`)
    .replace(/currentColor/g, '#F2F2F2')
  const headerUrl = URL.createObjectURL(new Blob([cropped], { type: 'image/svg+xml' }))

  return {
    text: { geometry, center, width: textWidth },
    boxH: H / W,
    aspect: W / H,
    book,
    print: texture(printCanvas),
    full: texture(boxCanvas('all')),
    headerUrl,
  }
}
