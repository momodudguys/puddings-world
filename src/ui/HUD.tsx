import {useEffect, useMemo, useRef, useState} from 'react'
import type {PointerEvent as PE, MouseEvent as ME, ReactNode} from 'react'
import {useStore, env, input, interact, interact2, isTouch, Weather, Quality, cine} from '../store'
import {me, doEmote} from '../Player'
import {HOUSES, PATHS, STREAM, POND, height, WATER_Y, streamDist, LANDMARKS, CHESTS, GEMS} from '../world/terrain'
import {NAMES} from '../scenes/meta'
import {NOTES} from '../content'

const T: [string, number][] = [['Morning', .3], ['Afternoon', .55], ['Sunset', .73], ['Evening', .8], ['Night', .95]], W: Weather[] = ['sunny', 'cloudy', 'rainy', 'stormy', 'snowy', 'foggy'], QS: Quality[] = ['low', 'medium', 'high']
const label = (t: number) => t < .22 ? 'Night' : t < .42 ? 'Morning' : t < .66 ? 'Afternoon' : t < .77 ? 'Sunset' : t < .85 ? 'Evening' : 'Night'
const IC: Record<string, string> = {
  sun: 'M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8',
  moon: 'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z', cloud: 'M7 18a4 4 0 010-8 5 5 0 019.6-1A4.5 4.5 0 0117 18z',
  rain: 'M7 14a4 4 0 010-8 5 5 0 019.6-1A4.5 4.5 0 0117 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3', storm: 'M7 13a4 4 0 010-8 5 5 0 019.6-1A4.5 4.5 0 0117 13zM12 13l-2 4h3l-2 4',
  snow: 'M12 3v18M4 7.5l16 9M4 16.5l16-9', fog: 'M4 8h16M6 12h14M4 16h16', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', book: 'M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM5 18a2 2 0 012-2h12', vol: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 010 6', mute: 'M4 10v4h4l5 4V6L8 10zM16 9l5 6M21 9l-5 6',
  gear: 'M12 9a3 3 0 100 6 3 3 0 000-6M19 12l2-1-1-3-2 .5-1.5-1.5L17 5l-3-1-1 2h-2L10 4 7 5l.5 2L6 8.5 4 8l-1 3 2 1v1l-2 1 1 3 2-.5 1.5 1.5L7 19l3 1 1-2h2l1 2 3-1-.5-2 1.5-1.5 2 .5 1-3-2-1z', x: 'M6 6l12 12M18 6L6 18', cam: 'M4 8h4l2-2h4l2 2h4v11H4zM12 11a3 3 0 100 6 3 3 0 000-6',
}
const Ic = ({n, s = 20}: {n: string; s?: number}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={IC[n]} /></svg>
const wIc = (w: Weather, night: boolean) => w === 'sunny' ? (night ? 'moon' : 'sun') : w === 'cloudy' ? 'cloud' : w === 'rainy' ? 'rain' : w === 'stormy' ? 'storm' : w === 'snowy' ? 'snow' : 'fog'

function Joystick() {
  const knob = useRef<HTMLDivElement>(null), id = useRef(-1)
  const upd = (e: PE<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(), R = r.width / 2; let dx = (e.clientX - r.left - R) / R, dy = (e.clientY - r.top - R) / R; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l } input.fx = dx; input.fy = -dy; input.joy = true; knob.current!.style.transform = `translate(${dx * R * .55}px,${dy * R * .55}px)` }
  const end = () => { input.fx = 0; input.fy = 0; input.joy = false; id.current = -1; if (knob.current) knob.current.style.transform = 'translate(0,0)' }
  return <div className="joy" onPointerDown={e => { id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); upd(e) }} onPointerMove={e => { if (id.current === e.pointerId) upd(e) }} onPointerUp={end} onPointerCancel={end}><div ref={knob} className="knob" /></div>
}
const Slider = ({n, k}: {n: string; k: 'master' | 'amb' | 'fx' | 'music'}) => { const s = useStore(); return <label className="sl">{n}<input type="range" min="0" max="1" step=".05" value={s.vol[k]} onChange={e => s.set({vol: {...s.vol, [k]: +e.target.value}})} /></label> }
const Overlay = ({title, onClose, children, wide}: {title: string; onClose: () => void; children: ReactNode; wide?: boolean}) => <div className="scrim" onPointerDown={e => { if (e.target === e.currentTarget) onClose() }}><div className={'panel sheet' + (wide ? ' wide' : '')}><div className="sheethead"><h2>{title}</h2><button className="icon" onClick={onClose} aria-label="Close"><Ic n="x" /></button></div>{children}</div></div>

function MapView() {
  const s = useStore(), cv = useRef<HTMLCanvasElement>(null), R = 92, S = 380
  const base = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!, im = g.createImageData(S, S)
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i / S - .5) * R * 2, z = (j / S - .5) * R * 2, r = Math.hypot(x, z), o = (j * S + i) * 4; let cr: number, cg: number, cb: number
      if (r > R - 3) { cr = 10; cg = 16; cb = 24 } else {
        const h = height(x, z), sd = streamDist(x, z)
        if (h < WATER_Y - .3 && Math.hypot(x - POND.x, z - POND.z) < POND.r + 2 || sd < 1.1) { cr = 58; cg = 120; cb = 150 } else if (h > 16) { cr = 150; cg = 150; cb = 146 } else { const k = Math.min(1, Math.max(0, (h + 2) / 14)); cr = 52 + k * 50; cg = 104 + k * 30; cb = 62 + k * 30 }
      }
      im.data[o] = cr; im.data[o + 1] = cg; im.data[o + 2] = cb; im.data[o + 3] = 255
    }
    g.putImageData(im, 0, 0); return c
  }, [])
  const px = (x: number) => (x / (R * 2) + .5) * S, pz = (z: number) => (z / (R * 2) + .5) * S
  useEffect(() => {
    let raf = 0
    const draw = () => {
      const g = cv.current!.getContext('2d')!; g.drawImage(base, 0, 0)
      g.strokeStyle = 'rgba(225,200,150,.85)'; g.lineWidth = 2; PATHS.forEach(p => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(px(q[0]), pz(q[1])) : g.moveTo(px(q[0]), pz(q[1]))); g.stroke() })
      g.font = '600 11px Inter, system-ui, sans-serif'; g.textAlign = 'center'
      LANDMARKS.forEach(l => { const seen = s.seen.includes(l.name); g.fillStyle = seen ? 'rgba(255,255,255,.92)' : 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(px(l.x), pz(l.z), 3.5, 0, 6.28); g.fill(); g.fillText(seen ? l.name : '?', px(l.x), pz(l.z) - 8) })
      HOUSES.forEach(h => { const seen = s.seen.includes(h.name); g.fillStyle = seen ? h.glow : 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(px(h.x), pz(h.z), 6, 0, 6.28); g.fill(); g.strokeStyle = '#0b1220'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.fillText(seen ? h.name : '?', px(h.x), pz(h.z) - 11) })
      g.save(); g.translate(px(me.pos.x), pz(me.pos.z)); g.rotate(-me.yaw + Math.PI); g.fillStyle = '#f3c56b'; g.strokeStyle = '#0b1220'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -9); g.lineTo(6, 7); g.lineTo(0, 3); g.lineTo(-6, 7); g.closePath(); g.fill(); g.stroke(); g.restore()
      raf = requestAnimationFrame(draw)
    }
    draw(); return () => cancelAnimationFrame(raf)
  }, [s.seen])
  const click = (e: ME<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width - .5) * R * 2, z = ((e.clientY - r.top) / r.height - .5) * R * 2
    const h = HOUSES.find(q => s.seen.includes(q.name) && Math.hypot(q.x - x, q.z - z) < 7)
    if (h) { s.travel(h.x * .72, h.z * .72); return }
    const l = LANDMARKS.find(q => s.seen.includes(q.name) && Math.hypot(q.x - x, q.z - z) < 7); if (l) s.travel(l.x + 3, l.z + 3)
  }
  return <Overlay title="Map" onClose={() => s.set({panel: 'none'})}><canvas ref={cv} width={S} height={S} className="mapcv" onClick={click} />
    <p className="small">{s.scene === 'world' ? 'Tap a discovered place to travel there. Unexplored spots show as ?' : 'The map shows the village. Return through the portal to use it.'}</p></Overlay>
}
const WISH = ['Watch the sunset from the observatory.', 'Sit on a bench by the pond and see who swims by.', 'Find the secret garden behind the trees.', 'Wait for rain, then visit the Comfort House.', 'Try the telescope after dark.', 'Order a drink at the Paris café.', 'Follow the stream up to the waterfall.']
function Journal() {
  const s = useStore(), ach = [['First portal', s.visited.length > 0], ['Star collector', s.stars.length >= 12], ['Treasure hunter', s.chests.length >= 3], ['Shutterbug', s.photos >= 5], ['Firefly friend', s.bestFF >= 20], ['Secret keeper', s.notes.length >= NOTES.length], ['Explorer', LANDMARKS.every(l => s.seen.includes(l.name))], ['Dreamer', s.crystals.length >= 14], ['Game night', s.trophies.length >= 6], ['Destination hopper', s.visited.filter(v => ['paris','santorini','venice','rome','beach','stargaze','japan','snowcabin','flowergarden','rainycafe','lakeside','movienight','rooftop','forestcabin'].includes(v)).length >= 5]] as [string, boolean][]
  const wish = WISH[Math.floor(Date.now() / 864e5) % WISH.length]
  return <Overlay title="Journal" onClose={() => s.set({panel: 'none'})} wide><div className="jgrid">
    <section><h4>Today’s idea</h4><p className="wish">{wish}</p><p className="small">Just an idea — nothing is ever timed or lost.</p></section>
    <section><h4>Collection</h4><ul className="stat"><li><Ic n="star" s={16} /> Stars <b>{s.stars.length}/{GEMS.length}</b></li><li>Treasure chests <b>{s.chests.length}/{CHESTS.length + 1}</b></li><li>Dream crystals <b>{s.crystals.length}/14</b></li><li>Treats given <b>{s.fed}</b></li><li>Notes found <b>{s.notes.length}/{NOTES.length}</b></li><li>Photos taken <b>{s.photos}</b></li><li>Firefly best <b>{s.bestFF}/20</b></li></ul></section>
    <section><h4>Discovered</h4><ul className="stat">{HOUSES.map(h => <li key={h.name} className={s.seen.includes(h.name) ? '' : 'dim'}>{s.seen.includes(h.name) ? h.name : '???'}{h.to && s.visited.includes(h.to) && <i> · visited</i>}</li>)}{LANDMARKS.map(l => <li key={l.name} className={s.seen.includes(l.name) ? '' : 'dim'}>{s.seen.includes(l.name) ? l.name : '???'}</li>)}</ul></section>
    <section><h4>Little notes</h4>{s.notes.length ? s.notes.map(i => <p key={i} className="note"><b>{NOTES[i].title}</b><br />{NOTES[i].text}</p>) : <p className="small">Look around the Comfort House…</p>}</section>
    <section className="full"><h4>Games & trophies</h4><div className="chips">{s.trophies.length ? s.trophies.map(t => <span key={t} className="chip on">\u2605 {NAMES[t] || t}{s.best[t] !== undefined ? ' \u00b7 best ' + s.best[t] : ''}</span>) : <span className="small">Play a game in the Playhouse to earn trophies.</span>}</div></section>
    <section className="full"><h4>Achievements</h4><div className="chips">{ach.map(([n, ok]) => <span key={n} className={ok ? 'chip on' : 'chip'}>{ok ? '★ ' : ''}{n}</span>)}</div></section>
  </div></Overlay>
}
function Letter() {
  const s = useStore(); if (!s.letter) return null
  return <div className="scrim letterwrap" onPointerDown={() => s.set({letter: null})}><div className="letter"><h3>{s.letter.title}</h3><p>{s.letter.text}</p><span className="small">{isTouch ? 'Tap' : 'Press E or click'} to close</span></div></div>
}

export default function HUD() {
  const s = useStore(), [tl, setT] = useState(''), [night, setNight] = useState(false)
  useEffect(() => { const i = setInterval(() => { setT(label(env.t)); setNight(env.night > .5) }, 400); return () => clearInterval(i) }, [])
  const inWorld = s.scene === 'world', n = s.near, can = !!(n?.to || n?.act) && s.fade === 'none', cin = cine.on || s.fade !== 'none'
  return <div className={'hud' + (cin ? ' cin' : '')}>
    <div className="panel top"><b>{NAMES[s.scene] || s.scene}</b>{(inWorld || s.scene === 'comfort') && <><span><Ic n={night ? 'moon' : 'sun'} s={15} />{tl}</span><span><Ic n={wIc(s.weather, night)} s={15} />{s.weather}</span></>}
      {inWorld && <span><Ic n="star" s={15} />{s.stars.length}/{GEMS.length}</span>}
      {s.gline && <span className="gl">{s.gline}</span>}
      {s.scene === 'fireflies' && <span>Fireflies {s.ff.caught}/20 · {s.ff.done ? 'done' : s.ff.left + 's'} · best {s.bestFF}</span>}
      {s.scene === 'paris' && <span><Ic n="cam" s={15} />{s.photos}</span>}</div>
    <div className="bar">
      <button className="panel icon" aria-label="Map (M)" onClick={() => s.set({panel: s.panel === 'map' ? 'none' : 'map', menu: false})}><Ic n="map" /></button>
      <button className="panel icon" aria-label="Journal (J)" onClick={() => s.set({panel: s.panel === 'journal' ? 'none' : 'journal', menu: false})}><Ic n="book" /></button>
      <button className="panel icon" aria-label="Sound" onClick={() => s.set({mute: !s.mute})}><Ic n={s.mute ? 'mute' : 'vol'} /></button>
      <button className="panel icon" aria-label="Menu" onClick={() => s.set({menu: !s.menu, panel: 'none'})}><Ic n={s.menu ? 'x' : 'gear'} /></button></div>
    {s.menu && <div className="panel menu"><h3>Settings</h3>
      {(inWorld || s.scene === 'comfort') && <><h4>Time of day</h4><div className="row">{T.map(([nm, v]) => <button key={nm} className={!s.auto && Math.abs(s.target - v) < .01 ? 'on' : ''} onClick={() => s.set({target: v, auto: false})}>{nm}</button>)}<button className={s.auto ? 'on' : ''} onClick={() => s.set({auto: !s.auto})}>Auto</button></div>
        <h4>Weather</h4><div className="row">{W.map(w => <button key={w} className={s.weather === w ? 'on' : ''} onClick={() => s.set({weather: w})}><Ic n={wIc(w, false)} s={14} />{w}</button>)}</div></>}
      <h4>Sound</h4><Slider n="Master" k="master" /><Slider n="Music" k="music" /><Slider n="Ambience" k="amb" /><Slider n="Effects" k="fx" />
      <h4>Graphics</h4><div className="row">{QS.map(q => <button key={q} className={s.quality === q ? 'on' : ''} onClick={() => s.set({quality: q})}>{q}</button>)}</div>
      <h4>Camera sensitivity</h4><input type="range" min=".5" max="2" step=".1" value={s.sens} onChange={e => s.set({sens: +e.target.value})} />
      <h4>Pudding's wardrobe</h4>:const ACC: Array<{ id: string; name: string; need?: string; ok: (st: any) => boolean }> = []
      <h4>Pudding's wardrobe</h4><div className="row">{ACC.map(a => { const ok = a.ok(s); return <button key={a.id} disabled={!ok} className={s.worn === a.id ? 'on' : ''} title={ok ? '' : 'Unlock: ' + a.need} onClick={() => s.set({worn: a.id})}>{a.name}{!ok && ' \u00b7 ' + a.need}</button> })}</div>
      <h4>Emotes</h4><div className="row"><button onClick={() => { doEmote('wave'); s.set({menu: false}) }}>Wave (1)</button><button onClick={() => { doEmote('dance'); s.set({menu: false}) }}>Dance (2)</button></div>
      <p className="small">{s.visited.length} places visited · progress saves automatically</p></div>}
    {s.line && <div className="panel speech"><div className="who">{s.who}{s.who === 'Pudding' && <em>{s.mood}</em>}</div>{s.line}</div>}
    {n && s.fade === 'none' && !s.letter && <div className="panel prompt"><b>{n.name}</b><span>{n.desc}</span>
      {can ? <div className="keys">{!isTouch && <><span><kbd>E</kbd>{n.label || 'Enter'}</span>{n.act2 && <span><kbd>F</kbd>{n.label2 || 'Do'}</span>}{n.name === 'Pudding' && <><span><kbd>R</kbd>Ball</span><span><kbd>T</kbd>Treat</span></>}</>}</div> : <em>Sealed — not built yet</em>}</div>}
    {isTouch && <><Joystick /><button className="act jump" onPointerDown={() => { input.jump = true }} onPointerUp={() => { input.jump = false }} onPointerCancel={() => { input.jump = false }} onPointerLeave={() => { input.jump = false }}>Jump</button>
      {can && <button className="act enter" onPointerDown={interact}>{n?.label || 'Enter'}</button>}{can && n?.act2 && <button className="act second" onPointerDown={interact2}>{n.label2 || 'Do'}</button>}</>}
    {s.pads > 0 && <div className="rpads">{['D', 'F', 'J', 'K'].map((k, i) => <button key={k} onPointerDown={() => dispatchEvent(new CustomEvent('pw-pad', {detail: i}))}>{k}</button>)}</div>}
    {!isTouch && <div className="hint">WASD move · Shift run · Space jump · drag to look · scroll to zoom · E interact · F second action · R ball · T treat · M map · J journal · Esc menu</div>}
    {s.panel === 'map' && <MapView />}{s.panel === 'journal' && <Journal />}<Letter />
    <div className="bars"><i /><i /></div><div className={'veil ' + s.fade + ' v-' + s.vstyle} />{s.flash > 0 && <div key={s.flash} className="photoflash" />}
  </div>
}
