import {useEffect,useRef} from 'react';import {useFrame,useThree} from '@react-three/fiber';import {Group,Vector3,MathUtils} from 'three'
import {useStore,input,interact} from './store';import {groundAt,HOUSES} from './world/terrain'
export const me={pos:new Vector3(0,0,7),yaw:0}
const keys:Record<string,boolean>={},cam={yaw:0,pitch:.35,dist:7},vel=new Vector3();let vy=0
export default function Player(){const g=useRef<Group>(null!),legs=useRef<Group>(null!),{camera,gl}=useThree(),scene=useStore(s=>s.scene)
useEffect(()=>{if(scene==='world'){const h=HOUSES.find(x=>x.name===useStore.getState().last)||HOUSES[0];me.pos.set(h.x*.7,0,h.z*.7)}else me.pos.set(0,0,scene==='paris'?20:14);cam.yaw=scene==='world'?Math.atan2(me.pos.x,me.pos.z):0},[scene])
useEffect(()=>{const el=gl.domElement,ptr=new Map<number,{x:number;y:number}>();let pd=0
const kd=(e:KeyboardEvent)=>{keys[e.code]=true;if(e.code==='KeyE')interact();if(e.code==='Escape'){const s=useStore.getState();s.set({menu:!s.menu})}};const ku=(e:KeyboardEvent)=>{keys[e.code]=false}
const dn=(e:PointerEvent)=>{ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});try{el.setPointerCapture(e.pointerId)}catch{};if(ptr.size===2){const [a,b]=[...ptr.values()];pd=Math.hypot(a.x-b.x,a.y-b.y)}}
const mv=(e:PointerEvent)=>{const o=ptr.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;const k=useStore.getState().sens
if(ptr.size>=2){const [a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);cam.dist=MathUtils.clamp(cam.dist-(d-pd)*.03,3,14);pd=d}else{cam.yaw-=dx*.005*k;cam.pitch=MathUtils.clamp(cam.pitch+dy*.004*k,-.1,1.2)}}
const up=(e:PointerEvent)=>{ptr.delete(e.pointerId)};const wh=(e:WheelEvent)=>{cam.dist=MathUtils.clamp(cam.dist+e.deltaY*.005,3,14)}
addEventListener('keydown',kd);addEventListener('keyup',ku);el.addEventListener('pointerdown',dn);el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('wheel',wh)
return()=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);el.removeEventListener('pointerdown',dn);el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);el.removeEventListener('wheel',wh)}},[gl])
useFrame(({clock},dt)=>{dt=Math.min(dt,.05);const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)+input.fy,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+input.fx,sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw)
const dx=-sy*f+cy*r,dz=-cy*f-sy*r,len=Math.hypot(dx,dz),m=Math.min(1,len),sp=keys.ShiftLeft||(input.joy&&m>.85)?9:5,locked=useStore.getState().fade!=='none',go=len>.15&&!locked
vel.x=MathUtils.lerp(vel.x,go?dx/len*sp*m:0,dt*10);vel.z=MathUtils.lerp(vel.z,go?dz/len*sp*m:0,dt*10)
me.pos.x+=vel.x*dt;me.pos.z+=vel.z*dt;{const sc=useStore.getState().scene;if(sc!=='world'){const bx=sc==='paris'?40:26;me.pos.x=MathUtils.clamp(me.pos.x,-bx,bx);me.pos.z=MathUtils.clamp(me.pos.z,sc==='paris'?-60:-28,sc==='paris'?34:26)}}
const gy=groundAt(me.pos.x,me.pos.z);vy-=25*dt;me.pos.y+=vy*dt;if(me.pos.y<=gy){me.pos.y=gy;vy=0;if((keys.Space||input.jump)&&!locked)vy=8}
const spd=Math.hypot(vel.x,vel.z);if(spd>.3)me.yaw=MathUtils.lerp(me.yaw,Math.atan2(vel.x,vel.z),dt*10)
g.current.position.copy(me.pos);g.current.rotation.y=me.yaw;legs.current.children.forEach((l,i)=>{l.rotation.x=Math.sin(clock.elapsedTime*spd*1.6+i*Math.PI)*Math.min(1,spd/4)*.8});g.current.children[0].position.y=1+Math.abs(Math.sin(clock.elapsedTime*spd*1.6))*.05*Math.min(1,spd/4)
const cp=new Vector3(me.pos.x+sy*Math.cos(cam.pitch)*cam.dist,me.pos.y+1.5+Math.sin(cam.pitch)*cam.dist,me.pos.z+cy*Math.cos(cam.pitch)*cam.dist)
cp.y=Math.max(cp.y,groundAt(cp.x,cp.z)+.6);camera.position.lerp(cp,Math.min(1,dt*8));camera.lookAt(me.pos.x,me.pos.y+1.3,me.pos.z)})
return <group ref={g}><mesh position={[0,1,0]} castShadow><capsuleGeometry args={[.3,.7,6,12]}/><meshStandardMaterial color="#2e5d6b" roughness={.8}/></mesh>
<mesh position={[0,1.75,0]} castShadow><sphereGeometry args={[.25,20,16]}/><meshStandardMaterial color="#e2b48f"/></mesh><mesh position={[0,1.85,-.03]} scale={[1,.8,1]}><sphereGeometry args={[.27,20,12]}/><meshStandardMaterial color="#2a1a12"/></mesh>
<group ref={legs}>{[-.12,.12].map(x=><mesh key={x} position={[x,.4,0]}><capsuleGeometry args={[.1,.4,4,8]}/><meshStandardMaterial color="#3a3226"/></mesh>)}</group></group>}
