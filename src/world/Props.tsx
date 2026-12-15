import {useLayoutEffect, useMemo, useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {AdditiveBlending, BufferGeometry, Color, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, Mesh, MeshStandardMaterial, Object3D, Points, Vector2} from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {BENCHES, BIGTREE, BRIDGE, CHESTS, OBS, PATHS, SECRET, bridgeY, height, rand} from './terrain'
import {env, useStore, say, seat, Near} from '../store'
import {me} from '../Player'
import {makeWater, surface, windify} from '../fx'
import {glowTex, tiled} from '../tex'
import {sfx} from '../audio'
import {addColors, lumpy} from './Flora'
import Portal from './Portal'

// ---- shared night-glow points (lanterns, windows, etc.) ----------------------------------------------------------------
export function Glows({pts, size = 4, color = '#ffb860', max = .9}: {pts: number[][]; size?: number; color?: string; max?: number}) {
  const ref = useRef<Points>(null!), arr = useMemo(() => new Float32Array(pts.flat()), [pts])
  useFrame(() => { const m = ref.current.material as any; m.opacity = Math.min(1, env.night * 1.3) * max; ref.current.visible = m.opacity > .01 })
  return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={arr} count={pts.length} itemSize={3} /></bufferGeometry>
    <pointsMaterial map={glowTex} color={color} size={size} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} /></points>
}

// ---- proximity interactions for props (nearest wins; portals and Pudding keep priority) -----------------------------------
type Item = {x: number; z: number; info: NonNullable<Near>; range?: number; hide?: () => boolean}
export function Interactables({items}: {items: Item[]}) {
  const owned = useRef<Near>(null)
  useFrame(() => {
    const s = useStore.getState(); if (s.scene !== 'world' && !items.length) return
    let best: Item | null = null, bd = 99
    for (const it of items) { if (it.hide?.()) continue; const d = Math.hypot(it.x - me.pos.x, it.z - me.pos.z); if (d < (it.range ?? 2.4) && d < bd) { best = it; bd = d } }
    if (best) { if ((!s.near || s.near === owned.current || s.near.name === 'Pudding') && s.near !== best.info && s.fade === 'none') { s.set({near: best.info}); owned.current = best.info } }
    else if (owned.current && s.near === owned.current) { s.set({near: null}); owned.current = null }
  })
  return null
}
export const sitAt = (x: number, y: number, z: number, yaw: number, line: string) => () => {
  if (seat.on) { seat.on = false; return }
  seat.on = true; seat.x = x; seat.y = y; seat.z = z; seat.yaw = yaw; sfx('sit'); say(line)
}

// ---- plaza + fountain ----------------------------------------------------------------------------------------------------
export function Plaza() {
  const stone = useMemo(() => { const t = tiled('stone', 3, 1), m = new MeshStandardMaterial({color: '#d9d0bd', map: t.map, bumpMap: t.bump, bumpScale: 2, roughness: .85}); surface(m); return m }, [])
  const cob = useMemo(() => { const t = tiled('cobble', 7, 7), m = new MeshStandardMaterial({color: '#d8cdb8', map: t.map, bumpMap: t.bump, bumpScale: 3, roughness: .9}); surface(m); return m }, [])
  const water = useMemo(() => makeWater({deep: '#1a6a80', alpha: .85}), [])
  const basin = useMemo(() => new LatheGeometry([[0, 0], [2.9, 0], [3.05, .2], [3.15, .7], [3.0, .95], [2.75, .95], [2.7, .75], [0, .75]].map(p => new Vector2(p[0], p[1])), 48), [])
  const tier = useMemo(() => new LatheGeometry([[.0, 0], [.55, 0], [.4, .8], [.35, 1.5], [.55, 1.85], [1.6, 2.0], [1.65, 2.25], [1.5, 2.28], [1.42, 2.1], [0, 2.1]].map(p => new Vector2(p[0], p[1])), 40), [])
  const jets = useRef<Points>(null!), N = 160, pos = useMemo(() => new Float32Array(N * 3), [])
  useFrame(({clock}) => {
    const a = jets.current.geometry.attributes.position, t = clock.elapsedTime
    for (let i = 0; i < N; i++) {
      const ph = (t * .7 + rand(i) * 3) % 1, th = rand(i + 9) * 6.283
      if (i < 60) { const r = .1 + ph * .5, y = 2.3 + 2.2 * ph - 3.3 * ph * ph; a.setXYZ(i, Math.cos(th) * r * .5, y, Math.sin(th) * r * .5) }
      else { const r = .5 + ph * 1.5, y = 2.2 + 1.2 * ph - 2.9 * ph * ph; a.setXYZ(i, Math.cos(th) * r, Math.max(y, .8), Math.sin(th) * r) }
    }
    a.needsUpdate = true
  })
  return <group>
    <mesh position={[0, .1, 0]} receiveShadow material={cob}><cylinderGeometry args={[7.6, 7.9, .2, 72]} /></mesh>
    <mesh position={[0, .21, 0]} receiveShadow material={stone}><torusGeometry args={[7.2, .12, 6, 72]} /></mesh>
    <mesh position={[0, .2, 0]} geometry={basin} material={stone} castShadow receiveShadow />
    <mesh position={[0, .86, 0]} rotation={[-Math.PI / 2, 0, 0]} material={water}><circleGeometry args={[2.7, 40]} /></mesh>
    <mesh position={[0, .2, 0]} geometry={tier} material={stone} castShadow />
    <mesh position={[0, 2.38, 0]} rotation={[-Math.PI / 2, 0, 0]} material={water}><circleGeometry args={[1.45, 32]} /></mesh>
    <mesh position={[0, 2.95, 0]} castShadow material={stone}><sphereGeometry args={[.28, 16, 12]} /></mesh>
    <points ref={jets} position={[0, .2, 0]} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={N} itemSize={3} /></bufferGeometry>
      <pointsMaterial map={glowTex} color="#d6efff" size={.28} transparent opacity={.85} depthWrite={false} blending={AdditiveBlending} /></points>
  </group>
}

// ---- walkable wooden bridge ----------------------------------------------------------------------------------------------
export function Bridge() {
  const wood = useMemo(() => { const t = tiled('planks', 1, 1), m = new MeshStandardMaterial({color: '#9a7a58', map: t.map, bumpMap: t.bump, bumpScale: 2, roughness: .9}); surface(m); return m }, [])
  const N = 18, ang = Math.atan2(-BRIDGE.az, BRIDGE.ax)
  return <group position={[BRIDGE.x, 0, BRIDGE.z]} rotation={[0, ang, 0]}>
    {Array.from({length: N}, (_, i) => {
      const u = (i + .5) / N, al = (u - .5) * BRIDGE.len, y = bridgeY(u), y2 = bridgeY(Math.min(1, u + .02)), y1 = bridgeY(Math.max(0, u - .02)), sl = Math.atan2(y2 - y1, .04 * BRIDGE.len)
      return <group key={i}>
        <mesh position={[al, y - .05, 0]} rotation={[0, 0, sl]} castShadow receiveShadow material={wood}><boxGeometry args={[BRIDGE.len / N * .96, .12, BRIDGE.w]} /></mesh>
        {[-1, 1].map(s => <group key={s}>
          {i % 3 === 0 && <mesh position={[al, y + .55, s * (BRIDGE.w / 2 - .05)]} castShadow material={wood}><boxGeometry args={[.12, 1.1, .12]} /></mesh>}
          <mesh position={[al, y + 1.0, s * (BRIDGE.w / 2 - .05)]} rotation={[0, 0, sl]} castShadow material={wood}><boxGeometry args={[BRIDGE.len / N * 1.05, .09, .1]} /></mesh>
        </group>)}
      </group>
    })}
    {[-1, 1].map(s => <mesh key={s} position={[s * BRIDGE.len / 2, bridgeY(s < 0 ? 0 : 1) - .5, 0]} castShadow receiveShadow material={wood}><boxGeometry args={[.5, 1.2, BRIDGE.w + .3]} /></mesh>)}
  </group>
}

// ---- lanterns --------------------------------------------------------------------------------------------------------------
export const LANTERNS: number[][] = (() => {
  const a: number[][] = []
  PATHS.forEach((p, pi) => {
    let acc = pi < 6 ? 2 : 0, side = 1
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, az] = p[i], [bx, bz] = p[i + 1], l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l
      for (let d = acc; d < l; d += 9) { const x = ax + dx * d - dz * 1.5 * side, z = az + dz * d + dx * 1.5 * side; a.push([x, height(x, z), z]); side = -side }
      acc = ((acc - l) % 9 + 9) % 9
    }
  })
  return a.filter(p => Math.hypot(p[0], p[2]) > 7.8)
})()
export function Lanterns() {
  const post = useRef<InstancedMesh>(null!), box = useRef<InstancedMesh>(null!)
  const lm = useMemo(() => new MeshStandardMaterial({color: '#e9c98a', emissive: '#ffb450', emissiveIntensity: .2, roughness: .4}), [])
  useFrame(() => { lm.emissiveIntensity = .2 + env.night * 3.2 })
  useLayoutEffect(() => {
    const o = new Object3D()
    LANTERNS.forEach((p, i) => { o.position.set(p[0], p[1] + 1.1, p[2]); o.updateMatrix(); post.current.setMatrixAt(i, o.matrix); o.position.y = p[1] + 2.35; o.updateMatrix(); box.current.setMatrixAt(i, o.matrix) })
    post.current.instanceMatrix.needsUpdate = box.current.instanceMatrix.needsUpdate = true
  }, [])
  return <>
    <instancedMesh ref={post} args={[undefined, undefined, LANTERNS.length]} castShadow><cylinderGeometry args={[.05, .08, 2.2, 6]} /><meshStandardMaterial color="#26292e" roughness={.5} metalness={.6} /></instancedMesh>
    <instancedMesh ref={box} args={[undefined, lm, LANTERNS.length]}><boxGeometry args={[.32, .42, .32]} /></instancedMesh>
    <Glows pts={LANTERNS.map(p => [p[0], p[1] + 2.35, p[2]])} size={5.5} />
  </>
}

// ---- benches ---------------------------------------------------------------------------------------------------------------
export function Benches() {
  const wood = useMemo(() => { const t = tiled('planks', 1, 1), m = new MeshStandardMaterial({color: '#8d6a47', map: t.map, bumpMap: t.bump, roughness: .85}); surface(m); return m }, [])
  const iron = useMemo(() => new MeshStandardMaterial({color: '#2a2d33', metalness: .7, roughness: .45}), [])
  return <>{BENCHES.map((b, i) => <group key={i} position={[b.x, height(b.x, b.z), b.z]} rotation={[0, b.rot, 0]}>
    <mesh position={[0, .5, 0]} castShadow material={wood}><boxGeometry args={[1.7, .08, .5]} /></mesh>
    <mesh position={[0, .85, -.22]} rotation={[-.12, 0, 0]} castShadow material={wood}><boxGeometry args={[1.7, .4, .06]} /></mesh>
    {[-.75, .75].map(x => <group key={x}><mesh position={[x, .25, 0]} castShadow material={iron}><boxGeometry args={[.07, .5, .5]} /></mesh><mesh position={[x, .7, -.22]} castShadow material={iron}><boxGeometry args={[.07, .5, .06]} /></mesh></group>)}
  </group>)}
    <Interactables items={BENCHES.map(b => ({x: b.x, z: b.z, range: 1.7, info: {name: 'Bench', desc: 'A quiet spot to sit and look around.', label: 'Sit', act: sitAt(b.x, height(b.x, b.z) + .5, b.z, b.rot, 'Pudding sits down next to you.')}}))} />
  </>
}

// ---- the Heart Tree (landmark) -----------------------------------------------------------------------------------------------
export function HeartTree() {
  const g = useMemo(() => {
    const lo = new Color('#1b4a2c'), hi = new Color('#74b556'), parts: BufferGeometry[] = []
    for (let i = 0; i < 17; i++) {
      const a = rand(i * 3) * 6.28, d = 1 + rand(i * 3 + 1) * 4.5, r = 2.4 + rand(i + 7) * 2.2, y = 9 + rand(i + 2) * 5 - d * .35
      const b = lumpy(new IcosahedronGeometry(r, 3), .42, i * 3, .8); addColors(b, (px, py) => lo.clone().lerp(hi, Math.min(1, Math.max(0, (py / r + 1) / 2)) * .9)); b.translate(Math.cos(a) * d, y, Math.sin(a) * d); parts.push(b)
    }
    return mergeGeometries(parts)!
  }, [])
  const trunk = useMemo(() => new LatheGeometry([[2.4, 0], [1.9, .6], [1.4, 1.8], [1.15, 4], [1.0, 7], [.8, 10], [0, 10.5]].map(p => new Vector2(p[0], p[1])), 18), [])
  const cm = useMemo(() => { const m = new MeshStandardMaterial({vertexColors: true, roughness: .85}); windify(m, .03, true); return m }, [])
  const bark = useMemo(() => { const t = tiled('bark', 3, 3), m = new MeshStandardMaterial({color: '#85654a', map: t.map, bumpMap: t.bump, bumpScale: 4, roughness: 1}); surface(m); return m }, [])
  const lmat = useMemo(() => new MeshStandardMaterial({color: '#ffe0a0', emissive: '#ffb050', emissiveIntensity: .3}), [])
  useFrame(() => { lmat.emissiveIntensity = .3 + env.night * 3 })
  const y = height(BIGTREE.x, BIGTREE.z), orbs = useMemo(() => Array.from({length: 9}, (_, i) => { const a = i / 9 * 6.28 + .3, d = 3.2 + rand(i) * 2; return [Math.cos(a) * d, 5.2 + rand(i + 3) * 2.4, Math.sin(a) * d] }), [])
  return <group position={[BIGTREE.x, y, BIGTREE.z]}>
    <mesh geometry={trunk} material={bark} castShadow receiveShadow /><mesh geometry={g} material={cm} castShadow receiveShadow />
    {orbs.map((p, i) => <group key={i}><mesh position={[p[0], p[1] + 1.4, p[2]]}><cylinderGeometry args={[.015, .015, 2.8, 4]} /><meshStandardMaterial color="#5a4630" /></mesh><mesh position={[p[0], p[1], p[2]]} material={lmat}><sphereGeometry args={[.18, 12, 10]} /></mesh></group>)}
    <Glows pts={orbs.map(p => [BIGTREE.x + p[0], y + p[1], BIGTREE.z + p[2]])} size={3.2} />
  </group>
}

// ---- hilltop observatory + telescope ------------------------------------------------------------------------------------------
export function Observatory() {
  const y = height(OBS.x, OBS.z), stone = useMemo(() => { const t = tiled('stone', 4, 1.5), m = new MeshStandardMaterial({color: '#d8cfbc', map: t.map, bumpMap: t.bump, bumpScale: 2, roughness: .9}); surface(m); return m }, [])
  const copper = useMemo(() => new MeshStandardMaterial({color: '#5aa58f', metalness: .75, roughness: .35}), [])
  const tx = OBS.x + 2.4, tz = OBS.z + 5.2, ty = height(tx, tz)
  return <>
    <group position={[OBS.x, y, OBS.z]}>
      <mesh position={[0, .25, 0]} receiveShadow material={stone}><cylinderGeometry args={[4.2, 4.5, .5, 32]} /></mesh>
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow material={stone}><cylinderGeometry args={[3.1, 3.3, 3.5, 32]} /></mesh>
      <mesh position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={stone}><torusGeometry args={[3.15, .18, 8, 36]} /></mesh>
      <mesh position={[0, 3.95, 0]} castShadow material={copper}><sphereGeometry args={[3.2, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[0, 7.3, 0]} material={copper}><sphereGeometry args={[.2, 10, 8]} /></mesh>
      <mesh position={[0, 1.4, 3.15]}><boxGeometry args={[1.3, 2.3, .15]} /><meshStandardMaterial color="#4a2f1b" roughness={.8} /></mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * 2.2, 2.6, 2.2]} rotation={[0, s * -.7, 0]}><boxGeometry args={[.7, 1.1, .08]} /><meshStandardMaterial color="#222" emissive="#ffc46b" emissiveIntensity={.8} /></mesh>)}
    </group>
    <group position={[tx, ty, tz]} rotation={[0, .5, 0]}>
      {[0, 2.1, 4.2].map(a => <mesh key={a} position={[Math.sin(a) * .35, .55, Math.cos(a) * .35]} rotation={[Math.cos(a) * .3, 0, -Math.sin(a) * .3]} castShadow><cylinderGeometry args={[.025, .03, 1.15, 5]} /><meshStandardMaterial color="#6b4a2f" /></mesh>)}
      <mesh position={[0, 1.2, 0]} rotation={[-.9, 0, 0]} castShadow><cylinderGeometry args={[.1, .14, 1.5, 14]} /><meshStandardMaterial color="#c9a14a" metalness={.8} roughness={.3} /></mesh>
    </group>
    <Interactables items={[{x: tx, z: tz, range: 2.2, info: {name: 'Telescope', desc: 'The sky is clearest after dark.', label: 'Look at the stars', act: () => { useStore.getState().set({target: .95, auto: false}); sfx('star'); say('Look... the whole sky is sprinkled with sugar.') }}}]} />
  </>
}

// ---- treasure chests ---------------------------------------------------------------------------------------------------------
function Chest({i}: {i: number}) {
  const open = useStore(s => s.chests.includes(i)), lid = useRef<Group>(null!), c = CHESTS[i], y = height(c.x, c.z)
  const wood = useMemo(() => { const t = tiled('planks', 1, 1), m = new MeshStandardMaterial({color: '#8a5a34', map: t.map, bumpMap: t.bump, roughness: .75}); return m }, [])
  const gold = useMemo(() => new MeshStandardMaterial({color: '#e2b84a', metalness: .9, roughness: .3, emissive: '#6a4a00', emissiveIntensity: .3}), [])
  useFrame((_, dt) => { lid.current.rotation.x += ((open ? -1.9 : 0) - lid.current.rotation.x) * Math.min(1, dt * 6) })
  return <group position={[c.x, y, c.z]} rotation={[0, Math.atan2(-c.x, -c.z), 0]}>
    <mesh position={[0, .3, 0]} castShadow material={wood}><boxGeometry args={[1, .6, .65]} /></mesh>
    <mesh position={[0, .31, .33]} material={gold}><boxGeometry args={[1.04, .1, .03]} /></mesh>
    <group ref={lid} position={[0, .6, -.32]}><mesh position={[0, .12, .32]} castShadow material={wood}><boxGeometry args={[1.02, .24, .66]} /></mesh><mesh position={[0, .12, .65]} material={gold}><boxGeometry args={[.12, .14, .03]} /></mesh></group>
    {open && <mesh position={[0, .5, 0]} material={gold}><sphereGeometry args={[.3, 14, 10]} /></mesh>}
  </group>
}
export function Chests() {
  const got = useStore(s => s.chests)
  const open = (i: number) => () => { const s = useStore.getState(); if (s.chests.includes(i)) return; s.set({chests: [...s.chests, i]}); sfx('star'); say('A treasure chest! Treasures found: ' + (s.chests.length + 1) + ' of 3', 'Discovery') }
  return <>{CHESTS.map((_, i) => <Chest key={i} i={i} />)}
    <Interactables items={CHESTS.map((c, i) => ({x: c.x, z: c.z, range: 2.2, hide: () => got.includes(i), info: {name: 'Treasure chest', desc: 'Something is inside.', label: 'Open', act: open(i)}}))} /></>
}

// ---- secret garden (hedge ring, stone gate, birdbath) -------------------------------------------------------------------------------
export function SecretGarden() {
  const ref = useRef<InstancedMesh>(null!), N = 34, y0 = height(SECRET.x, SECRET.z), gap = Math.atan2(-SECRET.z, -SECRET.x)
  const g = useMemo(() => { const lo = new Color('#12361f'), hi = new Color('#3d7a3f'), b = lumpy(new IcosahedronGeometry(1, 2), .5, 3); return addColors(b, (x, y) => lo.clone().lerp(hi, (y + 1) / 2)) }, [])
  const m = useMemo(() => { const x = new MeshStandardMaterial({vertexColors: true, roughness: .95}); windify(x, .015, true); return x }, [])
  const stone = useMemo(() => { const t = tiled('stone', 2, 1), x = new MeshStandardMaterial({color: '#d2c9b4', map: t.map, bumpMap: t.bump, roughness: .9}); surface(x); return x }, [])
  useLayoutEffect(() => {
    const o = new Object3D()
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.283, d = Math.abs((((a - gap) % 6.2832) + 9.4248) % 6.2832 - Math.PI)
      if (d < .3) { o.scale.setScalar(0) } else o.scale.set(1.3 + rand(i) * .4, 1.3 + rand(i + 4) * .5, 1.3)
      const x = SECRET.x + Math.cos(a) * SECRET.r, z = SECRET.z + Math.sin(a) * SECRET.r
      o.position.set(x, height(x, z) + 1, z); o.rotation.y = rand(i) * 6; o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [])
  const gx = SECRET.x + Math.cos(gap) * SECRET.r, gz = SECRET.z + Math.sin(gap) * SECRET.r
  return <>
    <instancedMesh ref={ref} args={[g, m, N]} castShadow receiveShadow frustumCulled={false} />
    <group position={[gx, height(gx, gz), gz]} rotation={[0, Math.PI / 2 - gap, 0]}>
      <group>
        {[-1.3, 1.3].map(x => <mesh key={x} position={[x, 1.4, 0]} castShadow material={stone}><boxGeometry args={[.55, 2.8, .55]} /></mesh>)}
        <mesh position={[0, 3, 0]} rotation={[0, 0, 0]} castShadow material={stone}><torusGeometry args={[1.3, .27, 8, 20, Math.PI]} /></mesh>
        {Array.from({length: 14}, (_, i) => { const a = i / 13 * Math.PI; return <mesh key={i} position={[Math.cos(a) * 1.3, 3 + Math.sin(a) * 1.3, .15]}><sphereGeometry args={[.13, 8, 6]} /><meshStandardMaterial color={i % 3 ? '#e86a8a' : '#f4a0b6'} roughness={.6} /></mesh> })}
      </group>
    </group>
    <group position={[SECRET.x, y0, SECRET.z]}>
      <mesh position={[0, .45, 0]} castShadow material={stone}><cylinderGeometry args={[.25, .4, .9, 12]} /></mesh>
      <mesh position={[0, 1, 0]} castShadow material={stone}><cylinderGeometry args={[.9, .4, .25, 18]} /></mesh>
    </group>
  </>
}

// ---- hidden cave entrance on the waterfall hill ------------------------------------------------------------------------------------------------
export function CaveEntrance() {
  const x = -52, z = -24, y = height(x, z), rot = Math.atan2(-x, -z), rock = useMemo(() => { const t = tiled('stone', 2, 2), m = new MeshStandardMaterial({color: '#8a867c', map: t.map, bumpMap: t.bump, bumpScale: 4, roughness: .95}); surface(m); return m }, [])
  return <group position={[x, y, z]} rotation={[0, rot, 0]}>
    {[-1, 1].map(s => <mesh key={s} position={[s * 2.1, 1.6, 0]} scale={[1, 1.5, .9]} castShadow receiveShadow material={rock}><dodecahedronGeometry args={[1.5, 0]} /></mesh>)}
    <mesh position={[0, 3.4, 0]} scale={[1.8, .8, .9]} castShadow material={rock}><dodecahedronGeometry args={[1.5, 0]} /></mesh>
    <mesh position={[0, 1.4, -.5]}><boxGeometry args={[2.6, 2.8, .4]} /><meshBasicMaterial color="#04060a" /></mesh>
    <group position={[0, 0, .1]}><Portal info={{name: 'Hidden cave', desc: 'A cool breath of air drifts out.', to: 'cave'}} color="#6ad0ff" style="dissolve" w={.9} h={2.2} /></group>
  </group>
}
