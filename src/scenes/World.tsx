import {useFrame} from '@react-three/fiber'
import DayNight from '../world/DayNight'
import {Ground, Grass, Flowers, Trees, Rocks, Mountains} from '../world/Flora'
import {Water} from '../world/Water'
import {Plaza, Bridge, Lanterns, Benches, HeartTree, Observatory, SecretGarden, Chests, Glows, CaveEntrance} from '../world/Props'
import House from '../world/House'
import Precip from '../world/Precip'
import Gems from '../world/Gems'
import {HOUSES} from '../world/terrain'
import {SkyDome} from '../world/Sky'
import {Butterflies, Birds, WorldFireflies, Leaves, Ducks, Rabbits} from '../world/Life'
import {U} from '../fx'

function Tick() { useFrame(({clock}) => { U.time.value = clock.elapsedTime }); return null }
const windows = HOUSES.flatMap(h => [-1.7, 1.7].map(lx => { const c = Math.cos(h.rot), s = Math.sin(h.rot), lz = 2.6; return [h.x + lx * c + lz * s, 2.2, h.z - lx * s + lz * c] }))
export default function World() {
  return <>
    <Tick /><DayNight /><SkyDome /><Mountains /><Ground /><Water /><Grass /><Flowers /><Trees /><Rocks />
    <Plaza /><Bridge /><Lanterns /><Benches /><HeartTree /><Observatory /><SecretGarden /><Chests /><CaveEntrance />
    {HOUSES.map(h => <House key={h.name} h={h} />)}
    <Glows pts={windows} size={4.2} color="#ffc46b" max={.75} />
    <Butterflies /><Birds /><WorldFireflies /><Leaves /><Ducks /><Rabbits /><Gems /><Precip />
  </>
}
