// Topic pack: thermos (vacuum flask). Wide scenes (1760 x 600): an open cup vs a flask, the three ways heat
// moves, the flask cut open, atoms across the gap (air vs vacuum), the mirror wall, the leaky stopper and lid,
// glass vs steel liners and hours in bars.
//   templates: th_cool, th_ways, th_flask, th_atoms, th_mirror, th_leak, th_steel, th_bars
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, rnd, esc, rg, lg } = MK;
  const WS = { w: 1760, h: 600 };
  function wide(L, inner) {
    if (L.name === 'long') return MK.wideCam ? MK.wideCam(inner) : `<g transform="translate(80 262)">${inner}</g>`;
    const s = MK.PANSCALE || 0.86, view = L.W / s, room = WS.w - view, tl = MK.SCENE_TL || 0;
    const pan = MK.PANFIX !== null && MK.PANFIX !== undefined ? (room > 0 ? clamp(MK.PANFIX + Math.min(0.08, 60 / room) * Math.sin(tl * 1.1)) * room : room / 2 + 45 * Math.sin(tl * 1.1))
      : room * eio(clamp((MK.SCENE_K || 0) * 1.25 - 0.1));
    const y = 520 + (0.86 - s) * WS.h / 2;
    const zs = MK.PANFIX !== null && MK.PANFIX !== undefined ? s * (1 + 0.03 * Math.sin(tl * 1.4)) : s;
    return `<g data-pan="1" transform="translate(0 ${y}) scale(${zs}) translate(${-pan} 0)">${inner}</g>`;
  }
  const lab = (x, y, text, k = 1, col = INK, size = 30) => {
    if (k <= 0 || !text || !String(text).trim()) return '';
    const w = 44 + MK.textW(text, size, 800) * 0.92;
    return `<g transform="translate(${x} ${y}) scale(${eb(clamp(k))})" filter="url(#soft)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 2}" rx="${size}" fill="#FFF" stroke="${col}" stroke-width="5"/><text y="${size * 0.36}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  };
  const big = (x, y, text, size = 80, col = '#FF8A1F') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" stroke="${INK}" stroke-width="${size / 9}" paint-order="stroke" data-k="widget">${esc(text)}</text>`;
  const small = (x, y, text, size = 30, col = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const T = MK.TEMPLATES;
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'kitchen', stage: '', over: wide(L, s) + MK.title(L, p.title, seg(tl, 0.1, 0.45)) });
  const F = { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' };

  // --- shared drawings (th prefix)
  const TH_HOT = '#E8590C', TH_COLD = '#4DABF7', TH_SIL = '#CED4DA', TH_STEEL = '#868E96', TH_RED = '#E0464E', TH_GOLD = '#F2C14E';
  const thDrift = (t, n = 14) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 131 + t * 160) % 1560), y = 110 + (i * 47) % 380 + 30 * Math.sin(t * 1.8 + i); g += `<circle cx="${x}" cy="${y}" r="${42 + 18 * rnd(i) + 10 * Math.sin(t * 2.5 + i)}" fill="#FFFFFF" opacity="0.75"/>`; } return g; };
  const steam = (x, y, t, n = 3, s = 1) => { let g = ''; for (let i = 0; i < n; i++) { const q = (t * 0.6 + i / n) % 1; g += `<path d="M${x + (i - 1) * 26 * s},${y - q * 90 * s} q${14 * s},${-18 * s} 0,${-36 * s} q${-14 * s},${-18 * s} 0,${-36 * s}" stroke="#FFFFFF" stroke-width="${8 * s}" fill="none" stroke-linecap="round" opacity="${0.9 * (1 - q)}"/>`; } return g; };
  const ice = (x, y, t, n = 3) => { let g = ''; for (let i = 0; i < n; i++) g += `<rect x="${x - 50 + i * 36 + 4 * Math.sin(t * 2 + i)}" y="${y + 6 * Math.sin(t * 1.6 + i * 2)}" width="30" height="30" rx="6" fill="#E7F5FF" stroke="${TH_COLD}" stroke-width="4" transform="rotate(${15 * Math.sin(t + i)} ${x - 35 + i * 36} ${y + 15})"/>`; return g; };
  const wave = (x0, y0, x1, y1, ph, col, sw = 6) => { const dx = x1 - x0, dy = y1 - y0, L2 = Math.hypot(dx, dy), ux = dx / L2, uy = dy / L2; let d = ''; for (let i = 0; i <= 24; i++) { const s = i / 24, o = 12 * Math.sin(s * 14 + ph); d += (i ? 'L' : 'M') + (x0 + dx * s - uy * o).toFixed(1) + ',' + (y0 + dy * s + ux * o).toFixed(1); } return `<path d="${d}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`; };
  const thermo = (x, y, lv, col) => `<rect x="${x - 22}" y="${y - 150}" width="44" height="180" rx="22" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="${x - 12}" y="${y + 20 - 160 * lv}" width="24" height="${160 * lv}" rx="10" fill="${col}"/><circle cx="${x}" cy="${y + 40}" r="30" fill="${col}" stroke="${INK}" stroke-width="5"/>`;
  // flask cut open, centred at (cx, cy), scale k; drink hot or cold; gap highlight 0..1
  const flask = (cx, cy, k, drink, t, gap = 0, steel = false) => {
    const W = 220 * k, H = 380 * k, g = 26 * k, x0 = cx - W / 2, y0 = cy - H / 2;
    let s = `<rect x="${x0}" y="${y0 + 40 * k}" width="${W}" height="${H - 40 * k}" rx="${40 * k}" fill="${steel ? TH_STEEL : '#5C7CFA'}" stroke="${INK}" stroke-width="${6 * k}"/>`;
    s += `<rect x="${x0 + 10 * k}" y="${y0 + 50 * k}" width="${W - 20 * k}" height="${H - 60 * k}" rx="${32 * k}" fill="#FFFFFF" opacity="${0.85 + 0.15 * gap}"/>`;
    if (gap > 0) for (let i = 0; i < 10; i++) { const yy = y0 + 70 * k + ((i * 37 + t * 40) % (H - 90 * k)); s += `<circle cx="${x0 + 18 * k}" cy="${yy}" r="${3 * k}" fill="${TH_RED}" opacity="${0.6 * gap}"/><circle cx="${x0 + W - 18 * k}" cy="${yy}" r="${3 * k}" fill="${TH_RED}" opacity="${0.6 * gap}"/>`; }
    s += `<rect x="${x0 + g}" y="${y0 + 60 * k}" width="${W - 2 * g}" height="${H - 86 * k}" rx="${26 * k}" fill="${TH_SIL}" stroke="${INK}" stroke-width="${5 * k}"/>`;
    const lvl = y0 + 120 * k + 6 * k * Math.sin(t * 2);
    s += `<rect x="${x0 + g + 8 * k}" y="${lvl}" width="${W - 2 * g - 16 * k}" height="${y0 + H - 34 * k - lvl}" rx="${18 * k}" fill="${drink === 'cold' ? TH_COLD : TH_HOT}"/>`;
    if (drink === 'cold') s += ice(cx, lvl + 20 * k, t, 3); else s += steam(cx, lvl - 4 * k, t, 3, 0.5 * k);
    s += `<rect x="${cx - 60 * k}" y="${y0}" width="${120 * k}" height="${64 * k}" rx="${12 * k}" fill="#343A40" stroke="${INK}" stroke-width="${5 * k}"/>`;
    return s;
  };

  // library object for hook/outro heroes: the flask, centred, hot drink inside
  MK.NATIVE.thermos = { h: 400, w: 240, face: null, desc: 'vacuum flask / thermos (cut-away, hot drink inside)', draw: t => flask(0, 0, 1, 'hot', t, 0, true) };

  // ================================================================ th_cool
  T.th_cool = {
    custom: true,
    desc: 'Thermos: an open mug of coffee and a closed flask side by side, each with a thermometer. On a loop the clock hand spins; the mug\'s steam thins out and its thermometer falls, while the flask\'s thermometer barely moves. mode cold: a glass of ice water next to a flask of ice water; the glass\'s ice melts and its thermometer climbs while the flask\'s stays low.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cold = p.mode === 'cold', cyc = (t * 0.25) % 1, e = eio(cyc);
      let s = thDrift(t);
      const mx = 420, my = 360;
      s += `<path d="M${mx - 110},${my - 110} L${mx + 110},${my - 110} L${mx + 95},${my + 110} L${mx - 95},${my + 110} Z" fill="#FFF" stroke="${INK}" stroke-width="7"/><rect x="${mx - 98}" y="${my - 80}" width="196" height="180" fill="${cold ? TH_COLD : '#8B5A2B'}" opacity="0.9"/>`;
      if (cold) s += ice(mx, my - 70 + 40 * e, t, Math.max(1, 3 - Math.floor(e * 3))); else s += `<g opacity="${1 - 0.85 * e}">${steam(mx, my - 100, t, 3, 1)}</g><path d="M${mx + 110},${my - 60} q60,10 0,90" stroke="${INK}" stroke-width="10" fill="none"/>`;
      s += thermo(650, 330, cold ? 0.2 + 0.55 * e : 0.85 - 0.6 * e, cold ? TH_COLD : TH_HOT);
      s += flask(1120, 300, 0.95, cold ? 'cold' : 'hot', t) + thermo(1380, 330, cold ? 0.2 + 0.04 * e : 0.85 - 0.06 * e, cold ? TH_COLD : TH_HOT);
      const a = cyc * 2 * Math.PI; s += `<g transform="translate(880 150)"><circle r="58" fill="#FFF" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${46 * Math.sin(a)}" y2="${-46 * Math.cos(a)}" stroke="${TH_RED}" stroke-width="7" stroke-linecap="round"/><line x1="0" y1="0" x2="${28 * Math.sin(a / 12)}" y2="${-28 * Math.cos(a / 12)}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/></g>`;
      s += lab(420, 505, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1200, 505, p.b || '', seg(tl, 1.1, 1.6), cold ? TH_COLD : TH_HOT);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ th_ways
  T.th_ways = {
    custom: true,
    desc: 'Thermos: three panels for the three ways heat moves. Conduction: a metal spoon in hot coffee glows red from the bottom up as its atoms jiggle. Convection: warm air rises off a mug and loops round in a circle. Radiation: wavy orange rays spread out from a campfire. mode cond, conv or rad: that panel grows and the others dim.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'all', on = k => m === 'all' || m === k, sc = k => (m === k ? 1.12 : 1) + 0.02 * Math.sin(t * 3), op = k => on(k) ? 1 : 0.35;
      let s = thDrift(t);
      const P = [['cond', 340], ['conv', 880], ['rad', 1420]];
      P.forEach(([k, x]) => { s += `<g opacity="${op(k)}" transform="translate(${x} 310) scale(${sc(k)})"><rect x="-230" y="-190" width="460" height="380" rx="30" fill="#FFF" stroke="${INK}" stroke-width="6"/>`;
        if (k === 'cond') { s += `<path d="M-90,40 L-70,160 L70,160 L90,40 Z" fill="#8B5A2B" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 9; i++) { const y = 140 - i * 30, hot = clamp(((t * 0.5) % 1) * 1.6 - i / 9); s += `<circle cx="${10 + 4 * Math.sin(t * (6 + 8 * hot) + i)}" cy="${y}" r="13" fill="${hot > 0 ? TH_HOT : TH_SIL}" stroke="${INK}" stroke-width="3"/>`; } }
        if (k === 'conv') { s += `<path d="M-60,80 L60,80 L50,170 L-50,170 Z" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="-54" y="96" width="108" height="66" fill="#8B5A2B"/>`; for (let i = 0; i < 10; i++) { const a = t * 1.6 + i * 0.63; s += `<circle cx="${110 * Math.cos(a)}" cy="${-30 + 90 * Math.sin(a)}" r="10" fill="${Math.sin(a) < 0 ? TH_HOT : TH_COLD}" opacity="0.85"/>`; } }
        if (k === 'rad') { s += `<path d="M-60,150 L60,150 M-50,165 L50,135" stroke="#6B4226" stroke-width="16" stroke-linecap="round"/><path d="M0,${80 + 8 * Math.sin(t * 9)} C-40,120 -30,150 0,150 C30,150 40,120 0,${80 + 8 * Math.sin(t * 9)} Z" fill="${TH_HOT}"/>`; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.4, r0 = 60 + ((t * 60 + i * 12) % 60); s += wave(r0 * Math.cos(a), 110 + r0 * Math.sin(a), (r0 + 100) * Math.cos(a), 110 + (r0 + 100) * Math.sin(a), t * 8 + i, TH_HOT, 5); } }
        s += '</g>'; });
      s += lab(340, 505, 'conduction', seg(tl, 0.4, 0.9), INK, 26) + lab(880, 505, 'convection', seg(tl, 0.7, 1.2), INK, 26) + lab(1420, 505, 'radiation', seg(tl, 1.0, 1.5), INK, 26);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ th_flask
  T.th_flask = {
    custom: true,
    desc: 'Thermos: one big flask cut open: outer case, an empty gap, a silvery inner bottle and the drink, with a stopper on top. mode hot: coffee steams inside and small orange heat arrows bounce back off the inner wall; cold: ice cubes bob in blue water and blue arrows from outside bounce off the outer wall; gap: the empty gap between the walls pulses with red dots so it stands out; open: the stopper lifts and a puff escapes, then it drops back.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'hot', cold = m === 'cold', cx = 860 + 10 * Math.sin(t * 1.2), cy = 300;
      let s = thDrift(t) + flask(cx, cy, 1.25, cold ? 'cold' : 'hot', t, m === 'gap' ? 0.5 + 0.5 * Math.sin(t * 4) : 0);
      for (let i = 0; i < 4; i++) { const q = (t * 0.9 + i / 4) % 1, y = 220 + i * 60, bx = cold ? cx - 180 + 40 * Math.sin(q * Math.PI) : cx - 70 - 40 * Math.sin(q * Math.PI); s += `<path d="M${bx},${y} l${cold ? 26 : -26},0" stroke="${cold ? TH_COLD : TH_HOT}" stroke-width="10" stroke-linecap="round"/><path d="M${bx + (cold ? 26 : -26)},${y} l${cold ? -10 : 10},-10 M${bx + (cold ? 26 : -26)},${y} l${cold ? -10 : 10},10" stroke="${cold ? TH_COLD : TH_HOT}" stroke-width="8" stroke-linecap="round"/>`; }
      if (m === 'open') { const q = (t * 0.4) % 1, up = Math.sin(clamp(q * 2) * Math.PI); s += `<rect x="${cx - 75}" y="${cy - 237 - 60 * up}" width="150" height="80" rx="14" fill="#343A40" stroke="${INK}" stroke-width="6"/>` + (up > 0.2 ? steam(cx, cy - 240, t, 3, 1.2) : ''); }
      s += lab(380, 140, p.a || '', seg(tl, 0.6, 1.1), cold ? TH_COLD : TH_HOT) + lab(1360, 470, p.b || '', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ th_atoms
  T.th_atoms = {
    custom: true,
    desc: 'Thermos: a close-up slice of the two walls. The hot inner wall\'s atoms jiggle hard; the outer wall\'s atoms barely move. mode air: air molecules fill the gap, bump the hot wall, speed up and carry the jiggle across to the outer wall, which starts to shake; vacuum: the gap is empty, the jiggle has nothing to pass to, and the outer wall stays calm.',
    fields: F,
    draw(p, tl, d, t, L) {
      const air = p.mode === 'air';
      let s = thDrift(t) + `<rect x="300" y="100" width="300" height="400" fill="#FFF0E6" stroke="${INK}" stroke-width="6"/><rect x="1160" y="100" width="300" height="400" fill="#EDF2FF" stroke="${INK}" stroke-width="6"/><rect x="600" y="100" width="560" height="400" fill="${air ? '#F8F9FA' : '#FFFFFF'}" stroke="${INK}" stroke-width="3" stroke-dasharray="12 10"/>`;
      for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) { const j = 10; s += `<circle cx="${340 + c * 70 + j * Math.sin(t * 13 + r * 3 + c)}" cy="${135 + r * 65 + j * Math.cos(t * 11 + r + c * 2)}" r="20" fill="${TH_HOT}" stroke="${INK}" stroke-width="3"/>`; const jo = air ? 3 + 4 * (0.5 + 0.5 * Math.sin(t * 0.8)) : 1.5; s += `<circle cx="${1200 + c * 70 + jo * Math.sin(t * 9 + r + c)}" cy="${135 + r * 65 + jo * Math.cos(t * 8 + r * 2 + c)}" r="20" fill="${TH_COLD}" stroke="${INK}" stroke-width="3"/>`; }
      if (air) for (let i = 0; i < 14; i++) { const q = (t * (0.35 + 0.1 * rnd(i)) + rnd(i + 3)) % 1, x = 620 + 520 * Math.abs(2 * q - 1), y = 130 + 340 * rnd(i + 7) + 30 * Math.sin(t * 2 + i); s += `<circle cx="${x}" cy="${y}" r="13" fill="${x < 880 ? TH_HOT : '#FFA94D'}" stroke="${INK}" stroke-width="3"/>`; }
      else for (let i = 0; i < 6; i++) { const q = (t * 0.5 + i / 6) % 1; s += `<circle cx="${880 + 200 * Math.cos(i + t)}" cy="${300 + 150 * Math.sin(i * 2 + t * 0.7)}" r="${4 + 4 * q}" fill="none" stroke="#ADB5BD" stroke-width="3" opacity="${1 - q}"/>`; }
      s += lab(450, 505, p.a || 'hot wall', seg(tl, 0.6, 1.1), TH_HOT) + lab(880, 112, p.b || (air ? 'air carries heat' : 'empty gap'), seg(tl, 1.1, 1.6), INK) + lab(1310, 505, 'outer wall', seg(tl, 1.3, 1.8), TH_COLD);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ th_mirror
  T.th_mirror = {
    custom: true,
    desc: 'Thermos: the hot drink on the left gives off wavy orange infrared rays toward a wall on the right. mode silver: the wall is a shiny mirror and the rays bounce straight back into the drink; plain: the wall is dull and the rays pass through and fade away outside.',
    fields: F,
    draw(p, tl, d, t, L) {
      const sil = p.mode !== 'plain', wx = 1000;
      let s = thDrift(t) + `<rect x="160" y="140" width="420" height="340" rx="40" fill="${TH_HOT}" stroke="${INK}" stroke-width="7"/>` + steam(370, 150, t, 3, 1);
      s += sil ? `<rect x="${wx}" y="90" width="60" height="420" rx="10" fill="url(#thSil)" stroke="${INK}" stroke-width="6"/><defs><linearGradient id="thSil" x1="0" x2="1"><stop offset="0" stop-color="#F8F9FA"/><stop offset="${0.5 + 0.3 * Math.sin(t * 2)}" stop-color="#ADB5BD"/><stop offset="1" stop-color="#F8F9FA"/></linearGradient></defs>` : `<rect x="${wx}" y="90" width="60" height="420" rx="10" fill="#E9ECEF" stroke="${INK}" stroke-width="6" stroke-dasharray="14 8"/>`;
      for (let i = 0; i < 4; i++) { const y = 180 + i * 80, q = (t * 0.6 + i / 4) % 1; if (sil) { const go = q < 0.5, f = go ? q * 2 : (q - 0.5) * 2, x0 = go ? 600 : wx - 10, x1 = go ? 600 + (wx - 610) * f : wx - 10 - (wx - 610) * f; s += wave(Math.min(x0, x1), y, Math.max(x0, x1) + 1, y, t * 10 + i, go ? TH_HOT : '#FFA94D', 6); } else { const x1 = 600 + 900 * q; s += `<g opacity="${1 - q}">${wave(600 + 500 * Math.max(0, q - 0.3), y, x1, y, t * 10 + i, TH_HOT, 6)}</g>`; } }
      s += lab(370, 505, p.a || 'hot drink', seg(tl, 0.6, 1.1), TH_HOT) + lab(1300, 120, p.b || (sil ? 'mirror wall' : 'plain wall'), seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ th_leak
  T.th_leak = {
    custom: true,
    desc: 'Thermos: the top of the flask up close, cut open, with the hot drink below. Thin red heat arrows creep up through the stopper and slip out into the room as faint wisps. mode lid: the lid pops open again and again and a puff of warm air escapes each time.',
    fields: F,
    draw(p, tl, d, t, L) {
      const lid = p.mode === 'lid', q = (t * 0.45) % 1, up = lid ? Math.sin(clamp(q * 2.2) * Math.PI) : 0, cx = 880;
      let s = thDrift(t) + `<path d="M${cx - 360},540 L${cx - 360},260 Q${cx - 360},200 ${cx - 300},200 L${cx - 150},200 L${cx - 150},160 L${cx + 150},160 L${cx + 150},200 L${cx + 300},200 Q${cx + 360},200 ${cx + 360},260 L${cx + 360},540" fill="#5C7CFA" stroke="${INK}" stroke-width="8"/>`;
      s += `<path d="M${cx - 320},540 L${cx - 320},270 Q${cx - 320},236 ${cx - 286},236 L${cx - 120},236 L${cx - 120},200 L${cx + 120},200 L${cx + 120},236 L${cx + 286},236 Q${cx + 320},236 ${cx + 320},270 L${cx + 320},540" fill="#FFFFFF"/><path d="M${cx - 290},540 L${cx - 290},280 Q${cx - 290},262 ${cx - 270},262 L${cx - 120},262 L${cx - 120},210 L${cx + 120},210 L${cx + 120},262 L${cx + 270},262 Q${cx + 290},262 ${cx + 290},280 L${cx + 290},540 Z" fill="${TH_SIL}" stroke="${INK}" stroke-width="6"/><rect x="${cx - 270}" y="${330 + 5 * Math.sin(t * 2)}" width="540" height="${210 - 5 * Math.sin(t * 2)}" fill="${TH_HOT}"/>`;
      s += `<g transform="translate(0 ${-120 * up})"><rect x="${cx - 140}" y="80" width="280" height="140" rx="20" fill="#343A40" stroke="${INK}" stroke-width="7"/></g>`;
      for (let i = 0; i < 6; i++) { const f = (t * 0.5 + i / 6) % 1, side = i % 2 ? 1 : -1, x = cx + side * (30 + 70 * rnd(i) + 8 * Math.sin(t * 3 + i)), y = 250 - 200 * f; s += `<path d="M${x},${y + 30} L${x},${y}" stroke="${TH_RED}" stroke-width="7" stroke-linecap="round" opacity="${1 - f}"/>`; }
      if (lid && up > 0.15) s += steam(cx, 200, t, 3, 1.4);
      for (let i = 0; i < 3; i++) { const f = (t * 0.3 + i / 3) % 1; s += `<circle cx="${cx - 200 + 200 * i}" cy="${70 - 20 * f + (lid ? 0 : 40)}" r="${10 + 20 * f}" fill="#FFE8CC" opacity="${0.6 * (1 - f)}"/>`; }
      s += lab(360, 470, p.a || 'stopper', seg(tl, 0.6, 1.1), INK) + lab(1400, 470, p.b || 'slow leak', seg(tl, 1.1, 1.6), TH_RED);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ th_steel
  T.th_steel = {
    custom: true,
    desc: 'Thermos: two flasks cut open side by side and rocking gently. Left: a classic flask with a fragile silvered glass bottle inside, which wobbles with a hairline crack flashing. Right: an all-steel flask with two stainless steel walls and a polished inner wall that glints as a highlight sweeps down it.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = thDrift(t);
      s += `<g transform="rotate(${4 * Math.sin(t * 1.5)} 520 520)">` + flask(520, 300, 1.05, 'hot', t) + `<path d="M${470},${220} l20,40 l-16,30 l22,40" stroke="${TH_RED}" stroke-width="5" fill="none" opacity="${0.5 + 0.5 * Math.sin(t * 5)}"/></g>`;
      s += `<g transform="rotate(${-4 * Math.sin(t * 1.5)} 1240 520)">` + flask(1240, 300, 1.05, 'hot', t, 0, true);
      const hy = 160 + ((t * 120) % 300); s += `<rect x="${1240 - 70}" y="${hy}" width="140" height="18" fill="#FFFFFF" opacity="0.7" transform="skewY(-12)"/></g>`;
      s += lab(520, 505, p.a || 'glass inside', seg(tl, 0.6, 1.1), INK) + lab(1240, 505, p.b || 'stainless steel', seg(tl, 1.1, 1.6), TH_STEEL);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ th_bars
  T.th_bars = {
    custom: true,
    desc: 'Thermos: a small flask beside bars (items: label, val) that grow to their values while a clock hand spins; unit text from a.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', a: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3), n = Math.max(1, I.length), mx = Math.max(1, ...I.map(it => Number(it.val ?? 1)));
      let s = thDrift(t) + `<g transform="translate(0 ${8 * Math.sin(t * 2)})">` + flask(330, 320, 0.8, 'cold', t) + '</g>';
      const a = t * 2; s += `<g transform="translate(560 160)"><circle r="56" fill="#FFF" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${44 * Math.sin(a)}" y2="${-44 * Math.cos(a)}" stroke="${TH_RED}" stroke-width="7" stroke-linecap="round"/></g>`;
      s += `<line x1="700" y1="470" x2="1600" y2="470" stroke="${INK}" stroke-width="6"/>`;
      I.forEach((it, i) => {
        const x = 720 + (i + 0.5) * (860 / n), k = eo(seg(tl, 0.4 + i * 0.5, 1.4 + i * 0.5)), h = 300 * Number(it.val ?? 1) / mx * k + 6 * Math.sin(t * 3 + i);
        s += `<rect x="${x - 80}" y="${470 - h}" width="160" height="${h}" rx="12" fill="${[TH_SIL, TH_COLD, TH_HOT][i]}" stroke="${INK}" stroke-width="5"/>`;
        if (k > 0.6) s += small(x, 455 - h, `${it.val}`, 38);
        s += lab(x, 515, it.label, seg(tl, 0.7 + i * 0.5, 1.2 + i * 0.5), INK, 26);
      });
      s += lab(1150, 90, p.a || '', seg(tl, 1.2, 1.7), INK);
      return out(p, s, tl, L);
    },
  };
})(MK);
