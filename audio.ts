import {useStore, env} from './store'
import {WXS} from './fx'
// All sound is synthesised in code (no audio files). Starts only after the first tap/key. Every layer has its own gain,
// driven by the scene, time of day, weather and your position, then scaled by the Master/Ambience/Effects/Music sliders.
let ctx: AudioContext | null = null, g: any = null
const noise = (c: AudioContext, type: BiquadFilterType, f: number, out: AudioNode, q = 1) => {
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const n = c.createBufferSource(); n.buffer = b; n.loop = true; n.start()
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q
  const gn = c.createGain(); gn.gain.value = 0; n.connect(fl); fl.connect(gn); gn.connect(out); return {gn, fl}
}
const CH: Record<string, number[][]> = {
  world: [[146.8, 185, 220, 277], [196, 246.9, 293.7, 370], [123.5, 146.8, 185, 220], [110, 138.6, 164.8, 207.7]],
  paris: [[174.6, 220, 261.6, 329.6], [220, 261.6, 329.6, 392], [146.8, 174.6, 220, 261.6], [130.8, 164.8, 196, 246.9]],
  fireflies: [[196, 293.7, 392, 440]], playhub: [[261.6, 329.6, 392, 523], [220, 277, 329.6, 440]], datehub: [[174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 370]], home: [[196, 246.9, 293.7, 392], [174.6, 220, 261.6, 349]], little: [[220, 277, 329.6, 415], [196, 246.9, 293.7, 370]], dream: [[146.8, 220, 293.7, 440], [164.8, 246.9, 329.6, 494]], comfort: [[130.8, 164.8, 196, 246.9], [110, 138.6, 164.8, 220]],
}
let chordI = 0
const INDOOR = new Set(['comfort', 'rainycafe', 'home', 'little', 'cooking', 'memory', 'puzzle', 'rhythm', 'bowling']), FIRE = new Set(['comfort', 'home', 'snowcabin', 'forestcabin']), WATERY: Record<string, number> = {venice: .14, lakeside: .12, fishing: .16, japan: .08, santorini: .1, beach: .22, treasure: .14}
const HUM: Record<string, number> = {paris: .08, rome: .07, venice: .06, rooftop: .05, rainycafe: .05, datehub: .03, playhub: .06, rhythm: .04}
const NIGHTY = new Set(['stargaze', 'movienight', 'forestcabin', 'snowcabin', 'fireflies', 'rooftop'])
const tick = () => {
  if (!ctx || !g) return
  const s = useStore.getState(), t = ctx.currentTime, sc = s.scene, world = sc === 'world', rain = Math.min(1, WXS.rain)
  g.master.gain.setTargetAtTime(s.mute ? 0 : s.vol.master, t, .2); g.amb.gain.setTargetAtTime(s.vol.amb, t, .2); g.fx.gain.setTargetAtTime(s.vol.fx, t, .1); g.music.gain.setTargetAtTime(s.vol.music * .5, t, .4)
  const indoor = INDOOR.has(sc)
  g.wind.gn.gain.setTargetAtTime(world ? .1 + (s.weather === 'stormy' ? .14 : 0) + (s.weather === 'snowy' ? .05 : 0) : indoor ? .02 : .04, t, .5)
  g.rain.gn.gain.setTargetAtTime((world || indoor || sc === 'snowcabin') ? rain * (indoor ? .16 : .24) : 0, t, .5); g.rain.fl.frequency.setTargetAtTime(indoor ? 900 : 2500, t, .3)
  g.water.gn.gain.setTargetAtTime(world ? env.nearWater * .2 : (WATERY[sc] || 0), t, .6)
  g.hum.gn.gain.setTargetAtTime(HUM[sc] || 0, t, .5)
  g.fire.gn.gain.setTargetAtTime(FIRE.has(sc) ? .09 : 0, t, .5)
  g.cricket.gain.setTargetAtTime((NIGHTY.has(sc) || (world && env.night > .6)) && rain < .2 ? .02 : 0, t, .5)
  if (world && env.night < .5 && rain < .2 && Math.random() < .35) chirp()
}
const chirp = () => {
  if (!ctx || !g) return
  const t = ctx.currentTime, n = 2 + Math.floor(Math.random() * 3), base = 2200 + Math.random() * 1600
  for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), e = ctx.createGain(), s = t + i * .11 + Math.random() * .03; o.type = 'sine'; o.frequency.setValueAtTime(base + i * 120, s); o.frequency.exponentialRampToValueAtTime(base * 1.35 + i * 90, s + .07); e.gain.setValueAtTime(0, s); e.gain.linearRampToValueAtTime(.05, s + .01); e.gain.exponentialRampToValueAtTime(.001, s + .09); o.connect(e); e.connect(g.amb); o.start(s); o.stop(s + .12) }
}
const pad = () => {
  if (!ctx || !g) return
  const sc = useStore.getState().scene, set = CH[sc] || CH.world, ch = set[chordI++ % set.length], t = ctx.currentTime
  g.voices.forEach((o: OscillatorNode, i: number) => o.frequency.setTargetAtTime(ch[i % ch.length] * (i > 3 ? 2 : 1), t, 1.8))
  if (sc === 'fireflies' && Math.random() < .8) { const o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'sine'; o.frequency.value = [523, 587, 659, 784, 880][Math.floor(Math.random() * 5)]; e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.12, t + .02); e.gain.exponentialRampToValueAtTime(.0005, t + 2.4); o.connect(e); e.connect(g.music); o.start(t); o.stop(t + 2.5) }
}
export const startAudio = () => {
  if (ctx) { ctx.resume(); return }
  try {
    const AC = window.AudioContext || (window as any).webkitAudioContext; ctx = new AC()
    const master = ctx.createGain(); master.connect(ctx.destination); const fx = ctx.createGain(), amb = ctx.createGain(), music = ctx.createGain(); fx.connect(master); amb.connect(master); music.connect(master)
    const osc = ctx.createOscillator(); osc.frequency.value = 4300; const cg = ctx.createGain(); cg.gain.value = 0; const lfo = ctx.createOscillator(); lfo.frequency.value = 6; const lg = ctx.createGain(); lg.gain.value = .5; const tr = ctx.createGain(); tr.gain.value = .5
    lfo.connect(lg); lg.connect(tr.gain); osc.connect(tr); tr.connect(cg); cg.connect(amb); osc.start(); lfo.start()
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(music)
    const voices = Array.from({length: 6}, (_, i) => { const o = ctx!.createOscillator(), e = ctx!.createGain(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = 220 * (i + 1) / 2; o.detune.value = (i - 3) * 4; e.gain.value = .055; o.connect(e); e.connect(lp); o.start(); return o })
    g = {master, fx, amb, music, cricket: cg, voices, wind: noise(ctx, 'lowpass', 500, amb), rain: noise(ctx, 'highpass', 2500, amb), hum: noise(ctx, 'bandpass', 600, amb, 2), water: noise(ctx, 'bandpass', 1100, amb, .6), fire: noise(ctx, 'bandpass', 420, amb, .8)}
    tick(); pad(); setInterval(tick, 400); setInterval(pad, 8000)
  } catch {}
}
export type Sfx = 'star' | 'catch' | 'talk' | 'portal' | 'pet' | 'sit' | 'photo' | 'open' | 'thunder' | 'page'
const FREQ: Record<string, number[]> = {star: [660, 990], catch: [520, 780], talk: [300, 420], portal: [160, 900], pet: [380, 520], sit: [240, 180], open: [300, 700], page: [500, 380]}
export const sfx = (k: Sfx) => {
  if (!ctx || !g) return
  const t = ctx.currentTime
  if (k === 'thunder') { const n = noise(ctx, 'lowpass', 220, g.fx); n.gn.gain.setValueAtTime(.0001, t); n.gn.gain.linearRampToValueAtTime(.9, t + .08); n.gn.gain.exponentialRampToValueAtTime(.001, t + 2.8); setTimeout(() => { try { n.gn.disconnect() } catch {} }, 3200); return }
  if (k === 'photo') { const n = noise(ctx, 'highpass', 3000, g.fx); n.gn.gain.setValueAtTime(.5, t); n.gn.gain.exponentialRampToValueAtTime(.001, t + .12); setTimeout(() => { try { n.gn.disconnect() } catch {} }, 400); return }
  if (k === 'talk') { voice(); return }
  const o = ctx.createOscillator(), e = ctx.createGain()
  const f = FREQ[k] || [400, 600]
  o.type = k === 'pet' ? 'triangle' : 'sine'; o.frequency.setValueAtTime(f[0], t); o.frequency.exponentialRampToValueAtTime(f[1], t + (k === 'portal' ? 1.1 : .18))
  e.gain.setValueAtTime(.22, t); e.gain.exponentialRampToValueAtTime(.001, t + (k === 'portal' ? 1.4 : .28)); o.connect(e); e.connect(g.fx); o.start(t); o.stop(t + 1.5)
  if (k === 'star' || k === 'open') { const o2 = ctx.createOscillator(), e2 = ctx.createGain(); o2.type = 'sine'; o2.frequency.setValueAtTime(f[1] * 1.5, t + .08); e2.gain.setValueAtTime(.001, t); e2.gain.linearRampToValueAtTime(.14, t + .1); e2.gain.exponentialRampToValueAtTime(.001, t + .5); o2.connect(e2); e2.connect(g.fx); o2.start(t); o2.stop(t + .6) }
}

// tiny synth voices used by the rhythm game
export const drum = (k: 'kick' | 'snare' | 'hat') => {
  if (!ctx || !g) return
  const t = ctx.currentTime
  if (k === 'kick') { const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .14); e.gain.setValueAtTime(.5, t); e.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(e); e.connect(g.music); o.start(t); o.stop(t + .25) }
  else { const n = noise(ctx, k === 'hat' ? 'highpass' : 'bandpass', k === 'hat' ? 7000 : 1800, g.music); n.gn.gain.setValueAtTime(k === 'hat' ? .18 : .35, t); n.gn.gain.exponentialRampToValueAtTime(.001, t + (k === 'hat' ? .05 : .14)); setTimeout(() => { try { n.gn.disconnect() } catch {} }, 300) }
}
export const note = (f: number, d = .3) => { if (!ctx || !g) return; const t = ctx.currentTime, o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; e.gain.setValueAtTime(.25, t); e.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(e); e.connect(g.fx); o.start(t); o.stop(t + d + .05) }

// Pudding's voice: a few formant-filtered 'mrrp / bwip' syllables whose pitch, speed and shape follow its mood.
const VOICE: Record<string, [number, number, number]> = {Happy: [520, 3, .11], Excited: [760, 5, .07], Curious: [600, 3, .13], Sleepy: [300, 2, .22], Playful: [680, 4, .09], Relaxed: [420, 3, .16]}
export const voice = () => {
  if (!ctx || !g) return
  const m = useStore.getState().mood, [base, n, len] = VOICE[m] || VOICE.Happy, t0 = ctx.currentTime
  for (let i = 0; i < n; i++) {
    const t = t0 + i * len * 1.15, f0 = base * (.85 + Math.random() * .5), o = ctx.createOscillator(), o2 = ctx.createOscillator(), fl = ctx.createBiquadFilter(), e = ctx.createGain(), lf = ctx.createOscillator(), lg = ctx.createGain()
    o.type = 'sawtooth'; o2.type = 'sine'; fl.type = 'bandpass'; fl.Q.value = 4; fl.frequency.setValueAtTime(900 + Math.random() * 900, t); fl.frequency.exponentialRampToValueAtTime(500 + Math.random() * 500, t + len)
    const up = m !== 'Sleepy' && Math.random() > .35; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * (up ? 1.4 : .75), t + len); o2.frequency.setValueAtTime(f0 * 2, t); o2.frequency.exponentialRampToValueAtTime(f0 * (up ? 2.8 : 1.5), t + len)
    lf.frequency.value = 22; lg.gain.value = f0 * .02; lf.connect(lg); lg.connect(o.frequency)
    e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.2, t + len * .2); e.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(fl); o2.connect(fl); fl.connect(e); e.connect(g.fx)
    o.start(t); o2.start(t); lf.start(t); o.stop(t + len + .05); o2.stop(t + len + .05); lf.stop(t + len + .05)
  }
}
