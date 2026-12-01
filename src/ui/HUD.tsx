import {useEffect,useRef,useState} from 'react';import type {PointerEvent as PE} from 'react';import {useStore,env,input,interact,isTouch,Weather,Quality} from '../store'
const T:[string,number][]=[['Morning',.3],['Afternoon',.55],['Sunset',.73],['Evening',.8],['Night',.95]],W:Weather[]=['sunny','cloudy','rainy','stormy','snowy','foggy'],QS:Quality[]=['low','medium','high']
const label=(t:number)=>t<.22?'Night':t<.42?'Morning':t<.66?'Afternoon':t<.77?'Sunset':t<.85?'Evening':'Night'
const PLACE={world:'Pudding\u2019s Village',paris:'Paris, Evening',fireflies:'Moonlit Garden'}
function Joystick(){const knob=useRef<HTMLDivElement>(null),id=useRef(-1)
const upd=(e:PE<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect(),R=r.width/2;let dx=(e.clientX-r.left-R)/R,dy=(e.clientY-r.top-R)/R;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l};input.fx=dx;input.fy=-dy;input.joy=true;knob.current!.style.transform=`translate(${dx*R*.55}px,${dy*R*.55}px)`}
const end=()=>{input.fx=0;input.fy=0;input.joy=false;id.current=-1;if(knob.current)knob.current.style.transform='translate(0,0)'}
return <div className="joy" onPointerDown={e=>{id.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);upd(e)}} onPointerMove={e=>{if(id.current===e.pointerId)upd(e)}} onPointerUp={end} onPointerCancel={end}><div ref={knob} className="knob"/></div>}
const Slider=({n,k}:{n:string;k:'master'|'amb'|'fx'})=>{const s=useStore();return <label className="sl">{n}<input type="range" min="0" max="1" step=".05" value={s.vol[k]} onChange={e=>s.set({vol:{...s.vol,[k]:+e.target.value}})}/></label>}
export default function HUD(){const s=useStore(),[tl,setT]=useState('');useEffect(()=>{const i=setInterval(()=>setT(label(env.t)),400);return()=>clearInterval(i)},[])
const inWorld=s.scene==='world',n=s.near,can=!!(n?.to||n?.act)&&s.fade==='none'
return <div className="hud"><div className="panel top"><b>{PLACE[s.scene]}</b>{inWorld&&<span>{tl}</span>}{inWorld&&<span>{s.weather}</span>}{inWorld&&<span>{'\u2605'} {s.stars.length}/12</span>}{s.scene==='fireflies'&&<span>Fireflies {s.ff.caught}/20 · {s.ff.done?'done':s.ff.left+'s'} · best {s.bestFF}</span>}</div>
<button className="panel gear" aria-label="Menu" onClick={()=>s.set({menu:!s.menu})}>{s.menu?'\u2715':'\u2630'}</button>
{s.menu&&<div className="panel menu"><h3>Menu</h3>
{inWorld&&<><h4>Time</h4><div className="row">{T.map(([nm,v])=><button key={nm} className={!s.auto&&Math.abs(s.target-v)<.01?'on':''} onClick={()=>s.set({target:v,auto:false})}>{nm}</button>)}<button className={s.auto?'on':''} onClick={()=>s.set({auto:!s.auto})}>Auto</button></div>
<h4>Weather</h4><div className="row">{W.map(w=><button key={w} className={s.weather===w?'on':''} onClick={()=>s.set({weather:w})}>{w}</button>)}</div></>}
<h4>Sound</h4><Slider n="Master" k="master"/><Slider n="Ambience" k="amb"/><Slider n="Effects" k="fx"/><div className="row"><button className={s.mute?'on':''} onClick={()=>s.set({mute:!s.mute})}>{s.mute?'Muted':'Mute'}</button></div>
<h4>Graphics</h4><div className="row">{QS.map(q=><button key={q} className={s.quality===q?'on':''} onClick={()=>s.set({quality:q})}>{q}</button>)}</div>
<h4>Camera sensitivity</h4><input type="range" min=".5" max="2" step=".1" value={s.sens} onChange={e=>s.set({sens:+e.target.value})}/>
<p className="small">{s.visited.length} places visited · progress saves automatically</p></div>}
{s.line&&<div className="panel speech">{s.line}</div>}
{n&&s.fade==='none'&&<div className="panel prompt"><b>{n.name}</b><span>{n.desc}</span>{can?(!isTouch&&<div><kbd>E</kbd> {n.label||'Enter'}</div>):<em>Sealed — not built yet</em>}</div>}
{isTouch&&<><Joystick/><button className="act jump" onPointerDown={()=>{input.jump=true}} onPointerUp={()=>{input.jump=false}} onPointerCancel={()=>{input.jump=false}} onPointerLeave={()=>{input.jump=false}}>Jump</button>{can&&<button className="act enter" onPointerDown={interact}>{n?.label||'Enter'}</button>}</>}
{!isTouch&&<div className="hint">WASD move · Shift run · Space jump · drag to look · scroll to zoom · E interact · Esc menu</div>}
<div className={'veil '+s.fade}/></div>}
