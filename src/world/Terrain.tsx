import {useMemo,useLayoutEffect,useRef} from 'react';import {PlaneGeometry,BufferAttribute,Color,InstancedMesh,Object3D,MeshStandardMaterial} from 'three';import {windify,ripple} from '../fx'
import {height,rand,HOUSES} from './terrain';import {useStore,Q} from '../store';import {P} from '../styleGuide'
export function Ground(){const seg=Q[useStore(s=>s.quality)].seg,geo=useMemo(()=>{const g=new PlaneGeometry(260,260,seg,seg);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3),col=new Color()
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=height(x,z),r=Math.hypot(x,z);p.setY(i,h)
col.set(h<-1.4?'#5a4a35':h>16?'#8a8c86':h>7?P.forest:r<7?P.stone:'#3b7547').offsetHSL(0,0,Math.sin(x*.7)*Math.cos(z*.9)*.035+rand(i)*.02);c.set([col.r,col.g,col.b],i*3)}
g.setAttribute('color',new BufferAttribute(c,3));g.computeVertexNormals();return g},[seg])
return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors roughness={1}/></mesh>}
export function Trees(){const cm=useMemo(()=>{const m=new MeshStandardMaterial({roughness:.85});windify(m,.1);return m},[]),nt=Q[useStore(s=>s.quality)].trees,t=useRef<InstancedMesh>(null!),c=useRef<InstancedMesh>(null!)
const pts=useMemo(()=>{const a:number[][]=[];for(let i=0;a.length<nt&&i<4000;i++){const x=(rand(i)-.5)*190,z=(rand(i+9999)-.5)*190,r=Math.hypot(x,z)
if(r<24||r>85||Math.hypot(x+30,z-18)<17)continue;a.push([x,z,.8+rand(i+5)*1.1])}return a},[nt])
useLayoutEffect(()=>{const o=new Object3D();pts.forEach(([x,z,s],i)=>{const y=height(x,z);o.position.set(x,y+1.2*s,z);o.scale.set(s,s,s);o.rotation.y=i;o.updateMatrix();t.current.setMatrixAt(i,o.matrix)
o.position.set(x,y+3.6*s,z);o.scale.set(s*1.5,s*2,s*1.5);o.updateMatrix();c.current.setMatrixAt(i,o.matrix);c.current.setColorAt(i,new Color(i%3?P.forest:P.emerald))})
c.current.instanceMatrix.needsUpdate=true;c.current.instanceColor!.needsUpdate=true},[pts])
return <>
<instancedMesh ref={t} args={[undefined,undefined,pts.length]} castShadow><cylinderGeometry args={[.2,.32,2.4,6]}/><meshStandardMaterial color={P.wood}/></instancedMesh>
<instancedMesh ref={c} args={[undefined,undefined,pts.length]} material={cm} castShadow><icosahedronGeometry args={[1,2]}/></instancedMesh></>}
function Pond(){const m=useMemo(()=>{const x=new MeshStandardMaterial({color:'#2b6f8f',roughness:.05,metalness:.5,transparent:true,opacity:.85});ripple(x);return x},[]);return <mesh position={[-30,-1.2,18]} rotation={[-Math.PI/2,0,0]} material={m}><ringGeometry args={[.01,14,64,12]}/></mesh>}
export function Landmarks(){return <>
<mesh position={[0,.12,0]} receiveShadow><cylinderGeometry args={[6,6.4,.24,48]}/><meshStandardMaterial color={P.stone} roughness={.9}/></mesh>
<mesh position={[0,.5,0]} castShadow><cylinderGeometry args={[2.4,2.6,.7,32]}/><meshStandardMaterial color={P.cream}/></mesh>
<mesh position={[0,.82,0]}><cylinderGeometry args={[2.1,2.1,.1,32]}/><meshStandardMaterial color="#3b8fb0" roughness={.1} metalness={.3}/></mesh>
<mesh position={[0,1.6,0]} castShadow><cylinderGeometry args={[.3,.45,1.8,12]}/><meshStandardMaterial color={P.cream}/></mesh>
<group position={[-12,height(-12,-30),-30]}><mesh position={[0,3,0]} castShadow><cylinderGeometry args={[.8,1.3,6,8]}/><meshStandardMaterial color={P.wood}/></mesh>
{[[0,8,0,5],[-3,7,1,3.5],[3,7,-1,3.6]].map(([x,y,z,r],i)=><mesh key={i} position={[x,y,z]} castShadow><icosahedronGeometry args={[r,2]}/><meshStandardMaterial color={P.emerald} roughness={.9}/></mesh>)}</group>
<Pond/>{HOUSES.map(h=>{const l=Math.hypot(h.x,h.z);return <mesh key={h.name} position={[h.x*.6,.06,h.z*.6]} rotation={[0,Math.atan2(h.x,h.z),0]} receiveShadow><boxGeometry args={[1.8,.1,l*.55]}/><meshStandardMaterial color="#a8987a" roughness={1}/></mesh>})}</>}
