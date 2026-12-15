import {create} from 'zustand'
import {Vector3} from 'three'
import {sfx} from './audio'

export type SceneId = string
export type Weather = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy' | 'foggy'
export type Quality = 'low' | 'medium' | 'high'
export type Style = 'vortex' | 'bloom' | 'warp' | 'dissolve'
export type Near = {name: string; desc: string; to?: SceneId; act?: () => void; label?: string; act2?: () => void; label2?: string; pos?: Vector3; color?: string; style?: Style} | null
export const Q = {
  low: {dpr: 1, shadow: false, map: 512, trees: 90, grass: 2500, seg: 100, rain: 700, aa: false, post: false},
  medium: {dpr: 1.5, shadow: true, map: 1024, trees: 200, grass: 7000, seg: 150, rain: 1500, aa: false, post: true},
  high: {dpr: 2, shadow: true, map: 2048, trees: 320, grass: 15000, seg: 220, rain: 2500, aa: true, post: true},
}
export const isTouch = typeof window !== 'undefined' && (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window)
let saved: any = {}; try { saved = JSON.parse(localStorage.getItem('pw') || '{}') } catch {}
export const env = {t: saved.t ?? .55, night: 0, nearWater: 0}
export const input = {fx: 0, fy: 0, joy: false, jump: false, lock: false}
// Mutable per-frame state (not React state): the portal cinematic, the arrival warp, and the current seat.
export const cine = {on: false, k: 0, name: '', pos: new Vector3(), color: '#7fe3c0', style: 'vortex' as Style}
export const arrive = {t: 9}
export const seat = {on: false, x: 0, y: 0, z: 0, yaw: 0}

export type Letter = {title: string; text: string} | null
interface S {
  scene: SceneId; target: number; auto: boolean; weather: Weather; near: Near; fade: 'none' | 'out' | 'in'; vstyle: Style
  visited: string[]; seen: string[]; quality: Quality; sens: number; menu: boolean; panel: 'none' | 'map' | 'journal'
  stars: number[]; chests: number[]; notes: number[]; photos: number
  vol: {master: number; amb: number; fx: number; music: number}; mute: boolean
  line: string; who: string; mood: string; ff: {caught: number; left: number; done: boolean}; bestFF: number; last: string
  letter: Letter; flash: number; warp: {x: number; z: number} | null
  gline: string; pads: number; best: Record<string, number>; trophies: string[]; crystals: number[]; worn: string; homeCfg: Record<string, number>; decor: number[][]; flowers: number[][]; gifts: number[]; mynotes: string[]; fed: number
  set: (p: Partial<S>) => void; enter: (to: SceneId, style?: Style) => void; travel: (x: number, z: number) => void
}
export const useStore = create<S>((set, get) => ({
  scene: 'world', target: saved.t ?? .55, auto: false, weather: saved.weather ?? 'sunny', near: null, fade: 'none', vstyle: 'vortex',
  visited: saved.visited ?? [], seen: saved.seen ?? [], quality: saved.quality ?? (isTouch ? 'low' : 'high'), sens: saved.sens ?? 1, menu: false, panel: 'none',
  stars: saved.stars ?? [], chests: saved.chests ?? [], notes: saved.notes ?? [], photos: saved.photos ?? 0,
  vol: {master: .6, amb: .6, fx: .8, music: .35, ...(saved.vol || {})}, mute: !!saved.mute,
  line: '', who: 'Pudding', mood: 'Happy', ff: {caught: 0, left: 60, done: false}, bestFF: saved.bestFF ?? 0, last: '', letter: null, flash: 0, warp: null,
  gline: '', pads: 0, best: saved.best ?? {}, trophies: saved.trophies ?? [], crystals: saved.crystals ?? [], worn: saved.worn ?? '', homeCfg: saved.homeCfg ?? {}, decor: saved.decor ?? [], flowers: saved.flowers ?? [], gifts: saved.gifts ?? [], mynotes: saved.mynotes ?? [], fed: saved.fed ?? 0,
  set: p => set(p),
  // Cinematic portal sequence: walk + camera dolly (1.5s) -> style-specific veil (1.2s) -> scene swap -> arrival warp.
  enter: (to, style) => {
    const s = get(); if (s.fade !== 'none' || cine.on) return
    const st = style || s.near?.style || 'vortex'
    sfx('portal'); cine.on = true; cine.k = 0; cine.name = s.near?.name || ''; cine.style = st; cine.color = s.near?.color || '#7fe3c0'
    if (s.near?.pos) cine.pos.copy(s.near.pos)
    set({last: s.scene === 'world' ? (s.near?.name || '') : s.last, vstyle: st, menu: false, panel: 'none'})
    setTimeout(() => set({fade: 'out'}), 1500)
    setTimeout(() => {
      cine.on = false; arrive.t = 0
      set({scene: to, fade: 'in', near: null, visited: [...new Set([...get().visited, to])]})
      setTimeout(() => set({fade: 'none'}), 1300)
    }, 2800)
  },
  travel: (x, z) => {
    if (get().fade !== 'none' || cine.on) return
    set({vstyle: 'bloom', fade: 'out', panel: 'none', menu: false})
    setTimeout(() => { set({warp: {x, z}, fade: 'in'}); arrive.t = .4; setTimeout(() => set({fade: 'none'}), 900) }, 700)
  },
}))
useStore.subscribe(s => {
  try { localStorage.setItem('pw', JSON.stringify({t: s.target, weather: s.weather, visited: s.visited, seen: s.seen, quality: s.quality, sens: s.sens, stars: s.stars, chests: s.chests, notes: s.notes, photos: s.photos, vol: s.vol, mute: s.mute, bestFF: s.bestFF, best: s.best, trophies: s.trophies, crystals: s.crystals, worn: s.worn, homeCfg: s.homeCfg, decor: s.decor, flowers: s.flowers, gifts: s.gifts, mynotes: s.mynotes, fed: s.fed})) } catch {}
})
export const interact = () => { const s = useStore.getState(); if (s.letter) { s.set({letter: null}); return } const n = s.near; if (n?.to) s.enter(n.to, n.style); else n?.act?.() }
export const interact2 = () => { useStore.getState().near?.act2?.() }
let tm: any
export const say = (t: string, who = 'Pudding') => { useStore.setState({line: t, who}); clearTimeout(tm); tm = setTimeout(() => useStore.setState({line: ''}), 5200) }

// ---- mini-game helpers --------------------------------------------------------------------------------------------------------------------
export const gameLine = (t: string) => useStore.setState({gline: t})
export const win = (id: string, score: number, msg: string, higherBetter = true) => {
  const s = useStore.getState(), old = s.best[id], better = old === undefined || (higherBetter ? score > old : score < old)
  useStore.setState({best: better ? {...s.best, [id]: score} : s.best, trophies: s.trophies.includes(id) ? s.trophies : [...s.trophies, id]})
  sfx('star'); say(msg + (better && old !== undefined ? '  New best!' : ''), 'Playhouse')
}

// Game objects that move (golf ball etc.) publish their own prompt through this.
export const nearIf = (cond: boolean, info: NonNullable<Near>) => {
  const s = useStore.getState()
  if (cond) { if ((!s.near || s.near.name === 'Pudding' || s.near.name === info.name) && s.fade === 'none' && s.near?.act !== info.act) s.set({near: info}) }
  else if (s.near?.name === info.name) s.set({near: null})
}
