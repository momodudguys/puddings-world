import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react'
import {useFrame, useThree} from '@react-three/fiber'
import {Stars, Environment, Lightformer} from '@react-three/drei'
import {AdditiveBlending, BufferGeometry, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, MeshStandardMaterial, Object3D, Points, Quaternion, RepeatWrapping, Shape, SRGBColorSpace, TorusGeometry, CylinderGeometry, Vector3, CatmullRomCurve3} from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import Portal from '../world/Portal'
import {Glows, Interactables, sitAt} from '../world/Props'
import {broadleaf} from '../world/Flora'
import {makeWater, sky, surface, windify, U} from '../fx'
import {tiled, glowTex} from '../tex'
import {rand} from '../math'
import {useStore, say, Q} from '../store'
import {me} from '../Player'
import {pud} from '../Pudding'
import {SkyDome} from '../world/Sky'
import {sfx} from '../audio'

// ---- canvas facade textures: windows, shutters, shop fronts; plus a matching emissive map for lit windows ------------------------------------
const PAL = [['#e8dcc0', '#d6c6a2'], ['#e3d3b2', '#cbbb96'], ['#dddad0', '#c2bfb4']], SHOP = ['#2f4a3c', '#5a2530', '#23304a']
const FC: Record<string, {map: CanvasTexture; em: CanvasTexture}> = {}
const W = 512, H = 1024, FH = 195, GH = 244
const facade = (pal: number, shop: number) => {
  const k = pal + '_' + shop; if (FC[k]) return FC[k]
  const draw = (em: boolean) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!
    g.fillStyle = em ? '#000' : PAL[pal][0]; g.fillRect(0, 0, W, H)
    if (!em) {
      g.fillStyle = PAL[pal][1]; g.fillRect(0, H - GH, W, GH); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = H - GH; y < H; y += 30) g.fillRect(0, y, W, 2)
      for (let f = 0; f < 5; f++) { const y = f * FH + (f === 4 ? 0 : 0); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y + FH - 8 - (f === 4 ? 0 : 0) + (f === 4 ? 0 : 0), W, 5); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y + FH - 3, W, 3) }
      for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(${rand(i) > .5 ? '0,0,0' : '255,255,255'},.035)`; g.fillRect(rand(i + 1) * W, rand(i + 2) * H, 2 + rand(i + 3) * 6, 2) }
    }
    for (let f = 0; f < 4; f++) for (let col = 0; col < 3; col++) {
      const cx = W * (2 * col + 1) / 6, wx = cx - 35, wy = f * FH + 38, ww = 70, wh = 122, lit = rand(shop * 100 + pal * 10 + f * 3 + col + 7) > .42
      if (em) { if (lit) { const gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#ffe2a8'); gr.addColorStop(1, '#ff9f4a'); g.fillStyle = gr; g.fillRect(wx, wy, ww, wh); g.fillStyle = '#000'; g.fillRect(wx + ww / 2 - 2, wy, 4, wh); g.fillRect(wx, wy + wh * .35, ww, 4) } continue }
      g.fillStyle = '#f4ecd8'; g.fillRect(wx - 8, wy - 14, ww + 16, wh + 24)
      const gr = g.createLinearGradient(0, wy, 0, wy + wh); if (lit) { gr.addColorStop(0, '#ffe2a8'); gr.addColorStop(1, '#ff9f4a') } else { gr.addColorStop(0, '#41567c'); gr.addColorStop(1, '#161d30') }
      g.fillStyle = gr; g.fillRect(wx, wy, ww, wh)
      g.fillStyle = '#efe6d0'; g.fillRect(wx + ww / 2 - 2, wy, 4, wh); g.fillRect(wx, wy + wh * .35, ww, 4)
      g.fillStyle = '#6f8796'; g.fillRect(wx - 32, wy - 4, 24, wh + 8); g.fillRect(wx + ww + 8, wy - 4, 24, wh + 8)
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let y = wy; y < wy + wh; y += 8) { g.beginPath(); g.moveTo(wx - 32, y); g.lineTo(wx - 8, y); g.moveTo(wx + ww + 8, y); g.lineTo(wx + ww + 32, y); g.stroke() }
      if (f === 1 || f === 3) { g.strokeStyle = '#17181d'; g.lineWidth = 3; g.beginPath(); g.moveTo(wx - 34, wy + wh - 6); g.lineTo(wx + ww + 34, wy + wh - 6); g.moveTo(wx - 34, wy + wh - 42); g.lineTo(wx + ww + 34, wy + wh - 42); g.stroke(); g.lineWidth = 2; for (let x = wx - 32; x < wx + ww + 34; x += 9) { g.beginPath(); g.moveTo(x, wy + wh - 42); g.lineTo(x, wy + wh - 6); g.stroke() } }
    }
    const gy = H - GH
    if (em) { for (const x of [34, 306]) { const gr = g.createLinearGradient(0, gy + 60, 0, gy + 230); gr.addColorStop(0, '#ffe0a0'); gr.addColorStop(1, '#ff9a40'); g.fillStyle = gr; g.fillRect(x, gy + 58, 170, 160) } }
    else {
      g.fillStyle = SHOP[shop]; g.fillRect(14, gy + 14, W - 28, GH - 14)
      g.fillStyle = '#15171b'; g.fillRect(14, gy + 14, W - 28, 38); g.strokeStyle = '#c9a24a'; g.lineWidth = 3; g.strokeRect(18, gy + 18, W - 36, 30)
      for (const x of [34, 306]) { const gr = g.createLinearGradient(0, gy + 60, 0, gy + 230); gr.addColorStop(0, '#ffe0a0'); gr.addColorStop(1, '#ff9a40'); g.fillStyle = gr; g.fillRect(x, gy + 58, 170, 160); g.fillStyle = SHOP[shop]; g.fillRect(x + 83, gy + 58, 4, 160); g.fillRect(x, gy + 130, 170, 4) }
      g.fillStyle = '#1b1410'; g.fillRect(220, gy + 58, 72, 186); g.fillStyle = '#ffe0a0'; g.fillRect(230, gy + 70, 52, 80)
    }
    const t = new CanvasTexture(c); t.anisotropy = 8; if (!em) t.colorSpace = SRGBColorSpace; else t.colorSpace = SRGBColorSpace; return t
  }
  return FC[k] = {map: draw(false), em: draw(true)}
}
const signTex = (text: string, bg: string, fg: string) => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112; const g = c.getContext('2d')!
  g.fillStyle = bg; g.fillRect(0, 0, 512, 112); g.strokeStyle = '#c9a24a'; g.lineWidth = 5; g.strokeRect(8, 8, 496, 96)
  g.fillStyle = fg; g.font = 'italic 700 58px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 58)
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t
}
const stripeTex = (a: string, b: string) => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 8; const g = c.getContext('2d')!
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 16, 0, 16, 8) }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.repeat.set(2, 1); return t
}
const iron = new MeshStandardMaterial({color: '#1d1f24', metalness: .75, roughness: .45})

// ---- buildings -----------------------------------------------------------------------------------------------------------------------------
const ROW = 7, BZ = (i: number) => 17 - ROW * i, STOREY_H = 16.8
function Buildings() {
  const plain = useMemo(() => { const t = tiled('plaster', 2, 4); return new MeshStandardMaterial({color: '#e0d3b4', map: t.map, bumpMap: t.bump, roughness: .95}) }, [])
  const slate = useMemo(() => { const t = tiled('roof', .3, .3), m = new MeshStandardMaterial({color: '#4a5262', map: t.map, bumpMap: t.bump, bumpScale: 3, roughness: .7}); surface(m); return m }, [])
  const roofG = useMemo(() => { const s = new Shape(); s.moveTo(-4.2, 0); s.lineTo(4.2, 0); s.lineTo(3.0, 2.8); s.lineTo(-3.0, 2.8); const g = new ExtrudeGeometry(s, {depth: ROW + .2, bevelEnabled: false}); g.translate(0, 0, -(ROW + .2) / 2); return g }, [])
  const glass = useMemo(() => new MeshStandardMaterial({color: '#202838', emissive: '#ffb860', emissiveIntensity: 1.6, roughness: .2}), [])
  const mats = useMemo(() => Array.from({length: 18}, (_, n) => { const f = facade(n % 3, (n * 2 + (n > 8 ? 1 : 0)) % 3); return new MeshStandardMaterial({map: f.map, emissiveMap: f.em, emissive: '#ffffff', emissiveIntensity: 1.3, roughness: .9}) }), [])
  const stone = useMemo(() => { const t = tiled('stone', 2, .3); return new MeshStandardMaterial({color: '#d8ccb2', map: t.map, bumpMap: t.bump, roughness: .9}) }, [])
  return <>{[-1, 1].flatMap(side => Array.from({length: 9}, (_, i) => {
    const bx = side * 12.2, bz = BZ(i), m = mats[(side < 0 ? 0 : 9) + i], faceIdx = side < 0 ? 0 : 1, arr = [plain, plain, plain, plain, plain, plain]; arr[faceIdx] = m
    return <group key={side + '_' + i} position={[bx, 0, bz]}>
      <mesh position={[0, STOREY_H / 2, 0]} castShadow receiveShadow material={arr as any}><boxGeometry args={[8, STOREY_H, ROW]} /></mesh>
      <mesh position={[0, STOREY_H, 0]} geometry={roofG} material={slate} castShadow />
      {[1, 2].map(k => <mesh key={k} position={[-side * (1.4 + k * .5), STOREY_H + 3.4, (k === 1 ? -1.8 : 1.6)]} castShadow material={stone}><boxGeometry args={[.7, 1.8, .7]} /></mesh>)}
      {[-1.7, 1.7].map(z => <group key={z} position={[side * -3.3, STOREY_H + 1.2, z]}><mesh castShadow material={stone}><boxGeometry args={[1.0, 1.4, 1.0]} /></mesh><mesh position={[-side * .52, .05, 0]} material={glass}><boxGeometry args={[.06, .8, .6]} /></mesh></group>)}
      {[10.95, 4.58].map(y => <mesh key={y} position={[-side * 4.5, y, 0]} castShadow material={stone}><boxGeometry args={[1.2, .12, ROW - .4]} /></mesh>)}
    </group>
  }))}</>
}

// ---- Eiffel Tower: merged iron lattice + sparkle show ------------------------------------------------------------------------------------------
const hw = (y: number) => y <= 57 ? 2.4 + 10.6 * Math.pow(1 - y / 57, 1.7) : 2.4 * Math.pow(1 - (y - 57) / 48, 1.3) + .2
const buildEiffel = () => {
  const rods: BufferGeometry[] = [], cand: number[][] = []
  const rod = (a: Vector3, b: Vector3, r: number) => { const d = b.clone().sub(a), L = d.length(), g = new CylinderGeometry(r, r, L, 5, 1); g.translate(0, L / 2, 0); g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); g.deleteAttribute('uv'); rods.push(g); cand.push([(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2]) }
  const Ys = [0, 5, 11, 18, 26, 35, 45, 57, 70, 83, 96], C = [[1, 1], [-1, 1], [-1, -1], [1, -1]]
  const P = (k: number, i: number) => new Vector3(C[i][0] * hw(Ys[k]), Ys[k], C[i][1] * hw(Ys[k]))
  for (let k = 0; k < Ys.length - 1; k++) for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, th = Ys[k] < 57 ? .42 : .24
    rod(P(k, i), P(k + 1, i), th); rod(P(k, i), P(k, j), .14)
    if (k > 0 || true) { rod(P(k, i), P(k + 1, j), .1); rod(P(k, j), P(k + 1, i), .1) }
  }
  for (let i = 0; i < 4; i++) { const a = new TorusGeometry(8.4, .5, 6, 28, Math.PI); a.deleteAttribute('uv'); if (i % 2) a.rotateY(Math.PI / 2); const x = i === 0 ? 0 : i === 2 ? 0 : (i === 1 ? 12.7 : -12.7), z = i === 0 ? 12.7 : i === 2 ? -12.7 : 0; a.translate(x, 0, z); rods.push(a) }
  const pl = (y: number, w: number, h: number) => { const g = new CylinderGeometry(1, 1, h, 4, 1); g.rotateY(Math.PI / 4); g.scale(w / 1.4142, 1, w / 1.4142); g.translate(0, y, 0); g.deleteAttribute('uv'); rods.push(g) }
  pl(18, 17, 1.1); pl(45, 9.5, 1); pl(57, 6.2, 1.2); pl(70, 3.2, .7)
  const sp = new CylinderGeometry(.04, .22, 22, 6); sp.translate(0, 107, 0); sp.deleteAttribute('uv'); rods.push(sp)
  return {geo: mergeGeometries(rods)!, cand}
}
let SHOW = {t: -99, req: false}
function Eiffel() {
  const {geo, cand} = useMemo(buildEiffel, []), steady = useRef<Points>(null!), spark = useRef<Points>(null!), N = 340, Ns = 260
  const m = useMemo(() => new MeshStandardMaterial({color: '#3a2d22', emissive: '#ff9a30', emissiveIntensity: .5, roughness: .55, metalness: .5}), [])
  const sp = useMemo(() => new Float32Array(Ns * 3), []), st = useMemo(() => new Float32Array(cand.slice(0, N).flat()), [cand]), last = useRef(0)
  useFrame(({clock}) => {
    const t = clock.elapsedTime; if (SHOW.req) { SHOW.t = t; SHOW.req = false }; if (t - SHOW.t > 90 && Math.random() < .004) SHOW.t = t   // auto show every ~90s
    const on = t - SHOW.t < 12, k = on ? Math.min(1, (t - SHOW.t) / .8) * Math.min(1, (12 - (t - SHOW.t)) / 1.2) : 0
    m.emissiveIntensity = .45 + .15 * Math.sin(t * .8) + k * .5
    ;(steady.current.material as any).opacity = .55 + k * .25
    const sm = spark.current.material as any; spark.current.visible = on; sm.opacity = k
    if (on && t - last.current > .07) { last.current = t; const a = spark.current.geometry.attributes.position; for (let i = 0; i < Ns; i++) { const c = cand[Math.floor(Math.random() * cand.length)]; a.setXYZ(i, c[0] + (Math.random() - .5) * 1.2, c[1] + (Math.random() - .5) * 1.2, c[2] + (Math.random() - .5) * 1.2) } a.needsUpdate = true }
  })
  return <group position={[0, -.4, -112]} scale={1.15}>
    <mesh geometry={geo} material={m} castShadow />
    <points ref={steady} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={st} count={N} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color="#ffb050" size={2.2} transparent opacity={.55} depthWrite={false} blending={AdditiveBlending} /></points>
    <points ref={spark} frustumCulled={false} visible={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={sp} count={Ns} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color="#fff1c0" size={3.2} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} /></points>
    <mesh position={[0, 119, 0]}><sphereGeometry args={[.5, 10, 8]} /><meshBasicMaterial color="#fff2c8" /></mesh>
    <pointLight position={[0, 20, 20]} color="#ffa040" intensity={900} distance={160} />
  </group>
}

// ---- street furniture ---------------------------------------------------------------------------------------------------------------------------
const LAMPZ = [24, 12, 0, -12, -24, -36]
function Lamps() {
  const hi = Q[useStore(s => s.quality)].shadow
  const pts = useMemo(() => [-1, 1].flatMap(s => LAMPZ.map(z => [s * 6.25, 4.5, z])).concat([[-5.6, 3.4, -50], [5.6, 3.4, -50], [-5.6, 3.4, -63], [5.6, 3.4, -63]]), [])
  const gm = useMemo(() => new MeshStandardMaterial({color: '#fff3d6', emissive: '#ffb458', emissiveIntensity: 3, roughness: .3}), [])
  return <>{pts.map((p, i) => <group key={i} position={[p[0], p[1] > 4 ? 0 : parisBr(p[2]), p[2]]}>
    <mesh position={[0, .25, 0]} castShadow material={iron}><cylinderGeometry args={[.22, .3, .5, 8]} /></mesh>
    <mesh position={[0, p[1] / 2, 0]} castShadow material={iron}><cylinderGeometry args={[.07, .11, p[1], 8]} /></mesh>
    <mesh position={[0, p[1] + .1, 0]} material={iron}><cylinderGeometry args={[.18, .1, .18, 8]} /></mesh>
    <mesh position={[0, p[1] + .45, 0]} material={gm}><sphereGeometry args={[.3, 14, 12]} /></mesh>
    <mesh position={[0, p[1] + .82, 0]} material={iron}><coneGeometry args={[.24, .22, 8]} /></mesh>
    {hi && i < 8 && i % 2 === 0 && <pointLight position={[0, p[1] + .4, 0]} color="#ffb060" intensity={14} distance={16} />}
  </group>)}<Glows pts={pts.map(p => [p[0], (p[1] > 4 ? 0 : parisBr(p[2])) + p[1] + .45, p[2]])} size={6} max={1} /></>
}
const parisBr = (z: number) => (z < -47 && z > -66) ? Math.sin(Math.PI * (-47 - z) / 19) * 1.1 : 0
function Trees() {
  const zs = [18, 6, -6, -18, -30, -40], n = zs.length * 2, a = useRef<InstancedMesh>(null!), t = useRef<InstancedMesh>(null!), g = useMemo(broadleaf, [])
  const m = useMemo(() => { const x = new MeshStandardMaterial({vertexColors: true, roughness: .85, color: '#ffe0b0'}); windify(x, .02, true); return x }, [])
  const bark = useMemo(() => new MeshStandardMaterial({color: '#7a6a58', roughness: 1}), [])
  useLayoutEffect(() => { const o = new Object3D(); let k = 0; for (const s of [-1, 1]) for (const z of zs) { o.position.set(s * 7.1, 0, z); o.rotation.y = rand(k) * 6; o.scale.setScalar(.62); o.updateMatrix(); a.current.setMatrixAt(k, o.matrix); o.position.y = 1.6; o.scale.set(.6, .62, .6); o.updateMatrix(); t.current.setMatrixAt(k, o.matrix); k++ } a.current.instanceMatrix.needsUpdate = t.current.instanceMatrix.needsUpdate = true }, [])
  return <><instancedMesh ref={a} args={[g, m, n]} castShadow frustumCulled={false} /><instancedMesh ref={t} args={[undefined, bark, n]} castShadow frustumCulled={false}><cylinderGeometry args={[.14, .24, 3.2, 8]} /></instancedMesh></>
}

// ---- cafe, bakery, flowers ------------------------------------------------------------------------------------------------------------------------
const DRINKS = ['café crème', 'chocolat chaud', 'citron pressé', 'verre de rosé', 'thé à la menthe']
function Shops() {
  const signs = useMemo(() => ({cafe: signTex('Café des Étoiles', '#14181f', '#f3d89a'), bak: signTex('Boulangerie', '#1d2a22', '#f3e6c2'), fl: signTex('Fleurs', '#2b1a22', '#ffc3d6')}), [])
  const aw = useMemo(() => ({cafe: stripeTex('#b8423e', '#f1e6cf'), bak: stripeTex('#3f7a52', '#f1e6cf'), fl: stripeTex('#d8749a', '#f6ead8')}), [])
  const [drinks, setDrinks] = useState<Record<number, string>>({})
  const tables = [[-6.6, -1.4], [-6.6, -5.6], [-5.2, -3.5]], di = useRef(0)
  const order = (ti: number) => () => { const d = DRINKS[di.current++ % DRINKS.length]; setDrinks(o => ({...o, [ti]: d})); sfx('open'); pud.hop = .5; say('You ordered a ' + d + '. Pudding gets the sugar cube.', 'Café') }
  const awn = (x: number, z: number, t: CanvasTexture, side: number) => <mesh position={[x + side * .85, 3.6, z]} rotation={[0, 0, side * -.3]} castShadow><boxGeometry args={[1.8, .06, 6.6]} /><meshStandardMaterial map={t} roughness={.9} /></mesh>
  return <>
    {/* café (left, i=3 => z -4) */}
    <mesh position={[-8.14, 4.25, BZ(3)]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[3.2, .7]} /><meshBasicMaterial map={signs.cafe} /></mesh>{awn(-8.2, BZ(3), aw.cafe, 1)}
    <mesh position={[-8.14, 4.25, BZ(5)]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[3.2, .7]} /><meshBasicMaterial map={signs.bak} /></mesh>{awn(-8.2, BZ(5), aw.bak, 1)}
    <mesh position={[8.14, 4.25, BZ(2)]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[3.2, .7]} /><meshBasicMaterial map={signs.fl} /></mesh>{awn(8.2, BZ(2), aw.fl, -1)}
    {/* terrace deck + planters */}
    <mesh position={[-6.1, .05, BZ(3)]} receiveShadow><boxGeometry args={[4.4, .1, 6.6]} /><meshStandardMaterial color="#6b4a30" roughness={.9} /></mesh>
    {[-2.2, 2.2].map(z => <mesh key={z} position={[-3.95, .45, BZ(3) + z]} castShadow><boxGeometry args={[.5, .8, 2.2]} /><meshStandardMaterial color="#2b3a2d" roughness={.9} /></mesh>)}
    {tables.map(([x, z], ti) => <group key={ti} position={[x, .1, z]}>
      <mesh position={[0, .74, 0]} castShadow><cylinderGeometry args={[.42, .42, .04, 20]} /><meshStandardMaterial color="#e9dfc8" roughness={.5} /></mesh>
      <mesh position={[0, .38, 0]} material={iron}><cylinderGeometry args={[.035, .05, .74, 8]} /></mesh><mesh position={[0, .03, 0]} material={iron}><cylinderGeometry args={[.25, .28, .05, 14]} /></mesh>
      {drinks[ti] && <group position={[.12, .8, 0]}><mesh><cylinderGeometry args={[.05, .035, .08, 12]} /><meshStandardMaterial color="#f4efe2" roughness={.3} /></mesh><mesh position={[0, .045, 0]}><cylinderGeometry args={[.045, .045, .01, 12]} /><meshStandardMaterial color="#5a3320" roughness={.2} /></mesh></group>}
      {[Math.PI / 2, -Math.PI / 2].map((a, ci) => <group key={ci} position={[Math.cos(a) * .72, 0, Math.sin(a) * .72]} rotation={[0, a - Math.PI / 2 + Math.PI, 0]}>
        <mesh position={[0, .46, 0]} castShadow><cylinderGeometry args={[.22, .22, .04, 14]} /><meshStandardMaterial color="#5a3a24" roughness={.7} /></mesh>
        <mesh position={[0, .78, -.2]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[.19, .02, 6, 14, Math.PI]} /><meshStandardMaterial color="#2a1a10" /></mesh>
        {[[.14, .14], [-.14, .14], [.14, -.14], [-.14, -.14]].map(([lx, lz], li) => <mesh key={li} position={[lx, .22, lz]}><cylinderGeometry args={[.016, .016, .44, 5]} /><meshStandardMaterial color="#2a1a10" /></mesh>)}
      </group>)}
    </group>)}
    {/* flower buckets */}
    {Array.from({length: 7}, (_, i) => <group key={i} position={[7.5, 0, BZ(2) - 2.4 + i * .8]}><mesh position={[0, .25, 0]} castShadow><cylinderGeometry args={[.28, .22, .5, 10]} /><meshStandardMaterial color="#7a7f85" metalness={.6} roughness={.5} /></mesh>
      {Array.from({length: 7}, (_, k) => <mesh key={k} position={[Math.sin(k * 1.7) * .17, .6 + rand(i * 9 + k) * .2, Math.cos(k * 2.1) * .17]}><sphereGeometry args={[.1, 8, 6]} /><meshStandardMaterial color={['#e86a8a', '#f3c56b', '#f4efe2', '#b98aee', '#ff8a5a', '#d6455d', '#ffb3c8'][(i + k) % 7]} roughness={.6} /></mesh>)}</group>)}
    {/* baguette basket */}
    <group position={[-7.4, .8, BZ(5) + 2]}><mesh><boxGeometry args={[.7, .35, .5]} /><meshStandardMaterial color="#8a6a40" roughness={.9} /></mesh>{[0, 1, 2, 3].map(i => <mesh key={i} position={[-.24 + i * .16, .3, 0]} rotation={[1.2, 0, .1 * i - .15]}><capsuleGeometry args={[.04, .55, 4, 8]} /><meshStandardMaterial color="#c98a45" roughness={.8} /></mesh>)}</group>
    <Interactables items={[
      ...tables.map(([x, z], ti) => ({x, z, range: 1.7, info: {name: 'Café table', desc: 'A little round table in the evening light.', label: 'Sit', act: sitAt(x + .72, .55, z, -Math.PI / 2, 'Pudding hops onto the next chair.'), label2: 'Order a drink', act2: order(ti)}})),
      {x: -7.2, z: BZ(5), range: 2.2, info: {name: 'Boulangerie', desc: 'The smell of warm bread drifts out.', label: 'Buy a croissant', act: () => { sfx('open'); pud.hop = .6; say('A warm croissant. Crumbs everywhere. Perfect.', 'Boulangerie') }}},
      {x: 6.9, z: BZ(2), range: 2.2, info: {name: 'Flower stall', desc: 'Buckets of roses, peonies and tulips.', label: 'Smell the flowers', act: () => { sfx('star'); say('Roses and something green and fresh. It smells like spring.', 'Fleurs') }}},
    ]} />
  </>
}

// ---- ground, river, bridge, quay -----------------------------------------------------------------------------------------------------------------
function Ground() {
  const cob = useMemo(() => { const t = tiled('cobble', 14, 52); return new MeshStandardMaterial({color: '#c9bba2', map: t.map, bumpMap: t.bump, bumpScale: 3, roughness: .88}) }, [])
  const walk = useMemo(() => { const t = tiled('stone', 1.5, 22); return new MeshStandardMaterial({color: '#cfc4ad', map: t.map, bumpMap: t.bump, roughness: .9}) }, [])
  const grass = useMemo(() => { const t = tiled('ground', 40, 40); return new MeshStandardMaterial({color: '#3b5a35', map: t.map, bumpMap: t.bump, roughness: 1}) }, [])
  const water = useMemo(() => makeWater({deep: '#10253c', alpha: .92}), [])
  const stone = useMemo(() => { const t = tiled('stone', 30, 1), m = new MeshStandardMaterial({color: '#bdb199', map: t.map, bumpMap: t.bump, roughness: .9}); return m }, [])
  const N = 16
  return <>
    <mesh position={[0, -.05, -3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 87]} /><meshStandardMaterial color="#4a443c" roughness={1} /></mesh>
    <mesh position={[0, -.05, -148]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={grass}><planeGeometry args={[400, 163]} /></mesh>
    <mesh position={[0, 0, -2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={cob}><planeGeometry args={[12, 72]} /></mesh>
    <mesh position={[0, 0, 32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={cob}><planeGeometry args={[60, 12]} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 7.1, .06, -2]} receiveShadow material={walk}><boxGeometry args={[2.2, .12, 72]} /></mesh>)}
    <mesh position={[0, 0, -78]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={cob}><planeGeometry args={[12, 24]} /></mesh>
    <mesh position={[0, -2.6, -56.5]} rotation={[-Math.PI / 2, 0, 0]} material={water}><planeGeometry args={[400, 20]} /></mesh>
    {[-46.5, -66.5].map(z => <mesh key={z} position={[0, -1.4, z + (z > -50 ? -.25 : .25)]} material={stone} castShadow><boxGeometry args={[400, 3.2, .5]} /></mesh>)}
    {/* bridge */}
    {Array.from({length: N}, (_, i) => { const z0 = -47 - i * 19 / N - 19 / N / 2, u = (i + .5) / N, y = Math.sin(Math.PI * u) * 1.1, sl = Math.cos(Math.PI * u) * 1.1 * Math.PI / 19
      return <group key={i} position={[0, y, z0]} rotation={[Math.atan(sl), 0, 0]}>
        <mesh position={[0, -.45, 0]} receiveShadow castShadow material={walk}><boxGeometry args={[12.4, .9, 19 / N + .08]} /></mesh>
        {[-1, 1].map(s => <mesh key={s} position={[s * 6.0, .55, 0]} castShadow material={stone}><boxGeometry args={[.55, 1.1, 19 / N + .08]} /></mesh>)}
        {[-1, 1].map(s => <mesh key={'a' + s} position={[s * 5.9, -1.6 - Math.sin(Math.PI * u) * .0, 0]} castShadow material={stone}><boxGeometry args={[.5, 2.2 * (1.2 - Math.sin(Math.PI * u) * .55), 19 / N + .08]} /></mesh>)}
      </group> })}
  </>
}

// ---- metro gate (return portal), photo spot -----------------------------------------------------------------------------------------------------
function MetroGate() {
  const green = useMemo(() => new MeshStandardMaterial({color: '#2c6b4c', metalness: .6, roughness: .4}), [])
  const glo = useMemo(() => new MeshStandardMaterial({color: '#ffe3b0', emissive: '#ffa850', emissiveIntensity: 3}), [])
  const arc = useMemo(() => new CatmullRomCurve3(Array.from({length: 14}, (_, i) => { const a = i / 13 * Math.PI; return new Vector3(Math.cos(a) * 1.5, 2.4 + Math.sin(a) * 1.3, 0) })), [])
  return <group position={[0, 0, 29]} rotation={[0, Math.PI, 0]}>
    {[-1.5, 1.5].map(x => <group key={x}><mesh position={[x, 1.2, 0]} castShadow material={green}><cylinderGeometry args={[.08, .12, 2.4, 8]} /></mesh><mesh position={[x * 1.35, 3.5, 0]} material={glo}><sphereGeometry args={[.28, 14, 12]} /></mesh>
      <mesh position={[x * 1.2, 2.9, 0]} rotation={[0, 0, x > 0 ? -.6 : .6]} material={green}><cylinderGeometry args={[.035, .035, 1.2, 6]} /></mesh></group>)}
    <mesh castShadow material={green}><tubeGeometry args={[arc, 24, .07, 6, false]} /></mesh>
    <mesh position={[0, 4.15, 0]} material={green}><boxGeometry args={[1.6, .35, .08]} /></mesh>
    {[0, 1, 2].map(i => <mesh key={i} position={[0, .06 + i * .1, .9 + (2 - i) * .4]} receiveShadow><boxGeometry args={[3.2 - i * .4, .12, .5]} /><meshStandardMaterial color="#8a8478" roughness={.9} /></mesh>)}
    <Portal info={{name: 'Return to the village', desc: 'Step back through to the main world.', to: 'world'}} color="#f3c56b" style="vortex" />
  </group>
}
function PhotoSpot() {
  const act = () => { const s = useStore.getState(); s.set({flash: Date.now(), photos: s.photos + 1}); sfx('photo'); say('Click! Photo ' + (s.photos + 1) + ' saved to your journal.', 'Camera') }
  const show = () => { SHOW.req = true; sfx('star'); say('Look... the whole tower is sparkling.', 'Paris') }
  return <>
    <mesh position={[0, .015, 13]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[.9, 1.0, 40]} /><meshBasicMaterial color="#f3c56b" transparent opacity={.55} /></mesh>
    <Interactables items={[{x: 0, z: 13, range: 1.7, info: {name: 'Best view in Paris', desc: 'The tower glows at the end of the boulevard.', label: 'Take a photo', act, label2: 'Watch the tower sparkle', act2: show}}]} />
  </>
}

export default function Paris() {
  const {scene} = useThree(), sun = useRef<DirectionalLight>(null!), q = Q[useStore(s => s.quality)]
  const fog = useMemo(() => ({c: new Color('#c98a7e')}), [])
  useEffect(() => { SHOW.t = -99; SHOW.req = false }, [])
  useFrame(({clock}) => {
    U.time.value = clock.elapsedTime
    sky.hor.value.set('#e39a78'); sky.top.value.set('#222f66'); sky.sunDir.value.set(.22, .1, -.96).normalize(); sky.sunCol.value.set('#ffb070').multiplyScalar(1.3); sky.cloudCol.value.set('#e8a89a')
    sky.cover.value = .42; sky.night.value = .5; sky.dark.value = .1
    scene.environmentIntensity = .5
    sun.current.position.set(me.pos.x + 20, 38, me.pos.z - 80); sun.current.target.position.copy(me.pos); sun.current.target.updateMatrixWorld()
  })
  return <>
    <color attach="background" args={['#c98a7e']} /><fog attach="fog" args={['#c98a7e', 40, 340]} />
    <directionalLight ref={sun} color="#ff9a60" intensity={2.2} castShadow={q.shadow} shadow-mapSize={[q.map, q.map]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-far={160} shadow-bias={-.0004} shadow-normalBias={.05} />
    <hemisphereLight color="#7a88c8" groundColor="#3a2a30" intensity={.7} />
    <Environment resolution={64} frames={1}>
      <Lightformer form="rect" intensity={3} color="#ffa070" position={[0, 4, -10]} scale={[26, 8, 1]} /><Lightformer form="rect" intensity={1.2} color="#6a7ac8" position={[0, 9, 4]} scale={[20, 8, 1]} rotation-x={Math.PI / 2} />
    </Environment>
    <Stars radius={220} depth={40} count={2400} factor={5} fade speed={.3} />
    <SkyDome />
    <Ground /><Buildings /><Eiffel /><Lamps /><Trees /><Shops /><MetroGate /><PhotoSpot />
  </>
}
