import {useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Group} from 'three'
import {Stage, SignPortal, Exit, Flat, Sea, B, Cy, Sp, Lamp, Sign, Tree, Palm, V3} from './kit'
import {Glows} from '../world/Props'
import {rand} from '../math'
import {useStore} from '../store'

export const DATES = [
  ['paris', 'Paris', 'Blue hour on a lamp-lit boulevard.', '#ff9aa8'], ['santorini', 'Santorini', 'White cliffs and a blue-domed sunset.', '#7ab8ff'], ['venice', 'Venice', 'Canals, gondolas and warm lanterns.', '#ffb070'],
  ['rome', 'Rome', 'A piazza, a fountain and dinner outside.', '#e8a060'], ['beach', 'Beach', 'Waves, palms and a sunset picnic.', '#5fe0d0'], ['stargaze', 'Stargazing', 'A quiet hill under the Milky Way.', '#9ab0ff'],
  ['japan', 'Japanese Garden', 'Lanterns, koi and a red bridge.', '#ff8fb0'], ['snowcabin', 'Snowy Cabin', 'A warm cabin while it snows.', '#cfe8ff'], ['flowergarden', 'Flower Garden', 'A sea of blooms to wander.', '#ffa0d0'],
  ['rainycafe', 'Rainy Caf\u00e9', 'Rain on the windows, tea on the table.', '#8aa0c0'], ['lakeside', 'Lakeside Picnic', 'A blanket beside still water.', '#8fd8a0'], ['movienight', 'Movie Night', 'A projector under the stars.', '#c0a0ff'],
  ['rooftop', 'Rooftop Dinner', 'City lights and a candlelit table.', '#ffd070'], ['forestcabin', 'Forest Cabin', 'Pines, a fire pit and quiet.', '#7fc080'],
] as const
export const GAMES = [
  ['fireflies', 'Firefly Catch', 'Net the glowing fireflies.', '#d9ff7a'], ['fishing', 'Fishing', 'Cast, wait, hook, reel.', '#6ac8ff'], ['memory', 'Memory Room', 'Flip cards and match pairs.', '#ffb0d0'], ['treasure', 'Treasure Hunt', 'Follow clues, dig for treasure.', '#ffd070'],
  ['puzzle', 'Puzzle Chamber', 'Turn statues, open the door.', '#b0a0ff'], ['bowling', 'Bowling', 'Aim, power, strike!', '#ff9a70'], ['minigolf', 'Mini Golf', 'Three little holes.', '#80e090'], ['racing', 'Footrace', 'Two laps, three rivals.', '#ff7a7a'],
  ['rhythm', 'Rhythm Stage', 'Hit the notes in time.', '#ff80e0'], ['cooking', 'Cooking', 'Pancakes for Pudding.', '#ffc070'], ['platformer', 'Sky Platforms', 'Hop across the clouds.', '#8fd8ff'], ['hideseek', 'Hide & Seek', 'Find Pudding!', '#ffa0b0'],
] as const
const ring = (n: number, R: number, span: number) => Array.from({length: n}, (_, i) => { const a = -span + (2 * span) * i / (n - 1); return {a, at: [Math.sin(a) * R, 0, -Math.cos(a) * R] as V3, rot: Math.atan2(-Math.sin(a), Math.cos(a))} })

export function DateHub() {
  const done = useStore(s => s.visited)
  return <>
    <Stage top="#2a2f6e" hor="#f0a07a" sun={[.2, .12, -.9]} sunCol="#ffb070" sunI={1.8} cover={.4} cloud="#e8a89a" fog={[40, 260]} stars env={.5} night={.25} />
    <Sea y={-2.2} deep="#10284a" /><Flat size={[60, 60]} y={-.05} c="#d6c9ae" tex="cobble" rep={14} />
    <B p={[0, -1.2, 0]} s={[60, 2.2, 60]} c="#b8ab90" tex="stone" rep={[8, 2]} />
    <mesh position={[0, .02, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.2, 1.5, 8]} /><meshStandardMaterial color="#f3c56b" emissive="#f3c56b" emissiveIntensity={.8} /></mesh>
    <Lamp p={[0, 0, 0]} h={4.5} i={4} />
    {ring(14, 17, 2.55).map((r, i) => <SignPortal key={i} at={r.at} rot={r.rot} name={DATES[i][1]} label={DATES[i][1]} desc={DATES[i][2]} to={DATES[i][0]} color={DATES[i][3]} style={(['vortex', 'bloom', 'dissolve', 'warp'] as const)[i % 4]} />)}
    {Array.from({length: 26}, (_, i) => { const a = i / 26 * 6.283; return <Lamp key={i} p={[Math.sin(a) * 27, 0, Math.cos(a) * 27]} h={2.4} i={2} /> })}
    <Glows pts={Array.from({length: 60}, (_, i) => { const a = i / 60 * 6.283; return [Math.sin(a) * 11, 3 + Math.sin(i * 2) * .3, Math.cos(a) * 11] })} size={3.5} max={.9} color="#ffd9a0" />
    {[-1, 1].flatMap(s => [0, 1, 2].map(i => <Palm key={s + '' + i} p={[s * (22 + i * 2), 0, 6 + i * 5]} s={1.1} lean={s * .18} />))}
    <Exit to="world" at={[0, 0, 24]} name="Back to the village" desc="Return to Pudding's Village." color="#f3c56b" style="vortex" />
  </>
}

export function PlayHub() {
  const wheel = useRef<Group>(null!)
  useFrame(({clock}) => { wheel.current.rotation.z = clock.elapsedTime * .12; wheel.current.children.forEach(c => { if (c.userData.g) c.rotation.z = -wheel.current.rotation.z }) })
  const R = 8.2
  return <>
    <Stage top="#0e1240" hor="#5a3a7a" sun={[-.2, -.4, -.5]} sunCol="#9fb4ff" sunI={.5} night={.9} cover={.2} dark={.3} fog={[25, 170]} stars env={.25} />
    <Flat size={[120, 120]} c="#3a4a38" rep={30} /><Flat size={[48, 44]} y={.02} c="#cdbfa4" tex="cobble" rep={11} p={[0, -2]} />
    <group position={[0, 0, -16]}><group ref={wheel} position={[0, 10, 0]}>
      <mesh><torusGeometry args={[R, .18, 8, 48]} /><meshStandardMaterial color="#e8d8c0" metalness={.4} roughness={.4} /></mesh>
      <mesh><torusGeometry args={[R * .55, .1, 6, 32]} /><meshStandardMaterial color="#d8c8b0" /></mesh>
      {Array.from({length: 12}, (_, i) => { const a = i / 12 * 6.283; return <group key={i}><mesh position={[Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0]} rotation={[0, 0, a + Math.PI / 2]}><cylinderGeometry args={[.05, .05, R, 5]} /><meshStandardMaterial color="#e8d8c0" /></mesh>
        <group position={[Math.cos(a) * R, Math.sin(a) * R, 0]} userData={{g: 1}}><B p={[0, -.7, 0]} s={[1.1, .8, 1]} c={['#ff7a8a', '#ffd070', '#7ad0ff', '#a0e0a0'][i % 4]} e={['#ff7a8a', '#ffd070', '#7ad0ff', '#a0e0a0'][i % 4]} ei={.5} /></group></group> })}
    </group>{[-1, 1].map(s => <B key={s} p={[s * 2.2, 5, 0]} s={[.4, 10.5, .4]} c="#c8b8a0" r={[0, 0, s * .22]} />)}</group>
    {ring(12, 15, 2.5).map((r, i) => <SignPortal key={i} at={r.at} rot={r.rot} name={GAMES[i][1]} label={GAMES[i][1]} desc={GAMES[i][2]} to={GAMES[i][0]} color={GAMES[i][3]} style={(['warp', 'vortex', 'bloom', 'dissolve'] as const)[i % 4]} />)}
    <Glows pts={Array.from({length: 70}, (_, i) => { const a = i / 70 * 6.283; return [Math.sin(a) * 11.5, 4.4 + Math.sin(i * 1.7) * .4, Math.cos(a) * 11.5 - 1] })} size={3.2} color="#ffb0e0" max={1} />
    <Glows pts={Array.from({length: 50}, (_, i) => { const a = i / 50 * 6.283 + .06; return [Math.sin(a) * 19, 3.4 + Math.sin(i * 1.3) * .5, Math.cos(a) * 19 - 2] })} size={3.2} color="#9ae0ff" max={1} />
    {[[-18, 6], [18, 6], [-12, 16], [12, 16]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cy p={[0, 1.2, 0]} s={[.1, .1, 2.4, 6]} c="#3a2a22" /><Cone2 c={['#ff6a7a', '#ffd070', '#6ac8ff', '#a0e0a0'][i]} /></group>)}
    {Array.from({length: 18}, (_, i) => <Tree key={i} p={[Math.sin(i * 1.1) * (30 + rand(i) * 8), 0, Math.cos(i * 1.1) * (30 + rand(i) * 8) - 4]} s={1.2} c="#2b5a3a" />)}
    <Exit to="world" at={[0, 0, 19]} name="Back to the village" desc="Return to Pudding's Village." color="#f3c56b" style="warp" />
  </>
}
const Cone2 = ({c}: {c: string}) => <mesh position={[0, 3, 0]} castShadow><coneGeometry args={[2.2, 1.6, 10]} /><meshStandardMaterial color={c} roughness={.8} /></mesh>
