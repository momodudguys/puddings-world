import {useStore,env} from './store'
// All sound is generated in code (no files): soft wind, rain, crickets, city hum, plus small effect blips. Starts only after the first tap/key.
let ctx:AudioContext|null=null,g:any=null
const chain=(c:AudioContext,type:BiquadFilterType,f:number,out:AudioNode)=>{const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
const n=c.createBufferSource();n.buffer=b;n.loop=true;n.start();const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;const gn=c.createGain();gn.gain.value=0;n.connect(fl);fl.connect(gn);gn.connect(out);return gn}
const tick=()=>{if(!ctx||!g)return;const s=useStore.getState(),t=ctx.currentTime,w=s.weather,world=s.scene==='world',rain=world&&(w==='rainy'||w==='stormy')?(w==='stormy'?.35:.22):0
g.master.gain.setTargetAtTime(s.mute?0:s.vol.master,t,.2);g.amb.gain.setTargetAtTime(s.vol.amb,t,.2);g.fx.gain.setTargetAtTime(s.vol.fx,t,.1)
g.wind.gain.setTargetAtTime(world?(.12+(w==='stormy'?.15:0)):.04,t,.5);g.rain.gain.setTargetAtTime(rain,t,.5);g.hum.gain.setTargetAtTime(s.scene==='paris'?.07:0,t,.5)
g.cricket.gain.setTargetAtTime((s.scene==='fireflies'||(world&&env.night>.6))&&!rain?.02:0,t,.5)}
export const startAudio=()=>{if(ctx){ctx.resume();return};try{const AC=window.AudioContext||(window as any).webkitAudioContext;ctx=new AC();const master=ctx.createGain();master.connect(ctx.destination);const fx=ctx.createGain();fx.connect(master);const amb=ctx.createGain();amb.connect(master)
const osc=ctx.createOscillator();osc.frequency.value=4300;const cg=ctx.createGain();cg.gain.value=0;const lfo=ctx.createOscillator();lfo.frequency.value=6;const lg=ctx.createGain();lg.gain.value=.5;const tr=ctx.createGain();tr.gain.value=.5;lfo.connect(lg);lg.connect(tr.gain);osc.connect(tr);tr.connect(cg);cg.connect(amb);osc.start();lfo.start()
g={master,fx,amb,cricket:cg,wind:chain(ctx,'lowpass',500,amb),rain:chain(ctx,'highpass',2500,amb),hum:chain(ctx,'bandpass',600,amb)};tick();setInterval(tick,400)}catch{}}
export const sfx=(k:'star'|'catch'|'talk'|'portal')=>{if(!ctx||!g)return;const t=ctx.currentTime,o=ctx.createOscillator(),e=ctx.createGain(),f={star:[660,990],catch:[520,780],talk:[300,420],portal:[200,800]}[k]
o.type=k==='talk'?'triangle':'sine';o.frequency.setValueAtTime(f[0],t);o.frequency.exponentialRampToValueAtTime(f[1],t+.18);e.gain.setValueAtTime(.25,t);e.gain.exponentialRampToValueAtTime(.001,t+(k==='portal'?.8:.25));o.connect(e);e.connect(g.fx);o.start(t);o.stop(t+.9)}
