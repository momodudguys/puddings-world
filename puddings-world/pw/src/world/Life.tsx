import {useMemo,useRef} from 'react';import {useFrame} from '@react-three/fiber';import {Group,Points,PointsMaterial,AdditiveBlending} from 'three'
import {height,rand} from './terrain';import {env,useStore} from '../store'
const COLS=['#f3c56b','#e86a8a','#7fc4f0','#ffffff','#c88aee']
export function Butterflies(){const g=useRef<Group>(null!),d=useMemo(()=>Array.from({length:14},(_,i)=>({cx:(rand(i)-.5)*70,cz:(rand(i+5)-.5)*70,R:2+rand(i+9)*3,s:.4+rand(i+13)*.5,ph:rand(i+17)*6.28,c:COLS[i%5]})),[])
useFrame(({clock})=>{const t=clock.elapsedTime,w=useStore.getState().weather,show=env.night<.5&&w!=='rainy'&&w!=='stormy'&&w!=='snowy';g.current.visible=show;if(!show)return
g.current.children.forEach((b,i)=>{const e=d[i],a=t*e.s+e.ph,x=e.cx+Math.sin(a)*e.R,z=e.cz+Math.cos(a*.8)*e.R;b.position.set(x,height(x,z)+1.1+Math.sin(t*1.7+e.ph)*.35,z);b.rotation.y=-a;const f=Math.sin(t*18+e.ph)*.8+.2;b.children[0].rotation.z=f;b.children[1].rotation.z=-f})})
return <group ref={g}>{d.map((e,i)=><group key={i}>{[-1,1].map(s=><group key={s}><mesh position={[s*.09,0,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.18,.14]}/><meshBasicMaterial color={e.c} side={2}/></mesh></group>)}</group>)}</group>}
export function WorldFireflies(){const ref=useRef<Points>(null!),N=60,base=useMemo(()=>Array.from({length:N},(_,i)=>{const x=(rand(i+100)-.5)*80,z=(rand(i+200)-.5)*80;return{x,z,y:height(x,z)+1+rand(i+300)*2,p:rand(i+400)*6.28}}),[]),pos=useMemo(()=>new Float32Array(N*3),[])
useFrame(({clock})=>{const t=clock.elapsedTime,m=ref.current.material as PointsMaterial;m.opacity=Math.max(0,env.night*1.2-.3);ref.current.visible=m.opacity>.02;if(!ref.current.visible)return
const a=ref.current.geometry.attributes.position;base.forEach((b,i)=>a.setXYZ(i,b.x+Math.sin(t*.5+b.p)*1.5,b.y+Math.sin(t*.9+b.p)*.4,b.z+Math.cos(t*.4+b.p)*1.5));a.needsUpdate=true})
return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={N} itemSize={3}/></bufferGeometry><pointsMaterial color="#d9ff7a" size={.35} transparent opacity={0} blending={AdditiveBlending} depthWrite={false}/></points>}
