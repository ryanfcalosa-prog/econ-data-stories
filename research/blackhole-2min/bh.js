// Reusable black hole renderer: Schwarzschild null geodesics in a fragment shader (units: r_s = 1).
import * as THREE from 'three';
export function makeBlackHole(){
 const mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,
  uniforms:{camPos:{value:new THREE.Vector3()},camR:{value:new THREE.Vector3()},camU:{value:new THREE.Vector3()},camF:{value:new THREE.Vector3()},
   tanH:{value:Math.tan(25*Math.PI/180)},aspect:{value:16/9},time:{value:0},diskIn:{value:3.0},diskOut:{value:15.0},diskGain:{value:1.0},exposure:{value:1.0},starGain:{value:1.0},tint:{value:new THREE.Vector3(1,1,1)}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`precision highp float;varying vec2 vUv;
uniform vec3 camPos,camR,camU,camF;uniform float tanH,aspect,time,diskIn,diskOut,diskGain,exposure,starGain;uniform vec3 tint;
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p*=2.03;a*=.5;}return s;}
vec3 stars(vec3 d){vec3 c=vec3(0.);
 for(int k=0;k<2;k++){float sc=k==0?180.:420.;vec3 q=d*sc;vec3 id=floor(q);vec3 f=fract(q)-.5;float h=hash(id);
  if(h>0.985){float r=length(f);float b=smoothstep(.22,0.,r)*(h-.985)*66.;vec3 tint=mix(vec3(.75,.82,1.),vec3(1.,.85,.65),hash(id+3.1));c+=tint*b*(k==0?1.4:.7);}}
 float n=fbm(vec2(atan(d.z,d.x)*3.,d.y*6.)+2.);c+=vec3(.08,.06,.14)*pow(n,3.)*1.6;   // faint dust band
 return c*starGain;}
vec3 blackbody(float t){ // t ~ temperature in units of 6500 K
 t=clamp(t,0.,4.);vec3 c;c.r=clamp(1.6-.35*(t-1.),0.,1.6);c.g=clamp(t<1.?pow(t,.9)*1.0:1.05-.12*(t-1.),0.,1.2);c.b=clamp(t<1.?pow(max(t-.25,0.),1.6)*1.1:.95+.05*(t-1.),0.,1.3);return c*min(t*t,1.)*mix(.6,1.,clamp(t,0.,1.));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 sp=(vUv*2.-1.)*vec2(aspect,1.)*tanH;
 vec3 d=normalize(camF+sp.x*camR+sp.y*camU);
 vec3 p=camPos,v=d;float h2=dot(cross(p,v),cross(p,v));
 vec3 col=vec3(0.);float trans=1.;bool done=false;
 for(int i=0;i<520;i++){
  float r=length(p);
  if(r<1.0){done=true;break;}
  float dt=clamp(.06*r*r/(r+3.),.015,1.2);
  vec3 a=-1.5*h2*p/pow(r,5.);
  vec3 vn=v+a*dt;vec3 pn=p+vn*dt;
  if(p.y*pn.y<0.){float t=p.y/(p.y-pn.y);vec3 q=mix(p,pn,t);float rq=length(q.xz);
   if(rq>diskIn&&rq<diskOut){
    float beta=sqrt(.5/(rq-1.));float gam=1./sqrt(1.-beta*beta);
    vec3 vel=beta*normalize(vec3(-q.z,0.,q.x));
    vec3 toCam=-normalize(vn);
    float D=1./(gam*(1.-dot(vel,toCam)));float g=D*sqrt(1.-1./rq);
    float T=pow(diskIn/rq,.75)*pow(max(1.-sqrt(diskIn/rq),0.),.25)*3.2;
    float ang=atan(q.z,q.x);float om=beta/rq;
    float tex=fbm(vec2(rq*1.6,(ang-om*time*1.6)*5.))*.75+.45*fbm(vec2(rq*5.,(ang-om*time*1.6)*14.));
    float edge=smoothstep(diskIn,diskIn+.6,rq)*smoothstep(diskOut,diskOut-5.,rq);
    float dens=clamp(edge*(.6+.9*tex),0.,1.);
    vec3 e=blackbody(T*g)*pow(g,4.)*1.3*diskGain*(.45+tex)*tint;
    col+=trans*e*dens;trans*=1.-dens*.97;
    if(trans<.03){done=true;break;}
   }}
  p=pn;v=vn;
  if(r>80.&&dot(v,p)>0.){break;}
 }
 if(!done) col+=trans*stars(normalize(v));
 gl_FragColor=vec4(aces(col*exposure),1.);
}`});
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);quad.frustumCulled=false;quad.renderOrder=-1;
 function update(cam,t){const m=cam.matrixWorld.elements;mat.uniforms.camPos.value.setFromMatrixPosition(cam.matrixWorld);
  mat.uniforms.camR.value.set(m[0],m[1],m[2]).normalize();mat.uniforms.camU.value.set(m[4],m[5],m[6]).normalize();mat.uniforms.camF.value.set(-m[8],-m[9],-m[10]).normalize();
  mat.uniforms.tanH.value=Math.tan(cam.fov*Math.PI/360);mat.uniforms.aspect.value=cam.aspect;mat.uniforms.time.value=t;}
 return {quad,mat,update};
}
