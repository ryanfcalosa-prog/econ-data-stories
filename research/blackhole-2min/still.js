// node still.js out.jpg t1 t2 ... : renders single frames (cloud check, SwiftShader)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const [,,out,...ts]=process.argv;const gl=process.env.CHROME_GL;
const args=gl?['--use-gl=angle','--use-angle='+gl,'--ignore-gpu-blocklist']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
const br=await chromium.launch({args:[...args,'--allow-file-access-from-files']});const p=await br.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
await p.goto('file://'+path.join(__dirname,'scene.html')+(process.env.QS||''));await p.waitForFunction('window.READY===true',null,{timeout:120000});
for(const t of ts){await p.evaluate(t=>window.renderFrame(t),+t);await p.screenshot({path:out.replace('%',t),type:'jpeg',quality:85});}
await br.close();})();
