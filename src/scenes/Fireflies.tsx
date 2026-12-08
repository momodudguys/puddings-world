import {useEffect, useLayoutEffect, useMemo, useRef} from 'react'
import {useFrame, useThree} from '@react-three/fiber'
import {Stars, Environment, Lightformer} from '@react-three/drei'
import {AdditiveBlending, Color, DirectionalLight, Float32BufferAttribute, Group, InstancedMesh, MathUtils, MeshStandardMaterial, Object3D, PlaneGeometry, Points} from 'three'
import Portal from '../world/Portal'
import {Glows} from '../world/Props'
import {broadleaf} from '../world/Flora'
import {SkyDome} from '../world/Sky'
import {makeWater, sky, windify, U} from '../fx'
import {tiled, glowTex} from '../tex'
import {gardenH} from '../world/terrain'
import {fbm, rand, ss} from '../math'
import {me} from '../Player'
import {useStore, say, Q} from '../store'
import {sfx} from '../audio'

const N = 20, TIME = 60
const gh = gardenH
function Garden() {
  const geo = useMemo(() => {
    const g = new PlaneGeometry(90, 90, 90, 90); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new Color()
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = gh(x, z); p.setY(i, h); c.set('#12301f').lerp(new Color('#2b5a38'), fbm(x * .1, z * .1)); col.set([c.r, c.g, c.b], i * 3) }
    g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g
  }, [])
  const mat = useMemo(() => { const t = tiled('ground', 30), m = new MeshStandardMaterial({vertexColors: true, map: t.map, bumpMap: t.bump, bumpScale: 2, roughness: 1}); return m }, [])
  const water = useMemo(() => makeWater({deep: '#06142a', alpha: .9}), [])
  const trees = useRef<InstancedMesh>(null!), trunks = useRef<InstancedMesh>(null!), fl = useRef<InstancedMesh>(null!), g = useMemo(broadleaf, [])
  const tm = useMemo(() => { const m = new MeshStandardMaterial({vertexColors: true, color: '#9fb8c8', roughness: .9}); windify(m, .02, true); return m }, [])
  const bark = useMemo(() => new MeshStandardMaterial({color: '#4a3d34', roughness: 1}), [])
  const fm = useMemo(() => new MeshStandardMaterial({color: '#bfe6ff', emissive: '#7fc8ff', emissiveIntensity: 2.2}), [])
  const TN = 34, FN = 90
  const tp = useMemo(() => Array.from({length: TN}, (_, i) => { const a = i / TN * 6.283 + rand(i) * .2, r = 27 + rand(i + 5) * 12; return [Math.sin(a) * r, Math.cos(a) * r - 2, .8 + rand(i + 9) * .8] }), [])
  const fp = useMemo(() => Array.from({length: FN}, (_, i) => { const a = rand(i + 70) * 6.283, r = 4 + rand(i + 80) * 20, x = Math.sin(a) * r, z = Math.cos(a) * r - 2; return [x, gh(x, z), z] }).filter(p => Math.hypot(p[0] + 10, p[2] + 8) > 7.5), [])
  useLayoutEffect(() => {
    const o = new Object3D()
    tp.forEach(([x, z, s], i) => { const y = gh(x, z); o.position.set(x, y, z); o.rotation.y = rand(i) * 6; o.scale.setScalar(s); o.updateMatrix(); trees.current.setMatrixAt(i, o.matrix); o.position.y = y + 2.5 * s; o.scale.set(s, s, s); o.updateMatrix(); trunks.current.setMatrixAt(i, o.matrix) })
    fp.forEach((p, i) => { o.position.set(p[0], p[1] + .22, p[2]); o.rotation.set(0, 0, 0); o.scale.setScalar(.7 + rand(i) * .6); o.updateMatrix(); fl.current.setMatrixAt(i, o.matrix) })
    trees.current.instanceMatrix.needsUpdate = trunks.current.instanceMatrix.needsUpdate = fl.current.instanceMatrix.needsUpdate = true
  }, [])
  return <>
    <mesh geometry={geo} material={mat} receiveShadow />
    <mesh position={[-10, -.55, -8]} rotation={[-Math.PI / 2, 0, 0]} material={water}><circleGeometry args={[7.5, 40]} /></mesh>
    <instancedMesh ref={trees} args={[g, tm, TN]} castShadow frustumCulled={false} /><instancedMesh ref={trunks} args={[undefined, bark, TN]} castShadow frustumCulled={false}><cylinderGeometry args={[.2, .36, 5, 8]} /></instancedMesh>
    <instancedMesh ref={fl} args={[undefined, fm, fp.length]} frustumCulled={false}><sphereGeometry args={[.2, 10, 8]} /></instancedMesh>
    <Glows pts={fp.map(p => [p[0], p[1] + .3, p[2]])} size={2.6} color="#8fd0ff" max={.9} />
  </>
}

export default function Fireflies() {
  const {scene} = useThree(), moon = useRef<DirectionalLight>(null!), pts = useRef<Points>(null!), net = useRef<Group>(null!), q = Q[useStore(s => s.quality)]
  const st = useRef({left: TIME, caught: new Set<number>(), done: false, last: -1, swing: 9, burst: [] as {x: number; y: number; z: number; t: number}[]})
  const fl = useMemo(() => Array.from({length: N}, (_, i) => ({x: (rand(i) - .5) * 40, z: (rand(i + 50) - .5) * 40 - 4, y: 1 + rand(i + 9) * 2.2, f: .3 + rand(i + 20) * .5, ph: rand(i + 30) * 6.28, a: 2 + rand(i + 40) * 3})), [])
  const pos = useMemo(() => new Float32Array(N * 3), []), ring = useRef<Points>(null!), rp = useMemo(() => new Float32Array(30 * 3), [])
  const swing = () => {
    const s = st.current; if (s.done || s.swing < .45) return; s.swing = 0; sfx('sit')
    const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw); let got = 0
    fl.forEach((f, i) => { if (s.caught.has(i)) return; const p = cur(i, performance.now() / 1000), dx = p[0] - me.pos.x, dz = p[2] - me.pos.z, d = Math.hypot(dx, dz)
      if (d < 3.1 && (dx * fx + dz * fz) / (d || 1) > -.2 && Math.abs(p[1] - me.pos.y - 1.2) < 2.2) { s.caught.add(i); got++; s.burst.push({x: p[0], y: p[1], z: p[2], t: 0}) } })
    if (got) sfx('catch')
  }
  const cur = (i: number, t: number) => { const f = fl[i]; return [f.x + Math.sin(t * f.f + f.ph) * f.a, f.y + Math.sin(t * f.f * 1.7 + f.ph) * .5, f.z + Math.cos(t * f.f * .8 + f.ph) * f.a] }
  useEffect(() => { useStore.setState({ff: {caught: 0, left: TIME, done: false}}) }, [])
  useFrame(({clock}, dt) => {
    const s = st.current, t = clock.elapsedTime; U.time.value = t
    sky.hor.value.set('#1d2c58'); sky.top.value.set('#060b22'); sky.sunDir.value.set(.3, -.6, .3).normalize(); sky.sunCol.value.set('#000000'); sky.cloudCol.value.set('#2a3560'); sky.cover.value = .25; sky.night.value = 1; sky.dark.value = .4; scene.environmentIntensity = .12
    moon.current.position.set(me.pos.x - 20, 40, me.pos.z + 12); moon.current.target.position.copy(me.pos); moon.current.target.updateMatrixWorld()
    const a = pts.current.geometry.attributes.position; let near = false
    fl.forEach((f, i) => { if (s.caught.has(i)) { a.setXYZ(i, 0, -50, 0); return } const p = cur(i, t); a.setXYZ(i, p[0], p[1], p[2]); if (!s.done && Math.hypot(p[0] - me.pos.x, p[2] - me.pos.z) < 3.4) near = true })
    a.needsUpdate = true; (pts.current.material as any).opacity = .75 + Math.sin(t * 4) * .2
    s.swing += dt; net.current.visible = s.swing < .4
    if (net.current.visible) { const k = s.swing / .4; net.current.position.set(me.pos.x + Math.sin(me.yaw) * .9, me.pos.y + 1.2, me.pos.z + Math.cos(me.yaw) * .9); net.current.rotation.set(0, me.yaw, (k - .5) * 2.4) }
    const ra = ring.current.geometry.attributes.position; s.burst.forEach(b => b.t += dt)
    for (let i = 0; i < 30; i++) { const b = s.burst[Math.floor(i / 10)]; if (b && b.t < .8) { const an = (i % 10) / 10 * 6.28, r = b.t * 2.2; ra.setXYZ(i, b.x + Math.cos(an) * r, b.y + b.t * 1.2, b.z + Math.sin(an) * r) } else ra.setXYZ(i, 0, -50, 0) } ra.needsUpdate = true
    if (s.burst.length > 3) s.burst.shift()
    const store = useStore.getState()
    if (!s.done) {
      s.left -= dt; const cc = s.caught.size, sec = Math.max(0, Math.ceil(s.left))
      if (cc === N || s.left <= 0) { s.done = true; const best = Math.max(store.bestFF, cc); useStore.setState({bestFF: best}); sfx('star'); say(cc === N ? 'All 20 caught! The garden is glowing.' : 'Time! You caught ' + cc + ' of 20. Best: ' + best) }
      if (sec !== s.last || cc !== store.ff.caught || s.done) { s.last = sec; useStore.setState({ff: {caught: cc, left: sec, done: s.done}}) }
      if (near && (!store.near || store.near.name === 'Firefly' || store.near.name === 'Pudding') && store.fade === 'none') { if (!store.near || store.near.name === 'Pudding') store.set({near: {name: 'Firefly', desc: 'So close! Swing your net.', label: 'Swing net', act: swing}}) }
      else if (!near && store.near?.name === 'Firefly') store.set({near: null})
    } else if (store.near?.name === 'Firefly') store.set({near: null})
  })
  return <>
    <color attach="background" args={['#0d1530']} /><fog attach="fog" args={['#0d1530', 18, 110]} />
    <directionalLight ref={moon} color="#9fb4ff" intensity={.9} castShadow={q.shadow} shadow-mapSize={[q.map, q.map]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={120} shadow-bias={-.0004} />
    <hemisphereLight color="#5a6cb0" groundColor="#10201a" intensity={.55} />
    <Environment resolution={32} frames={1}><Lightformer form="rect" intensity={1} color="#8fa6ff" position={[0, 8, 0]} scale={[20, 20, 1]} rotation-x={Math.PI / 2} /></Environment>
    <Stars radius={200} count={3000} factor={5} fade /><SkyDome /><Garden />
    <points ref={pts} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={N} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color="#d9ff7a" size={1.1} transparent opacity={.9} depthWrite={false} blending={AdditiveBlending} /></points>
    <points ref={ring} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={rp} count={30} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color="#fff3b0" size={.5} transparent opacity={.9} depthWrite={false} blending={AdditiveBlending} /></points>
    <group ref={net} visible={false}><mesh position={[0, 0, .5]}><torusGeometry args={[.4, .02, 6, 20]} /><meshStandardMaterial color="#d8c8a0" /></mesh><mesh position={[0, 0, .1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.015, .015, .8, 6]} /><meshStandardMaterial color="#6b4a2f" /></mesh>
      <mesh position={[0, 0, .5]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[.4, 16]} /><meshBasicMaterial color="#dfe8ff" transparent opacity={.18} side={2} depthWrite={false} /></mesh></group>
    <group position={[0, 0, 22]}><Portal info={{name: 'Return to the village', desc: 'Step back through to the main world.', to: 'world'}} color="#f3c56b" style="warp" /></group>
  </>
}
