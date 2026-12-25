// Topic pack: memory foam (why it keeps your handprint and slowly lets it go). Wide scenes (1760 x 600): a hand
// pressing a slab, open cells with air flowing in and out, warm and cold foam, weight spread over the surface, the
// airplane seat it was made for, what viscoelastic means, and gas blown into a polymer to make the bubbles.
//   templates: mm_press, mm_cells, mm_heat, mm_spread, mm_seat, mm_visco, mm_make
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

  // --- shared drawings (mm prefix)
  const MM_F = '#FFE8A3', MM_FD = '#E0B84C', MM_W = '#FF8787', MM_C = '#74C0FC', MM_CD = '#1C7ED6', MM_HD = '#E03131', MM_G = '#2F9E44', MM_SK = '#F4C7A1', MM_A = '#A5D8FF';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const mmDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 149 + t * 100) % 1560), y = 120 + (i * 59) % 360 + 22 * Math.sin(t * 1.6 + i); g += `<circle cx="${x}" cy="${y}" r="${30 + 14 * rnd(i + 11) + 6 * Math.sin(t * 2.2 + i)}" fill="#FFFFFF" opacity="0.6"/>`; } return g; };
  // a foam slab whose top dips by dent(x) (array of [x, depth])
  const slab = (x0, x1, y, h, dent, col = MM_F) => { let d = `M${x0},${y}`; for (let x = x0; x <= x1; x += 20) { let dd = 0; dent.forEach(([cx, w, dep]) => { const u = (x - cx) / w; if (Math.abs(u) < 1) dd = Math.max(dd, dep * (1 - u * u)); }); d += ` L${x},${y + dd}`; } d += ` L${x1},${y + h} L${x0},${y + h} Z`; let pores = ''; for (let i = 0; i < 30; i++) pores += `<circle cx="${x0 + 20 + rnd(i) * (x1 - x0 - 40)}" cy="${y + 30 + rnd(i + 30) * (h - 50)}" r="${4 + 4 * rnd(i + 60)}" fill="${MM_FD}" opacity="0.6"/>`; return `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="6"/>` + pores; };
  const hand = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-70" y="-160" width="140" height="150" rx="50" fill="${MM_SK}" stroke="${INK}" stroke-width="5"/>${[-45, -15, 15, 45].map((dx) => `<rect x="${dx - 14}" y="-30" width="28" height="40" rx="14" fill="${MM_SK}" stroke="${INK}" stroke-width="4"/>`).join('')}</g>`;
  // press cycle: 0..1 -> [handDepth, dentDepth]; foam dent lags and slowly refills
  const cyc = (k, slow) => { const press = k < 0.25 ? k / 0.25 : k < 0.45 ? 1 : k < 0.55 ? 1 - (k - 0.45) / 0.1 : 0; const dent = k < 0.25 ? press : k < 0.55 ? 1 : slow ? Math.max(0, 1 - (k - 0.55) / 0.45) : 0; return [press, dent]; };

  // ================================================================ mm_press
  T.mm_press = {
    custom: true,
    desc: 'Memory foam: a hand presses down into a thick slab of memory foam and lifts away; the handprint stays in the foam and fills back in slowly over several seconds. mode spring: a slab of ordinary foam beside it pops back the instant the hand lifts, so the two can be compared.',
    fields: F,
    draw(p, tl, d, t, L) {
      const two = p.mode === 'spring', k = (t * 0.22) % 1, [ph, dm] = cyc(k, true), [, dn] = cyc(k, false); let s = mmDrift(t) + g0(t);
      if (!two) { s += slab(380, 1380, 300, 220, [[880, 130, 90 * dm]]) + hand(880, 290 + 90 * ph - 120 * (1 - ph)); }
      else { s += slab(200, 820, 300, 220, [[510, 110, 80 * dm]]) + slab(940, 1560, 300, 220, [[1250, 110, 80 * dn]], '#FFD8E4') + hand(510, 290 + 80 * ph - 120 * (1 - ph)) + hand(1250, 290 + 80 * ph - 120 * (1 - ph)); }
      s += '</g>' + lab(330, 112, p.a || (two ? 'memory foam' : 'handprint stays'), seg(tl, 0.6, 1.1), INK) + lab(1420, 112, p.b || (two ? 'ordinary foam' : 'slowly fills back'), seg(tl, 1.1, 1.6), two ? MM_HD : MM_G);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mm_cells
  T.mm_cells = {
    custom: true,
    desc: 'Memory foam: the inside of the foam seen very close, a web of open bubbles (cells) with holes between them. The web is squeezed flat and blue air dots rush out; when it is let go, the air dots drift back in slowly through the holes and the cells reopen bit by bit. mode sticky: two squeezed cell walls cling together and peel apart slowly.',
    fields: F,
    draw(p, tl, d, t, L) {
      const sticky = p.mode === 'sticky', k = (t * 0.22) % 1, sq = k < 0.2 ? k / 0.2 : k < 0.35 ? 1 : Math.max(0, 1 - (k - 0.35) / 0.6); let s = mmDrift(t) + g0(t);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const cx = 420 + c * 185, cy = 180 + r * (130 - 60 * sq) + 60 * sq, ry = 60 - 40 * sq; s += `<ellipse cx="${cx}" cy="${cy}" rx="80" ry="${ry}" fill="#FFFFFF" stroke="${MM_FD}" stroke-width="12"/><circle cx="${cx + 80}" cy="${cy}" r="${10 - 4 * sq}" fill="#FFFFFF"/>`; }
      if (!sticky) for (let i = 0; i < 14; i++) { const a = rnd(i) * 6.28, out = k < 0.35, kk = out ? clamp(k / 0.35) : clamp((k - 0.35) / 0.65), rr = out ? 120 + 500 * kk : 620 - 500 * kk; s += `<circle cx="${880 + rr * Math.cos(a)}" cy="${300 + rr * 0.4 * Math.sin(a)}" r="10" fill="${MM_A}" stroke="${MM_CD}" stroke-width="2"/>`; }
      else { const gap = k < 0.35 ? 0 : 60 * clamp((k - 0.35) / 0.6); s += `<path d="M700,${300 - gap} Q880,${270 - gap} 1060,${300 - gap}" stroke="${MM_FD}" stroke-width="16" fill="none"/><path d="M700,${300 + gap} Q880,${330 + gap} 1060,${300 + gap}" stroke="${MM_FD}" stroke-width="16" fill="none"/>`; for (let i = 0; i < 5; i++) s += `<line x1="${740 + i * 70}" y1="${300 - gap * 0.6}" x2="${740 + i * 70}" y2="${300 + gap * 0.6}" stroke="${MM_HD}" stroke-width="4" opacity="${1 - gap / 60}"/>`; }
      s += '</g>' + lab(330, 505, p.a || (sticky ? 'sticky walls' : 'open cells'), seg(tl, 0.6, 1.1), INK) + lab(1420, 505, p.b || (sticky ? 'peel apart slowly' : 'air seeps back in'), seg(tl, 1.1, 1.6), MM_CD);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mm_heat
  T.mm_heat = {
    custom: true,
    desc: 'Memory foam: a slab with an arm resting on it. Where the warm arm touches, the foam turns red-warm, softens and slowly sinks around it; the cooler foam farther away stays blue and firm. mode cold: in a cold room the whole slab is blue and stiff, and a pressing hand barely dents it. mode hot: in a hot room the foam springs back quickly like ordinary foam.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'warm', k = (t * 0.2) % 1; let s = mmDrift(t) + g0(t);
      if (m === 'warm') { const sink = 70 * eio(clamp(k * 1.6)); s += `<defs><radialGradient id="mmw"><stop offset="0" stop-color="${MM_W}"/><stop offset="1" stop-color="${MM_C}"/></radialGradient></defs>` + slab(300, 1460, 300, 220, [[880, 260, sink]], 'url(#mmw)') + `<rect x="560" y="${220 + sink}" width="640" height="80" rx="40" fill="${MM_SK}" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 5; i++) { const kk = ((t * 0.6 + i / 5) % 1); s += `<path d="M${640 + i * 120},${300 + sink + 10 + 60 * kk} q10,-15 0,-30" stroke="${MM_HD}" stroke-width="5" fill="none" opacity="${1 - kk}"/>`; } }
      else { const [ph, dm] = cyc(k, m === 'cold'), dep = m === 'cold' ? 14 : 80; s += slab(380, 1380, 300, 220, [[880, 130, dep * (m === 'cold' ? ph : dm)]], m === 'cold' ? MM_C : '#FFC9C9') + hand(880, 290 + dep * ph - 120 * (1 - ph)); if (m === 'cold') for (let i = 0; i < 6; i++) s += `<path d="M${420 + i * 170},${330 + 10 * Math.sin(t * 2 + i)} l10,10 m-10,0 l10,-10" stroke="#FFFFFF" stroke-width="5"/>`; }
      s += '</g>' + lab(330, 112, p.a || (m === 'cold' ? 'cold room' : m === 'hot' ? 'hot room' : 'body heat'), seg(tl, 0.6, 1.1), m === 'cold' ? MM_CD : MM_HD) + lab(1420, 112, p.b || (m === 'cold' ? 'stiff' : m === 'hot' ? 'springs back fast' : 'softens and molds'), seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mm_spread
  T.mm_spread = {
    custom: true,
    desc: 'Memory foam: a simple side view of a resting figure. On a flat, firm board only a few points touch and the red pressure arrows there are big; on memory foam the surface has flowed into the shape of the figure and many small, even arrows spread the weight along the whole contact. The figure breathes gently.',
    fields: F,
    draw(p, tl, d, t, L) {
      const foam = p.mode !== 'board', br = 4 * Math.sin(t * 1.5); let s = mmDrift(t) + g0(t);
      const fig = (y0) => `<g transform="translate(0 ${br})"><circle cx="420" cy="${y0 - 50}" r="50" fill="${MM_SK}" stroke="${INK}" stroke-width="5"/><path d="M480,${y0 - 70} Q800,${y0 - 120} 1100,${y0 - 60} Q1300,${y0 - 70} 1360,${y0 - 40} L1360,${y0} L480,${y0} Z" fill="#91A7FF" stroke="${INK}" stroke-width="5"/></g>`;
      if (foam) { s += slab(300, 1460, 330, 190, [[420, 70, 50], [800, 260, 60], [1200, 200, 50]]) + fig(380); for (let i = 0; i < 14; i++) s += `<path d="M${420 + i * 70},${400 + 4 * Math.sin(t * 3 + i)} l0,26 m-8,-10 l8,10 l8,-10" stroke="${MM_HD}" stroke-width="4" fill="none"/>`; }
      else { s += `<rect x="300" y="330" width="1160" height="40" fill="#ADB5BD" stroke="${INK}" stroke-width="5"/>` + fig(330); [[420, 1], [820, 1.4], [1320, 0.9]].forEach(([x, w]) => { s += `<path d="M${x},${340 + 6 * Math.sin(t * 3)} l0,${60 * w} m-${20 * w},-${24 * w} l${20 * w},${24 * w} l${20 * w},-${24 * w}" stroke="${MM_HD}" stroke-width="${10 * w}" fill="none"/>`; }); }
      s += '</g>' + lab(330, 505, p.a || (foam ? 'memory foam' : 'firm board'), seg(tl, 0.6, 1.1), INK) + lab(1420, 112, p.b || (foam ? 'weight spread out' : 'a few hard points'), seg(tl, 1.1, 1.6), foam ? MM_G : MM_HD);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mm_seat
  T.mm_seat = {
    custom: true,
    desc: 'Memory foam: an airplane seat with a thick foam cushion. The cabin jolts, the seat shakes, and the cushion squashes and soaks up the bump, then slowly rises again; a big year from field a floats beside it. mode uses: a row of things padded with the foam today, a mattress, a couch cushion, a helmet and a shoe, each pressing in and slowly recovering.',
    fields: F,
    draw(p, tl, d, t, L) {
      const uses = p.mode === 'uses', k = (t * 0.3) % 1; let s = mmDrift(t) + g0(t);
      if (!uses) { const jolt = k < 0.1 ? Math.sin(k * 60) * 16 * (1 - k * 10) : 0, sq = k < 0.15 ? k / 0.15 : Math.max(0, 1 - (k - 0.15) / 0.8); s += `<g transform="translate(${jolt} 0)"><rect x="560" y="100" width="120" height="300" rx="30" fill="#4C6EF5" stroke="${INK}" stroke-width="6"/><rect x="560" y="${380 + 30 * sq}" width="440" height="${100 - 30 * sq}" rx="24" fill="${MM_F}" stroke="${INK}" stroke-width="6"/><rect x="560" y="480" width="440" height="30" fill="#495057"/></g>` + `<path d="M200,560 L1600,560" stroke="${INK}" stroke-width="4"/>` + big(1300, 320, p.a || '', 120, MM_CD); }
      else { [['M', 300], ['C', 680], ['H', 1060], ['S', 1440]].forEach(([n, x], i) => { const kk = (k + i * 0.2) % 1, dm = kk < 0.2 ? kk / 0.2 : Math.max(0, 1 - (kk - 0.2) / 0.8); if (n === 'M') s += `<rect x="${x - 150}" y="${300 + 30 * dm}" width="300" height="${120 - 30 * dm}" rx="20" fill="${MM_F}" stroke="${INK}" stroke-width="5"/>`; if (n === 'C') s += `<rect x="${x - 150}" y="240" width="300" height="90" rx="30" fill="#E599F7" stroke="${INK}" stroke-width="5"/><rect x="${x - 140}" y="${330 + 20 * dm}" width="280" height="${80 - 20 * dm}" rx="20" fill="${MM_F}" stroke="${INK}" stroke-width="5"/>`; if (n === 'H') s += `<path d="M${x - 130},420 Q${x - 130},220 ${x},220 Q${x + 130},220 ${x + 130},420 Z" fill="#FA5252" stroke="${INK}" stroke-width="5"/><path d="M${x - 100},420 Q${x - 100},${260 + 20 * dm} ${x},${260 + 20 * dm} Q${x + 100},${260 + 20 * dm} ${x + 100},420 Z" fill="${MM_F}" stroke="${INK}" stroke-width="4"/>`; if (n === 'S') s += `<path d="M${x - 140},420 L${x - 140},320 Q${x - 60},300 ${x},340 L${x + 140},380 L${x + 140},420 Z" fill="#868E96" stroke="${INK}" stroke-width="5"/><rect x="${x - 130}" y="${400 - 10 * dm}" width="260" height="${20 + 10 * dm}" fill="${MM_F}" stroke="${INK}" stroke-width="3"/>`; }); }
      s += '</g>' + lab(330, 112, p.b || (uses ? 'padding everywhere' : 'airplane seat'), seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mm_visco
  T.mm_visco = {
    custom: true,
    desc: 'Memory foam: what viscoelastic means. On the left, thick honey oozes slowly from a spoon (viscous: it flows). On the right, a spring is pressed and pops back (elastic: it returns). In the middle, a foam block does a bit of both: it slowly gives way under a weight, then slowly comes back after the weight lifts.',
    fields: F,
    draw(p, tl, d, t, L) {
      const k = (t * 0.25) % 1; let s = mmDrift(t) + g0(t);
      s += `<path d="M260,120 l140,0 l-20,30 l-100,0 Z" fill="#ADB5BD" stroke="${INK}" stroke-width="5"/><path d="M330,150 Q${330 + 10 * Math.sin(t * 2)},${250 + 120 * k} 330,${300 + 160 * k}" stroke="#F59F00" stroke-width="${22 - 10 * k}" fill="none" stroke-linecap="round"/><ellipse cx="330" cy="500" rx="${60 + 40 * k}" ry="16" fill="#F59F00"/>`;
      const sp = k < 0.3 ? 1 - 0.5 * (k / 0.3) : k < 0.35 ? 0.5 + 0.5 * ((k - 0.3) / 0.05) : 1; let z = `M1430,500`; for (let i = 1; i <= 8; i++) z += ` L${1430 + (i % 2 ? 40 : -40)},${500 - i * 30 * sp}`; s += `<path d="${z}" stroke="${INK}" stroke-width="8" fill="none"/><rect x="1370" y="${500 - 270 * sp - 30}" width="120" height="30" fill="#868E96" stroke="${INK}" stroke-width="4"/>`;
      const [ph, dm] = cyc(k, true); s += slab(700, 1060, 380, 140, [[880, 110, 60 * dm]]) + `<rect x="820" y="${320 + 60 * ph - 80 * (1 - ph)}" width="120" height="60" fill="#868E96" stroke="${INK}" stroke-width="4"/>`;
      s += '</g>' + lab(330, 112, p.a || 'flows: viscous', seg(tl, 0.6, 1.1), '#F59F00') + lab(1430, 112, p.b || 'springs: elastic', seg(tl, 1.1, 1.6), INK) + lab(880, 112, 'both', seg(tl, 1.4, 1.9), MM_G);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mm_make
  T.mm_make = {
    custom: true,
    desc: 'Memory foam: how the bubbles get in. A pipe feeds gas into a thick, gooey plastic mixture in a tray; bubbles form and grow, the mixture rises like bread dough into a block, and the bubbles become the open cells of the foam.',
    fields: F,
    draw(p, tl, d, t, L) {
      const k = (t * 0.2) % 1, h = 60 + 200 * eio(clamp(k * 1.4)); let s = mmDrift(t) + g0(t);
      s += `<rect x="460" y="${520 - h}" width="840" height="${h}" rx="20" fill="${MM_F}" stroke="${INK}" stroke-width="6"/><path d="M440,520 L1320,520 L1320,300 M440,520 L440,300" stroke="${INK}" stroke-width="10" fill="none"/>`;
      for (let i = 0; i < 28; i++) { const x = 500 + rnd(i) * 760, y = 520 - rnd(i + 30) * (h - 20) - 10, r = (4 + 14 * rnd(i + 60)) * clamp(k * 2); s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF" stroke="${MM_FD}" stroke-width="3"/>`; }
      s += `<path d="M200,560 L200,470 L460,470" stroke="#868E96" stroke-width="30" fill="none"/>`; for (let i = 0; i < 4; i++) { const kk = ((t * 1.2 + i / 4) % 1); s += `<circle cx="${220 + 240 * kk}" cy="470" r="10" fill="${MM_A}"/>`; }
      s += '</g>' + lab(330, 112, p.a || 'gas fed in', seg(tl, 0.6, 1.1), MM_CD) + lab(1420, 112, p.b || 'bubbles become cells', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };
})(MK);
