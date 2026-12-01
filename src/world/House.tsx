import {useMemo} from 'react';import {useFrame} from '@react-three/fiber';import {MeshStandardMaterial} from 'three'
import {height,HOUSES} from './terrain';import {env} from '../store';import {P} from '../styleGuide';import Portal from './Portal'
export default function House({h}:{h:typeof HOUSES[number]}){
const win=useMemo(()=>new MeshStandardMaterial({color:'#2a2a30',emissive:'#ffc46b',emissiveIntensity:0}),[]);useFrame(()=>{win.emissiveIntensity=env.night*2.2})
return <group position={[h.x,height(h.x,h.z),h.z]} rotation={[0,h.rot,0]}>
<mesh position={[0,.15,0]} castShadow receiveShadow><boxGeometry args={[5.4,.3,4.4]}/><meshStandardMaterial color={P.stone} roughness={1}/></mesh>
<mesh position={[0,1.8,0]} castShadow receiveShadow><boxGeometry args={[5,3,4]}/><meshStandardMaterial color={P.cream} roughness={.9}/></mesh>
<mesh position={[0,4.2,0]} rotation={[0,Math.PI/4,0]} castShadow><coneGeometry args={[4.2,2.2,4]}/><meshStandardMaterial color={h.color} roughness={.7}/></mesh>
<mesh position={[1.6,5,-.8]} castShadow><boxGeometry args={[.6,1.4,.6]}/><meshStandardMaterial color={P.stone}/></mesh>
{[-1.7,1.7].map(x=><mesh key={x} position={[x,2,2.02]} material={win}><boxGeometry args={[.9,1,.05]}/></mesh>)}
<mesh position={[0,1.05,2.03]}><boxGeometry args={[1.2,2.1,.08]}/><meshStandardMaterial color="#4a2f1b" roughness={.8}/></mesh>
{[-1.7,1.7].map(x=><group key={'fb'+x} position={[x,1.35,2.15]}><mesh><boxGeometry args={[1,.22,.25]}/><meshStandardMaterial color={P.wood}/></mesh>{[-.3,0,.3].map((f,j)=><mesh key={f} position={[f,.17,0]}><sphereGeometry args={[.11,8,8]}/><meshStandardMaterial color={['#e86a8a','#f3c56b','#c06ae8'][j]}/></mesh>)}</group>)}
<mesh position={[1.15,2.5,2.2]} material={win}><sphereGeometry args={[.14,10,10]}/></mesh>
<group position={[0,0,2.08]}><Portal info={{name:h.name,desc:h.desc,to:h.to}} color={h.to?'#7fe3c0':'#8a8f98'}/></group></group>}
