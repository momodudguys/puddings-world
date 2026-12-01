import {useRef} from 'react';import {useFrame} from '@react-three/fiber';import {Group} from 'three'
import {useStore,say} from '../store';import {me} from '../Player';import {height,rand} from './terrain';import {sfx} from '../audio'
export const GEMS=Array.from({length:12},(_,i)=>{const a=i*2.4+.7,r=20+rand(i+3)*48;return[Math.sin(a)*r,Math.cos(a)*r]})
export default function Gems(){const got=useStore(s=>s.stars),g=useRef<Group>(null!)
useFrame(({clock})=>{g.current.children.forEach(c=>{const i=c.userData.i as number,gy=height(c.position.x,c.position.z);c.rotation.y=clock.elapsedTime*1.5;c.position.y=gy+1.6+Math.sin(clock.elapsedTime*2+i)*.2
if(Math.hypot(c.position.x-me.pos.x,c.position.z-me.pos.z)<1.6&&Math.abs(me.pos.y-gy)<2.5){const s=useStore.getState();if(!s.stars.includes(i)){s.set({stars:[...s.stars,i]});sfx('star');say('\u2605 Star found! '+(s.stars.length+1)+' of 12')}}})})
return <group ref={g}>{GEMS.map(([x,z],i)=>!got.includes(i)&&<mesh key={i} position={[x,0,z]} userData={{i}}><octahedronGeometry args={[.4]}/><meshStandardMaterial color="#ffd66b" emissive="#ffb020" emissiveIntensity={1.5}/></mesh>)}</group>}
