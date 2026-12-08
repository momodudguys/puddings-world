import {useMemo, useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {LineSegments, Points} from 'three'
import {Q, useStore} from '../store'
import {me} from '../Player'
import {WXS} from '../fx'
import {glowTex} from '../tex'

export default function Precip() {
  const N = Q[useStore(s => s.quality)].rain, lines = useRef<LineSegments>(null!), snow = useRef<Points>(null!)
  const seed = useMemo(() => Array.from({length: N * 3}, () => Math.random()), [N])
  const lp = useMemo(() => new Float32Array(N * 6), [N]), sp = useMemo(() => new Float32Array(N * 3), [N])
  useFrame((_, dt) => {
    dt = Math.min(dt, .05)
    const r = Math.min(1, WXS.rain), sn = WXS.snow, ox = me.pos.x, oy = me.pos.y - 2, oz = me.pos.z
    lines.current.visible = r > .02; snow.current.visible = sn > .02
    if (lines.current.visible) {
      const a = lines.current.geometry.attributes.position as any, n = Math.floor(N * r)
      for (let i = 0; i < N; i++) {
        const sy = (seed[i * 3 + 1] * 30 - (performance.now() * .001 * 32 + i * .37)) % 30, y = sy < 0 ? sy + 30 : sy, x = (seed[i * 3] - .5) * 50, z = (seed[i * 3 + 2] - .5) * 50, vis = i < n ? 1 : 0
        a.setXYZ(i * 2, ox + x, oy + y, oz + z); a.setXYZ(i * 2 + 1, ox + x - .08 * vis, oy + y + .7 * vis, oz + z)
      }
      a.needsUpdate = true; (lines.current.material as any).opacity = .35 * Math.min(1, r * 1.5)
    }
    if (snow.current.visible) {
      const a = snow.current.geometry.attributes.position as any, t = performance.now() * .001
      for (let i = 0; i < N; i++) {
        const sy = (seed[i * 3 + 1] * 30 - (t * 2.2 + i * .13)) % 30, y = sy < 0 ? sy + 30 : sy
        a.setXYZ(i, ox + (seed[i * 3] - .5) * 50 + Math.sin(t * .6 + i) * .8, oy + y, oz + (seed[i * 3 + 2] - .5) * 50 + Math.cos(t * .5 + i * 1.7) * .8)
      }
      a.needsUpdate = true; (snow.current.material as any).opacity = .9 * Math.min(1, sn)
    }
  })
  return <>
    <lineSegments ref={lines} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={lp} count={N * 2} itemSize={3} /></bufferGeometry><lineBasicMaterial color="#b8cce6" transparent opacity={.3} depthWrite={false} /></lineSegments>
    <points ref={snow} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={sp} count={N} itemSize={3} /></bufferGeometry><pointsMaterial map={glowTex} color="#ffffff" size={.34} transparent opacity={.9} depthWrite={false} /></points>
  </>
}
