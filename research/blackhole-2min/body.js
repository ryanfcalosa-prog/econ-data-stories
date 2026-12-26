// Black hole long video, first ~2 minutes. One timeline, shots keyed to the narration (timeline.js, written by audio.py).
// LOOK CHANGES: edit LOOK below, or pass them in the URL, e.g. scene.html?exposure=1.1&diskGain=1.2&tint=1,0.9,0.8
import * as THREE from 'three';
import {makeBlackHole} from './bh.js';
import {TL} from './timeline.js';

const Q=new URLSearchParams(location.search);const num=(k,d)=>Q.has(k)?+Q.get(k):d;
const LOOK={
 exposure:num('exposure',0.8),     // overall brightness of the black hole image
 diskGain:num('diskGain',1.0),     // brightness of the glowing disk only
 tint:(Q.get('tint')||'1,0.86,0.72').split(',').map(Number), // disk colour multiplier r,g,b (warmer = lower b)
 starGain:num('starGain',2.6),     // background stars + dust
 shipScale:num('shipScale',1.0),
 accent:Q.get('accent')||'#ffd27a',// headline bar colour
 you:'#ffffff', friend:'#7fb6ff',  // clock colours (yours white, friend's blue)
};
const W=1280,H=720,DPR=window.devicePixelRatio||1;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));const lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const S=TL.shots;S.cross=0;const ORDER=['cross','mother','scope','question','rewind','docked','undock','flight','galaxy','ring','hole','edge','drift'];
const shotAt=t=>{let k='cross';for(const s of ORDER)if(t>=S[s])k=s;return k;};
const shotEnd=s=>{const i=ORDER.indexOf(s);return i<ORDER.length-1?S[ORDER[i+1]]:TL.T;};
const cue=prefix=>TL.cues.find(c=>c.text.startsWith(prefix));

const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(DPR);renderer.setSize(W,H,false);renderer.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(42,W/H,.01,2000);scene.add(cam);
const BH=makeBlackHole();scene.add(BH.quad);
BH.mat.uniforms.tint.value.set(...LOOK.tint);
const diskLight=new THREE.PointLight(0xffc890,60,0,1.2);scene.add(diskLight);
scene.add(new THREE.HemisphereLight(0x8090b0,0x201812,.45));
const camFill=new THREE.DirectionalLight(0xc0cce8,1.1);cam.add(camFill);camFill.position.set(.4,.5,1);

const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(160,200,255,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();

// ---- your ship: small white capsule, one lit window, nose = +z
const ship=new THREE.Group();scene.add(ship);
const white=new THREE.MeshStandardMaterial({color:0xe8ebef,roughness:.35,metalness:.25});
const dark=new THREE.MeshStandardMaterial({color:0x30343a,roughness:.6,metalness:.5});
{const body=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.26,8,24),white);body.rotation.x=Math.PI/2;ship.add(body);
 const win=new THREE.Mesh(new THREE.CircleGeometry(.035,20),new THREE.MeshBasicMaterial({color:0xffd9a0}));win.position.set(0,.06,.17);win.rotation.x=-.5;ship.add(win);
 const winGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffc070,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.5}));winGlow.position.copy(win.position);winGlow.scale.set(.12,.12,1);ship.add(winGlow);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.112,.012,8,32),dark);ring.position.z=-.06;ship.add(ring);
 const noz=new THREE.Mesh(new THREE.ConeGeometry(.06,.09,16,1,true),dark);noz.rotation.x=-Math.PI/2;noz.position.z=-.27;ship.add(noz);}
const flame=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x9fc8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));flame.position.z=-.34;flame.scale.set(.13,.13,1);ship.add(flame);
const shipMats=[];ship.traverse(o=>{if(o.material){o.material=o.material.clone();shipMats.push(o.material);}});
const setShipFade=f=>shipMats.forEach(m=>{m.transparent=true;m.opacity=f;});

// ---- mothership: ring station + hub + telescope arm, faces the black hole (+z)
const station=new THREE.Group();scene.add(station);
{const grey=new THREE.MeshStandardMaterial({color:0xaab0b8,roughness:.45,metalness:.55});
 const torus=new THREE.Mesh(new THREE.TorusGeometry(1.25,.09,16,96),grey);station.add(torus);
 for(let i=0;i<4;i++){const sp=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.2,8),dark);sp.rotation.z=i*Math.PI/2;sp.position.set(Math.sin(i*Math.PI/2)*-.62,Math.cos(i*Math.PI/2)*.62,0);station.add(sp);}
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.5,24),grey);hub.rotation.x=Math.PI/2;station.add(hub);
 for(let i=0;i<48;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(.05,.03,.01),new THREE.MeshBasicMaterial({color:i%5?0xffe0b0:0x2a2e33}));const a=i/48*Math.PI*2;w.position.set(Math.cos(a)*1.25,Math.sin(a)*1.25,.092);station.add(w);}
 const arm=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.9,8),dark);arm.rotation.z=Math.PI/2;arm.position.set(.45,-.05,0);station.add(arm);
 const tube=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,1.1,24),white);tube.rotation.x=Math.PI/2;tube.position.set(.95,-.05,.25);station.add(tube);
 const lens=new THREE.Mesh(new THREE.CircleGeometry(.1,24),new THREE.MeshBasicMaterial({color:0x1a2c48}));lens.position.set(.95,-.05,.81);station.add(lens);
 [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(1.2,.02,.4),new THREE.MeshStandardMaterial({color:0x1b2a4a,roughness:.3,metalness:.7}));p.position.set(0,s*1.65,-.1);station.add(p);
  const m=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.32,6),dark);m.position.set(0,s*1.45,-.1);station.add(m);});}
const P_M=V3(-7,6,64);station.position.copy(P_M);station.lookAt(0,0,0);station.updateMatrixWorld();
const DOCK=station.localToWorld(V3(0,0,.5));const DIR=V3(0,0,0).sub(DOCK).normalize();
const UPV=V3(0,1,0);const SIDE=V3().crossVectors(DIR,UPV).normalize();const UP=V3().crossVectors(SIDE,DIR).normalize();

// ---- galaxy (face-on spiral of points), far from the black hole
const G0=V3(-600,0,0);const galaxy=new THREE.Group();galaxy.position.copy(G0);scene.add(galaxy);
{const N=90000,pos=new Float32Array(N*3),col=new Float32Array(N*3);let seed=3;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const gauss=()=>{let u=0;for(let i=0;i<4;i++)u+=rnd();return (u-2)/1.15;};
 for(let i=0;i<N;i++){const core=rnd()<.28;let r,a;
  if(core){r=Math.abs(gauss())*3.2;a=rnd()*7;}else{r=2+Math.pow(rnd(),.8)*34;const arm=Math.floor(rnd()*2);a=arm*Math.PI+Math.log(r)*2.2+gauss()*.28*(1+6/r);}
  pos[i*3]=Math.cos(a)*r;pos[i*3+2]=Math.sin(a)*r;pos[i*3+1]=gauss()*(core?.9:.35);
  const c=core?new THREE.Color().setHSL(.1,.7,.55+rnd()*.25):new THREE.Color().setHSL(rnd()<.15?.95:.6,.5,.45+rnd()*.35);
  const f=core?1:clamp(1.3-r/40);col[i*3]=c.r*f;col[i*3+1]=c.g*f;col[i*3+2]=c.b*f;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
 galaxy.add(new THREE.Points(g,new THREE.PointsMaterial({size:.34,map:glowTex,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true})));
 const coreGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffd6a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.8}));coreGlow.scale.set(9,9,1);galaxy.add(coreGlow);}

// ---- Earth (procedural texture), also far away
const E0=V3(600,0,0);const earth=new THREE.Group();earth.position.copy(E0);scene.add(earth);
const earthMat=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');const img=g.createImageData(1024,512);
 const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);};
 const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return lerp(lerp(hs(i,j),hs(i+1,j),u),lerp(hs(i,j+1),hs(i+1,j+1),u),v);};
 const fb=(x,y)=>{let s=0,a=.5;for(let k=0;k<5;k++){s+=a*vn(x,y);x*=2.1;y*=2.1;a*=.5;}return s;};
 for(let y=0;y<512;y++)for(let x=0;x<1024;x++){const lat=Math.abs(y/512-.5)*2;const n=fb(x/1024*8,y/512*4)+.1*fb(x/90,y/90);const k=(y*1024+x)*4;let r,gg,b;
  if(lat>.86){r=235;gg=240;b=245;}else if(n>.53){const d=fb(x/60,y/60);r=lerp(60,150,d*(lat<.35?1:.4));gg=lerp(95,125,d);b=lerp(50,80,d);}else{r=18;gg=lerp(50,80,n);b=lerp(110,150,n);}
  img.data[k]=r;img.data[k+1]=gg;img.data[k+2]=b;img.data[k+3]=255;}
 g.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.8,metalness:0});})();
const earthBall=new THREE.Mesh(new THREE.SphereGeometry(1,64,32),earthMat);earth.add(earthBall);
const sun=new THREE.DirectionalLight(0xffffff,2.4);sun.position.set(E0.x-3,3,E0.z+5);sun.target=earth;scene.add(sun);

// ---- HUD
const hud=document.getElementById('hud');hud.width=W*DPR;hud.height=H*DPR;const g=hud.getContext('2d');g.scale(DPR,DPR);
const off=document.createElement('canvas');off.width=W;off.height=H;const og=off.getContext('2d');
function text(s,x,y,font,col,align='left',ls=0){g.font=font;g.textAlign=align;g.letterSpacing=ls+'px';g.fillStyle='rgba(0,0,0,.65)';g.fillText(s,x+2,y+2);g.fillStyle=col;g.fillText(s,x,y);g.letterSpacing='0px';}
const fade=(t,a0,a1,d=.4)=>ss(a0,a0+d,t)*(1-ss(a1-d,a1,t));
function headline(t,a0,a1,s,y=H-92){const a=fade(t,a0,a1);if(a<=0)return;g.save();g.globalAlpha=a;
 const gr=g.createLinearGradient(0,y-110,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gr;g.fillRect(0,y-110,W,H-y+110);
 g.font='800 50px Inter';g.letterSpacing='5px';const w=g.measureText(s).width;g.letterSpacing='0px';
 g.fillStyle=LOOK.accent;g.fillRect(W/2-w/2,y+18,Math.min(w,90)*ss(a0,a0+.6,t),4);text(s,W/2,y,'800 50px Inter','#fff','center',5);g.restore();}
function tag(t,a0,a1,s,col){const a=fade(t,a0,a1,.6);if(a<=0)return;g.save();g.globalAlpha=a*.95;g.font='700 15px Inter';g.letterSpacing='3px';const w=g.measureText(s).width+28;g.letterSpacing='0px';
 g.fillStyle='rgba(8,14,28,.7)';g.fillRect(40,34,w,32);g.fillStyle=col;g.fillRect(40,34,4,32);text(s,56,56,'700 15px Inter',col,'left',3);g.restore();}
const clk=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=s%60;return [h,m,x].map(v=>String(v).padStart(2,'0')).join(':');};
function clock(x,y,label,secs,col,a){if(a<=0)return;g.save();g.globalAlpha=a;g.fillStyle='rgba(6,10,20,.62)';g.fillRect(x,y,210,74);g.fillStyle=col;g.fillRect(x,y,4,74);
 text(label,x+18,y+24,'700 13px Inter',col,'left',3);text(clk(secs),x+18,y+60,'700 32px Mono',col);g.restore();}
const V=new THREE.Vector3();const toScreen=v=>{V.copy(v).project(cam);return [(V.x+1)/2*W,(1-V.y)/2*H,V.z];};
function shadowPx(){const r=cam.position.length();const s=2.598*Math.sqrt(1-1/r)/r;return Math.tan(Math.asin(Math.min(s,1)))/Math.tan(cam.fov*Math.PI/360)*H/2;}
function dashedCircle(x,y,r,a,col='rgba(255,255,255,.9)'){if(a<=0)return;g.save();g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=2;g.setLineDash([10,9]);g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.restore();}

function orbitCam(r,inc,az,fov,look=V3(0,0,0)){cam.fov=fov;cam.position.set(r*Math.cos(inc)*Math.sin(az),r*Math.sin(inc),r*Math.cos(inc)*Math.cos(az));cam.up.set(0,1,0);cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();}
function placeShipOnPath(d){ship.position.copy(DIR).multiplyScalar(-d);ship.lookAt(0,0,0);} // d = distance from the black hole along the station line
function chase(d,back,fov,aheadMix){placeShipOnPath(d);cam.fov=fov;cam.position.copy(ship.position).addScaledVector(DIR,-back).addScaledVector(UP,back*.28).addScaledVector(SIDE,back*.55);
 cam.up.copy(UP);cam.lookAt(V3().copy(ship.position).lerp(V3(0,0,0),aheadMix));cam.updateProjectionMatrix();cam.updateMatrixWorld();}
const T_UNDOCK=S.undock+.3;

function frame(t){
 const sh=shotAt(t);const u=(t-S[sh])/(shotEnd(sh)-S[sh]);let bhTime=t,expo=LOOK.exposure,showBH=true,showShip=false,showStation=false,showGal=false,showEarth=false;
 ship.scale.setScalar(LOOK.shipScale);setShipFade(1);flame.material.opacity=0;galaxy.visible=false;
 if(sh==='cross'){ // ship falls past the dashed circle into the shadow
  const C=TL.crossCut;orbitCam(lerp(19,17.5,t/S.mother),.11,-.25+t*.01,40);showShip=true;
  const f=V3().copy(cam.position).negate().normalize();const R=V3().crossVectors(f,UPV).normalize();const Uu=V3().crossVectors(R,f);
  const k=Math.pow(clamp(t/C),1.6);const start=V3().copy(cam.position).addScaledVector(f,1.1).addScaledVector(R,.32).addScaledVector(Uu,-.2);
  ship.position.copy(start).lerp(V3(0,0,0),k);ship.lookAt(0,0,0);setShipFade(1-ss(C-.55,C-.05,t));flame.material.opacity=.7*(1-ss(C-.6,C-.2,t));
 } else if(sh==='mother'){ // wide: the mothership, telescope aimed at the black hole far away
  showStation=true;cam.fov=34;const o=V3().copy(P_M).addScaledVector(SIDE,-3.6-u*.6).addScaledVector(UP,1.3).addScaledVector(DIR,-6.2+u*.6);cam.position.copy(o);cam.up.copy(UP);
  cam.lookAt(V3().copy(P_M).lerp(V3(0,0,0),.05).addScaledVector(SIDE,-1.6));cam.updateProjectionMatrix();cam.updateMatrixWorld();
 } else if(sh==='scope'){ // through the telescope: narrow view from the station
  cam.fov=lerp(9.5,7.8,ease(u));cam.position.copy(P_M);cam.up.copy(UP);cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();expo*=1.05;
 } else if(sh==='question'){ orbitCam(30-u*2,.09,.35+u*.05,34);
 } else if(sh==='rewind'){ // fast reverse: the ship flies backwards out of the dark and docks
  const k=ease(clamp(u/.8));showShip=true;showStation=k>.3;bhTime=S.rewind-(t-S.rewind)*6;
  const d=lerp(4,DOCK.length(),k);placeShipOnPath(d);
  const back=lerp(1.4,3.2,k);cam.fov=lerp(40,36,k);cam.position.copy(ship.position).addScaledVector(DIR,back).addScaledVector(UP,back*.3).addScaledVector(SIDE,back*.5);
  cam.up.copy(UP);cam.lookAt(ship.position);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 } else if(sh==='docked'||sh==='undock'){ // slow orbit around the station; then the ship lets go
  showStation=true;showShip=true;const tt=t-S.docked;const az=-.9+tt*.03;cam.fov=36;
  cam.position.copy(P_M).addScaledVector(SIDE,Math.sin(az)*4.2).addScaledVector(DIR,-Math.cos(az)*4.2).addScaledVector(UP,1.1);cam.up.copy(UP);
  const sep=t<T_UNDOCK?0:Math.pow((t-T_UNDOCK)/3,2)*3.2;placeShipOnPath(DOCK.length()-sep);flame.material.opacity=t<T_UNDOCK?0:.4+.3*Math.sin(t*31);
  cam.lookAt(V3().copy(P_M).lerp(ship.position,.5).lerp(V3(0,0,0),.03));cam.updateProjectionMatrix();cam.updateMatrixWorld();
 } else if(sh==='flight'){ showShip=true;chase(lerp(DOCK.length()-3.4,46,ease(u)),2.6,32,.05);flame.material.opacity=.5+.3*Math.sin(t*29);
 } else if(sh==='galaxy'){ // dive into the Milky Way's core
  showBH=false;showGal=true;galaxy.visible=true;const h=lerp(95,5,ease(clamp(u*1.05)));cam.fov=46;cam.position.set(G0.x+h*.18,G0.y+h,G0.z+h*.35);cam.up.set(Math.sin(t*.05),0,-Math.cos(t*.05));
  cam.lookAt(G0);cam.updateProjectionMatrix();cam.updateMatrixWorld();galaxy.rotation.y=-t*.03;
 } else if(sh==='ring'){ showBH=false;
 } else if(sh==='hole'){ // not a hole -> Earth squeezed to a marble
  const tE=cue('It\'s a huge').t-.3;
  if(t<tE){orbitCam(26-u*3,.55,1.2+u*.2,34);expo*=.75;}
  else{showBH=true;showEarth=true;const m=cue('Squeeze');const k=ss(m.t+.6,m.t+m.dur+.6,t);const s=lerp(1,.012,k);earthBall.scale.setScalar(s);
   cam.fov=30;const dist=lerp(4.2,.07,k)*1;cam.position.set(E0.x-dist,E0.y+dist*.12,E0.z);cam.up.set(0,1,0);cam.lookAt(E0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
   earthBall.rotation.y=t*.15;earthMat.color.setScalar(lerp(1,.28,ss(.7,1,k)));expo*=.9;}
 } else if(sh==='edge'){ orbitCam(36,.42,2.2+u*.15,34);expo*=lerp(1,.55,ss(0,.15,u));
 } else if(sh==='drift'){ showShip=true;chase(lerp(40,30,u),2.6,34,.05);flame.material.opacity=.4+.3*Math.sin(t*29); }
 ship.visible=showShip;station.visible=showStation;earth.visible=showEarth;BH.quad.visible=showBH;
 BH.update(cam,bhTime);BH.mat.uniforms.exposure.value=expo;BH.mat.uniforms.diskGain.value=LOOK.diskGain;BH.mat.uniforms.starGain.value=LOOK.starGain;
 renderer.setClearColor(0x000000,1);renderer.render(scene,cam);if(!Q.has('nohud'))hudFrame(t,sh,u);else g.clearRect(0,0,W,H);
}

function hudFrame(t,sh,u){
 g.clearRect(0,0,W,H);
 const vg=g.createRadialGradient(W/2,H/2,H*.42,W/2,H/2,H);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 const [bx,by]=toScreen(V3(0,0,0));
 if(sh==='cross'){const C=TL.crossCut;dashedCircle(bx,by,shadowPx()*1.02,ss(.3,1,t)*(1-ss(C+1.2,C+2.4,t))*(.6+.4*Math.max(0,1-Math.abs(t-C)*3)));
  headline(t,C+.9,S.mother-.1,'NO WAY BACK');
  if(t>C-.02&&t<C+.12){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,W,H);} }
 if(sh==='mother'){headline(t,S.mother+.6,S.scope,'YOUR FRIEND');}
 if(sh==='scope'){ // telescope frame
  const R=300;g.save();g.fillStyle='#02040a';g.beginPath();g.rect(0,0,W,H);g.arc(W/2,H/2,R,0,Math.PI*2,true);g.fill();
  g.strokeStyle='rgba(160,200,255,.7)';g.lineWidth=2;g.beginPath();g.arc(W/2,H/2,R,0,7);g.stroke();
  for(let i=0;i<72;i++){const a=i/72*Math.PI*2,l=i%6?6:14;g.beginPath();g.moveTo(W/2+Math.cos(a)*R,H/2+Math.sin(a)*R);g.lineTo(W/2+Math.cos(a)*(R-l),H/2+Math.sin(a)*(R-l));g.stroke();}
  g.restore();
  const sp=shadowPx();const ang=-2.35;const dx=bx+Math.cos(ang)*sp*1.03,dy=by+Math.sin(ang)*sp*1.03; // the frozen ship
  const fr=1-ss(0,1,(t-S.scope)/7)*.55;g.save();const gr=g.createRadialGradient(dx,dy,0,dx,dy,14);gr.addColorStop(0,`rgba(255,250,240,${fr})`);gr.addColorStop(1,'rgba(255,250,240,0)');g.fillStyle=gr;g.fillRect(dx-14,dy-14,28,28);g.restore();
  const a=fade(t,S.scope+1.2,S.question,.6);if(a>0){g.save();g.globalAlpha=a;g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.5;g.beginPath();g.moveTo(dx-8,dy-8);g.lineTo(dx-60,dy-60);g.lineTo(dx-130,dy-60);g.stroke();
   text('YOUR SHIP',dx-138,dy-52,'700 15px Inter','#fff','right',3);g.restore();}
  clock(W-280,H/2-37,"FRIEND'S CLOCK",3*3600+(t-S.scope)*1.0,LOOK.friend,fade(t,S.scope+.5,S.question+.1));
  text('TELESCOPE VIEW',60,70,'700 18px Inter','rgba(170,205,255,.95)','left',4); }
 if(sh==='question'){headline(t,S.question+.3,S.rewind,"WHO'S RIGHT?",H/2+20);}
 if(sh==='rewind'){headline(t,S.rewind+1.0,S.docked,'3 HOURS EARLIER');
  g.save();g.globalAlpha=.25*(1-ss(.6,1,u));g.fillStyle='#fff';for(let i=0;i<4;i++){const y=(t*900+i*197)%H;g.fillRect(0,y,W,2);}g.restore();
  text('◀◀',W-110,70,'700 26px Inter','rgba(255,255,255,'+(.85*(1-ss(.7,.9,u)))+')');}
 if(sh==='docked'||sh==='undock'){const a=fade(t,S.docked+.4,S.flight+.6,.6);const el=Math.max(0,t-cue('You check').t);
  clock(W-490,40,'YOUR CLOCK',el,LOOK.you,a);clock(W-260,40,"FRIEND'S CLOCK",el,LOOK.friend,a);
  headline(t,cue('You check').t+1.6,S.undock+.2,'CLOCKS SYNCED');}
 if(sh==='flight'){const c=cue('What you');headline(t,c.t,c.t+c.dur+1.2,'SIMULATED, NOT FILMED');}
 if(['flight','galaxy','ring','hole','edge','drift'].includes(sh)) tag(t,S.flight+1,TL.T-1,'SIMULATION · GENERAL RELATIVITY','#8fc0ff');
 if(sh==='galaxy'){headline(t,cue('Your target').t+1,S.ring-.3,'4.3 MILLION SUNS');}
 if(sh==='ring'){ringHud(t);}
 if(sh==='hole'){headline(t,cue('And here').t+1.6,cue('It\'s a huge').t-.4,'NOT A HOLE');
  const m=cue('Squeeze');const k=ss(m.t+.6,m.t+m.dur+.6,t);if(k>.55){ // ruler
   const a=ss(.55,.8,k);g.save();g.globalAlpha=a;const cx=W/2,cy=H/2+90,px=7.5;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(cx-120,cy);g.lineTo(cx+120,cy);g.stroke();
   for(let i=-16;i<=16;i++){const l=i%10==0?18:i%5==0?12:7;g.beginPath();g.moveTo(cx+i*px,cy);g.lineTo(cx+i*px,cy-l);g.stroke();}
   g.strokeStyle=LOOK.accent;g.beginPath();g.moveTo(cx-9*px,cy+16);g.lineTo(cx+9*px,cy+16);g.stroke();text('≈ 18 MM',cx,cy+44,'700 18px Mono',LOOK.accent,'center');g.restore();}
  headline(t,m.t+m.dur+.2,S.edge,'WHOLE EARTH, MARBLE-SIZED');}
 if(sh==='edge'){ // schematic: event horizon with 18 Suns across
  const a=ss(S.edge+.3,S.edge+1.2,t);const R=250;g.save();g.globalAlpha=a;g.fillStyle='rgba(0,0,0,.92)';g.beginPath();g.arc(bx,by,R,0,7);g.fill();g.restore();
  dashedCircle(bx,by,R,a);if(a>0)text('EVENT HORIZON',bx,by-R-18,'700 16px Inter','rgba(255,255,255,'+a+')','center',4);
  const c=cue('Roughly');const r=R/18;for(let i=0;i<18;i++){const ai=ss(c.t+.1+i*.11,c.t+.25+i*.11,t);if(ai<=0)continue;const x=bx-R+r+i*2*r;g.save();g.globalAlpha=ai;
   const gr=g.createRadialGradient(x,by,0,x,by,r*1.4);gr.addColorStop(0,'#fff6d8');gr.addColorStop(.55,'#ffc24a');gr.addColorStop(.72,'rgba(255,150,40,.5)');gr.addColorStop(1,'rgba(255,120,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,by,r*1.4,0,7);g.fill();g.restore();}
  const e=cue('Your black hole\'s');const am=fade(t,e.t+2.5,S.drift,.5);if(am>0){g.save();g.globalAlpha=am;g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.beginPath();g.moveTo(bx-R,by+R*.55);g.lineTo(bx+R,by+R*.55);g.stroke();
   [-1,1].forEach(s=>{g.beginPath();g.moveTo(bx+s*R,by+R*.55-8);g.lineTo(bx+s*R,by+R*.55+8);g.stroke();});text('≈ 16 MILLION MILES',bx,by+R*.55+32,'700 17px Mono','#fff','center');g.restore();}
  headline(t,c.t+2.2,S.drift,'18 SUNS WIDE');}
 if(sh==='drift'){const a=fade(t,S.drift+.4,TL.T+1,.6);const el=3600*.2+(t-S.drift);clock(W-490,40,'YOUR CLOCK',el,LOOK.you,a);clock(W-260,40,"FRIEND'S CLOCK",el,LOOK.friend,a);
  const c=cue('But from');headline(t,c.t+1.2,TL.T-.6,'WATCH THE CLOCKS');}
 // transitions: dips to black at soft cuts, fade in/out
 let blk=1-ss(0,.5,t);blk=Math.max(blk,ss(TL.T-1.5,TL.T-.2,t));
 for(const b of ['galaxy','ring','hole','edge','drift','flight']){blk=Math.max(blk,1-Math.min(1,Math.abs(t-S[b])/.3));}
 if(blk>0){g.fillStyle=`rgba(0,0,0,${clamp(blk)})`;g.fillRect(0,0,W,H);}
}

// first image of Sagittarius A*: animated recreation (not the real photo), dots assemble into a ring
const RING=(()=>{let s=11;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};const a=[];for(let i=0;i<1600;i++){const th=r()*Math.PI*2;const rad=140+(r()+r()+r()-1.5)*22;
 const br=.45+.55*Math.pow(.5+.5*Math.sin(th+.6),1.5);a.push({th,rad,br,x0:(r()-.5)*1100,y0:(r()-.5)*700,d:r()*.4});}return a;})();
function ringHud(t){const c1=cue('That one'),c2=cue('In 2022');const p=ss(c2.t-.5,c2.t+4.5,t);const cx=W/2,cy=H/2-20;
 og.clearRect(0,0,W,H);og.globalCompositeOperation='lighter';
 for(const d of RING){const k=ss(d.d,d.d+.6,p);const x=lerp(cx+d.x0,cx+Math.cos(d.th)*d.rad,k),y=lerp(cy+d.y0,cy+Math.sin(d.th)*d.rad,k);
  const col=`rgba(255,${Math.round(95+75*d.br)},${Math.round(30+30*d.br)},${(.12+.25*d.br)*(.4+.6*k)})`;og.fillStyle=col;og.beginPath();og.arc(x,y,lerp(5,7,k),0,7);og.fill();}
 og.globalCompositeOperation='source-over';
 const intro=fade(t,S.ring,c2.t+.2,.6);
 if(intro>0){ // small far-away dot first: where it is
  g.save();g.globalAlpha=intro;const gr=g.createRadialGradient(cx,cy,0,cx,cy,30);gr.addColorStop(0,'rgba(255,220,170,.9)');gr.addColorStop(1,'rgba(255,200,140,0)');g.fillStyle=gr;g.fillRect(cx-30,cy-30,60,60);
  text('SAGITTARIUS A*',cx,cy+70,'700 20px Inter','#fff','center',4);text('≈ 27,000 LIGHT-YEARS',cx,cy+98,'600 16px Mono','rgba(255,255,255,.85)','center');g.restore();}
 g.save();g.filter=`blur(${lerp(16,5,p)}px)`;g.globalAlpha=ss(c2.t-.6,c2.t,t);g.drawImage(off,0,0,W,H);g.restore();
 headline(t,c2.t+5.2,S.hole,'FIRST PORTRAIT');
 if(t>c2.t+.5)text('ANIMATED RECREATION, NOT THE PHOTO',W/2,H-30,'600 13px Inter','rgba(255,255,255,'+(.7*ss(c2.t+.5,c2.t+1.5,t)*(1-ss(S.hole-.5,S.hole,t)))+')','center',3);
}

window.renderFrame=t=>{frame(t);return true;};
window.T_END=TL.T;
['800 50px Inter','700 20px Inter','600 16px Inter','700 20px Mono'].forEach(f=>document.fonts.load(f));
document.fonts.ready.then(()=>{window.READY=true;});
