// Render frames of scene.html: node shoot.js <outdir> <from> <to> [fps=30] [dpr=1.5] [layer=all|hud]
// GPU: set CHROME_GL=egl (or vulkan) to try the GPU; default is SwiftShader (CPU).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const [,,out,a,b,fps='30',dpr='1.5',layer='all']=process.argv;
const gl=process.env.CHROME_GL;
const args=gl?['--use-gl=angle','--use-angle='+gl,'--ignore-gpu-blocklist','--enable-gpu']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
const br=await chromium.launch({args:[...args,'--allow-file-access-from-files']});
const p=await br.newPage({viewport:{width:1280,height:720},deviceScaleFactor:+dpr});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.join(__dirname,'scene.html')+'?layer='+layer+'&mode='+(process.env.MODE||'A'));await p.waitForFunction('window.READY===true',null,{timeout:60000});
console.log('renderer',await p.evaluate(()=>{const c=document.createElement('canvas').getContext('webgl2');const e=c.getExtension('WEBGL_debug_renderer_info');return e?c.getParameter(e.UNMASKED_RENDERER_WEBGL):'?';}));
fs.mkdirSync(out,{recursive:true});const t0=Date.now();
for(let i=+a;i<+b;i++){await p.evaluate(t=>window.renderFrame(t),i/+fps);
 const f=path.join(out,String(i).padStart(5,'0')+(layer==='hud'?'.png':'.jpg'));
 fs.writeFileSync(f,await p.screenshot(layer==='hud'?{type:'png',omitBackground:true}:{type:'jpeg',quality:92}));}
console.log('done',(+b)-(+a),'frames',((Date.now()-t0)/((+b)-(+a))).toFixed(0),'ms/frame');await br.close();})();
