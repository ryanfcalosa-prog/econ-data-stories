import * as THREE from 'three';
import {makeBlackHole} from './bh.js';
const W=1280,H=720,DPR=window.devicePixelRatio||1;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));const lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const glc=document.getElementById('gl');
const renderer=new THREE.WebGLRenderer({canvas:glc,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(DPR);renderer.setSize(W,H,false);renderer.autoClear=true;renderer.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(42,W/H,.01,500);scene.add(cam);
const BH=makeBlackHole();scene.add(BH.quad);
// small probe, lit by the disk
const probe=new THREE.Group();scene.add(probe);
const hullM=new THREE.MeshStandardMaterial({color:0xb9bec4,roughness:.4,metalness:.6});
const darkM=new THREE.MeshStandardMaterial({color:0x2a2e33,roughness:.6,metalness:.5});
const goldM=new THREE.MeshStandardMaterial({color:0xc9a050,roughness:.35,metalness:.9});
const bus=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,.5,24),goldM);bus.rotation.x=Math.PI/2;probe.add(bus);
const dish=new THREE.Mesh(new THREE.SphereGeometry(.32,32,12,0,Math.PI*2,0,.55),hullM);dish.rotation.x=-Math.PI/2;dish.position.z=.32;probe.add(dish);
[-1,1].forEach(s=>{const pnl=new THREE.Mesh(new THREE.BoxGeometry(.9,.015,.28),new THREE.MeshStandardMaterial({color:0x1b2a4a,roughness:.3,metalness:.7}));pnl.position.set(s*.68,0,-.05);probe.add(pnl);const arm=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.25,6),darkM);arm.rotation.z=Math.PI/2;arm.position.set(s*.2,0,-.05);probe.add(arm);});
const eng=new THREE.Mesh(new THREE.ConeGeometry(.09,.16,16,1,true),darkM);eng.rotation.x=-Math.PI/2;eng.position.z=-.32;probe.add(eng);
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(160,200,255,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const flame=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x9fc8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));flame.position.z=-.45;flame.scale.set(.22,.22,1);probe.add(flame);
const diskLight=new THREE.PointLight(0xffc890,60,0,1.2);diskLight.position.set(0,0,0);scene.add(diskLight);
const amb=new THREE.HemisphereLight(0x8090b0,0x201812,.35);scene.add(amb);const camFill=new THREE.DirectionalLight(0xa8b8d8,.9);cam.add(camFill);camFill.position.set(.3,.4,1);
// HUD
const hud=document.getElementById('hud');hud.width=W*DPR;hud.height=H*DPR;const g=hud.getContext('2d');g.scale(DPR,DPR);
function text(s,x,y,font,col,align='left',ls=0){g.font=font;g.textAlign=align;g.letterSpacing=ls+'px';g.fillStyle='rgba(0,0,0,.6)';g.fillText(s,x+1.5,y+1.5);g.fillStyle=col;g.fillText(s,x,y);g.letterSpacing='0px';}
function lowerThird(t,a0,a1,big,small){const a=ss(a0,a0+.5,t)*(1-ss(a1-.5,a1,t));if(a<=0)return;g.save();g.globalAlpha=a;
 const gr=g.createLinearGradient(0,H-200,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gr;g.fillRect(0,H-200,W,200);
 g.fillStyle='#ffd27a';g.fillRect(64,H-128,4,72);text(big,84,H-86,'500 46px Fraunces','#fff');if(small)text(small,86,H-58,'600 18px Inter','rgba(255,255,255,.85)','left',2);g.restore();}
function callout(t,a0,a1,x,y,dx,dy,label){const a=ss(a0,a0+.5,t)*(1-ss(a1-.5,a1,t));if(a<=0)return;g.save();g.globalAlpha=a;g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.5;
 g.beginPath();g.arc(x,y,5,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.12,y+dy*.12);g.lineTo(x+dx,y+dy);g.lineTo(x+dx+(dx>0?60:-60),y+dy);g.stroke();
 text(label,x+dx+(dx>0?68:-68),y+dy+6,'700 17px Inter','#fff',dx>0?'left':'right',2);g.restore();}
const V=new THREE.Vector3();const toScreen=v=>{V.copy(v).project(cam);return [(V.x+1)/2*W,(1-V.y)/2*H];};
const T_END=20.5;
function frame(t){
 const u=t/T_END;
 const dist=lerp(46,17,ease(u));const inc=lerp(.16,.09,u);const az=lerp(-.35,.25,u);
 cam.position.set(dist*Math.cos(inc)*Math.sin(az),dist*Math.sin(inc),dist*Math.cos(inc)*Math.cos(az));
 cam.lookAt(lerp(1.2,0,ss(0,.7,u)),lerp(-.6,0,u),0);cam.updateMatrixWorld();
 BH.update(cam,t);BH.mat.uniforms.exposure.value=window.EXPO||0.9;
 // probe flies ahead of us toward the hole
 { const f=new THREE.Vector3().copy(cam.position).negate().normalize();const R=new THREE.Vector3().crossVectors(f,new THREE.Vector3(0,1,0)).normalize();const Up=new THREE.Vector3().crossVectors(R,f);
   const k=lerp(3.6,dist*.5,Math.pow(ease(u),1.3));probe.position.copy(cam.position).addScaledVector(f,k).addScaledVector(R,k*lerp(.26,.12,u)).addScaledVector(Up,-k*lerp(.16,.07,u)); }
 probe.lookAt(cam.position);probe.rotateY(Math.PI);probe.rotateZ(Math.sin(t*.3)*.1);
 flame.material.opacity=.6+.4*Math.sin(t*23)*Math.sin(t*7.1);
 probe.visible=!window.NOPROBE; renderer.render(scene,cam);
 g.clearRect(0,0,W,H);
 const vg=g.createRadialGradient(W/2,H/2,H*.4,W/2,H/2,H);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 const [bx,by]=toScreen(new THREE.Vector3(0,0,0));const top=toScreen(new THREE.Vector3(0,3.2,0));
 const sh=Math.atan(2.6/dist)/Math.atan(Math.tan(cam.fov*Math.PI/360))*(H/2);
 callout(t,6.5,12.4,bx+sh*.2,by-sh*1.55,150,-70,'FAR SIDE OF THE DISK, BENT INTO VIEW');
 callout(t,13.2,19.4,bx-sh*.45,by+sh*.1,-170,90,'SHADOW: NO LIGHT ESCAPES');
 lowerThird(t,1.0,6.0,'Light bends here','GRAVITY CURVES ITS PATH');
 const blk=(t<.6?1-ss(0,.6,t):0)+ss(19.8,20.5,t);if(blk>0){g.fillStyle=`rgba(0,0,0,${clamp(blk)})`;g.fillRect(0,0,W,H);}
}
window.renderFrame=t=>{frame(t);return true;};
['500 20px Fraunces','700 20px Inter','600 20px Inter'].forEach(f=>document.fonts.load(f));
document.fonts.ready.then(()=>{window.READY=true;});
