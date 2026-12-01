import {useMemo,useRef} from 'react';import {useFrame} from '@react-three/fiber';import {Points} from 'three';import {useStore,Q} from '../store';import {me} from '../Player'
export default function Precip(){const w=useStore(s=>s.weather),ref=useRef<Points>(null!),N=Q[useStore(s=>s.quality)].rain
const pos=useMemo(()=>{const a=new Float32Array(N*3);for(let i=0;i<N;i++){a[i*3]=(Math.random()-.5)*50;a[i*3+1]=Math.random()*30;a[i*3+2]=(Math.random()-.5)*50}return a},[N])
useFrame((_,dt)=>{if(!ref.current)return;const snow=w==='snowy',v=snow?2.5:30,p=ref.current.geometry.attributes.position;for(let i=0;i<N;i++){let y=p.getY(i)-v*dt;if(y<0)y=30;p.setY(i,y);if(snow)p.setX(i,p.getX(i)+Math.sin(y+i)*dt*.5)}p.needsUpdate=true;ref.current.position.set(me.pos.x,me.pos.y-2,me.pos.z)})
if(w!=='rainy'&&w!=='stormy'&&w!=='snowy')return null
return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={N} itemSize={3}/></bufferGeometry><pointsMaterial color={w==='snowy'?'#ffffff':'#9fb8d8'} size={w==='snowy'?.18:.07} transparent opacity={.75}/></points>}
