import {useRef,useState,useEffect,useMemo} from 'react';import {useFrame,useThree} from '@react-three/fiber';import {Stars} from '@react-three/drei';import {Color,DirectionalLight,HemisphereLight,Fog,MathUtils,Object3D} from 'three'
import {env,useStore,Q} from '../store';import {me} from '../Player';import {sky} from '../fx'
const ss=(a:number,b:number,x:number)=>{const t=MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const WD={sunny:1,cloudy:.6,rainy:.4,stormy:.25,snowy:.6,foggy:.5}
const BLUE=new Color('#3f78c8'),N=new Color('#0b1330'),D=new Color('#8fc3e6'),K=new Color('#e8895a'),G=new Color('#6f7780'),c=new Color(),warm=new Color('#fff1d6'),red=new Color('#ff9a5a')
export default function DayNight(){const q=Q[useStore(s=>s.quality)],sun=useRef<DirectionalLight>(null!),moon=useRef<DirectionalLight>(null!),hemi=useRef<HemisphereLight>(null!),{scene}=useThree(),[stars,setStars]=useState(false),flash=useRef(0),tgt=useMemo(()=>new Object3D(),[])
useEffect(()=>{scene.add(tgt);sun.current.target=tgt;return()=>{scene.remove(tgt)}},[])
useFrame((_,dt)=>{const s=useStore.getState();if(s.auto){env.t=(env.t+dt/90)%1}else{const d=((s.target-env.t+1.5)%1)-.5;env.t=(env.t+d*Math.min(1,dt*1.5)+1)%1}
const a=(env.t-.25)*Math.PI*2,e=Math.sin(a),day=ss(-.15,.25,e),dusk=Math.max(0,1-Math.abs(e)/.3),wd=WD[s.weather];env.night=1-day
c.copy(N).lerp(D,day).lerp(K,dusk*.7).lerp(G,(1-wd)*day);scene.background=c.clone();scene.fog=new Fog(c.clone(),20,s.weather==='foggy'?60:s.weather==='rainy'||s.weather==='stormy'?120:260)
if(s.weather==='stormy'&&Math.random()<.004)flash.current=1;flash.current*=.9
tgt.position.copy(me.pos);sun.current.position.set(me.pos.x+Math.cos(a)*60,me.pos.y+Math.sin(a)*60,me.pos.z+20)
sun.current.intensity=day*2.4*wd+flash.current*3;sun.current.color.copy(warm).lerp(red,dusk)
moon.current.position.set(me.pos.x-Math.cos(a)*60,me.pos.y+40,me.pos.z);moon.current.intensity=(1-day)*.5
hemi.current.intensity=.25+day*.6+flash.current;hemi.current.color.copy(c).lerp(warm,.4)
sky.hor.value.copy(c).lerp(warm,.15*day);sky.top.value.copy(c).multiplyScalar(.6).lerp(BLUE,day*.4*wd);sky.sunDir.value.set(Math.cos(a),Math.sin(a),.33).normalize();sky.sunCol.value.copy(warm).lerp(red,dusk).multiplyScalar(day*(wd>.5?1:.25));const st=day<.5;if(st!==stars)setStars(st)})
return <><directionalLight ref={sun} castShadow={q.shadow} shadow-mapSize={[q.map,q.map]} shadow-camera-left={-35} shadow-camera-right={35} shadow-camera-top={35} shadow-camera-bottom={-35} shadow-camera-far={150} shadow-bias={-.0004}/>
<directionalLight ref={moon} color="#8fa8ff"/><hemisphereLight ref={hemi} groundColor="#2a3a28"/>{stars&&<Stars radius={200} depth={40} count={3000} factor={5} fade/>}</>}
