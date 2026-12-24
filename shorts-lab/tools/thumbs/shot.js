// screenshot OUT/<key>-thumb-source.html -> OUT/<key>-thumb.jpg (1280x720)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [out, ...keys] = process.argv.slice(2);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  for (const k of keys) {
    await pg.goto('file://' + path.resolve(out, `${k}-thumb-source.html`)); await pg.waitForTimeout(300);
    await pg.screenshot({ path: path.resolve(out, `${k}-thumb.jpg`), type: 'jpeg', quality: 90 });
  }
  await b.close();
})();
