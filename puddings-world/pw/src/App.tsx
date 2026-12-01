import {useEffect} from 'react';import {Canvas} from '@react-three/fiber';import {useStore,Q} from './store';import {startAudio} from './audio';import World from './scenes/World';import Paris from './scenes/Paris';import Fireflies from './scenes/Fireflies';import Player from './Player';import Pudding from './Pudding';import HUD from './ui/HUD'
export default function App(){const scene=useStore(s=>s.scene),q=useStore(s=>s.quality),c=Q[q]
useEffect(()=>{const b=document.getElementById('boot');if(b){b.style.opacity='0';setTimeout(()=>b.remove(),600)}
const go=()=>startAudio();addEventListener('pointerdown',go);addEventListener('keydown',go);return()=>{removeEventListener('pointerdown',go);removeEventListener('keydown',go)}},[])
return <><Canvas key={q} shadows={c.shadow} camera={{fov:55,near:.1,far:400}} dpr={[1,c.dpr]} gl={{antialias:c.aa,powerPreference:'high-performance'}}>{scene==='world'?<World/>:scene==='paris'?<Paris/>:<Fireflies/>}<Player/><Pudding/></Canvas><HUD/></>}
