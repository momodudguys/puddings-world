import {useRef} from 'react';import {useFrame} from '@react-three/fiber';import {Group,Vector3,Mesh,MeshBasicMaterial} from 'three'
import {useStore,Near} from '../store';import {me} from '../Player'
const v=new Vector3()
export default function Portal({info,color='#7fe3c0'}:{info:NonNullable<Near>;color?:string}){
const g=useRef<Group>(null!),disc=useRef<Mesh>(null!)
useFrame(({clock})=>{g.current.getWorldPosition(v);const d=Math.hypot(v.x-me.pos.x,v.z-me.pos.z),s=useStore.getState()
if(d<3.5&&s.near?.name!==info.name&&s.fade==='none')s.set({near:info});else if(d>=3.5&&s.near?.name===info.name)s.set({near:null})
const open=info.to?1:.25;(disc.current.material as MeshBasicMaterial).opacity=(.35+.2*Math.sin(clock.elapsedTime*2))*open;disc.current.rotation.z=clock.elapsedTime*.4})
return <group ref={g} position={[0,1.25,0]} scale={[1,1.3,1]}>
<mesh><torusGeometry args={[.9,.07,12,48]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={info.to?2:.3}/></mesh>
<mesh ref={disc}><circleGeometry args={[.85,40]}/><meshBasicMaterial color={color} transparent opacity={.4}/></mesh>
{info.to&&<pointLight color={color} intensity={3} distance={8}/>}</group>}
