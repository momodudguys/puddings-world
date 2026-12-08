import {useLayoutEffect, useMemo, useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {AdditiveBlending, BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, InstancedMesh, MeshStandardMaterial, Object3D, Points, DoubleSide, Vector3} from 'three'
import {height, rand, POND, STREAM, WATER_Y, streamDist, pathDist} from './terrain'
import {makeWater, windify} from '../fx'
import {glowTex} from '../tex'
import {env} from '../store'

const curve = new CatmullRomCurve3(STREAM.map(p => new Vector3(p[0], 0, p[1])), false, 'catmullrom', .3)
const ribbon = (t0: number, t1: number, w: number, n: number) => {
  const pts = curve.getSpacedPoints(80), a = Math.floor(t0 * 80), b = Math.ceil(t1 * 80), pos: number[] = [], uv: number[] = [], idx: number[] = []
  let len = 0
  for (let i = a; i <= b; i++) {
    const p = pts[i], q = pts[Math.min(80, i + 1)], r = pts[Math.max(0, i - 1)], tx = q.x - r.x, tz = q.z - r.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l
    if (i > a) len += p.distanceTo(pts[i - 1])
    const y = height(p.x, p.z) + .16, ww = w * (.9 + .15 * Math.sin(i * .7))
    pos.push(p.x + nx * ww / 2, y, p.z + nz * ww / 2, p.x - nx * ww / 2, y, p.z - nz * ww / 2); uv.push(0, len, 1, len)
    if (i > a) { const k = (i - a) * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k) }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g
}
export function Water() {
  const pond = useMemo(() => makeWater({deep: '#0f3a4c', alpha: .8}), [])
  const stream = useMemo(() => makeWater({deep: '#1c5a70', ribbon: true, flow: .6, foam: .12, alpha: .8}), [])
  const fall = useMemo(() => makeWater({deep: '#2b6c82', ribbon: true, flow: 2.6, foam: .6, alpha: .9}), [])
  const g1 = useMemo(() => ribbon(0, .2, 2.6, 0), []), g2 = useMemo(() => ribbon(.19, 1, 2.5, 0), [])
  return <>
    <mesh position={[POND.x, WATER_Y, POND.z]} rotation={[-Math.PI / 2, 0, 0]} material={pond}><circleGeometry args={[POND.r + 2.5, 72]} /></mesh>
    <mesh geometry={g1} material={fall} /><mesh geometry={g2} material={stream} />
    <Mist /><Lilies /><Reeds />
  </>
}
function Mist() {
  const ref = useRef<Points>(null!), N = 36, base = useMemo(() => { const p = curve.getPoint(.2); return {x: p.x, z: p.z, y: height(p.x, p.z)} }, [])
  const pos = useMemo(() => new Float32Array(N * 3), [])
  useFrame(({clock}) => {
    const t = clock.elapsedTime, a = ref.current.geometry.attributes.position
    for (let i = 0; i < N; i++) { const ph = (t * .25 + rand(i)) % 1; a.setXYZ(i, base.x + (rand(i + 3) - .5) * 4, base.y + .3 + ph * 4, base.z + (rand(i + 6) - .5) * 4) }
    a.needsUpdate = true
    const m = ref.current.material as any; m.opacity = .16 * (.3 + (1 - env.night) * .7)
  })
  return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={N} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color="#e8f4ff" size={3.5} transparent opacity={.15} depthWrite={false} /></points>
}
function Lilies() {
  const ref = useRef<InstancedMesh>(null!), N = 34
  useLayoutEffect(() => {
    const o = new Object3D(), c = new Color()
    for (let i = 0; i < N; i++) {
      const a = rand(i * 3) * 6.28, d = 2 + Math.sqrt(rand(i * 3 + 1)) * 8.5
      o.position.set(POND.x + Math.cos(a) * d, WATER_Y + .03, POND.z + Math.sin(a) * d); o.rotation.set(-Math.PI / 2, 0, rand(i) * 6.28); o.scale.setScalar(.5 + rand(i + 5) * .5); o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix); ref.current.setColorAt(i, c.setHSL(.3 + rand(i + 2) * .06, .45, .22 + rand(i + 9) * .1))
    }
    ref.current.instanceMatrix.needsUpdate = true; ref.current.instanceColor!.needsUpdate = true
  }, [])
  return <instancedMesh ref={ref} args={[undefined, undefined, N]}><circleGeometry args={[.6, 14, .3, 5.7]} /><meshStandardMaterial roughness={.6} side={DoubleSide} /></instancedMesh>
}
function Reeds() {
  const N = 170, st = useRef<InstancedMesh>(null!), tp = useRef<InstancedMesh>(null!)
  const sm = useMemo(() => { const m = new MeshStandardMaterial({color: '#5b8a45', roughness: .85}); windify(m, .09, true); return m }, [])
  const tm = useMemo(() => { const m = new MeshStandardMaterial({color: '#5a3a24', roughness: .9}); windify(m, .09, true); return m }, [])
  useLayoutEffect(() => {
    const o = new Object3D(); let k = 0
    for (let i = 0; i < N * 4 && k < N; i++) {
      const a = rand(i * 3) * 6.28, d = POND.r - 4 + rand(i * 3 + 1) * 7, x = POND.x + Math.cos(a) * d, z = POND.z + Math.sin(a) * d, h = height(x, z)
      if (h > WATER_Y + .5 || h < WATER_Y - .9 || pathDist(x, z) < 2) continue
      const s = .8 + rand(i + 4) * .9
      o.position.set(x, h + s * .8, z); o.scale.set(1, s, 1); o.rotation.set((rand(i) - .5) * .15, 0, (rand(i + 1) - .5) * .15); o.updateMatrix(); st.current.setMatrixAt(k, o.matrix)
      o.position.y = h + s * 1.65; o.scale.set(1, 1, 1); o.updateMatrix(); tp.current.setMatrixAt(k, o.matrix); k++
    }
    st.current.count = tp.current.count = k; st.current.instanceMatrix.needsUpdate = tp.current.instanceMatrix.needsUpdate = true
  }, [])
  return <><instancedMesh ref={st} args={[undefined, sm, N]}><cylinderGeometry args={[.018, .025, 1.6, 5]} /></instancedMesh><instancedMesh ref={tp} args={[undefined, tm, N]}><capsuleGeometry args={[.05, .28, 3, 6]} /></instancedMesh></>
}
