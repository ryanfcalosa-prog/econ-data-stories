// Molikit Studio: preview and check a molikit spec + topic pack in the browser, without Spark.
// Same library code as the renderer; timings are estimated from word counts (0.42 s per word + 0.8 s).
{
const $ = id => document.getElementById(id);
const S = { spec: null, tl: null, fmt: 'long', scene: 0, res: {} };

function fakeTL(spec) {
  const durs = [], words = [];
  for (const sc of spec.scenes) {
    const w = String(sc.narration || '').split(/\s+/).filter(Boolean);
    durs.push(+(w.length * 0.42 + 0.8).toFixed(2));
    words.push(w.map((x, i) => [x, +(0.3 + i * 0.42).toFixed(2)]));
  }
  return { durs, words, tail: 1.5 };
}

function log(msg, cls = '') { const d = document.createElement('div'); d.className = cls; d.textContent = msg; $('log').appendChild(d); }

function loadPack() {
  const code = $('pack').value.trim();
  if (!code) return true;
  // run as a plain script tag (works under a page policy that blocks eval); syntax and run errors land in onerror
  let err = null;
  const onErr = e => { err = e.message; e.preventDefault(); };
  window.addEventListener('error', onErr);
  const tag = document.createElement('script'); tag.textContent = code; document.body.appendChild(tag); tag.remove();
  window.removeEventListener('error', onErr);
  if (err) { log('Topic pack error: ' + err, 'bad'); return false; }
  return true;
}

function load() {
  $('log').textContent = '';
  if (!loadPack()) return false;
  try { S.spec = JSON.parse($('spec').value); } catch (e) { log('Spec JSON error: ' + e.message, 'bad'); return false; }
  S.fmt = $('fmt').value;
  S.tl = fakeTL(S.spec);
  MK.PACK = {}; window.SYMBOLS = ''; MK.MISSING = new Set();
  S.mk = MK.setup(S.spec, S.tl, S.fmt);
  S.res = {};
  list();
  show(Math.min(S.scene, S.spec.scenes.length - 1));
  return true;
}

function start(i) { return S.tl.durs.slice(0, i).reduce((a, b) => a + b, 0); }

function draw(t) { MK.render(S.mk, t); }

function show(i) {
  S.scene = i;
  const d = S.tl.durs[i];
  $('t').max = d; $('t').step = 0.05;
  if (+$('t').value > d) $('t').value = d * 0.6;
  draw(start(i) + +$('t').value);
  [...document.querySelectorAll('#scenes li')].forEach((li, k) => li.classList.toggle('on', k === i));
  $('tv').textContent = (+$('t').value).toFixed(2) + ' / ' + d.toFixed(2) + ' s';
}

function list() {
  const T = MK.TEMPLATES;
  $('scenes').innerHTML = S.spec.scenes.map((sc, i) => {
    const r = S.res[i] || {}, w = String(sc.narration || '').split(/\s+/).filter(Boolean).length;
    const flag = (r.probs && r.probs.length) ? `<b class="bad">${r.probs.length} problem${r.probs.length > 1 ? 's' : ''}</b>` : r.probs ? '<b class="ok">ok</b>' : '';
    const mo = r.motion === undefined ? '' : `<b class="${r.motion < 1 ? 'bad' : 'ok'}">motion ${r.motion.toFixed(2)}</b>`;
    const known = T[sc.template] ? '' : ' <b class="bad">unknown template</b>';
    return `<li data-i="${i}"><span>${i + 1}. ${MK.esc(sc.template)}${known}</span><small>${w} words</small>${flag}${mo}</li>`;
  }).join('');
}

// ---- layout check: same rules as tools/check_layout.py, on boxes measured in frame pixels
function measure() {
  const svg = $('s'), R = svg.getBoundingClientRect(), k = S.mk.L.W / R.width;
  return MK.measure().map(b => ({ ...b, x: (b.x - R.x) * k, y: (b.y - R.y) * k, w: b.w * k, h: b.h * k }));
}
const inter = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
function layoutProblems(bx, L, t) {
  const P = [], m = L.text;
  for (const b of bx) {
    const tag = `${b.k} '${b.text.slice(0, 28)}'`;
    if (!(b.pan && (b.x < m.x0 || b.x + b.w > m.x1)) && (b.x < m.x0 - 2 || b.x + b.w > m.x1 + 2 || b.y < m.y0 - 2 || b.y + b.h > m.y1 + 2)) P.push(`${tag} runs off the screen edge`);
    for (const z of L.safe) if (inter(b, z) > 0.15 * b.w * b.h && b.k !== 'caption') P.push(`${tag} sits under the ${z.why}`);
  }
  for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) {
    const a = bx[i], b = bx[j];
    if (a.k === b.k && (a.k === 'title' || a.k === 'caption')) continue;
    const ov = inter(a, b), sm = Math.min(a.w * a.h, b.w * b.h);
    if (sm && ov > 0.2 * sm) P.push(`${a.k}/${b.k} '${a.text.slice(0, 18)}' x '${b.text.slice(0, 18)}' overlap ${Math.round(100 * ov / sm)}% at ${t.toFixed(1)} s into the scene`);
  }
  return P;
}

// ---- motion: mean grey-level change between frames 0.5 s apart at 35% of the scene (as tools/check_video.py)
const cv = document.createElement('canvas'); cv.width = 270; cv.height = 480;
const g = cv.getContext('2d', { willReadFrequently: true });
async function grab() {
  const svg = $('s').cloneNode(true);
  svg.setAttribute('width', S.mk.L.W); svg.setAttribute('height', S.mk.L.H); svg.removeAttribute('style');
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  const img = new Image();
  await new Promise(r => { img.onload = r; img.onerror = r; img.src = url; });
  g.fillStyle = '#000'; g.fillRect(0, 0, 270, 480); g.drawImage(img, 0, 0, 270, 480);
  const d = g.getImageData(0, 0, 270, 480).data, out = new Float32Array(270 * 480);
  for (let i = 0; i < out.length; i++) out[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  return out;
}
async function motion(i) {
  const a0 = start(i) + S.tl.durs[i] * 0.35;
  draw(a0); const A = await grab();
  draw(a0 + 0.5); const B = await grab();
  let s = 0; for (let k = 0; k < A.length; k++) s += Math.abs(A[k] - B[k]);
  return s / A.length;
}

// ---- spec rules (the ones that hold renders back most often)
function specProblems(spec) {
  const P = [], T = MK.TEMPLATES, sc = spec.scenes || [];
  if (sc[0]?.template !== 'hook') P.push('scene 1 must be a hook');
  if (sc[sc.length - 1]?.template !== 'outro') P.push('the last scene must be an outro');
  const nums = s => new Set((String(s).replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(?:\.\d+)?/g) || []).map(Number));
  const claimN = new Set(); (spec.claims || []).forEach(c => { nums(c.claim).forEach(n => claimN.add(n)); if (!/^https?:/.test(c.url || '')) P.push(`claim '${String(c.claim).slice(0, 40)}' needs a url`); });
  let words = 0;
  sc.forEach((s, i) => {
    const w = `scene ${i + 1}`, n = String(s.narration || '').split(/\s+/).filter(Boolean).length; words += n;
    if (!T[s.template]) { P.push(`${w}: unknown template '${s.template}'`); return; }
    if (n > 34) P.push(`${w}: ${n} words, max 34`);
    (s.title || []).forEach(l => l.length > 16 && P.push(`${w}: title line '${l}' over 16 characters`));
    if (!['hook', 'question', 'outro'].includes(s.template) && !s.chapter) P.push(`${w}: needs a chapter (UPPERCASE, max 22)`);
    if (s.chapter && s.chapter.length > 22) P.push(`${w}: chapter over 22 characters`);
    const fields = T[s.template].fields || {};
    for (const k in s) if (!(k in fields) && !['template', 'narration', 'source', 'chapter', 'notes'].includes(k)) P.push(`${w}: field '${k}' is not used by ${s.template}`);
    for (const k in fields) if (fields[k] === 'text' && typeof s[k] === 'string' && s[k].length > 22) P.push(`${w}: ${k} '${s[k]}' over 22 characters`);
    const shown = new Set([...nums(s.narration || ''), ...nums((s.title || []).join(' '))]);
    for (const k in s) if (!['template', 'narration', 'source', 'chapter', 'title', 'notes', 'bg', 'hero', 'object'].includes(k)) nums(JSON.stringify(s[k])).forEach(x => shown.add(x));
    const bad = [...shown].filter(x => x > 10 && !claimN.has(x) && ![...claimN].some(c => Math.abs(x - c) <= 0.05 * c));
    if (bad.length) P.push(`${w}: number(s) ${bad.join(', ')} not in any claim (the real checker also counts number words like "fifty")`);
    const spoken = [...nums(s.narration || ''), ...nums((s.title || []).join(' '))];
    if (spoken.some(x => x > 10) && !s.source && !['hook', 'question', 'outro'].includes(s.template)) P.push(`${w}: shows a number, needs a short 'source'`);
  });
  const secs = words / 2.8 + 3.5;
  if (spec.format === 'long' && secs < 480) P.push(`long video: ${words} words is about ${Math.round(secs)} s at normal speed; aim for 1,250-1,450 words so it passes 8 minutes`);
  return P;
}

async function checkAll() {
  if (!load()) return;
  const L = S.mk.L, sp = specProblems(S.spec);
  log(sp.length ? `Spec: ${sp.length} problem(s)` : 'Spec: ok', sp.length ? 'bad' : 'ok');
  sp.forEach(p => log('  ' + p, 'bad'));
  let lp = 0, low = 0;
  for (let i = 0; i < S.spec.scenes.length; i++) {
    const d = S.tl.durs[i], probs = new Set();
    for (const f of [0.15, 0.3, 0.5, 0.7, 0.85, 0.95]) {
      const tl = Math.min(d * f, d - 0.05); draw(start(i) + tl);
      layoutProblems(measure(), L, tl).forEach(p => probs.add(p));
    }
    const m = S.spec.scenes[i].template === 'outro' ? 9 : await motion(i);
    S.res[i] = { probs: [...probs], motion: m };
    lp += probs.size; if (m < 1) low++;
    probs.forEach(p => log(`  scene ${i + 1}: ${p}`, 'bad'));
    if (m < 1) log(`  scene ${i + 1}: motion ${m.toFixed(2)} (needs 1 or more: keep something moving the whole scene)`, 'bad');
    list();
  }
  if (MK.MISSING.size) log(`Picture names not in this studio (fine if they are library emoji used by hook/question/outro): ${[...MK.MISSING].join(', ')}`);
  log(`Layout: ${lp} problem(s). Motion: ${low} scene(s) under 1.`, lp || low ? 'bad' : 'ok');
  show(S.scene);
}

$('scenes').addEventListener('click', e => { const li = e.target.closest('li'); if (li) show(+li.dataset.i); });
$('t').addEventListener('input', () => show(S.scene));
$('go').addEventListener('click', () => { if (load()) log('Loaded. Pick a scene, drag the slider, or run all checks.', 'ok'); });
$('check').addEventListener('click', checkAll);
$('fmt').addEventListener('change', () => S.spec && load());
$('ex').addEventListener('click', () => { $('pack').value = window.EXAMPLE_PACK; $('spec').value = window.EXAMPLE_SPEC; $('fmt').value = JSON.parse(window.EXAMPLE_SPEC).format || 'long'; load(); });
document.addEventListener('keydown', e => {
  if (!S.spec || e.target.tagName === 'TEXTAREA') return;
  if (e.key === 'ArrowDown') show(Math.min(S.scene + 1, S.spec.scenes.length - 1));
  if (e.key === 'ArrowUp') show(Math.max(S.scene - 1, 0));
});
let playing = null;
$('play').addEventListener('click', () => {
  if (playing) { cancelAnimationFrame(playing); playing = null; $('play').textContent = 'Play scene'; return; }
  const t0 = performance.now(), d = S.tl.durs[S.scene];
  $('play').textContent = 'Stop';
  const step = now => { const t = ((now - t0) / 1000) % d; $('t').value = t; show(S.scene); playing = requestAnimationFrame(step); };
  playing = requestAnimationFrame(step);
});
$('ex').click();
}
