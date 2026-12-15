import {useStore, Q} from '../store'
import {GROUND, COLL} from '../scenes/meta'
import {rand, ss, fbm, polyDist} from '../math'
export {rand}

// ---- layout constants -------------------------------------------------------------------------------------------
export const POND = {x: -30, z: 18, r: 14}
export const STREAM: number[][] = [[-47, -37], [-44, -30], [-40, -22], [-37, -12], [-33, -3], [-31, 4]]
export const SECRET = {x: 8, z: -56, r: 6}
export const OBS = {x: 50, z: -32}
export const BIGTREE = {x: -12, z: -30}
export const streamDist = (x: number, z: number) => polyDist(x, z, STREAM)

export const height = (x: number, z: number) => {
  const r = Math.hypot(x, z)
  let h = Math.sin(x * .05) * Math.cos(z * .04) * 3 + Math.sin(x * .11 + z * .07) * 1.1 + Math.sin(x * .3) * Math.cos(z * .27) * .25 + (fbm(x * .03 + 5, z * .03 + 9) - .5) * 4
  h *= ss(16, 32, r)
  h -= 4.5 * Math.exp(-((x + 30) ** 2 + (z - 18) ** 2) / 90) * ss(10, 20, r)
  h += 11 * Math.exp(-((x + 46) ** 2 + (z + 40) ** 2) / 180)
  h += 8 * Math.exp(-((x - OBS.x) ** 2 + (z - OBS.z) ** 2) / 150)
  h += ss(70, 110, r) * 26 * (.7 + fbm(x * .02, z * .02) * .6)
  h -= 1.5 * Math.exp(-((streamDist(x, z) / 2.6) ** 2))
  return h
}

// ---- houses ----------------------------------------------------------------------------------------------------
export type Kind = 'date' | 'comfort' | 'play' | 'little' | 'home' | 'dream'
export const HOUSES = [
  {name: 'Date House', kind: 'date' as Kind, desc: 'Enter a world of beautiful dates and adventures.', to: 'datehub' as const, color: '#b5534a', glow: '#ff9aa8', style: 'vortex' as const},
  {name: 'Comfort House', kind: 'comfort' as Kind, desc: 'A quiet, warm place to rest and read.', to: 'comfort' as const, color: '#8a6a3d', glow: '#ffc27a', style: 'bloom' as const},
  {name: 'Playhouse', kind: 'play' as Kind, desc: 'A fairground of twelve games. Pick one and play.', to: 'playhub' as const, color: '#2e8b6a', glow: '#7fe3c0', style: 'warp' as const},
  {name: 'Little Things House', kind: 'little' as Kind, desc: 'Letters, gifts and small surprises.', to: 'little' as const, color: '#9a5f7a', glow: '#ff9ac8', style: 'bloom' as const},
  {name: "Pudding's Home", kind: 'home' as Kind, desc: 'Where Pudding lives.', to: 'home' as const, color: '#c28a3a', glow: '#ffd37a', style: 'bloom' as const},
  {name: 'Dream Portal', kind: 'dream' as Kind, desc: 'Floating islands to discover.', to: 'dream' as const, color: '#4a5fa8', glow: '#9ab0ff', style: 'dissolve' as const},
].map((h, i) => { const a = i * Math.PI / 3 + .5; return {...h, a, x: Math.sin(a) * 13, z: -Math.cos(a) * 13, rot: Math.atan2(-Math.sin(a), Math.cos(a))} })

// ---- paths (drawn into the terrain colours; also keeps grass/trees off them) ---------------------------------------
export const PATHS: number[][][] = [
  ...HOUSES.map(h => [[Math.sin(h.a) * 6, -Math.cos(h.a) * 6], [h.x * .88, h.z * .88]]),
  [[-6, -10], [-16, -16], [-26, -20], [-33, -18], [-44, -16], [-47, -26], [-47, -33]],
  [[-8, 10], [-14, 13], [-17, 16]],
  [[8, -12], [20, -20], [34, -26], [44, -31], [50, -32]],
  [[10, 10], [22, 22], [32, 34], [40, 46]],
]
export const pathDist = (x: number, z: number) => { let d = 1e9; for (const p of PATHS) d = Math.min(d, polyDist(x, z, p)); return d }

// ---- wooden bridge over the stream (walkable) -------------------------------------------------------------------
export const BRIDGE = {x: -38.5, z: -17, ax: .958, az: -.287, len: 9, w: 2.5}
const bEnd = (s: number) => height(BRIDGE.x + BRIDGE.ax * BRIDGE.len / 2 * s, BRIDGE.z + BRIDGE.az * BRIDGE.len / 2 * s)
const BA = bEnd(-1), BB = bEnd(1)
export const bridgeY = (u: number) => BA + (BB - BA) * u + Math.sin(Math.PI * u) * 1.0 + .12
export const deck = (x: number, z: number) => {
  const dx = x - BRIDGE.x, dz = z - BRIDGE.z, along = dx * BRIDGE.ax + dz * BRIDGE.az, across = -dx * BRIDGE.az + dz * BRIDGE.ax
  if (Math.abs(across) > BRIDGE.w / 2 || Math.abs(along) > BRIDGE.len / 2) return -1e9
  return bridgeY(along / BRIDGE.len + .5)
}
// Paris: the boulevard is flat; the stone bridge over the Seine arches up 1.1m. The river itself is blocked.
export const parisY = (x: number, z: number) => (Math.abs(x) < 6.2 && z < -47 && z > -66) ? Math.sin(Math.PI * (-47 - z) / 19) * 1.1 : 0
export const blocked = (sc: string, x: number, z: number) => sc === 'paris' && ((z < -46.5 && z > -66.5 && Math.abs(x) > 6.4) || (Math.abs(x) > 8.0 && z < 21 && z > -44.5))
export const gardenH = (x: number, z: number) => (fbm(x * .06 + 3, z * .06) - .45) * 3.2 * ss(4, 12, Math.hypot(x, z - 4)) - (Math.hypot(x + 10, z + 8) < 7 ? 1.6 * (1 - Math.hypot(x + 10, z + 8) / 7) : 0)
export const groundAt = (x: number, z: number, y = 1e9) => { const sc = useStore.getState().scene; if (sc === 'world') return Math.max(height(x, z), deck(x, z)); if (sc === 'paris') return parisY(x, z); if (sc === 'fireflies') return gardenH(x, z); const g = GROUND[sc]; return g ? g(x, z, y) : 0 }
export const onBridge = (x: number, z: number) => deck(x, z) > -1e8

// ---- scatter lists (deterministic) ---------------------------------------------------------------------------------
type TP = {x: number; z: number; s: number; pine: boolean; hue: number}
const TC: Record<number, TP[]> = {}
export const treePts = (n: number) => {
  if (TC[n]) return TC[n]
  const a: TP[] = []
  for (let i = 0; a.length < n && i < 9000; i++) {
    const x = (rand(i) - .5) * 190, z = (rand(i + 9999) - .5) * 190, r = Math.hypot(x, z)
    if (r < 24 || r > 85 || Math.hypot(x - POND.x, z - POND.z) < POND.r + 3 || streamDist(x, z) < 5 || pathDist(x, z) < 3.5) continue
    if (Math.hypot(x - SECRET.x, z - SECRET.z) < SECRET.r + 4 || Math.hypot(x - OBS.x, z - OBS.z) < 8 || Math.hypot(x - BIGTREE.x, z - BIGTREE.z) < 9) continue
    if (fbm(x * .045 + 3, z * .045 + 8) < .43 && rand(i + 77) < .86) continue
    const h = height(x, z)
    a.push({x, z, s: .8 + rand(i + 5) * 1.1, pine: h > 4.5 || rand(i + 31) > .6, hue: rand(i + 41)})
  }
  return TC[n] = a
}
export const ROCKS = (() => {
  const centers = [...STREAM.map(p => [p[0], p[1], 3.5]), [POND.x + 10, POND.z - 9, 5], [POND.x - 9, POND.z + 10, 5], [POND.x, POND.z - 14, 5], [-44, -26, 5], [OBS.x - 5, OBS.z + 6, 6], [30, 28, 6], [-20, 40, 8], [30, -50, 10], [-60, 10, 10], [60, 20, 10]]
  const a: {x: number; z: number; s: number; ry: number}[] = []
  for (let i = 0; i < 70; i++) {
    const c = centers[i % centers.length], an = rand(i * 3) * 6.28, d = rand(i * 3 + 1) * c[2], x = c[0] + Math.cos(an) * d, z = c[1] + Math.sin(an) * d
    if (pathDist(x, z) < 2.2 || onBridge(x, z) || Math.hypot(x - POND.x, z - POND.z) < POND.r - 2) continue
    a.push({x, z, s: .35 + rand(i + 9) * (i % 4 === 0 ? 1.7 : .9), ry: rand(i + 2) * 6.28})
  }
  return a
})()

// ---- benches, chests, stars ----------------------------------------------------------------------------------------
const bn = (x: number, z: number, tx: number, tz: number) => ({x, z, rot: Math.atan2(tx - x, tz - z)})
export const BENCHES = [
  ...[0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3 + .5 + Math.PI / 6; return bn(Math.sin(a) * 9.6, -Math.cos(a) * 9.6, 0, 0) }),
  bn(-18, 10, POND.x, POND.z), bn(-33, -27, -46, -37), bn(44, -27, 0, 0),
]
export const CHESTS = [{x: SECRET.x + 2.2, z: SECRET.z + 1.4}, {x: -51, z: -28}, {x: OBS.x + 4, z: OBS.z - 6}]
export const GEMS: number[][] = (() => {
  const a: number[][] = [[SECRET.x - 1.5, SECRET.z - 2], [OBS.x + 1.5, OBS.z + 1], [-45, -34]]
  for (let i = 0; a.length < 12 && i < 200; i++) {
    const an = i * 2.4 + .7, r = 20 + rand(i + 3) * 48, x = Math.sin(an) * r, z = Math.cos(an) * r
    if (Math.hypot(x - POND.x, z - POND.z) < POND.r || streamDist(x, z) < 3) continue
    a.push([x, z])
  }
  return a
})()

// ---- collision ---------------------------------------------------------------------------------------------------
type C = {x: number; z: number; r: number; h?: number}
const STATIC: C[] = (() => {
  const a: C[] = [{x: 0, z: 0, r: 3.1}, {x: BIGTREE.x, z: BIGTREE.z, r: 1.6}, {x: OBS.x, z: OBS.z, r: 3.6}]
  HOUSES.forEach(h => { const c = Math.cos(h.rot), s = Math.sin(h.rot); for (const lx of [-1.5, 1.5]) a.push({x: h.x + lx * c, z: h.z - lx * s, r: 2.3, h: 6.5}) })
  BENCHES.forEach(b => a.push({x: b.x, z: b.z, r: .55}))
  ROCKS.forEach(r => { if (r.s > .9) a.push({x: r.x, z: r.z, r: r.s * .8, h: r.s * 1.2}) })
  return a
})()
export const collide = (p: {x: number; z: number}, rad: number) => {
  const push = (c: C) => { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + rad; if (d < m && d > 1e-4) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m } }
  for (const c of STATIC) push(c)
  const T = treePts(Q[useStore.getState().quality].trees)
  for (const t of T) { if (Math.abs(p.x - t.x) < 3 && Math.abs(p.z - t.z) < 3) push({x: t.x, z: t.z, r: .38 * t.s}) }
}

// Pond water level: average of the shoreline ring so the water meets the banks naturally.
export const WATER_Y = (() => { let s = 0; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; s += height(POND.x + Math.cos(a) * 13, POND.z + Math.sin(a) * 13) } return s / 16 - .1 })()

// Comfort House furniture (axis-aligned boxes) so you can't walk through the sofa, table, shelf or hearth.
const ROOM = [[-1.9, 1.35, 1.9, 2.65], [-.85, -.35, .85, .55], [5.85, -3.1, 7, 2.2], [-2.3, -5, 2.3, -3.3], [-4.4, -1.8, -3, -.2]]
COLL.comfort = () => ROOM
export const collideScene = (sc: string, p: {x: number; z: number}, r: number) => {
  const f = COLL[sc]; if (!f) return
  for (const [x0, z0, x1, z1] of f()) {
    const cx = Math.min(x1, Math.max(x0, p.x)), cz = Math.min(z1, Math.max(z0, p.z)), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz)
    if (d < r) { if (d > 1e-4) { p.x = cx + dx / d * r; p.z = cz + dz / d * r } else { p.z = z0 - r } }
  }
}
export const LANDMARKS = [
  {name: 'Secret Garden', x: SECRET.x, z: SECRET.z}, {name: 'Observatory', x: OBS.x, z: OBS.z}, {name: 'Waterfall', x: -46, z: -34},
  {name: 'Lily Pond', x: POND.x, z: POND.z}, {name: 'Heart Tree', x: BIGTREE.x, z: BIGTREE.z}, {name: 'Old Bridge', x: BRIDGE.x, z: BRIDGE.z},
]

// Camera occlusion: if a house/tree/rock sits between the player's head and the camera, pull the camera in front of it.
export const occlude = (from: {x: number; y: number; z: number}, to: {x: number; y: number; z: number}) => {
  const dx = to.x - from.x, dz = to.z - from.z, L2 = dx * dx + dz * dz; if (L2 < 1e-4) return
  const T = treePts(Q[useStore.getState().quality].trees); let tmin = 1
  const test = (c: C, r: number, top: number) => {
    const fx = from.x - c.x, fz = from.z - c.z, a = L2, b = 2 * (fx * dx + fz * dz), cc = fx * fx + fz * fz - r * r, D = b * b - 4 * a * cc
    if (D <= 0) return; const t = (-b - Math.sqrt(D)) / (2 * a); if (t > 0 && t < tmin && from.y + (to.y - from.y) * t < top) tmin = t
  }
  for (const c of STATIC) if (c.h) test(c, c.r, c.h + (height(c.x, c.z)))
  for (const t of T) if (Math.abs(t.x - from.x) < 14 && Math.abs(t.z - from.z) < 14) test({x: t.x, z: t.z, r: .5 * t.s}, .5 * t.s, height(t.x, t.z) + 6)
  if (tmin < 1) { const k = Math.max(.12, tmin - .06); to.x = from.x + dx * k; to.y = from.y + (to.y - from.y) * k; to.z = from.z + dz * k }
}
