import {useEffect, useMemo, useRef, useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {Group} from 'three'
import {Stage, Exit, Flat, Sea, B, Cy, Sp, Cone, Lamp, Tree, Pine, Room, Sign, signTex, M, V3} from './kit'
import {Interactables, Glows} from '../world/Props'
import {Terrain, sit, photo, act, Twinkle, Falling} from './helpers'
import {GROUND, COLL} from './meta'
import {rand} from '../math'
import {useStore, say, win} from '../store'
import {me} from '../Player'
import {pud} from '../Pudding'
import {sfx} from '../audio'
import {LETTERS, MEMORIES, GIFTS, MESSAGES, SURPRISE} from '../content'

const showLetter = (title: string, text: string) => { sfx('page'); useStore.getState().set({letter: {title, text}}) }

// ============ Pudding's Home ============
const SOFA = ['#c8574a', '#4a7ac8', '#5a9a6a'], RUG = ['#c8a070', '#7a8ee0', '#8ac08a'], TABLE = ['#8a5a34', '#e8d8b8', '#3a3a42'], BED = ['#e8a0b0', '#8ab8e0', '#f0d080'], LAMPC = ['#ffcf90', '#bfe0ff', '#ffa0d0'], PLANT = ['#3f7a45', '#6a9a30', '#b04a6a'], LIGHT = [['#ffd9a0', 1], ['#cfe4ff', .85], ['#8a7ac8', .45]] as const
const NAMES = ['Sofa', 'Rug', 'Coffee table', 'Bed', 'Lamp', 'Plant']
const DECOR = ['plushie', 'picture', 'vase', 'candle', 'lantern', 'books']
export function Home() {
  const cfg = useStore(s => s.homeCfg), decor = useStore(s => s.decor), [door, setDoor] = useState(false), [tuck, setTuck] = useState(false), dr = useRef<Group>(null!), set = useStore.getState().set
  const c = (k: string) => cfg[k] || 0, light = c('light'), L = LIGHT[light]
  COLL.home = () => [[-9.2, -8.2, -3.2, -7.4], [-3.4, -8, -3, -2.2], [-3.4, -.6, -3, 5.9], [3, -8, 3.4, -2.2], [3, -.6, 3.4, 5.9], [-9, 5.7, -1.3, 6.3], [1.3, 5.7, 9, 6.3], ...(door ? [] : [[-1.3, 5.7, 1.3, 6.3]]), [-8, -7.6, -5, -4.4], [-1.8, -.6, 1.8, 1.4]]
  useFrame((_, dt) => { dr.current.rotation.y += ((door ? -1.7 : 0) - dr.current.rotation.y) * Math.min(1, dt * 5) })
  useEffect(() => () => { pud.override = null }, [])
  const cycle = (k: string, label: string) => () => { set({homeCfg: {...useStore.getState().homeCfg, [k]: (c(k) + 1) % 3}}); sfx('open'); say(label + ' changed.', 'Home') }
  const place = () => { const d = useStore.getState().decor; if (d.length >= 16) { say('The house is full of decorations!', 'Home'); return } set({decor: [...d, [me.pos.x, me.pos.z, d.length % 6]]}); sfx('star'); say('Placed a ' + DECOR[d.length % 6] + '.', 'Home') }
  const bed = () => { if (!tuck) { pud.override = {x: -6.5, z: -6, hidden: false, sleep: true}; setTuck(true); set({homeCfg: {...useStore.getState().homeCfg, light: 2}}); sfx('pet'); say('Pudding curls up. Zzz\u2026', 'Home') } else { pud.override = null; setTuck(false); set({homeCfg: {...useStore.getState().homeCfg, light: 0}}); say('Good morning!', 'Pudding') } }
  const win2 = (x: number, z: number, r = 0) => <group position={[x, 2.6, z]} rotation={[0, r, 0]}><B s={[2.2, 1.6, .1]} c="#5a3a24" /><mesh position={[0, 0, .06]}><planeGeometry args={[1.9, 1.3]} /><meshBasicMaterial color={light === 2 ? '#2a2a5a' : '#bfe0ff'} /></mesh></group>
  return <>
    <Stage top="#6ab0f0" hor="#ffe8c8" sun={[.4, .7, .3]} sunI={light === 2 ? .4 : 1.5} fog={[30, 160]} env={.5} night={light === 2 ? .6 : 0} hemi={['#fff0d8', '#6a5a4a', light === 2 ? .25 : .7]} />
    <Flat size={[60, 60]} c="#58a04a" rep={16} /><Flat size={[19, 15]} c="#b08858" tex="planks" rep={6} y={.02} p={[0, -1.5]} />
    {[[0, -8.6, 19.4, .4], [-9.4, -1.5, .4, 14.6], [9.4, -1.5, .4, 14.6]].map(([x, z, w, d], i) => <B key={i} p={[x, 2.2, z]} s={[w, 4.4, d]} c="#ead8b8" tex="plaster" rep={[w / 3, 1.4]} />)}
    <B p={[-5.3, 2.2, 6]} s={[8.2, 4.4, .4]} c="#ead8b8" tex="plaster" /><B p={[5.3, 2.2, 6]} s={[8.2, 4.4, .4]} c="#ead8b8" tex="plaster" /><B p={[0, 3.9, 6]} s={[2.6, 1, .4]} c="#ead8b8" /><B p={[0, 4.55, -1.5]} s={[19.4, .2, 15.2]} c="#a06a40" tex="planks" rep={[6, 5]} />
    {[-3.2, 3.2].map(x => <group key={x}><B p={[x, 2.2, -5.1]} s={[.3, 4.4, 5.8]} c="#ead8b8" /><B p={[x, 2.2, 2.7]} s={[.3, 4.4, 6.2]} c="#ead8b8" /><B p={[x, 3.9, -.5]} s={[.3, 1, 2.2]} c="#ead8b8" /></group>)}
    <group position={[1.2, 0, 6]}><group ref={dr}><B p={[-1.2, 1.5, 0]} s={[2.4, 3, .12]} c="#8a4a1a" tex="planks" /><Sp p={[-.4, 1.4, .12]} s={[.07]} c="#e8c050" me={.8} /></group></group>
    {win2(-6, -8.4)}{win2(6, -8.4)}{win2(-9.2, -2, Math.PI / 2)}{win2(9.2, -2, -Math.PI / 2)}
    <pointLight position={[0, 3.6, -2]} color={L[0]} intensity={14 * L[1]} distance={16} /><pointLight position={[-6, 3, -5]} color={L[0]} intensity={8 * L[1]} distance={9} /><pointLight position={[6, 3, -5]} color={L[0]} intensity={8 * L[1]} distance={9} />
    {/* living room */}
    <group position={[0, 0, 3]}><B p={[0, .04, -2.5]} s={[4.4, .05, 3.4]} c={RUG[c('rug')]} tex="weave" rep={[2, 2]} /><B p={[0, .5, .6]} s={[3.4, .8, 1.1]} c={SOFA[c('sofa')]} ro={.95} /><B p={[0, 1, 1.05]} s={[3.4, .9, .35]} c={SOFA[c('sofa')]} ro={.95} />{[-1.7, 1.7].map(x => <B key={x} p={[x, .7, .6]} s={[.3, 1.1, 1.1]} c={SOFA[c('sofa')]} ro={.95} />)}
      {c('table') === 1 ? <Cy p={[0, .4, -2.4]} s={[.8, .8, .07, 22]} c={TABLE[1]} /> : <B p={[0, .4, -2.4]} s={[1.5, .07, .9]} c={TABLE[c('table')]} tex="planks" />}<Cy p={[0, .2, -2.4]} s={[.07, .09, .4, 6]} c="#333" /></group>
    {/* bedroom */}
    <group position={[-6.5, 0, -6]}><B p={[0, .3, 0]} s={[2.6, .5, 3.4]} c="#7a5a3a" tex="planks" /><B p={[0, .62, .1]} s={[2.4, .3, 3]} c={BED[c('bed')]} ro={1} /><B p={[0, .85, -1.3]} s={[1.6, .22, .7]} c="#fff" ro={1} /><B p={[0, 1.2, -1.75]} s={[2.6, 1.4, .12]} c="#7a5a3a" tex="planks" /></group>
    <Interactables items={[{x: -6.5, z: -3.6, range: 2.3, info: {name: 'Bed', desc: tuck ? 'Pudding is fast asleep.' : 'Tuck Pudding in.', label: tuck ? 'Wake Pudding' : 'Tuck Pudding in', act: bed}}]} />
    {/* kitchen / food area */}
    <group position={[6.3, 0, -6.5]}><B p={[0, .55, 0]} s={[3.2, 1.1, 1]} c="#e8e0d0" tex="stone" /><B p={[0, 1.15, 0]} s={[3.3, .08, 1.1]} c="#8a6a48" tex="planks" /><B p={[1.9, 1.2, 1]} s={[.9, 2.4, .8]} c="#f0f4f8" me={.3} ro={.3} /></group>
    <group position={[5, 0, -3.5]}><Cy p={[0, .08, 0]} s={[.3, .24, .16, 16]} c="#e86a8a" /><Cy p={[0, .14, 0]} s={[.24, .24, .03, 16]} c="#c88a50" /></group>
    {/* play area */}
    <group position={[-6.5, 0, 1.5]}><B p={[0, .35, 0]} s={[1.4, .7, .9]} c="#e8a830" tex="planks" /><Sp p={[-.3, .85, 0]} s={[.22]} c="#e8453a" /><B p={[.3, .85, 0]} s={[.3, .3, .3]} c="#4a8ad8" r={[.3, .3, 0]} /></group>
    <group position={[-8.9, 0, 3.5]}><B p={[0, 1.2, 0]} s={[.4, 2.4, 2.2]} c="#6a4a30" tex="planks" />{[.5, 1.1, 1.7].map(y => <Sp key={y} p={[.28, y, ((y * 7) % 1) - .4]} s={[.16]} c={['#ffd36b', '#ff9ac8', '#7ab8ff'][Math.floor(y * 2) % 3]} />)}</group>
    {/* lamp, plant, switch, mirror */}
    <Lamp p={[3.3, 0, -1.2]} h={1.8} c={LAMPC[c('lamp')]} i={3} />
    <group position={[7.5, 0, 3.5]}><Cy p={[0, .35, 0]} s={[.4, .3, .7, 12]} c="#9a5a3a" />{[0, 1, 2, 3, 4].map(i => <Sp key={i} p={[Math.cos(i * 1.26) * .2, 1 + i * .05, Math.sin(i * 1.26) * .2]} s={[.3]} c={PLANT[c('plant')]} scale={[.5, 1.4, .5]} />)}</group>
    <B p={[-1.8, 1.3, -8.3]} s={[.25, .35, .06]} c="#f4efe2" /><B p={[1.5, 2.1, -8.3]} s={[1.4, 2.4, .08]} c="#c8e0e8" me={.9} ro={.1} /><B p={[1.5, 2.1, -8.35]} s={[1.6, 2.6, .05]} c="#c9a24a" />
    {decor.map(([x, z, t], i) => <group key={i} position={[x, 0, z]}>{t === 0 && <><Sp p={[0, .25, 0]} s={[.25]} c="#f0b0c8" scale={[1, 1.1, 1]} /><Sp p={[-.15, .5, 0]} s={[.1]} c="#f0b0c8" /><Sp p={[.15, .5, 0]} s={[.1]} c="#f0b0c8" /></>}{t === 1 && <B p={[0, .7, 0]} s={[.7, .9, .06]} c="#a0c8e8" />}{t === 2 && <><Cy p={[0, .25, 0]} s={[.14, .1, .5, 10]} c="#7a8ee0" /><Sp p={[0, .6, 0]} s={[.2]} c="#e86a8a" /></>}{t === 3 && <><Cy p={[0, .2, 0]} s={[.07, .07, .4, 8]} c="#f4efe2" /><Sp p={[0, .45, 0]} s={[.04]} c="#fff0c0" e="#ffb050" ei={4} /></>}{t === 4 && <><Cy p={[0, .25, 0]} s={[.14, .14, .5, 8]} c="#c9a24a" e="#ffb050" ei={1.5} /></>}{t === 5 && [0, 1, 2].map(k => <B key={k} p={[0, .08 + k * .16, 0]} s={[.5, .14, .35]} c={['#8a3a3a', '#3a6a8a', '#c9a24a'][k]} />)}</group>)}
    {/* garden */}
    <B p={[0, .02, 12]} s={[18, .02, 12]} c="#6aa85a" cast={false} />{[-8, 8].map(x => <B key={x} p={[x, .6, 12]} s={[.15, 1.2, 12]} c="#f4efe2" tex="planks" />)}<B p={[0, .6, 18]} s={[16, 1.2, .15]} c="#f4efe2" tex="planks" />
    {[[-5, 10], [5, 10], [-5, 15], [5, 15]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><B p={[0, .2, 0]} s={[3, .4, 1.6]} c="#5a3a24" tex="planks" />{Array.from({length: 6}, (_, k) => <Sp key={k} p={[-1.2 + k * .5, .6, 0]} s={[.14]} c={['#e86a8a', '#f3c56b', '#fff', '#b98aee', '#ff9a5a', '#7fb4f0'][(k + i) % 6]} />)}</group>)}
    <Tree p={[0, 0, 16]} s={1.5} c="#4f8a45" /><group position={[7, 0, 15]}><Cy p={[-1, 1.4, 0]} s={[.07, .07, 2.8, 6]} c="#5a3a24" /><Cy p={[1, 1.4, 0]} s={[.07, .07, 2.8, 6]} c="#5a3a24" /><B p={[0, 2.8, 0]} s={[2.2, .1, .1]} c="#5a3a24" /><B p={[0, .7, 0]} s={[.8, .08, .4]} c="#e8a830" /></group>
    <Interactables items={[
      ...[['sofa', 0, 3.6, 3.5], ['rug', 1, -.4, 3], ['table', 2, 0, .6], ['lamp', 4, 3.3, -1.2], ['plant', 5, 7.5, 3.5]].map(([k, n, x, z]) => ({x: x as number, z: z as number, range: 2.2, info: {name: NAMES[n as number], desc: 'Tap to try a different style.', label: 'Change style', act: cycle(k as string, NAMES[n as number])}})),
      {x: -6.5, z: -3.4, range: 3, info: {name: 'Bed', desc: 'Change the bedspread.', label: 'Tuck Pudding in', act: bed, label2: 'Change bedspread', act2: cycle('bed', 'Bedspread')}},
      {x: 1.5, z: -7.6, range: 1.8, info: {name: 'Mirror', desc: 'Try on accessories.', label: 'Open wardrobe', act: () => { set({menu: true}); sfx('open') }}},
      {x: -1.8, z: -7.6, range: 1.6, info: {name: 'Light switch', desc: 'Warm \u00b7 cool \u00b7 night.', label: 'Switch lights', act: cycle('light', 'Lighting')}},
      {x: 5, z: -3.5, range: 1.8, info: {name: 'Food bowl', desc: 'Pudding is hungry.', label: 'Fill the bowl', act: () => { dispatchEvent(new Event('pw-treat')); say('Pudding trots over and crunches happily.', 'Home') }}},
      {x: -6.5, z: 1.5, range: 1.8, info: {name: 'Toy box', desc: 'Balls, blocks and a squeaky star.', label: 'Throw a ball', act: () => { dispatchEvent(new Event('pw-ball')) }}},
      {x: 6, z: 2.2, range: 2.2, info: {name: 'Decoration box', desc: decor.length + '/16 placed', label: 'Place a decoration', act: place, label2: 'Clear all', act2: () => { set({decor: []}); sfx('sit') }}},
      {x: 0, z: 5.2, range: 1.6, info: {name: 'Garden door', desc: door ? 'It is open.' : 'It leads to the garden.', label: door ? 'Close door' : 'Open door', act: () => { setDoor(d => !d); sfx('open') }}},
      sit(0, 3.9, .55, Math.PI, 'Sofa', 'Pudding hops up beside you.', 2), photo(0, 14, 3),
    ]} />
    <Exit to="world" at={[0, 0, 20]} rot={Math.PI} color="#ffd37a" name="Back to the village" desc="Step outside." style="bloom" />
  </>
}

// ============ Little Things House ============
const FLOWER_T = ['#e86a8a', '#f3c56b', '#fff', '#b98aee', '#ff9a5a', '#7fb4f0']
export function Little() {
  const gifts = useStore(s => s.gifts), flowers = useStore(s => s.flowers), mynotes = useStore(s => s.mynotes), [pop, setPop] = useState(-1), li = useRef(0), set = useStore.getState().set, lids = useRef<Group>(null!), chest = useRef<Group>(null!)
  const all = gifts.length >= GIFTS.length, opened = useStore(s => s.trophies.includes('surprise'))
  useFrame((_, dt) => { lids.current.children.forEach((l, i) => { l.rotation.x += ((gifts.includes(i) ? -1.7 : 0) - l.rotation.x) * Math.min(1, dt * 5) }); chest.current.rotation.x += ((opened ? -1.8 : 0) - chest.current.rotation.x) * Math.min(1, dt * 4) })
  const openGift = (i: number) => () => { const g = useStore.getState().gifts; if (!g.includes(i)) set({gifts: [...g, i]}); setPop(i); setTimeout(() => setPop(-1), 2500); showLetter(GIFTS[i].title, GIFTS[i].text); sfx('star') }
  const plant = (i: number) => () => { const f = useStore.getState().flowers, cur = f.find(x => x[0] === i); set({flowers: cur ? f.map(x => x[0] === i ? [i, (x[1] + 1) % 6] : x) : [...f, [i, Math.floor(Math.random() * 6)]]}); sfx('catch'); say('You plant a flower. It grows a little while you watch.', 'Garden') }
  const write = () => { const t = window.prompt('Write a little note for the cork board (max 80 characters):'); if (t && t.trim()) { set({mynotes: [...useStore.getState().mynotes, t.trim().slice(0, 80)].slice(-8)}); sfx('page'); say('Pinned to the board.', 'Notes') } }
  const plots = Array.from({length: 8}, (_, i) => [10 + (i % 4) * 2.2, 4 + Math.floor(i / 4) * 2.4] as const)
  const noteTex = useMemo(() => mynotes.map(t => signTex(t, '#f6e8a8', '#4a3a20', 256, 128)), [mynotes])
  return <>
    <Stage top="#7ab0e0" hor="#ffe6d0" sun={[.3, .6, .4]} sunI={.9} fog={[30, 160]} env={.5} hemi={['#fff0d8', '#6a5a4a', .8]} shadow={22} />
    <Room w={36} d={24} h={6} wall="#f0d8d8" floor="#b89870" ceil="#e8d4c0" /><pointLight position={[-10, 4, -6]} intensity={12} color="#ffd9a0" distance={18} /><pointLight position={[11, 4, -6]} intensity={12} color="#ffd9a0" distance={18} /><pointLight position={[0, 4, 6]} intensity={12} color="#ffd9a0" distance={20} />
    <Sign p={[0, 5, -11.7]} text="Little Things" w={6} bg="#4a2a3a" fg="#ffc0d8" />
    {/* letter-writing room */}
    <group position={[-12, 0, -8]}><B p={[0, .75, 0]} s={[3, .1, 1.5]} c="#7a5a3a" tex="planks" />{[[-1.3, -.6], [1.3, -.6], [-1.3, .6], [1.3, .6]].map(([x, z], i) => <Cy key={i} p={[x, .37, z]} s={[.06, .06, .74, 6]} c="#4a3220" />)}<B p={[.2, .82, 0]} s={[.7, .01, .5]} c="#f4ecd6" r={[0, .3, 0]} /><Cy p={[-.8, 1.1, -.3]} r={[0, 0, .6]} s={[.01, .02, .7, 5]} c="#ffd36b" /><Sp p={[-.7, .9, .3]} s={[.07]} c="#fff0c0" e="#ffb050" ei={3} /><B p={[0, .4, 1.4]} s={[.8, .06, .8]} c="#6a3a4a" /></group>
    {/* wall of memories */}
    <B p={[0, 3, -11.85]} s={[13, 3.6, .1]} c="#d8b890" tex="planks" rep={[4, 1]} />
    {MEMORIES.map((m, i) => <group key={i} position={[-5.1 + i * 2.55, 3.2, -11.75]}><B s={[1.9, 1.5, .1]} c="#5a3a24" /><B p={[0, 0, .06]} s={[1.6, 1.2, .02]} c={m.color} e={m.color} ei={.15} /><Sp p={[0, .1, .1]} s={[.3]} c="#fff" op={.7} scale={[1, 1, .1]} /></group>)}
    {noteTex.map((t, i) => <mesh key={i} position={[-5.6 + (i % 4) * 1.5, 1.6 + Math.floor(i / 4) * .8 * -1 + .5, -11.75]} rotation={[0, 0, ((i * 37) % 7 - 3) * .03]}><planeGeometry args={[1.2, .6]} /><meshBasicMaterial map={t} /></mesh>)}
    {/* gifts */}
    <group position={[12, 0, -8]}><B p={[0, .55, 0]} s={[7.4, 1.1, 1.8]} c="#e8d8c8" tex="plaster" /><group ref={lids}>{GIFTS.map((g, i) => <group key={i} position={[-2.7 + i * 1.8, 1.1, 0]}><B p={[0, .35, 0]} s={[.9, .7, .9]} c={g.color} /><B p={[0, .35, 0]} s={[.14, .72, .92]} c="#f8f0d8" /><group position={[0, .7, -.45]}><B p={[0, .08, .45]} s={[.96, .16, .96]} c={g.color} /><B p={[0, .09, .45]} s={[.14, .17, .98]} c="#f8f0d8" /></group>{gifts.includes(i) && <Sp p={[0, 1.3, 0]} s={[.18]} c="#ffd36b" e="#ffb020" ei={2} />}</group>)}</group></group>
    {pop >= 0 && <group position={[12 - 2.7 + pop * 1.8, 1.8, -8]}><Falling n={80} color="#ffd36b" size={.2} speed={-.6} drift={.4} h={3} area={2} /></group>}
    {/* message room */}
    {MESSAGES.map((m, i) => <group key={i} position={[-12 + Math.cos(i * 1.26) * 2.6, 2.4 + Math.sin(i * 2) * .3, 5 + Math.sin(i * 1.26) * 2.6]}><Cy p={[0, 1.6, 0]} s={[.008, .008, 3, 4]} c="#aaa" /><B s={[.9, .55, .04]} c="#fff6d8" e="#ffd070" ei={.6} r={[0, i, 0]} /></group>)}
    <Glows pts={MESSAGES.map((m, i) => [-12 + Math.cos(i * 1.26) * 2.6, 2.4 + Math.sin(i * 2) * .3, 5 + Math.sin(i * 1.26) * 2.6])} size={2.5} max={.8} color="#ffd070" />
    {/* flower garden */}
    <B p={[14, .02, 6.2]} s={[10.5, .04, 7]} c="#6a4a30" tex="ground" rep={[3, 2]} />{plots.map(([x, z], i) => { const f = flowers.find(q => q[0] === i); return <group key={i} position={[x, .05, z]}><B p={[0, .08, 0]} s={[1.6, .16, 1.6]} c="#4a3220" />{f && <group scale={1}><Cy p={[0, .5, 0]} s={[.02, .03, .8, 5]} c="#3f7a3d" /><Sp p={[0, .95, 0]} s={[.28]} c={FLOWER_T[f[1]]} scale={[1, .6, 1]} /><Sp p={[0, 1, 0]} s={[.1]} c="#ffd36b" /></group>}</group> })}
    {/* surprise chest */}
    <group position={[0, 0, -3]}><Cy p={[0, .3, 0]} s={[1.1, 1.3, .6, 20]} c="#d8cfc0" tex="stone" /><B p={[0, .9, 0]} s={[1.4, .6, .9]} c={all ? '#e8b830' : '#6a5a4a'} me={all ? .8 : 0} /><group ref={chest} position={[0, 1.2, -.45]}><B p={[0, .15, .45]} s={[1.44, .3, .94]} c={all ? '#e8b830' : '#6a5a4a'} me={all ? .8 : 0} /></group>{all && !opened && <Sp p={[0, 1.8, 0]} s={[.2]} c="#fff" e="#ffd070" ei={4} />}</group>
    <Interactables items={[
      {x: -12, z: -7, range: 2.4, info: {name: 'Writing desk', desc: 'A drawer of letters and a quill.', label: 'Read a letter', act: () => { const l = LETTERS[li.current++ % LETTERS.length]; showLetter(l.title, l.text) }, label2: 'Pin a note', act2: write}},
      ...MEMORIES.map((m, i) => ({x: -5.1 + i * 2.55, z: -10.4, range: 1.6, info: {name: m.title, desc: 'A framed memory.', label: 'Look closer', act: () => showLetter(m.title, m.text)}})),
      ...GIFTS.map((g, i) => ({x: 12 - 2.7 + i * 1.8, z: -6.4, range: 1.3, info: {name: g.title, desc: gifts.includes(i) ? 'Already opened \u2014 read it again?' : 'A wrapped gift with a card.', label: gifts.includes(i) ? 'Read again' : 'Open', act: openGift(i)}})),
      {x: -12, z: 5, range: 3.4, info: {name: 'Message room', desc: 'Little cards hang in the air.', label: 'Read a message', act: () => { sfx('page'); say(MESSAGES[Math.floor(Math.random() * MESSAGES.length)], 'Message') }}},
      ...plots.map(([x, z], i) => ({x, z, range: 1.3, info: {name: 'Garden plot', desc: flowers.find(f => f[0] === i) ? 'Change the flower.' : 'Rich soil, waiting.', label: flowers.find(f => f[0] === i) ? 'Replant' : 'Plant a flower', act: plant(i)}})),
      {x: 0, z: -2, range: 1.8, info: {name: 'Surprise chest', desc: all ? 'It is unlocked!' : `Open every gift first (${gifts.length}/${GIFTS.length}).`, label: all ? 'Open' : 'Locked', act: () => { if (!all) { say('It will open once every gift has been opened.', 'Chest'); sfx('sit'); return } const s = useStore.getState(); if (!s.trophies.includes('surprise')) set({trophies: [...s.trophies, 'surprise']}); showLetter(SURPRISE.title, SURPRISE.text); sfx('star') }}},
      sit(-9, -6, .45, Math.PI, 'Reading nook', 'A blanket and a view of the garden.', 1.4), photo(0, 3, 3),
    ]} />
    <Exit to="world" at={[0, 0, 11.8]} rot={Math.PI} color="#ff9ac8" name="Back to the village" desc="Step outside." style="bloom" />
  </>
}

// ============ Dream Portal (floating islands, unlocked by collecting crystals) ============
const ISL = [
  {x: 0, z: 0, r: 13, y: 0, need: 0, n: 'Heart Isle'}, {x: 32, z: -6, r: 9, y: 3, need: 1, n: 'Ancient Ruins'}, {x: -30, z: -12, r: 9, y: 5, need: 3, n: 'Hidden Garden'}, {x: 6, z: -38, r: 10, y: 8, need: 5, n: 'Glow Forest'}, {x: -24, z: 28, r: 9, y: 2, need: 8, n: 'Waterfall Isle'}, {x: 30, z: 28, r: 9, y: 6, need: 11, n: 'Star Observatory'},
]
const CRYS = [[8, 6], [-6, 8], [30, -4], [34, -9], [-30, -10], [-33, -14], [4, -36], [10, -40], [0, -34], [-24, 27], [-20, 31], [28, 28], [33, 24], [-12, -4]]
let UNL = 1
const bridgeOf = (i: number) => { const a = ISL[0], b = ISL[i], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) - a.r - b.r + 3; const ux = dx / Math.hypot(dx, dz), uz = dz / Math.hypot(dx, dz); return {sx: a.x + ux * (a.r - 1.5), sz: a.z + uz * (a.r - 1.5), ux, uz, L: L + 0, y0: a.y, y1: b.y} }
GROUND.dream = (x, z, y) => { let best = -100; ISL.forEach((s, i) => { if (i < UNL && Math.hypot(x - s.x, z - s.z) < s.r && s.y <= y && s.y > best) best = s.y })
  for (let i = 1; i < ISL.length; i++) { if (i >= UNL) continue; const b = bridgeOf(i), px = x - b.sx, pz = z - b.sz, al = px * b.ux + pz * b.uz, cr = Math.abs(-px * b.uz + pz * b.ux); if (al > 0 && al < b.L && cr < 1.3) { const t = al / b.L, yy = b.y0 + (b.y1 - b.y0) * t; if (yy <= y && yy > best) best = yy } } return best }
export function Dream() {
  const got = useStore(s => s.crystals), set = useStore.getState().set, unl = ISL.filter(s => got.length >= s.need).length; UNL = Math.max(1, unl)
  const spin = useRef<Group>(null!)
  useFrame(({clock}) => { const t = clock.elapsedTime; spin.current.children.forEach((c, i) => { c.rotation.y = t * 1.4; c.position.y = ((CRYS[i] && ISL.find(s => Math.hypot(CRYS[i][0] - s.x, CRYS[i][1] - s.z) < s.r)?.y) || 0) + 1.4 + Math.sin(t * 2 + i) * .2; c.visible = !got.includes(i) })
    CRYS.forEach(([x, z], i) => { if (!got.includes(i) && Math.hypot(me.pos.x - x, me.pos.z - z) < 1.6 && Math.abs(me.pos.y - (spin.current.children[i].position.y - 1.4)) < 3) { const n = [...useStore.getState().crystals, i]; set({crystals: n}); sfx('star'); const nu = ISL.filter(s => n.length >= s.need).length; say(`Crystal ${n.length}/${CRYS.length}` + (nu > UNL ? ` \u2014 a new bridge shimmers to ${ISL[nu - 1].n}!` : ''), 'Dream') } }) })
  useEffect(() => { if (got.length >= 1) say(`${got.length}/${CRYS.length} crystals. ${got.length >= ISL[ISL.length - 1].need ? 'Every island is open.' : 'Find more to unlock the next bridge.'}`, 'Dream') }, [])
  return <>
    <Stage top="#1a1048" hor="#8a4a9a" sun={[.2, .2, -.8]} sunCol="#ffb0e0" sunI={1.2} night={.5} cover={.3} cloud="#d8a0e8" fog={[40, 320]} fogC="#5a3a80" stars env={.5} hemi={['#9a8ae8', '#3a2a60', .8]} shadow={40} />
    <Sea y={-24} size={[900, 900]} deep="#2a1a5a" alpha={.5} />{[[-20, -12, 10], [24, -28, 14], [-40, 20, 12], [38, 10, 12], [0, 24, 10], [10, -52, 12]].map(([x, y, z], i) => <Sp key={i} p={[x * 1.6, y, z * 2.4]} s={[7]} c="#f0d8ff" scale={[2.4, .5, 1.6]} ro={1} op={.55} />)}
    {ISL.map((s, i) => i < UNL ? <group key={i} position={[s.x, s.y, s.z]}><Cy p={[0, -.4, 0]} s={[s.r, s.r - .5, .8, 40]} c={['#7ac8a0', '#b8a888', '#8ad8a0', '#58c0b0', '#7ab8e8', '#a8a0e8'][i]} tex="ground" rep={[8, 8]} /><Cone p={[0, -5.2, 0]} r={[Math.PI, 0, 0]} s={[s.r - .5, 9, 14]} c="#6a5a7a" tex="stone" rep={[4, 3]} />
      {i === 0 && <><Cy p={[0, 1.6, 0]} s={[.6, .9, 3.2, 8]} c="#c8c0e8" me={.2} ro={.3} /><Sp p={[0, 4, 0]} s={[.6]} c="#fff" e="#b0a0ff" ei={3} />{[0, 1, 2, 3, 4, 5].map(k => <Cy key={k} p={[Math.cos(k * 1.047) * 5, .9, Math.sin(k * 1.047) * 5]} s={[.3, .3, 1.8, 8]} c="#d0c8f0" e="#9a8aff" ei={.5} />)}</>}
      {i === 1 && [[-4, -2], [0, -4], [4, -2], [-2, 3], [3, 3]].map(([x, z], k) => <group key={k} position={[x, 0, z]}><B p={[0, 1.5 + k * .3, 0]} s={[.9, 3 + k * .6, .9]} c="#a8a090" tex="stone" /></group>)}
      {i === 2 && <>{Array.from({length: 40}, (_, k) => <Sp key={k} p={[Math.cos(k * 2.4) * (2 + k % 6), .2, Math.sin(k * 2.4) * (2 + k % 6)]} s={[.22]} c={['#ff9ac8', '#9ad0ff', '#fff0a0', '#c8a0ff'][k % 4]} e={['#ff9ac8', '#9ad0ff', '#fff0a0', '#c8a0ff'][k % 4]} ei={.5} />)}<Tree p={[-3, 0, -3]} s={1.4} c="#7ad090" /></>}
      {i === 3 && Array.from({length: 14}, (_, k) => <group key={k} position={[Math.cos(k * 1.9) * (2 + k % 6), 0, Math.sin(k * 1.9) * (2 + k % 6)]}><Cy p={[0, 1.2, 0]} s={[.14, .2, 2.4, 6]} c="#5a6a5a" /><Sp p={[0, 2.8, 0]} s={[1.2]} c="#58e0c0" e="#28c0a0" ei={.7} scale={[1, .8, 1]} /></group>)}
      {i === 4 && <><Cy p={[s.r - 1, 1, 0]} s={[.2, .2, 2.4, 6]} c="#8a8478" /><B p={[s.r, 0, 0]} s={[1.6, .2, 3]} c="#bfe8ff" e="#8ad0ff" ei={.8} op={.7} /></>}
      {i === 5 && <><Sp p={[0, 2, 0]} s={[3]} c="#d8d4f0" me={.5} ro={.3} /><Cy p={[2.5, 1, 2]} r={[-.9, 0, 0]} s={[.12, .16, 2, 12]} c="#c9a14a" me={.8} /></>}
    </group> : null)}
    {ISL.map((s, i) => i > 0 && i < UNL ? (() => { const b = bridgeOf(i); return <group key={'b' + i} position={[b.sx + b.ux * b.L / 2, (b.y0 + b.y1) / 2 - .15, b.sz + b.uz * b.L / 2]} rotation={[0, Math.atan2(b.ux, b.uz), Math.atan2(b.y1 - b.y0, b.L)]}><B s={[2.6, .22, b.L]} c="#d8e8ff" e="#8ab0ff" ei={.9} op={.85} /></group> })() : null)}
    <group ref={spin}>{CRYS.map(([x, z], i) => <group key={i} position={[x, 1.4, z]}><mesh scale={[.6, 1, .6]}><octahedronGeometry args={[.5]} /><meshStandardMaterial color="#c8b8ff" emissive="#8a6aff" emissiveIntensity={2} roughness={.1} /></mesh></group>)}</group>
    <Twinkle pts={CRYS.filter((_, i) => !got.includes(i)).map(([x, z]) => [x, 2, z])} size={3.5} color="#b8a0ff" />
    <Twinkle pts={Array.from({length: 120}, (_, i) => [(rand(i) - .5) * 160, -4 + rand(i + 2) * 30, (rand(i + 5) - .5) * 160])} size={1.2} color="#e8d8ff" op={.5} />
    <Interactables items={[
      {x: 0, z: -2, range: 2.4, info: {name: 'Heart Isle altar', desc: `${got.length}/${CRYS.length} crystals gathered.`, label: 'Listen', act: () => say(got.length >= 11 ? 'Every island hums with light.' : `The next bridge wakes at ${[1, 3, 5, 8, 11].find(n => n > got.length)} crystals.`, 'Dream')}},
      ...ISL.slice(1).map((s, i) => ({x: s.x + 2, z: s.z + 2, range: 3, hide: () => i + 1 >= UNL, info: {name: s.n, desc: 'A quiet, glowing place.', label: 'Look around', act: () => say(['Old stones hum a song you almost know.', 'Flowers glow in colours that have no names.', 'The trees hum a low, blue note.', 'Water falls from the island into endless sky.', 'Every star has a little voice tonight.'][i], s.n)}})),
      photo(0, 6, 3),
    ]} />
    <Exit to="world" at={[0, 0, 9.5]} rot={Math.PI} color="#9ab0ff" name="Back to the village" desc="Leave the dream." style="dissolve" />
  </>
}

// ============ Hidden cave ============
const cave = (x: number, z: number) => { const pool = Math.hypot(x + 4, z + 14) < 7 ? -1.6 * (1 - Math.hypot(x + 4, z + 14) / 7) : 0; return pool + (Math.sin(x * .5) * Math.cos(z * .4)) * .35 }
GROUND.cave = cave
export function Cave() {
  const got = useStore(s => s.chests.includes(3)), lid = useRef<Group>(null!), set = useStore.getState().set
  useFrame((_, dt) => { lid.current.rotation.x += ((got ? -1.8 : 0) - lid.current.rotation.x) * Math.min(1, dt * 4) })
  const cr = useMemo(() => Array.from({length: 26}, (_, i) => [(rand(i) - .5) * 36, (rand(i + 3) - .5) * 40 - 8, 0] as const).filter(c => Math.hypot(c[0] + 4, c[1] + 14) > 7.5 && Math.abs(c[0]) > 4), [])
  return <>
    <Stage top="#05060a" hor="#0a0c14" sun={[.2, .6, .3]} sunI={.05} night={.8} cover={0} fog={[6, 48]} fogC="#07090f" env={.12} hemi={['#3a4a7a', '#101018', .25]} shadow={20} />
    <Terrain size={60} seg={90} fn={cave} color={(x, z, h) => h < -.5 ? '#1a2a38' : '#2a2a34'} tex="stone" rep={20} />
    <Sea y={-.9} size={[14, 14]} p={[-4, -14]} deep="#06283a" alpha={.9} />
    {[-1, 1].map(s => <B key={s} p={[s * 22, 8, -8]} s={[2, 18, 50]} c="#2a2a34" tex="stone" rep={[6, 3]} />)}<B p={[0, 8, -30]} s={[46, 18, 2]} c="#2a2a34" tex="stone" rep={[8, 3]} /><B p={[0, 14, -8]} s={[46, 2, 50]} c="#22222c" tex="stone" rep={[8, 8]} />
    {Array.from({length: 40}, (_, i) => <Cone key={i} p={[(rand(i) - .5) * 40, 12.5, (rand(i + 7) - .5) * 44 - 8]} r={[Math.PI, 0, 0]} s={[.4 + rand(i + 2) * .6, 2 + rand(i + 4) * 3.5, 6]} c="#3a3a46" tex="stone" />)}
    {cr.map(([x, z], i) => { const c = ['#6ad0ff', '#b08aff', '#6affc8'][i % 3]; return <group key={i} position={[x, cave(x, z), z]}>{[0, 1, 2].map(k => <Cone key={k} p={[Math.cos(k * 2.1) * .3, .5 + k * .15, Math.sin(k * 2.1) * .3]} r={[Math.sin(k) * .3, 0, Math.cos(k) * .3]} s={[.18, 1 + k * .3, 5]} c={c} e={c} ei={2} />)}{i % 5 === 0 && <pointLight position={[0, 1.2, 0]} color={c} intensity={9} distance={11} />}</group> })}
    <Twinkle pts={cr.map(([x, z]) => [x, cave(x, z) + 1, z])} size={4} color="#8ad8ff" op={.7} />
    <Twinkle pts={Array.from({length: 40}, (_, i) => [(rand(i) - .5) * 30, 1 + rand(i + 2) * 6, -4 - rand(i + 4) * 22])} size={.7} color="#c8ffe8" op={.45} />
    <group position={[-4, -.35, -21]}><B p={[0, .3, 0]} s={[1.2, .6, .8]} c="#8a5a34" tex="planks" /><group ref={lid} position={[0, .6, -.4]}><B p={[0, .12, .4]} s={[1.24, .24, .84]} c="#8a5a34" tex="planks" /></group>{got && <Sp p={[0, 1.2, 0]} s={[.3]} c="#ffd36b" e="#ffb020" ei={3} />}<pointLight position={[0, 1, .5]} color="#ffd070" intensity={got ? 14 : 2} distance={8} /></group>
    <Interactables items={[{x: -4, z: -20, range: 2.2, hide: () => got, info: {name: 'Hidden chest', desc: 'It glows faintly, across the water.', label: 'Open', act: () => { const s = useStore.getState(); set({chests: [...s.chests, 3]}); sfx('star'); say('Treasure in the dark! ' + (s.chests.length + 1) + ' of 4 chests found.', 'Discovery') }}}, act(-4, -8, 'Underground pool', 'Still, black, and perfectly clear.', 'Look into the water', 'Your reflection waves back. Pudding is already knee-deep.', 3.4), photo(0, 2, 3)]} />
    <Exit to="world" at={[0, 0, 12.4]} rot={Math.PI} color="#6ad0ff" name="Back to the village" desc="Leave the cave." style="dissolve" />
  </>
}
