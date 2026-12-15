import {useMemo, useRef, useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {CanvasTexture, Color, RepeatWrapping, ShaderMaterial, DoubleSide} from 'three'
import {Stage, Exit, Flat, Sea, B, Cy, Sp, Cone, Lamp, Tree, Pine, Sign, M, V3} from './kit'
import {Interactables, Glows} from '../world/Props'
import {GROUND, COLL} from './meta'
import {sit, photo, act, Many, Falling, Twinkle, Fire} from './helpers'
import {rand, ss} from '../math'
import {U, WXS} from '../fx'
import {sfx} from '../audio'
import {say} from '../store'
import {pud} from '../Pudding'

// ============ Snowy cabin ============
const snowPine = (p: V3, s = 1) => <group key={p.join()} position={p} scale={s}><Cy p={[0, .6, 0]} s={[.12, .2, 1.2, 6]} c="#4a3828" />{[[1.4, 2.2, 1.6], [1.1, 2, 2.8], [.8, 1.8, 3.9]].map(([r, h, y], i) => <group key={i}><Cone p={[0, y, 0]} s={[r, h, 10]} c="#1f4d38" /><Cone p={[0, y + .12, 0]} s={[r * .96, h * .9, 10]} c="#f4f8ff" ro={1} /></group>)}</group>
export function SnowCabin() {
  return <>
    <Stage top="#142a5a" hor="#8aa4d0" sun={[.2, .25, .5]} sunCol="#b8c8ff" sunI={.9} night={.55} cover={.7} dark={.4} cloud="#9aa8c8" fog={[20, 150]} stars env={.4} hemi={['#7a8ec8', '#c8d4e8', .8]} />
    <Flat size={[120, 120]} c="#f2f6ff" rep={30} /><Falling n={900} color="#ffffff" size={.28} speed={1.5} drift={.8} />
    <group position={[0, 0, -8]}><B p={[0, 1.6, 0]} s={[8, 3.2, 6]} c="#8a5a36" tex="planks" rep={[4, 2]} /><B p={[0, 3.4, 0]} s={[9, .3, 7]} c="#f4f8ff" /><Cone p={[0, 4.6, 0]} s={[5.8, 2.4, 4]} c="#f4f8ff" r={[0, Math.PI / 4, 0]} scale={[1.1, 1, .85]} />
      <B p={[2.6, 5, -1]} s={[.9, 2.4, .9]} c="#8a8478" tex="stone" /><B p={[-2, 1.8, 3.02]} s={[1.4, 1.3, .08]} c="#2a1a10" e="#ffb454" ei={1.6} /><B p={[2, 1.8, 3.02]} s={[1.4, 1.3, .08]} c="#2a1a10" e="#ffb454" ei={1.6} /><B p={[0, 1.1, 3.04]} s={[1.3, 2.2, .1]} c="#5a3a22" /><B p={[0, .15, 4]} s={[8, .3, 2]} c="#6a4a30" tex="planks" rep={[3, 1]} /></group>
    {[[-14, -4], [-18, 6], [16, -2], [20, 8], [-10, -18], [12, -16], [-22, -10], [24, -12], [0, -24], [-6, 16], [8, 18]].map(([x, z], i) => snowPine([x, 0, z], 1.2 + rand(i) * .6))}
    <Fire p={[6, 0, 6]} s={1} /><Cy p={[6, .08, 6]} s={[1.1, 1.2, .2, 12]} c="#7a7a7a" tex="stone" />
    {[0, 1, 2, 3].map(i => <Cy key={i} p={[6 + Math.cos(i * 1.57) * 1.9, .25, 6 + Math.sin(i * 1.57) * 1.9]} r={[Math.PI / 2, 0, i * 1.57]} s={[.28, .28, 1.2, 8]} c="#7a5a3a" tex="planks" />)}
    <Glows pts={[[-2, 1.8, -4.8], [2, 1.8, -4.8], [6, 1.2, 6]]} size={6} max={.9} />
    {[-1, 0, 1].map(i => <Lamp key={i} p={[-5 + i * 5, 0, 2]} h={1.8} i={2} />)}
    <Interactables items={[sit(6 + 1.9, 6, .5, Math.PI / 2 + Math.PI, 'Fire-pit log', 'Warm face, cold back. Perfect.', 1.7), sit(6, 6 + 1.9, .5, Math.PI, 'Fire-pit log', 'Pudding steams gently.', 1.7), act(0, -3.5, 'Cabin porch', 'Hot cocoa is waiting.', 'Drink cocoa', 'Cocoa with tiny marshmallows. You are warm to your toes.', 2.6, 'star'), photo(0, 2, 3), act(-9, 10, 'Snowman', 'He has a carrot nose and a very good scarf.', 'Say hello', 'Pudding bonks the snowman. Snowman is fine.', 2.2)]} />
    <group position={[-9, 0, 10]}><Sp p={[0, .7, 0]} s={[.8]} c="#fff" /><Sp p={[0, 1.7, 0]} s={[.55]} c="#fff" /><Sp p={[0, 2.35, 0]} s={[.38]} c="#fff" /><Cone p={[0, 2.35, .4]} r={[Math.PI / 2, 0, 0]} s={[.07, .4, 6]} c="#ff7a2a" /><Cy p={[0, 1.95, 0]} s={[.58, .58, .12, 14]} c="#c8302a" /></group>
    <Exit at={[0, 0, 24]} color="#cfe8ff" />
  </>
}

// ============ Flower garden ============
export function FlowerGarden() {
  const pal = ['#e86a8a', '#f3c56b', '#f4efe2', '#b98aee', '#ff9a5a', '#7fb4f0', '#ff7aa8', '#ffd0e0']
  const inPath = (x: number, z: number) => Math.abs(x - Math.sin(z * .18) * 4) < 1.6
  return <>
    <Stage top="#6ab0f0" hor="#ffe8c8" sun={[.4, .7, .3]} sunCol="#fff1d6" sunI={2} cover={.35} fog={[60, 300]} env={.7} />
    <Flat size={[120, 120]} c="#58a04a" rep={34} />
    <Many n={1500} make={i => { const x = (rand(i) - .5) * 48, z = (rand(i + 9) - .5) * 48; if (inPath(x, z) || Math.hypot(x, z + 4) < 3) return null; return [x, .55 + rand(i + 2) * .25, z, rand(i + 4) * 6, .7 + rand(i + 6) * .6, pal[Math.floor(rand(i + 8) * 8)]] }} geo={<sphereGeometry args={[.22, 8, 6]} />} mat={<meshStandardMaterial roughness={.6} />} />
    <Many n={1500} make={i => { const x = (rand(i) - .5) * 48, z = (rand(i + 9) - .5) * 48; if (inPath(x, z) || Math.hypot(x, z + 4) < 3) return null; return [x, .28, z, 0, 1] }} geo={<cylinderGeometry args={[.015, .02, .55, 4]} />} mat={<meshStandardMaterial color="#3f7a3d" />} />
    {Array.from({length: 24}, (_, i) => { const z = 20 - i * 1.8; return <B key={i} p={[Math.sin(z * .18) * 4, .02, z]} s={[3, .04, 1.9]} c="#d8cdb0" tex="cobble" rep={[1, 1]} r={[0, Math.cos(z * .18) * -.2, 0]} /> })}
    {[8, 0, -10].map((z, i) => <group key={i} position={[Math.sin(z * .18) * 4, 0, z]}>{[-1.4, 1.4].map(x => <Cy key={x} p={[x, 1.4, 0]} s={[.07, .07, 2.8, 6]} c="#f0f0ea" />)}<mesh position={[0, 2.8, 0]} rotation={[0, 0, 0]}><torusGeometry args={[1.4, .06, 6, 20, Math.PI]} /><meshStandardMaterial color="#f0f0ea" /></mesh>{Array.from({length: 16}, (_, k) => { const a = k / 15 * Math.PI; return <Sp key={k} p={[Math.cos(a) * 1.4, 2.8 + Math.sin(a) * 1.4, 0]} s={[.14]} c={['#e8456a', '#ff8aa8', '#f4a0b6'][k % 3]} /> })}</group>)}
    <group position={[0, 0, -4]}><Cy p={[0, .08, 0]} s={[3.2, 3.2, .16, 8]} c="#e8e0cc" tex="stone" /><B p={[0, .12, 0]} s={[5.5, .06, 5.5]} c="#e8e0cc" />{[0, 1, 2, 3, 4, 5].map(i => <Cy key={i} p={[Math.cos(i * 1.047) * 2.6, 1.7, Math.sin(i * 1.047) * 2.6]} s={[.1, .1, 3.2, 8]} c="#fff" />)}<Cone p={[0, 3.9, 0]} s={[3.4, 1.4, 6]} c="#c8e0d0" me={.4} /><B p={[0, .6, -1.9]} s={[2.4, .12, .6]} c="#f8f8f4" /></group>
    {[[-14, -10], [14, -8], [-16, 8], [16, 10], [0, -22]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} s={1.1} c={['#f8b8cc', '#7ab85a', '#f8d880'][i % 3]} />)}
    <Falling n={120} color="#ffd0e0" size={.2} speed={.5} drift={1.8} h={9} area={26} />
    <Interactables items={[sit(0, -5.9, .55, 0, 'Gazebo bench', 'Bees hum. The whole world smells like honey.', 1.6), act(-6, 4, 'Flower bed', 'Peonies, tulips and daisies.', 'Pick a flower', 'You tuck a flower behind Pudding\'s cherry. It looks very serious.', 3, 'star'), act(6, -2, 'Flower bed', 'So many colours.', 'Smell the flowers', 'Roses, then lilac, then something sweet you can\'t name.', 3, 'catch'), photo(Math.sin(8 * .18) * 4, 8, 3)]} />
    <Exit at={[Math.sin(21 * .18) * 4, 0, 21]} color="#ffa0d0" />
  </>
}

// ============ Rainy-day café (interior, real rain on the glass) ============
const rainTex = () => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d')!; for (let i = 0; i < 70; i++) { const x = rand(i) * 128, y = rand(i + 9) * 256, l = 20 + rand(i + 3) * 60, gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(220,235,255,.8)'); g.fillStyle = gr; g.fillRect(x, y, 2, l); g.beginPath(); g.arc(x + 1, y + l, 2.6, 0, 6.28); g.fillStyle = 'rgba(230,240,255,.85)'; g.fill() } const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; return t }
COLL.rainycafe = () => [[-6.8, -5.8, 6.8, -4.2], [-5.6, -.4, -3.4, 1.4], [3.4, -.4, 5.6, 1.4], [-5.6, 2.6, -3.4, 4.4]]
const DR = ['tea with honey', 'flat white', 'hot chocolate', 'chamomile', 'earl grey']
export function RainyCafe() {
  const rt = useMemo(rainTex, []), [i, setI] = useState(0)
  useFrame((_, dt) => { rt.offset.y -= dt * .6; WXS.rain = 1; WXS.wet = 1 })
  return <>
    <Stage top="#3a4658" hor="#6a7a90" sun={[.2, .5, .3]} sunCol="#a8b8d0" sunI={.5} cover={1} dark={.8} cloud="#707a88" fog={[10, 60]} env={.25} hemi={['#8a9ab0', '#3a2a20', .45]} shadow={14} />
    <Flat size={[16, 14]} c="#a07a52" tex="planks" rep={5} y={0} />
    <B p={[0, 2.2, -6.2]} s={[14.4, 4.4, .4]} c="#d8c4a0" tex="plaster" rep={[4, 1.5]} /><B p={[-7.2, 2.2, 0]} s={[.4, 4.4, 12.4]} c="#d8c4a0" tex="plaster" rep={[3, 1.5]} /><B p={[0, 2.2, 6.4]} s={[14.4, 4.4, .4]} c="#d8c4a0" tex="plaster" rep={[4, 1.5]} /><B p={[0, 4.5, 0]} s={[14.4, .2, 12.8]} c="#5a3a24" tex="planks" rep={[5, 5]} />
    <B p={[7.2, 1, 0]} s={[.4, 2, 12.4]} c="#d8c4a0" /><B p={[7.2, 4, 0]} s={[.4, 1, 12.4]} c="#d8c4a0" />{[-3.5, 3.5].map(z => <group key={z}><B p={[7.2, 2.6, z]} s={[.4, 1.2, 4]} c="#d8c4a0" /><mesh position={[7.15, 2.6, z]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[4, 1.2]} /><meshStandardMaterial color="#aac4e0" transparent opacity={.2} /></mesh></group>)}
    <mesh position={[7.0, 2.6, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[12, 1.2]} /><meshStandardMaterial map={rt} transparent opacity={.75} depthWrite={false} emissive="#9fb4d0" emissiveIntensity={.35} emissiveMap={rt} /></mesh>
    <B p={[0, .55, -4.9]} s={[12, 1.1, 1.2]} c="#5a3a24" tex="planks" rep={[5, 1]} /><B p={[-2, 1.4, -5]} s={[1.1, .6, .7]} c="#9a9aa4" me={.8} ro={.3} /><B p={[3, 3, -5.9]} s={[6, 1.8, .1]} c="#3a2a1e" /><Sign p={[3, 3, -5.8]} text="Rainy Day Café" w={5} bg="#2a1c14" fg="#f3d89a" />
    {[[-4.5, .5], [4.5, .5], [-4.5, 3.5]].map(([x, z], k) => <group key={k} position={[x, 0, z]}><Cy p={[0, .72, 0]} s={[.6, .6, .06, 18]} c="#6a4a30" tex="planks" /><Cy p={[0, .36, 0]} s={[.05, .08, .72, 8]} c="#222" /><Cy p={[.1, .78, 0]} s={[.08, .06, .1, 10]} c="#f4efe2" /><Sp p={[-.2, .82, .1]} s={[.05]} c="#fff0c0" e="#ffb050" ei={3} />
      {[-1, 1].map(s => <group key={s} position={[s * .9, 0, 0]}><Cy p={[0, .45, 0]} s={[.28, .28, .06, 12]} c="#8a4a2a" /><B p={[s * .1, .8, 0]} s={[.06, .6, .5]} c="#6a3a1e" /></group>)}</group>)}
    {Array.from({length: 7}, (_, k) => <B key={k} p={[-6.6 + k * .5, 1.5 + (k % 3) * .6, -5.9]} s={[.35, .5, .3]} c={['#8a3a3a', '#2f5a6a', '#c9a24a', '#5a3a6a'][k % 4]} />)}
    {[[-6, -2], [6, 3], [-6, 4]].map(([x, z], k) => <group key={k} position={[x, 0, z]}><Cy p={[0, .3, 0]} s={[.3, .22, .6, 10]} c="#9a5a3a" />{[0, 1, 2, 3].map(j => <Sp key={j} p={[Math.cos(j * 1.6) * .2, .85 + j * .08, Math.sin(j * 1.6) * .2]} s={[.3]} c="#3f7a45" scale={[.5, 1.4, .5]} />)}</group>)}
    <Lamp p={[-5.8, 0, -3]} h={2.4} i={4} /><Lamp p={[5.8, 0, -3]} h={2.4} i={4} /><pointLight position={[0, 3.6, 0]} intensity={12} color="#ffcf90" distance={14} /><pointLight position={[-4, 2, 1]} intensity={6} color="#ffb060" distance={9} />
    <Glows pts={[[-5.8, 2.6, -3], [5.8, 2.6, -3]]} size={6} max={1} />
    <Interactables items={[sit(-4.5 + .9, .5, .5, -Math.PI / 2, 'Window table', 'The window is a river of rain. You are dry and warm.', 1.7), sit(-4.5 - .9, 3.5, .5, Math.PI / 2, 'Corner table', 'The cups are warm. The rain is soft.', 1.7), act(0, -3.2, 'Counter', 'The espresso machine hisses.', 'Order a drink', DR[i] + ' arrives with a tiny biscuit. Pudding stares at the biscuit.', 2.6), act(5, -3.5, 'Bookshelf', 'Mostly poems and recipe books.', 'Pick a book', 'You read one page. It was exactly the page you needed.', 2, 'star')].map(x => x.info.label === 'Order a drink' ? {...x, info: {...x.info, act: () => { sfx('open'); pud.hop = .4; say(DR[i] + ' arrives with a tiny biscuit. Pudding stares at the biscuit.', 'Caf\u00e9'); setI(n => (n + 1) % DR.length) }}} : x)} />
    <Exit at={[0, 0, 6.1]} color="#8aa0c0" />
  </>
}

// ============ Lakeside picnic ============
GROUND.lakeside = (x, z) => (Math.abs(x) < 1.3 && z < -6 && z > -17) ? .45 : 0
COLL.lakeside = () => [[-28, -24, -1.4, -6], [1.4, -24, 28, -6]]
export function Lakeside() {
  const boat = useRef<any>(null!)
  useFrame(({clock}) => { const t = clock.elapsedTime; boat.current.position.y = -.12 + Math.sin(t * 1.1) * .05; boat.current.rotation.z = Math.sin(t * .9) * .04 })
  return <>
    <Stage top="#4a8ad8" hor="#ffd8a8" sun={[.35, .3, -.7]} sunCol="#ffd9a0" sunI={2} cover={.35} cloud="#fff0e0" fog={[50, 280]} env={.6} />
    <Flat size={[100, 60]} c="#5a9a4c" rep={28} p={[0, 14]} /><Sea y={.02} size={[100, 30]} p={[0, -22]} deep="#0f4a6a" alpha={.85} /><B p={[0, -.1, -6.2]} s={[100, .3, 1]} c="#8a7a60" tex="stone" rep={[20, 1]} />
    <B p={[0, .3, -11]} s={[2.4, .18, 11]} c="#8a6a48" tex="planks" rep={[1, 4]} />{[-1, 1].flatMap(s => [0, 1, 2, 3, 4].map(i => <Cy key={s + '_' + i} p={[s * 1.1, -.2, -6.8 - i * 2.4]} s={[.07, .07, 1, 6]} c="#5a4430" />))}
    <group ref={boat} position={[3.5, 0, -12]}><Sp p={[0, .2, 0]} s={[1]} c="#a85a3a" scale={[.55, .3, 1.5]} /><B p={[0, .25, 0]} s={[.8, .06, 1.8]} c="#e8d0a0" /><Cy p={[.9, .3, .2]} r={[0, 0, 1.3]} s={[.03, .03, 1.5, 5]} c="#5a4430" /></group>
    <group position={[-3, 0, 8]}><B p={[0, .04, 0]} s={[4.4, .06, 3.4]} c="#d6455d" tex="weave" rep={[3, 2]} /><Cy p={[1, .3, -.3]} s={[.5, .45, .35, 12]} c="#c8a070" /><Cy p={[-.9, .15, .4]} s={[.4, .4, .2, 16]} c="#f4efe2" /><Sp p={[-.9, .3, .4]} s={[.14]} c="#d84a3a" /><Sp p={[-.7, .3, .55]} s={[.12]} c="#8a2a2a" /><Cy p={[.3, .2, .8]} s={[.1, .1, .3, 8]} c="#7aa8d8" me={.2} ro={.2} /></group>
    {[[-14, 2], [-20, 10], [14, 4], [20, 14], [-8, 22], [8, 24], [-24, -2], [24, -2]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} s={1.3} c="#4f8a45" />)}
    <Many n={90} make={i => { const x = (rand(i) - .5) * 70, z = 6 + rand(i + 5) * 22; return [x, .1, z, 0, .25 + rand(i + 2) * .15, ['#f4efe2', '#ffd36b', '#ffb3c8'][i % 3]] }} geo={<sphereGeometry args={[1, 6, 5]} />} mat={<meshStandardMaterial roughness={.7} />} />
    <Interactables items={[sit(-3, 8, .2, Math.PI, 'Picnic blanket', 'Sandwiches, strawberries and nowhere to be.', 2.2), sit(0, -16, .7, Math.PI, 'End of the dock', 'Feet dangling over still water.', 1.6), act(3.5, -11, 'Rowing boat', 'It rocks gently.', 'Pat the boat', 'The boat bobs as if to say: maybe later.', 4), act(-6, -5, 'Ducks', 'A family of ducks glides by.', 'Feed the ducks', 'Quack quack. They are very polite about the crumbs.', 3, 'catch'), photo(0, -14, 3)]} />
    <Exit at={[0, 0, 26]} color="#8fd8a0" />
  </>
}

// ============ Movie night ============
const SCR = new ShaderMaterial({uniforms: {uTime: U.time, uOn: {value: 0}}, side: DoubleSide, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 vUv;uniform float uTime;uniform float uOn;
  void main(){vec2 p=vUv-.5;float t=uTime*.4;vec3 c=.5+.5*cos(6.28*(vec3(0.,.33,.67)+t+length(p)*1.5+sin(p.x*6.+t*3.)*.2));
  float bars=smoothstep(.0,.04,vUv.y)*smoothstep(.0,.04,1.-vUv.y);c*=mix(.05,1.,uOn)*bars;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`})
export function MovieNight() {
  const [on, setOn] = useState(false)
  useFrame(() => { SCR.uniforms.uOn.value += ((on ? 1 : 0) - SCR.uniforms.uOn.value) * .06 })
  const bags = [[-5, 4, '#d9645a'], [-1.6, 6, '#4a8ad8'], [2, 4.6, '#f3c56b'], [5.4, 6.2, '#7ab87a'], [0, 9, '#b98aee'], [-4, 9.5, '#ff9a8a']] as const
  return <>
    <Stage top="#04061a" hor="#161c42" sun={[.2, -.5, .3]} sunCol="#8fa4ff" sunI={.35} night={1} cover={.1} dark={.3} fog={[30, 200]} fogC="#0a0e26" stars env={.2} hemi={['#4a5aa0', '#10201a', .4]} />
    <Flat size={[100, 100]} c="#1e3a2a" rep={26} />
    <group position={[0, 0, -10]}><B p={[0, 4, -.3]} s={[13.6, 7.6, .3]} c="#222" /><mesh position={[0, 4, -.1]} material={SCR}><planeGeometry args={[12.8, 6.8]} /></mesh>{[-6.4, 6.4].map(x => <Cy key={x} p={[x, 2, -.3]} s={[.1, .1, 4, 6]} c="#444" />)}</group>
    <group position={[0, 0, 12]}><B p={[0, .5, 0]} s={[1.4, 1, 1]} c="#2a2a30" me={.5} /><Cy p={[0, 1.2, .45]} r={[Math.PI / 2, 0, 0]} s={[.25, .3, .6, 12]} c="#111" /><Sp p={[0, 1.2, .8]} s={[.12]} c="#fff" e="#fff" ei={on ? 4 : .2} /></group>
    {on && <mesh position={[0, 4.6, 1]} rotation={[-.12, 0, 0]}><coneGeometry args={[7.6, 22, 4, 1, true]} /><meshBasicMaterial color="#cfd8ff" transparent opacity={.04} depthWrite={false} side={DoubleSide} /></mesh>}
    {bags.map(([x, z, c], i) => <group key={i} position={[x, 0, z]}><Sp p={[0, .45, 0]} s={[.8]} c={c} scale={[1, .6, 1]} ro={.95} /></group>)}
    <B p={[8, .35, 4]} s={[1, .7, 1]} c="#b8332e" /><Cy p={[8, .85, 4]} s={[.3, .24, .35, 12]} c="#fff" /><Sp p={[8, 1.1, 4]} s={[.28]} c="#fff6c8" scale={[1, .6, 1]} />
    <Twinkle pts={Array.from({length: 70}, (_, i) => { const a = i / 70 * Math.PI * 2; return [Math.cos(a) * 12, 3.4 + Math.sin(i * 1.3) * .3, Math.sin(a) * 12 + 4] })} size={3.2} color="#ffd9a0" />
    {Array.from({length: 8}, (_, i) => <Pine key={i} p={[Math.cos(i * .8) * 22, 0, Math.sin(i * .8) * 22 + 4]} s={1.5} c="#0f2f2a" />)}
    <Interactables items={[...bags.map(([x, z], i) => sit(x, z, .55, Math.PI, 'Bean bag', on ? 'The colours dance across your face.' : 'Cosy. Now, about that film...', 1.4)), {x: 0, z: 10.6, range: 2, info: {name: 'Projector', desc: on ? 'Now showing: a very pretty film.' : 'Ready when you are.', label: on ? 'Pause the movie' : 'Start the movie', act: () => { sfx('open'); setOn(o => !o); say(on ? 'Paused. Pudding groans softly.' : 'Lights down. The screen glows to life.', 'Movie Night') }}}, act(8, 4, 'Popcorn', 'Warm, buttery, dangerous.', 'Grab popcorn', 'Pudding catches one in mid-air. Legend.', 2, 'catch')]} />
    <Exit at={[0, 0, 17.5]} color="#c0a0ff" />
  </>
}

// ============ Rooftop dinner ============
export function Rooftop() {
  const city = useMemo(() => Array.from({length: 46}, (_, i) => { const a = i / 46 * 6.283, r = 26 + rand(i) * 18; return {x: Math.cos(a) * r, z: Math.sin(a) * r, w: 5 + rand(i + 3) * 8, h: 8 + rand(i + 5) * 34, d: 5 + rand(i + 7) * 8} }), [])
  const win = useMemo(() => city.flatMap((b, i) => Array.from({length: 18}, (_, k) => { const f = rand(i * 50 + k) > .5 ? 1 : -1; return [b.x + (rand(i * 7 + k) - .5) * b.w, 2 + rand(i * 9 + k) * (b.h - 2), b.z + f * b.d / 2 * .98 + (rand(k) - .5) * 0] })), [city])
  return <>
    <Stage top="#05081f" hor="#3a2a60" sun={[.2, -.4, .3]} sunCol="#9fb4ff" sunI={.4} night={.95} cover={.2} dark={.2} fog={[30, 220]} fogC="#1a1536" stars env={.25} hemi={['#6a5aa0', '#201820', .45]} />
    <B p={[0, -.2, 0]} s={[18, .4, 18]} c="#5a5458" tex="stone" rep={[4, 4]} /><B p={[0, .08, 0]} s={[8, .06, 8]} c="#8a5a3a" tex="planks" rep={[3, 3]} />
    {[[-9, 0, .25, 18], [9, 0, .25, 18], [0, -9, 18, .25], [0, 9, 18, .25]].map(([x, z, w, d], i) => <B key={i} p={[x, .7, z]} s={[w as number, 1.4, d as number]} c="#3a3a42" me={.4} />)}
    {city.map((b, i) => <B key={i} p={[b.x, b.h / 2 - 9, b.z]} s={[b.w, b.h + 18, b.d]} c="#141626" ro={.9} />)}<Twinkle pts={win} color="#ffcf80" size={1.6} op={.85} />
    <group position={[0, 0, 0]}><Cy p={[0, .75, 0]} s={[1.4, 1.4, .08, 24]} c="#f4efe2" /><Cy p={[0, .38, 0]} s={[.08, .12, .75, 8]} c="#222" />
      {[-.3, .3].map(x => <group key={x}><Cy p={[x, .88, 0]} s={[.04, .04, .22, 8]} c="#f4efe2" /><Sp p={[x, 1.05, 0]} s={[.05]} c="#fff0c0" e="#ffb050" ei={4} /></group>)}
      {[-1, 1].map(s => <group key={s}><Cy p={[0, .46, s * 1.35]} s={[.28, .28, .06, 12]} c="#6a4a30" /><Cy p={[.3, .22, s * 1.35]} s={[.03, .03, .44, 5]} c="#222" /></group>)}<Cy p={[.5, .9, .4]} s={[.1, .05, .16, 8]} c="#e8e8f0" me={.1} ro={.1} /><Cy p={[-.5, .9, -.4]} s={[.1, .05, .16, 8]} c="#e8e8f0" me={.1} ro={.1} /></group>
    <Twinkle pts={[...Array.from({length: 40}, (_, i) => [-8.5 + i * .43, 3.2 + Math.sin(i * .6) * .25, -8.5]), ...Array.from({length: 40}, (_, i) => [-8.5 + i * .43, 3.2 + Math.sin(i * .6) * .25, 8.5])]} size={3} color="#ffe0b0" />
    {[[-7, -7], [7, -7], [-7, 7]].map(([x, z], k) => <group key={k} position={[x, 0, z]}><Cy p={[0, .35, 0]} s={[.4, .3, .7, 10]} c="#9a5a3a" />{[0, 1, 2].map(j => <Sp key={j} p={[Math.cos(j * 2.1) * .2, 1 + j * .1, Math.sin(j * 2.1) * .2]} s={[.3]} c="#3f7a45" scale={[.6, 1.3, .6]} />)}</group>)}
    <Interactables items={[sit(0, -1.35, .5, 0, 'Dinner table', 'Candlelight on your hands, a million lights below.', 1.7), sit(0, 1.35, .5, Math.PI, 'Dinner table', 'The city hums. Pudding eyes the dessert.', 1.7), act(0, 0, 'Table', 'Two glasses. Two candles.', 'Make a toast', 'To quiet evenings, and to us.', 1.8, 'star'), photo(6, 0, 2.6)]} />
    <Exit at={[0, 0, 8.4]} color="#ffd070" />
  </>
}

// ============ Forest cabin ============
export function ForestCabin() {
  const trees = useMemo(() => Array.from({length: 48}, (_, i) => { const a = rand(i) * 6.283, r = 9 + rand(i + 3) * 24; return [Math.cos(a) * r, Math.sin(a) * r, 1 + rand(i + 9) * 1.1] as const }).filter(t => Math.hypot(t[0] - 0, t[1] + 8) > 7 && Math.hypot(t[0] - 7, t[1] - 6) > 3.5), [])
  return <>
    <Stage top="#7ab0d0" hor="#e8e0b8" sun={[.5, .6, .2]} sunCol="#ffe8b8" sunI={1.8} cover={.4} fog={[20, 120]} fogC="#b8d0b0" env={.55} />
    <Flat size={[120, 120]} c="#3a6a3a" rep={32} />
    {trees.map(([x, z, s], i) => <Pine key={i} p={[x, 0, z]} s={s} c={['#1f4d38', '#2a5a3a', '#183f30'][i % 3]} />)}
    <group position={[0, 0, -8]}><B p={[0, 1.7, 0]} s={[7, 3.4, 5.4]} c="#7a4e2c" tex="planks" rep={[4, 2]} /><Cone p={[0, 4.6, 0]} s={[5.4, 2.6, 4]} c="#5a3a24" r={[0, Math.PI / 4, 0]} scale={[1.15, 1, .85]} tex="roof" rep={[2, 2]} /><B p={[2.3, 5, -1]} s={[.9, 2.4, .9]} c="#8a8478" tex="stone" />
      {[-1.9, 1.9].map(x => <B key={x} p={[x, 1.9, 2.72]} s={[1.3, 1.2, .08]} c="#2a1a10" e="#ffb454" ei={1.2} />)}<B p={[0, 1.1, 2.74]} s={[1.2, 2.2, .1]} c="#4a2a16" /><B p={[0, .12, 3.8]} s={[7.6, .24, 2]} c="#6a4a30" tex="planks" rep={[3, 1]} />{[-3.4, 3.4].map(x => <Cy key={x} p={[x, 1.4, 4.6]} s={[.1, .12, 2.8, 8]} c="#5a3a24" />)}</group>
    <Fire p={[7, 0, 6]} /><Cy p={[7, .08, 6]} s={[1.1, 1.2, .2, 12]} c="#7a7a7a" tex="stone" />{[0, 1, 2, 3].map(i => <Cy key={i} p={[7 + Math.cos(i * 1.57) * 1.9, .25, 6 + Math.sin(i * 1.57) * 1.9]} r={[Math.PI / 2, 0, i * 1.57]} s={[.28, .28, 1.2, 8]} c="#7a5a3a" tex="planks" />)}
    <group position={[-9, 0, 4]}><Cy p={[-1.6, 1.4, 0]} s={[.15, .2, 2.8, 8]} c="#5a4030" /><Cy p={[1.6, 1.4, 0]} s={[.15, .2, 2.8, 8]} c="#5a4030" /><Sp p={[0, .8, 0]} s={[1]} c="#d9645a" scale={[1.5, .18, .55]} ro={.95} /></group>
    {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[-14 + i * 6.5, 9, -2 + (i % 2) * 6]} rotation={[0, 0, .18]}><coneGeometry args={[1.6, 18, 8, 1, true]} /><meshBasicMaterial color="#fff2c0" transparent opacity={.05} depthWrite={false} side={DoubleSide} /></mesh>)}
    <Twinkle pts={Array.from({length: 40}, (_, i) => [(rand(i) - .5) * 40, .6 + rand(i + 3) * 3, (rand(i + 5) - .5) * 40])} size={.8} color="#e8ff90" op={.5} />
    <Interactables items={[sit(7 + 1.9, 6, .5, -Math.PI / 2, 'Fire-pit log', 'Wood smoke and a sky full of pine tops.', 1.7), sit(7, 6 + 1.9, .5, Math.PI, 'Fire-pit log', 'Sparks drift up like tiny stars.', 1.7), sit(-9, 4, .55, 0, 'Hammock', 'It sways just enough. You may never leave.', 1.6), act(0, -3.5, 'Cabin porch', 'A kettle sits on the stove inside.', 'Make tea', 'The kettle sings. Pine tea tastes like the forest.', 2.4, 'star'), photo(0, 2, 3)]} />
    <Exit at={[0, 0, 23]} color="#7fc080" />
  </>
}
