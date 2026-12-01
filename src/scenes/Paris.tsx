import {useMemo} from 'react';import {useFrame} from '@react-three/fiber';import {Stars} from '@react-three/drei';import {CanvasTexture,RepeatWrapping,MeshStandardMaterial} from 'three'
import Portal from '../world/Portal';import {rand} from '../world/terrain';import {P} from '../styleGuide';import {useStore} from '../store'
function Cobbles(){const t=useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;g.fillStyle='#4a4640';g.fillRect(0,0,256,256)
for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=`hsl(35,6%,${28+rand(x*9+y)*14}%)`;g.fillRect(x*32+(y%2)*16+2,y*32+2,28,28)}const T=new CanvasTexture(c);T.wrapS=T.wrapT=RepeatWrapping;T.repeat.set(20,20);return T},[])
return <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[90,110]}/><meshStandardMaterial map={t} roughness={.95}/></mesh>}
function Building({x,z,i}:{x:number;z:number;i:number}){const h=9+rand(i)*4,s=x<0?1:-1;return <group position={[x,0,z]}>
<mesh position={[0,h/2,0]} castShadow><boxGeometry args={[6,h,7]}/><meshStandardMaterial color={['#e6d7b4','#d9c8a2','#eadfc6'][i%3]} roughness={.9}/></mesh>
<mesh position={[0,h+1,0]} castShadow><boxGeometry args={[6.4,2,7.4]}/><meshStandardMaterial color={P.slate} roughness={.6}/></mesh>
{[2,5,8].flatMap(y=>[-1.8,1.8].map(wz=><mesh key={y+'_'+wz} position={[s*3.05,y,wz]}><boxGeometry args={[.1,1.6,1]}/><meshStandardMaterial color="#222" emissive="#ffc46b" emissiveIntensity={rand(i+y+wz)>.3?1.6:.1}/></mesh>))}</group>}
function Eiffel(){const m=useMemo(()=>new MeshStandardMaterial({color:'#4a3a28',emissive:'#ffb040',roughness:.5}),[]);useFrame(({clock})=>{m.emissiveIntensity=.8+.4*Math.sin(clock.elapsedTime*3)*Math.sin(clock.elapsedTime*7)})
const S=[[7,4,12,6],[4,2.2,14,19],[2.2,.9,22,37],[.9,.1,20,58]]
return <group position={[0,0,-70]}>{S.map(([b,t,h,y],i)=><mesh key={i} position={[0,y,0]} rotation={[0,Math.PI/4,0]} material={m}><cylinderGeometry args={[t,b,h,4]}/></mesh>)}<pointLight position={[0,30,6]} color="#ffb040" intensity={400} distance={120}/></group>}
export default function Paris(){const hi=useStore(s=>s.quality)!=='low',L=[-20,-5,10,25]
return <><color attach="background" args={['#0b1330']}/><fog attach="fog" args={['#14204a',30,200]}/><ambientLight intensity={.35} color="#7f8fd0"/><directionalLight position={[20,40,10]} intensity={.5} color="#9fb0ff"/><Stars radius={200} count={2500} factor={5} fade/>
<Cobbles/>{[-12,12].flatMap((x,k)=>[-40,-30,-20,-10,0,10,20].map((z,j)=><Building key={k+'_'+j} x={x} z={z-5} i={k*10+j}/>))}
{[-7,7].flatMap(x=>L.map(z=><group key={x+'_'+z} position={[x,0,z]}><mesh position={[0,2,0]}><cylinderGeometry args={[.07,.1,4]}/><meshStandardMaterial color="#1a1a1a"/></mesh><mesh position={[0,4.1,0]}><sphereGeometry args={[.3]}/><meshStandardMaterial emissive="#ffc46b" emissiveIntensity={3} color="#fff"/></mesh>{hi&&<pointLight position={[0,4,0]} color="#ffb860" intensity={12} distance={14}/>}</group>))}
{[[4,12],[-3,16],[5,19]].map(([x,z],i)=><group key={i} position={[x,0,z]}><mesh position={[0,.75,0]} castShadow><cylinderGeometry args={[.5,.5,.06,16]}/><meshStandardMaterial color={P.cream}/></mesh><mesh position={[0,.37,0]}><cylinderGeometry args={[.05,.05,.75]}/><meshStandardMaterial color="#222"/></mesh></group>)}
<mesh position={[0,.05,38]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[90,16]}/><meshStandardMaterial color="#12305a" roughness={.05} metalness={.7}/></mesh>
<Eiffel/><group position={[0,0,30]}><Portal info={{name:'Return to the village',desc:'Step back through to the main world.',to:'world'}} color="#f3c56b"/></group></>}
