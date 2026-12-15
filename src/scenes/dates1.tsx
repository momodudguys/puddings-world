import {useRef, useMemo} from 'react'
import {useFrame} from '@react-three/fiber'
import {Group} from 'three'
import {Stage, Exit, Flat, Sea, B, Cy, Sp, Cone, Lamp, Tree, Palm, Pine, Sign, M, V3} from './kit'
import {Interactables} from '../world/Props'
import {GROUND, COLL} from './meta'
import {sit, photo, act, Many, Falling, Twinkle, Terrain} from './helpers'
import {Glows} from '../world/Props'
import {rand} from '../math'
import {env} from '../store'

// ============ Santorini ============
const cube = (x: number, z: number, w: number, h: number, d: number, dome?: boolean) => <group key={x + '_' + z} position={[x, 0, z]}>
  <B p={[0, h / 2, 0]} s={[w, h, d]} c="#f4f1ea" tex="plaster" rep={[2, 2]} /><B p={[0, h + .05, 0]} s={[w + .3, .12, d + .3]} c="#fbfaf6" />
  {dome ? <Sp p={[0, h + .1, 0]} s={[Math.min(w, d) * .42]} c="#2f6fc4" ro={.35} scale={[1, .85, 1]} /> : null}
  <B p={[0, 1, d / 2 + .02]} s={[.9, 2, .06]} c="#2f6fc4" /><B p={[-w * .3, h * .62, d / 2 + .02]} s={[.7, .9, .06]} c="#2f6fc4" /><B p={[w * .3, h * .62, d / 2 + .02]} s={[.7, .9, .06]} c="#2f6fc4" />
  <Sp p={[w * .3, h * .5, d / 2 + .3]} s={[.3]} c="#d8458f" scale={[1.3, .7, 1]} /></group>
export function Santorini() {
  return <>
    <Stage top="#3a5fa8" hor="#f2a070" sun={[.1, .09, -.95]} sunCol="#ffa860" sunI={2} cover={.35} cloud="#f0b8a0" fog={[50, 300]} env={.55} />
    <Sea y={-6} deep="#0a3a6a" /><Flat size={[64, 64]} y={-.02} c="#efe8da" tex="cobble" rep={14} /><B p={[0, -3, 0]} s={[64, 6, 64]} c="#e8e0cf" tex="stone" rep={[6, 2]} />
    {[-1, 1].flatMap(s => [8, 1, -6, -14].map((z, i) => cube(s * (14 + (i % 2) * 3), z, 6 + (i % 2) * 1.5, 3.4 + (i % 3) * .9, 6, i % 2 === 0)))}
    {cube(0, 28, 8, 3, 5, true)}
    <B p={[0, .5, -25]} s={[40, 1, .5]} c="#f4f1ea" /><B p={[0, 1.15, -25]} s={[40, .15, .8]} c="#fff" />
    <group position={[-18, 0, -16]}><B p={[0, -.05, 0]} s={[8, .3, 10]} c="#f4f1ea" /><mesh position={[0, .2, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6, 8]} /><meshStandardMaterial color="#5ad0e8" roughness={.05} metalness={.2} emissive="#2a90b0" emissiveIntensity={.4} /></mesh></group>
    {[[-5, -19], [5, -19]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cy p={[0, .4, 0]} s={[.4, .4, .8, 12]} c="#fff" /><Cy p={[0, .85, 0]} s={[.55, .55, .06, 14]} c="#2f6fc4" /></group>)}
    <B p={[0, .5, -22]} s={[2.4, .9, .6]} c="#2f6fc4" /><B p={[11, .6, 0]} s={[1.2, 1.2, 1.2]} c="#f4f1ea" />
    {[-3, 3].map(x => <Tree key={x} p={[x * 3.6, 0, 16]} s={.7} c="#4f8a45" />)}
    {[[-10, 12], [10, 12], [-10, -10], [10, -10], [0, 24]].map(([x, z], i) => <Lamp key={i} p={[x, 0, z]} h={2.6} i={2.5} />)}
    <Interactables items={[sit(0, -22, .9, Math.PI, 'Seaside bench', 'The sun melts into the sea. Pudding leans against your leg.'), photo(0, -23.8), act(-18, -16, 'Infinity pool', 'Cool, blue, and endless.', 'Dip a toe', 'Cool water, warm evening. Perfect.'), sit(5, -19, .55, 0, 'Caf\u00e9 table', 'Two little cups and a very good view.')]} />
    <Glows pts={[-1, 1].flatMap(s => [8, -6].map(z => [s * 14, 4.4, z]))} size={4} max={.7} />
    <Exit at={[0, 0, 31]} color="#7ab8ff" />
  </>
}

// ============ Venice ============
const ZB = [0, -22]
GROUND.venice = (x, z) => { for (const c of ZB) if (Math.abs(x) < 5.2 && Math.abs(z - c) < 2.2) return 1.1 * Math.cos((x / 5.2) * Math.PI / 2); return 0 }
COLL.venice = () => [[-4.9, -40, 4.9, -24.4], [-4.9, -19.6, 4.9, -2.4], [-4.9, 2.4, 4.9, 28]]
const FACE = ['#c9743f', '#e0b070', '#d89080', '#b86a4a', '#e8c890', '#c08a6a']
export function Venice() {
  const boats = useRef<Group>(null!)
  useFrame(({clock}) => { const t = clock.elapsedTime; boats.current.children.forEach((b, i) => { b.position.set(Math.sin(t * .3 + i * 2.5) * 1.5, -.55 + Math.sin(t * 1.2 + i) * .05, ((t * (1.2 + i * .3) + i * 18) % 60) - 32); b.rotation.y = Math.PI / 2 * 0 + (i % 2 ? Math.PI : 0) }) })
  return <>
    <Stage top="#24336e" hor="#f09068" sun={[.1, .1, -.9]} sunCol="#ffa060" sunI={1.6} cover={.4} cloud="#e8a090" fog={[30, 200]} env={.5} stars night={.25} />
    <Sea y={-.6} size={[10, 80]} p={[0, -6]} deep="#12353a" alpha={.92} /><Flat size={[120, 120]} y={-.04} c="#9a8f80" tex="cobble" rep={30} />
    {[-1, 1].flatMap(s => Array.from({length: 7}, (_, i) => { const z = 22 - i * 9, c = FACE[(i + (s > 0 ? 3 : 0)) % 6]; return <group key={s + '_' + i} position={[s * 14.2, 0, z]}>
      <B p={[0, 6, 0]} s={[8, 12, 8.6]} c={c} tex="plaster" rep={[2, 2]} />
      {[-2.4, 0, 2.4].flatMap((x, k) => [3.3, 7, 10].map(y => <B key={k + '_' + y} p={[-s * 4.02, y, x * 1.4]} s={[.08, 1.8, 1]} c="#26334a" e="#ffb86a" ei={y === 7 ? 1.4 : .4} />))}
      <B p={[-s * 4.6, 5.2, 0]} s={[1.2, .1, 7]} c="#d8d0bc" /><B p={[0, 12.1, 0]} s={[8.4, .4, 9]} c="#8a4a35" /></group> }))}
    {ZB.map(z => <group key={z} position={[0, 0, z]}>{Array.from({length: 11}, (_, i) => { const u = (i - 5) / 5.2; return <B key={i} p={[u * 5.2, 1.1 * Math.cos(u * Math.PI / 2) - .1, 0]} s={[1.0, .3, 4.4]} c="#d8cfbc" tex="stone" /> })}
      {[-1, 1].map(s => <B key={s} p={[0, 1.2, s * 2.1]} s={[9.6, .5, .3]} c="#cfc6b2" r={[0, 0, 0]} />)}</group>)}
    <group ref={boats}>{[0, 1, 2].map(i => <group key={i}><Sp p={[0, .1, 0]} s={[1]} c="#15151a" scale={[.5, .28, 2.4]} ro={.35} /><B p={[0, .38, 0]} s={[.6, .08, 2]} c="#8a3a2a" /><Sp p={[0, 1.3, -1.8]} s={[.2]} c="#c8a050" /><Cy p={[0, .95, -1.6]} s={[.06, .06, 1.2, 6]} c="#111" /><B p={[0, .8, 1.9]} s={[.1, 1.4, .1]} c="#c8a050" /></group>)}</group>
    {[[-9, 14], [-9, 6], [9, -8], [9, -14], [-9, -12]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cy p={[0, .4, 0]} s={[.45, .45, .06, 18]} c="#f4efe2" /><Cy p={[0, .2, 0]} s={[.04, .04, .4, 6]} c="#222" /><Sp p={[0, .55, 0]} s={[.07]} c="#fff0c0" e="#ffb050" ei={3} /></group>)}
    {Array.from({length: 7}, (_, i) => <Lamp key={i} p={[-6.6 + (i % 2) * 13.2, 0, 22 - i * 8]} h={3} i={3} />)}
    <Interactables items={[sit(-9.9, 14, .5, Math.PI / 2, 'Dinner table', 'Candlelight on the canal.'), sit(-9.9, 6, .5, Math.PI / 2, 'Dinner table', 'The menu is only pasta. Perfect.'), sit(9.9, -8, .5, -Math.PI / 2, 'Dinner table', 'A gondola glides by, humming.'), photo(0, 0, 3), act(0, -22, 'Gondolier', 'A song drifts from the water.', 'Listen', 'Fra Martino, campanaro... (hummed very badly, very lovingly)', 4, 'catch')]} />
    <Glows pts={Array.from({length: 14}, (_, i) => [-6.6 + (i % 2) * 13.2, 3.2, 22 - Math.floor(i / 2) * 8])} size={5} max={1} />
    <Exit at={[-7.5, 0, 26]} color="#ffb070" />
  </>
}

// ============ Rome ============
export function Rome() {
  const col = (x: number, z: number, h = 7) => <group key={x + '_' + z} position={[x, 0, z]}><Cy p={[0, h / 2, 0]} s={[.55, .62, h, 14]} c="#e6dcc4" tex="stone" rep={[2, 3]} /><B p={[0, h + .15, 0]} s={[1.5, .3, 1.5]} c="#d8ccb0" /><B p={[0, .15, 0]} s={[1.5, .3, 1.5]} c="#d8ccb0" /></group>
  return <>
    <Stage top="#2f4a8a" hor="#f0b080" sun={[.25, .15, -.9]} sunCol="#ffb878" sunI={1.8} cover={.3} cloud="#f0c0a0" fog={[40, 240]} env={.55} stars night={.15} />
    <Flat size={[110, 110]} y={-.03} c="#c8b99a" tex="cobble" rep={26} />
    {[-1, 1].flatMap(s => Array.from({length: 9}, (_, i) => col(s * 17, -19 + i * 4.8)))}{Array.from({length: 7}, (_, i) => col(-14.4 + i * 4.8, -22))}
    <B p={[0, 8.2, -22]} s={[34, 1.2, 2.6]} c="#d8ccb0" tex="stone" rep={[6, 1]} /><B p={[-17, 8.2, 0]} s={[2.6, 1.2, 46]} c="#d8ccb0" tex="stone" rep={[1, 6]} /><B p={[17, 8.2, 0]} s={[2.6, 1.2, 46]} c="#d8ccb0" tex="stone" rep={[1, 6]} />
    {[-1, 1].map(s => <group key={s}><B p={[s * 22, 6, -8]} s={[8, 12, 30]} c="#c98a5a" tex="plaster" rep={[3, 3]} />{Array.from({length: 4}, (_, i) => Array.from({length: 3}, (_, k) => <B key={i + '_' + k} p={[s * 17.9, 3 + i * 3, -18 + k * 9]} s={[.1, 1.8, 1.2]} c="#26334a" e="#ffb86a" ei={1} />))}</group>)}
    <group position={[0, 0, 0]}><Cy p={[0, .35, 0]} s={[4.4, 4.7, .7, 40]} c="#e6dcc4" tex="stone" rep={[4, 1]} /><Cy p={[0, .72, 0]} s={[3.8, 3.8, .12, 40]} c="#2a8ab0" ro={.1} me={.1} e="#1a6a90" ei={.5} />
      <Cy p={[0, 1.6, 0]} s={[.5, .7, 2.4, 14]} c="#e6dcc4" tex="stone" /><Cy p={[0, 2.9, 0]} s={[2.1, .5, .35, 28]} c="#e6dcc4" /><Cy p={[0, 3.12, 0]} s={[1.9, 1.9, .06, 28]} c="#2a8ab0" ro={.1} /><Cy p={[0, 4.2, 0]} s={[.25, .4, 2.2, 10]} c="#e6dcc4" /><Sp p={[0, 5.4, 0]} s={[.5]} c="#e6dcc4" /></group>
    {[[-9, 9], [9, 9], [-11, -8], [11, -8]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><B p={[0, .38, 0]} s={[2.2, .08, 1.6]} c="#f4efe2" /><B p={[0, .2, 0]} s={[.1, .4, .1]} c="#222" /><Sp p={[0, .5, 0]} s={[.06]} c="#fff0c0" e="#ffb050" ei={3} /></group>)}
    {[[-13, 14], [13, 14], [-24, -15], [24, 15]].map(([x, z], i) => <Cone key={i} p={[x, 3.5, z]} s={[.9, 7, 10]} c="#2a4a30" />)}
    {[[-7, -10], [7, -10], [-7, 14], [7, 14]].map(([x, z], i) => <Lamp key={i} p={[x, 0, z]} h={3.6} i={3} />)}
    <Interactables items={[sit(-9, 9.8, .5, Math.PI, 'Dinner table', 'Spaghetti, candlelight and a fountain murmuring.'), sit(9, 9.8, .5, Math.PI, 'Dinner table', 'Pudding tries one noodle. One. Hundred.'), act(0, 5.2, 'Fountain', 'Coins glitter on the bottom.', 'Throw a coin', 'Plink. You wished for more evenings like this.', 2.4, 'star'), photo(0, 9, 3)]} />
    <Glows pts={[[-9, .8, 9], [9, .8, 9], [-11, .8, -8], [11, .8, -8]]} size={3.5} max={.9} color="#ffb050" />
    <Exit at={[0, 0, 24]} color="#e8a060" />
  </>
}

// ============ Beach ============
GROUND.beach = (x, z) => z < -12 ? -.45 : 0
export function Beach() {
  const foam = useRef<Group>(null!)
  useFrame(({clock}) => { const t = clock.elapsedTime; foam.current.children.forEach((f, i) => { const k = (t * .12 + i * .33) % 1; f.position.z = -13 - k * 5; f.scale.set(1, 1, 1); (f as any).material.opacity = (1 - k) * .55 }); env.nearWater = .9 })
  return <>
    <Stage top="#3b7fd0" hor="#ffb878" sun={[.1, .14, -.95]} sunCol="#ffb070" sunI={2} cover={.3} cloud="#fff0e0" fog={[60, 320]} env={.6} />
    <Sea y={-.9} deep="#0a6a8a" alpha={.82} size={[300, 160]} p={[0, -86]} />
    <mesh position={[0, 0, 3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M('#ead8a8', {tex: 'ground', rep: [30, 11], ro: 1})}><planeGeometry args={[80, 30]} /></mesh>
    <mesh position={[0, -.45, -17]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M('#c9b27c', {tex: 'ground', rep: [30, 4], ro: .6})}><planeGeometry args={[80, 10]} /></mesh>
    <group ref={foam}>{[0, 1, 2].map(i => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, -.8, -12]}><planeGeometry args={[80, .9]} /><meshBasicMaterial color="#fff" transparent opacity={.5} depthWrite={false} /></mesh>)}</group>
    {[[-14, 6], [-9, 12], [12, 8], [16, 14], [-20, 0], [22, 2], [-5, -4], [6, 16]].map(([x, z], i) => <Palm key={i} p={[x, 0, z]} s={1 + rand(i) * .3} lean={(i % 2 ? .22 : -.2)} />)}
    <group position={[6, 0, 0]}><Cy p={[0, 1.3, 0]} s={[.04, .04, 2.6, 6]} c="#f0f0f0" /><Cone p={[0, 2.5, 0]} s={[1.8, .7, 12]} c="#e8506a" /></group><B p={[6, .3, 1.8]} s={[.8, .4, 1.6]} c="#4aa8d8" r={[-.5, 0, 0]} /><B p={[8, .3, 1.8]} s={[.8, .4, 1.6]} c="#f3c56b" r={[-.5, 0, 0]} />
    <group position={[-4, 0, 6]}><B p={[0, .05, 0]} s={[3.2, .06, 2.6]} c="#d6455d" tex="weave" rep={[2, 2]} /><B p={[.9, .3, .5]} s={[.7, .45, .5]} c="#c8a070" /><Cy p={[-.6, .25, -.3]} s={[.15, .15, .4, 10]} c="#f0e8d0" /><Sp p={[-.1, .2, .5]} s={[.18]} c="#d84a3a" /></group>
    <Many n={30} make={i => { const x = (rand(i) - .5) * 40, z = -2 + rand(i + 9) * 10; return [x, .06, z, rand(i + 3) * 6, .12 + rand(i + 5) * .1, ['#f0d0d8', '#fff2e0', '#e8c0a0'][i % 3]] }} geo={<sphereGeometry args={[1, 8, 6]} />} mat={<meshStandardMaterial roughness={.5} />} />
    <Lamp p={[-14, 0, -4]} h={2.5} i={2} /><Lamp p={[14, 0, -4]} h={2.5} i={2} />
    <Interactables items={[sit(-4, 6, .2, Math.PI, 'Picnic blanket', 'Waves. Sun. Sandwiches. Nothing else matters.', 2), sit(6, 1.8, .45, Math.PI, 'Beach chair', 'The sun slides down the sky. Pudding builds a tiny sandcastle.'), photo(0, -9, 3), act(2, -13, 'Shells', 'Something pink glints in the sand.', 'Pick up a shell', 'A perfect spiral shell. It sounds like the sea. (It is the sea.)', 2.4, 'star')]} />
    <Exit at={[0, .3, 22]} color="#5fe0d0" />
  </>
}

// ============ Stargazing hill ============
GROUND.stargaze = (x, z) => 4.5 * Math.exp(-(x * x + z * z) / 300)
export function Stargaze() {
  const shoot = useRef<Group>(null!), mw = useMemo(() => Array.from({length: 2200}, (_, i) => { const a = rand(i) * 6.283, t = (rand(i + 7) - .5) * .5 + (rand(i + 3) - .5) * .25; return [Math.cos(a) * 200 * Math.cos(t + .3 + Math.sin(a) * .4) , 40 + Math.sin(t + .3 + Math.sin(a) * .4) * 160 + Math.sin(a) * 60, Math.sin(a) * 200 * Math.cos(t + .3)] }), [])
  useFrame(({clock}) => { const t = clock.elapsedTime, k = (t % 9) / 1.4, on = k < 1; shoot.current.visible = on; if (on) { shoot.current.position.set(-60 + k * 90, 90 - k * 30, -120); shoot.current.scale.setScalar(1 - k * .3) } })
  return <>
    <Stage top="#02030f" hor="#10183a" sun={[.2, -.5, .3]} sunCol="#8fa4ff" sunI={.45} night={1} cover={.05} dark={.2} fog={[60, 400]} fogC="#070b22" env={.2} stars hemi={['#3a4a90', '#101820', .55]} />
    <Terrain size={90} seg={90} fn={GROUND.stargaze} color={(x, z, h) => h > 2 ? '#2a5a40' : '#1a3a2a'} />
    <Twinkle pts={mw} color="#cfd8ff" size={2.2} op={.55} />
    <group ref={shoot}><mesh rotation={[0, 0, .5]}><planeGeometry args={[12, .12]} /><meshBasicMaterial color="#fff" transparent opacity={.9} /></mesh></group>
    <group position={[0, 4.4, 0]}>
      <B p={[0, .04, 0]} s={[4.4, .08, 3.2]} c="#7a3a4a" tex="weave" rep={[2, 2]} /><B p={[-.8, .25, .6]} s={[.9, .3, .6]} c="#d9a04a" /><B p={[.8, .25, .6]} s={[.9, .3, .6]} c="#e8d8c0" /><B p={[-1.8, .05, -2.6]} s={[2.6, .08, 2]} c="#2f5a6a" tex="weave" rep={[2, 2]} />
      {[0, 1, 2].map(i => <Cy key={i} p={[Math.sin(i * 2.1) * .3 + 3, .6, Math.cos(i * 2.1) * .3 - 1]} r={[Math.cos(i * 2.1) * .35, 0, -Math.sin(i * 2.1) * .35]} s={[.03, .04, 1.3, 5]} c="#6b4a2f" />)}<Cy p={[3, 1.3, -1]} r={[-.9, 0, 0]} s={[.1, .14, 1.5, 12]} c="#c9a14a" me={.8} ro={.3} />
      {[[-3, -1], [3.6, 2], [-2, 3.4], [1, -3.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cy p={[0, .18, 0]} s={[.14, .14, .36, 10]} c="#e8d0a0" e="#ffa040" ei={1.5} /><Sp p={[0, .45, 0]} s={[.08]} c="#fff0c0" e="#ffa040" ei={3} /></group>)}
    </group>
    <Glows pts={[[-3, 5.1, -1], [3.6, 5.1, 2], [-2, 5.1, 3.4], [1, 5.1, -3.6]]} size={3.5} max={1} color="#ffb060" />
    {[[-16, 10], [16, 8], [-14, -12], [15, -14]].map(([x, z], i) => <Pine key={i} p={[x, 0, z]} s={1.5} c="#0f2f2a" />)}
    <Interactables items={[sit(-.8, 5.1 + 0, 4.7, Math.PI, 'Blanket', 'The Milky Way is a river of salt.', 2), sit(-1.8, 1.8, 4.5, 0, 'Blanket', 'Pudding falls asleep on your shoe.', 1.6), act(3, 3.2, 'Telescope', 'Saturn tonight, maybe.', 'Look through it', 'A tiny golden ring, hanging in nothing. You could stay here forever.', 2, 'star'), act(0, 0, 'Shooting star', 'Quick, make a wish!', 'Make a wish', 'You wished. Pudding wished too. Neither of you will say what for.', 4, 'star'), photo(1, 3.6, 3)]} />
    <Exit at={[0, 0, 18]} color="#9ab0ff" style="dissolve" />
  </>
}

// ============ Japanese garden ============
GROUND.japan = (x, z) => (Math.abs(x) < 1.4 && Math.abs(z + 4) < 4.2) ? 1.4 * Math.cos((z + 4) / 4.2 * Math.PI / 2) : 0
COLL.japan = () => [[-8, -8, -1.5, 0], [1.5, -8, 8, 0]]
export function Japan() {
  const koi = useRef<Group>(null!)
  useFrame(({clock}) => { const t = clock.elapsedTime; koi.current.children.forEach((k, i) => { const a = t * (.3 + i * .05) + i * 2; k.position.set(Math.cos(a) * (3 + i % 3), .0, -4 + Math.sin(a) * (1.8 + i % 2) * .9); k.rotation.y = -a + Math.PI / 2 }) })
  return <>
    <Stage top="#7aa8d8" hor="#f8d0c0" sun={[.3, .35, .4]} sunCol="#ffe0c8" sunI={1.2} cover={.5} cloud="#fff" fog={[40, 200]} env={.5} />
    <Flat size={[80, 80]} c="#5a8a52" rep={20} /><Flat size={[22, 12]} y={.01} c="#d8d0c0" tex="ground" rep={10} p={[0, 10]} />
    <Sea y={.04} size={[16, 8]} p={[0, -4]} deep="#1a4a40" alpha={.8} />
    <group ref={koi}>{Array.from({length: 6}, (_, i) => <group key={i}><Sp s={[1]} c={['#ff7a3a', '#fff2e0', '#ff5a3a', '#f0c080', '#fff', '#ff9a50'][i]} scale={[.4, .12, .12]} ro={.3} /><Cone p={[-.5, 0, 0]} r={[0, 0, Math.PI / 2]} s={[.12, .3, 4]} c="#ff9a50" /></group>)}</group>
    <group position={[0, 0, -4]}>{Array.from({length: 13}, (_, i) => { const u = (i - 6) / 6.2; return <B key={i} p={[0, 1.4 * Math.cos(u * Math.PI / 2) - .12, u * 4.2]} s={[2.4, .2, .7]} c="#b8332e" ro={.5} /> })}
      {[-1, 1].map(s => <group key={s}>{[-4, -2, 0, 2, 4].map(z => <Cy key={z} p={[s * 1.1, 1.4 * Math.cos(z / 4.2 * Math.PI / 2) + .4, z]} s={[.05, .05, .8, 6]} c="#b8332e" />)}</group>)}</group>
    <group position={[0, 0, -14]}>{[-3, 3].map(x => <Cy key={x} p={[x, 3, 0]} s={[.3, .36, 6, 10]} c="#c8302a" />)}<B p={[0, 6.1, 0]} s={[9.4, .4, .6]} c="#c8302a" r={[0, 0, 0]} /><B p={[0, 5.2, 0]} s={[7, .3, .4]} c="#1a1a1e" /></group>
    {[[-8, 6], [8, 6], [-10, -6], [10, -6], [-6, 14]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cy p={[0, .2, 0]} s={[.4, .5, .4, 8]} c="#9a958a" tex="stone" /><Cy p={[0, .9, 0]} s={[.2, .2, 1, 8]} c="#9a958a" /><B p={[0, 1.6, 0]} s={[.8, .6, .8]} c="#a8a398" e="#ffb050" ei={.6} /><Cone p={[0, 2.1, 0]} s={[.8, .5, 4]} c="#7a756a" r={[0, Math.PI / 4, 0]} /></group>)}
    {[[-14, -4], [-12, 8], [13, -2], [14, 10], [-4, -18], [6, -17]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cy p={[0, 1.5, 0]} s={[.2, .35, 3, 8]} c="#4a3a30" r={[0, 0, (i % 2 ? .15 : -.15)]} /><Sp p={[0, 3.5, 0]} s={[2.4]} c="#f8b8cc" scale={[1, .7, 1]} /><Sp p={[1.2, 3, .6]} s={[1.5]} c="#f2a8c0" /><Sp p={[-1.2, 3.1, -.5]} s={[1.6]} c="#fcc8d8" /></group>)}
    <group position={[0, 0, 12]}><B p={[0, .25, 0]} s={[7, .5, 5]} c="#6a4a30" tex="planks" rep={[3, 2]} /><B p={[0, .56, 0]} s={[5.6, .1, 4]} c="#c8c08a" tex="weave" rep={[3, 2]} />{[[-3.1, -2.1], [3.1, -2.1], [-3.1, 2.1], [3.1, 2.1]].map(([x, z], i) => <Cy key={i} p={[x, 2.1, z]} s={[.12, .14, 3.4, 8]} c="#5a3a24" />)}<Cone p={[0, 4.4, 0]} s={[5.8, 1.6, 4]} c="#3a3a40" r={[0, Math.PI / 4, 0]} scale={[1, 1, .8]} /><B p={[0, .75, 0]} s={[.9, .08, .9]} c="#5a3a24" /><Cy p={[.1, .9, 0]} s={[.14, .1, .16, 10]} c="#eee" /></group>
    <Falling n={260} color="#ffc0d4" size={.22} speed={.7} drift={1.4} h={12} area={34} />
    <Interactables items={[sit(0, 12, .6, Math.PI, 'Tea house', 'Green tea, steam, and the sound of the koi.', 2), act(0, 1.2, 'Koi pond', 'Orange shapes drift beneath the lilies.', 'Watch the koi', 'One koi circles back, as if it wants to say hello.', 3, 'catch'), sit(-4, 4.5, .1, Math.PI, 'Garden bench', 'Petals land on your sleeve.', 1.5), photo(0, 5.5, 2.4), act(8, 6, 'Stone lantern', 'It glows even in daytime.', 'Light it', 'The lantern flickers on. A very small sunrise.', 2, 'star')]} />
    <Glows pts={[[-8, 1.6, 6], [8, 1.6, 6], [-10, 1.6, -6], [10, 1.6, -6], [-6, 1.6, 14]]} size={3} max={.5} />
    <Exit at={[0, 0, 20]} color="#ff8fb0" />
  </>
}
