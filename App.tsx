import {useEffect} from 'react'
import {Canvas} from '@react-three/fiber'
import {ACESFilmicToneMapping, NoToneMapping} from 'three'
import {useStore, Q} from './store'
import {startAudio} from './audio'
import {SCENES} from './scenes'
import Player from './Player'
import Pudding from './Pudding'
import Post from './world/Post'
import HUD from './ui/HUD'

export default function App() {
  const scene = useStore(s => s.scene), q = useStore(s => s.quality), c = Q[q], Scene = SCENES[scene] || SCENES.world
  useEffect(() => {
    const b = document.getElementById('boot'); if (b) { b.style.opacity = '0'; setTimeout(() => b.remove(), 600) }
    const go = () => startAudio(); addEventListener('pointerdown', go); addEventListener('keydown', go)
    return () => { removeEventListener('pointerdown', go); removeEventListener('keydown', go) }
  }, [])
  return <>
    <Canvas key={q} shadows={c.shadow} camera={{fov: 55, near: .1, far: 600}} dpr={[1, c.dpr]} gl={{antialias: c.aa && !c.post, powerPreference: 'high-performance', toneMapping: c.post ? NoToneMapping : ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
      <Scene />
      <Player /><Pudding /><Post />
    </Canvas>
    <HUD />
  </>
}
