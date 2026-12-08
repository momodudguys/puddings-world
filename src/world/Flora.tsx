import {useLayoutEffect, useMemo, useRef} from 'react'
import {BufferGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, PlaneGeometry, ConeGeometry, SphereGeometry} from 'three'
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {height, rand, treePts, ROCKS, pathDist, streamDist, POND, WATER_Y, HOUSES, SECRET} from './terrain'
import {fbm, vnoise, ss} from '../math'
import {useStore, Q} from '../store'
import {surface, windify} from '../fx'
import {tiled} from '../tex'

const C = (h: string) => new Color(h)
export const addColors = (g: BufferGeometry, f: (x: number, y: number, z: number) => Color) => {
  const p = g.attributes.position, a = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) { const c = f(p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b }
  g.setAttribute('color', new Float32BufferAttribute(a, 3)); return g
}
const clean = (g: BufferGeometry) => { g.deleteAttribute('uv'); return g }
export const lumpy = (g0: BufferGeometry, amp: number, seed: number, sy = 1) => {
  let g = clean(g0); g = mergeVertices(g)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + (vnoise(x * 1.9 + seed, z * 1.9 + y * 1.5) - .5) * amp; p.setXYZ(i, x * n, y * n * sy, z * n) }
  g.computeVertexNormals(); return g
}

// ---- ground ---------------------------------------------------------------------------------------------------------
export function Ground() {
  const seg = Q[useStore(s => s.quality)].seg
  const geo = useMemo(() => {
    const g = new PlaneGeometry(300, 300, seg, seg); g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)))
    g.computeVertexNormals()
    const n = g.attributes.normal, col = new Float32Array(p.count * 3), c = new Color()
    const deep = C('#245c33'), lit = C('#4d8d48'), sage = C('#7f9f7a'), dirt = C('#8c6d49'), rock = C('#7b776c'), mud = C('#4d3f2d'), sand = C('#b3a07a'), forest = C('#1f4d34'), cream = C('#d8cfb4')
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = p.getY(i), r = Math.hypot(x, z), slope = 1 - n.getY(i), pd = pathDist(x, z)
      const f = fbm(x * .07, z * .07), f2 = fbm(x * .3 + 9, z * .3)
      c.copy(deep).lerp(lit, ss(.25, .75, f)).lerp(sage, ss(.55, .9, fbm(x * .03 + 20, z * .03)) * .6).lerp(forest, ss(4, 14, h) * .6)
      c.offsetHSL(0, 0, (f2 - .5) * .05)
      c.lerp(sand, ss(WATER_Y + .5, WATER_Y - .1, h) * (Math.hypot(x - POND.x, z - POND.z) < POND.r + 4 ? 1 : 0) * .8)
      c.lerp(mud, ss(WATER_Y - .1, WATER_Y - 1.2, h) * .9 * (Math.hypot(x - POND.x, z - POND.z) < POND.r + 3 ? 1 : 0))
      c.lerp(mud, ss(2.8, .9, streamDist(x, z)) * .55)
      c.lerp(dirt, ss(2.1, .8, pd) * .95).lerp(cream, ss(1.0, .2, pd) * .25)
      c.lerp(rock, Math.min(1, ss(.1, .3, slope) + ss(17, 26, h) * .8))
      if (r < 7.6) c.lerp(cream, ss(8, 6.2, r) * .9)
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
    }
    g.setAttribute('color', new Float32BufferAttribute(col, 3)); return g
  }, [seg])
  const mat = useMemo(() => {
    const t = tiled('ground', 150), m = new MeshStandardMaterial({vertexColors: true, roughness: .95, map: t.map, bumpMap: t.bump, bumpScale: 2.5}); surface(m); return m
  }, [])
  return <mesh geometry={geo} material={mat} receiveShadow />
}

export function Mountains() {
  const mats = useMemo(() => [0, 1].map(k => {
    const R = k ? 235 : 156, H = k ? 95 : 62, g = new BufferGeometry(), seg = 180, rows = 10
    const pos: number[] = [], col: number[] = [], idx: number[] = [], c = new Color()
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) {
      const a = i / seg * Math.PI * 2, t = j / rows, ridge = 1 - Math.abs(fbm(Math.cos(a) * 3 + k * 7, Math.sin(a) * 3) * 2 - 1)
      const top = H * (.35 + fbm(Math.cos(a) * 2.2 + k * 3, Math.sin(a) * 2.2 + 4) * .9 + ridge * .5), y = -15 + t * (top + 15), r = R + t * 35 * (1 - t) - t * 20
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r)
      c.set(k ? '#4b6a78' : '#2d5340').lerp(C('#7d8785'), ss(.45, .85, t)).lerp(C('#e8eef2'), ss(.82, 1, t) * (k ? 1 : .8)); col.push(c.r, c.g, c.b)
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + 1, d = a + seg + 1, e = d + 1; idx.push(a, d, b, b, d, e) }
    g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals()
    return {g, m: new MeshStandardMaterial({vertexColors: true, roughness: 1, side: DoubleSide, flatShading: false})}
  }), [])
  return <>{mats.map((o, i) => <mesh key={i} geometry={o.g} material={o.m} />)}</>
}

// ---- grass ----------------------------------------------------------------------------------------------------------
const tuft = () => {
  const blades: BufferGeometry[] = []
  for (let k = 0; k < 4; k++) {
    const h = .55 + rand(k + 3) * .45, w = .1, g = new PlaneGeometry(w, h, 1, 3); g.translate(0, h / 2, 0)
    const p = g.attributes.position, col = new Float32Array(p.count * 3), nrm = new Float32Array(p.count * 3), c = new Color()
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / h; p.setXYZ(i, p.getX(i) * (1 - y * .92), p.getY(i), y * y * h * .35)
      c.set('#173f24').lerp(C('#a3cf62'), Math.pow(y, 1.2)); col.set([c.r, c.g, c.b], i * 3); nrm.set([0, 1, 0], i * 3)
    }
    g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setAttribute('normal', new Float32BufferAttribute(nrm, 3)); g.deleteAttribute('uv')
    g.rotateY(k * 1.57 + rand(k) * .6); g.translate((rand(k + 9) - .5) * .22, 0, (rand(k + 5) - .5) * .22); blades.push(g)
  }
  return mergeGeometries(blades)!
}
export function Grass() {
  const n = Q[useStore(s => s.quality)].grass, ref = useRef<InstancedMesh>(null!)
  const geo = useMemo(tuft, []), mat = useMemo(() => { const m = new MeshStandardMaterial({vertexColors: true, roughness: .92, side: DoubleSide}); windify(m, .13, true); return m }, [])
  useLayoutEffect(() => {
    const o = new Object3D(), c = new Color(); let k = 0
    for (let i = 0; i < n * 5 && k < n; i++) {
      const a = rand(i * 3 + 1) * 6.283, r = 7.5 + Math.sqrt(rand(i * 3 + 2)) * 66, x = Math.sin(a) * r, z = Math.cos(a) * r, h = height(x, z)
      if ((h < WATER_Y + .15 && Math.hypot(x - POND.x, z - POND.z) < POND.r + 6) || Math.hypot(x - POND.x, z - POND.z) < POND.r - 1.5 || streamDist(x, z) < 1.7 || pathDist(x, z) < 1.5 || h > 16) continue
      if (HOUSES.some(q => Math.hypot(q.x - x, q.z - z) < 3.4)) continue
      if (fbm(x * .09, z * .09) < .3 && rand(i + 17) > .3) continue
      o.position.set(x, h - .03, z); o.rotation.y = rand(i) * 6.28; const s = .75 + rand(i + 7) * .9; o.scale.set(s, s * (.7 + rand(i + 9) * .9), s); o.updateMatrix()
      ref.current.setMatrixAt(k, o.matrix); ref.current.setColorAt(k, c.setHSL(.24 + (rand(i + 5) - .5) * .06, .25, .86 + rand(i + 11) * .2)); k++
    }
    ref.current.count = k; ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [n])
  return <instancedMesh ref={ref} args={[geo, mat, n]} receiveShadow frustumCulled={false} />
}

// ---- flowers (clustered into meadows) -----------------------------------------------------------------------------------
const PATCH = (() => {
  const a: number[][] = []
  for (let i = 0; a.length < 16 && i < 300; i++) {
    const an = rand(i * 7) * 6.283, r = 14 + rand(i * 7 + 1) * 48, x = Math.sin(an) * r, z = Math.cos(an) * r
    if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 3 || streamDist(x, z) < 4 || pathDist(x, z) < 3 || HOUSES.some(q => Math.hypot(q.x - x, q.z - z) < 6) || height(x, z) > 10) continue
    a.push([x, z])
  }
  a.push([SECRET.x, SECRET.z]); return a
})()
export function Flowers() {
  const n = Math.round(Q[useStore(s => s.quality)].grass / 9), head = useRef<InstancedMesh>(null!), stem = useRef<InstancedMesh>(null!)
  const hg = useMemo(() => {
    const parts: BufferGeometry[] = []
    for (let i = 0; i < 6; i++) { const g = clean(new SphereGeometry(.07, 8, 6)); g.scale(1.3, .45, .8); g.translate(.1, 0, 0); g.rotateY(i / 6 * 6.283); addColors(g, () => C('#ffffff')); parts.push(g) }
    const c = clean(new SphereGeometry(.05, 8, 6)); addColors(c, () => C('#ffd36b')); c.translate(0, .02, 0); parts.push(c)
    const m = mergeGeometries(parts)!; m.rotateX(-.35); return m
  }, [])
  const sm = useMemo(() => { const m = new MeshStandardMaterial({color: '#3f7a3d', roughness: .8}); windify(m, .08, true); return m }, [])
  const hm = useMemo(() => { const m = new MeshStandardMaterial({vertexColors: true, roughness: .55, side: DoubleSide}); windify(m, .08, true); return m }, [])
  useLayoutEffect(() => {
    const o = new Object3D(), c = new Color(), pal = ['#f3c56b', '#e86a8a', '#f4efe2', '#b98aee', '#ff9a5a', '#7fb4f0']; let k = 0
    for (let i = 0; i < n * 3 && k < n; i++) {
      const pc = PATCH[i % PATCH.length], an = rand(i * 5 + 1) * 6.283, d = Math.sqrt(rand(i * 5 + 2)) * 5.5, x = pc[0] + Math.cos(an) * d, z = pc[1] + Math.sin(an) * d, h = height(x, z)
      if ((h < WATER_Y + .2 && Math.hypot(x - POND.x, z - POND.z) < POND.r + 6) || Math.hypot(x - POND.x, z - POND.z) < POND.r || streamDist(x, z) < 1.8 || pathDist(x, z) < 1.3) continue
      const s = .8 + rand(i) * .7, st = .3 + rand(i + 4) * .35
      o.position.set(x, h + st * s, z); o.rotation.set(0, rand(i + 8) * 6.28, 0); o.scale.setScalar(s); o.updateMatrix(); head.current.setMatrixAt(k, o.matrix)
      head.current.setColorAt(k, c.set(pal[Math.floor(rand(i + 3) * pal.length)]))
      o.position.set(x, h + st * s / 2, z); o.scale.set(s, st * s, s); o.updateMatrix(); stem.current.setMatrixAt(k, o.matrix); k++
    }
    head.current.count = stem.current.count = k
    head.current.instanceMatrix.needsUpdate = stem.current.instanceMatrix.needsUpdate = true; if (head.current.instanceColor) head.current.instanceColor.needsUpdate = true
  }, [n])
  return <><instancedMesh ref={head} args={[hg, hm, n]} frustumCulled={false} /><instancedMesh ref={stem} args={[undefined, sm, n]} frustumCulled={false}><cylinderGeometry args={[.012, .016, 1, 4]} /></instancedMesh></>
}

// ---- trees ----------------------------------------------------------------------------------------------------------
export const broadleaf = () => {
  const lo = C('#1c4a2c'), hi = C('#6fae52'), parts: BufferGeometry[] = []
  ;[[2.3, 0, 5.4, 0], [1.8, 1.5, 4.5, 3], [1.7, -1.4, 4.4, 7], [1.5, .3, 6.7, 11], [1.4, -.6, 5.2, 15], [1.2, 1.3, 6.0, 19]].forEach(([r, x, y, s]) => {
    const g = lumpy(new IcosahedronGeometry(r, 3), .4, s, .85)
    addColors(g, (px, py, pz) => { const t = Math.min(1, Math.max(0, (py / r + 1) / 2)); return lo.clone().lerp(hi, Math.pow(t, .8) * .9 + vnoise(px * 3 + s, pz * 3) * .15) })
    g.translate(x, y, 0); parts.push(g)
  })
  return mergeGeometries(parts)!
}
export const pine = () => {
  const lo = C('#123a2c'), hi = C('#3f7a55'), parts: BufferGeometry[] = []
  ;[[2.5, 2.7, 2.7], [2.0, 2.5, 4.1], [1.5, 2.3, 5.5], [1.0, 2.1, 6.8]].forEach(([r, h, y], i) => {
    const g = lumpy(new ConeGeometry(r, h, 12, 3), .22, i * 5)
    addColors(g, (px, py) => lo.clone().lerp(hi, (py / h + .5) * .9)); g.translate(0, y, 0); parts.push(g)
  })
  return mergeGeometries(parts)!
}
export function Trees() {
  const nt = Q[useStore(s => s.quality)].trees, pts = useMemo(() => treePts(nt), [nt])
  const B = useMemo(() => pts.filter(t => !t.pine), [pts]), P = useMemo(() => pts.filter(t => t.pine), [pts])
  const bg = useMemo(broadleaf, []), pg = useMemo(pine, [])
  const bm = useMemo(() => { const m = new MeshStandardMaterial({vertexColors: true, roughness: .85}); windify(m, .022, true); return m }, [])
  const pm = useMemo(() => { const m = new MeshStandardMaterial({vertexColors: true, roughness: .9}); windify(m, .012, true); return m }, [])
  const tm = useMemo(() => { const t = tiled('bark', 1, 2), m = new MeshStandardMaterial({color: '#8a6a4a', map: t.map, bumpMap: t.bump, bumpScale: 3, roughness: 1}); surface(m); return m }, [])
  const rb = useRef<InstancedMesh>(null!), rp = useRef<InstancedMesh>(null!), tb = useRef<InstancedMesh>(null!), tp = useRef<InstancedMesh>(null!)
  useLayoutEffect(() => {
    const o = new Object3D(), c = new Color()
    const place = (list: typeof pts, canopy: InstancedMesh, trunk: InstancedMesh, th: number) => {
      list.forEach((t, i) => {
        const y = height(t.x, t.z) - .15, ry = rand(i * 3 + t.x) * 6.28, sy = t.s * (.85 + rand(i + 4) * .4)
        o.position.set(t.x, y, t.z); o.rotation.set(0, ry, 0); o.scale.set(t.s, sy, t.s); o.updateMatrix(); canopy.setMatrixAt(i, o.matrix)
        const tint = t.hue > .93 && !t.pine ? c.set('#ffb36b') : c.setHSL(.26 + (t.hue - .5) * .09, .2, .9 + t.hue * .1); canopy.setColorAt(i, tint)
        o.position.y = y + th * sy / 2; o.scale.set(t.s, sy, t.s); o.updateMatrix(); trunk.setMatrixAt(i, o.matrix)
      })
      ;[canopy, trunk].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true })
    }
    place(B, rb.current, tb.current, 5); place(P, rp.current, tp.current, 4)
  }, [B, P])
  return <>
    <instancedMesh ref={rb} args={[bg, bm, B.length]} castShadow receiveShadow frustumCulled={false} />
    <instancedMesh ref={rp} args={[pg, pm, P.length]} castShadow receiveShadow frustumCulled={false} />
    <instancedMesh ref={tb} args={[undefined, tm, B.length]} castShadow frustumCulled={false}><cylinderGeometry args={[.2, .36, 5, 8]} /></instancedMesh>
    <instancedMesh ref={tp} args={[undefined, tm, P.length]} castShadow frustumCulled={false}><cylinderGeometry args={[.14, .3, 4, 8]} /></instancedMesh>
  </>
}

export function Rocks() {
  const ref = useRef<InstancedMesh>(null!)
  const g = useMemo(() => {
    const lo = C('#5d594f'), hi = C('#9a968b'), geo = lumpy(new IcosahedronGeometry(1, 2), .75, 4, .7)
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -.35) p.setY(i, -.35 + (p.getY(i) + .35) * .2)
    geo.computeVertexNormals(); return addColors(geo, (x, y, z) => lo.clone().lerp(hi, ss(-.4, .8, y) * .7 + vnoise(x * 4, z * 4) * .3))
  }, [])
  const m = useMemo(() => { const x = new MeshStandardMaterial({vertexColors: true, roughness: .92, flatShading: false}); surface(x); return x }, [])
  useLayoutEffect(() => {
    const o = new Object3D()
    ROCKS.forEach((r, i) => { o.position.set(r.x, height(r.x, r.z) + r.s * .12, r.z); o.rotation.set(rand(i) * .4, r.ry, rand(i + 3) * .4); o.scale.set(r.s * (1 + rand(i + 1) * .4), r.s * .8, r.s); o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix) })
    ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return <instancedMesh ref={ref} args={[g, m, ROCKS.length]} castShadow receiveShadow frustumCulled={false} />
}
