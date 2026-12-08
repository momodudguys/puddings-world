import {Color, Material, ShaderMaterial, UniformsLib, UniformsUtils, Vector3, DoubleSide} from 'three'
export const U = {time: {value: 0}}
export const AMP = {value: .03}
// Live weather state, smoothed every frame by DayNight so every system fades in/out instead of snapping.
export const WXS = {wd: 1, cover: .25, dark: 0, fogFar: 260, rain: 0, snow: 0, wet: 0, snowCover: 0, flash: 0}
export const WX = {snow: {value: 0}, wet: {value: 0}}
export const sky = {
  top: {value: new Color('#3f78c8')}, hor: {value: new Color('#9fd0ee')}, sunDir: {value: new Vector3(0, 1, 0)}, sunCol: {value: new Color('#fff1d6')},
  cloudCol: {value: new Color('#ffffff')}, cover: {value: .25}, night: {value: 0}, dark: {value: 0}, uTime: U.time,
}
type PatchOpts = {wind?: number; tip?: boolean; snow?: boolean; wet?: boolean}
// One onBeforeCompile for wind sway + snow accumulation + rain wetness (a Material can only have one).
export const patch = (m: Material, o: PatchOpts) => {
  m.onBeforeCompile = s => {
    s.uniforms.uTime = U.time; s.uniforms.uSnow = WX.snow; s.uniforms.uWet = WX.wet
    let v = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
    if (o.wind) v = v.replace('#include <begin_vertex>', `#include <begin_vertex>
vec4 wp=vec4(transformed,1.0);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
float wh=${o.tip ? 'max(transformed.y,0.0)' : '1.0'};
transformed.x+=sin(uTime*1.6+wp.x*.35+wp.z*.2)*${o.wind.toFixed(3)}*wh;
transformed.z+=cos(uTime*1.3+wp.z*.3+wp.x*.1)*${(o.wind * .6).toFixed(3)}*wh;`)
    s.vertexShader = v
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSnow;\nuniform float uWet;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float sn=0.;
${o.snow ? 'sn=smoothstep(.55,.88,dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)))*uSnow;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.95,1.),sn);roughnessFactor=mix(roughnessFactor,.75,sn);' : ''}
${o.wet ? 'diffuseColor.rgb*=1.-.38*uWet*(1.-sn);roughnessFactor=mix(roughnessFactor,.22,uWet*(1.-sn));' : ''}`)
  }
  m.customProgramCacheKey = () => 'px' + JSON.stringify(o)
}
export const windify = (m: Material, amp: number, tip = false) => patch(m, {wind: amp, tip, snow: true, wet: true})
export const surface = (m: Material) => patch(m, {snow: true, wet: true})

// Physically-motivated stylised water: fresnel reflection of the live sky, sun glints, ripples, rain rings, flow + foam.
export const RIP = {value: .35}
export const RAIN = {value: 0}
const WVS = `varying vec3 vW;varying vec2 vUv;
#include <fog_pars_vertex>
void main(){vUv=uv;vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`
const WFS = `varying vec3 vW;varying vec2 vUv;
uniform float uTime;uniform float uRip;uniform float uRain;uniform float uFlow;uniform float uFoam;uniform float uRibbon;uniform float uAlpha;
uniform vec3 uDeep;uniform vec3 top;uniform vec3 hor;uniform vec3 sunDir;uniform vec3 sunCol;
#include <fog_pars_fragment>
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=uRibbon>.5?vec2(vUv.x*3.,vUv.y*.55-uTime*uFlow):vW.xz*.5;
  float t=uTime;
  vec2 g=vec2(cos(p.x*3.+t*1.3)+cos(p.x*5.7-p.y*4.1+t*1.9)*.5+cos(p.y*8.+t*2.3)*.25,cos(p.y*3.2+t*1.1)+cos(p.y*5.1+p.x*3.7-t*1.7)*.5+cos(p.x*7.+t*2.1)*.25);
  vec2 cell=floor(vW.xz*1.6);vec2 f=fract(vW.xz*1.6)-.5;float ph=fract(t*.8+h21(cell));
  vec2 c=(vec2(h21(cell+3.),h21(cell+7.))-.5)*.5;float rr=ph*.55;
  float ring=(1.-smoothstep(0.,.05,abs(length(f-c)-rr)))*(1.-ph)*uRain;
  vec3 n=normalize(vec3(g.x*uRip+ring*.6,1.,g.y*uRip+ring*.6));
  vec3 V=normalize(cameraPosition-vW);
  float fr=mix(.04,1.,pow(1.-max(dot(n,V),0.),3.));
  vec3 R=reflect(-V,n);
  vec3 sk=mix(hor,top,pow(clamp(R.y,0.,1.),.5));
  vec3 col=mix(uDeep,sk,fr);
  col+=sunCol*pow(max(dot(R,normalize(sunDir)),0.),180.)*3.5;
  col+=vec3(ring*.18);
  float foam=0.;
  if(uFoam>0.){float fn=n2(p*vec2(4.,3.)+vec2(0.,-t*uFlow*3.))*.65+n2(p*9.+t)*.35;foam=smoothstep(.5,.8,fn)*uFoam;col=mix(col,vec3(.95,.98,1.),foam);}
  gl_FragColor=vec4(col,clamp(mix(uAlpha,.98,fr)+foam,0.,1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`
export const makeWater = (o: {deep?: string; flow?: number; foam?: number; ribbon?: boolean; alpha?: number} = {}) => new ShaderMaterial({
  vertexShader: WVS, fragmentShader: WFS, transparent: true, side: DoubleSide, depthWrite: false, fog: true,
  uniforms: {
    ...UniformsUtils.clone(UniformsLib.fog),
    uTime: U.time, uRip: RIP, uRain: RAIN, uFlow: {value: o.flow ?? 0}, uFoam: {value: o.foam ?? 0}, uRibbon: {value: o.ribbon ? 1 : 0}, uAlpha: {value: o.alpha ?? .86},
    uDeep: {value: new Color(o.deep ?? '#143f55')}, top: sky.top, hor: sky.hor, sunDir: sky.sunDir, sunCol: sky.sunCol,
  },
})
