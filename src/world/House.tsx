import {useMemo, useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {AdditiveBlending, Color, ConeGeometry, ExtrudeGeometry, Group, MeshStandardMaterial, Points, Shape} from 'three'
import {height, HOUSES, rand} from './terrain'
import {env} from '../store'
import {surface, patch} from '../fx'
import {tiled, glowTex} from '../tex'
import {addColors} from './Flora'
import Portal from './Portal'

type H = typeof HOUSES[number]
const cache: Record<string, MeshStandardMaterial> = {}
const mat = (kind: 'plaster' | 'planks' | 'stone' | 'roof' | 'ground', color: string, rx = 1, ry = 1, bs = 2, rough = .9) => {
  const k = [kind, color, rx, ry].join('|')
  if (!cache[k]) { const t = tiled(kind, rx, ry), m = new MeshStandardMaterial({color, map: t.map, bumpMap: t.bump, bumpScale: bs, roughness: rough}); surface(m); cache[k] = m }
  return cache[k]
}
let WIN: MeshStandardMaterial, WARM: MeshStandardMaterial
const win = () => WIN || (WIN = new MeshStandardMaterial({color: '#202838', emissive: '#ffc46b', emissiveIntensity: 0, roughness: .12, metalness: .4}))
const warm = () => WARM || (WARM = new MeshStandardMaterial({color: '#3a2a1c', emissive: '#ffb454', emissiveIntensity: 1, roughness: .2}))
const iron = new MeshStandardMaterial({color: '#23262c', metalness: .7, roughness: .45})
const trim = (c = '#f1e9d6') => mat('plaster', c, 1, 1, 1)

function Win({x, y, z, w = .9, h = 1.3, shutters, box, sill = true, always}: {x: number; y: number; z: number; w?: number; h?: number; shutters?: string; box?: string; sill?: boolean; always?: boolean}) {
  const wood = mat('planks', '#5a3d27', 1, 1, 1)
  return <group position={[x, y, z]}>
    <mesh material={always ? warm() : win()}><boxGeometry args={[w, h, .1]} /></mesh>
    <mesh position={[0, 0, .04]} material={wood}><boxGeometry args={[.05, h, .05]} /></mesh>
    <mesh position={[0, 0, .04]} material={wood}><boxGeometry args={[w, .05, .05]} /></mesh>
    {[[0, h / 2 + .04, w + .16, .08], [0, -h / 2 - .04, w + .16, .08], [-w / 2 - .04, 0, .08, h], [w / 2 + .04, 0, .08, h]].map(([a, b, c, d], i) => <mesh key={i} position={[a, b, .03]} material={wood}><boxGeometry args={[c, d, .1]} /></mesh>)}
    {sill && <mesh position={[0, -h / 2 - .12, .1]} material={mat('stone', '#d9d0bd', 1, 1, 1)}><boxGeometry args={[w + .3, .1, .26]} /></mesh>}
    {shutters && [-1, 1].map(s => <mesh key={s} position={[s * (w / 2 + .25), 0, .03]} material={mat('planks', shutters, 1, 1, 1)}><boxGeometry args={[.42, h + .1, .06]} /></mesh>)}
    {box && <group position={[0, -h / 2 - .32, .22]}><mesh material={mat('planks', '#6b4a2f', 1, 1, 1)}><boxGeometry args={[w + .1, .22, .24]} /></mesh>
      {[-.3, -.1, .1, .3].map((f, i) => <mesh key={i} position={[f * w / .9, .2, 0]}><sphereGeometry args={[.11, 8, 6]} /><meshStandardMaterial color={box} roughness={.6} /></mesh>)}</group>}
  </group>
}
function Door({z, w = 1.2, h = 2.1, color = '#5a3a22', round}: {z: number; w?: number; h?: number; color?: string; round?: boolean}) {
  const wood = mat('planks', color, 1, 1, 1)
  return <group position={[0, 0, z]}>
    {round ? <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={wood}><cylinderGeometry args={[.85, .85, .1, 28]} /></mesh>
      : <mesh position={[0, h / 2, 0]} material={wood}><boxGeometry args={[w, h, .1]} /></mesh>}
    {!round && <mesh position={[0, h + .12, 0]} material={mat('stone', '#cfc6b0', 1, 1, 1)}><boxGeometry args={[w + .5, .24, .2]} /></mesh>}
    {!round && [-1, 1].map(s => <mesh key={s} position={[s * (w / 2 + .12), h / 2, 0]} material={mat('stone', '#cfc6b0', 1, 1, 1)}><boxGeometry args={[.22, h, .2]} /></mesh>)}
    <mesh position={[w * .32, 1.0, .09]} material={iron}><sphereGeometry args={[.055, 8, 6]} /></mesh>
  </group>
}
function Roof({w, d, h, color, over = .45, snow = true}: {w: number; d: number; h: number; color: string; over?: number; snow?: boolean}) {
  const ang = Math.atan2(h, w / 2), L = Math.hypot(w / 2, h) + over, m = mat('roof', color, 3, 2, 3)
  const tri = useMemo(() => { const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); return new ExtrudeGeometry(s, {depth: .12, bevelEnabled: false}) }, [w, h])
  return <group>
    {[-1, 1].map(s => <mesh key={s} position={[s * -(w / 4), h / 2 + .06, 0]} rotation={[0, 0, s * ang]} castShadow receiveShadow material={m}><boxGeometry args={[L, .16, d + .7]} /></mesh>)}
    {[-1, 1].map(s => <mesh key={s} geometry={tri} position={[0, 0, s * (d / 2) - (s > 0 ? 0 : .12)]} castShadow material={trim('#e4d7bb')} />)}
    <mesh position={[0, h + .1, 0]} castShadow material={mat('stone', '#7b756a', 1, 1, 1)}><boxGeometry args={[.18, .14, d + .75]} /></mesh>
  </group>
}
function Smoke({p}: {p: [number, number, number]}) {
  const ref = useRef<Points>(null!), N = 10, pos = useMemo(() => new Float32Array(N * 3), [])
  useFrame(({clock}) => { const a = ref.current.geometry.attributes.position, t = clock.elapsedTime; for (let i = 0; i < N; i++) { const ph = (t * .18 + i / N) % 1; a.setXYZ(i, p[0] + Math.sin(ph * 6 + i) * .3 * ph + ph * .6, p[1] + ph * 3.2, p[2]) } a.needsUpdate = true })
  return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={N} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color="#b9b5ad" size={1.3} transparent opacity={.22} depthWrite={false} /></points>
}
const Lamp = ({x, y, z}: {x: number; y: number; z: number}) => <group position={[x, y, z]}><mesh material={iron}><boxGeometry args={[.05, .3, .05]} /></mesh><mesh position={[0, -.22, .1]} material={warm()}><sphereGeometry args={[.1, 10, 8]} /></mesh></group>

// ---- 1 Date House: Parisian townhouse ----------------------------------------------------------------------------------------------
function DateHouse({h}: {h: H}) {
  const stripes = ['#b8423e', '#f1e6cf']
  return <>
    <mesh position={[0, .35, 0]} castShadow receiveShadow material={mat('stone', '#cfc5ae', 3, 1)}><boxGeometry args={[5.5, .7, 4.3]} /></mesh>
    <mesh position={[0, 2.8, 0]} castShadow receiveShadow material={mat('plaster', '#eadcc0', 2, 2)}><boxGeometry args={[5.2, 4.2, 4]} /></mesh>
    {[1.8, 4.9].map(y => <mesh key={y} position={[0, y, 0]} castShadow material={mat('stone', '#d8cdb5', 3, 1)}><boxGeometry args={[5.5, .18, 4.3]} /></mesh>)}
    <group position={[0, 4.95, 0]}><Roof w={5.6} d={4.2} h={1.9} color="#454c5a" /></group>
    {[-1.5, 1.5].map(x => <group key={x} position={[x, 5.7, .7]}><mesh position={[0, .4, 0]} castShadow material={mat('plaster', '#eadcc0')}><boxGeometry args={[.9, .8, .6]} /></mesh><Win x={0} y={.4} z={.31} w={.5} h={.5} sill={false} /><mesh position={[0, .95, 0]} rotation={[0, 0, Math.PI / 4]} castShadow material={mat('roof', '#454c5a', 1, 1)}><boxGeometry args={[.75, .75, .7]} /></mesh></group>)}
    {[-1.7, 1.7].map(x => <Win key={x} x={x} y={1.2} z={2.02} w={.95} h={1.1} shutters="#5d7a8a" box="#d6455d" />)}
    {[-1.7, 0, 1.7].map(x => <group key={x}><Win x={x} y={3.3} z={2.02} w={.85} h={1.5} shutters="#5d7a8a" sill={false} />
      <mesh position={[x, 2.55, 2.28]} material={iron}><boxGeometry args={[1.2, .06, .04]} /></mesh><mesh position={[x, 2.9, 2.28]} material={iron}><boxGeometry args={[1.2, .04, .04]} /></mesh>
      {[-.55, -.28, 0, .28, .55].map(o => <mesh key={o} position={[x + o, 2.72, 2.28]} material={iron}><boxGeometry args={[.03, .38, .03]} /></mesh>)}
      <mesh position={[x, 2.5, 2.18]} material={mat('stone', '#d4cab2')}><boxGeometry args={[1.3, .1, .4]} /></mesh></group>)}
    <Door z={2.03} color="#3f3a52" />
    {Array.from({length: 8}, (_, i) => <mesh key={i} position={[-1.05 + i * .3, 2.55 - i * 0 , 2.55]} rotation={[.5, 0, 0]} castShadow><boxGeometry args={[.3, .03, 1.1]} /><meshStandardMaterial color={stripes[i % 2]} roughness={.85} /></mesh>)}
    <Lamp x={1.05} y={2.3} z={2.2} />
    <mesh position={[1.7, 6.6, -1]} castShadow material={mat('stone', '#8a8478')}><boxGeometry args={[.5, 1.3, .5]} /></mesh>
    <group position={[0, 0, 2.05]}><Portal info={{name: h.name, desc: h.desc, to: h.to}} color={h.glow} style={h.style} /></group>
  </>
}
// ---- 2 Comfort House: timber cottage --------------------------------------------------------------------------------------------------
function ComfortHouse({h}: {h: H}) {
  const beam = mat('planks', '#4a3220', 1, 1, 1)
  return <>
    <mesh position={[0, .45, 0]} castShadow receiveShadow material={mat('stone', '#a49c8c', 3, 1)}><boxGeometry args={[5.5, .9, 4.4]} /></mesh>
    <mesh position={[0, 2.35, 0]} castShadow receiveShadow material={mat('plaster', '#e5cf98', 2, 1)}><boxGeometry args={[5.2, 2.9, 4.1]} /></mesh>
    {[-2.55, -.9, .9, 2.55].map(x => <mesh key={x} position={[x, 2.35, 2.07]} material={beam}><boxGeometry args={[.16, 2.9, .06]} /></mesh>)}
    {[.95, 2.35, 3.8].map(y => <mesh key={y} position={[0, y, 2.07]} material={beam}><boxGeometry args={[5.3, .14, .06]} /></mesh>)}
    <group position={[0, 3.8, 0]}><Roof w={5.8} d={4.2} h={2.7} color="#6a5240" over={.6} /></group>
    <mesh position={[1.7, 5.6, -.6]} castShadow receiveShadow material={mat('stone', '#8f8678', 1, 2)}><boxGeometry args={[.8, 2.2, .8]} /></mesh>
    <Smoke p={[1.7, 6.8, -.6]} />
    {[-1.8, 1.8].map(x => <Win key={x} x={x} y={1.9} z={2.1} w={1} h={.95} always box="#f3c56b" />)}
    <mesh position={[0, 3.1, 2.1]} rotation={[Math.PI / 2, 0, 0]} material={warm()}><cylinderGeometry args={[.35, .35, .1, 20]} /></mesh>
    <mesh position={[0, 3.1, 2.12]} rotation={[Math.PI / 2, 0, 0]} material={beam}><torusGeometry args={[.36, .05, 6, 20]} /></mesh>
    <Door z={2.08} color="#6a4326" />
    <Lamp x={1.0} y={2.3} z={2.25} />
    <group position={[-2.4, 0, 2.6]}><mesh position={[0, .35, 0]} castShadow material={mat('planks', '#7a5a38')}><cylinderGeometry args={[.32, .28, .7, 12]} /></mesh></group>
    <group position={[0, 0, 2.1]}><Portal info={{name: h.name, desc: h.desc, to: h.to}} color={h.glow} style={h.style} /></group>
  </>
}
// ---- 3 Playhouse: circus tower + annex --------------------------------------------------------------------------------------------------
function PlayHouse({h}: {h: H}) {
  const roof = useMemo(() => { const g = new ConeGeometry(2.5, 2.6, 24, 1, false), c1 = new Color('#e24a5a'), c2 = new Color('#f6efe0'); return addColors(g.toNonIndexed(), (x, _y, z) => (Math.floor((Math.atan2(z, x) + 3.1416) / 6.2832 * 12) % 2 ? c1 : c2)) }, [])
  const rm = useMemo(() => { const m = new MeshStandardMaterial({vertexColors: true, roughness: .75}); surface(m); return m }, [])
  const flagM = useMemo(() => ['#e24a5a', '#f3c56b', '#4aa8d8', '#7fe3c0'].map(c => { const m = new MeshStandardMaterial({color: c, side: 2, roughness: .8}); patch(m, {wind: .12, tip: false}); return m }), [])
  return <>
    <mesh position={[-1.3, 2.2, -.2]} castShadow receiveShadow material={mat('plaster', '#6fbf9c', 2, 2)}><cylinderGeometry args={[1.85, 1.95, 4.2, 28]} /></mesh>
    <mesh position={[-1.3, 5.5, -.2]} castShadow geometry={roof} material={rm} />
    <mesh position={[-1.3, 6.95, -.2]}><sphereGeometry args={[.14, 10, 8]} /><meshStandardMaterial color="#f3c56b" emissive="#f3c56b" emissiveIntensity={.5} /></mesh>
    <mesh position={[1.45, 1.4, .4]} castShadow receiveShadow material={mat('plaster', '#f0d7a0', 2, 1)}><boxGeometry args={[2.8, 2.8, 3.4]} /></mesh>
    <mesh position={[1.45, 3, .4]} castShadow material={mat('planks', '#2e8b6a', 2, 1)}><boxGeometry args={[3.2, .3, 3.8]} /></mesh>
    <Win x={-1.3} y={3.2} z={1.65} w={.9} h={.9} always shutters="#e24a5a" />
    <Win x={2.1} y={1.6} z={2.12} w={.9} h={1} shutters="#4aa8d8" box="#e86a8a" />
    <group position={[.4, 0, 1.95]}><Door z={.1} w={1.1} h={2.1} color="#e24a5a" /></group>
    {Array.from({length: 11}, (_, i) => { const t = i / 10; return <group key={i} position={[-3 + t * 6.2, 3.7 - Math.sin(t * Math.PI) * -.0 - Math.sin(t * Math.PI) * .6 + .6, 2.4]}><mesh rotation={[Math.PI, 0, 0]} material={flagM[i % 4]}><coneGeometry args={[.2, .42, 3]} /></mesh></group> })}
    <group position={[.4, 0, 2.0]}><Portal info={{name: h.name, desc: h.desc, to: h.to}} color={h.glow} style={h.style} /></group>
  </>
}
// ---- 4 Little Things House: pink cottage with heart window ------------------------------------------------------------------------------
function LittleHouse({h}: {h: H}) {
  const heart = useMemo(() => { const s = new Shape(); s.moveTo(0, -.5); s.bezierCurveTo(-.9, .05, -.5, .8, 0, .35); s.bezierCurveTo(.5, .8, .9, .05, 0, -.5); return new ExtrudeGeometry(s, {depth: .08, bevelEnabled: false}) }, [])
  return <>
    <mesh position={[0, .3, 0]} castShadow receiveShadow material={mat('stone', '#bdb3a0', 3, 1)}><boxGeometry args={[4.9, .6, 3.9]} /></mesh>
    <mesh position={[0, 1.9, 0]} castShadow receiveShadow material={mat('plaster', '#e8bfcc', 2, 1)}><boxGeometry args={[4.6, 2.6, 3.6]} /></mesh>
    <group position={[0, 3.2, 0]}><Roof w={5.2} d={3.8} h={2.2} color="#8a5570" /></group>
    <mesh geometry={heart} position={[0, 4.0, 1.85]} scale={.75}><meshStandardMaterial color="#ff9ac0" emissive="#ff6aa0" emissiveIntensity={.5} roughness={.3} /></mesh>
    <mesh position={[-1.6, 1.9, 1.84]} material={win()}><boxGeometry args={[.9, 1, .08]} /></mesh>
    <Win x={-1.6} y={1.8} z={1.84} w={.9} h={1} shutters="#a77a8e" box="#ff9ac8" />
    <Win x={1.6} y={1.8} z={1.84} w={.9} h={1} shutters="#a77a8e" box="#f4efe2" />
    <Door z={1.82} color="#7a4a60" />
    <mesh position={[2.7, 1.2, 2.7]} castShadow material={mat('planks', '#e9d6c4')}><boxGeometry args={[.1, 1.3, .1]} /></mesh>
    <mesh position={[2.7, 1.45, 2.7]} castShadow material={mat('plaster', '#c25a6e')}><boxGeometry args={[.5, .3, .32]} /></mesh>
    {[-1, 1].flatMap(s => Array.from({length: 5}, (_, i) => <mesh key={s + '_' + i} position={[s * (1.4 + i * .5), .35, 3.3]} castShadow material={mat('planks', '#f2e8da', 1, 1, 1)}><boxGeometry args={[.1, .7, .06]} /></mesh>))}
    {[-1, 1].flatMap(s => Array.from({length: 4}, (_, i) => <mesh key={'f' + s + i} position={[s * (1.1 + i * .6), .72, 3.3]}><sphereGeometry args={[.12, 8, 6]} /><meshStandardMaterial color={['#ff9ac8', '#f3c56b', '#f4efe2', '#b98aee'][i]} roughness={.6} /></mesh>))}
    <group position={[0, 0, 1.85]}><Portal info={{name: h.name, desc: h.desc, to: h.to}} color={h.glow} style={h.style} /></group>
  </>
}
// ---- 5 Pudding's Home: grass-roofed dome ----------------------------------------------------------------------------------------------
function HomeHouse({h}: {h: H}) {
  const gm = useMemo(() => { const t = tiled('ground', 4, 4), m = new MeshStandardMaterial({color: '#5ea04e', map: t.map, bumpMap: t.bump, bumpScale: 4, roughness: 1}); surface(m); return m }, [])
  return <>
    <mesh position={[0, .3, 0]} castShadow receiveShadow material={mat('stone', '#b5ab98', 4, 1)}><cylinderGeometry args={[3.1, 3.2, .6, 32]} /></mesh>
    <mesh position={[0, .6, 0]} scale={[1, .9, 1]} castShadow receiveShadow material={mat('plaster', '#e0b27a', 3, 2)}><sphereGeometry args={[2.8, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh position={[0, .6, 0]} scale={[1, .9, 1]} castShadow material={gm}><sphereGeometry args={[2.86, 40, 20, 0, Math.PI * 2, 0, 1.0]} /></mesh>
    <mesh position={[1.1, 3.0, -.8]} castShadow material={mat('stone', '#8f8678')}><cylinderGeometry args={[.25, .3, 1, 10]} /></mesh>
    <Smoke p={[1.1, 3.6, -.8]} />
    {[-1.5, 1.5].map(x => <mesh key={x} position={[x, 1.6, 2.2 - Math.abs(x) * .25]} rotation={[0, x * .22, 0]} material={win()}><cylinderGeometry args={[.45, .45, .12, 20]} /></mesh>)}
    {[-1.5, 1.5].map(x => <mesh key={'r' + x} position={[x, 1.6, 2.22 - Math.abs(x) * .25]} rotation={[Math.PI / 2, x * .22, 0]} material={mat('planks', '#6b4a2f', 1, 1, 1)}><torusGeometry args={[.47, .06, 6, 20]} /></mesh>)}
    <group position={[0, 0, 2.62]}><Door z={0} round color="#8a4a1a" /></group>
    {Array.from({length: 9}, (_, i) => { const a = i / 8 * Math.PI - Math.PI * .1, x = Math.cos(a + Math.PI) * 3.4, z = Math.sin(a) * 2.2 + 1; return <mesh key={i} position={[x * .9, .85, z + 1.2]}><sphereGeometry args={[.13, 8, 6]} /><meshStandardMaterial color={['#ffd36b', '#ff9a5a', '#f4efe2'][i % 3]} roughness={.6} /></mesh> })}
    <group position={[0, 0, 2.7]}><Portal info={{name: h.name, desc: h.desc, to: h.to}} color={h.glow} style={h.style} w={.8} h={1.7} /></group>
  </>
}
// ---- 6 Dream Portal: mossy stone gate with floating crystals ------------------------------------------------------------------------------
function DreamGate({h}: {h: H}) {
  const g = useRef<Group>(null!), stone = mat('stone', '#9aa0a8', 2, 3)
  const cr = useMemo(() => new MeshStandardMaterial({color: '#9ab0ff', emissive: '#6a85ff', emissiveIntensity: 1.2, roughness: .15, metalness: .2, transparent: true, opacity: .92}), [])
  useFrame(({clock}) => { const t = clock.elapsedTime; g.current.children.forEach((c, i) => { c.position.y = 3.4 + Math.sin(t * .9 + i * 1.7) * .35; c.rotation.y = t * .6 + i }); cr.emissiveIntensity = 1 + env.night * 1.6 })
  return <>
    {[-1, 1].map(s => <group key={s}><mesh position={[s * 1.8, 2.2, 0]} castShadow receiveShadow material={stone}><boxGeometry args={[.9, 4.4, .9]} /></mesh>
      <mesh position={[s * 1.8, 4.5, 0]} castShadow material={stone}><boxGeometry args={[1.15, .3, 1.15]} /></mesh>
      <mesh position={[s * 1.8, .9, .45]}><sphereGeometry args={[.4, 10, 8]} /><meshStandardMaterial color="#4f8a46" roughness={1} /></mesh></group>)}
    <mesh position={[0, 4.4, 0]} castShadow material={stone}><boxGeometry args={[4.9, .6, .9]} /></mesh>
    {[0, 1, 2].map(i => <mesh key={i} position={[0, .08 + i * .1, 1.2 + (2 - i) * .55]} receiveShadow material={stone}><boxGeometry args={[3.2 - i * .3, .16, .6]} /></mesh>)}
    <group ref={g}>{[[-2.8, 0], [2.8, 1.5], [-3.6, 3], [3.7, 4.5]].map(([x, p], i) => <mesh key={i} position={[x, 3.4, 1 + i * .3]} material={cr} scale={[.5, .85, .5]}><octahedronGeometry args={[.6]} /></mesh>)}</group>
    <mesh position={[0, .03, 1.6]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[2.5, 2.65, 48]} /><meshBasicMaterial color="#9ab0ff" transparent opacity={.35} /></mesh>
    <group position={[0, .3, .1]}><Portal info={{name: h.name, desc: h.desc, to: h.to}} color={h.glow} style={h.style} w={1.35} h={3.4} /></group>
  </>
}
const KINDS = {date: DateHouse, comfort: ComfortHouse, play: PlayHouse, little: LittleHouse, home: HomeHouse, dream: DreamGate}
export default function House({h}: {h: H}) {
  const K = KINDS[h.kind], glow = useMemo(() => win(), [])
  useFrame(() => { glow.emissiveIntensity = env.night * 2.4 + .05 })
  return <group position={[h.x, height(h.x, h.z), h.z]} rotation={[0, h.rot, 0]}><K h={h} /></group>
}
