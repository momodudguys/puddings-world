import {useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {BackSide, Group} from 'three'
import {sky} from '../fx'
import {me} from '../Player'

const VS = 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const FS = `varying vec3 vP;uniform vec3 top;uniform vec3 hor;uniform vec3 sunDir;uniform vec3 sunCol;uniform vec3 cloudCol;uniform float uTime;uniform float cover;uniform float night;uniform float dark;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}
void main(){
  vec3 d=normalize(vP);float h=clamp(d.y,0.,1.);
  vec3 c=mix(hor,top,pow(h,.55));
  float s=max(dot(d,sunDir),0.);
  c+=sunCol*(pow(s,900.)*3.5+pow(s,18.)*.35+pow(s,4.)*.12);
  float m=max(dot(d,-sunDir),0.);
  c+=vec3(.78,.84,1.)*smoothstep(.9991,.9995,m)*night*1.6+vec3(.18,.24,.45)*pow(m,70.)*night*.35;
  if(d.y>0.005){
    vec2 uv=d.xz/(d.y+.14)*.6+vec2(uTime*.006,uTime*.0025);
    float n=fbm(uv*1.3)*.8+fbm(uv*3.4+4.)*.2;
    float th=1.-cover*.78;
    float cl=smoothstep(th-.1,th+.22,n);
    float fade=smoothstep(.0,.2,d.y);
    vec3 cc=cloudCol*(1.-dark*.7);
    cc+=sunCol*pow(s,3.)*.4*(1.-dark)*(1.-cl*.4);
    c=mix(c,cc,cl*fade*.94);
  }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
export function SkyDome() {
  const g = useRef<Group>(null!)
  useFrame(() => g.current.position.copy(me.pos))
  return <group ref={g}><mesh renderOrder={-1}><sphereGeometry args={[300, 48, 24]} /><shaderMaterial vertexShader={VS} fragmentShader={FS} uniforms={sky as any} side={BackSide} depthWrite={false} fog={false} /></mesh></group>
}
