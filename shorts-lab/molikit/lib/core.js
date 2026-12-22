// molikit core: easing, gradients, layouts (9:16 Shorts and 16:9 long videos), shared filters.
// Every lib file attaches to the global MK so the same code runs in Chromium and in node (catalog dump).
var MK = (typeof MK !== 'undefined') ? MK : {};
(function (MK) {
  const INK = '#3A1F14';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const eo = x => 1 - Math.pow(1 - x, 3);
  const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const eb = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const bob = (t, a = 6, f = 2.2, ph = 0) => a * Math.sin(t * f + ph);
  const tr = (x, y, s = 1, r = 0) => `translate(${x} ${y}) rotate(${r}) scale(${s})`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // deterministic pseudo random (same frame every render)
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---- gradients are registered on demand and written into <defs> by the page
  const DEFS = {};
  function rg(c0, c1, c2, cx = 0.38, cy = 0.32) {   // radial "glossy blob" gradient
    const id = 'r' + (c0 + c1 + c2 + cx + cy).replace(/[^0-9a-z]/gi, '');
    if (!DEFS[id]) DEFS[id] = `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.75"><stop offset="0" stop-color="${c0}"/><stop offset="0.6" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`;
    return `url(#${id})`;
  }
  function lg(c0, c1, x2 = 0, y2 = 1) {              // linear gradient
    const id = 'l' + (c0 + c1 + x2 + y2).replace(/[^0-9a-z]/gi, '');
    if (!DEFS[id]) DEFS[id] = `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`;
    return `url(#${id})`;
  }
  const STATIC_DEFS = `
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#5A2E14" flood-opacity="0.28"/></filter>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#3A1F14" flood-opacity="0.25"/></filter>
  <radialGradient id="glow" cx="0.2" cy="0.12" r="0.6"><stop offset="0" stop-color="#FFF" stop-opacity="0.85"/><stop offset="1" stop-color="#FFF" stop-opacity="0"/></radialGradient>
  <radialGradient id="burst" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.9"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
  <pattern id="tiles" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="none" stroke="#FFF" stroke-opacity="0.55" stroke-width="4"/></pattern>`;

  // ---- layouts. Scene art is drawn on a fixed STAGE (1080 x 860, origin top-left);
  // the layout places the stage and the text widgets for each output format.
  // safe: rectangles where text must not go (Shorts UI buttons, channel name bar).
  const LAYOUTS = {
    short: {
      name: 'short', W: 1080, H: 1920, stage: { x: 0, y: 420, s: 1 },
      pillY: 118, titleY: 300, titleMaxW: 900, titleSize: 96,
      caption: { x: 110, y: 1300, w: 780, size: 50, chars: 24 }, sourceY: 1282,
      moli: { x: 185, y: 1035, s: 1.05 }, irisY: 800,
      text: { x0: 40, x1: 1040, y0: 100, y1: 1500 },
      safe: [{ x: 900, y: 1000, w: 180, h: 920, why: 'Shorts like/comment buttons' },
             { x: 0, y: 1520, w: 1080, h: 400, why: 'Shorts channel name and title bar' }],
    },
    long: {
      name: 'long', W: 1920, H: 1080, stage: { x: 960 - 1080 * 0.68 / 2, y: 280, s: 0.68 },
      pillY: 34, titleY: 200, titleMaxW: 1500, titleSize: 78,
      caption: { x: 460, y: 880, w: 1000, size: 46, chars: 40 }, sourceY: 862,
      moli: { x: 330, y: 700, s: 0.95 }, irisY: 540,
      text: { x0: 40, x1: 1880, y0: 20, y1: 1060 },
      safe: [{ x: 0, y: 1010, w: 1920, h: 70, why: 'player progress bar' }],
    },
  };
  // stage -> screen point
  const toScreen = (L, x, y) => [L.stage.x + x * L.stage.s, L.stage.y + y * L.stage.s];

  // numbers people can read: 5000000 -> "5,000,000", years stay "1872"; a word unit gets a space ("5,000 follicles")
  function num(v, dec = 0) {
    const n = Number(v);
    if (!isFinite(n)) return String(v);
    const s = n.toFixed(dec);
    return Math.abs(n) >= 10000 ? Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s;
  }
  function unitSep(u) { return /^[A-Za-z]{3,}/.test(u || '') ? ' ' : ''; }
  Object.assign(MK, { num, unitSep, INK, clamp, seg, eo, eio, eb, lerp, bob, tr, esc, rnd, rg, lg, DEFS, STATIC_DEFS, LAYOUTS, toScreen });
})(MK);
if (typeof module !== 'undefined') module.exports = MK;
