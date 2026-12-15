import {useEffect, useMemo, useRef, useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {CanvasTexture, Group, Mesh, Quaternion, SRGBColorSpace, Vector3} from 'three'
import {Stage, Exit, Flat, Sea, B, Cy, Sp, Cone, Lamp, Tree, Palm, Room, Sign, M, V3} from './kit'
import {Interactables, Glows} from '../world/Props'
import {GROUND, COLL} from './meta'
import {sit, photo, act, Many, Terrain, countdown} from './helpers'
import {rand, ss, fbm} from '../math'
import {useStore, say, gameLine, win, input} from '../store'
import {me} from '../Player'
import {sfx} from '../audio'

const Y = new Vector3(0, 1, 0), tmpQ = new Quaternion()
const useAlive = (scene: string) => () => useStore.getState().scene === scene
const pad = (x: number, z: number, label: string, act: () => void, desc = 'Step up and press E when ready.') => ({x, z, range: 1.8, info: {name: label, desc, label: 'Start', act}})
const ring = (x: number, z: number, c = '#ffd070') => <mesh position={[x, .03, z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[.7, .85, 32]} /><meshBasicMaterial color={c} transparent opacity={.7} /></mesh>

// ============ Fishing ============
GROUND.fishing = (x, z) => (Math.abs(x) < 1.4 && z < 3 && z > -9.8) ? .35 : 0
COLL.fishing = () => [[-22, -16, -1.5, 0], [1.5, -16, 22, 0], [-1.5, -16, 1.5, -9.8]]
const FISH: [string, number, number][] = [['Minnow', 1, .36], ['Perch', 2, .3], ['Trout', 3, .18], ['Goldfish', 4, .1], ['Eel', 5, .045], ['Golden Koi', 10, .015]]
export function Fishing() {
  const [ph, setPh] = useState<'idle' | 'wait' | 'bite'>('idle'), [play, setPlay] = useState(false), alive = useAlive('fishing')
  const S = useRef({score: 0, left: 60, wait: 0, bite: 0, castT: 1, tx: 0, tz: -12, caught: 0, last: ''}), bob = useRef<Mesh>(null!), line = useRef<Mesh>(null!), rod = useRef<Group>(null!), fish = useRef<Group>(null!)
  useFrame(({clock}, dt) => {
    const s = S.current, t = clock.elapsedTime, fx = Math.sin(me.yaw), fz = Math.cos(me.yaw), sx = me.pos.x + fx * .8, sy = me.pos.y + 1.7, sz = me.pos.z + fz * .8
    rod.current.position.set(me.pos.x + fx * .5, me.pos.y + .9, me.pos.z + fz * .5); rod.current.rotation.set(-.9, me.yaw, 0)
    if (play) { s.left -= dt; if (s.left <= 0) { setPlay(false); setPh('idle'); win('fishing', s.score, `Time! You caught ${s.caught} fish for ${s.score} points.`) } }
    if (ph !== 'idle') { s.castT = Math.min(1, s.castT + dt * 1.8); const k = s.castT, bx = sx + (s.tx - sx) * k, bz = sz + (s.tz - sz) * k, by = sy + (.15 - sy) * k + Math.sin(Math.PI * k) * 2.4
      const dip = ph === 'bite' ? -.15 + Math.sin(t * 40) * .06 : Math.sin(t * 2) * .02; bob.current.position.set(bx, k >= 1 ? .08 + dip : by, bz); bob.current.visible = true
      const px = bob.current.position, dx = px.x - sx, dy = px.y - sy, dz = px.z - sz, L = Math.hypot(dx, dy, dz); line.current.visible = true; line.current.position.set(sx + dx / 2, sy + dy / 2, sz + dz / 2); line.current.scale.set(1, L, 1); line.current.quaternion.copy(tmpQ.setFromUnitVectors(Y, new Vector3(dx, dy, dz).normalize()))
      if (ph === 'wait' && k >= 1) { s.wait -= dt; if (s.wait <= 0) { setPh('bite'); s.bite = 1.1; sfx('catch') } }
      if (ph === 'bite') { s.bite -= dt; if (s.bite <= 0) { setPh('idle'); say('It got away!', 'Fishing') } }
    } else { bob.current.visible = false; line.current.visible = false }
    fish.current.children.forEach((f, i) => { const a = t * (.2 + i * .04) + i * 1.9; f.position.set(Math.cos(a) * (6 + i % 4 * 2.5), -.5, -8 + Math.sin(a) * 5); f.rotation.y = -a + Math.PI / 2 })
    const l = play ? `Fishing \u00b7 ${Math.ceil(s.left)}s \u00b7 ${s.score} pts` : ''; if (l !== s.last) { s.last = l; gameLine(l) }
  })
  useEffect(() => () => gameLine(''), [])
  const cast = () => { const s = S.current; if (!play) { say('Press Start on the pad first.', 'Fishing'); return }
    if (ph === 'idle') { s.tx = (rand(Math.random() * 99) - .5) * 6; s.tz = -11 - Math.random() * 3.5; s.castT = 0; s.wait = 1.4 + Math.random() * 2.8; setPh('wait'); sfx('sit') }
    else if (ph === 'wait') { setPh('idle'); say('Too early \u2014 nothing yet.', 'Fishing') }
    else { let r = Math.random(), f = FISH[0]; for (const x of FISH) { if (r < x[2]) { f = x; break } r -= x[2] } s.score += f[1]; s.caught++; setPh('idle'); sfx('star'); say(`${f[0]}! +${f[1]}`, 'Fishing') } }
  return <>
    <Stage top="#4a90e0" hor="#cfe8f0" sun={[.4, .7, .3]} sunI={1.9} cover={.35} fog={[40, 220]} env={.6} />
    <Flat size={[100, 50]} c="#5a9a4c" rep={30} p={[0, 20]} /><Sea y={-.05} size={[100, 34]} p={[0, -17]} deep="#0f4a5a" alpha={.8} /><B p={[0, -.2, -.2]} s={[100, .5, 1]} c="#8a7a60" tex="stone" rep={[20, 1]} />
    <B p={[0, .15, -3]} s={[2.4, .2, 13.4]} c="#8a6a48" tex="planks" rep={[1, 5]} />{[-1, 1].flatMap(s => [0, 1, 2, 3, 4, 5].map(i => <Cy key={s + '_' + i} p={[s * 1.1, -.3, 2.5 - i * 2.4]} s={[.07, .07, 1.2, 6]} c="#5a4430" />))}
    <group ref={fish}>{Array.from({length: 9}, (_, i) => <Sp key={i} s={[1]} c="#0a2a30" op={.5} scale={[.5, .1, .16]} />)}</group>
    <group ref={rod}><Cy p={[0, 0, 0]} s={[.015, .03, 1.8, 6]} c="#6b4a2f" /></group><mesh ref={bob} visible={false}><sphereGeometry args={[.09, 10, 8]} /><meshStandardMaterial color="#e8453a" emissive="#e8453a" emissiveIntensity={.6} /></mesh>
    <mesh ref={line} visible={false}><cylinderGeometry args={[.006, .006, 1, 4]} /><meshBasicMaterial color="#e8e8e8" /></mesh>
    {[[-16, 8], [16, 6], [-20, 18], [20, 16], [-10, 22], [10, 24]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} s={1.3} c="#4f8a45" />)}
    {ring(0, 6)}<Sign p={[0, 2.2, 8.5]} r={[0, Math.PI, 0]} text="Fishing Pond" w={3} />
    <Interactables items={[pad(0, 6, 'Start fishing (60 s)', () => countdown('fishing', () => { S.current.score = 0; S.current.caught = 0; S.current.left = 60; setPlay(true) }), 'Cast, wait for the bite, then reel!'), {x: 0, z: -8.8, range: 3.2, info: {name: 'Fishing rod', desc: ph === 'bite' ? 'The bobber is dipping!' : ph === 'wait' ? 'Waiting for a bite\u2026' : 'Face the water and cast.', label: ph === 'idle' ? 'Cast line' : ph === 'wait' ? 'Reel in early' : 'REEL IN!', act: cast}}, sit(0, -9.3, .5, Math.PI, 'Dock edge', 'Feet dangling. Water so clear.', 1)]} />
    <Exit to="playhub" at={[0, 0, 17]} color="#6ac8ff" name="Back to the Playhouse" desc="Pick another game." style="warp" />
  </>
}

// ============ Memory ============
const SYM = ['star', 'heart', 'moon', 'sun', 'flower', 'leaf'] as const
const symTex = (() => { let cache: CanvasTexture[] | null = null; return () => cache || (cache = SYM.map((k, i) => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 176; const g = c.getContext('2d')!; g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, 128, 176); g.strokeStyle = '#c9a24a'; g.lineWidth = 5; g.strokeRect(6, 6, 116, 164)
  const col = ['#f3b01a', '#e8456a', '#7a8ee0', '#ff8a2a', '#e86aa8', '#4aa05a'][i]; g.fillStyle = col; g.strokeStyle = col; g.translate(64, 88)
  if (k === 'star') { g.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 22 : 50, a = j / 10 * 6.283 - 1.57; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) } g.fill() }
  else if (k === 'heart') { g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-60, 0, -40, -50, 0, -20); g.bezierCurveTo(40, -50, 60, 0, 0, 40); g.fill() }
  else if (k === 'moon') { g.beginPath(); g.arc(0, 0, 44, 0, 6.283); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(20, -10, 38, 0, 6.283); g.fill() }
  else if (k === 'sun') { g.beginPath(); g.arc(0, 0, 24, 0, 6.283); g.fill(); g.lineWidth = 7; for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); g.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); g.stroke() } }
  else if (k === 'flower') { for (let j = 0; j < 6; j++) { const a = j / 6 * 6.283; g.beginPath(); g.ellipse(Math.cos(a) * 28, Math.sin(a) * 28, 20, 12, a, 0, 6.283); g.fill() } g.fillStyle = '#ffd36b'; g.beginPath(); g.arc(0, 0, 14, 0, 6.283); g.fill() }
  else { g.beginPath(); g.moveTo(0, -50); g.bezierCurveTo(50, -20, 40, 30, 0, 50); g.bezierCurveTo(-40, 30, -50, -20, 0, -50); g.fill(); g.strokeStyle = '#fbf3e0'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -42); g.lineTo(0, 46); g.stroke() }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t })) })()
const backTex = (() => { let t: CanvasTexture | null = null; return () => t || (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 176; const g = c.getContext('2d')!; g.fillStyle = '#3a5a8a'; g.fillRect(0, 0, 128, 176); g.strokeStyle = '#f3c56b'; g.lineWidth = 3; for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) { g.beginPath(); g.arc(14 * i + 7, 14 * j + 7, 4, 0, 6.28); g.stroke() } g.strokeRect(6, 6, 116, 164); t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t })() })()
COLL.memory = () => [[-3.2, -2.5, 3.2, 2.5]]
export function Memory() {
  const [deck, setDeck] = useState<number[]>(() => [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]), [up, setUp] = useState<number[]>([]), [done, setDone] = useState<number[]>([]), [play, setPlay] = useState(false), moves = useRef(0), busy = useRef(false)
  const faces = useMemo(symTex, []), back = useMemo(backTex, []), cards = useRef<Group>(null!), pos = useMemo(() => Array.from({length: 12}, (_, i) => [(i % 4 - 1.5) * 1.35, (Math.floor(i / 4) - 1) * 1.45] as const), [])
  useFrame((_, dt) => { cards.current.children.forEach((c, i) => { const target = (up.includes(i) || done.includes(i)) ? Math.PI : 0; c.rotation.z += (target - c.rotation.z) * Math.min(1, dt * 12); c.position.y = .96 + Math.sin(Math.min(1, Math.abs(Math.PI - c.rotation.z) / Math.PI) * Math.PI) * .25 * 0 + (done.includes(i) ? Math.sin(performance.now() * .004 + i) * .02 : 0) }) })
  const start = () => countdown('memory', () => { setDeck([...Array(12).keys()].map(i => i % 6).sort(() => Math.random() - .5)); setUp([]); setDone([]); moves.current = 0; setPlay(true); gameLine('Memory \u00b7 0 moves') })
  const flip = (i: number) => () => {
    if (!play || busy.current || up.includes(i) || done.includes(i)) return; sfx('sit')
    const n = [...up, i]; setUp(n)
    if (n.length === 2) { moves.current++; busy.current = true; gameLine('Memory \u00b7 ' + moves.current + ' moves')
      setTimeout(() => { if (deck[n[0]] === deck[n[1]]) { const d = [...done, n[0], n[1]]; setDone(d); sfx('star'); if (d.length === 12) { setPlay(false); gameLine(''); win('memory', moves.current, `All matched in ${moves.current} moves!`, false) } } else sfx('open'); setUp([]); busy.current = false }, 850) }
  }
  useEffect(() => () => gameLine(''), [])
  return <>
    <Stage top="#3a3a55" hor="#8a7a68" sun={[.2, .6, .3]} sunI={.5} cover={.3} fog={[10, 50]} env={.3} hemi={['#c8b8a0', '#4a3a2a', .5]} shadow={16} />
    <Room w={18} d={16} wall="#8a6a8f" floor="#6a4a30" ceil="#3a2a3a" />
    <group position={[0, 0, 0]}><B p={[0, .85, 0]} s={[6.2, .16, 4.6]} c="#2f5a46" /><B p={[0, .93, 0]} s={[5.9, .02, 4.3]} c="#3f7a5a" tex="weave" rep={[3, 2]} />{[[-2.8, -2], [2.8, -2], [-2.8, 2], [2.8, 2]].map(([x, z], i) => <Cy key={i} p={[x, .4, z]} s={[.12, .14, .8, 8]} c="#4a3220" />)}</group>
    <group ref={cards}>{pos.map(([x, z], i) => <group key={i} position={[x, .96, z]}><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .002, 0]}><planeGeometry args={[.8, 1.1]} /><meshStandardMaterial map={back} roughness={.6} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -.002, 0]}><planeGeometry args={[.8, 1.1]} /><meshStandardMaterial map={faces[deck[i]]} roughness={.6} emissive={done.includes(i) ? '#ffd070' : '#000'} emissiveIntensity={.25} /></mesh></group>)}</group>
    {ring(0, 5.6)}<Sign p={[0, 3, -7.8]} text="Memory Room" w={4} bg="#2a1a30" fg="#ffb0d0" />
    <Interactables items={[pad(0, 5.6, 'Shuffle & start', start, 'Flip two cards; match all six pairs in as few moves as you can.'), ...pos.map(([x, z], i) => ({x, z, range: 1.55, hide: () => !play || done.includes(i) || up.includes(i), info: {name: 'Card', desc: 'Flip it over.', label: 'Flip', act: flip(i)}}))]} />
    <Exit to="playhub" at={[0, 0, 7.8]} color="#ffb0d0" name="Back to the Playhouse" desc="Pick another game." style="bloom" />
  </>
}

// ============ Treasure hunt ============
const SPOTS = [
  {x: -22, z: 10, clue: 'Where a lonely palm leans toward the water.'}, {x: 18, z: 14, clue: 'Beneath the big grey boulder on the east shore.'}, {x: 0, z: -8, clue: 'At the heart of the old stone ring.'}, {x: -10, z: -22, clue: 'Behind the wrecked ship\u2019s broken mast.'},
  {x: 24, z: -12, clue: 'Where the tall white lighthouse casts its shadow.'}, {x: -26, z: -6, clue: 'By the striped tent on the western beach.'}, {x: 8, z: 2, clue: 'Where the campfire used to burn.'}, {x: 12, z: -26, clue: 'At the foot of the great stone statue.'},
  {x: -4, z: 18, clue: 'Under the giant spiral shell on the sand.'}, {x: 28, z: 8, clue: 'Beside the three little palms in a row.'},
]
const isl = (x: number, z: number) => Math.max(-1.2, 3.4 * Math.exp(-(x * x + z * z) / 1200) - .5 + (fbm(x * .08, z * .08) - .5) * 1.4 * ss(.3, 1, 3.4 * Math.exp(-(x * x + z * z) / 1200)))
GROUND.treasure = (x, z) => isl(x, z)
export function Treasure() {
  const [round, setRound] = useState<number[]>([]), [found, setFound] = useState(0), [diff, setDiff] = useState(0), [open, setOpen] = useState<number[]>([]), t0 = useRef(0), hintT = useRef(0), play = round.length > 0
  const cur = round[found] !== undefined ? SPOTS[round[found]] : null
  const startGame = (d: number) => () => countdown('treasure', () => { const r = [...Array(SPOTS.length).keys()].sort(() => Math.random() - .5).slice(0, 5); setRound(r); setFound(0); setDiff(d); setOpen([]); t0.current = performance.now(); say('Clue 1: ' + SPOTS[r[0]].clue, 'Treasure Hunt') })
  useFrame((_, dt) => {
    if (!cur) return; hintT.current += dt; if (hintT.current < .5) return; hintT.current = 0
    const d = Math.hypot(me.pos.x - cur.x, me.pos.z - cur.z), warm = d < 6 ? 'Burning hot!' : d < 14 ? 'Warm' : d < 26 ? 'Cool' : 'Cold'
    gameLine(`Treasure ${found + 1}/5 \u00b7 ${Math.round((performance.now() - t0.current) / 1000)}s` + (diff === 1 ? ' \u00b7 ' + warm : '') + (diff === 0 ? ' \u00b7 follow the sparkle' : ''))
  })
  useEffect(() => () => gameLine(''), [])
  const dig = (i: number) => () => {
    if (!cur) { say('Nothing here yet \u2014 start a hunt on the pads by the boat.', 'Dig'); return }
    if (round[found] === i) { sfx('star'); setOpen(o => [...o, i]); const n = found + 1; say(`Treasure! ${n}/5 found.`, 'Treasure Hunt')
      if (n >= 5) { const sec = Math.round((performance.now() - t0.current) / 1000); setRound([]); setFound(0); gameLine(''); win('treasure', sec, `All five treasures in ${sec}s!`, false) } else { setFound(n); setTimeout(() => say('Next clue: ' + SPOTS[round[n]].clue, 'Treasure Hunt'), 1800) } }
    else { sfx('sit'); say('Just sand and a startled crab.', 'Dig') }
  }
  const lm = (i: number) => { const s = SPOTS[i]; return [0, 6, 7].includes(i % 10) && i % 3 === 0 ? <Palm key={i} p={[s.x + 1, isl(s.x, s.z), s.z]} lean={.25} /> : i % 3 === 1 ? <Sp key={i} p={[s.x + 1, isl(s.x, s.z) + .6, s.z]} s={[1.2]} c="#8a867c" scale={[1, .7, 1]} /> : <group key={i} position={[s.x + 1, isl(s.x, s.z), s.z]}><Cy p={[0, 1.2, 0]} s={[.5, .7, 2.4, 8]} c="#c8c0a8" tex="stone" /><Cone p={[0, 2.8, 0]} s={[.8, 1, 8]} c="#b0a890" /></group> }
  return <>
    <Stage top="#3a90e0" hor="#d8f0f0" sun={[.4, .75, .3]} sunI={2} cover={.3} fog={[60, 300]} env={.6} />
    <Sea y={-.7} size={[400, 400]} deep="#0a5a7a" alpha={.85} /><Terrain size={110} seg={110} fn={isl} color={(x, z, h) => h < .1 ? '#d8c690' : h < .9 ? '#e8d8a0' : h < 2 ? '#6a9a48' : '#58884a'} />
    {SPOTS.map((_, i) => lm(i))}{open.map(i => <group key={i} position={[SPOTS[i].x, isl(SPOTS[i].x, SPOTS[i].z), SPOTS[i].z]}><B p={[0, .3, 0]} s={[.9, .6, .6]} c="#8a5a34" tex="planks" /><Sp p={[0, .8, 0]} s={[.35]} c="#ffd36b" e="#ffb020" ei={2} /></group>)}
    {cur && diff === 0 && <mesh position={[cur.x, isl(cur.x, cur.z) + 1.5, cur.z]}><cylinderGeometry args={[.12, .5, 3, 8, 1, true]} /><meshBasicMaterial color="#ffe08a" transparent opacity={.35} depthWrite={false} /></mesh>}
    <group position={[0, isl(0, 30), 30]}><Sp p={[0, .3, 0]} s={[1]} c="#8a4a2a" scale={[1.2, .4, 2.4]} /><Cy p={[0, 2, 0]} s={[.06, .06, 3.4, 6]} c="#5a3a24" /><B p={[0, 3, 0]} s={[2, 1.2, .05]} c="#f4efe2" /></group>
    {[[-4, 27], [0, 27], [4, 27]].map(([x, z], i) => <group key={i}>{ring(x, z, ['#80e090', '#ffd070', '#ff8a70'][i])}<Sign p={[x, 2.2, z]} text={['Easy', 'Medium', 'Hard'][i]} w={1.8} bg="#101820" fg={['#80e090', '#ffd070', '#ff8a70'][i]} /></group>)}
    <Interactables items={[...[0, 1, 2].map(d => pad([-4, 0, 4][d], 27, `Treasure hunt \u00b7 ${['Easy', 'Medium', 'Hard'][d]}`, startGame(d), ['A sparkle marks the spot.', 'You get warmer/colder hints.', 'Only the clue. Good luck.'][d])), ...SPOTS.map((s, i) => ({x: s.x, z: s.z, range: 2.6, info: {name: 'Suspicious spot', desc: 'The sand looks soft here.', label: 'Dig', act: dig(i)}})), {x: 0, z: 29, range: 1, info: {name: 'Clue', desc: cur ? cur.clue : 'Pick a difficulty to start.', label: 'Re-read clue', act: () => say(cur ? 'Clue: ' + cur.clue : 'Pick a difficulty first.', 'Treasure Hunt')}}]} />
    <Exit to="playhub" at={[0, isl(0, 36) + .2, 36]} color="#ffd070" name="Back to the Playhouse" desc="Pick another game." style="dissolve" />
  </>
}

// ============ Puzzle chamber ============
const PC = ['#e8453a', '#4a8ad8', '#4aa05a', '#f3c56b']
export function Puzzle() {
  const [rot, setRot] = useState([0, 1, 2]), [req] = useState(() => [0, 1, 2].map(() => Math.floor(Math.random() * 4))), [s1, setS1] = useState(false), [seq] = useState(() => [0, 1, 2, 3].map(() => Math.floor(Math.random() * 4))), [lit, setLit] = useState(-1), [prog, setProg] = useState(0), [s2, setS2] = useState(false), solved1 = useRef(false), cool = useRef(0), pg = useRef(0), door = useRef<Group>(null!), chest = useRef<Group>(null!), showing = useRef(false), alive = useAlive('puzzle')
  COLL.puzzle = () => solved1.current ? [] : [[-12, -4.3, 12, -3.6]]
  useFrame((_, dt) => {
    door.current.position.y += ((s1 ? 5 : 0) - door.current.position.y) * Math.min(1, dt * 2); chest.current.rotation.x += ((s2 ? -1.8 : 0) - chest.current.rotation.x) * Math.min(1, dt * 4); cool.current -= dt
    if (s1 && !s2 && !showing.current && cool.current <= 0) { PLATES.forEach(([x, z], i) => { if (Math.hypot(me.pos.x - x, me.pos.z - z) < .9) { cool.current = .6; sfx('catch'); setLit(i); setTimeout(() => setLit(-1), 300); if (seq[pg.current] === i) { pg.current++; setProg(pg.current); if (pg.current >= seq.length) { setS2(true); sfx('star'); gameLine(''); win('puzzle', 1, 'The chest swings open. You solved it!') } } else { pg.current = 0; setProg(0); say('Wrong plate \u2014 watch the lights again.', 'Puzzle'); showSeq() } } }) }
  })
  const showSeq = () => { showing.current = true; seq.forEach((p, k) => { setTimeout(() => { if (!alive()) return; setLit(p); sfx('catch') }, 600 + k * 750); setTimeout(() => setLit(-1), 600 + k * 750 + 450) }); setTimeout(() => { showing.current = false }, 600 + seq.length * 750) }
  const turn = (i: number) => () => { sfx('sit'); setRot(r => { const n = [...r]; n[i] = (n[i] + 1) % 4; const ok = n.every((v, k) => (v % 4) === req[k]); if (ok && !solved1.current) { solved1.current = true; setS1(true); sfx('star'); say('Click... the great door rumbles open.', 'Puzzle'); setTimeout(showSeq, 1800) } return n }) }
  useEffect(() => { gameLine('Puzzle \u00b7 match the statues to the mural'); return () => gameLine('') }, [])
  useEffect(() => { if (s1) gameLine(s2 ? '' : 'Puzzle \u00b7 repeat the light sequence (' + prog + '/' + seq.length + ')') }, [s1, s2, prog])
  const PLATES: number[][] = [[-3, -10], [-1, -8], [1, -8], [3, -10]]
  return <>
    <Stage top="#1a1a30" hor="#3a3050" sun={[.2, .6, .3]} sunI={.3} night={.6} cover={.2} fog={[8, 40]} env={.25} hemi={['#8a80c0', '#201830', .45]} shadow={16} />
    <Room w={24} d={26} h={6} wall="#6a6a80" floor="#4a4a58" ceil="#2a2a38" lit={false} /><pointLight position={[0, 5, 5]} intensity={18} color="#c8b8ff" distance={30} /><pointLight position={[0, 5, -10]} intensity={s1 ? 22 : 4} color="#ffd9a0" distance={26} />
    <group ref={door} position={[0, 0, -4]}><B p={[0, 2.5, 0]} s={[4, 5, .8]} c="#8a8aa0" tex="stone" rep={[2, 2]} /></group>{[-7, 7].map(x => <B key={x} p={[x, 3, -4]} s={[10, 6, .8]} c="#6a6a80" tex="stone" rep={[3, 2]} />)}
    {[0, 1, 2].map(i => <group key={i} position={[-5 + i * 5, 0, 2]}><Cy p={[0, .4, 0]} s={[.9, 1, .8, 8]} c="#6a6a78" tex="stone" /><group rotation={[0, rot[i] * Math.PI / 2, 0]}><Cy p={[0, 1.8, 0]} s={[.55, .6, 2, 10]} c="#b0b0c0" tex="stone" /><Sp p={[0, 3.1, 0]} s={[.5]} c="#c8c8d8" />{[0, 1, 2, 3].map(k => <B key={k} p={[Math.sin(k * 1.5708) * .62, 1.9, Math.cos(k * 1.5708) * .62]} r={[0, k * 1.5708, 0]} s={[.5, .5, .08]} c={PC[k]} e={PC[k]} ei={.8} />)}</group></group>)}
    <group position={[0, 3.6, -12.8]}>{req.map((c, i) => <B key={i} p={[-2 + i * 2, 0, 0]} s={[1.4, 1.4, .15]} c={PC[c]} e={PC[c]} ei={1.2} />)}<Sign p={[0, 1.7, .05]} text="Face the colour you see" w={5} bg="#15152a" fg="#b0a0ff" /></group>
    {PLATES.map(([x, z], i) => <group key={i} position={[x, .06, z]}><Cy s={[.8, .8, .12, 16]} c={PC[i]} e={PC[i]} ei={lit === i ? 4 : .25} /></group>)}
    <group position={[0, 0, -11.5]}><B p={[0, .4, 0]} s={[1.2, .8, .8]} c="#8a5a34" tex="planks" /><group ref={chest} position={[0, .8, -.4]}><B p={[0, .15, .4]} s={[1.24, .3, .84]} c="#8a5a34" tex="planks" /></group>{s2 && <Sp p={[0, 1.2, 0]} s={[.3]} c="#ffd36b" e="#ffb020" ei={3} />}</group>
    <Interactables items={[...[0, 1, 2].map(i => ({x: -5 + i * 5, z: 2, range: 1.8, info: {name: 'Statue', desc: 'It turns on its pedestal.', label: 'Turn it', act: turn(i)}})), {x: 0, z: -2, range: 1.5, hide: () => !s1 || s2, info: {name: 'Plates', desc: 'Remember the lights.', label: 'Show sequence', act: showSeq}}]} />
    <Exit to="playhub" at={[0, 0, 12.8]} color="#b0a0ff" name="Back to the Playhouse" desc="Pick another game." style="dissolve" />
  </>
}
