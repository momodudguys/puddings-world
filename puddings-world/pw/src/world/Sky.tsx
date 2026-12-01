import {useMemo,useRef} from 'react';import {useFrame} from '@react-three/fiber';import {Group,BackSide,MeshBasicMaterial} from 'three'
import {sky} from '../fx';import {me} from '../Player';import {env,useStore} from '../store';import {rand} from './terrain'
const VS='varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const FS='varying vec3 vP;uniform vec3 top;uniform vec3 hor;uniform vec3 sunDir;uniform vec3 sunCol;void main(){vec3 d=normalize(vP);float h=clamp(d.y,0.,1.);vec3 c=mix(hor,top,pow(h,.6));float s=max(dot(d,sunDir),0.);c+=sunCol*(pow(s,600.)*2.+pow(s,12.)*.25);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
export function SkyDome(){const g=useRef<Group>(null!);useFrame(()=>g.current.position.copy(me.pos))
return <group ref={g}><mesh renderOrder={-1}><sphereGeometry args={[300,32,16]}/><shaderMaterial vertexShader={VS} fragmentShader={FS} uniforms={sky} side={BackSide} depthWrite={false} fog={false}/></mesh></group>}
const OFF=[[-1,0,0],[0,.4,0],[1,0,0],[.5,-.1,.6]]
export function Clouds(){const g=useRef<Group>(null!),mat=useMemo(()=>new MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.9,fog:false,depthWrite:false}),[]),d=useMemo(()=>Array.from({length:14},(_,i)=>({x:(rand(i)-.5)*320,y:55+rand(i+3)*30,z:(rand(i+6)-.5)*320,s:5+rand(i+9)*6,v:1+rand(i+12)*2})),[])
useFrame((_,dt)=>{const w=useStore.getState().weather,dark=w==='stormy'?.45:w==='rainy'?.6:1,sc=w==='sunny'?.8:1.6;mat.color.setScalar((.3+.7*(1-env.night))*dark)
g.current.children.forEach((c,i)=>{c.position.x+=d[i].v*dt;if(c.position.x>170)c.position.x=-170;const k=c.scale.x+(sc-c.scale.x)*Math.min(1,dt*.5);c.scale.set(k,k,k)})})
return <group ref={g}>{d.map((e,i)=><group key={i} position={[e.x,e.y,e.z]}>{OFF.map(([ox,oy,oz],j)=><mesh key={j} material={mat} position={[ox*e.s,oy*e.s,oz*e.s]} scale={[1,.5,1]}><sphereGeometry args={[e.s*.7,12,8]}/></mesh>)}</group>)}</group>}
