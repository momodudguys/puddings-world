import {useStore} from '../store'
const ss=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export const height=(x:number,z:number)=>{const r=Math.hypot(x,z);let h=Math.sin(x*.05)*Math.cos(z*.04)*3+Math.sin(x*.11+z*.07)*1.1+Math.sin(x*.3)*Math.cos(z*.27)*.25
h*=ss(16,32,r);h-=4.5*Math.exp(-((x+30)**2+(z-18)**2)/90)*ss(10,20,r);return h+ss(70,110,r)*26}
export const groundAt=(x:number,z:number)=>useStore.getState().scene==='world'?height(x,z):0
export const rand=(s:number)=>{const v=Math.sin(s*127.1)*43758.5453;return v-Math.floor(v)}
export const HOUSES=[
{name:'Date House',desc:'Enter a world of beautiful dates and adventures.',to:'paris' as const,color:'#b5534a'},
{name:'Comfort House',desc:'A quiet, warm place to rest.',color:'#8a6a3d'},
{name:'Playhouse',desc:'Catch fireflies in a moonlit garden. More games soon.',to:'fireflies' as const,color:'#2e8b6a'},
{name:'Little Things House',desc:'Letters, gifts and small surprises.',color:'#9a5f7a'},
{name:"Pudding's Home",desc:'Where Pudding lives.',color:'#c28a3a'},
{name:'Dream Portal',desc:'Floating islands to discover.',color:'#4a5fa8'}
].map((h,i)=>{const a=i*Math.PI/3+.5;return{...h,x:Math.sin(a)*13,z:-Math.cos(a)*13,rot:Math.atan2(-Math.sin(a),Math.cos(a))}})
