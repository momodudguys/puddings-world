import {useEffect, useMemo, useRef, useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {Group} from 'three'
import {Stage, Exit, Flat, B, Cy, Sp, Cone, Lamp, Tree, Pine, Room, Sign, Sea, V3} from './kit'
import {Interactables, Glows} from '../world/Props'
import {GROUND, COLL} from './meta'
import {countdown, Twinkle} from './helpers'
import {rand} from '../math'
import {useStore, say, gameLine, win} from '../store'
import {me} from '../Player'
import {pud} from '../Pudding'
import {sfx} from '../audio'

const padItem = (x: number, z: number, name: string, act: () => void, desc: string) => ({x, z, range: 1.9, info: {name, desc, label: 'Start', act}})
const ring = (x: number, z: number, c = '#ffd070') => <mesh position={[x, .03, z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[.7, .85, 32]} /><meshBasicMaterial color={c} transparent opacity={.7} /></mesh>

// ============ Cooking ============
COLL.cooking = () => [[-7.6, -6.6, 7.6, -5.1]]
export function Cooking() {
  const [on, setOn] = useState(false), [step, setStep] = useState(0), [done, setDone] = useState(0), G = useRef({mix: 0, cook: 0, left: 150, score: 0, last: '', plated: 0}), pan = useRef<Group>(null!)
  useFrame((_, dt) => { const g = G.current; if (!on) return; g.left -= dt; if (step === 3) { g.cook += dt; if (g.cook > 5) { g.score += 20; flipDone('Burnt! Oh no.', 20) } }
    pan.current.visible = step >= 2 && step <= 3; pan.current.position.y = .98 + (step === 3 && g.cook > 2.2 && g.cook < 3.6 ? .02 * Math.sin(g.cook * 30) : 0)
    if (g.left <= 0) end(); const txt = on ? `Cooking \u00b7 ${Math.ceil(g.left)}s \u00b7 order ${done + 1}/3 \u00b7 ` + ['fetch ingredients (pantry)', `stir the batter ${g.mix}/7 (bowl)`, 'pour on the pan (stove)', step === 3 ? (g.cook > 2.2 && g.cook < 3.6 ? 'FLIP NOW!' : g.cook < 2.2 ? 'cooking\u2026' : 'almost burnt!') : '', 'serve to Pudding (counter)'][step] : ''; if (txt !== g.last) { g.last = txt; gameLine(txt) } })
  useEffect(() => () => gameLine(''), [])
  const end = () => { if (!on) return; setOn(false); gameLine(''); win('cooking', G.current.score, `Kitchen closed! ${G.current.score} points.`) }
  const flipDone = (msg: string, pts: number) => { const g = G.current; g.score += pts - (pts === 20 ? 20 : 0); say(msg + ` (+${pts})`, 'Cooking'); setStep(4); sfx(pts >= 60 ? 'star' : 'sit') }
  const A: Record<number, () => void> = {
    0: () => { sfx('open'); setStep(1); G.current.mix = 0 },
    1: () => { const g = G.current; g.mix++; sfx('sit'); if (g.mix >= 7) { setStep(2); say('Smooth batter!', 'Cooking') } },
    2: () => { G.current.cook = 0; setStep(3); sfx('catch') },
    3: () => { const c = G.current.cook; if (c >= 2.2 && c <= 3.6) flipDone('Perfect golden flip!', 100); else if (c >= 1.5 && c <= 4.4) flipDone('Decent flip.', 60); else flipDone(c < 1.5 ? 'Too early \u2014 still raw.' : 'Overdone.', 30) },
    4: () => { const n = done + 1; setDone(n); sfx('star'); pud.hop = .8; say('Pudding gobbles it up. Happy!', 'Cooking'); if (n >= 3) { end() } else setStep(0) },
  }
  const where: number[][] = [[-5, -4.4], [-1.8, -4.4], [1.8, -4.4], [1.8, -4.4], [5, -4.4]], lab = ['Grab flour & eggs', 'Stir', 'Pour the batter', 'FLIP!', 'Serve to Pudding']
  const start = () => countdown('cooking', () => { G.current = {mix: 0, cook: 0, left: 150, score: 0, last: '', plated: 0}; setDone(0); setStep(0); setOn(true) })
  return <>
    <Stage top="#c0d8f0" hor="#f8f0d8" sun={[.3, .7, .4]} sunI={.8} fog={[10, 60]} env={.4} hemi={['#fff0d8', '#6a5a4a', .7]} shadow={14} />
    <Room w={16} d={15} h={4.4} wall="#f0e4c8" floor="#c8b898" ceil="#f4f0e4" />
    <B p={[0, .55, -5.9]} s={[15.2, 1.1, 1.4]} c="#e8e0d0" tex="stone" rep={[4, 1]} /><B p={[0, 1.12, -5.9]} s={[15.4, .1, 1.5]} c="#8a6a48" tex="planks" rep={[4, 1]} />
    <group position={[-5, 1.15, -5.7]}><B p={[0, .5, 0]} s={[1.6, 1.1, .4]} c="#b08a5a" tex="planks" />{[0, 1, 2].map(i => <Cy key={i} p={[-.5 + i * .5, 1.2, 0]} s={[.14, .14, .3, 8]} c={['#f4efe2', '#d8a860', '#c85a4a'][i]} />)}</group>
    <group position={[-1.8, 1.17, -5.7]}><Cy p={[0, .15, 0]} s={[.5, .38, .32, 16]} c="#e8e0d0" ro={.3} /><Cy p={[0, .3, 0]} s={[.4, .4, .02, 16]} c="#e8d8a0" /></group>
    <group position={[1.8, 1.17, -5.7]}><B p={[0, .12, 0]} s={[1.5, .24, 1]} c="#2a2a30" me={.6} /><Cy p={[-.3, .26, 0]} s={[.2, .2, .03, 14]} c="#555" /><group ref={pan} position={[0, .98 - 1.17, 0]} visible={false}><Cy p={[0, .4, 0]} s={[.45, .4, .08, 18]} c="#1a1a1e" me={.8} /><Cy p={[0, .45, 0]} s={[.38, .38, .02, 18]} c="#e8c070" /></group></group>
    <group position={[5, 1.17, -5.7]}><Cy p={[0, .02, 0]} s={[.5, .45, .04, 18]} c="#fff" />{done > 0 && Array.from({length: done}, (_, i) => <Cy key={i} p={[0, .08 + i * .06, 0]} s={[.3, .3, .05, 14]} c="#d8a050" />)}</group>
    <Sign p={[0, 3.2, -6.7]} text="Pudding's Kitchen" w={5} bg="#2a1a10" fg="#ffc070" />
    <B p={[0, .42, 2]} s={[2.4, .08, 1.4]} c="#8a6a48" tex="planks" /><Cy p={[0, .2, 2]} s={[.1, .12, .4, 6]} c="#333" />
    {ring(0, 5.4)}
    <Interactables items={[padItem(0, 5.4, 'Open the kitchen', start, 'Three pancake orders in 150 s: fetch, stir, pour, flip, serve.'), ...(on ? [{x: where[step][0], z: where[step][1], range: 1.9, info: {name: ['Pantry', 'Mixing bowl', 'Stove', 'Frying pan', 'Serving counter'][step], desc: 'Next step of the order.', label: lab[step], act: A[step]}}] : [])]} />
    <Exit to="playhub" at={[0, 0, 7.4]} color="#ffc070" name="Back to the Playhouse" desc="Pick another game." style="bloom" />
  </>
}

// ============ Sky platforms ============
type Plat = {x: number; z: number; w: number; d: number; y: number; kind: 's' | 'e' | 'b' | 'g'}
const PL: Plat[] = [
  {x: 0, z: 4, w: 8, d: 8, y: 0, kind: 's'}, {x: 0, z: 12, w: 4, d: 4, y: .5, kind: 's'}, {x: 3, z: 17.5, w: 3.4, d: 3.4, y: 1.4, kind: 's'}, {x: 6, z: 23, w: 3.4, d: 3.4, y: 2.3, kind: 's'}, {x: 3, z: 28.5, w: 3.4, d: 3.4, y: 3.2, kind: 'b'},
  {x: -1, z: 34, w: 3.4, d: 3.4, y: 4.5, kind: 'e'}, {x: -5, z: 39.5, w: 3.4, d: 3.4, y: 5.4, kind: 's'}, {x: -8, z: 45, w: 4.4, d: 4.4, y: 6.3, kind: 's'}, {x: -4, z: 50.5, w: 3.4, d: 3.4, y: 6.9, kind: 'b'}, {x: 0, z: 56, w: 3.4, d: 3.4, y: 7.8, kind: 's'}, {x: 4, z: 62, w: 6.4, d: 6.4, y: 8.6, kind: 'g'},
]
const PSTARS = [[3, 17.5], [-1, 34], [-8, 45], [-4, 50.5], [4, 62]]
const ptop = (p: Plat, i: number, t: number) => p.kind === 'e' ? p.y + Math.sin(t * .9) * 1.3 : p.y
const psolid = (p: Plat, i: number, t: number) => p.kind !== 'b' || Math.sin(t * 1.3 + i) > -.25
GROUND.platformer = (x, z, y) => { let best = -100, t = performance.now() / 1000; PL.forEach((p, i) => { if (Math.abs(x - p.x) < p.w / 2 && Math.abs(z - p.z) < p.d / 2 && psolid(p, i, t)) { const top = ptop(p, i, t); if (top <= y && top > best) best = top } }); return best }
export function Platformer() {
  const G = useRef({on: false, t0: 0, got: [] as number[], last: '', done: false}), plats = useRef<Group>(null!), stars = useRef<Group>(null!), [, f] = useState(0)
  useFrame(() => { const g = G.current, t = performance.now() / 1000
    plats.current.children.forEach((m, i) => { const p = PL[i]; m.position.y = ptop(p, i, t) - .25; const s = psolid(p, i, t); m.visible = s; if (p.kind === 'b') (m as any).children[0].material.emissiveIntensity = Math.sin(t * 1.3 + i) < .1 ? 1.5 : .2 })
    stars.current.children.forEach((s, i) => { s.rotation.y = t * 2; s.visible = !g.got.includes(i); s.position.y = PL[[2, 5, 7, 8, 10][i]].y + 1.5 + Math.sin(t * 2 + i) * .15 + (i === 1 ? Math.sin(t * .9) * 1.3 : 0) })
    if (g.on) { PSTARS.forEach(([x, z], i) => { if (!g.got.includes(i) && Math.hypot(me.pos.x - x, me.pos.z - z) < 1.6 && Math.abs(me.pos.y + 1 - (stars.current.children[i].position.y)) < 2.2) { g.got = [...g.got, i]; sfx('star'); f(n => n + 1) } })
      const goal = PL[10]; if (!g.done && Math.hypot(me.pos.x - goal.x, me.pos.z - goal.z) < 1.8 && me.pos.y > goal.y - .5) { g.done = true; g.on = false; const sec = (performance.now() - g.t0) / 1000, sc = g.got.length * 100 + Math.max(0, Math.round(150 - sec)); gameLine(''); win('platformer', sc, `Summit! ${g.got.length}/5 stars in ${sec.toFixed(0)}s \u2014 ${sc} points.`) } }
    const txt = g.on ? `Sky Platforms \u00b7 stars ${g.got.length}/5 \u00b7 ${((performance.now() - g.t0) / 1000).toFixed(0)}s` : ''; if (txt !== g.last) { g.last = txt; gameLine(txt) } })
  useEffect(() => () => gameLine(''), [])
  const start = () => countdown('platformer', () => { const g = G.current; g.on = true; g.done = false; g.got = []; g.t0 = performance.now(); f(n => n + 1); say('Space to jump, Shift to run. Fall? Back to the start.', 'Sky') })
  return <>
    <Stage top="#3a8ae8" hor="#f0f4ff" sun={[.4, .75, .3]} sunI={2} cover={.55} cloud="#fff" fog={[60, 400]} env={.7} />
    <Sea y={-40} size={[800, 800]} deep="#1a5a9a" alpha={1} />
    <group ref={plats}>{PL.map((p, i) => <group key={i}><B p={[p.x, 0, p.z]} s={[p.w, .5, p.d]} c={p.kind === 'g' ? '#f3c56b' : p.kind === 'b' ? '#ff9ac8' : p.kind === 'e' ? '#7ad0ff' : '#f4f0ec'} tex={p.kind === 's' ? 'stone' : undefined} e={p.kind === 'b' ? '#ff6aa8' : p.kind === 'e' ? '#4ab0e0' : p.kind === 'g' ? '#f3c56b' : '#000'} ei={p.kind === 'g' ? .6 : .3} />
      <Cone p={[p.x, -.9, p.z]} r={[Math.PI, 0, 0]} s={[p.w * .5, 1.6, 8]} c="#c8c0b8" /></group>)}</group>
    <group ref={stars}>{PSTARS.map(([x, z], i) => <group key={i} position={[x, 1.5, z]}><mesh><octahedronGeometry args={[.4]} /><meshStandardMaterial color="#ffd36b" emissive="#ffb020" emissiveIntensity={1.6} /></mesh></group>)}</group>
    <group position={[4, 8.6, 64]}><Cy p={[0, 2, 0]} s={[.06, .06, 4, 6]} c="#ddd" /><B p={[.6, 3.5, 0]} s={[1.2, .8, .05]} c="#e8453a" e="#e8453a" ei={.4} /></group>
    {[[-14, 20, 6], [16, 40, 10], [-18, 58, 8], [12, 8, 4]].map(([x, z, y], i) => <Sp key={i} p={[x, y, z]} s={[3]} c="#fff" scale={[2, .6, 1.2]} ro={1} op={.85} />)}
    {ring(0, 3)}<Sign p={[0, 2.4, 1]} r={[0, Math.PI, 0]} text="Sky Platforms" w={3.4} bg="#10203a" fg="#8fd8ff" />
    <Interactables items={[padItem(0, 3, 'Start the climb', start, 'Collect 5 stars and reach the golden platform.')]} />
    <Exit to="playhub" at={[0, 0, 7.5]} color="#8fd8ff" name="Back to the Playhouse" desc="Pick another game." style="warp" />
  </>
}

// ============ Hide & seek with Pudding ============
const HIDE = [
  {x: -14, z: -10, n: 'bush'}, {x: 12, z: -12, n: 'barrel'}, {x: -8, z: 8, n: 'tent'}, {x: 15, z: 6, n: 'crates'}, {x: -18, z: 4, n: 'tree'}, {x: 4, z: -16, n: 'wheelbarrow'}, {x: 18, z: -4, n: 'haystack'}, {x: -4, z: -18, n: 'hut'},
]
export function HideSeek() {
  const [round, setRound] = useState(0), [phase, setPhase] = useState<'off' | 'count' | 'seek'>('off'), G = useRef({spot: -1, t: 0, total: 0, last: '', hint: 0, prev: -1})
  useFrame((_, dt) => { const g = G.current; if (phase !== 'seek') return; g.t += dt; g.total += dt; g.hint += dt
    if (g.hint > 6) { g.hint = 0; const s = HIDE[g.spot], d = Math.hypot(me.pos.x - s.x, me.pos.z - s.z); sfx('talk'); say(d < 8 ? 'Hehe\u2026 so close!' : d < 18 ? 'Giggle\u2026 somewhere nearby\u2026' : 'Hee hee\u2026 (very quiet)', 'Pudding?') }
    if (g.t > 50) reveal('Pudding can\'t hold it in and pops out, giggling!')
    const txt = `Hide & Seek \u00b7 round ${round}/3 \u00b7 ${Math.round(g.t)}s`; if (txt !== g.last) { g.last = txt; gameLine(txt) } })
  useEffect(() => () => { gameLine(''); pud.override = null; useStore.getState().set({near: null}); useStore.setState({}) }, [])
  const reveal = (msg: string) => { const g = G.current, s = HIDE[g.spot]; pud.override = null; pud.hop = 1; pud.petSeq++; sfx('star'); say(msg, 'Hide & Seek'); setPhase('off')
    if (round >= 3) { gameLine(''); setTimeout(() => { win('hideseek', Math.round(g.total), `All three found in ${Math.round(g.total)}s total!`, false); setRound(0) }, 900) } else setTimeout(() => begin(round), 1500) }
  const begin = (r: number) => { const g = G.current; setPhase('count'); say('Close your eyes\u2026 Pudding runs off to hide!', 'Hide & Seek'); let n = 6; const tick = () => { if (useStore.getState().scene !== 'hideseek') return; if (n-- > 0) { say(`${n + 1}\u2026`, 'Counting'); sfx('catch'); setTimeout(tick, 1000) } else { let s = Math.floor(Math.random() * HIDE.length); if (s === g.prev) s = (s + 1) % HIDE.length; g.prev = g.spot = s; g.t = 0; g.hint = 0; pud.override = {x: HIDE[s].x + 1.3, z: HIDE[s].z + .4, hidden: true}; setPhase('seek'); setRound(r + 1); say('Ready or not, here I come!', 'Hide & Seek') } }; tick() }
  const start = () => { G.current.total = 0; setRound(0); begin(0) }
  const check = (i: number) => () => { sfx('open'); if (G.current.spot === i) { reveal('Found you! Pudding squeals and tackles you with a hug.') } else say('Just ' + (HIDE[i].n === 'tent' ? 'an empty tent.' : 'leaves and a spider. Not Pudding.'), 'Search') }
  const spot = (h: typeof HIDE[0], i: number) => <group key={i} position={[h.x, 0, h.z]}>{h.n === 'bush' && <><Sp p={[0, .9, 0]} s={[1.6]} c="#2f6a3a" scale={[1.3, .8, 1.1]} /><Sp p={[1, .7, .4]} s={[1]} c="#3a7a44" /></>}
    {h.n === 'barrel' && <Cy p={[0, .7, 0]} s={[.8, .8, 1.4, 14]} c="#8a5a34" tex="planks" />}{h.n === 'tent' && <Cone p={[0, 1.3, 0]} s={[2, 2.6, 4]} c="#e86a5a" r={[0, Math.PI / 4, 0]} />}
    {h.n === 'crates' && [[0, .5, 0], [1, .5, 0], [.5, 1.5, 0]].map((p, k) => <B key={k} p={p as V3} s={[.95, .95, .95]} c="#a87a4a" tex="planks" />)}{h.n === 'tree' && <><Cy p={[0, 2, 0]} s={[.5, .8, 4, 8]} c="#6a4a30" /><Sp p={[0, 4.6, 0]} s={[2.4]} c="#3f7a45" /></>}
    {h.n === 'wheelbarrow' && <><B p={[0, .6, 0]} s={[1.4, .5, .9]} c="#4a8a4a" /><Cy p={[.8, .3, 0]} r={[0, 0, Math.PI / 2]} s={[.3, .3, .1, 12]} c="#222" /></>}{h.n === 'haystack' && <Sp p={[0, .9, 0]} s={[1.6]} c="#e0c060" scale={[1.2, .8, 1]} ro={1} />}{h.n === 'hut' && <><B p={[0, 1, 0]} s={[2.4, 2, 2]} c="#8a5a34" tex="planks" /><Cone p={[0, 2.6, 0]} s={[1.9, 1.2, 4]} c="#5a3a24" r={[0, Math.PI / 4, 0]} /></>}</group>
  return <>
    <Stage top="#5aa0e0" hor="#f8e8c8" sun={[.4, .6, .4]} sunI={1.8} cover={.4} fog={[40, 220]} env={.6} />
    <Flat size={[120, 120]} c="#58a04a" rep={34} />{Array.from({length: 24}, (_, i) => <Tree key={i} p={[Math.cos(i * .26) * (27 + rand(i) * 6), 0, Math.sin(i * .26) * (27 + rand(i) * 6)]} s={1.3} c="#4f8a45" />)}
    {HIDE.map(spot)}<B p={[0, .7, -26]} s={[56, 1.4, .4]} c="#8a6a48" tex="planks" rep={[10, 1]} />
    {ring(0, 14)}<Sign p={[0, 2.4, 15]} r={[0, Math.PI, 0]} text="Hide & Seek" w={3} bg="#10281a" fg="#ffa0b0" />
    <Interactables items={[padItem(0, 14, 'Play hide & seek', start, 'Pudding hides; you search. Three rounds.'), ...(phase === 'seek' ? HIDE.map((h, i) => ({x: h.x, z: h.z, range: 2.5, info: {name: 'Hiding spot', desc: 'Is Pudding in there?', label: 'Look inside', act: check(i)}})) : [])]} />
    <Exit to="playhub" at={[0, 0, 22]} color="#ffa0b0" name="Back to the Playhouse" desc="Pick another game." style="bloom" />
  </>
}
