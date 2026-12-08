import {useMemo, useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {AdditiveBlending, CatmullRomCurve3, Color, DoubleSide, Group, MeshStandardMaterial, Points, PointLight, Shape, ShaderMaterial, Vector3} from 'three'
import {useStore, cine, Near, Style} from '../store'
import {me} from '../Player'
import {U} from '../fx'
import {glowTex} from '../tex'
import {rand} from './terrain'

const VS = 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const FS = `varying vec2 vP;uniform float uTime;uniform float uOpen;uniform float uPow;uniform vec3 uCol;uniform vec2 uSize;
void main(){
  vec2 p=vec2(vP.x/uSize.x,(vP.y-uSize.y*.5)/(uSize.y*.5));
  float r=length(p*vec2(1.,.75)),a=atan(p.y,p.x);
  float s1=sin(a*3.+r*9.-uTime*3.)*.5+.5,s2=sin(a*5.-r*14.+uTime*2.2)*.5+.5;
  float edge=1.-smoothstep(.5,1.05,r),core=1.-smoothstep(0.,.55,r);
  vec3 c=uCol*(.45+.75*s1*.6+.5*s2*.4)+vec3(1.,.95,.82)*core*.85;
  float al=edge*(.3+.45*s1)*uOpen;
  gl_FragColor=vec4(c*uPow,al);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
const v = new Vector3(), ease = (x: number) => 1 - Math.pow(1 - x, 3)
export function archShape(w: number, h: number) {
  const s = new Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, Math.PI, false); s.lineTo(-w, 0); return s
}
export default function Portal({info, color = '#7fe3c0', style = 'vortex', w = .85, h = 2.1}: {info: NonNullable<Near>; color?: string; style?: Style; w?: number; h?: number}) {
  const g = useRef<Group>(null!), pts = useRef<Points>(null!), light = useRef<PointLight>(null!), N = 36
  const shape = useMemo(() => archShape(w, h), [w, h])
  const mat = useMemo(() => new ShaderMaterial({vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    uniforms: {uTime: U.time, uOpen: {value: 0}, uPow: {value: 1}, uCol: {value: new Color(color)}, uSize: {value: [w, h]}}}), [color, w, h])
  const frame = useMemo(() => new MeshStandardMaterial({color: '#2a2a30', emissive: color, emissiveIntensity: .2, roughness: .5, metalness: .4}), [color])
  const arc = useMemo(() => new CatmullRomCurve3(Array.from({length: 13}, (_, i) => { const a = i / 12 * Math.PI; return new Vector3(Math.cos(a) * w, h - w + Math.sin(a) * w, 0) })), [w, h])
  const pos = useMemo(() => new Float32Array(N * 3), [])
  useFrame(({clock}, dt) => {
    const t = clock.elapsedTime
    g.current.getWorldPosition(v); const d = Math.hypot(v.x - me.pos.x, v.z - me.pos.z), s = useStore.getState(), active = cine.on && cine.name === info.name
    if (!cine.on && s.fade === 'none') {
      if (d < 3.6 && s.near?.name !== info.name) s.set({near: {...info, pos: v.clone().setY(v.y + h * .45), color, style}, seen: s.seen.includes(info.name) ? s.seen : [...s.seen, info.name]})
      else if (d >= 3.6 && s.near?.name === info.name) s.set({near: null})
    }
    const open = info.to ? 1 : .18, prox = 1 - Math.min(1, d / 9), k = active ? ease(Math.min(1, cine.k / 1.5)) : 0
    const sc = 1 + k * .9; g.current.scale.x += (sc - g.current.scale.x) * Math.min(1, dt * 8); g.current.scale.y += (sc - g.current.scale.y) * Math.min(1, dt * 8)
    mat.uniforms.uOpen.value = open * (.3 + .7 * prox) * (active ? 1.7 : 1); mat.uniforms.uPow.value = 1 + k * 2.2
    frame.emissiveIntensity = (info.to ? .3 + prox * 1.6 : .08) + k * 3
    if (light.current) light.current.intensity = (info.to ? prox * 5 : 0) + k * 24
    const a = pts.current.geometry.attributes.position, sp = active ? 3.2 : 1
    for (let i = 0; i < N; i++) {
      const ph = (t * .35 * sp + rand(i)) % 1, an = rand(i + 5) * 6.28 + t * .6 * sp, rr = (.7 + rand(i + 9) * .5) * (w + .15)
      a.setXYZ(i, Math.cos(an) * rr, h * .5 + Math.sin(an) * rr * (h / w) * .55 + (ph - .5) * .4, .12 + Math.sin(t + i) * .1)
    }
    a.needsUpdate = true
    const pm = pts.current.material as any; pm.opacity = (info.to ? .25 + prox * .7 : .05) * (active ? 1 : 1)
  })
  return <group ref={g}>
    <mesh material={mat}><shapeGeometry args={[shape, 24]} /></mesh>
    <mesh position={[0, 0, .04]} material={frame}><tubeGeometry args={[arc, 24, .05, 6, false]} /></mesh>
    {[-w, w].map(x => <mesh key={x} position={[x, (h - w) / 2, .04]} material={frame}><cylinderGeometry args={[.05, .05, h - w, 6]} /></mesh>)}
    <points ref={pts} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={N} itemSize={3} /></bufferGeometry>
      <pointsMaterial map={glowTex} color={color} size={.32} transparent opacity={.5} depthWrite={false} blending={AdditiveBlending} /></points>
    {info.to && <pointLight ref={light} position={[0, h * .5, 1.2]} color={color} intensity={0} distance={10} />}
  </group>
}
