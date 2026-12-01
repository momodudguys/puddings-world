import {create} from 'zustand';import {sfx} from './audio'
export type SceneId='world'|'paris'|'fireflies'
export type Weather='sunny'|'cloudy'|'rainy'|'stormy'|'snowy'|'foggy'
export type Near={name:string;desc:string;to?:SceneId;act?:()=>void;label?:string}|null
export type Quality='low'|'medium'|'high'
export const Q={low:{dpr:1,shadow:false,map:512,trees:90,grass:1500,seg:90,rain:700,aa:false},medium:{dpr:1.5,shadow:true,map:1024,trees:200,grass:4000,seg:130,rain:1500,aa:false},high:{dpr:2,shadow:true,map:2048,trees:320,grass:8000,seg:170,rain:2500,aa:true}}
export const isTouch=typeof window!=='undefined'&&(matchMedia('(pointer:coarse)').matches||'ontouchstart' in window)
let saved:any={};try{saved=JSON.parse(localStorage.getItem('pw')||'{}')}catch{}
export const env={t:saved.t??.55,night:0}
export const input={fx:0,fy:0,joy:false,jump:false}
interface S{scene:SceneId;target:number;auto:boolean;weather:Weather;near:Near;fade:'none'|'out'|'in';visited:string[];quality:Quality;sens:number;menu:boolean;stars:number[];vol:{master:number;amb:number;fx:number};mute:boolean;line:string;ff:{caught:number;left:number;done:boolean};bestFF:number;last:string;set:(p:Partial<S>)=>void;enter:(to:SceneId)=>void}
export const useStore=create<S>((set,get)=>({scene:'world',target:saved.t??.55,auto:false,weather:saved.weather??'sunny',near:null,fade:'none',visited:saved.visited??[],quality:saved.quality??(isTouch?'low':'high'),sens:saved.sens??1,menu:false,stars:saved.stars??[],vol:saved.vol??{master:.6,amb:.6,fx:.8},mute:!!saved.mute,line:'',ff:{caught:0,left:60,done:false},bestFF:saved.bestFF??0,last:'',
set:p=>set(p),
enter:to=>{if(get().fade!=='none')return;sfx('portal');set({fade:'out',last:get().scene==='world'?(get().near?.name||''):get().last});setTimeout(()=>{set({scene:to,fade:'in',near:null,visited:[...new Set([...get().visited,to])]});setTimeout(()=>set({fade:'none'}),1100)},1300)}}))
useStore.subscribe(s=>{try{localStorage.setItem('pw',JSON.stringify({t:s.target,weather:s.weather,visited:s.visited,quality:s.quality,sens:s.sens,stars:s.stars,vol:s.vol,mute:s.mute,bestFF:s.bestFF}))}catch{}})
export const interact=()=>{const s=useStore.getState(),n=s.near;if(n?.to)s.enter(n.to);else n?.act?.()}
let tm:any;export const say=(t:string)=>{useStore.setState({line:t});clearTimeout(tm);tm=setTimeout(()=>useStore.setState({line:''}),4500)}
