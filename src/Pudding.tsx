import {useMemo, useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {CatmullRomCurve3, DoubleSide, Float32BufferAttribute, Group, LatheGeometry, MathUtils, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Sprite, SplineCurve, Vector2, Vector3} from 'three'
import {me, BOUNDS} from './Player'
import {BF} from './world/Life'
import {groundAt, collide, height, WATER_Y, blocked, collideRoom} from './world/terrain'
import {useStore, env, say} from './store'
import {WXS} from './fx'
import {sfx} from './audio'
import {heartTex} from './tex'
import {LINES} from './content'

export const pud = {hop: 0, talkT: 0, pet: 0, petSeq: 0, mood: 'Happy'}
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]
export const talk = () => {
  const s = useStore.getState(), m = pud.mood.toLowerCase(), pool = [...(LINES[m] || LINES.happy)]
  if (s.scene !== 'world' && LINES[s.scene]) pool.push(...LINES[s.scene], ...LINES[s.scene])
  if (WXS.rain > .3 && s.scene === 'world') pool.push(...LINES.rain, ...LINES.rain)
  if (env.night > .7 && s.scene === 'world') pool.push(...LINES.night)
  pud.hop = Math.max(pud.hop, .6); pud.talkT = 1.1; sfx('talk'); say(pick(pool))
}
export const petIt = () => { pud.pet = 1; pud.petSeq++; pud.hop = Math.max(pud.hop, .3); sfx('pet'); say(pick(LINES.pet)) }

// ---- model -------------------------------------------------------------------------------------------------------
const BP = new SplineCurve([[0, 0], [.42, 0], [.58, .05], [.66, .16], [.69, .32], [.66, .52], [.59, .72], [.48, .9], [.34, 1.03], [.17, 1.11], [0, 1.14]].map(p => new Vector2(p[0], p[1]))).getPoints(52)
const bodyR = (y: number) => { for (let i = 1; i < BP.length; i++) if (BP[i].y >= y) { const a = BP[i - 1], b = BP[i], t = (y - a.y) / (b.y - a.y || 1); return a.x + (b.x - a.x) * t } return 0 }
const makeCap = () => {
  const edge = .64, pts = BP.filter(p => p.y >= edge).map(p => new Vector2(p.x + .024, p.y + .008)), g = new LatheGeometry(pts, 72), pos = g.attributes.position, n = pts.length
  for (let i = 0; i < pos.count; i++) {
    const j = i % n, ring = Math.floor(i / n), phi = ring / 72 * Math.PI * 2
    if (j > 3) continue
    let w = Math.abs(((phi + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI)   // 0 = front
    w = Math.min(1, Math.max(0, (w - .55) / .7))
    const drip = (.03 + .26 * Math.pow(.5 + .5 * Math.sin(phi * 4 + 1.3), 3) + .12 * Math.pow(.5 + .5 * Math.sin(phi * 7 + .2), 4)) * w
    const k = (4 - j) / 4, y = pos.getY(i) - drip * k, r = bodyR(y) + .024 + .016 * k
    pos.setXYZ(i, r * Math.sin(phi), y, r * Math.cos(phi))
  }
  g.computeVertexNormals(); return g
}
const stemCurve = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(.02, .15, 0), new Vector3(.1, .26, 0), new Vector3(.2, .3, 0)])

function Hearts() {
  const ref = useRef<Group>(null!), seq = useRef(0), live = useRef<{t: number; x: number; z: number; v: number}[]>([])
  useFrame((_, dt) => {
    if (seq.current !== pud.petSeq) { seq.current = pud.petSeq; for (let i = 0; i < 6; i++) live.current.push({t: 0, x: (Math.random() - .5) * .7, z: (Math.random() - .5) * .5, v: .6 + Math.random() * .5}) }
    ref.current.children.forEach((c, i) => { const h = live.current[i], sp = c as Sprite; if (!h) { sp.visible = false; return } h.t += dt * h.v; if (h.t >= 1) { live.current.splice(i, 1); sp.visible = false; return } sp.visible = true; sp.position.set(h.x, 1.4 + h.t * 1.2, h.z); sp.scale.setScalar(.28 * Math.sin(Math.min(1, h.t * 3) * 1.57)); (sp.material as any).opacity = 1 - h.t })
  })
  return <group ref={ref}>{Array.from({length: 12}, (_, i) => <sprite key={i} visible={false}><spriteMaterial map={heartTex} transparent depthWrite={false} /></sprite>)}</group>
}

export default function Pudding() {
  const g = useRef<Group>(null!), body = useRef<Group>(null!), eyes = useRef<Group>(null!), cherry = useRef<Group>(null!), mouth = useRef<Mesh>(null!), open = useRef<Mesh>(null!), armL = useRef<Group>(null!), armR = useRef<Group>(null!), leaf = useRef<Group>(null!)
  const P = useRef(new Vector3(2, 0, 10)), S = useRef({state: 'follow', t: 0, next: 4, tx: 0, tz: 0, chase: -1, excite: 0, idle: 0, jy: 0, jv: 0, lastH: 0, vx: 0, vz: 0, yaw: 0, sleepy: 0, mood: 'Happy'})
  const bodyG = useMemo(() => new LatheGeometry(BP, 72), []), capG = useMemo(makeCap, [])
  const M = useMemo(() => ({
    body: new MeshPhysicalMaterial({color: '#f6d98f', roughness: .5, sheen: .8, sheenColor: '#fff3cc', sheenRoughness: .4, clearcoat: .2, clearcoatRoughness: .5}),
    cap: new MeshPhysicalMaterial({color: '#a24d12', roughness: .2, clearcoat: 1, clearcoatRoughness: .06, emissive: '#3a1400', emissiveIntensity: .35, side: DoubleSide}),
    eye: new MeshPhysicalMaterial({color: '#1b0f0a', roughness: .08, clearcoat: 1}), foot: new MeshStandardMaterial({color: '#e9c77c', roughness: .7}),
    cherry: new MeshPhysicalMaterial({color: '#d4233f', roughness: .15, clearcoat: 1}), green: new MeshStandardMaterial({color: '#4f9a4b', roughness: .7, side: DoubleSide}),
    blush: new MeshStandardMaterial({color: '#ff8f9f', transparent: true, opacity: .55, roughness: 1}), mouth: new MeshStandardMaterial({color: '#6b2a20', roughness: .5}), inner: new MeshStandardMaterial({color: '#7a1f2a', roughness: .6}),
  }), [])
  useFrame(({clock}, dt) => {
    dt = Math.min(dt, .05)
    const t = clock.elapsedTime, s = S.current, st = useStore.getState(), p = P.current, sc = st.scene
    const dPl = Math.hypot(me.pos.x - p.x, me.pos.z - p.z)
    const rainy = WXS.rain > .35 && sc === 'world', sleepyWx = rainy || (env.night > .7 && sc === 'world') || sc === 'comfort'
    s.excite = Math.max(0, s.excite - dt * .35); if (pud.pet > 0) { s.excite = 1; pud.pet = Math.max(0, pud.pet - dt * 1.5) }
    // ----- target selection / state machine -----
    let tx = p.x, tz = p.z, speed = 0, moving = false
    const side = me.yaw + 2.3, ftx = me.pos.x + Math.sin(side) * 1.7, ftz = me.pos.z + Math.cos(side) * 1.7, dT = Math.hypot(ftx - p.x, ftz - p.z)
    if (s.state === 'sleep' || s.state === 'sit') {
      if (dPl > 4.5 || me.speed > 2.4) { s.state = 'follow'; s.idle = 0 }
    } else if (s.state === 'sniff') {
      tx = s.tx; tz = s.tz; speed = 1.8; s.t += dt; if (Math.hypot(tx - p.x, tz - p.z) < .3 || s.t > 5 || dPl > 7) { s.state = 'idle'; s.idle = 0 }
    } else if (s.state === 'chase') {
      const b = BF[s.chase]; tx = b.x; tz = b.z; speed = 4.2; s.t += dt; if (Math.hypot(tx - p.x, tz - p.z) < .9 || s.t > 6 || dPl > 14 || env.night > .5) { s.excite = 1; pud.hop = .5; s.state = 'idle'; s.idle = 0 }
    } else {
      if (dT > 1.4 || dPl > 4) { s.state = 'follow'; tx = ftx; tz = ftz; speed = Math.min(8, dT * 2.4); s.idle = 0 }
      else {
        s.state = 'idle'; s.idle += dt
        if (s.idle > s.next) {
          s.idle = 0; s.next = 4 + Math.random() * 6; const r = Math.random(), bfNear = BF.findIndex(b => Math.hypot(b.x - p.x, b.z - p.z) < 10)
          if (sleepyWx && r < .5) s.state = 'sleep'
          else if (bfNear >= 0 && env.night < .5 && sc === 'world' && r < .6) { s.state = 'chase'; s.chase = bfNear; s.t = 0 }
          else if (r < .45) { s.state = 'sniff'; s.t = 0; s.tx = p.x + (Math.random() - .5) * 6; s.tz = p.z + (Math.random() - .5) * 6 }
          else if (r < .75) s.state = 'sit'
        }
      }
    }
    // ----- move -----
    const dd = Math.hypot(tx - p.x, tz - p.z)
    if (dPl > 28) { p.set(ftx, 0, ftz) }
    else if (speed > 0 && dd > .15) {
      const nx = p.x + (tx - p.x) / dd * speed * dt, nz = p.z + (tz - p.z) / dd * speed * dt
      if (!(sc === 'world' && height(nx, nz) < WATER_Y - .6) && !blocked(sc, nx, nz)) { p.x = nx; p.z = nz }
      moving = true
    }
    if (sc === 'world') { const c = {x: p.x, z: p.z}; collide(c, .5); p.x = c.x; p.z = c.z } else { const b = BOUNDS[sc]; if (b) { p.x = MathUtils.clamp(p.x, b.x[0], b.x[1]); p.z = MathUtils.clamp(p.z, b.z[0], b.z[1]) }; if (sc === 'comfort') collideRoom(p, .5) }
    s.vx = MathUtils.lerp(s.vx, moving ? speed : 0, 1 - Math.exp(-dt * 8))
    const face = moving ? Math.atan2(tx - p.x, tz - p.z) : Math.atan2(me.pos.x - p.x, me.pos.z - p.z)
    s.yaw += ((((face - s.yaw) % 6.2832) + 9.4248) % 6.2832 - 3.1416) * Math.min(1, dt * (moving ? 9 : 4))
    // ----- mood -----
    const mood = s.state === 'sleep' ? 'Sleepy' : s.excite > .35 ? 'Excited' : s.state === 'chase' ? 'Playful' : s.state === 'sniff' ? 'Curious' : sleepyWx && s.idle > 3 ? 'Sleepy' : s.state === 'sit' ? 'Relaxed' : 'Happy'
    if (mood !== s.mood) { s.mood = mood; pud.mood = mood; st.set({mood}) }
    // ----- animate (hop, jelly spring, squash) -----
    const hopBase = moving ? Math.abs(Math.sin(t * (speed > 5 ? 13 : 9))) * (.18 + Math.min(.25, s.vx * .05)) : 0
    const hop = hopBase + pud.hop * Math.abs(Math.sin(t * 13)) * .45 + (s.excite > .6 ? Math.abs(Math.sin(t * 11)) * .15 : 0)
    pud.hop = Math.max(0, pud.hop - dt * 1.1); pud.talkT = Math.max(0, pud.talkT - dt)
    if (s.lastH > .07 && hop <= .07) s.jv -= 3.2
    s.lastH = hop; s.jv += (-90 * s.jy - 9 * s.jv) * dt; s.jy += s.jv * dt
    const sleep = s.state === 'sleep' ? 1 : 0, sit = s.state === 'sit' ? 1 : 0, breath = Math.sin(t * (sleep ? 1.2 : 2.2)) * (sleep ? .03 : .014)
    const sq = 1 + s.jy * .55 + breath - sleep * .2 - sit * .07, sw = 1 - s.jy * .3 + sleep * .12
    body.current.scale.set(sw, sq, sw); body.current.rotation.x = sit * -.12 + (moving ? .08 : 0)
    g.current.position.set(p.x, groundAt(p.x, p.z) + hop, p.z); g.current.rotation.y = s.yaw
    g.current.scale.setScalar(.85)
    eyes.current.scale.y = sleep ? .07 : (s.mood === 'Sleepy' ? .35 : Math.sin(t * .9 + 2) > .985 ? .08 : 1)
    mouth.current.scale.set(1 + (s.excite > .4 ? .25 : 0), sleep ? .25 : s.mood === 'Sleepy' ? .45 : 1, 1)
    const op = Math.max(pud.talkT > 0 ? .5 + Math.abs(Math.sin(t * 16)) * .5 : 0, s.excite > .6 ? .7 : 0); open.current.scale.set(1, .01 + op * .8, 1)
    const cw = Math.sin(t * 2.4) * .06 + s.jy * .8 - s.vx * .02 + (sleep ? .5 : 0)
    cherry.current.rotation.z = cw + (moving ? Math.sin(t * 12) * .12 : 0); cherry.current.rotation.x = Math.cos(t * 1.9) * .05
    armL.current.rotation.z = -.9 + (moving ? Math.sin(t * 12) * .35 : 0) + s.excite * Math.sin(t * 14) * .5; armR.current.rotation.z = .9 - (moving ? Math.sin(t * 12) * .35 : 0) - s.excite * Math.sin(t * 14) * .5
    leaf.current.visible = rainy; leaf.current.rotation.z = Math.sin(t * 1.7) * .06
    // ----- contextual prompt (portals keep priority) -----
    const near = st.near, desc = 'Pudding feels ' + s.mood.toLowerCase() + '.'
    if (dPl < 2.6 && me.speed < .6 && st.fade === 'none' && (!near || near.name === 'Pudding')) { if (!near || near.desc !== desc) st.set({near: {name: 'Pudding', desc, act: talk, label: 'Talk', act2: petIt, label2: 'Pet'}}) }
    else if ((dPl >= 3.4 || me.speed > 1.5) && near?.name === 'Pudding') st.set({near: null})
  })
  return <>
    <group ref={g}><group ref={body}>
      <mesh geometry={bodyG} material={M.body} castShadow receiveShadow /><mesh geometry={capG} material={M.cap} castShadow />
      <group ref={eyes} position={[0, .44, 0]}>{[-1, 1].map(x => <group key={x} position={[x * .215, 0, .6]} rotation={[0, x * .32, 0]}>
        <mesh material={M.eye} scale={[1, 1.3, .6]} castShadow><sphereGeometry args={[.095, 20, 16]} /></mesh>
        <mesh position={[.03, .055, .05]}><sphereGeometry args={[.03, 10, 8]} /><meshBasicMaterial color="#fff" /></mesh><mesh position={[-.03, -.045, .055]}><sphereGeometry args={[.014, 8, 6]} /><meshBasicMaterial color="#fff" /></mesh>
      </group>)}</group>
      {[-1, 1].map(x => <mesh key={x} position={[x * .4, .3, .575]} rotation={[0, x * .6, 0]} scale={[1, .7, .25]} material={M.blush}><sphereGeometry args={[.1, 12, 10]} /></mesh>)}
      <mesh ref={mouth} position={[0, .3, .695]} rotation={[0, 0, Math.PI]} material={M.mouth}><torusGeometry args={[.05, .009, 6, 14, Math.PI]} /></mesh>
      <mesh ref={open} position={[0, .285, .69]} material={M.inner}><sphereGeometry args={[.04, 10, 8]} /></mesh>
      <group ref={armL} position={[-.66, .36, .14]}><mesh position={[-.07, -.05, 0]} rotation={[0, 0, 1.1]} castShadow material={M.body}><capsuleGeometry args={[.075, .1, 6, 10]} /></mesh></group>
      <group ref={armR} position={[.66, .36, .14]}><mesh position={[.07, -.05, 0]} rotation={[0, 0, -1.1]} castShadow material={M.body}><capsuleGeometry args={[.075, .1, 6, 10]} /></mesh></group>
      <group ref={cherry} position={[0, 1.12, 0]}>
        <mesh castShadow material={M.green}><tubeGeometry args={[stemCurve, 12, .014, 6, false]} /></mesh>
        <mesh position={[.2, .26, 0]} castShadow material={M.cherry}><sphereGeometry args={[.105, 18, 14]} /></mesh>
        <mesh position={[.05, .2, .02]} rotation={[0, .5, -.6]} scale={[1, .12, .55]} material={M.green}><sphereGeometry args={[.13, 10, 8]} /></mesh>
        <mesh position={[.23, .31, .06]}><sphereGeometry args={[.02, 6, 5]} /><meshBasicMaterial color="#fff" /></mesh>
      </group>
      <group ref={leaf} position={[0, 1.7, 0]} visible={false}>
        <mesh position={[0, -.3, 0]}><cylinderGeometry args={[.012, .012, .6, 5]} /><meshStandardMaterial color="#5a7a3a" /></mesh>
        <mesh rotation={[Math.PI / 2 - .15, 0, 0]} scale={[1, 1, .25]} material={M.green}><sphereGeometry args={[.6, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      </group>
    </group>
      {[-1, 1].map(x => <mesh key={x} position={[x * .27, .06, .42]} scale={[1, .5, 1.5]} castShadow material={M.foot}><sphereGeometry args={[.17, 14, 10]} /></mesh>)}
      <Hearts />
    </group>
  </>
}
