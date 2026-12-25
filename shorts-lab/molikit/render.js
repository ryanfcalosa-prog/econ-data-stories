// Render a molikit spec to JPEG frames, or measure its layout.
//   node molikit/render.js SPEC.json TL.json OUT_DIR [--format short|long] [--fps 30]
//        [--only 1.5,3.2]  stills only (still_<t>.jpg)
//        [--clean]         no captions, source, title, chapter or progress bar (for thumbnails)
//        [--check]         no frames: writes OUT_DIR/layout.json (text boxes at sample times + missing objects)
// TL.json: {durs: [scene seconds], words: [[[word, start_s], ...] per scene], tail: seconds after the last word}
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const LIB = ['core', 'faces', 'objects', 'backgrounds', 'widgets', 'scenes', 'page'];
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const POS = [];
for (let i = 0; i < args.length; i++) { if (args[i] === '--check' || args[i] === '--clean') continue; if (args[i].startsWith('--')) { i++; continue; } POS.push(args[i]); }
const [specF, tlF, out] = POS;
const format = opt('format', 'short'), fps = Number(opt('fps', 30)), only = opt('only'), check = args.includes('--check'), clean = args.includes('--clean');

function usedObjects(spec, pack) {
  const names = new Set();
  const walk = v => { if (typeof v === 'string') { if (pack[v]) names.add(v); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(spec.scenes);
  return [...names];
}

(async () => {
  const spec = JSON.parse(fs.readFileSync(specF, 'utf8'));
  const TL = JSON.parse(fs.readFileSync(tlF, 'utf8'));
  const packF = path.join(__dirname, 'assets', 'fluent_pack.json');
  const pack = fs.existsSync(packF) ? JSON.parse(fs.readFileSync(packF, 'utf8')) : {};
  const names = usedObjects(spec, pack);
  const sub = Object.fromEntries(names.map(n => [n, pack[n]]));
  const symbols = names.map(n => `<symbol id="sym_${n}" viewBox="${pack[n].vb}">${pack[n].body}</symbol>`).join('');
  fs.mkdirSync(out, { recursive: true });
  const L = { short: [1080, 1920], long: [1920, 1080] }[format];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: L[0], height: L[1] }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(__dirname, 'page.html'));
  for (const f of LIB) await p.addScriptTag({ path: path.join(__dirname, 'lib', f + '.js') });
  // topic packs: hand-drawn objects and scenes for one topic (molikit/topics/*.js)
  const TOP = path.join(__dirname, 'topics');
  if (fs.existsSync(TOP)) for (const f of fs.readdirSync(TOP).filter(f => f.endsWith('.js')).sort()) await p.addScriptTag({ path: path.join(TOP, f) });
  await p.evaluate(async ({ spec, TL, format, sub, symbols, clean }) => {
    MK.PACK = sub; window.SYMBOLS = symbols;
    await document.fonts.ready;
    await MK.measureFaces(Object.keys(sub));
    window.S = MK.setup(spec, TL, format);
    MK.CLEAN = clean;
  }, { spec, TL, format, sub, symbols, clean });
  const total = TL.durs.reduce((a, c) => a + c, 0);
  if (check) {
    // sample each scene at 6 moments + the frame before the end card
    const samples = [];
    let acc = 0;
    TL.durs.forEach((d, i) => { for (const f of [0.3, 0.5, 0.7, 0.85, 0.95]) samples.push(acc + Math.min(d * f, d - 0.05)); samples.push(acc + Math.max(0.45, d * 0.15)); acc += d; });
    const res = [];
    for (const t of samples) {
      const scene = await p.evaluate(t => MK.render(window.S, t), t);
      const boxes = await p.evaluate(() => MK.measure());
      res.push({ t: +t.toFixed(2), scene, boxes });
    }
    const missing = await p.evaluate(() => [...(MK.MISSING || [])]);
    const L2 = await p.evaluate(f => MK.LAYOUTS[f], format);
    fs.writeFileSync(path.join(out, `layout_${format}.json`), JSON.stringify({ format, layout: L2, missing, samples: res }, null, 1));
    console.log(`layout: ${res.length} samples, missing objects: ${missing.join(', ') || 'none'}`);
  } else {
    const times = only ? only.split(',').map(Number) : Array.from({ length: Math.ceil(total * fps) }, (_, i) => i / fps);
    const t0 = Date.now();
    for (let i = 0; i < times.length; i++) {
      await p.evaluate(t => MK.render(window.S, t), times[i]);
      const name = only ? `still_${times[i].toFixed(2)}.jpg` : `frame_${String(i + 1).padStart(5, '0')}.jpg`;
      await p.screenshot({ path: path.join(out, name), type: 'jpeg', quality: 92 });
    }
    if (process.env.MK_DUMP) console.log(JSON.stringify(await p.evaluate(() => [MK.AUTO, MK.PROBED])));
    console.log(`${times.length} frames (${format}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  await b.close();
})();
