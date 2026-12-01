import {useEffect,useMemo,useRef} from 'react';import {useFrame} from '@react-three/fiber';import {Stars} from '@react-three/drei';import {Group} from 'three'
import Portal from '../world/Portal';import {rand} from '../world/terrain';import {me} from '../Player';import {useStore,say} from '../store';import {sfx} from '../audio'
const N=20,TIME=60
export default function Fireflies(){const g=useRef<Group>(null!),st=useRef({left:TIME,caught:new Set<number>(),done:false,last:-1}),
fl=useMemo(()=>Array.from({length:N},(_,i)=>({x:(rand(i)-.5)*40,z:(rand(i+50)-.5)*40-4,y:1+rand(i+9)*2.2,f:.3+rand(i+20)*.5,ph:rand(i+30)*6.28,a:2+rand(i+40)*3})),[])
useEffect(()=>{useStore.setState({ff:{caught:0,left:TIME,done:false}})},[])
useFrame(({clock},dt)=>{const s=st.current,t=clock.elapsedTime
g.current.children.forEach((c,i)=>{const f=fl[i];if(s.caught.has(i)){c.visible=false;return}
c.position.set(f.x+Math.sin(t*f.f+f.ph)*f.a,f.y+Math.sin(t*f.f*1.7+f.ph)*.5,f.z+Math.cos(t*f.f*.8+f.ph)*f.a)
if(!s.done&&Math.hypot(c.position.x-me.pos.x,c.position.z-me.pos.z)<1.5&&Math.abs(c.position.y-me.pos.y-1)<1.8){s.caught.add(i);sfx('catch')}})
if(!s.done){s.left-=dt;const cc=s.caught.size,sec=Math.max(0,Math.ceil(s.left));if(cc===N||s.left<=0){s.done=true;const best=Math.max(useStore.getState().bestFF,cc);useStore.setState({bestFF:best});say(cc===N?'All 20 caught! The garden is glowing.':'Time! You caught '+cc+' of 20. Best: '+best)}
if(sec!==s.last||cc!==useStore.getState().ff.caught||s.done){s.last=sec;useStore.setState({ff:{caught:cc,left:sec,done:s.done}})}}})
return <><color attach="background" args={['#070b1e']}/><fog attach="fog" args={['#0a1030',15,70]}/><ambientLight intensity={.4} color="#7f8fd0"/><directionalLight position={[-20,30,10]} intensity={.6} color="#a9b8ff"/><Stars radius={150} count={2000} factor={4} fade/>
<mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[120,120]}/><meshStandardMaterial color="#14301f" roughness={1}/></mesh>
{Array.from({length:28},(_,i)=>{const a=i/28*6.283,r=30+rand(i)*4;return <mesh key={i} position={[Math.sin(a)*r,3.5,Math.cos(a)*r-4]}><coneGeometry args={[2.2,7+rand(i+1)*3,7]}/><meshStandardMaterial color="#10301f"/></mesh>})}
<group ref={g}>{fl.map((_,i)=><mesh key={i}><sphereGeometry args={[.13,8,8]}/><meshBasicMaterial color="#d9ff7a"/><mesh><sphereGeometry args={[.4,8,8]}/><meshBasicMaterial color="#d9ff7a" transparent opacity={.2} depthWrite={false}/></mesh></mesh>)}</group>
<group position={[0,0,22]}><Portal info={{name:'Return to the village',desc:'Step back through to the main world.',to:'world'}} color="#f3c56b"/></group></>}
