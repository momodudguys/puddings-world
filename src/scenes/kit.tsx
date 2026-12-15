import {useMemo, useRef, ReactNode} from 'react'
import {useFrame, useThree} from '@react-three/fiber'
import {Stars, Environment, Lightformer} from '@react-three/drei'
import {CanvasTexture, DirectionalLight, MeshStandardMaterial, SRGBColorSpace, Vector3} from 'three'
import {SkyDome} from '../world/Sky'
import Portal from '../world/Portal'
import {makeWater, sky, surface, U} from '../fx'
import {tiled} from '../tex'
import {rand} from '../math'
import {me} from '../Player'
import {Q, useStore, Style} from '../store'

export type V3 = [number, number, number]
// ---- cached materials ---------------------------------------------------------------------------------------------------------------------
type MO = {e?: string; ei?: number; ro?: number; me?: number; tex?: 'plaster' | 'planks' | 'stone' | 'cobble' | 'ground' | 'roof' | 'weave'; rep?: [number, number]; op?: number; side?: boolean}
const MC: Record<string, MeshStandardMaterial> = {}
export const M = (c: string, o: MO = {}) => {
  const k = c + JSON.stringify(o); if (MC[k]) return MC[k]
  const t = o.tex ? tiled(o.tex, ...(o.rep || [1, 1])) : null
  const m = new MeshStandardMaterial({color: c, roughness: o.ro ?? .85, metalness: o.me ?? 0, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, map: t?.map, bumpMap: t?.bump, bumpScale: 2, transparent: o.op !== undefined, opacity: o.op ?? 1, side: o.side ? 2 : 0})
  if (t) surface(m); return MC[k] = m
}
type PP = MO & {p?: V3; r?: V3; c?: string; cast?: boolean; scale?: V3 | number}
const mesh = (a: PP, geo: ReactNode) => <mesh position={a.p} rotation={a.r} scale={a.scale as any} castShadow={a.cast !== false} receiveShadow material={M(a.c || '#cccccc', {e: a.e, ei: a.ei, ro: a.ro, me: a.me, tex: a.tex, rep: a.rep, op: a.op, side: a.side})}>{geo}</mesh>
export const B = (a: PP & {s?: V3}) => mesh(a, <boxGeometry args={a.s || [1, 1, 1]} />)
export const Cy = (a: PP & {s?: [number, number, number, number?]}) => mesh(a, <cylinderGeometry args={(a.s || [.5, .5, 1, 16]) as any} />)
export const Sp = (a: PP & {s?: [number, number?]}) => mesh(a, <sphereGeometry args={[a.s?.[0] ?? .5, 20, 14]} />)
export const Cone = (a: PP & {s?: [number, number, number?]}) => mesh(a, <coneGeometry args={(a.s || [.5, 1, 12]) as any} />)
export const Flat = ({size = [200, 200], y = 0, c = '#4a7a48', tex = 'ground', rep = 40, p}: {size?: [number, number]; y?: number; c?: string; tex?: MO['tex']; rep?: number; p?: [number, number]}) =>
  <mesh position={[p?.[0] || 0, y, p?.[1] || 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M(c, {tex, rep: [rep, rep * size[1] / size[0]], ro: 1})}><planeGeometry args={size} /></mesh>
export const Sea = ({size = [400, 400], y = -.3, deep = '#0f3a55', p, alpha = .9, ripple}: {size?: [number, number]; y?: number; deep?: string; p?: [number, number]; alpha?: number; ripple?: boolean}) => {
  const m = useMemo(() => makeWater({deep, alpha}), [deep]); return <mesh position={[p?.[0] || 0, y, p?.[1] || 0]} rotation={[-Math.PI / 2, 0, 0]} material={m}><planeGeometry args={size} /></mesh>
}
export const Tree = ({p, s = 1, c = '#3f7a45', t = '#6a4a30'}: {p: V3; s?: number; c?: string; t?: string}) => <group position={p} scale={s}>
  <Cy p={[0, 1.3, 0]} s={[.14, .24, 2.6, 8]} c={t} /><Sp p={[0, 3.1, 0]} s={[1.5]} c={c} scale={[1, .9, 1]} /><Sp p={[.8, 2.5, .3]} s={[1]} c={c} /><Sp p={[-.7, 2.6, -.3]} s={[1.1]} c={c} /></group>
export const Pine = ({p, s = 1, c = '#1f4d38'}: {p: V3; s?: number; c?: string}) => <group position={p} scale={s}><Cy p={[0, .6, 0]} s={[.12, .2, 1.2, 6]} c="#5a4030" />
  {[[1.4, 2.2, 1.6], [1.1, 2, 2.8], [.8, 1.8, 3.9]].map(([r, h, y], i) => <Cone key={i} p={[0, y, 0]} s={[r, h, 10]} c={c} />)}</group>
export const Palm = ({p, s = 1, lean = .2}: {p: V3; s?: number; lean?: number}) => <group position={p} scale={s} rotation={[0, rand(p[0] + p[2]) * 6, lean]}>
  {[0, 1, 2, 3, 4].map(i => <Cy key={i} p={[Math.sin(i * .14) * i * .12, .8 + i * 1.0, 0]} r={[0, 0, -i * .05]} s={[.16 - i * .01, .2 - i * .01, 1.05, 8]} c="#8a6a45" />)}
  {[0, 1, 2, 3, 4, 5, 6].map(i => <group key={i} position={[.3, 5.6, 0]} rotation={[0, i * .9, 0]}><Cone p={[1.2, -.2, 0]} r={[0, 0, -1.25]} s={[.35, 2.6, 4]} c={i % 2 ? '#3f8a45' : '#4f9a4f'} scale={[1, 1, .3]} /></group>)}
  <Sp p={[.3, 5.4, .1]} s={[.2]} c="#6a4a2a" /></group>
export const Lamp = ({p, h = 3, c = '#ffb458', i = 3}: {p: V3; h?: number; c?: string; i?: number}) => <group position={p}><Cy p={[0, h / 2, 0]} s={[.05, .08, h, 8]} c="#23262c" me={.7} /><Sp p={[0, h + .15, 0]} s={[.22]} c="#fff3d6" e={c} ei={i} /></group>
export const signTex = (text: string, bg = '#14181f', fg = '#f3d89a', w = 512, h = 128) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.globalAlpha = .6; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16); g.globalAlpha = 1
  g.fillStyle = fg; g.font = `italic 700 ${Math.min(58, 900 / Math.max(6, text.length))}px Georgia, "Times New Roman", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3)
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t
}
export const Sign = ({p, r, text, w = 3, bg, fg}: {p: V3; r?: V3; text: string; w?: number; bg?: string; fg?: string}) => { const t = useMemo(() => signTex(text, bg, fg), [text]); return <mesh position={p} rotation={r}><planeGeometry args={[w, w / 4]} /><meshBasicMaterial map={t} /></mesh> }

// ---- stage: sky, fog, lights for a scene ---------------------------------------------------------------------------------------------------------
export type StageP = {top: string; hor: string; sun?: V3; sunCol?: string; sunI?: number; night?: number; cover?: number; dark?: number; cloud?: string; fog?: [number, number]; fogC?: string; hemi?: [string, string, number]; stars?: boolean; env?: number; shadow?: number}
const sd = new Vector3()
export function Stage(p: StageP) {
  const {scene} = useThree(), sun = useRef<DirectionalLight>(null!), q = Q[useStore(s => s.quality)], ext = p.shadow || 32
  useFrame(({clock}) => {
    U.time.value = clock.elapsedTime
    sky.hor.value.set(p.hor); sky.top.value.set(p.top); sd.set(...(p.sun || [.3, .8, .4])).normalize(); sky.sunDir.value.copy(sd); sky.sunCol.value.set(p.sunCol || '#fff1d6').multiplyScalar((p.sunI ?? 1.5) > .3 ? 1 : 0)
    sky.cloudCol.value.set(p.cloud || '#ffffff'); sky.cover.value = p.cover ?? .3; sky.night.value = p.night ?? 0; sky.dark.value = p.dark ?? 0; scene.environmentIntensity = p.env ?? .45
    sun.current.position.set(me.pos.x + sd.x * 60, me.pos.y + Math.max(10, sd.y * 60), me.pos.z + sd.z * 60); sun.current.target.position.copy(me.pos); sun.current.target.updateMatrixWorld()
  })
  return <>
    <color attach="background" args={[p.fogC || p.hor]} /><fog attach="fog" args={[p.fogC || p.hor, p.fog?.[0] ?? 30, p.fog?.[1] ?? 220]} />
    <directionalLight ref={sun} color={p.sunCol || '#fff1d6'} intensity={p.sunI ?? 1.5} castShadow={q.shadow} shadow-mapSize={[q.map, q.map]} shadow-camera-left={-ext} shadow-camera-right={ext} shadow-camera-top={ext} shadow-camera-bottom={-ext} shadow-camera-far={160} shadow-bias={-.0004} shadow-normalBias={.05} />
    <hemisphereLight color={p.hemi?.[0] || p.top} groundColor={p.hemi?.[1] || '#2a2a30'} intensity={p.hemi?.[2] ?? .6} />
    <Environment resolution={32} frames={1}><Lightformer form="rect" intensity={2} color={p.sunCol || '#fff1d6'} position={[0, 6, -8]} scale={[24, 8, 1]} /><Lightformer form="rect" intensity={1} color={p.top} position={[0, 9, 4]} scale={[20, 8, 1]} rotation-x={Math.PI / 2} /></Environment>
    {p.stars && <Stars radius={220} depth={40} count={2600} factor={5} fade speed={.3} />}
    <SkyDome />
  </>
}
export const Exit = ({to = 'datehub', at = [0, 0, 24], rot = Math.PI, color = '#f3c56b', style = 'bloom', name = 'Return', desc = 'Step back through the portal.'}: {to?: string; at?: V3; rot?: number; color?: string; style?: Style; name?: string; desc?: string}) => <group position={at} rotation={[0, rot, 0]}>
  {[-1.1, 1.1].map(x => <Cy key={x} p={[x, 1.4, 0]} s={[.14, .18, 2.8, 8]} c="#3a3a44" me={.5} />)}<B p={[0, 2.9, 0]} s={[2.6, .22, .3]} c="#3a3a44" me={.5} />
  <Portal info={{name, desc, to}} color={color} style={style} /></group>
export const SignPortal = ({at, rot = 0, name, desc, to, color, style = 'vortex', label}: {at: V3; rot?: number; name: string; desc: string; to?: string; color: string; style?: Style; label?: string}) => <group position={at} rotation={[0, rot, 0]}>
  {[-1.25, 1.25].map(x => <group key={x}><B p={[x, 1.7, 0]} s={[.5, 3.4, .6]} c="#cfc6b2" tex="stone" rep={[1, 3]} /><Sp p={[x, 3.5, 0]} s={[.28]} c={color} e={color} ei={1.5} /></group>)}
  <B p={[0, 3.55, 0]} s={[3.3, .5, .6]} c="#cfc6b2" tex="stone" rep={[3, 1]} /><Sign p={[0, 4.3, .1]} text={label || name} w={3.2} bg="#12161f" fg={color} />
  <Portal info={{name, desc, to}} color={color} style={style} w={.95} h={2.5} /></group>
export const Room = ({w, d, h = 4.4, wall = '#d8c4a0', floor = '#a07a52', ceil = '#5a3a24', lit = true}: {w: number; d: number; h?: number; wall?: string; floor?: string; ceil?: string; lit?: boolean}) => <group>
  <Flat size={[w, d]} c={floor} tex="planks" rep={Math.max(3, w / 3)} />
  <B p={[0, h / 2, -d / 2 - .2]} s={[w + .8, h, .4]} c={wall} tex="plaster" rep={[w / 3, 1.4]} /><B p={[0, h / 2, d / 2 + .2]} s={[w + .8, h, .4]} c={wall} tex="plaster" rep={[w / 3, 1.4]} />
  <B p={[-w / 2 - .2, h / 2, 0]} s={[.4, h, d]} c={wall} tex="plaster" rep={[d / 3, 1.4]} /><B p={[w / 2 + .2, h / 2, 0]} s={[.4, h, d]} c={wall} tex="plaster" rep={[d / 3, 1.4]} />
  <B p={[0, h + .1, 0]} s={[w + .8, .2, d + .8]} c={ceil} tex="planks" rep={[w / 3, d / 3]} />
  {lit && <><pointLight position={[0, h - .8, 0]} intensity={14} color="#ffd9a0" distance={w * 1.6} /><Lamp p={[w / 2 - 1, 0, -d / 2 + 1]} h={2.2} i={3} /><Lamp p={[-w / 2 + 1, 0, -d / 2 + 1]} h={2.2} i={3} /></>}
</group>
