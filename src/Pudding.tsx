import {useRef} from 'react';import {useFrame} from '@react-three/fiber';import {Group,Vector3,MathUtils} from 'three'
import {me} from './Player';import {groundAt} from './world/terrain';import {useStore,env,say} from './store';import {sfx} from './audio';import {LINES} from './content'
export const pud={hop:0}
export const talk=()=>{const s=useStore.getState(),m=s.weather==='rainy'||s.weather==='stormy'?'rain':s.scene==='paris'?'paris':s.scene==='fireflies'?'fireflies':env.night>.7?'night':'day',L=LINES[m],l=L[Math.floor(Math.random()*L.length)];pud.hop=1;sfx('talk');say(l)}
const CREAM='#fff2e4',PINK='#f08aa8',SOFT='#f7b8c8'
const Fur=({c=CREAM}:{c?:string})=><meshPhysicalMaterial color={c} roughness={.9} sheen={1} sheenColor="#ffd9e0"/>
const Bow=({p,s=1}:{p:[number,number,number];s?:number}) => <group position={p} scale={s}>{[-1,1].map(x=><mesh key={x} position={[x*.1,0,0]} rotation={[0,0,x*.45]} scale={[1.25,.8,.6]}><sphereGeometry args={[.09,12,10]}/><meshStandardMaterial color={PINK} roughness={.55}/></mesh>)}<mesh><sphereGeometry args={[.05,10,8]}/><meshStandardMaterial color="#e0698c"/></mesh></group>
export default function Pudding(){const g=useRef<Group>(null!),eyes=useRef<Group>(null!),ears=useRef<Group>(null!),p=useRef(new Vector3(2,0,10))
useFrame(({clock},dt)=>{const t=clock.elapsedTime,tx=me.pos.x+Math.cos(me.yaw)*1.6+Math.sin(me.yaw)*1.4,tz=me.pos.z-Math.sin(me.yaw)*1.6+Math.cos(me.yaw)*1.4,d=Math.hypot(tx-p.current.x,tz-p.current.z)
const mv=d>1.2;if(d>20)p.current.set(tx,0,tz);else if(mv){p.current.x+=(tx-p.current.x)*Math.min(1,dt*3);p.current.z+=(tz-p.current.z)*Math.min(1,dt*3)}
const hop=(mv?Math.abs(Math.sin(t*9))*.35:0)+pud.hop*Math.abs(Math.sin(t*14))*.5;pud.hop=Math.max(0,pud.hop-dt*1.2);const sq=mv?1+Math.sin(t*18)*.05:1+Math.sin(t*2)*.025
g.current.position.set(p.current.x,groundAt(p.current.x,p.current.z)+hop,p.current.z);g.current.scale.set(.8/sq,.8*sq,.8/sq)
g.current.rotation.y=MathUtils.lerp(g.current.rotation.y,Math.atan2(me.pos.x-p.current.x,me.pos.z-p.current.z),dt*5)
const st=useStore.getState(),sleepy=['rainy','stormy'].includes(st.weather)||(env.night>.7&&st.scene==='world'),dp=Math.hypot(me.pos.x-p.current.x,me.pos.z-p.current.z)
if(dp<3&&!st.near&&st.fade==='none')st.set({near:{name:'Pudding',desc:sleepy?'Pudding looks sleepy.':'Pudding is happy to see you.',act:talk,label:'Talk'}});else if(dp>=3.8&&st.near?.name==='Pudding')st.set({near:null})
eyes.current.scale.y=sleepy?.3:Math.sin(t*.9)>.985?.1:1;ears.current.rotation.x=MathUtils.lerp(ears.current.rotation.x,sleepy?.4:Math.sin(t*2)*.04+(mv?-.15:0),dt*4)})
return <group ref={g}>
<mesh position={[0,.55,0]} scale={[.62,.58,.55]} castShadow><sphereGeometry args={[1,28,20]}/><Fur/></mesh>
<mesh position={[0,1.2,.04]} scale={[.5,.46,.47]} castShadow><sphereGeometry args={[1,28,20]}/><Fur/></mesh>
<group ref={ears} position={[0,1.58,0]}>{[-1,1].map(x=><group key={x} position={[x*.2,0,0]} rotation={[0,0,-x*.1]}><mesh position={[0,.33,0]} scale={[.9,1,.6]} castShadow><capsuleGeometry args={[.14,.45,6,12]}/><Fur/></mesh><mesh position={[0,.33,.06]} scale={[.55,.8,.4]}><capsuleGeometry args={[.14,.4,6,12]}/><meshStandardMaterial color={SOFT} roughness={.8}/></mesh></group>)}</group>
<Bow p={[.3,1.5,.3]} s={1.15}/>
<group ref={eyes} position={[0,1.2,.46]}>{[-.2,.2].map(x=><group key={x} position={[x,0,0]}><mesh><sphereGeometry args={[.055,14,12]}/><meshStandardMaterial color="#1a1210" roughness={.15}/></mesh><mesh position={[.018,.02,.04]}><sphereGeometry args={[.016]}/><meshBasicMaterial color="#fff"/></mesh></group>)}</group>
{[-.33,.33].map(x=><mesh key={x} position={[x,1.07,.37]} scale={[1,.65,.3]}><sphereGeometry args={[.11,14,10]}/><meshStandardMaterial color="#f29aa4" transparent opacity={.6}/></mesh>)}
<mesh position={[0,1.11,.51]}><sphereGeometry args={[.035,10,8]}/><meshStandardMaterial color="#e6798f"/></mesh>
<mesh position={[0,1.07,.5]} rotation={[0,0,Math.PI]}><torusGeometry args={[.04,.008,6,14,Math.PI]}/><meshStandardMaterial color="#8a4a55"/></mesh>
<Bow p={[0,.86,.5]} s={.9}/>
{[-1,1].map(x=><mesh key={x} position={[x*.52,.6,.26]} rotation={[0,0,x*.45]} scale={[.14,.22,.14]} castShadow><sphereGeometry args={[1,14,12]}/><Fur/></mesh>)}
{[-.26,.26].map(x=><mesh key={x} position={[x,.08,.4]} scale={[.2,.11,.28]} castShadow><sphereGeometry args={[1,14,12]}/><Fur/></mesh>)}
<mesh position={[0,.45,-.52]} scale={.17}><sphereGeometry args={[1,14,12]}/><Fur/></mesh></group>}
