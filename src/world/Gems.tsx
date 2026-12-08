import {useMemo, useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {AdditiveBlending, ExtrudeGeometry, Group, Shape} from 'three'
import {useStore, say} from '../store'
import {me} from '../Player'
import {height, GEMS} from './terrain'
import {sfx} from '../audio'
import {glowTex} from '../tex'
export {GEMS}

export default function Gems() {
  const got = useStore(s => s.stars), g = useRef<Group>(null!)
  const star = useMemo(() => {
    const s = new Shape(), n = 5; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? .22 : .5, a = i / (n * 2) * Math.PI * 2 + Math.PI / 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r) }
    s.closePath(); return new ExtrudeGeometry(s, {depth: .12, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2})
  }, [])
  useFrame(({clock}) => {
    g.current.children.forEach(c => {
      const i = c.userData.i as number, gy = height(c.position.x, c.position.z)
      c.rotation.y = clock.elapsedTime * 1.5; c.position.y = gy + 1.6 + Math.sin(clock.elapsedTime * 2 + i) * .2
      if (Math.hypot(c.position.x - me.pos.x, c.position.z - me.pos.z) < 1.7 && Math.abs(me.pos.y - gy) < 2.5) {
        const s = useStore.getState(); if (!s.stars.includes(i)) { s.set({stars: [...s.stars, i]}); sfx('star'); say('\u2605 Star found! ' + (s.stars.length + 1) + ' of 12', 'Discovery') }
      }
    })
  })
  return <group ref={g}>{GEMS.map(([x, z], i) => !got.includes(i) && <group key={i} position={[x, 0, z]} userData={{i}}>
    <mesh geometry={star} position={[0, 0, -.06]} castShadow><meshStandardMaterial color="#ffd66b" emissive="#ffb020" emissiveIntensity={1.4} roughness={.25} metalness={.5} /></mesh>
    <sprite scale={[2.2, 2.2, 1]}><spriteMaterial map={glowTex} color="#ffcf66" transparent opacity={.55} depthWrite={false} blending={AdditiveBlending} /></sprite>
  </group>)}</group>
}
