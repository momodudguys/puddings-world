import {useEffect, useMemo, useRef, useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {Group} from 'three'
import {Stage, Exit, Flat, B, Cy, Sp, Cone, Lamp, Tree, Room, Sign, V3} from './kit'
import {Interactables, Glows} from '../world/Props'
import {GROUND, COLL} from './meta'
import {countdown, stepBall, Ball, Twinkle} from './helpers'
import {rand} from '../math'
import {useStore, say, gameLine, win, input, nearIf} from '../store'
import {me} from '../Player'
import {sfx, drum, note} from '../audio'

const padItem = (x: number, z: number, name: string, act: () => void, desc: string) => ({x, z, range: 1.9, info: {name, desc, label: 'Start', act}})
const ring = (x: number, z: number, c = '#ffd070') => <mesh position={[x, .03, z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[.7, .85, 32]} /><meshBasicMaterial color={c} transparent opacity={.7} /></mesh>
const bar = (v: number) => '\u25ae'.repeat(Math.round(v * 10)) + '\u25af'.repeat(10 - Math.round(v * 10))

// ============ Bowling ============
COLL.bowling = () => [[-1.1, -19, 1.1, 1.5]]
type Pin = {x: number; z: number; vx: number; vz: number; down: boolean; fall: number; ox: number; oz: number}
const mkPins = (): Pin[] => { const a: Pin[] = []; for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) { const x = (k - r / 2) * .34, z = -16 - r * .3; a.push({x, z, vx: 0, vz: 0, down: false, fall: 0, ox: x, oz: z}) } return a }
export function Bowling() {
  const G = useRef({phase: 'off' as 'off' | 'idle' | 'aim' | 'power' | 'roll', t: 0, aim: 0, pow: 0, frame: 1, roll: 1, score: 0, rollT: 0, ball: {x: 0, z: 2.2, vx: 0, vz: 0, r: .18} as Ball, pins: mkPins(), last: ''})
  const pinsG = useRef<Group>(null!), ball = useRef<Group>(null!), arrow = useRef<Group>(null!), [lbl, setLbl] = useState('Aim')
  const sw = () => { const g = G.current
    if (g.phase === 'idle') { g.phase = 'aim'; g.t = 0; setLbl('Lock aim') } else if (g.phase === 'aim') { g.phase = 'power'; g.t = 0; setLbl('Throw!') }
    else if (g.phase === 'power') { const v = 9 + g.pow * 8; g.ball.x = 0; g.ball.z = 2.2; g.ball.vx = Math.sin(g.aim) * v; g.ball.vz = -Math.cos(g.aim) * v; g.phase = 'roll'; g.rollT = 0; sfx('sit'); setLbl('Rolling\u2026') } }
  const finishRoll = () => { const g = G.current, downNow = g.pins.filter(p => p.down).length, before = g.score
    const frameDown = downNow; const strike = g.roll === 1 && downNow === 10
    if (strike) say('STRIKE!', 'Bowling'); else say(`${downNow} down.`, 'Bowling'); sfx(strike ? 'star' : 'catch')
    if (g.roll === 1 && !strike) { g.roll = 2; g.phase = 'idle'; g.ball.x = 0; g.ball.z = 2.2; g.ball.vx = g.ball.vz = 0 }
    else { g.score += frameDown; g.frame++; g.roll = 1; g.pins = mkPins(); g.ball.x = 0; g.ball.z = 2.2; g.ball.vx = g.ball.vz = 0
      if (g.frame > 3) { g.phase = 'off'; gameLine(''); win('bowling', g.score, `Final score: ${g.score} / 30`) } else g.phase = 'idle' }
    if (g.phase === 'idle') setLbl('Aim') }
  useFrame((_, dt) => { dt = Math.min(dt, .05); const g = G.current; g.t += dt
    if (g.phase === 'aim') g.aim = Math.sin(g.t * 2.4) * .09; if (g.phase === 'power') g.pow = (Math.sin(g.t * 3.2) + 1) / 2
    arrow.current.visible = g.phase === 'aim' || g.phase === 'power'; arrow.current.rotation.y = -g.aim; arrow.current.scale.z = .6 + (g.phase === 'power' ? g.pow * 1.4 : .6)
    if (g.phase === 'roll') { g.rollT += dt; const b = g.ball; const gut = Math.abs(b.x) > .78; if (gut) { b.x = Math.sign(b.x) * .92; b.vx = 0 }
      b.x += b.vx * dt; b.z += b.vz * dt
      if (!gut) for (const p of g.pins) { if (p.down && Math.hypot(p.vx, p.vz) < .1) continue; const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz); if (d < b.r + .11 && d > 1e-4) { const sp = Math.hypot(b.vx, b.vz); p.vx += dx / d * sp * .9 + b.vx * .35; p.vz += dz / d * sp * .9 + b.vz * .35; p.down = true; b.vx *= .93; b.vz *= .93; sfx('open') } }
      if (b.z < -19.2 || g.rollT > 3.4 || Math.hypot(b.vx, b.vz) < .4) { b.vz = b.vx = 0 } }
    let moving = false
    for (const p of g.pins) { const sp = Math.hypot(p.vx, p.vz); if (sp > .08) { moving = true; p.x += p.vx * dt; p.z += p.vz * dt; const f = Math.pow(.88, dt * 60); p.vx *= f; p.vz *= f; if (sp > .6) for (const q of g.pins) if (q !== p && !q.down && Math.hypot(q.x - p.x, q.z - p.z) < .24) { q.down = true; q.vx += p.vx * .8; q.vz += p.vz * .8; sfx('open') } if (p.z < -19.1) { p.z = -19.1; p.vz = 0 } } if (p.down) p.fall = Math.min(1, p.fall + dt * 6) }
    if (g.phase === 'roll' && g.rollT > .6 && !moving && Math.hypot(g.ball.vx, g.ball.vz) < .1 && (g.ball.z < -18 || g.rollT > 3.4)) finishRoll()
    ball.current.position.set(g.ball.x, .2, g.ball.z); ball.current.visible = g.phase !== 'off'
    pinsG.current.children.forEach((c, i) => { const p = g.pins[i]; c.position.set(p.x, 0, p.z); c.rotation.set(0, 0, p.down ? p.fall * Math.PI / 2 * (p.vx >= 0 ? -1 : 1) : 0); c.position.y = p.down ? .12 * p.fall : 0; c.visible = !(p.down && Math.abs(p.x) > 1.1) })
    const txt = g.phase === 'off' ? '' : `Bowling \u00b7 frame ${Math.min(3, g.frame)}/3 \u00b7 roll ${g.roll} \u00b7 ${g.score} pins` + (g.phase === 'power' ? ' \u00b7 power ' + bar(g.pow) : g.phase === 'aim' ? ' \u00b7 aiming\u2026' : ''); if (txt !== g.last) { g.last = txt; gameLine(txt) }
    nearIf(g.phase === 'idle' || g.phase === 'aim' || g.phase === 'power', {name: 'Bowling ball', desc: g.phase === 'idle' ? 'Roll it down the lane.' : g.phase === 'aim' ? 'Press again to lock your aim.' : 'Press again to set the power.', label: lbl, act: sw})
  })
  useEffect(() => () => { gameLine(''); useStore.getState().set({near: null}) }, [])
  const start = () => countdown('bowling', () => { const g = G.current; g.score = 0; g.frame = 1; g.roll = 1; g.pins = mkPins(); g.phase = 'idle'; setLbl('Aim') })
  return <>
    <Stage top="#2a2438" hor="#6a5a6a" sun={[.2, .6, .3]} sunI={.4} fog={[10, 60]} env={.3} hemi={['#c8b8d0', '#3a2a30', .5]} shadow={22} />
    <Flat size={[16, 40]} c="#4a3a4a" tex="planks" rep={6} y={-.02} p={[0, -9]} />
    <B p={[0, -.05, -8]} s={[1.6, .08, 24]} c="#d8a860" tex="planks" rep={[1, 8]} /><B p={[-.95, -.12, -8]} s={[.3, .06, 24]} c="#222" /><B p={[.95, -.12, -8]} s={[.3, .06, 24]} c="#222" />
    {[-1.15, 1.15].map(x => <B key={x} p={[x, .2, -8]} s={[.25, .4, 24]} c="#6a2a3a" />)}<B p={[0, 1.6, -20.2]} s={[8, 3.4, .4]} c="#1a1a28" /><B p={[0, .1, -19.7]} s={[1.6, .3, .6]} c="#111" />
    <Room w={16} d={30} h={5} wall="#5a4a6a" floor="#4a3a4a" ceil="#2a2030" lit={false} />
    {[-6, -12, -18].map(z => <group key={z}><pointLight position={[0, 4.2, z]} intensity={10} color="#ffd9c0" distance={14} />{[-1, 1].map(s => <B key={s} p={[s * 5, 4.6, z]} s={[.3, .2, 3]} c="#fff" e="#ffe0c0" ei={2} />)}</group>)}
    <group ref={pinsG}>{Array.from({length: 10}, (_, i) => <group key={i}><Cy p={[0, .17, 0]} s={[.06, .1, .34, 10]} c="#f8f6f0" /><Sp p={[0, .4, 0]} s={[.07]} c="#f8f6f0" /><Cy p={[0, .28, 0]} s={[.07, .07, .04, 10]} c="#d8302a" /></group>)}</group>
    <group ref={ball}><Sp s={[.2]} c="#2a4a9a" me={.3} ro={.2} /></group>
    <group ref={arrow} position={[0, .08, 2.2]} visible={false}><mesh position={[0, 0, -3]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[.1, 6]} /><meshBasicMaterial color="#ffd070" transparent opacity={.6} /></mesh></group>
    {ring(0, 4.6)}<Sign p={[0, 3.2, 5]} r={[0, Math.PI, 0]} text="Bowling" w={3.5} bg="#1a1a28" fg="#ff9a70" />
    <Interactables items={[padItem(0, 4.6, 'Start bowling', start, 'Three frames: aim, power, strike!')]} />
    <Exit to="playhub" at={[3.6, 0, 7.4]} rot={Math.PI} color="#ff9a70" name="Back to the Playhouse" desc="Pick another game." style="vortex" />
  </>
}

// ============ Mini golf ============
const HOLES = [
  {ox: -24, tee: [-5.5, 0], cup: [5.5, 0], par: 2, z0: -1.6, z1: 1.6, walls: [] as number[][], circs: [] as number[][]},
  {ox: 0, tee: [-5.5, 1.5], cup: [5.5, -1.5], par: 3, z0: -3, z1: 3, walls: [[-.5, -.2, .5, 3]], circs: []},
  {ox: 24, tee: [-5.5, 0], cup: [5.5, 0], par: 3, z0: -3, z1: 3, walls: [], circs: [[-1.5, 1.3, .7], [1.2, -1.3, .7], [3.4, 1.2, .5]]},
]
const holeWalls = (h: typeof HOLES[0]) => [[h.ox - 7.4, h.z0 - .4, h.ox + 7.4, h.z0], [h.ox - 7.4, h.z1, h.ox + 7.4, h.z1 + .4], [h.ox - 7.4, h.z0 - .4, h.ox - 7, h.z1 + .4], [h.ox + 7, h.z0 - .4, h.ox + 7.4, h.z1 + .4], ...h.walls.map(w => [h.ox + w[0], w[1], h.ox + w[2], w[3]])]
export function MiniGolf() {
  const G = useRef({phase: 'off' as 'off' | 'idle' | 'aim' | 'power' | 'roll', hole: 0, strokes: [0, 0, 0], t: 0, aim: 0, pow: 0, ball: {x: -29.5, z: 0, vx: 0, vz: 0, r: .14} as Ball, last: '', sunk: 0}), ballM = useRef<Group>(null!), arrow = useRef<Group>(null!), [lbl, setLbl] = useState('Aim')
  const swing = () => { const g = G.current; if (g.phase === 'idle') { g.phase = 'aim'; g.t = 0; setLbl('Lock aim') } else if (g.phase === 'aim') { g.phase = 'power'; g.t = 0; setLbl('Hit!') }
    else if (g.phase === 'power') { const h = HOLES[g.hole]; const cx = h.ox + h.cup[0], cz = h.cup[1], a = Math.atan2(cz - g.ball.z, cx - g.ball.x) + g.aim, v = 2.5 + g.pow * 12; g.ball.vx = Math.cos(a) * v; g.ball.vz = Math.sin(a) * v; g.strokes[g.hole]++; g.phase = 'roll'; sfx('catch'); setLbl('Rolling\u2026') } }
  useFrame((_, dt) => { dt = Math.min(dt, .05); const g = G.current; g.t += dt; const h = HOLES[g.hole], b = g.ball
    if (g.phase === 'aim') g.aim = Math.sin(g.t * 1.9) * 1.0; if (g.phase === 'power') g.pow = (Math.sin(g.t * 2.6) + 1) / 2
    if (g.phase === 'roll') { stepBall(b, dt, holeWalls(h), h.circs.map(c => [h.ox + c[0], c[1], c[2]]), .987, .78)
      const cx = h.ox + h.cup[0], cz = h.cup[1], dcup = Math.hypot(b.x - cx, b.z - cz), sp = Math.hypot(b.vx, b.vz)
      if ((dcup < .26 && sp < 7) || g.strokes[g.hole] >= 8 && sp < .3) { sfx('star'); const s = g.strokes[g.hole]; say(s === 1 ? 'HOLE IN ONE!' : `Sunk in ${s} (par ${h.par}).`, 'Mini Golf'); g.hole++; b.vx = b.vz = 0
        if (g.hole >= 3) { g.phase = 'off'; const tot = g.strokes.reduce((a, c) => a + c, 0); gameLine(''); win('minigolf', tot, `Course done in ${tot} strokes (par 8).`, false); g.hole = 2 } else { const n = HOLES[g.hole]; b.x = n.ox + n.tee[0]; b.z = n.tee[1]; g.phase = 'idle'; setLbl('Aim') } }
      else if (sp < .25) { b.vx = b.vz = 0; g.phase = 'idle'; setLbl('Aim') } }
    ballM.current.position.set(b.x, .17, b.z); ballM.current.visible = g.phase !== 'off'
    const hh = HOLES[g.hole], cx = hh.ox + hh.cup[0]; arrow.current.visible = g.phase === 'aim' || g.phase === 'power'; arrow.current.position.set(b.x, .06, b.z); arrow.current.rotation.y = -(Math.atan2(hh.cup[1] - b.z, cx - b.x) + g.aim) + Math.PI / 2; arrow.current.scale.z = .5 + (g.phase === 'power' ? g.pow * 1.6 : .8)
    const txt = g.phase === 'off' ? '' : `Mini Golf \u00b7 hole ${g.hole + 1}/3 (par ${hh.par}) \u00b7 strokes ${g.strokes[g.hole]}` + (g.phase === 'power' ? ' \u00b7 power ' + bar(g.pow) : ''); if (txt !== g.last) { g.last = txt; gameLine(txt) }
    nearIf((g.phase === 'idle' || g.phase === 'aim' || g.phase === 'power') && Math.hypot(me.pos.x - b.x, me.pos.z - b.z) < 5, {name: 'Golf ball', desc: g.phase === 'idle' ? 'Line up your shot.' : g.phase === 'aim' ? 'Press to lock the angle.' : 'Press to strike.', label: lbl, act: swing})
  })
  useEffect(() => () => { gameLine(''); useStore.getState().set({near: null}) }, [])
  const start = () => countdown('minigolf', () => { const g = G.current; g.hole = 0; g.strokes = [0, 0, 0]; g.ball.x = HOLES[0].ox + HOLES[0].tee[0]; g.ball.z = HOLES[0].tee[1]; g.phase = 'idle'; setLbl('Aim') })
  return <>
    <Stage top="#4a9ae8" hor="#d8f0e0" sun={[.4, .7, .3]} sunI={1.9} cover={.3} fog={[40, 200]} env={.6} />
    <Flat size={[160, 60]} c="#4f9a48" rep={40} />
    {HOLES.map((h, i) => <group key={i}><B p={[h.ox, -.02, (h.z0 + h.z1) / 2]} s={[14, .12, h.z1 - h.z0]} c="#2f8a3a" tex="ground" rep={[6, 2]} />
      {holeWalls(h).map((w, k) => <B key={k} p={[(w[0] + w[2]) / 2, .22, (w[1] + w[3]) / 2]} s={[w[2] - w[0], .44, w[3] - w[1]]} c={['#c8423a', '#e8e0cc', '#4a8ad8'][i]} />)}
      {h.circs.map((c, k) => <Cy key={k} p={[h.ox + c[0], .3, c[1]]} s={[c[2], c[2], .6, 16]} c="#f3c56b" e="#f3c56b" ei={.4} />)}
      <Cy p={[h.ox + h.cup[0], .0, h.cup[1]]} s={[.26, .26, .05, 18]} c="#050505" /><Cy p={[h.ox + h.cup[0], .7, h.cup[1] - .1]} s={[.02, .02, 1.3, 5]} c="#eee" /><B p={[h.ox + h.cup[0] + .22, 1.2, h.cup[1] - .1]} s={[.45, .28, .02]} c="#e8453a" />
      <Cy p={[h.ox + h.tee[0], .07, h.tee[1]]} s={[.4, .4, .02, 14]} c={['#e8453a', '#4a8ad8', '#f3c56b'][i]} /></group>)}
    <group ref={ballM}><Sp s={[.14]} c="#fff" ro={.25} /></group>
    <group ref={arrow} visible={false}><mesh position={[0, 0, -1.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[.1, 2.8]} /><meshBasicMaterial color="#fff" transparent opacity={.75} /></mesh></group>
    {[[-34, 8], [34, 8], [-14, 10], [14, 10], [-34, -10], [34, -10]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} s={1.3} c="#4f8a45" />)}
    {ring(-29, 3)}<Sign p={[-29, 2.4, 5]} r={[0, Math.PI, 0]} text="Mini Golf" w={3} bg="#10281a" fg="#80e090" />
    <Interactables items={[padItem(-29, 3, 'Start mini golf', start, 'Three holes. Aim, power, sink it.')]} />
    <Exit to="playhub" at={[-34, 0, 3]} rot={Math.PI / 2} color="#80e090" name="Back to the Playhouse" desc="Pick another game." style="warp" />
  </>
}

// ============ Footrace ============
const RX = 24, RZ = 18, AVR = 21
const trk = (th: number, k = 1) => [Math.sin(th) * RX * k, Math.cos(th) * RZ * k] as const
export function Racing() {
  const G = useRef({on: false, t: 0, passes: 0, ai: [0, 0, 0].map(() => 0), fin: [-1, -1, -1], speeds: [6.9, 7.7, 8.5], done: false, last: ''}), runners = useRef<Group>(null!), cps = useRef<Group>(null!), [, force] = useState(0)
  useFrame((_, dt) => { dt = Math.min(dt, .05); const g = G.current; runners.current.children.forEach((r, i) => { const th = g.ai[i], k = [.86, 1, 1.12][i], p = trk(th, k), q = trk(th + .02, k); r.position.set(p[0], 0, p[1]); r.rotation.y = Math.atan2(q[0] - p[0], q[1] - p[1]); const w = Math.sin(performance.now() * .014 + i) * (g.on ? .7 : 0); r.children[1].rotation.x = w; r.children[2].rotation.x = -w })
    if (!g.on) return; g.t += dt
    const myProg = g.passes / 8, aiP = g.ai.map(a => a / (Math.PI * 2))
    g.ai = g.ai.map((a, i) => { if (a >= Math.PI * 4) { if (g.fin[i] < 0) g.fin[i] = g.t; return Math.PI * 4 } const rub = 1 + Math.max(-.12, Math.min(.12, (myProg - aiP[i]) * .25)); return a + g.speeds[i] / AVR * rub * dt })
    const nk = g.passes % 8 === 7 ? 0 : (g.passes % 8) + 1, c = trk(nk * Math.PI / 4); if (Math.hypot(me.pos.x - c[0], me.pos.z - c[1]) < 5) { g.passes++; sfx('catch') }
    const place = 1 + aiP.filter(p => p > g.passes / 8 + .001).length
    if (g.passes >= 16 && !g.done) { g.done = true; g.on = false; const pl = 1 + g.fin.filter(f => f >= 0).length; gameLine(''); win('racing', pl, `Finished ${['', '1st', '2nd', '3rd', '4th'][pl]}! ${g.t.toFixed(1)}s`, false) }
    const txt = g.on ? `Race \u00b7 lap ${Math.min(2, Math.floor(g.passes / 8) + 1)}/2 \u00b7 position ${place}/4 \u00b7 ${g.t.toFixed(1)}s` : ''; if (txt !== g.last) { g.last = txt; gameLine(txt) }
    cps.current.children.forEach((m, i) => { m.visible = g.on && i === ((g.passes % 8) === 7 ? 0 : (g.passes % 8) + 1) })
  })
  useEffect(() => () => gameLine(''), [])
  const start = () => countdown('racing', () => { const g = G.current; g.on = true; g.done = false; g.t = 0; g.passes = 0; g.ai = [0, 0, 0]; g.fin = [-1, -1, -1]; force(n => n + 1); say('Hold Shift to sprint!', 'Race') })
  return <>
    <Stage top="#4a9ae8" hor="#e0f0f8" sun={[.4, .7, .3]} sunI={1.9} cover={.3} fog={[60, 300]} env={.6} />
    <Flat size={[160, 160]} c="#58a04a" rep={40} />
    {Array.from({length: 72}, (_, i) => { const th = i / 72 * Math.PI * 2, p = trk(th), q = trk(th + .09), a = Math.atan2(q[0] - p[0], q[1] - p[1]); return <B key={i} p={[p[0], .02, p[1]]} s={[5.4, .04, 2.6]} r={[0, a, 0]} c="#b8553a" tex="ground" rep={[1, 1]} cast={false} /> })}
    {Array.from({length: 40}, (_, i) => { const th = i / 40 * Math.PI * 2, o = trk(th, 1.2), n = trk(th, .8); return [o, n].map((p, k) => <B key={i + '_' + k} p={[p[0], .12, p[1]]} s={[.12, .24, 1.4]} r={[0, Math.atan2(Math.cos(th) * RX, -Math.sin(th) * RZ), 0]} c="#fff" cast={false} />) })}
    <B p={[0, .03, RZ]} s={[.5, .05, 5.4]} c="#fff" />{[-1, 1].map(s => <Cy key={s} p={[0, 1.8, RZ + s * 3]} s={[.08, .08, 3.6, 6]} c="#ddd" />)}<B p={[0, 3.5, RZ]} s={[.3, .8, 6.4]} c="#e8453a" />
    <group ref={cps}>{Array.from({length: 8}, (_, i) => { const p = trk(i * Math.PI / 4); return <mesh key={i} position={[p[0], 1.6, p[1]]} rotation={[0, Math.atan2(Math.cos(i * Math.PI / 4) * RX, -Math.sin(i * Math.PI / 4) * RZ) + Math.PI / 2, 0]} visible={false}><torusGeometry args={[2.1, .12, 8, 28]} /><meshBasicMaterial color="#ffd070" /></mesh> })}</group>
    <group ref={runners}>{[['#e8453a', '#f3c56b'], ['#4a8ad8', '#fff'], ['#4aa05a', '#ff9a50']].map(([c, h], i) => <group key={i}><Sp p={[0, 1.1, 0]} s={[.3]} c={c} scale={[1, 1.5, .8]} /><group position={[-.12, .7, 0]}><Cy p={[0, -.3, 0]} s={[.07, .07, .6, 6]} c="#334" /></group><group position={[.12, .7, 0]}><Cy p={[0, -.3, 0]} s={[.07, .07, .6, 6]} c="#334" /></group><Sp p={[0, 1.8, 0]} s={[.2]} c="#e2b08a" /><Sp p={[0, 1.88, -.03]} s={[.21]} c={h} scale={[1, .6, 1]} /></group>)}</group>
    {ring(-3.5, RZ + 3)}<Sign p={[-3.5, 2.4, RZ + 5]} r={[0, Math.PI, 0]} text="Footrace" w={3} bg="#2a1010" fg="#ff7a7a" />
    {[[-30, 20], [30, 20], [-30, -20], [30, -20], [0, -28], [0, 30]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} s={1.4} c="#4f8a45" />)}
    <Interactables items={[padItem(-3.5, RZ + 3, 'Start the race', start, 'Two laps against three rivals. Hold Shift to sprint!')]} />
    <Exit to="playhub" at={[6, 0, RZ + 8]} color="#ff7a7a" name="Back to the Playhouse" desc="Pick another game." style="warp" />
  </>
}

// ============ Rhythm ============
const LANES = [-1.5, -.5, .5, 1.5], KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'], LC = ['#ff6a8a', '#ffd070', '#6ad0ff', '#a0e080'], FREQ = [330, 392, 494, 587], STEP = .3, TRAVEL = 2.0, HZ = -1, SP = 7
const SONG = (() => { const a: {t: number; lane: number; hit: number}[] = []; for (let i = 6; i < 118; i++) if (i % 2 === 0 || rand(i * 3) > .72) a.push({t: i * STEP, lane: Math.floor(rand(i * 13 + 7) * 4), hit: 0}); return a })()
export function Rhythm() {
  const G = useRef({on: false, t: 0, step: -1, score: 0, combo: 0, hits: 0, miss: 0, notes: SONG.map(n => ({...n})), last: '', flash: [0, 0, 0, 0]}), notesG = useRef<Group>(null!), pads = useRef<Group>(null!)
  const press = (lane: number) => { const g = G.current; if (!g.on) return; g.flash[lane] = 1; let best: any = null; for (const n of g.notes) if (n.lane === lane && !n.hit && Math.abs(n.t - g.t) < .17 && (!best || Math.abs(n.t - g.t) < Math.abs(best.t - g.t))) best = n
    if (best) { const d = Math.abs(best.t - g.t); best.hit = d < .075 ? 2 : 1; g.hits++; g.combo++; g.score += (best.hit === 2 ? 300 : 100) + g.combo * 5; note(FREQ[lane] * (best.hit === 2 ? 1 : .5), .25) } else { g.combo = 0; sfx('sit') } }
  useEffect(() => { const kd = (e: KeyboardEvent) => { const l = KEYS.indexOf(e.code); if (l >= 0 && !e.repeat) press(l) }, pe = (e: Event) => press((e as CustomEvent).detail); addEventListener('keydown', kd); addEventListener('pw-pad', pe); return () => { removeEventListener('keydown', kd); removeEventListener('pw-pad', pe); input.lock = false; useStore.setState({pads: 0}); gameLine('') } }, [])
  useFrame((_, dt) => { const g = G.current; if (!g.on) return; g.t += Math.min(dt, .05)
    const st = Math.floor(g.t / STEP); if (st !== g.step) { g.step = st; drum('hat'); if (st % 4 === 0) drum('kick'); if (st % 4 === 2) drum('snare'); if (st % 8 === 0) note(110, .5) }
    notesG.current.children.forEach((m, i) => { const n = g.notes[i], z = HZ - (n.t - g.t) * SP; m.visible = !n.hit && z < HZ + .5 && z > HZ - TRAVEL * SP - .5; m.position.z = z; if (!n.hit && g.t - n.t > .17 && !(n as any).miss) { (n as any).miss = 1; g.miss++; g.combo = 0 } })
    pads.current.children.forEach((p, i) => { g.flash[i] = Math.max(0, g.flash[i] - dt * 5); (p as any).material.emissiveIntensity = .4 + g.flash[i] * 3 })
    if (g.t > SONG[SONG.length - 1].t + 1.6) { g.on = false; input.lock = false; useStore.setState({pads: 0}); const acc = Math.round(g.hits / SONG.length * 100); gameLine(''); win('rhythm', g.score, `${acc}% of notes hit \u2014 ${g.score} points!`) }
    const txt = g.on ? `Rhythm \u00b7 ${g.score} \u00b7 combo ${g.combo}  [D F J K]` : ''; if (txt !== g.last) { g.last = txt; gameLine(txt) } })
  const start = () => countdown('rhythm', () => { const g = G.current; g.notes = SONG.map(n => ({...n})); g.t = -1; g.step = -2; g.score = g.combo = g.hits = g.miss = 0; g.on = true; input.lock = true; useStore.setState({pads: 4}) })
  return <>
    <Stage top="#1a0a2e" hor="#4a2a6a" sun={[.2, .5, .3]} sunI={.3} night={.5} fog={[10, 60]} env={.3} hemi={['#9a6ac8', '#201030', .5]} shadow={14} />
    <Room w={14} d={16} h={7} wall="#2a1a40" floor="#1a1228" ceil="#0a0614" lit={false} />
    <B p={[0, .02, -6]} s={[4.4, .04, 18]} c="#12081e" />{LANES.map((x, i) => <B key={i} p={[x, .05, -7]} s={[.9, .02, 18]} c={LC[i]} e={LC[i]} ei={.12} cast={false} />)}
    <group ref={pads}>{LANES.map((x, i) => <mesh key={i} position={[x, .12, HZ]}><boxGeometry args={[.9, .16, .5]} /><meshStandardMaterial color={LC[i]} emissive={LC[i]} emissiveIntensity={.4} /></mesh>)}</group>
    <group ref={notesG}>{SONG.map((n, i) => <mesh key={i} position={[LANES[n.lane], .3, -30]} visible={false}><boxGeometry args={[.8, .22, .4]} /><meshStandardMaterial color={LC[n.lane]} emissive={LC[n.lane]} emissiveIntensity={1.6} /></mesh>)}</group>
    {[-5, 5].map(x => <group key={x}><B p={[x, 1.2, -9]} s={[1.2, 2.4, 1.2]} c="#1a1228" me={.5} />{[-.4, .4].map(o => <Sp key={o} p={[x + o * .5, 2.5, -9]} s={[.35]} c="#ff80e0" e="#ff80e0" ei={2} />)}</group>)}
    {[[-5.5, -8], [5.5, -8], [-5.5, -12], [5.5, -12]].map(([x, z], i) => <pointLight key={i} position={[x, 4, z]} color={LC[i]} intensity={14} distance={12} />)}
    <Twinkle pts={Array.from({length: 60}, (_, i) => [(rand(i) - .5) * 12, 6 + rand(i + 3), -3 - rand(i + 5) * 11])} size={1.6} color="#ff90e8" />
    {ring(0, 4.4)}<Sign p={[0, 4.5, -14.6]} text="Rhythm Stage" w={6} bg="#1a0a2e" fg="#ff80e0" />
    <Interactables items={[padItem(0, 4.4, 'Start the show', start, 'Hit D F J K as the notes land on the pads.')]} />
    <Exit to="playhub" at={[0, 0, 7.8]} color="#ff80e0" name="Back to the Playhouse" desc="Pick another game." style="bloom" />
  </>
}
