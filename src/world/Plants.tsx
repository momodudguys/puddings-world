import {useLayoutEffect,useMemo,useRef} from 'react';import {ConeGeometry,DoubleSide,MeshStandardMaterial,InstancedMesh,Object3D,Color} from 'three'
import {height,rand} from './terrain';import {useStore,Q} from '../store';import {windify} from '../fx'
const pond=(x:number,z:number)=>Math.hypot(x+30,z-18)<15
export function Grass(){const n=Q[useStore(s=>s.quality)].grass,ref=useRef<InstancedMesh>(null!)
const geo=useMemo(()=>{const g=new ConeGeometry(.05,.55,3,1,true);g.translate(0,.275,0);return g},[]),mat=useMemo(()=>{const m=new MeshStandardMaterial({roughness:1,side:DoubleSide});windify(m,.12,true);return m},[])
useLayoutEffect(()=>{const o=new Object3D(),c=new Color();let k=0;for(let i=0;i<n*4&&k<n;i++){const a=rand(i*3+1)*6.283,r=15+Math.sqrt(rand(i*3+2))*50,x=Math.sin(a)*r,z=Math.cos(a)*r,h=height(x,z);if(h<-.8||pond(x,z))continue
o.position.set(x,h,z);o.rotation.y=rand(i)*6;const s=.7+rand(i+7)*.9;o.scale.set(s,s*(.8+rand(i+9)*.8),s);o.updateMatrix();ref.current.setMatrixAt(k,o.matrix);ref.current.setColorAt(k,c.set(rand(i+5)>.5?'#3f8a4a':'#5aa05a').offsetHSL(0,0,(rand(i+11)-.5)*.1));k++}
ref.current.count=k;ref.current.instanceMatrix.needsUpdate=true;ref.current.instanceColor!.needsUpdate=true},[n])
return <instancedMesh ref={ref} args={[geo,mat,n]} receiveShadow/>}
export function Flowers(){const n=Math.round(Q[useStore(s=>s.quality)].grass/12),ref=useRef<InstancedMesh>(null!)
useLayoutEffect(()=>{const o=new Object3D(),c=new Color();let k=0;for(let i=0;i<n*3&&k<n;i++){const a=rand(i*5+1)*6.283,r=16+Math.sqrt(rand(i*5+2))*45,x=Math.sin(a)*r,z=Math.cos(a)*r,h=height(x,z);if(h<-.8||pond(x,z))continue
o.position.set(x,h+.4,z);o.scale.setScalar(.8+rand(i)*.6);o.updateMatrix();ref.current.setMatrixAt(k,o.matrix);ref.current.setColorAt(k,c.set(['#f3c56b','#e86a8a','#ffffff','#c88aee','#ff9a5a'][i%5]));k++}
ref.current.count=k;ref.current.instanceMatrix.needsUpdate=true;ref.current.instanceColor!.needsUpdate=true},[n])
return <instancedMesh ref={ref} args={[undefined,undefined,n]}><sphereGeometry args={[.11,8,6]}/><meshStandardMaterial roughness={.7}/></instancedMesh>}
