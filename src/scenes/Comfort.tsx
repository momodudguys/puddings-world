import {useLayoutEffect, useMemo, useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {RoundedBox} from '@react-three/drei'
import {AdditiveBlending, CanvasTexture, Color, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Object3D, PointLight, Points, RepeatWrapping} from 'three'
import DayNight from '../world/DayNight'
import {SkyDome} from '../world/Sky'
import Portal from '../world/Portal'
import {Interactables, sitAt, Glows} from '../world/Props'
import {broadleaf, pine, lumpy, addColors} from '../world/Flora'
import {surface, windify, U, WXS} from '../fx'
import {tiled, glowTex} from '../tex'
import {rand} from '../math'
import {useStore, say, env} from '../store'
import {NOTES} from '../content'
import {sfx} from '../audio'

const wood = (c: string, rx = 1, ry = 1) => { const t = tiled('planks', rx, ry), m = new MeshStandardMaterial({color: c, map: t.map, bumpMap: t.bump, bumpScale: 2, roughness: .8}); surface(m); return m }
const rainTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d')!
  for (let i = 0; i < 60; i++) { const x = rand(i) * 128, y = rand(i + 9) * 256, l = 20 + rand(i + 3) * 60; const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(220,235,255,.75)'); g.fillStyle = gr; g.fillRect(x, y, 2, l); g.beginPath(); g.arc(x + 1, y + l, 2.6, 0, 6.28); g.fillStyle = 'rgba(230,240,255,.8)'; g.fill() }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; return t
})()
export const openNote = (i: number) => () => { const s = useStore.getState(); s.set({letter: NOTES[i], notes: [...new Set([...s.notes, i])]}); sfx('page') }

function Walls() {
  const wall = useMemo(() => { const t = tiled('plaster', 3, 1.5), m = new MeshStandardMaterial({color: '#d8bf94', map: t.map, bumpMap: t.bump, roughness: .95}); surface(m); return m }, [])
  const floor = useMemo(() => wood('#9a7650', 6, 4), []), beam = useMemo(() => wood('#4a3220'), []), panel = useMemo(() => wood('#6d4a30', 4, 1), [])
  const glass = useMemo(() => new MeshStandardMaterial({color: '#bcd6ea', transparent: true, opacity: .1, roughness: .05, metalness: .1}), [])
  const rain = useMemo(() => new MeshStandardMaterial({map: rainTex, transparent: true, opacity: 0, depthWrite: false, emissive: '#9fb4d0', emissiveIntensity: .3, emissiveMap: rainTex}), [])
  useFrame((_, dt) => { rainTex.offset.y -= dt * .55; rain.opacity = Math.min(.7, WXS.rain * .6) })
  const seg = (z0: number, z1: number, y0: number, y1: number) => <mesh key={`${z0}${y0}`} position={[-6.65, (y0 + y1) / 2, (z0 + z1) / 2]} castShadow receiveShadow material={wall}><boxGeometry args={[.3, y1 - y0, z1 - z0]} /></mesh>
  return <>
    <mesh position={[0, -.05, .25]} receiveShadow material={floor}><boxGeometry args={[13.4, .1, 9.9]} /></mesh>
    <mesh position={[0, 4.05, .25]} material={wall}><boxGeometry args={[13.4, .1, 9.9]} /></mesh>
    {[-4, -1.3, 1.3, 4].map(x => <mesh key={x} position={[x, 3.85, .25]} castShadow material={beam}><boxGeometry args={[.28, .3, 9.9]} /></mesh>)}
    {/* left wall with two windows */}
    {seg(-4.7, -3.3, 0, 4)}{seg(-.7, .7, 0, 4)}{seg(3.3, 5.2, 0, 4)}
    {[-2, 2].map(z => <group key={z}>{seg(z - 1.3, z + 1.3, 0, 1)}{seg(z - 1.3, z + 1.3, 3.3, 4)}
      <mesh position={[-6.6, 2.15, z]} material={glass}><boxGeometry args={[.05, 2.3, 2.6]} /></mesh>
      <mesh position={[-6.52, 2.15, z]} rotation={[0, Math.PI / 2, 0]} material={rain}><planeGeometry args={[2.6, 2.3]} /></mesh>
      {[0].map(k => <group key={k}><mesh position={[-6.55, 2.15, z]} material={beam}><boxGeometry args={[.1, 2.3, .08]} /></mesh><mesh position={[-6.55, 2.15, z]} material={beam}><boxGeometry args={[.1, .08, 2.6]} /></mesh></group>)}
      <mesh position={[-6.2, 1.05, z]} castShadow material={beam}><boxGeometry args={[.7, .1, 2.8]} /></mesh>
      <RoundedBox args={[.6, .12, 2.4]} radius={.05} position={[-6.2, 1.17, z]}><meshStandardMaterial color="#8a5a3c" roughness={.9} /></RoundedBox></group>)}
    {/* back, right, front */}
    <mesh position={[0, 2, -4.85]} castShadow receiveShadow material={wall}><boxGeometry args={[13.6, 4, .3]} /></mesh>
    <mesh position={[6.65, 2, .25]} castShadow receiveShadow material={wall}><boxGeometry args={[.3, 4, 10.2]} /></mesh>
    <mesh position={[0, 2, 5.15]} castShadow receiveShadow material={wall}><boxGeometry args={[13.6, 4, .3]} /></mesh>
    {[[0, -4.68, 0], [6.48, .25, Math.PI / 2], [0, 4.98, 0]].map(([x, z, r], i) => <mesh key={i} position={[x, .55, z]} rotation={[0, r, 0]} material={panel}><boxGeometry args={[i === 1 ? 10 : 13.2, 1.1, .06]} /></mesh>)}
  </>
}
function Fireplace() {
  const stone = useMemo(() => { const t = tiled('stone', 2, 2), m = new MeshStandardMaterial({color: '#a39a8a', map: t.map, bumpMap: t.bump, bumpScale: 3, roughness: .95}); return m }, [])
  const fl = useRef<Group>(null!), lt = useRef<PointLight>(null!), em = useRef<Points>(null!), pos = useMemo(() => new Float32Array(40 * 3), []), boost = useRef(0)
  useFrame(({clock}, dt) => {
    const t = clock.elapsedTime, b = boost.current = Math.max(0, boost.current - dt * .08)
    fl.current.children.forEach((c, i) => { const f = 1 + Math.sin(t * (7 + i * 2.3) + i) * .18 + Math.sin(t * 13 + i * 5) * .1 + b * .6; c.scale.set(1 + b * .3, f, 1 + b * .3); c.rotation.y = t * (1 + i) })
    lt.current.intensity = 26 + Math.sin(t * 9) * 5 + Math.sin(t * 17) * 3 + b * 20
    const a = em.current.geometry.attributes.position; for (let i = 0; i < 40; i++) { const ph = (t * (.3 + rand(i) * .3) + rand(i + 5)) % 1; a.setXYZ(i, (rand(i + 9) - .5) * .9 + Math.sin(t + i) * .1, .3 + ph * 1.8, -4.1 + (rand(i + 2) - .5) * .4) } a.needsUpdate = true
  })
  const fire = (e: any, c: string) => <meshBasicMaterial color={c} transparent opacity={.85} blending={AdditiveBlending} depthWrite={false} />
  return <group position={[0, 0, 0]}>
    <mesh position={[0, 2.6, -4.4]} castShadow receiveShadow material={stone}><boxGeometry args={[3.6, 2.8, .9]} /></mesh>
    {[-1.4, 1.4].map(x => <mesh key={x} position={[x, 1.2, -4.2]} castShadow material={stone}><boxGeometry args={[.8, 2.4, 1.1]} /></mesh>)}
    <mesh position={[0, 2.5, -4.1]} castShadow material={wood('#4a3220')}><boxGeometry args={[4.2, .22, 1.2]} /></mesh>
    <mesh position={[0, 1.0, -4.4]}><boxGeometry args={[2, 1.6, .5]} /><meshStandardMaterial color="#120c0a" roughness={1} /></mesh>
    <mesh position={[0, .08, -3.7]} receiveShadow material={stone}><boxGeometry args={[3.8, .16, 1.2]} /></mesh>
    {[-.35, .35].map((x, i) => <mesh key={i} position={[x, .3, -4.05]} rotation={[0, 0, Math.PI / 2 + i * .2]} castShadow><cylinderGeometry args={[.11, .11, 1.1, 10]} /><meshStandardMaterial color="#3a2616" roughness={1} emissive="#ff4a10" emissiveIntensity={.3} /></mesh>)}
    <group ref={fl} position={[0, .35, -4.1]}>{[[0, '#ff7a1a', .22, .8], [-.3, '#ffb030', .16, .6], [.32, '#ff5a10', .17, .65]].map(([x, c, r, h], i) => <mesh key={i} position={[x as number, (h as number) / 2, 0]}><coneGeometry args={[r as number, h as number, 8, 1, true]} />{fire(0, c as string)}</mesh>)}</group>
    <points ref={em} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={40} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color="#ffa040" size={.1} transparent opacity={.9} depthWrite={false} blending={AdditiveBlending} /></points>
    <pointLight ref={lt} position={[0, 1, -3.4]} color="#ff8a3a" intensity={26} distance={12} castShadow={false} />
    {[-1.4, -.7, 1.2].map((x, i) => <group key={i} position={[x, 2.61, -4.1]}><mesh position={[0, .15 + i * .03, 0]}><cylinderGeometry args={[.05, .05, .3 + i * .06, 8]} /><meshStandardMaterial color="#f1e6cf" /></mesh><mesh position={[0, .35 + i * .06, 0]}><sphereGeometry args={[.035]} /><meshBasicMaterial color="#ffd080" /></mesh></group>)}
    <mesh position={[.3, 3.2, -3.92]}><boxGeometry args={[.9, .65, .05]} /><meshStandardMaterial color="#3a2a1c" /></mesh><mesh position={[.3, 3.2, -3.89]}><planeGeometry args={[.76, .52]} /><meshStandardMaterial color="#a5774e" roughness={.9} /></mesh>
    <Interactables items={[{x: 0, z: -2.8, range: 1.6, info: {name: 'Fireplace', desc: 'Warm, crackling, and just for you.', label: 'Tend the fire', act: () => { boost.current = 1; sfx('open'); say('The flames lean up to say hello.', 'Fireplace') }}}]} />
  </group>
}
function Furniture() {
  const green = '#2f5a46', amber = '#d99a4a', cream = '#efe3c8'
  const rug = useMemo(() => { const t = tiled('weave', 3, 3), m = new MeshStandardMaterial({color: '#e8d4b4', map: t.map, bumpMap: t.bump, roughness: 1}); return m }, [])
  const shelf = useRef<InstancedMesh>(null!), BN = 90
  useLayoutEffect(() => { const o = new Object3D(), c = new Color(), pal = ['#8a3a3a', '#2f5a6a', '#c9a24a', '#5a3a6a', '#3a6a4a', '#d8d0bc', '#a45a2a']; let k = 0
    for (let r = 0; r < 5; r++) { let x = -2.3; while (x < 2.1 && k < BN) { const w = .08 + rand(k) * .08, h = .38 + rand(k + 3) * .16; o.position.set(6.2, .52 + r * .62 + h / 2, x + w / 2 - 1.5 + 1.5); o.position.z = x + w / 2; o.rotation.set(0, 0, (rand(k + 7) > .93) ? .25 : 0); o.scale.set(.32, h, w); o.updateMatrix(); shelf.current.setMatrixAt(k, o.matrix); shelf.current.setColorAt(k, c.set(pal[Math.floor(rand(k + 1) * 7)])); x += w + .01; k++ } }
    shelf.current.count = k; shelf.current.instanceMatrix.needsUpdate = true; shelf.current.instanceColor!.needsUpdate = true }, [])
  const plant = (x: number, z: number, s: number, i: number) => <group key={i} position={[x, 0, z]}>
    <mesh position={[0, .35, 0]} castShadow><cylinderGeometry args={[.32 * s, .24 * s, .7 * s, 14]} /><meshStandardMaterial color="#9a5a3a" roughness={.85} /></mesh>
    {[0, 1, 2, 3, 4].map(k => <mesh key={k} position={[Math.cos(k * 1.3) * .22 * s, .95 * s + k * .1, Math.sin(k * 1.3) * .22 * s]} rotation={[Math.sin(k) * .4, k, Math.cos(k) * .4]} scale={[1, 1.8, .35]} castShadow><sphereGeometry args={[.28 * s, 10, 8]} /><meshStandardMaterial color={['#3f7a45', '#2f6a3a', '#4f8a4a'][k % 3]} roughness={.7} /></mesh>)}</group>
  return <>
    <mesh position={[0, .015, -.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={rug}><circleGeometry args={[3.2, 48]} /></mesh>
    {/* sofa */}
    <group position={[0, 0, 2]} rotation={[0, Math.PI, 0]}>
      <RoundedBox args={[3.4, .55, 1.15]} radius={.12} position={[0, .45, 0]} castShadow receiveShadow><meshStandardMaterial color={green} roughness={.95} /></RoundedBox>
      <RoundedBox args={[3.4, .85, .32]} radius={.14} position={[0, .95, -.42]} castShadow><meshStandardMaterial color={green} roughness={.95} /></RoundedBox>
      {[-1.6, 1.6].map(x => <RoundedBox key={x} args={[.28, .75, 1.15]} radius={.12} position={[x, .62, 0]} castShadow><meshStandardMaterial color={green} roughness={.95} /></RoundedBox>)}
      {[-1, 0, 1].map(x => <RoundedBox key={x} args={[.95, .22, .9]} radius={.1} position={[x, .8, .05]}><meshStandardMaterial color={x ? green : '#3a6a54'} roughness={1} /></RoundedBox>)}
      {[[-1.1, amber], [1.1, cream]].map(([x, c], i) => <RoundedBox key={i} args={[.5, .5, .16]} radius={.07} position={[x as number, 1.05, -.2]} rotation={[-.2, 0, (x as number) * .1]}><meshStandardMaterial color={c as string} roughness={1} /></RoundedBox>)}
    </group>
    {/* coffee table with letter + tea */}
    <group position={[0, 0, .1]}>
      <RoundedBox args={[1.5, .08, .8]} radius={.03} position={[0, .45, 0]} castShadow><meshStandardMaterial color="#6d4a30" roughness={.7} /></RoundedBox>
      {[[-.65, -.32], [.65, -.32], [-.65, .32], [.65, .32]].map(([x, z], i) => <mesh key={i} position={[x, .22, z]} castShadow><cylinderGeometry args={[.04, .03, .44, 6]} /><meshStandardMaterial color="#4a3220" /></mesh>)}
      <mesh position={[-.3, .5, .05]} rotation={[0, .3, 0]}><boxGeometry args={[.32, .01, .22]} /><meshStandardMaterial color="#f4ecd6" roughness={.9} emissive="#ffe0a0" emissiveIntensity={.12} /></mesh>
      <mesh position={[.4, .52, -.05]}><cylinderGeometry args={[.05, .04, .08, 12]} /><meshStandardMaterial color="#f4efe2" roughness={.3} /></mesh>
    </group>
    {/* armchair + floor cushion */}
    <group position={[-3.7, 0, -1]} rotation={[0, .9, 0]}>
      <RoundedBox args={[1.2, .5, 1.1]} radius={.12} position={[0, .4, 0]} castShadow><meshStandardMaterial color="#9a5a2a" roughness={.95} /></RoundedBox>
      <RoundedBox args={[1.2, .8, .3]} radius={.13} position={[0, .85, -.4]} castShadow><meshStandardMaterial color="#9a5a2a" roughness={.95} /></RoundedBox>
    </group>
    <RoundedBox args={[1.1, .2, 1.1]} radius={.09} position={[.2, .1, -2.8]} receiveShadow><meshStandardMaterial color={amber} roughness={1} /></RoundedBox>
    {/* bookshelf (right wall) */}
    <group position={[0, 0, 0]}>
      <mesh position={[6.45, 1.8, -.4]} castShadow material={wood('#5a3a24')}><boxGeometry args={[.5, 3.5, 4.9]} /></mesh>
      <instancedMesh ref={shelf} args={[undefined, undefined, BN]} frustumCulled={false}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial roughness={.8} /></instancedMesh>
      {[0, 1, 2, 3, 4].map(r => <mesh key={r} position={[6.2, .5 + r * .62, -.4]} material={wood('#3a2616')}><boxGeometry args={[.6, .05, 4.8]} /></mesh>)}
    </group>
    {plant(-5.6, -3.8, 1.3, 0)}{plant(5.4, 3.9, 1, 1)}{plant(-5.7, 4.2, .8, 2)}
    {/* floor lamp */}
    <group position={[4.7, 0, -3.6]}><mesh position={[0, .9, 0]} castShadow><cylinderGeometry args={[.03, .05, 1.8, 8]} /><meshStandardMaterial color="#2a2d33" metalness={.7} roughness={.4} /></mesh>
      <mesh position={[0, 1.85, 0]}><cylinderGeometry args={[.28, .4, .45, 14, 1, true]} /><meshStandardMaterial color="#ffd9a0" emissive="#ffb050" emissiveIntensity={1.6} side={2} /></mesh>
      <pointLight position={[0, 1.8, 0]} color="#ffb060" intensity={9} distance={9} /></group>
    <Glows pts={[[4.7, 1.9, -3.6], [-1.2, 2.9, -4.1]]} size={5} color="#ffb060" max={1} />
    <Interactables items={[
      {x: 0, z: .1, range: 1.5, info: {name: 'A letter on the table', desc: 'Addressed to you.', label: 'Open letter', act: openNote(0)}},
      {x: 1.9, z: -2.4, range: 1.3, info: {name: 'Under the rug', desc: 'Something is peeking out.', label: 'Lift the corner', act: openNote(1)}},
      {x: 5.4, z: -1.6, range: 1.5, info: {name: 'Bookshelf', desc: 'A folded page sticks out between two books.', label: 'Read the page', act: openNote(2)}},
      {x: -5.2, z: 2, range: 1.5, info: {name: 'Windowsill', desc: 'A note, tucked behind the curtain.', label: 'Read the note', act: openNote(3)}},
      {x: 0, z: 2.6, range: 1.4, info: {name: 'Sofa', desc: 'Soft, deep and green.', label: 'Sit', act: sitAt(0, .62, 2, Math.PI, 'The rain taps the glass. You are safe here.')}},
      {x: .2, z: -2.8, range: 1.1, info: {name: 'Floor cushion', desc: 'Right in front of the fire.', label: 'Sit by the fire', act: sitAt(.2, .22, -2.8, Math.PI, 'Warmth on your face. Nothing to do and nowhere to be.')}},
      {x: -5.6, z: -3.5, range: 1.5, info: {name: 'Tall plant', desc: 'It looks thirsty.', label: 'Water it', act: () => { sfx('catch'); say('Fresh water. The leaves perk up a little.', 'Plant') }}},
    ]} />
  </>
}
function Outside() {
  const b = useRef<InstancedMesh>(null!), p = useRef<InstancedMesh>(null!), bt = useRef<InstancedMesh>(null!), bg = useMemo(broadleaf, []), pg = useMemo(pine, [])
  const bm = useMemo(() => { const m = new MeshStandardMaterial({vertexColors: true, roughness: .9}); windify(m, .02, true); return m }, [])
  const trunk = useMemo(() => new MeshStandardMaterial({color: '#6a523a', roughness: 1}), [])
  const grass = useMemo(() => { const t = tiled('ground', 60, 60), m = new MeshStandardMaterial({color: '#3d6a40', map: t.map, bumpMap: t.bump, roughness: 1}); surface(m); return m }, [])
  useLayoutEffect(() => { const o = new Object3D(), z0 = new Matrix4().makeScale(0, 0, 0); for (let i = 0; i < 16; i++) { b.current.setMatrixAt(i, z0); p.current.setMatrixAt(i, z0) } for (let i = 0; i < 16; i++) { const x = -13 - rand(i) * 20, z = -16 + i * 2.1 + rand(i + 4); o.position.set(x, 0, z); o.rotation.y = rand(i) * 6; o.scale.setScalar(.9 + rand(i + 3) * .8); o.updateMatrix(); (i % 3 ? b : p).current.setMatrixAt(i, o.matrix); o.position.y = 2; o.scale.set(.9, .8, .9); o.updateMatrix(); bt.current.setMatrixAt(i, o.matrix) } b.current.instanceMatrix.needsUpdate = p.current.instanceMatrix.needsUpdate = bt.current.instanceMatrix.needsUpdate = true }, [])
  return <><mesh position={[0, -.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={grass}><planeGeometry args={[400, 400]} /></mesh>
    <instancedMesh ref={b} args={[bg, bm, 16]} castShadow frustumCulled={false} /><instancedMesh ref={p} args={[pg, bm, 16]} castShadow frustumCulled={false} /><instancedMesh ref={bt} args={[undefined, trunk, 16]} frustumCulled={false}><cylinderGeometry args={[.2, .36, 4, 6]} /></instancedMesh></>
}
export default function Comfort() {
  useFrame(({clock}) => { U.time.value = clock.elapsedTime })
  return <>
    <DayNight /><SkyDome /><Outside /><Walls /><Fireplace /><Furniture />
    <pointLight position={[0, 3.4, 1]} color="#ffcf90" intensity={8} distance={14} />
    <group position={[0, 0, 4.95]} rotation={[0, Math.PI, 0]}><Portal info={{name: 'Return to the village', desc: 'Step back outside.', to: 'world'}} color="#ffc27a" style="bloom" /></group>
  </>
}
