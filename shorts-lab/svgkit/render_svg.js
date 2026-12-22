// Film an SVG scene page frame by frame: node render_svg.js PAGE.html TIMELINE.json OUT_DIR [fps] [only=t1,t2,...]
// The page must define window.render(t). TIMELINE.json is injected as window.TL.
// Frames are written as JPEG (frame_00001.jpg ...) for ffmpeg.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const [page_, tlFile, out, fpsArg, onlyArg] = process.argv.slice(2);
  const TL = JSON.parse(fs.readFileSync(tlFile, 'utf8'));
  const fps = Number(fpsArg || 30);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.addInitScript(tl => { window.TL = tl; window.T0 = 0; }, TL);
  await p.goto('file://' + path.resolve(page_));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const total = TL.durs.reduce((a, b) => a + b, 0);
  const times = onlyArg ? onlyArg.replace('only=', '').split(',').map(Number)
                        : Array.from({ length: Math.ceil(total * fps) }, (_, i) => i / fps);
  const t0 = Date.now();
  for (let i = 0; i < times.length; i++) {
    await p.evaluate(t => window.render(t), times[i]);
    const name = onlyArg ? `still_${times[i].toFixed(2)}.jpg` : `frame_${String(i + 1).padStart(5, '0')}.jpg`;
    await p.screenshot({ path: path.join(out, name), type: 'jpeg', quality: 92 });
  }
  console.log(`${times.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await b.close();
})();
