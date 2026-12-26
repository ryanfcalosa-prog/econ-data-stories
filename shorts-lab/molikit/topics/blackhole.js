// Topic pack: what if you fell into a black hole (a countdown along the fall, based on NASA's simulation). Wide
// scenes (1760 x 600), drawn large for phones, one label at most: the black hole and its glowing disk, a cartoon
// astronaut falling, clocks that drift apart, squeezing a planet down, size comparisons, and telescopes.
//   templates: bh_hole, bh_fall, bh_clock, bh_squeeze, bh_scale, bh_scope
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, rnd, esc, rg, lg } = MK;
  const WS = { w: 1760, h: 600 };
  function wide(L, inner) {
    if (L.name === 'long') return MK.wideCam ? MK.wideCam(inner) : `<g transform="translate(80 262)">${inner}</g>`;
    const s = MK.PANSCALE || 0.86, view = L.W / s, room = WS.w - view, tl = MK.SCENE_TL || 0;
    const pan = MK.PANFIX !== null && MK.PANFIX !== undefined ? (room > 0 ? clamp(MK.PANFIX) * room + 40 * Math.sin(tl * 1.1) : room / 2 + 45 * Math.sin(tl * 1.1))
      : room * eio(clamp((MK.SCENE_K || 0) * 1.25 - 0.1));
    const y = 520 + (0.86 - s) * WS.h / 2;
    const zs = MK.PANFIX !== null && MK.PANFIX !== undefined ? s * (1 + 0.03 * Math.sin(tl * 1.4)) : s;
    return `<g data-pan="1" transform="translate(0 ${y}) scale(${zs}) translate(${-pan} 0)">${inner}</g>`;
  }
  const lab = (x, y, text, k = 1, col = INK, size = 30) => {
    if (k <= 0 || !text || !String(text).trim()) return '';
    const w = 56 + MK.textW(text, size, 900) * 1.02;
    return `<g transform="translate(${x} ${y}) scale(${eb(clamp(k))})" filter="url(#soft)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 2}" rx="${size}" fill="#FFF" stroke="${col}" stroke-width="5"/><text y="${size * 0.36}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  };
  const big = (x, y, text, size = 80, col = '#FF8A1F') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" stroke="${INK}" stroke-width="${size / 9}" paint-order="stroke" data-k="widget">${esc(text)}</text>`;
  const small = (x, y, text, size = 30, col = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const T = MK.TEMPLATES;
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'kitchen', stage: '', over: wide(L, s) + MK.title(L, p.title, seg(tl, 0.1, 0.45)) });
  const F = { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' };

  // --- shared drawings (bh prefix)
  const BH_O = '#FF922B', BH_Y = '#FFD43B', BH_P = '#9775FA', BH_B = '#4DABF7', BH_R = '#FA5252', BH_N = '#0B0B1A', BH_S = '#ADB5BD';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const space = `<rect x="0" y="0" width="1760" height="600" fill="${BH_N}"/>`;
  const stars = (t, n = 40) => { let g = ''; for (let i = 0; i < n; i++) g += `<circle cx="${60 + rnd(i) * 1640 + 10 * Math.sin(t * 0.5 + i)}" cy="${60 + rnd(i + 40) * 480}" r="${1.5 + 2.5 * rnd(i + 5)}" fill="#FFF" opacity="${0.3 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))}"/>`; return g; };
  const hole = (x, y, r, t) => { let g = `<ellipse cx="${x}" cy="${y}" rx="${r * 2.4}" ry="${r * 0.55}" fill="none" stroke="${BH_O}" stroke-width="${r * 0.3}" opacity="0.9" transform="rotate(${-8 + 3 * Math.sin(t)} ${x} ${y})"/>`; g += `<circle cx="${x}" cy="${y}" r="${r * (1.25 + 0.2 * Math.sin(t * 3))}" fill="none" stroke="${BH_Y}" stroke-width="${6 + 3 * Math.sin(t * 3)}" opacity="0.8"/><circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`; g += `<path d="M${x - r * 2.4},${y} A${r * 2.4},${r * 0.55} 0 0 0 ${x + r * 2.4},${y}" fill="none" stroke="${BH_O}" stroke-width="${r * 0.3}" opacity="0.95" transform="rotate(${-8 + 3 * Math.sin(t)} ${x} ${y})"/>`; for (let i = 0; i < 6; i++) { const a = t * 2 + i; g += `<circle cx="${x + r * 2.2 * Math.cos(a)}" cy="${y + r * 0.5 * Math.sin(a)}" r="${4 + 3 * rnd(i)}" fill="#FFF" opacity="0.8"/>`; } return g; };
  const naut = (x, y, s = 1, sx = 1, sy = 1, col = '#FFF') => `<g transform="translate(${x} ${y}) scale(${s * sx} ${s * sy})"><circle cx="0" cy="-40" r="24" fill="${col}" stroke="${INK}" stroke-width="4"/><circle cx="6" cy="-42" r="12" fill="${BH_B}"/><rect x="-22" y="-16" width="44" height="52" rx="14" fill="${col}" stroke="${INK}" stroke-width="4"/><rect x="-22" y="34" width="16" height="30" rx="6" fill="${col}" stroke="${INK}" stroke-width="4"/><rect x="6" y="34" width="16" height="30" rx="6" fill="${col}" stroke="${INK}" stroke-width="4"/></g>`;
  const bigf = (x, y, txt, mx, col) => big(x, y, txt, Math.min(mx, (2 * Math.min(x - 90, 1650 - x)) / (0.56 * String(txt).length)), col);
  const clock = (x, y, r, a, col = BH_Y) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF" stroke="${INK}" stroke-width="7"/><line x1="${x}" y1="${y}" x2="${x + r * 0.8 * Math.sin(a)}" y2="${y - r * 0.8 * Math.cos(a)}" stroke="${col === BH_Y ? INK : col}" stroke-width="10" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="10" fill="${INK}"/>`;

  // ================================================================ bh_hole
  T.bh_hole = {
    custom: true,
    desc: 'Black hole: the black hole itself. Default: a black disk with a bright orange disk of gas wrapped around it, a thin yellow ring hugging its edge, and specks of gas swirling round. mode photon: thin glowing rings of light pulse just outside the dark center while the starfield bends around it. mode horizon: a dashed circle marks the boundary of no return around the black disk, with an arrow that goes in and never comes back. mode shadow: a blurry orange ring around a dark center, like the real telescope picture, gently shimmering.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'disk'; let s = space + g0(t) + stars(t);
      if (m === 'shadow') { for (let i = 0; i < 4; i++) s += `<circle cx="880" cy="300" r="${150 + i * 18 + 6 * Math.sin(t * 2 + i)}" fill="none" stroke="${BH_O}" stroke-width="${36 - i * 8}" opacity="${0.5 - i * 0.1}"/>`; s += `<circle cx="880" cy="300" r="${110 + 6 * Math.sin(t * 3)}" fill="#000"/><circle cx="${880 + 120 * Math.cos(t)}" cy="${300 + 120 * Math.sin(t)}" r="30" fill="${BH_Y}" opacity="0.4"/>`; }
      else if (m === 'photon') { s += `<circle cx="880" cy="300" r="120" fill="#000"/>`; for (let i = 0; i < 3; i++) s += `<circle cx="880" cy="300" r="${135 + i * 22 + 8 * Math.sin(t * 3 + i)}" fill="none" stroke="${i === 1 ? BH_Y : '#FFF'}" stroke-width="${6 - i}" opacity="${0.9 - i * 0.2}"/>`; for (let i = 0; i < 10; i++) { const a = t * 0.5 + i * 0.63; s += `<path d="M${880 + 420 * Math.cos(a)},${300 + 250 * Math.sin(a)} Q${880 + 240 * Math.cos(a + 0.4)},${300 + 140 * Math.sin(a + 0.4)} ${880 + 200 * Math.cos(a + 0.9)},${300 + 120 * Math.sin(a + 0.9)}" fill="none" stroke="#FFF" stroke-width="3" opacity="0.5"/>`; } }
      else { s += hole(880, 300, 110, t); if (m === 'horizon') { s += `<circle cx="880" cy="300" r="${165 + 8 * Math.sin(t * 2)}" fill="none" stroke="#FFF" stroke-width="6" stroke-dasharray="18 12"/>`; const k = (t * 0.5) % 1; s += `<line x1="${1400 - 420 * k}" y1="${120 + 150 * k}" x2="${1460 - 420 * k}" y2="${100 + 150 * k}" stroke="${BH_R}" stroke-width="12" stroke-linecap="round" opacity="${1 - k * 0.6}"/>`; } }
      if (p.b) s += bigf(1340, 470, p.b, 70, BH_Y); const def = { disk: 'a black hole', photon: 'bent light', horizon: 'point of no return', shadow: 'the real picture' }[m];
      s += '</g>' + (p.b ? '' : L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), BH_O));
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ bh_fall
  T.bh_fall = {
    custom: true,
    desc: 'Black hole: a cartoon astronaut (never hurt or shown in pain) and the fall. Default: the astronaut drifts toward a black hole on the right, getting smaller, while the glowing disk swirls. mode stretch: the astronaut is drawn tall and thin like a noodle as arrows pull the head and feet apart (a cartoon of stretching, no injury). mode freeze: on the left a friend watches through a window; on the right the falling astronaut slows down, turns red and fades near the edge without ever crossing. mode safe: a calm astronaut floats past a dashed boundary line with a thumbs-up, nothing changing as they cross.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'fall'; let s = space + g0(t) + stars(t, 30);
      if (m === 'stretch') { const k = 1 + 1.2 * (0.5 + 0.5 * Math.sin(t * 1.2)); s += hole(1450, 300, 70, t) + naut(880, 300, 1.6, 1 / Math.sqrt(k), k) + `<path d="M880,${300 - 120 * k} l0,-50 m-16,16 l16,-16 l16,16 M880,${300 + 110 * k} l0,50 m-16,-16 l16,16 l16,-16" stroke="${BH_Y}" stroke-width="8" fill="none"/>`; }
      else if (m === 'freeze') { s += hole(1350, 300, 90, t) + `<rect x="160" y="160" width="360" height="280" rx="20" fill="#1C2541" stroke="${BH_S}" stroke-width="8"/>` + naut(340, 380, 1.4, 1, 1, '#E9ECEF'); const k = 1 - Math.exp(-((t * 0.3) % 1) * 4), x = 700 + 400 * k; s += naut(x, 300, 1.4 - 0.4 * k, 1, 1, k > 0.7 ? '#FFC9C9' : '#FFF') + `<circle cx="${x}" cy="300" r="${40 + 30 * Math.sin(t * 3)}" fill="${BH_R}" opacity="${0.4 * k}"/>`; }
      else if (m === 'safe') { const x = 400 + ((t * 120) % 960); s += `<line x1="880" y1="60" x2="880" y2="540" stroke="#FFF" stroke-width="6" stroke-dasharray="20 14"/>` + naut(x, 300, 1.8) + `<path d="M${x + 40},250 l0,-30" stroke="${BH_Y}" stroke-width="12" stroke-linecap="round"/>` + `<circle cx="880" cy="300" r="${60 + 40 * Math.sin(t * 2)}" fill="${BH_P}" opacity="0.18"/>`; }
      else { const k = (t * 0.2) % 1; s += hole(1350, 300, 110, t) + naut(500 + 650 * k, 300 + 40 * Math.sin(t * 2), 1.8 - 1.2 * k) + `<circle cx="880" cy="300" r="${70 + 40 * Math.sin(t * 2.5)}" fill="${BH_O}" opacity="0.15"/>`; }
      const def = { fall: 'falling in', stretch: 'spaghettification', freeze: 'frozen at the edge', safe: 'crossing calmly' }[m];
      s += '</g>' + L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), BH_Y);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ bh_clock
  T.bh_clock = {
    custom: true,
    desc: 'Black hole: time. Default: two clocks side by side, the left one far from the black hole ticking at a normal pace, the right one beside the black hole ticking slowly. mode countdown: one big countdown clock with its hand racing, the big figure (field b) beside it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'two'; let s = space + g0(t) + stars(t, 25);
      if (m === 'countdown') { s += clock(700, 300, 210, -t * 3, BH_R) + `<circle cx="700" cy="300" r="${230 + 20 * Math.sin(t * 4)}" fill="none" stroke="${BH_R}" stroke-width="8" opacity="0.6"/>`; if (p.b) s += bigf(1340, 340, p.b, 100, BH_Y); }
      else { s += clock(520, 300, 170, t * 2.5) + hole(1350, 300, 60, t) + clock(1080, 300, 170, t * 0.6, BH_P) + `<circle cx="880" cy="300" r="${60 + 40 * Math.sin(t * 2)}" fill="${BH_P}" opacity="0.2"/>`; }
      const def = { two: 'time slows near it', countdown: 'the countdown' }[m];
      s += '</g>' + (p.b ? '' : L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), BH_P));
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ bh_squeeze
  T.bh_squeeze = {
    custom: true,
    desc: 'Black hole: squeezing things down. mode earth (default): a big blue Earth shrinks smaller and smaller until it is a tiny marble, then grows back; field b is the big figure. mode sun: the same with the yellow Sun shrinking to a tiny dot. mode escape: a rocket blasts up off a planet against a dial showing its speed, then a ray of light tries to leave a black hole and bends back.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'earth'; let s = space + g0(t) + stars(t, 30);
      if (m === 'escape') { const k = (t * 0.4) % 1; s += `<circle cx="600" cy="640" r="260" fill="${BH_B}" stroke="${INK}" stroke-width="6"/><g transform="translate(600 ${420 - 360 * k})"><path d="M0,-50 L22,0 L22,40 L-22,40 L-22,0 Z" fill="#FFF" stroke="${INK}" stroke-width="5"/><path d="M-12,40 L0,${70 + 20 * Math.sin(t * 20)} L12,40 Z" fill="${BH_O}"/></g>` + hole(1300, 300, 60, t) + `<path d="M1300,300 Q${1300 + 200 * k},${120} ${1300 + 60 * Math.cos(t)},${300 - 60}" fill="none" stroke="${BH_Y}" stroke-width="6"/>`; }
      else { const sc = 0.08 + 0.92 * (0.5 + 0.5 * Math.cos(t * 0.9)), col = m === 'sun' ? BH_Y : BH_B; s += `<circle cx="760" cy="300" r="${220 * sc}" fill="${col}" stroke="${INK}" stroke-width="${3 + 4 * sc}"/>` + (m === 'earth' ? `<ellipse cx="${740 + 40 * sc}" cy="${280}" rx="${80 * sc}" ry="${40 * sc}" fill="#69DB7C"/>` : '') + `<circle cx="760" cy="300" r="${240}" fill="none" stroke="#FFF" stroke-width="4" stroke-dasharray="12 10" opacity="0.5"/>`; if (p.b) s += bigf(1320, 340, p.b, 100, '#FFF'); }
      const def = { earth: 'squeeze the Earth', sun: 'squeeze the Sun', escape: 'escape speed' }[m];
      s += '</g>' + (p.b ? '' : L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), BH_B));
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ bh_scale
  T.bh_scale = {
    custom: true,
    desc: 'Black hole: sizes and distances. mode types (default): three black holes side by side, a tiny one, a medium one and a huge one, each with its glowing ring. mode mass: a big black circle grows on the left while a row of small suns lines up beside it, with the big figure (field b). mode distance: Earth on the left and a black hole far to the right with a long dashed line between them and light pulses traveling along it, with the big figure (field b).',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'types'; let s = space + g0(t) + stars(t, 30);
      if (m === 'mass') { const k = 0.6 + 0.4 * Math.sin(t * 0.8); s += hole(330, 300, 90 * k, t); for (let i = 0; i < 5; i++) s += `<circle cx="${570 + i * 58}" cy="${300 + 14 * Math.sin(t * 3 + i)}" r="22" fill="${BH_Y}" stroke="${INK}" stroke-width="3"/>`; if (p.b) s += bigf(1240, 340, p.b, 90, BH_Y); }
      else if (m === 'distance') { s += `<circle cx="220" cy="300" r="60" fill="${BH_B}" stroke="${INK}" stroke-width="5"/>` + hole(1560, 300, 40, t) + `<line x1="290" y1="300" x2="1460" y2="300" stroke="#FFF" stroke-width="4" stroke-dasharray="14 12"/>`; for (let i = 0; i < 4; i++) { const x = 1460 - ((t * 300 + i * 300) % 1170); s += `<circle cx="${x}" cy="300" r="14" fill="${BH_Y}"/>`; } if (p.b) s += bigf(880, 470, p.b, 80, BH_Y); }
      else { [[400, 30], [880, 70], [1340, 120]].forEach(([x, r], i) => { s += hole(x, 320 + 10 * Math.sin(t * 2 + i), r, t + i); }); }
      const def = { types: 'three main types', mass: 'heavy', distance: 'very far away' }[m];
      s += '</g>' + (p.b ? '' : L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), BH_O));
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ bh_scope
  T.bh_scope = {
    custom: true,
    desc: 'Black hole: how we study them. mode dishes (default): a globe with radio dishes dotted around it, linked by glowing lines into one Earth-sized telescope, pulses running along the links. mode computer: rows of supercomputer cabinets with blinking lights while a small black hole picture builds up on a screen. mode orbit: stars swing around an invisible center in tight loops, revealing something unseen there.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'dishes'; let s = space + g0(t) + stars(t, 25);
      if (m === 'computer') { for (let c = 0; c < 6; c++) { s += `<rect x="${260 + c * 130}" y="160" width="100" height="320" rx="8" fill="#343A40" stroke="${INK}" stroke-width="4"/>`; for (let r = 0; r < 10; r++) s += `<circle cx="${290 + c * 130 + (r % 2) * 40}" cy="${185 + r * 30}" r="7" fill="${Math.sin(t * 6 + c * 3 + r) > 0 ? '#69DB7C' : '#495057'}"/>`; } const k = (t * 0.3) % 1; s += `<rect x="1100" y="160" width="420" height="300" rx="16" fill="#000" stroke="${BH_S}" stroke-width="8"/>` + `<g opacity="${k}">` + hole(1310, 310, 50, t) + '</g>'; }
      else if (m === 'orbit') { for (let i = 0; i < 5; i++) { const a = t * (1.5 - i * 0.2) + i, rx = 100 + i * 60, ry = 40 + i * 30; s += `<ellipse cx="880" cy="300" rx="${rx}" ry="${ry}" fill="none" stroke="#FFF" stroke-width="2" opacity="0.3" transform="rotate(${i * 30} 880 300)"/><g transform="rotate(${i * 30} 880 300)"><circle cx="${880 + rx * Math.cos(a)}" cy="${300 + ry * Math.sin(a)}" r="12" fill="${BH_Y}"/></g>`; } s += `<circle cx="880" cy="300" r="${60 + 55 * Math.sin(t * 2.5)}" fill="${BH_P}" opacity="0.4"/><circle cx="880" cy="300" r="10" fill="#000" stroke="${BH_P}" stroke-width="3"/>`; }
      else { s += `<circle cx="880" cy="300" r="230" fill="${BH_B}" stroke="${INK}" stroke-width="6"/><ellipse cx="820" cy="260" rx="90" ry="60" fill="#69DB7C"/><ellipse cx="980" cy="370" rx="70" ry="50" fill="#69DB7C"/>`; const pts = []; for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 0.2; pts.push([880 + 230 * Math.cos(a), 300 + 230 * Math.sin(a)]); } pts.forEach(([x, y], i) => { const [x2, y2] = pts[(i + 3) % 8]; s += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${BH_Y}" stroke-width="3" opacity="0.6"/>`; const k = (t * 0.8 + i / 8) % 1; s += `<circle cx="${x + (x2 - x) * k}" cy="${y + (y2 - y) * k}" r="7" fill="#FFF"/><path d="M${x - 16},${y} a16,16 0 0 0 32,0 Z" fill="#E9ECEF" stroke="${INK}" stroke-width="3"/>`; }); }
      const def = { dishes: 'an Earth-sized telescope', computer: 'a supercomputer', orbit: 'stars give it away' }[m];
      s += '</g>' + L1(400, 112, p.a || def, seg(tl, 0.6, 1.1), BH_B);
      return out(p, s, tl, L, 'space');
    },
  };
})(MK);
