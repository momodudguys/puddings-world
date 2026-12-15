import {useLayoutEffect, useRef, useMemo} from 'react'
import {useFrame} from '@react-three/fiber'
import {AdditiveBlending, Color, Float32BufferAttribute, InstancedMesh, MeshStandardMaterial, Object3D, PlaneGeometry, Points} from 'three'
import {tiled} from '../tex'
import {sitAt} from '../world/Props'
import {useStore, say} from '../store'
import {sfx} from '../audio'
import {glowTex} from '../tex'
import {rand} from '../math'
import {me} from '../Player'

export const sit = (x: number, z: number, y: number, yaw: number, name: string, line: string, range = 1.5) => ({x, z, range, info: {name, desc: 'A lovely place to sit.', label: 'Sit', act: sitAt(x, y, z, yaw, line)}})
export const photo = (x: number, z: number, range = 2) => ({x, z, range, info: {name: 'Photo spot', desc: 'What a view.', label: 'Take a photo', act: () => { const s = useStore.getState(); s.set({flash: Date.now(), photos: s.photos + 1}); sfx('photo'); say('Click! Photo ' + (s.photos + 1) + ' saved to your journal.', 'Camera') }}})
export const act = (x: number, z: number, name: string, desc: string, label: string, line: string, range = 1.8, snd: 'open' | 'star' | 'catch' = 'open') => ({x, z, range, info: {name, desc, label, act: () => { sfx(snd); say(line, name) }}})

// Instanced scatter: make(i) -> [x,y,z, rotY, scale, color?]
export function Many({n, make, geo, mat, cast = false}: {n: number; make: (i: number) => (number | string)[] | null; geo: ReactGeo; mat: ReactMat; cast?: boolean}) {
  const ref = useRef<InstancedMesh>(null!)
  useLayoutEffect(() => {
    const o = new Object3D(), c = new Color(); let k = 0
    for (let i = 0; i < n; i++) { const m = make(i); if (!m) continue; o.position.set(m[0] as number, m[1] as number, m[2] as number); o.rotation.set(0, m[3] as number, 0); o.scale.setScalar(m[4] as number); o.updateMatrix(); ref.current.setMatrixAt(k, o.matrix); if (m[5]) ref.current.setColorAt(k, c.set(m[5] as string)); k++ }
    ref.current.count = k; ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [])
  return <instancedMesh ref={ref} args={[undefined, undefined, n]} castShadow={cast} receiveShadow frustumCulled={false}>{geo}{mat}</instancedMesh>
}
type ReactGeo = JSX.Element
type ReactMat = JSX.Element
// falling particles that follow the player (snow, petals, rain-ish)
export function Falling({n = 600, color = '#fff', size = .25, speed = 1.6, drift = .6, h = 18, area = 36}: {n?: number; color?: string; size?: number; speed?: number; drift?: number; h?: number; area?: number}) {
  const ref = useRef<Points>(null!), pos = useMemo(() => new Float32Array(n * 3), [n])
  useFrame(({clock}) => { const t = clock.elapsedTime, a = ref.current.geometry.attributes.position
    for (let i = 0; i < n; i++) { const y = (((rand(i + 3) * h - t * speed * (.6 + rand(i) * .8)) % h) + h) % h; a.setXYZ(i, me.pos.x + (rand(i + 1) - .5) * area + Math.sin(t * .6 + i) * drift, me.pos.y - 1 + y, me.pos.z + (rand(i + 2) - .5) * area + Math.cos(t * .5 + i * 1.7) * drift) } a.needsUpdate = true })
  return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={n} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color={color} size={size} transparent opacity={.9} depthWrite={false} /></points>
}
export function Twinkle({pts, color = '#ffd9a0', size = 3, op = .9}: {pts: number[][]; color?: string; size?: number; op?: number}) {
  const ref = useRef<Points>(null!), arr = useMemo(() => new Float32Array(pts.flat()), [pts])
  useFrame(({clock}) => { (ref.current.material as any).opacity = op * (.8 + Math.sin(clock.elapsedTime * 3) * .15) })
  return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={arr} count={pts.length} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color={color} size={size} transparent opacity={op} depthWrite={false} blending={AdditiveBlending} /></points>
}

// Displaced terrain patch whose heights come from the same function the player walks on.
export function Terrain({size = 80, seg = 80, fn, color, tex = 'ground', rep = 24}: {size?: number; seg?: number; fn: (x: number, z: number) => number; color: (x: number, z: number, h: number) => string; tex?: 'ground' | 'stone'; rep?: number}) {
  const geo = useMemo(() => {
    const g = new PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new Color()
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = fn(x, z); p.setY(i, h); c.set(color(x, z, h)); col.set([c.r, c.g, c.b], i * 3) }
    g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g
  }, [])
  const mat = useMemo(() => { const t = tiled(tex, rep), m = new MeshStandardMaterial({vertexColors: true, map: t.map, bumpMap: t.bump, bumpScale: 2, roughness: 1}); return m }, [])
  return <mesh geometry={geo} material={mat} receiveShadow />
}

// Flickering campfire / fire-pit flames with a warm light.
import {AdditiveBlending as AB, PointLight, Group as G} from 'three'
export function Fire({p, s = 1}: {p: [number, number, number]; s?: number}) {
  const g = useRef<G>(null!), l = useRef<PointLight>(null!)
  useFrame(({clock}) => { const t = clock.elapsedTime; g.current.children.forEach((c, i) => { c.scale.set(1, 1 + Math.sin(t * (8 + i * 3) + i) * .2 + Math.sin(t * 15 + i * 4) * .1, 1); c.rotation.y = t * (1 + i) }); l.current.intensity = (14 + Math.sin(t * 9) * 4 + Math.sin(t * 17) * 2) * s })
  return <group position={p} scale={s}>
    {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[Math.cos(i * 1.26) * .4, .12, Math.sin(i * 1.26) * .4]} rotation={[0, i, Math.PI / 2 - .3]} castShadow><cylinderGeometry args={[.09, .09, .8, 6]} /><meshStandardMaterial color="#3a2616" emissive="#ff4a10" emissiveIntensity={.35} roughness={1} /></mesh>)}
    <group ref={g}>{[['#ff7a1a', .3, 1], ['#ffb030', .22, .75], ['#ff5a10', .24, .85]].map(([c, r, h], i) => <mesh key={i} position={[(i - 1) * .14, (h as number) / 2 + .1, 0]}><coneGeometry args={[r as number, h as number, 8, 1, true]} /><meshBasicMaterial color={c as string} transparent opacity={.85} blending={AB} depthWrite={false} /></mesh>)}</group>
    <pointLight ref={l} position={[0, .9, 0]} color="#ff8a3a" intensity={14} distance={12} /></group>
}

// ---- mini-game helpers ---------------------------------------------------------------------------------------------------------------------------
export const countdown = (scene: string, cb: () => void) => {
  const go = (n: number) => { if (useStore.getState().scene !== scene) return; if (n === 0) { say('Go!', 'Playhouse'); sfx('star'); cb(); return } say(String(n), 'Playhouse'); sfx('catch'); setTimeout(() => go(n - 1), 800) }
  go(3)
}
export type Ball = {x: number; z: number; vx: number; vz: number; r: number}
const cl = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
// 2D ball vs axis-aligned walls [x0,z0,x1,z1] and circular bumpers [x,z,r]; sub-stepped so it can't tunnel.
export const stepBall = (b: Ball, dt: number, walls: number[][], circs: number[][] = [], fric = .985, rest = .72) => {
  const n = 4, h = dt / n
  for (let k = 0; k < n; k++) {
    b.x += b.vx * h; b.z += b.vz * h
    for (const [x0, z0, x1, z1] of walls) { const cx = cl(b.x, x0, x1), cz = cl(b.z, z0, z1), dx = b.x - cx, dz = b.z - cz, d = Math.hypot(dx, dz)
      if (d < b.r && d > 1e-5) { const nx = dx / d, nz = dz / d; b.x = cx + nx * b.r; b.z = cz + nz * b.r; const dot = b.vx * nx + b.vz * nz; if (dot < 0) { b.vx -= (1 + rest) * dot * nx; b.vz -= (1 + rest) * dot * nz } } }
    for (const [x, z, r] of circs) { const dx = b.x - x, dz = b.z - z, d = Math.hypot(dx, dz), m = r + b.r
      if (d < m && d > 1e-5) { const nx = dx / d, nz = dz / d; b.x = x + nx * m; b.z = z + nz * m; const dot = b.vx * nx + b.vz * nz; if (dot < 0) { b.vx -= 1.9 * dot * nx; b.vz -= 1.9 * dot * nz } } }
  }
  const f = Math.pow(fric, dt * 60); b.vx *= f; b.vz *= f
}
