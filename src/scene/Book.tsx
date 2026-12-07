import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PAGE_H, PAGE_W, clamp01, easeInOut, lerp, smooth } from './layout'
import { S } from './state'
import { lightUniforms } from './shaders'

// A thick open soft-cover book on a wire-O binding, drawn like the logo: dark page faces with
// light amber-white edges. Book units: the gutter runs along y at x = 0, the right-hand pages lie
// along +x, the spread faces +z (up from the table).
//
// The book lies at the edge of a table (not drawn): the right half rests on it, the left half
// hangs over the edge and droops. Every sheet (loose page, layer of a page block, cover) follows
// one curve, its angle along its length t (0 at the rings, 1 at the fore-edge) being
//   phi(t) = a + b t + c t^2 + droop * psi(t)
// a: the angle at the rings (0 = lying to the right, PI = to the left); b: an even curve
// (gravity); c: a curl growing toward the free edge (the edge lifting or trailing in the wind);
// psi: past the table's edge, a cantilever's sag (the most curve at the edge, none at the tip).

const PAGES = 20 // loose pages
const LEFT = 12 // pages the wind turns to the left; page LEFT carries the printed text, where the turning stops
const FACE = new THREE.Color('#5A5A5A')
const CLOTH = new THREE.Color('#1C1C1C')
const RIM = 0.02 // light page rim, book units
const N = 64 // segments along every sheet

// The page blocks under the loose pages: top sheet from the top of the rings, bottom sheet on the cover.
const A_TOP = 0.24 // angle of the top sheet at the rings
const A_BOT = 0.12 // a soft book: the bottom curves too
const RING_R = 0.045 // wire-O rings: radius; centre (0, -RING_R), so the top of a ring is at the origin
const RING_BOT = 2.3 // where the bottom sheet hangs on the ring (angle from the top)
const RING_PAIRS = 11
const COVER_GAP = 0.012 // the soft cover lies just under the bottom sheet
const COVER_OVER = 0.035 // and overhangs the pages a little
const LINES = 9 // page lines drawn on the blocks' head, tail and fore-edge

// The table's edge, as a share of the left pages past the rings, and how far the left half
// droops over it (radians at the fore-edge): heavier as pages land on it.
const EDGE = 0.2
const DROOP_FROM = 1.15
const DROOP_TO = 1.55

// Held in the hand, as the book turns to the camera: the left half rises from the rings, levels
// and curls over at the fore-edge (as if held open with a thumb); the spine stays straight.
const HOLD_RISE = 0.45
const HOLD_BEND = 0.55
const HOLD_CURL = 0.3

// Gravity: a page lying either way curves into the gutter, an upright page hangs straight,
// a page leaning over droops toward its side. G matches the top sheet of the blocks.
const G = A_TOP / Math.cos(A_TOP)
const gravity = (angle: number, g = G) => -g * Math.cos(angle)

// Rest angles: just above the blocks, the higher pages slightly higher.
const restRight = (i: number) => A_TOP + 0.012 + 0.0035 * (PAGES - 1 - i)
const restLeft = (i: number) => Math.PI - (A_TOP + 0.012 + 0.0025 * i)

// The wind's schedule, in units of S.pages: when each left page starts to turn. The turns
// overlap, so four or five pages are in the air at once, fanned (as in the reference video).
const TURN_START = [0, 0.05, 0.1, 0.17, 0.22, 0.27, 0.35, 0.4, 0.46, 0.53, 0.59, 0.66]
const TURN_DUR = 0.34
const LAND = 0.8 // share of a turn spent in the air; then a small bounce on the pile
// The sideways turn (S.morph): the top left pages lift on a last gust, then settle under gravity
// into the curled fan of the logo's book: [start, end] in morph units, rest angle from flat.
const FAN: Record<number, [number, number, number]> = { [LEFT - 3]: [0.0, 0.75, 0.32], [LEFT - 2]: [0.08, 0.85, 0.58], [LEFT - 1]: [0.16, 0.95, 0.76] }
const FAN_G = 0.5 // the fanned pages curl a little more, like the logo's
// The end: the left side fades one part after another, in order from the front cover up the
// pile (cover, block, then the turned pages in the order they turned), STEP apart and FADE long
// in S.strip units. The last two pages turned (on top of the fan) and the whole unturned right
// half stay, still, and then fade together into the logo (S.settle).
const KEEP = [LEFT - 2, LEFT - 1]
const STEP = 0.076
const FADE = 0.16
const stepOut = (k: number) => 1 - smooth(k * STEP, k * STEP + FADE, S.strip)

interface Curve {
  a: number
  b: number
  c: number
  droop: number
}
interface Trace {
  x: Float32Array
  z: Float32Array
  phi: Float32Array
}
const newTrace = (): Trace => ({ x: new Float32Array(N + 1), z: new Float32Array(N + 1), phi: new Float32Array(N + 1) })

const psi = (t: number) => (t <= EDGE ? 0 : 1 - Math.pow(Math.max(0, 1 - t) / (1 - EDGE), 3))
const phiAt = (p: Curve, t: number) => p.a + p.b * t + p.c * t * t + p.droop * psi(t)

const lerpCurve = (p: Curve, q: Curve, k: number): Curve => ({
  a: lerp(p.a, q.a, k),
  b: lerp(p.b, q.b, k),
  c: lerp(p.c, q.c, k),
  droop: lerp(p.droop, q.droop, k),
})

// Walk along a sheet from its root (midpoint steps): points and angles at N + 1 stations.
function trace(p: Curve, rx: number, rz: number, len: number, out: Trace) {
  const ds = len / N
  let x = rx
  let z = rz
  out.x[0] = x
  out.z[0] = z
  out.phi[0] = phiAt(p, 0)
  for (let i = 1; i <= N; i++) {
    const ph = phiAt(p, ((i - 0.5) * ds) / PAGE_W)
    x += Math.cos(ph) * ds
    z += Math.sin(ph) * ds
    out.x[i] = x
    out.z[i] = z
    out.phi[i] = phiAt(p, (i * ds) / PAGE_W)
  }
  return out
}

// The left half hangs as one stack: its bottom sheet bends over the table's edge, and everything
// above it (layers, pages lying on it) keeps its place relative to the bottom sheet, station by
// station, so the pile stays as thick where it hangs. b0: the bottom sheet flat, bD: drooping.
function drape(tr: Trace, b0: Trace, bD: Trace) {
  for (let i = 0; i <= N; i++) {
    const dx = tr.x[i] - b0.x[i]
    const dz = tr.z[i] - b0.z[i]
    const c0 = Math.cos(b0.phi[i])
    const s0 = Math.sin(b0.phi[i])
    const along = dx * c0 + dz * s0
    const up = -dx * s0 + dz * c0
    const c = Math.cos(bD.phi[i])
    const s = Math.sin(bD.phi[i])
    tr.x[i] = bD.x[i] + along * c - up * s
    tr.z[i] = bD.z[i] + along * s + up * c
    tr.phi[i] += bD.phi[i] - b0.phi[i]
  }
  return tr
}

// Pose of loose page i, and how much it hangs with the left half (0 in the air .. 1 on the pile).
function pagePose(i: number, p: number, morph: number): [Curve, number] {
  if (i >= LEFT) {
    const a = restRight(i)
    return [{ a, b: gravity(a), c: 0, droop: 0 }, 0]
  }
  const t = clamp01((p - TURN_START[i]) / TURN_DUR)
  const f = FAN[i]
  if (f && t >= 1) {
    // The sideways turn: lifted by a last gust, the page rises, flutters and settles curled.
    const u = clamp01((morph - f[0]) / (f[1] - f[0]))
    const a = lerp(restLeft(i), Math.PI - f[2], easeInOut(u)) - 0.55 * Math.sin(Math.PI * u) * (1 - u)
    const g = lerp(G, FAN_G, smooth(0, 1, u))
    return [{ a, b: gravity(a, g) + 0.5 * Math.sin(2 * Math.PI * u) * (1 - u), c: 0, droop: 0 }, smooth(Math.PI / 2, restLeft(i), a)]
  }
  // In the air: it lifts slowly, its free edge caught by the wind and curling up first; past
  // upright it falls faster and faster, the edge trailing; it lands on the hanging pile with a
  // small bounce, the edge whipping once.
  const u = Math.min(1, t / LAND)
  let a = lerp(restRight(i), restLeft(i), Math.pow(u, 1.7))
  let c = 1.5 * Math.sin(2 * Math.PI * u) * (1 - 0.3 * u)
  if (t > LAND) {
    const w = (t - LAND) / (1 - LAND)
    a -= 0.07 * Math.sin(Math.PI * w) * (1 - 0.4 * w)
    c -= 0.45 * Math.sin(Math.PI * w) * (1 - w)
  }
  return [{ a, b: gravity(a), c, droop: 0 }, smooth(Math.PI / 2, restLeft(i), a)]
}

/** Pose of the printed text (book units) once the pages have settled: the middle of the curved page. */
export function printPose() {
  const a = restRight(LEFT)
  const tr = trace({ a, b: gravity(a), c: 0, droop: 0 }, 0, 0, PAGE_W, newTrace())
  const x = tr.x[N / 2]
  const z = tr.z[N / 2]
  const phi = tr.phi[N / 2] // the page's slope there
  return {
    position: new THREE.Vector3(x - Math.sin(phi) * 0.003, 0, z + Math.cos(phi) * 0.003),
    quaternion: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -phi),
    width: PAGE_W, // the print canvas spans the page
  }
}

// Shared by every part: rim strength, how much of the book's own light remains (fades as the book
// merges into the backdrop), how much print shows, the draw-in, and the candle light.
const look = { uRimAmt: { value: 1 }, uDim: { value: 1 }, uPrintAmt: { value: 1 }, uDraw: { value: 1 }, uLight: lightUniforms.uLight }
// Edges and print: light, warmed a little toward the candle's amber.
const INK = 'vec3(0.96, 0.9, 0.8)'
const WARM = `totalEmissiveRadiance += vec3(1.0, 0.62, 0.3) * 0.035 * (1.0 - line) * uDim * min(uLight, 1.0);`

function pageMaterial(print?: THREE.Texture) {
  // Transparent so it can fade at the end; at opacity 1 it draws as an opaque page (depth written).
  const mat = new THREE.MeshStandardMaterial({ color: FACE, roughness: 0.9, side: THREE.DoubleSide, transparent: true })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, look, { uPrint: { value: print ?? null } })
    shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying vec2 vPUv;\nvoid main() {\n  vPUv = uv;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        `uniform sampler2D uPrint;
        uniform float uRimAmt, uDim, uPrintAmt, uDraw, uLight;
        varying vec2 vPUv;
        void main() {`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // Distance to the page's free edges (not the rings), in book units.
        float edgeD = min((1.0 - vPUv.x) * ${PAGE_W.toFixed(3)}, min(vPUv.y, 1.0 - vPUv.y) * ${PAGE_H.toFixed(3)});
        float edgeW = fwidth(edgeD);
        float rim = (1.0 - smoothstep(${RIM.toFixed(3)} - edgeW, ${RIM.toFixed(3)} + edgeW, edgeD)) * uRimAmt;
        // Draw-in: the rim traces from the rings along the bottom, up the outer edge, back along the top.
        {
          float dB = vPUv.y * ${PAGE_H.toFixed(3)}, dO = (1.0 - vPUv.x) * ${PAGE_W.toFixed(3)}, dT = (1.0 - vPUv.y) * ${PAGE_H.toFixed(3)};
          float along = dB < min(dO, dT) ? vPUv.x * ${PAGE_W.toFixed(3)}
            : dO < dT ? ${PAGE_W.toFixed(3)} + vPUv.y * ${PAGE_H.toFixed(3)}
            : ${(PAGE_W + PAGE_H).toFixed(3)} + (1.0 - vPUv.x) * ${PAGE_W.toFixed(3)};
          rim *= 1.0 - smoothstep(-0.03, 0.0, along / ${(2 * PAGE_W + PAGE_H).toFixed(3)} - uDraw);
        }
        float ink = ${print ? 'gl_FrontFacing ? texture2D(uPrint, vPUv).a * uPrintAmt : 0.0' : '0.0'};
        float line = max(rim, ink);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${INK} * 0.94 * uDim, line);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += ${INK} * (rim * 0.9 + ink * 0.45) * uDim * min(uLight, 1.0);
        // Paper holds a little of the candle's warmth even where the light misses it.
        ${WARM}`,
      )
  }
  mat.customProgramCacheKey = () => (print ? 'page+print' : 'page')
  return mat
}

// The page blocks: rims on the solid's edges, and page lines that follow the curved layers on
// the head, tail and fore-edge. `lay` = (along the page, layer, along the height), each 0..1.
function blockMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: FACE, roughness: 0.92, side: THREE.DoubleSide, transparent: true })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, look)
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'attribute vec3 lay;\nvarying vec3 vLay;\nvoid main() {\n  vLay = lay;')
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform float uRimAmt, uDim, uDraw, uLight;\nvarying vec3 vLay;\nvoid main() {')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // Distances to the solid's faces, in book units (approximate: thickness taken as 0.2).
        float dU = (1.0 - vLay.x) * ${PAGE_W.toFixed(3)};
        float dV0 = vLay.y * 0.2, dV1 = (1.0 - vLay.y) * 0.2;
        float dW = min(vLay.z, 1.0 - vLay.z) * ${PAGE_H.toFixed(3)};
        // Each fragment lies on one face (one distance is ~0); it is on an edge when a second is small.
        // The second-smallest distance: the smallest of the pairwise maxima.
        float second = min(min(min(max(dU, dV0), max(dU, dV1)), min(max(dU, dW), max(dV0, dV1))), min(max(dV0, dW), max(dV1, dW)));
        float ew = fwidth(second);
        float rim = (1.0 - smoothstep(${RIM.toFixed(3)} - ew, ${RIM.toFixed(3)} + ew, second));
        // Page lines along the layers, on the faces where the layers show (not the top or bottom).
        float lv = vLay.y * ${LINES.toFixed(1)};
        float lw = fwidth(lv);
        float pl = (1.0 - smoothstep(0.0, 1.2 * lw, abs(fract(lv + 0.5) - 0.5))) * step(0.012, min(dV0, dV1)) * 0.7;
        float line = max(rim, pl) * uRimAmt * smoothstep(0.2, 1.0, uDraw);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${INK} * 0.94 * uDim, line);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += ${INK} * 0.85 * line * uDim * min(uLight, 1.0);
        ${WARM}`,
      )
  }
  mat.customProgramCacheKey = () => 'block'
  return mat
}

// The soft cloth covers: outlined at the fore-edge, head and tail (not at the rings).
function clothMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: CLOTH, roughness: 0.85, metalness: 0.05, side: THREE.DoubleSide, transparent: true })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, look)
    shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying vec2 vCUv;\nvoid main() {\n  vCUv = uv;')
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform float uRimAmt, uDim, uDraw, uLight;\nvarying vec2 vCUv;\nvoid main() {')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec2 fw = max(fwidth(vCUv), vec2(1e-5));
        float cd = min((1.0 - vCUv.x) / fw.x, min(vCUv.y, 1.0 - vCUv.y) / fw.y);
        float crim = (1.0 - smoothstep(1.2, 2.4, cd)) * uRimAmt;
        totalEmissiveRadiance += ${INK} * 0.85 * crim * uDim * smoothstep(0.3, 1.0, uDraw) * min(uLight, 1.0);`,
      )
  }
  mat.customProgramCacheKey = () => 'cloth-rim'
  return mat
}

// Where a layer of a block (v = 0 bottom .. 1 top) hangs on the rings, and its curve.
function layer(side: 1 | -1, v: number): [number, number, Curve] {
  const th = lerp(RING_BOT, 0, v)
  const rx = side * RING_R * Math.sin(th)
  const rz = -RING_R + RING_R * Math.cos(th)
  const a = lerp(A_BOT, A_TOP, v)
  const curve = side > 0 ? { a, b: -a, c: 0, droop: 0 } : { a: Math.PI - a, b: a, c: 0, droop: 0 }
  return [rx, rz, curve]
}

// A page block (one side), as a closed solid over (station along the page, layer, height),
// rebuilt when its bottom sheet's curve (bD, the left half only) changes.
function makeBlock(side: 1 | -1) {
  const NV = 10
  const NW = 2
  const verts: [number, number, number][] = [] // (station, layer, w)
  const lay: number[] = []
  const index: number[] = []
  const face = (fn: (i: number, j: number) => [number, number, number], ni: number, nj: number) => {
    const base = verts.length
    for (let j = 0; j <= nj; j++)
      for (let i = 0; i <= ni; i++) {
        const [iu, iv, w] = fn(i, j)
        verts.push([iu, iv, w])
        lay.push(iu / N, iv / NV, w)
      }
    for (let j = 0; j < nj; j++)
      for (let i = 0; i < ni; i++) {
        const a = base + j * (ni + 1) + i
        const b = a + 1
        const c = a + ni + 1
        const d = c + 1
        index.push(a, c, b, b, c, d)
      }
  }
  face((i, j) => [i, NV, j / NW], N, NW) // top
  face((i, j) => [i, 0, j / NW], N, NW) // bottom
  face((i, j) => [N, i, j / NW], NV, NW) // fore-edge
  face((i, j) => [0, i, j / NW], NV, NW) // ring side
  face((i, j) => [i, j, 1], N, NV) // head
  face((i, j) => [i, j, 0], N, NV) // tail
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(verts.length * 3)
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('lay', new THREE.Float32BufferAttribute(lay, 3))
  geo.setIndex(index)
  const flat = Array.from({ length: NV + 1 }, (_, j) => {
    const [rx, rz, curve] = layer(side, j / NV)
    return trace(curve, rx, rz, PAGE_W, newTrace())
  })
  const layers = Array.from({ length: NV + 1 }, newTrace)
  let last = ''
  const update = (bD: Trace, key: string) => {
    if (key === last) return
    last = key
    layers.forEach((tr, j) => {
      tr.x.set(flat[j].x)
      tr.z.set(flat[j].z)
      tr.phi.set(flat[j].phi)
      if (side < 0) drape(tr, flat[0], bD)
    })
    verts.forEach(([iu, iv, w], k) => {
      pos[k * 3] = layers[iv].x[iu]
      pos[k * 3 + 1] = (w - 0.5) * PAGE_H
      pos[k * 3 + 2] = layers[iv].z[iu]
    })
    geo.attributes.position.needsUpdate = true
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
  }
  update(flat[0], 'flat')
  return { geo, update, bottom: flat[0] }
}

// A soft cover (one side): a cloth sheet hung on the rings under its block's bottom layer,
// following the same curve, overhanging the pages a little.
function makeCover(side: 1 | -1) {
  const pos = new Float32Array((N + 1) * 2 * 3)
  const uv: number[] = []
  const index: number[] = []
  for (let row = 0; row < 2; row++) for (let i = 0; i <= N; i++) uv.push(i / N, row)
  for (let i = 0; i < N; i++) {
    const c = i + N + 1
    index.push(i, i + 1, c, i + 1, c + 1, c)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  const tr = newTrace()
  const h = PAGE_H / 2 + COVER_OVER
  const [rx, rz, flat] = layer(side, 0)
  let last = ''
  const update = (curve: Curve, key: string) => {
    if (key === last) return
    last = key
    trace(curve, rx, rz, PAGE_W + COVER_OVER, tr)
    for (let i = 0; i <= N; i++) {
      // Just under the sheet: away from the pages.
      const ox = side * Math.sin(tr.phi[i]) * COVER_GAP
      const oz = -side * Math.cos(tr.phi[i]) * COVER_GAP
      for (let row = 0; row < 2; row++) {
        const k = (row * (N + 1) + i) * 3
        pos[k] = tr.x[i] + ox
        pos[k + 1] = row ? h : -h
        pos[k + 2] = tr.z[i] + oz
      }
    }
    geo.attributes.position.needsUpdate = true
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
  }
  update(flat, 'flat')
  return { geo, update }
}

// The wire-O binding: pairs of thin wire loops round the rings' axis, along the spine.
function ringMatrices() {
  const out: THREE.Matrix4[] = []
  for (let k = 0; k < RING_PAIRS; k++) {
    const y = lerp(-PAGE_H / 2 + 0.06, PAGE_H / 2 - 0.06, k / (RING_PAIRS - 1))
    for (const dy of [-0.013, 0.013]) out.push(new THREE.Matrix4().makeTranslation(0, y + dy, -RING_R))
  }
  return out
}

// Fade a part: once it starts to fade it no longer writes depth (so it hides nothing behind it),
// and it is skipped once gone.
function fade(mat: THREE.Material, opacity: number) {
  mat.opacity = opacity
  mat.depthWrite = opacity > 0.999
  mat.visible = opacity > 0.002
}

// Write a page's curve into its plane (two rows of N + 1 vertices: top and bottom edge).
function setPage(geo: THREE.BufferGeometry, tr: Trace) {
  const pos = geo.attributes.position.array as Float32Array
  const nor = geo.attributes.normal.array as Float32Array
  for (let row = 0; row < 2; row++)
    for (let i = 0; i <= N; i++) {
      const k = (row * (N + 1) + i) * 3
      pos[k] = tr.x[i]
      pos[k + 2] = tr.z[i]
      nor[k] = -Math.sin(tr.phi[i])
      nor[k + 1] = 0
      nor[k + 2] = Math.cos(tr.phi[i])
    }
  geo.attributes.position.needsUpdate = true
  geo.attributes.normal.needsUpdate = true
}

export function Book({ print }: { print: THREE.Texture }) {
  const root = useRef<THREE.Group>(null)
  const rings = useRef<THREE.InstancedMesh>(null)
  const casters = useRef<THREE.Mesh[]>([])

  const m = useMemo(() => {
    const ringMat = new THREE.MeshStandardMaterial({ color: '#8E877C', roughness: 0.4, metalness: 0.5, emissive: '#F5E6CC', transparent: true })
    return {
      pages: Array.from({ length: PAGES }, (_, i) => ({
        geo: new THREE.PlaneGeometry(PAGE_W, PAGE_H, N, 1).translate(PAGE_W / 2, 0, 0),
        material: pageMaterial(i === LEFT ? print : undefined),
      })),
      tr: newTrace(),
      bD: newTrace(),
      blocks: [makeBlock(1), makeBlock(-1)],
      covers: [makeCover(1), makeCover(-1)],
      blockMats: [blockMaterial(), blockMaterial()], // right, left: they fade at different times
      cloths: [clothMaterial(), clothMaterial()],
      ringGeo: new THREE.TorusGeometry(RING_R + 0.008, 0.0075, 6, 32).rotateX(Math.PI / 2),
      ringMat,
    }
  }, [print])

  useFrame(() => {
    // Printed in the book all along; drawn only from when the page over it starts to lift (no ink
    // flickering through the near-touching pages above it), and fading as the text lifts off.
    const uncover = TURN_START[LEFT - 1]
    look.uPrintAmt.value = smooth(uncover, uncover + 0.03, S.pages) * (1 - smooth(0, 0.3, S.lift))
    look.uDraw.value = S.draw

    // The end (the book holding still): part by part as S.strip runs (see KEEP); then the two
    // kept pages fade into the logo as its outline comes in (S.settle).
    const kept = 1 - smooth(0.15, 0.85, S.settle)
    const right = kept // the unturned right half goes with the last two pages
    root.current!.visible = kept > 0.002
    if (kept <= 0.002) return
    fade(m.cloths[1], stepOut(0)) // front cover
    fade(m.blockMats[1], stepOut(1)) // the pages under the loose ones
    fade(m.cloths[0], right)
    fade(m.blockMats[0], right)
    m.pages.forEach((p, i) => fade(p.material, KEEP.includes(i) ? kept : i < LEFT ? stepOut(2 + i) : right))
    for (const c of casters.current) c.castShadow = (c.material as THREE.Material).opacity > 0.5

    // The left half hangs over the table's edge, heavier as pages land on it. As the book turns
    // to the camera, the last gust lifts it into the hand: the left half curls up from the rings
    // (the spine stays straight). Everything on the left drapes from the left bottom sheet's curve.
    const hold = smooth(0, 0.6, S.morph)
    const [brx, brz, flat] = layer(-1, 0)
    const hanging = { ...flat, droop: lerp(DROOP_FROM, DROOP_TO, S.pages) }
    const held = { a: flat.a - HOLD_RISE, b: flat.b + HOLD_BEND, c: HOLD_CURL, droop: 0 }
    const bottom = lerpCurve(hanging, held, hold)
    const bottom0 = m.blocks[1].bottom
    const sag = (hang: number) => trace(lerpCurve(flat, bottom, hang), brx, brz, PAGE_W, m.bD)
    const key = `${bottom.a},${bottom.b},${bottom.c},${bottom.droop}`
    m.blocks[1].update(sag(1), key)
    m.covers[1].update(bottom, key)

    const mo = easeInOut(S.morph)
    m.pages.forEach((p, i) => {
      const [curve, hang] = pagePose(i, S.pages, mo)
      trace(curve, 0, 0, PAGE_W, m.tr)
      if (hang > 0) drape(m.tr, bottom0, sag(hang))
      if (p.material.visible) setPage(p.geo, m.tr)
    })
    m.ringMat.emissiveIntensity = 0.45 * Math.min(lightUniforms.uLight.value, 1)
    fade(m.ringMat, smooth(0.25, 0.9, S.draw) * right)
  })

  const caster = (el: THREE.Mesh | null) => void (el && !casters.current.includes(el) && casters.current.push(el))
  const ringRef = (el: THREE.InstancedMesh | null) => {
    rings.current = el
    if (!el) return
    ringMatrices().forEach((mx, k) => el.setMatrixAt(k, mx))
    el.instanceMatrix.needsUpdate = true
  }
  return (
    <group ref={root}>
      {m.covers.map((c, i) => (
        <mesh key={`c${i}`} ref={caster} geometry={c.geo} material={m.cloths[i]} renderOrder={i === 0 ? 1 : 2} castShadow receiveShadow />
      ))}
      {m.blocks.map((b, i) => (
        <mesh key={`b${i}`} ref={caster} geometry={b.geo} material={m.blockMats[i]} renderOrder={i === 0 ? 1 : 2} castShadow receiveShadow />
      ))}
      {m.pages.map((p, i) => (
        <mesh key={i} ref={caster} geometry={p.geo} material={p.material} renderOrder={KEEP.includes(i) || i >= LEFT ? 1 : 2} frustumCulled={false} castShadow receiveShadow />
      ))}
      <instancedMesh ref={ringRef} args={[m.ringGeo, m.ringMat, RING_PAIRS * 2]} renderOrder={1} frustumCulled={false} />
    </group>
  )
}
