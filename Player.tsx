import {useEffect, useMemo, useRef} from 'react'
import {useFrame, useThree} from '@react-three/fiber'
import {Group, MathUtils, MeshStandardMaterial, PerspectiveCamera, Vector3} from 'three'
import {useStore, input, interact, interact2, cine, arrive, seat, env, say} from './store'
import {groundAt, collide, height, WATER_Y, onBridge, streamDist, POND, STREAM, HOUSES, blocked, collideScene, LANDMARKS, occlude} from './world/terrain'
import {damp} from './math'
import {BOUNDS, SPAWN, VOID} from './scenes/meta'

export const me = {pos: new Vector3(0, 0, 7), yaw: 0, speed: 0, emote: '' as '' | 'wave' | 'dance', emoteT: 0}
export const doEmote = (e: 'wave' | 'dance') => { me.emote = e; me.emoteT = e === 'wave' ? 2.6 : 6 }
const keys: Record<string, boolean> = {}, cam = {yaw: 0, pitch: .35, dist: 7}, vel = new Vector3(), look = new Vector3(), want = new Vector3()
let vy = 0, grounded = true
const ease = (x: number) => 1 - Math.pow(1 - x, 3)
const angDelta = (a: number, b: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d }

export default function Player() {
  const root = useRef<Group>(null!), rig = useRef<Group>(null!), hips = useRef<Group>(null!), head = useRef<Group>(null!), torso = useRef<Group>(null!), eyes = useRef<Group>(null!)
  const lt = useRef<Group>(null!), rt = useRef<Group>(null!), lk = useRef<Group>(null!), rk = useRef<Group>(null!), la = useRef<Group>(null!), ra = useRef<Group>(null!)
  const A = useRef({walk: 0, run: 0, air: 0, sit: 0, wave: 0, dance: 0, ph: 0, fov: 55})
  const {camera, gl} = useThree(), scene = useStore(s => s.scene)
  const M = useMemo(() => ({
    skin: new MeshStandardMaterial({color: '#e2b08a', roughness: .6}), hair: new MeshStandardMaterial({color: '#2b1a12', roughness: .55}),
    tunic: new MeshStandardMaterial({color: '#2f6f6a', roughness: .8}), scarf: new MeshStandardMaterial({color: '#ecdfc2', roughness: .9}),
    pants: new MeshStandardMaterial({color: '#2c3441', roughness: .85}), boots: new MeshStandardMaterial({color: '#4a3426', roughness: .7}),
    belt: new MeshStandardMaterial({color: '#8a6a3d', roughness: .5, metalness: .2}), eye: new MeshStandardMaterial({color: '#140c08', roughness: .1}), cheek: new MeshStandardMaterial({color: '#f0958f', transparent: true, opacity: .55, roughness: 1}),
  }), [])

  useEffect(() => {
    seat.on = false; vy = 0
    if (scene === 'world') { const nm = useStore.getState().last, h = HOUSES.find(x => x.name === nm) || HOUSES[0]; me.pos.set(h.x * .7, 0, h.z * .7); cam.yaw = Math.atan2(me.pos.x, me.pos.z) }
    else { const s = SPAWN[scene] || [0, 10]; me.pos.set(s[0], 0, s[1]); cam.yaw = 0 }
    me.pos.y = groundAt(me.pos.x, me.pos.z) + .2; vel.set(0, 0, 0); look.set(me.pos.x, me.pos.y + 1.3, me.pos.z)
    cam.dist = scene === 'comfort' ? 5 : 7
  }, [scene])

  useEffect(() => {
    const el = gl.domElement, ptr = new Map<number, {x: number; y: number}>(); let pd = 0
    const kd = (e: KeyboardEvent) => {
      if (e.repeat) { keys[e.code] = true; return }
      keys[e.code] = true
      const s = useStore.getState()
      if (e.code === 'KeyE') interact()
      if (e.code === 'KeyF') interact2()
      if (e.code === 'KeyM') s.set({panel: s.panel === 'map' ? 'none' : 'map', menu: false})
      if (e.code === 'KeyJ') s.set({panel: s.panel === 'journal' ? 'none' : 'journal', menu: false})
      if (e.code === 'KeyR') dispatchEvent(new Event('pw-ball')); if (e.code === 'KeyT') dispatchEvent(new Event('pw-treat'))
      if (e.code === 'Digit1') doEmote('wave'); if (e.code === 'Digit2') doEmote('dance')
      if (e.code === 'Escape') { if (s.letter) s.set({letter: null}); else if (s.panel !== 'none') s.set({panel: 'none'}); else s.set({menu: !s.menu}) }
    }
    const ku = (e: KeyboardEvent) => { keys[e.code] = false }
    const dn = (e: PointerEvent) => { ptr.set(e.pointerId, {x: e.clientX, y: e.clientY}); try { el.setPointerCapture(e.pointerId) } catch {} if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pd = Math.hypot(a.x - b.x, a.y - b.y) } }
    const mv = (e: PointerEvent) => {
      const o = ptr.get(e.pointerId); if (!o) return
      const dx = e.clientX - o.x, dy = e.clientY - o.y; o.x = e.clientX; o.y = e.clientY; const k = useStore.getState().sens
      if (ptr.size >= 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); cam.dist = MathUtils.clamp(cam.dist - (d - pd) * .03, 2.5, 14); pd = d }
      else if (!cine.on) { cam.yaw -= dx * .005 * k; cam.pitch = MathUtils.clamp(cam.pitch + dy * .004 * k, -.15, 1.25) }
    }
    const up = (e: PointerEvent) => { ptr.delete(e.pointerId) }, wh = (e: WheelEvent) => { cam.dist = MathUtils.clamp(cam.dist + e.deltaY * .005, 2.5, 14) }
    addEventListener('keydown', kd); addEventListener('keyup', ku)
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('wheel', wh)
    return () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wh) }
  }, [gl])

  useFrame(({clock}, dt) => {
    dt = Math.min(dt, .05)
    const st = useStore.getState(), sc = st.scene, a = A.current, t = clock.elapsedTime
    const ui = !!st.letter || st.panel !== 'none', locked = st.fade !== 'none' || cine.on || ui || input.lock
    if (st.warp) { me.pos.set(st.warp.x, groundAt(st.warp.x, st.warp.z) + .5, st.warp.z); vel.set(0, 0, 0); vy = 0; seat.on = false; st.set({warp: null}) }
    arrive.t += dt; if (cine.on) cine.k += dt
    const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw)
    let f = locked ? 0 : (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + input.fy, r = locked ? 0 : (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + input.fx
    const jumpKey = !locked && (keys.Space || input.jump)
    let dx = -sy * f + cy * r, dz = -cy * f - sy * r, len = Math.hypot(dx, dz)
    if (seat.on && (len > .2 || jumpKey)) { seat.on = false; me.pos.y += .2; vy = jumpKey ? 6 : 0 }
    const sitting = seat.on
    let sp = keys.ShiftLeft || keys.ShiftRight || (input.joy && Math.min(1, len) > .85) ? 8.5 : 4.8
    const wading = sc === 'world' && !onBridge(me.pos.x, me.pos.z) && (height(me.pos.x, me.pos.z) < WATER_Y + .1 || streamDist(me.pos.x, me.pos.z) < 1.0)
    if (wading) sp *= .65
    let go = len > .15 && !locked && !sitting, m = Math.min(1, len)
    if (cine.on) { const px = cine.pos.x - me.pos.x, pz = cine.pos.z - me.pos.z, d = Math.hypot(px, pz); if (d > 1.1 && cine.k < 1.7) { dx = px; dz = pz; len = d; go = true; m = 1; sp = 3.4 } else go = false }
    vel.x = MathUtils.lerp(vel.x, go ? dx / len * sp * m : 0, 1 - Math.exp(-dt * 10)); vel.z = MathUtils.lerp(vel.z, go ? dz / len * sp * m : 0, 1 - Math.exp(-dt * 10))
    if (sitting) { vel.set(0, 0, 0); vy = 0; me.pos.set(seat.x, seat.y, seat.z); me.yaw += angDelta(me.yaw, seat.yaw) * Math.min(1, dt * 8) }
    else {
      const nx = me.pos.x + vel.x * dt, nz = me.pos.z + vel.z * dt, ok = (x: number, z: number) => !(sc === 'world' && height(x, z) < WATER_Y - .8 && !onBridge(x, z)) && !blocked(sc, x, z)
      if (ok(nx, me.pos.z)) me.pos.x = nx; else vel.x = 0
      if (ok(me.pos.x, nz)) me.pos.z = nz; else vel.z = 0
      if (sc === 'world') { collide(me.pos, .42); const R = Math.hypot(me.pos.x, me.pos.z); if (R > 84) { me.pos.x *= 84 / R; me.pos.z *= 84 / R } }
      else { const b = BOUNDS[sc]; if (b) { me.pos.x = MathUtils.clamp(me.pos.x, b.x[0], b.x[1]); me.pos.z = MathUtils.clamp(me.pos.z, b.z[0], b.z[1]) }; collideScene(sc, me.pos, .4) }
      const gy = groundAt(me.pos.x, me.pos.z, me.pos.y + .7); vy -= 25 * dt; me.pos.y += vy * dt
      if (me.pos.y <= gy) { me.pos.y = gy; vy = 0; grounded = true; if (jumpKey) { vy = 8; grounded = false } } else if (me.pos.y > gy + .12) grounded = false
      const spd = Math.hypot(vel.x, vel.z); if (spd > .3) me.yaw += angDelta(me.yaw, Math.atan2(vel.x, vel.z)) * Math.min(1, dt * 11)
    }
    if (VOID[sc] !== undefined && me.pos.y < VOID[sc]) { const sp0 = SPAWN[sc] || [0, 0]; me.pos.set(sp0[0], groundAt(sp0[0], sp0[1], 999) + .5, sp0[1]); vy = 0; vel.set(0, 0, 0); say('Whoops \u2014 back to the start.', 'Sky') }
    const spd = Math.hypot(vel.x, vel.z); me.speed = spd
    if (me.emote && (spd > 1 || sitting)) me.emote = ''
    if (me.emoteT > 0) { me.emoteT -= dt; if (me.emoteT <= 0) me.emote = '' }

    if (sc === 'world') { const sn = st.seen; for (const l of LANDMARKS) if (!sn.includes(l.name) && Math.hypot(me.pos.x - l.x, me.pos.z - l.z) < 15) { st.set({seen: [...sn, l.name]}); break } }
    // water proximity for ambience
    if (sc === 'world') { const dd = Math.min(Math.hypot(me.pos.x - STREAM[1][0], me.pos.z - STREAM[1][1]) / 30, Math.hypot(me.pos.x - POND.x, me.pos.z - POND.z) / 28); env.nearWater = Math.max(0, 1 - dd) } else env.nearWater = 0

    // ---- procedural animation with blending ----
    a.walk = damp(a.walk, MathUtils.clamp(spd / 4.8, 0, 1), 10, dt); a.run = damp(a.run, MathUtils.clamp((spd - 5) / 3.5, 0, 1), 8, dt)
    a.air = damp(a.air, grounded || sitting ? 0 : 1, 14, dt); a.sit = damp(a.sit, sitting ? 1 : 0, 8, dt)
    a.wave = damp(a.wave, me.emote === 'wave' ? 1 : 0, 9, dt); a.dance = damp(a.dance, me.emote === 'dance' ? 1 : 0, 7, dt)
    a.ph += dt * (4 + spd * 1.15)
    const walk = a.walk * (1 - a.sit), sw = Math.sin(a.ph) * (.55 + .5 * a.run) * walk * (1 - a.air * .75)
    const g = root.current; g.position.copy(me.pos); g.rotation.y = me.yaw + a.dance * Math.sin(t * 2) * .5
    const bob = Math.abs(Math.cos(a.ph)) * (.04 + .05 * a.run) * walk * (1 - a.air) + a.dance * Math.abs(Math.sin(t * 6)) * .12
    rig.current.position.y = bob - .74 * a.sit; rig.current.rotation.x = a.run * .2 * (1 - a.air) + a.sit * -.05
    hips.current.rotation.z = a.dance * Math.sin(t * 6) * .12
    const knee = (ph: number) => Math.max(0, Math.sin(a.ph + ph)) * (.5 + .7 * a.run) * walk + a.air * .6
    lt.current.rotation.x = sw - a.air * .5 - a.sit * 1.5 + a.dance * Math.sin(t * 6) * .2; rt.current.rotation.x = -sw - a.air * .9 - a.sit * 1.5 - a.dance * Math.sin(t * 6) * .2
    lk.current.rotation.x = knee(Math.PI + 1.2) + a.sit * 1.5; rk.current.rotation.x = knee(1.2) + a.sit * 1.5
    la.current.rotation.x = -sw * .95 * (1 + a.run * .3) - a.air * .5 + Math.sin(t * 1.5) * .02; ra.current.rotation.x = sw * .95 * (1 + a.run * .3) - a.air * .5
    la.current.rotation.z = a.dance * (2 + Math.sin(t * 6) * .6) + .06; ra.current.rotation.z = -.06 - a.wave * (2.5 + Math.sin(t * 9) * .35) - a.dance * (2 + Math.sin(t * 6 + 1) * .6)
    ra.current.rotation.x = ra.current.rotation.x * (1 - a.wave)
    torso.current.scale.y = 1 + Math.sin(t * 1.8) * .012; head.current.rotation.y = Math.sin(t * .6) * .12 * (1 - walk); head.current.rotation.x = -a.run * .1 + Math.sin(t * .9) * .03 + a.air * -.08
    eyes.current.scale.y = Math.sin(t * .9 + 1) > .985 ? .12 : 1

    // ---- camera ----
    let fovT = 55 + a.run * 4
    if (cine.on) {
      const ty = Math.atan2(me.pos.x - cine.pos.x, me.pos.z - cine.pos.z); cam.yaw += angDelta(cam.yaw, ty) * (1 - Math.exp(-dt * 3)); cam.pitch = damp(cam.pitch, .13, 2.5, dt); cam.dist = damp(cam.dist, 4.4, 2, dt)
      fovT = 55 + ease(Math.min(cine.k / 1.7, 1)) * 42
    }
    const aw = ease(Math.min(arrive.t / 1.8, 1)), dm = .35 + .65 * aw; fovT += (1 - aw) * 45
    a.fov = damp(a.fov, fovT, 8, dt); const pc = camera as PerspectiveCamera; if (Math.abs(pc.fov - a.fov) > .05) { pc.fov = a.fov; pc.updateProjectionMatrix() }
    const cd = cam.dist * dm, ly = me.pos.y + 1.45 - a.sit * .55
    want.set(me.pos.x + sy * Math.cos(cam.pitch) * cd, ly + Math.sin(cam.pitch) * cd, me.pos.z + cy * Math.cos(cam.pitch) * cd)
    if (sc === 'world') { const c = {x: want.x, z: want.z}; collide(c, .8); want.x = c.x; want.z = c.z; want.y = Math.max(want.y, groundAt(want.x, want.z) + .6); if (!cine.on) occlude({x: me.pos.x, y: ly, z: me.pos.z}, want) }
    else { const b = BOUNDS[sc]; if (b) { const st8 = sc === 'paris' && want.z < 21 && want.z > -44.5; want.x = MathUtils.clamp(want.x, st8 ? -7.7 : b.x[0] + .3, st8 ? 7.7 : b.x[1] - .3); want.z = MathUtils.clamp(want.z, b.z[0] + .3, b.z[1] - .3); want.y = Math.max(.5, want.y) } }
    if (cine.on && cine.k > 1.0) { const k = Math.min(1, (cine.k - 1.0) * 2.2 * dt * 3); want.lerp(cine.pos, ease(Math.min(1, cine.k - 1)) * .55 + k * 0) }
    camera.position.lerp(want, 1 - Math.exp(-dt * (cine.on ? 6 : 12)))
    look.lerp(cine.on ? cine.pos : want.set(me.pos.x, me.pos.y + 1.3 - a.sit * .5, me.pos.z), 1 - Math.exp(-dt * 12)); camera.lookAt(look)
  })

  return <group ref={root}><group ref={rig}><group ref={hips} position={[0, .85, 0]}>
    <group ref={torso}>
      <mesh position={[0, .3, 0]} castShadow material={M.tunic}><capsuleGeometry args={[.22, .3, 6, 14]} /></mesh>
      <mesh position={[0, .0, 0]} castShadow material={M.tunic} scale={[1.08, 1, 1.05]}><cylinderGeometry args={[.22, .27, .28, 14]} /></mesh>
      <mesh position={[0, .13, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.belt}><torusGeometry args={[.23, .03, 6, 18]} /></mesh>
      <mesh position={[0, .58, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={M.scarf}><torusGeometry args={[.17, .06, 8, 18]} /></mesh>
      <mesh position={[.07, .46, .17]} rotation={[.2, 0, .15]} castShadow material={M.scarf}><capsuleGeometry args={[.045, .28, 4, 8]} /></mesh>
    </group>
    <group ref={head} position={[0, .78, 0]}>
      <mesh castShadow material={M.skin} scale={[1, 1.04, 1]}><sphereGeometry args={[.23, 24, 18]} /></mesh>
      <mesh position={[0, .05, -.035]} castShadow material={M.hair} scale={[1.07, 1, 1.07]}><sphereGeometry args={[.235, 24, 18]} /></mesh>
      <mesh position={[0, .06, .13]} rotation={[.45, 0, 0]} castShadow material={M.hair} scale={[1.04, .35, .6]}><sphereGeometry args={[.22, 18, 10]} /></mesh>
      <mesh position={[0, .27, -.13]} castShadow material={M.hair}><sphereGeometry args={[.1, 14, 12]} /></mesh>
      <group ref={eyes} position={[0, .0, .205]}>{[-.085, .085].map(x => <group key={x} position={[x, .01, .01]}><mesh material={M.eye} scale={[1, 1.25, .7]}><sphereGeometry args={[.03, 12, 10]} /></mesh><mesh position={[.01, .015, .02]}><sphereGeometry args={[.009]} /><meshBasicMaterial color="#fff" /></mesh></group>)}</group>
      {[-.14, .14].map(x => <mesh key={x} position={[x, -.06, .18]} scale={[1, .6, .3]} material={M.cheek}><sphereGeometry args={[.05, 10, 8]} /></mesh>)}
      <mesh position={[0, -.095, .215]} rotation={[0, 0, Math.PI]} material={M.eye}><torusGeometry args={[.025, .005, 5, 12, Math.PI]} /></mesh>
    </group>
    {[-1, 1].map(s => <group key={s} ref={s < 0 ? ra : la} position={[s * .3, .52, 0]}>
      <mesh position={[0, -.17, 0]} castShadow material={M.tunic}><capsuleGeometry args={[.06, .26, 4, 10]} /></mesh>
      <mesh position={[0, -.4, 0]} castShadow material={M.skin}><sphereGeometry args={[.058, 10, 8]} /></mesh>
    </group>)}
    {[-1, 1].map(s => <group key={s} ref={s < 0 ? rt : lt} position={[s * .1, -.0, 0]}>
      <mesh position={[0, -.2, 0]} castShadow material={M.pants}><capsuleGeometry args={[.085, .26, 4, 10]} /></mesh>
      <group ref={s < 0 ? rk : lk} position={[0, -.42, 0]}>
        <mesh position={[0, -.2, 0]} castShadow material={M.pants}><capsuleGeometry args={[.07, .26, 4, 10]} /></mesh>
        <mesh position={[0, -.4, .04]} castShadow material={M.boots} scale={[1, .8, 1.5]}><capsuleGeometry args={[.075, .05, 4, 8]} /></mesh>
      </group>
    </group>)}
  </group></group></group>
}
