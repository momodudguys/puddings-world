import {Color,Material,Vector3} from 'three'
export const U={time:{value:0}},AMP={value:.03}
export const sky={top:{value:new Color('#3f78c8')},hor:{value:new Color('#9fd0ee')},sunDir:{value:new Vector3(0,1,0)},sunCol:{value:new Color('#fff1d6')}}
// Wind sway for grass/leaves (tip=true keeps the base still)
export const windify=(m:Material,amp:number,tip=false)=>{m.onBeforeCompile=s=>{s.uniforms.uTime=U.time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;').replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 wp=vec4(transformed,1.0);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
float wh=${tip?'max(transformed.y,0.0)':'1.0'};
transformed.x+=sin(uTime*1.6+wp.x*.35+wp.z*.2)*${amp.toFixed(3)}*wh;
transformed.z+=cos(uTime*1.3+wp.z*.3)*${(amp*.6).toFixed(3)}*wh;`)};m.customProgramCacheKey=()=>'wind'+amp+tip}
// Water ripples (stronger in rain)
export const ripple=(m:Material)=>{m.onBeforeCompile=s=>{s.uniforms.uTime=U.time;s.uniforms.uAmp=AMP;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;\nuniform float uAmp;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z+=(sin(transformed.x*1.3+uTime*1.5)+cos(transformed.y*1.1+uTime*1.2))*uAmp+sin(length(transformed.xy)*3.-uTime*3.)*uAmp*.7;')};m.customProgramCacheKey=()=>'ripple'}
