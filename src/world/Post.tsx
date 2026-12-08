import {EffectComposer, Bloom, Vignette, ToneMapping} from '@react-three/postprocessing'
import {ToneMappingMode} from 'postprocessing'
import {Q, useStore} from '../store'
// Cinematic grade: soft bloom on lanterns/sun/portals, gentle vignette, filmic tone mapping. Off on Low quality.
export default function Post() {
  const q = Q[useStore(s => s.quality)]
  if (!q.post) return null
  return <EffectComposer multisampling={q.aa ? 4 : 0}>
    <Bloom intensity={.6} luminanceThreshold={.9} luminanceSmoothing={.2} mipmapBlur />
    <Vignette offset={.32} darkness={.5} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
  </EffectComposer>
}
