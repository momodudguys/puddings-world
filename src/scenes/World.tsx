import {useFrame} from '@react-three/fiber';import DayNight from '../world/DayNight';import {Ground,Trees,Landmarks} from '../world/Terrain';import House from '../world/House';import Precip from '../world/Precip';import Gems from '../world/Gems';import {HOUSES} from '../world/terrain'
import {SkyDome,Clouds} from '../world/Sky';import {Grass,Flowers} from '../world/Plants';import {Butterflies,WorldFireflies} from '../world/Life';import {U,AMP} from '../fx';import {useStore} from '../store'
function Tick(){useFrame(({clock})=>{U.time.value=clock.elapsedTime;const w=useStore.getState().weather;AMP.value=w==='rainy'||w==='stormy'?.09:.03})
return null}
export default function World(){return <><Tick/><DayNight/><SkyDome/><Clouds/><Ground/><Grass/><Flowers/><Trees/><Landmarks/>{HOUSES.map(h=><House key={h.name} h={h}/>)}<Butterflies/><WorldFireflies/><Gems/><Precip/></>}
