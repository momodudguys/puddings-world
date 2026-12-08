import {useLayoutEffect, useMemo, useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {AdditiveBlending, Color, Group, InstancedMesh, MathUtils, Object3D, Points, Vector3} from 'three'
import {height, rand, POND, WATER_Y, streamDist} from './terrain'
import {env, useStore} from '../store'
import {me} from '../Player'
import {glowTex} from '../tex'

export const BF: Vector3[] = Array.from({length: 14}, () => new Vector3())
const COLS = ['#f3c56b', '#e86a8a', '#7fc4f0', '#f4efe2', '#c88aee']
const calm = () => { const w = useStore.getState().weather; return w !== 'rainy' && w !== 'stormy' && w !== 'snowy' }

export function Butterflies() {
  const g = useRef<Group>(null!), d = useMemo(() => Array.from({length: 14}, (_, i) => ({cx: (rand(i) - .5) * 70, cz: (rand(i + 5) - .5) * 70, R: 2 + rand(i + 9) * 3, s: .4 + rand(i + 13) * .5, ph: rand(i + 17) * 6.28, c: COLS[i % 5]})), [])
  useFrame(({clock}) => {
    const t = clock.elapsedTime, show = env.night < .5 && calm(); g.current.visible = show; if (!show) return
    g.current.children.forEach((b, i) => {
      const e = d[i], a = t * e.s + e.ph, x = e.cx + Math.sin(a) * e.R, z = e.cz + Math.cos(a * .8) * e.R, y = height(x, z) + 1.1 + Math.sin(t * 1.7 + e.ph) * .35
      b.position.set(x, y, z); b.rotation.y = -a + Math.PI; BF[i].set(x, y, z)
      const f = Math.sin(t * 20 + e.ph) * .9 + .1; b.children[0].rotation.z = f; b.children[1].rotation.z = -f
    })
  })
  return <group ref={g}>{d.map((e, i) => <group key={i}>{[1, -1].map(s => <group key={s} rotation={[0, 0, 0]}><mesh position={[s * .06, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, .75, 1]}><circleGeometry args={[.09, 10]} /><meshBasicMaterial color={e.c} side={2} /></mesh></group>)}
    <mesh rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[.012, .08, 2, 4]} /><meshBasicMaterial color="#222" /></mesh></group>)}</group>
}

export function Birds() {
  const g = useRef<Group>(null!), N = 7
  useFrame(({clock}) => {
    const t = clock.elapsedTime; g.current.visible = env.night < .6 && useStore.getState().weather !== 'stormy'; if (!g.current.visible) return
    g.current.children.forEach((b, i) => {
      const a = t * .06 + i * .12, R = 90 + (i % 3) * 6
      b.position.set(Math.cos(a) * R + me.pos.x * .3 + Math.sin(i) * 3, 52 + Math.sin(t * .4 + i) * 2 + (i % 3) * 2, Math.sin(a) * R * .7 + me.pos.z * .3)
      b.rotation.y = -a - Math.PI / 2; const f = Math.sin(t * 5 + i * .8) * .5
      b.children[0].rotation.z = f; b.children[1].rotation.z = -f
    })
  })
  return <group ref={g}>{Array.from({length: N}, (_, i) => <group key={i} scale={1.6}>{[1, -1].map(s => <mesh key={s} position={[s * .35, 0, 0]}><boxGeometry args={[.7, .04, .22]} /><meshBasicMaterial color="#20232b" fog={false} /></mesh>)}</group>)}</group>
}

export function WorldFireflies() {
  const ref = useRef<Points>(null!), N = 80
  const base = useMemo(() => Array.from({length: N}, (_, i) => { const x = (rand(i + 100) - .5) * 90, z = (rand(i + 200) - .5) * 90; return {x, z, y: height(x, z) + .8 + rand(i + 300) * 2.2, p: rand(i + 400) * 6.28} }), []), pos = useMemo(() => new Float32Array(N * 3), [])
  useFrame(({clock}) => {
    const t = clock.elapsedTime, m = ref.current.material as any
    m.opacity = Math.max(0, env.night * 1.2 - .3) * (calm() ? 1 : .2) * (.75 + Math.sin(t * 3) * .25); ref.current.visible = m.opacity > .02; if (!ref.current.visible) return
    const a = ref.current.geometry.attributes.position
    base.forEach((b, i) => a.setXYZ(i, b.x + Math.sin(t * .5 + b.p) * 1.8, b.y + Math.sin(t * .9 + b.p) * .5, b.z + Math.cos(t * .4 + b.p) * 1.8)); a.needsUpdate = true
  })
  return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={N} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color="#d9ff7a" size={.55} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} /></points>
}

export function Leaves() {
  const ref = useRef<InstancedMesh>(null!), N = 46, o = useMemo(() => new Object3D(), [])
  useLayoutEffect(() => { for (let i = 0; i < N; i++) ref.current.setColorAt(i, new Color(['#d9a441', '#c7632f', '#8fa84a', '#e0b86a'][i % 4])) ; ref.current.instanceColor!.needsUpdate = true }, [])
  useFrame(({clock}) => {
    const t = clock.elapsedTime
    for (let i = 0; i < N; i++) {
      const ph = (t * (.05 + rand(i) * .04) + rand(i + 3)) % 1, x = me.pos.x + (rand(i + 5) - .5) * 44 + Math.sin(t * .6 + i) * 2, z = me.pos.z + (rand(i + 8) - .5) * 44, y = me.pos.y + 14 - ph * 14
      o.position.set(x + ph * 4, y, z); o.rotation.set(t * 1.3 + i, t * .9 + i * 2, t * 1.7); o.scale.setScalar(.2); o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true; ref.current.visible = useStore.getState().weather !== 'snowy'
  })
  return <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false}><planeGeometry args={[1, .7]} /><meshStandardMaterial side={2} roughness={.8} /></instancedMesh>
}

export function Ducks() {
  const g = useRef<Group>(null!)
  useFrame(({clock}) => {
    const t = clock.elapsedTime
    g.current.children.forEach((d, i) => { const a = t * (.08 + i * .02) + i * 2.1, R = 4 + i * 2, x = POND.x + Math.cos(a) * R, z = POND.z + Math.sin(a) * R * .8; d.position.set(x, WATER_Y + .09 + Math.sin(t * 2 + i) * .02, z); d.rotation.y = -a + Math.PI * (i % 2 ? 1 : 0) - .2 })
  })
  return <group ref={g}>{[0, 1, 2].map(i => <group key={i} scale={.8}>
    <mesh position={[0, .18, 0]} scale={[1, .75, 1.35]} castShadow><sphereGeometry args={[.28, 14, 10]} /><meshStandardMaterial color={i === 1 ? '#8a6a45' : '#f1ebdc'} roughness={.8} /></mesh>
    <mesh position={[0, .46, .28]} castShadow><sphereGeometry args={[.15, 12, 10]} /><meshStandardMaterial color={i === 1 ? '#3f7a4f' : '#f1ebdc'} roughness={.7} /></mesh>
    <mesh position={[0, .43, .46]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[.06, .14, 8]} /><meshStandardMaterial color="#f0a030" /></mesh>
    <mesh position={[0, .24, -.38]} rotation={[.6, 0, 0]}><coneGeometry args={[.08, .2, 6]} /><meshStandardMaterial color={i === 1 ? '#8a6a45' : '#f1ebdc'} /></mesh>
    {[-.07, .07].map(x => <mesh key={x} position={[x, .5, .38]}><sphereGeometry args={[.02]} /><meshBasicMaterial color="#111" /></mesh>)}
  </group>)}</group>
}

export function Rabbits() {
  const g = useRef<Group>(null!), st = useRef(Array.from({length: 4}, (_, i) => { const x = [18, -22, 30, -8][i], z = [20, -14, -12, 34][i]; return {x, z, tx: x, tz: z, hop: 0, wait: rand(i) * 3, hx: x, hz: z} }))
  useFrame((_, dt) => {
    dt = Math.min(dt, .05)
    g.current.children.forEach((b, i) => {
      const r = st.current[i], dp = Math.hypot(me.pos.x - r.x, me.pos.z - r.z)
      if (dp < 4.5) { r.tx = r.x + (r.x - me.pos.x) * 2; r.tz = r.z + (r.z - me.pos.z) * 2; r.wait = 0 }
      else if (r.wait <= 0 && Math.hypot(r.tx - r.x, r.tz - r.z) < .3) { r.wait = 1.5 + Math.random() * 4; r.tx = r.hx + (Math.random() - .5) * 8; r.tz = r.hz + (Math.random() - .5) * 8 }
      r.wait -= dt
      const d = Math.hypot(r.tx - r.x, r.tz - r.z); let hop = 0
      if (d > .3 && r.wait <= 0 && (streamDist(r.tx, r.tz) > 2) && Math.hypot(r.tx - POND.x, r.tz - POND.z) > POND.r) { const sp = dp < 4.5 ? 6 : 2.2; r.hop += dt * (dp < 4.5 ? 9 : 6); r.x += (r.tx - r.x) / d * sp * dt; r.z += (r.tz - r.z) / d * sp * dt; hop = Math.abs(Math.sin(r.hop)) * .35; b.rotation.y = MathUtils.lerp(b.rotation.y, Math.atan2(r.tx - r.x, r.tz - r.z), .2) }
      b.position.set(r.x, height(r.x, r.z) + hop, r.z)
    })
  })
  return <group ref={g}>{st.current.map((_, i) => <group key={i} scale={.9}>
    <mesh position={[0, .22, 0]} scale={[.8, .7, 1.15]} castShadow><sphereGeometry args={[.25, 14, 10]} /><meshStandardMaterial color="#b9a58a" roughness={.95} /></mesh>
    <mesh position={[0, .38, .26]} castShadow><sphereGeometry args={[.15, 12, 10]} /><meshStandardMaterial color="#c4b196" roughness={.95} /></mesh>
    {[-.05, .05].map(x => <mesh key={x} position={[x, .6, .22]} rotation={[-.2, 0, x * 2]} scale={[.5, 1, .35]}><capsuleGeometry args={[.07, .22, 4, 8]} /><meshStandardMaterial color="#b9a58a" roughness={.95} /></mesh>)}
    <mesh position={[0, .26, -.3]}><sphereGeometry args={[.08, 8, 6]} /><meshStandardMaterial color="#f4efe2" roughness={1} /></mesh>
    {[-.06, .06].map(x => <mesh key={'e' + x} position={[x, .42, .37]}><sphereGeometry args={[.02]} /><meshBasicMaterial color="#111" /></mesh>)}
  </group>)}</group>
}
