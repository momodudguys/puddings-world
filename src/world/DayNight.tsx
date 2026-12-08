import {useRef, useState, useEffect, useMemo} from 'react'
import {useFrame, useThree} from '@react-three/fiber'
import {Stars, Environment, Lightformer} from '@react-three/drei'
import {Color, DirectionalLight, Fog, HemisphereLight, Object3D} from 'three'
import {env, useStore, Q, Weather} from '../store'
import {me} from '../Player'
import {sky, WXS, WX, RIP, RAIN} from '../fx'
import {damp, ss} from '../math'
import {sfx} from '../audio'

// per-weather targets: wd=sun dimming, cover=cloud cover, dark=cloud darkness, fog=far distance, rain/snow intensity
const WT: Record<Weather, {wd: number; cover: number; dark: number; fog: number; rain: number; snow: number}> = {
  sunny: {wd: 1, cover: .3, dark: 0, fog: 280, rain: 0, snow: 0}, cloudy: {wd: .55, cover: .8, dark: .3, fog: 230, rain: 0, snow: 0},
  rainy: {wd: .35, cover: .95, dark: .6, fog: 120, rain: 1, snow: 0}, stormy: {wd: .2, cover: 1, dark: .95, fog: 95, rain: 1.5, snow: 0},
  snowy: {wd: .5, cover: .9, dark: .35, fog: 110, rain: 0, snow: 1}, foggy: {wd: .45, cover: .8, dark: .25, fog: 55, rain: 0, snow: 0},
}
const NIGHT = new Color('#0a1230'), DAY = new Color('#8fc3e6'), DUSK = new Color('#e8895a'), GREY = new Color('#78818a'), c = new Color(), warm = new Color('#fff1d6'), red = new Color('#ff9a5a'), TOP = new Color('#3f78c8'), tmp = new Color()
export default function DayNight() {
  const q = Q[useStore(s => s.quality)], sun = useRef<DirectionalLight>(null!), moon = useRef<DirectionalLight>(null!), hemi = useRef<HemisphereLight>(null!), {scene} = useThree()
  const [stars, setStars] = useState(false), tgt = useMemo(() => new Object3D(), []), fog = useMemo(() => new Fog('#9fd0ee', 20, 260), []), bg = useMemo(() => new Color(), [])
  useEffect(() => { scene.add(tgt); sun.current.target = tgt; scene.fog = fog; scene.background = bg; return () => { scene.remove(tgt) } }, [])
  useFrame((_, dt) => {
    dt = Math.min(dt, .1)
    const s = useStore.getState(), T = WT[s.weather]
    if (s.auto) env.t = (env.t + dt / 90) % 1; else { const d = ((s.target - env.t + 1.5) % 1) - .5; env.t = (env.t + d * Math.min(1, dt * 1.5) + 1) % 1 }
    // smooth weather
    const k = .7
    WXS.wd = damp(WXS.wd, T.wd, k, dt); WXS.cover = damp(WXS.cover, T.cover, k, dt); WXS.dark = damp(WXS.dark, T.dark, k, dt); WXS.fogFar = damp(WXS.fogFar, T.fog, k, dt)
    WXS.rain = damp(WXS.rain, T.rain, 1.2, dt); WXS.snow = damp(WXS.snow, T.snow, 1.2, dt)
    WXS.wet = damp(WXS.wet, T.rain > 0 ? 1 : 0, T.rain > 0 ? .6 : .08, dt)                   // surfaces soak quickly, dry slowly
    WXS.snowCover = Math.max(0, Math.min(1, WXS.snowCover + (T.snow > 0 ? dt * .05 : -dt * .06)))   // snow settles over ~20s, melts over ~16s
    WX.snow.value = WXS.snowCover; WX.wet.value = WXS.wet * (1 - WXS.snowCover); RAIN.value = Math.min(1, WXS.rain); RIP.value = .3 + WXS.rain * .45
    const a = (env.t - .25) * Math.PI * 2, e = Math.sin(a), day = ss(-.15, .25, e), dusk = Math.max(0, 1 - Math.abs(e) / .3), wd = WXS.wd
    env.night = 1 - day
    if (s.weather === 'stormy' && Math.random() < dt * .25) { WXS.flash = 1; setTimeout(() => sfx('thunder'), 300 + Math.random() * 1500) }
    WXS.flash *= Math.pow(.02, dt)
    c.copy(NIGHT).lerp(DAY, day).lerp(DUSK, dusk * .65).lerp(GREY, (1 - wd) * day * .85).addScalar(WXS.flash * .35)
    bg.copy(c); fog.color.copy(c); fog.far = WXS.fogFar; fog.near = Math.min(20, WXS.fogFar * .1)
    tgt.position.copy(me.pos); sun.current.position.set(me.pos.x + Math.cos(a) * 60, me.pos.y + Math.max(8, Math.sin(a) * 60), me.pos.z + 20)
    sun.current.intensity = day * 2.8 * wd + WXS.flash * 3; sun.current.color.copy(warm).lerp(red, dusk)
    moon.current.position.set(me.pos.x - Math.cos(a) * 60, me.pos.y + 40, me.pos.z); moon.current.intensity = (1 - day) * .55
    hemi.current.intensity = .22 + day * .55 + WXS.flash; hemi.current.color.copy(c).lerp(warm, .35)
    scene.environmentIntensity = .08 + day * .5 * (.4 + wd * .6)
    sky.hor.value.copy(c); sky.top.value.copy(c).multiplyScalar(.55).lerp(TOP, day * .5 * wd + day * .25).addScalar(WXS.flash * .3)
    sky.sunDir.value.set(Math.cos(a), Math.sin(a), .33).normalize()
    sky.sunCol.value.copy(warm).lerp(red, dusk).multiplyScalar(day * (wd > .5 ? 1 : .2))
    sky.cloudCol.value.copy(tmp.set('#ffffff')).lerp(DUSK, dusk * .5).multiplyScalar(.2 + .8 * day).addScalar(WXS.flash * .5)
    sky.cover.value = WXS.cover; sky.night.value = env.night; sky.dark.value = WXS.dark
    const st = day < .55 && WXS.cover < .9; if (st !== stars) setStars(st)
  })
  return <>
    <directionalLight ref={sun} castShadow={q.shadow} shadow-mapSize={[q.map, q.map]} shadow-camera-left={-38} shadow-camera-right={38} shadow-camera-top={38} shadow-camera-bottom={-38} shadow-camera-far={160} shadow-bias={-.0004} shadow-normalBias={.04} />
    <directionalLight ref={moon} color="#8fa8ff" /><hemisphereLight ref={hemi} groundColor="#2a3a28" />
    <Environment resolution={64} frames={1}>
      <Lightformer form="rect" intensity={2.2} color="#bcd8ff" position={[0, 8, -4]} scale={[24, 10, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={1.4} color="#ffe2b0" position={[-8, 3, 6]} scale={[10, 6, 1]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" intensity={.6} color="#6a8f6a" position={[0, -4, 0]} scale={[30, 30, 1]} rotation-x={-Math.PI / 2} />
    </Environment>
    {stars && <Stars radius={200} depth={40} count={3500} factor={5} fade speed={.4} />}
  </>
}
