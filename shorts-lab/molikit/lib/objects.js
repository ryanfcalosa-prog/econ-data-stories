// Objects: hand-drawn molikit pieces (onion, gas puff, chemical blobs, knife, ...) plus ~1,100
// Microsoft Fluent Emoji (MIT) turned into Molipedia "stickers": dark outline, soft shadow, our face.
// obj(name, x, y, size, o) draws any object centred at (x, y), size = height in px.
//   o = {t, mood, look, ph, label, squash, rot, face: false to hide the face, alpha}
(function (MK) {
  const { INK, rg, bob, clamp, eb, esc } = MK;

  // ---------------- native drawings (local box: centred, ~500 px tall unless noted)
  function onionBody(t) {
    return `<g transform="translate(-540 -706)">
    <g stroke="#E8D3B0" stroke-width="6" stroke-linecap="round" fill="none"><path d="M520,955 q-10,25 -28,35"/><path d="M540,958 q0,28 -4,40"/><path d="M560,955 q12,25 30,33"/></g>
    <path d="M540,455 C585,540 725,590 748,720 C772,865 660,958 540,958 C420,958 308,865 332,720 C355,590 495,540 540,455 Z" fill="${rg('#FCD98A', '#F2B254', '#C9732A')}" stroke="#6B3A1E" stroke-width="8" stroke-linejoin="round"/>
    <g fill="none" stroke="#C26F26" stroke-width="5" stroke-linecap="round" opacity="0.55"><path d="M540,470 C505,600 420,700 440,900"/><path d="M540,470 C575,600 660,700 640,900"/><path d="M540,470 C470,620 360,700 380,860" opacity="0.6"/><path d="M540,470 C610,620 720,700 700,860" opacity="0.6"/></g>
    <ellipse cx="425" cy="660" rx="38" ry="80" fill="#FFF" opacity="0.35" transform="rotate(25 425 660)"/>
    <path d="M528,470 C530,430 525,410 512,392 C532,398 548,418 552,470 Z" fill="#C98A4B" stroke="#6B3A1E" stroke-width="6" stroke-linejoin="round"/>
    <path transform="rotate(${4 * Math.sin(t * 2.5)} 550 450)" d="M546,440 C560,380 610,360 640,372 C612,392 584,420 560,462 Z" fill="#8CCB5E" stroke="#3E6B23" stroke-width="6" stroke-linejoin="round"/></g>`;
  }
  function puffBody(t, ph, col) {
    const c = col || ['#F2FFB8', '#C6EA63', '#8DBF35', '#5F8A1E'];
    return `<g transform="scale(2.6)"><path d="M-70,30 C-100,30 -100,-20 -68,-22 C-70,-60 -20,-75 0,-48 C15,-80 70,-70 66,-28 C100,-26 100,30 68,32 C60,60 -50,62 -70,30 Z" fill="${rg(c[0], c[1], c[2])}" stroke="${c[3]}" stroke-width="7" stroke-linejoin="round"/>
    <ellipse cx="-30" cy="-38" rx="22" ry="10" fill="#FFF" opacity="0.55" transform="rotate(-20 -30 -38)"/></g>`;
  }
  const BLOB = {   // chemical / particle colours: [light, mid, dark, outline]
    yellow: ['#FFF7A8', '#FFD93D', '#E3A400', '#B07F00'], pink: ['#FFD0E6', '#FF7EB6', '#D9488C', '#A3306A'],
    blue: ['#D8E8FF', '#7FA8FF', '#4A6FD9', '#2F4DA8'], orange: ['#FFE0B8', '#FF9F4A', '#E06A12', '#B0500A'],
    green: ['#E9FFC8', '#8FE06A', '#4BAF3A', '#2F7A22'], purple: ['#EBD8FF', '#B48CFF', '#7C4FE0', '#5530A8'],
    red: ['#FFD0CC', '#FF6B5E', '#D93A2E', '#9E2218'], white: ['#FFFFFF', '#F1F4F8', '#C9D2DD', '#7D8794'],
    brown: ['#F2D2B0', '#C68B59', '#8F5B33', '#5E3A1E'], teal: ['#CFFFF6', '#5FE0C8', '#21A890', '#13705F'],
  };
  function blobBody(col) {
    const c = BLOB[col] || BLOB.yellow;
    return `<circle r="230" fill="${rg(c[0], c[1], c[2])}" stroke="${c[3]}" stroke-width="22"/>
    <ellipse cx="-80" cy="-105" rx="64" ry="32" fill="#FFF" opacity="0.6" transform="rotate(-25 -80 -105)"/>`;
  }
  function knifeBody(dull) {   // tip at left, ~500 wide, 90 tall: drawn at scale so size = length/5
    const bl = dull ? MK.lg('#C9CED4', '#8C949E', 1, 1) : MK.lg('#FFFFFF', '#A9B3BF', 1, 1);
    return `<g transform="translate(-257 31)"><path d="M0,0 C40,-40 120,-62 300,-62 L300,0 C200,8 90,10 0,0 Z" fill="${bl}" stroke="#5B6470" stroke-width="6" stroke-linejoin="round"/>
    ${dull ? `<path d="M10,2 l25,6 l25,-5 l25,7 l25,-6 l25,6 l25,-5 l25,6 l25,-4" fill="none" stroke="#6E7680" stroke-width="5"/>` : `<path d="M30,-30 C80,-52 160,-52 290,-52" fill="none" stroke="#FFF" stroke-width="6" stroke-linecap="round" opacity="0.9"/>`}
    <rect x="294" y="-76" width="24" height="90" rx="8" fill="#8E98A4" stroke="#5B6470" stroke-width="5"/>
    <rect x="314" y="-64" width="200" height="66" rx="30" fill="${MK.lg('#8A4F2E', '#7A4327', 1, 0)}" stroke="#4A2614" stroke-width="6"/>
    <circle cx="360" cy="-31" r="8" fill="#E8D3B0"/><circle cx="410" cy="-31" r="8" fill="#E8D3B0"/><circle cx="460" cy="-31" r="8" fill="#E8D3B0"/></g>`;
  }
  // name -> {draw(t, o) svg in a box of height h, face: [x, y, scale] in that box or null, h, desc}
  const NATIVE = {
    onion: { h: 520, face: [0, 0, 1], desc: 'yellow onion (hand drawn hero)', draw: t => onionBody(t), skin: '#F2B254' },
    gas: { h: 300, face: [0, 10, 0.62], desc: 'puff of gas / smell / vapour (green)', draw: (t, o) => puffBody(t, o.ph) , skin: '#C6EA63' },
    steam: { h: 300, face: [0, 10, 0.62], desc: 'puff of steam / cloud of vapour (white)', draw: (t, o) => puffBody(t, o.ph, ['#FFFFFF', '#F1F4F8', '#C9D2DD', '#7D8794']), skin: '#F1F4F8' },
    knife: { h: 100, face: null, w: 520, desc: 'sharp kitchen knife (tip points left)', draw: () => knifeBody(false) },
    dull_knife: { h: 100, face: null, w: 520, desc: 'dull, chipped knife', draw: () => knifeBody(true) },
  };
  for (const c of Object.keys(BLOB))
    NATIVE['blob_' + c] = { h: 500, face: [0, 0, 1.05], desc: `round ${c} particle with a face: use for any molecule, chemical, enzyme, cell, germ or atom (give it a label)`, draw: () => blobBody(c), skin: BLOB[c][1] };

  // ---------------- Fluent emoji stickers. Symbols are injected by the renderer (window.SYMBOLS)
  const FACEPOS = {};   // name -> {cx, cy, s} measured from the picture (0..1 of the view box)
  const has = n => !!(NATIVE[n] || (MK.PACK && MK.PACK[n]));
  // body parts that read wrong with a face on them (a face on a tongue or a lung looks like a creature)
  const FACELESS = new Set(['tongue', 'mouth', 'lungs', 'anatomical_heart', 'tooth', 'bone', 'nose', 'ear', 'ear_with_hearing_aid', 'foot', 'leg', 'footprints']);
  const ownFace = n => FACELESS.has(n) || !!(MK.PACK && MK.PACK[n] && MK.PACK[n].face);

  function obj(name, x, y, size, o = {}) {
    const t = o.t || 0, ph = o.ph || 0;
    const sq = o.squash === false ? 1 : 1 + 0.035 * Math.sin(t * 3.2 + ph);
    const rot = (o.rot || 0) + (o.wobble === false ? 0 : 2.5 * Math.sin(t * 1.9 + ph));
    const alpha = o.alpha === undefined ? 1 : o.alpha;
    let inner, faceSvg = '';
    const N = NATIVE[name];
    if (N) {
      const s = size / Math.max(N.h, N.w || 0);
      inner = `<g transform="scale(${s})">${N.draw(t, o)}</g>`;
      if (N.face && o.face !== false && !(MK.NOFACE && !o.forceFace)) faceSvg = `<g transform="scale(${s}) translate(${N.face[0]} ${N.face[1]}) scale(${N.face[2]})">${MK.face(o.mood || 'smile', t + ph, { look: o.look, skin: N.skin })}</g>`;
    } else if (MK.PACK && MK.PACK[name]) {
      inner = `<use href="#sym_${name}" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"/>`;
      const fp = FACEPOS[name] || { cx: 0.5, cy: 0.55, s: 0.6 };
      if (!ownFace(name) && o.face !== false && !(MK.NOFACE && !o.forceFace)) {
        const fs = size * fp.s * 0.95 / 230;
        faceSvg = `<g transform="translate(${(fp.cx - 0.5) * size} ${(fp.cy - 0.5) * size}) scale(${fs})">${MK.face(o.mood || 'smile', t + ph, { look: o.look, skin: '#DDD' })}</g>`;
      }
    } else {
      // never invent art: a visible placeholder, and the spec checker refuses it before rendering
      inner = `<rect x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" rx="${size / 6}" fill="#FFF" stroke="#E0464E" stroke-width="8" stroke-dasharray="20 12"/><text y="${size * 0.12}" text-anchor="middle" font-weight="900" font-size="${size * 0.4}" fill="#E0464E">?</text>`;
      (MK.MISSING = MK.MISSING || new Set()).add(name);
    }
    let lab = '';
    if (o.label) {
      const w = 60 + o.label.length * 17;
      lab = `<g filter="url(#soft)" transform="translate(0 ${size / 2 + 26})"><rect x="${-w / 2}" y="-29" width="${w}" height="58" rx="29" fill="#FFF" stroke="${INK}" stroke-width="5"/><text y="11" text-anchor="middle" font-weight="800" font-size="30" fill="${INK}" data-k="label">${esc(o.label)}</text></g>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${alpha}"><g transform="scale(${sq} ${1 / sq})"><g filter="url(#${N ? 'shadow' : 'stk'})">${inner}</g>${faceSvg}</g>${lab}</g>`;
  }
  MK.DEFS.stk = `<filter id="stk" x="-25%" y="-25%" width="150%" height="150%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/>
    <feFlood flood-color="${INK}"/><feComposite in2="d" operator="in" result="ol"/>
    <feGaussianBlur in="d" stdDeviation="10" result="b"/><feOffset in="b" dy="10" result="bo"/>
    <feFlood flood-color="#5A2E14" flood-opacity="0.28"/><feComposite in2="bo" operator="in" result="sh"/>
    <feMerge><feMergeNode in="sh"/><feMergeNode in="ol"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

  // measure where the face goes on each emoji: centroid of the solid part, scale from its area
  async function measureFaces(names) {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const g = c.getContext('2d', { willReadFrequently: true });
    for (const n of names) {
      const p = MK.PACK[n];
      if (!p || p.face) continue;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${p.vb}" width="96" height="96">${p.body}</svg>`;
      const img = new Image();
      await new Promise(r => { img.onload = r; img.onerror = r; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
      g.clearRect(0, 0, 96, 96); g.drawImage(img, 0, 0, 96, 96);
      const d = g.getImageData(0, 0, 96, 96).data;
      // erode thin parts (steam, sticks, leaves): keep pixels whose 5x5 neighbourhood is solid
      const A = (x, y) => (x < 0 || y < 0 || x > 95 || y > 95) ? 0 : d[(y * 96 + x) * 4 + 3];
      let sx = 0, sy = 0, m = 0;
      for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) {
        if (A(x, y) < 200) continue;
        let ok = true;
        for (let dy = -4; dy <= 4 && ok; dy += 2) for (let dx = -4; dx <= 4 && ok; dx += 2) if (A(x + dx, y + dy) < 200) ok = false;
        if (ok) { sx += x; sy += y; m++; }
      }
      if (m < 30) { FACEPOS[n] = { cx: 0.5, cy: 0.55, s: 0.35 }; continue; }
      FACEPOS[n] = { cx: sx / m / 96, cy: sy / m / 96 + 0.03, s: clamp(Math.sqrt(m / (96 * 96)) * 0.95, 0.28, 0.75) };
    }
  }
  Object.assign(MK, { obj, NATIVE, BLOB, FACEPOS, has, ownFace, measureFaces });
})(MK);
