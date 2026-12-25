// Topic pack: magnets (where the pull comes from). Wide scenes (1760 x 600), drawn large for phones, one label at
// most: bar magnets and their field, spinning electrons, domains, which metals stick, cutting a magnet, heating iron,
// striped fridge magnets, Earth's field, and kinds of magnets.
//   templates: mg_bar, mg_atom, mg_domain, mg_metal, mg_cut, mg_heat, mg_fridge, mg_earth, mg_kinds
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

  // --- shared drawings (mg prefix)
  const MG_N = '#E03131', MG_S = '#1971C2', MG_F = '#7048E8', MG_K = '#868E96', MG_O = '#F08C00', MG_G = '#2F9E44';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const mgDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 80 + ((i * 151 + t * 50) % 1600), y = 100 + (i * 67) % 420 + 14 * Math.sin(t * 1.5 + i); g += `<circle cx="${x}" cy="${y}" r="${6 + 5 * rnd(i + 4)}" fill="#FFFFFF" opacity="0.5"/>`; } return g; };
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const bar = (x, y, w = 360, h = 110, rot = 0, flip = false) => { const a = flip ? MG_S : MG_N, b = flip ? MG_N : MG_S; return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-w / 2}" y="${-h / 2}" width="${w / 2}" height="${h}" fill="${a}" stroke="${INK}" stroke-width="6"/><rect x="0" y="${-h / 2}" width="${w / 2}" height="${h}" fill="${b}" stroke="${INK}" stroke-width="6"/><text x="${-w / 4}" y="${h * 0.2}" text-anchor="middle" font-size="${h * 0.55}" font-weight="900" fill="#FFF">${flip ? 'S' : 'N'}</text><text x="${w / 4}" y="${h * 0.2}" text-anchor="middle" font-size="${h * 0.55}" font-weight="900" fill="#FFF">${flip ? 'N' : 'S'}</text></g>`; };
  const field = (x, y, w, t, n = 4, sc = 1) => { let g = ''; for (let i = 1; i <= n; i++) { const hgt = 60 * i * sc; g += `<path d="M${x - w / 2},${y} C${x - w / 2 - 60 * i},${y - hgt * 1.6} ${x + w / 2 + 60 * i},${y - hgt * 1.6} ${x + w / 2},${y} M${x - w / 2},${y} C${x - w / 2 - 60 * i},${y + hgt * 1.6} ${x + w / 2 + 60 * i},${y + hgt * 1.6} ${x + w / 2},${y}" fill="none" stroke="${MG_F}" stroke-width="5" stroke-dasharray="18 12" stroke-dashoffset="${-t * 50}" opacity="0.75"/>`; } return g; };
  const arrow = (x, y, ang, len = 60, col = INK, w = 8) => `<g transform="translate(${x} ${y}) rotate(${ang})"><line x1="${-len / 2}" y1="0" x2="${len / 2 - 12}" y2="0" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${len / 2},0 l-20,-14 l0,28 Z" fill="${col}"/></g>`;
  const flame = (x, y, t, s = 1) => `<g transform="translate(${x} ${y}) scale(${s * (1 + 0.08 * Math.sin(t * 9))} ${s * (1 + 0.12 * Math.sin(t * 7))})"><path d="M0,0 C-50,-40 -30,-90 0,-140 C30,-90 50,-40 0,0 Z" fill="${MG_O}"/><path d="M0,0 C-24,-24 -14,-56 0,-86 C14,-56 24,-24 0,0 Z" fill="#FFE066"/></g>`;

  // ================================================================ mg_bar
  T.mg_bar = {
    custom: true,
    desc: 'Magnets: a big red-and-blue bar magnet with N and S on its halves. mode field (default): purple dashed field loops flow out of the N end and back into the S end. mode attract: two bars slide together N to S and snap. mode repel: two bars pushed N to N spring apart. mode clips: a bar magnet sweeps over a pile of paper clips, which jump up and cling to it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'field'; let s = mgDrift(t) + g0(t);
      if (m === 'attract') { const k = clamp(((t * 0.4) % 1.2) / 0.7), gap = 300 * (1 - eio(k)); s += bar(880 - 190 - gap / 2, 320, 360, 110, 0, true) + bar(880 + 190 + gap / 2, 320, 360, 110, 0, true); if (k >= 1) s += `<circle cx="880" cy="320" r="${70 + 10 * Math.sin(t * 8)}" fill="none" stroke="${MG_G}" stroke-width="8"/>`; }
      else if (m === 'repel') { const k = (t * 0.5) % 1, gap = 40 + 260 * Math.sin(k * Math.PI); s += bar(880 - 190 - gap / 2, 320, 360, 110, 0, true) + bar(880 + 190 + gap / 2, 320, 360, 110, 0, false); s += arrow(880 - 40 - gap / 2, 200, 180, 90, MG_N) + arrow(880 + 40 + gap / 2, 200, 0, 90, MG_N); }
      else if (m === 'clips') { const x = 520 + 720 * (0.5 + 0.5 * Math.sin(t * 0.8)); s += bar(x, 180, 380, 110); for (let i = 0; i < 9; i++) { const cx = 420 + i * 110, near = Math.abs(cx - x) < 200, y = near ? 260 + 10 * Math.sin(t * 5 + i) : 500; s += `<rect x="${cx - 18}" y="${y - 40}" width="36" height="80" rx="18" fill="none" stroke="${MG_K}" stroke-width="7" transform="rotate(${near ? 0 : 30 * Math.sin(i)} ${cx} ${y})"/>`; } }
      else { s += field(880, 320, 360, t, 4) + bar(880, 320, 360, 110); }
      const def = { field: 'a magnetic field', attract: 'opposites attract', repel: 'like poles repel', clips: 'iron is pulled in' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), m === 'repel' ? MG_N : MG_F);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ mg_atom
  T.mg_atom = {
    custom: true,
    desc: 'Magnets: electrons drawn as big spinning balls with arrows. mode pair (default): two electrons side by side, one spinning with its arrow up and one with its arrow down; their arrows cancel and a faint zero ring pulses. mode lone: an atom whose spare electrons all spin the same way, their arrows adding into one big glowing arrow.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'pair'; let s = mgDrift(t) + g0(t);
      const ball = (x, y, up, ph) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="110" ry="110" fill="#D0EBFF" stroke="${INK}" stroke-width="6"/><ellipse cx="0" cy="0" rx="${110 * Math.abs(Math.cos(t * 3 + ph))}" ry="110" fill="none" stroke="${MG_S}" stroke-width="5"/>${arrow(0, 0, up ? -90 : 90, 170, up ? MG_N : MG_S, 12)}</g>`;
      if (m === 'lone') { s += `<circle cx="880" cy="320" r="40" fill="${MG_K}"/>`; [0, 1, 2].forEach((i) => { const a = t * 0.8 + i * 2.09; s += `<g transform="translate(${880 + 330 * Math.cos(a)} ${320 + 120 * Math.sin(a)}) scale(0.55)">${ball(0, 0, true, i)}</g>`; }); s += `<g opacity="${0.6 + 0.4 * Math.sin(t * 3)}">${arrow(1480, 320, -90, 300, MG_N, 22)}</g>`; }
      else { s += ball(700, 320 + 30 * Math.sin(t * 1.6), true, 0) + ball(1060, 320 - 30 * Math.sin(t * 1.6), false, 1.5) + `<circle cx="1440" cy="320" r="${70 + 10 * Math.sin(t * 3)}" fill="none" stroke="${MG_K}" stroke-width="10" opacity="0.6"/>`; }
      s += '</g>' + L1(330, 112, p.a || (m === 'lone' ? 'spins add up' : 'spins cancel out'), seg(tl, 0.6, 1.1), m === 'lone' ? MG_N : MG_S);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ mg_domain
  T.mg_domain = {
    custom: true,
    desc: 'Magnets: a big slab of iron cut into a grid of domains, each a box with an arrow. mode random (default): arrows point every which way and wobble. mode align: a magnet glides past and the arrows swing one by one to point the same way. mode hammer: the slab lies north to south while a hammer taps it and the arrows jolt into line. mode heat: flames under the slab and the lined-up arrows start spinning and scramble.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'random'; let s = mgDrift(t) + g0(t); const cols = 6, rows = 3, cw = 140, x0 = 880 - cols * cw / 2 + cw / 2, y0 = 320 - (rows - 1) * cw / 2;
      s += `<rect x="${x0 - cw / 2 - 10}" y="${y0 - cw / 2 - 10}" width="${cols * cw + 20}" height="${rows * cw + 20}" rx="18" fill="#DEE2E6" stroke="${INK}" stroke-width="7"/>`;
      const k = m === 'align' ? clamp((t * 0.3) % 1.3) : m === 'hammer' ? clamp(Math.floor(t * 1.2) / 6) : m === 'heat' ? 1 - clamp((t * 0.3) % 1.2) : 0;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, rand = 360 * rnd(i + 11) + 20 * Math.sin(t * 2 + i) + (m === 'heat' ? t * 200 * (1 - k) * (rnd(i) - 0.5) : 0), on = m === 'align' ? clamp(k * 1.4 - c / cols * 0.6) : k, ang = rand * (1 - on); s += `<rect x="${x0 + c * cw - cw / 2 + 6}" y="${y0 + r * cw - cw / 2 + 6}" width="${cw - 12}" height="${cw - 12}" rx="10" fill="#F8F9FA" stroke="${MG_K}" stroke-width="3"/>` + arrow(x0 + c * cw, y0 + r * cw, ang, 100, on > 0.9 ? MG_N : INK, 9); }
      if (m === 'align') s += bar(300 + 1160 * clamp((t * 0.3) % 1.3), 80, 240, 70);
      if (m === 'hammer') { const hit = Math.sin(t * 7.5) > 0.7; s += `<g transform="rotate(${hit ? 10 : -25} 1500 120)"><rect x="1300" y="70" width="140" height="90" rx="12" fill="${MG_K}" stroke="${INK}" stroke-width="6"/><rect x="1430" y="100" width="220" height="30" rx="10" fill="#A47148" stroke="${INK}" stroke-width="5"/></g>`; }
      if (m === 'heat') for (let i = 0; i < 6; i++) s += flame(420 + i * 180, 590, t + i, 0.6);
      const def = { random: 'pointing every way', align: 'lining up', hammer: 'tapped into line', heat: 'heat scrambles' }[m];
      s += '</g>' + L1(m === 'hammer' ? 280 : 1460, 112, p.a || def, seg(tl, 0.6, 1.1), m === 'heat' ? MG_O : INK);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ mg_metal
  T.mg_metal = {
    custom: true,
    desc: 'Magnets: a magnet held over everyday metal things. mode iron (default): an iron nail, a steel bolt and a washer jump up and stick to the magnet. mode others: a copper pipe, a gold ring, a silver spoon and an aluminum can sit still while the magnet passes over them.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'iron'; let s = mgDrift(t) + g0(t); const mx = 520 + 720 * (0.5 + 0.5 * Math.sin(t * 0.7));
      s += field(mx, 150, 340, t, 2, 0.5) + bar(mx, 150 + 20 * Math.sin(t * 2), 340, 100, 0) + `<rect x="300" y="520" width="1160" height="20" fill="#A47148"/>`;
      const items = m === 'iron' ? [['nail', '#868E96'], ['bolt', '#495057'], ['washer', '#ADB5BD']] : [['pipe', '#D9480F'], ['ring', '#FAB005'], ['spoon', '#CED4DA'], ['can', '#E9ECEF']];
      items.forEach(([kind, col], i) => { const cx = 460 + i * (m === 'iron' ? 420 : 300), near = m === 'iron' && Math.abs(cx - mx) < 220, y = near ? 260 : 450; let g = '';
        if (kind === 'nail' || kind === 'bolt') g = `<rect x="-16" y="-70" width="32" height="140" rx="6" fill="${col}" stroke="${INK}" stroke-width="5"/><rect x="-40" y="-80" width="80" height="20" rx="6" fill="${col}" stroke="${INK}" stroke-width="5"/>`;
        else if (kind === 'washer' || kind === 'ring') g = `<circle r="56" fill="none" stroke="${col}" stroke-width="26"/><circle r="70" fill="none" stroke="${INK}" stroke-width="4"/>`;
        else if (kind === 'pipe') g = `<rect x="-120" y="-30" width="240" height="60" rx="14" fill="${col}" stroke="${INK}" stroke-width="5"/>`;
        else if (kind === 'spoon') g = `<ellipse cx="-60" cy="0" rx="50" ry="34" fill="${col}" stroke="${INK}" stroke-width="5"/><rect x="-10" y="-10" width="150" height="20" rx="10" fill="${col}" stroke="${INK}" stroke-width="5"/>`;
        else g = `<rect x="-50" y="-80" width="100" height="160" rx="18" fill="${col}" stroke="${INK}" stroke-width="5"/><rect x="-50" y="-30" width="100" height="50" fill="#74C0FC"/>`;
        s += `<g transform="translate(${cx + (m === 'others' ? 6 * Math.sin(t * 3 + i) : 0)} ${y}) rotate(${near ? 0 : 6 * Math.sin(i) + (m === 'others' ? 4 * Math.sin(t * 2.5 + i) : 0)})">${g}</g>`; });
      s += '</g>' + L1(1300, 112, p.a || (m === 'iron' ? 'iron sticks' : 'these stay put'), seg(tl, 0.6, 1.1), m === 'iron' ? MG_G : MG_K);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ mg_cut
  T.mg_cut = {
    custom: true,
    desc: 'Magnets: cutting a bar magnet. mode cut (default): a long bar magnet splits down the middle and the two halves slide apart, each one showing its own N and S. mode again: the two halves split again into four short magnets, every one with an N and an S.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'cut'; let s = mgDrift(t) + g0(t); const k = clamp(((t * 0.4) % 1.3) / 0.8), gap = 220 * eio(k);
      if (m === 'again') { [-3, -1, 1, 3].forEach((i) => { s += bar(880 + i * (130 + gap * 0.4), 320, 240, 100); }); }
      else { if (k < 0.05) s += bar(880, 320, 720, 120); else s += bar(880 - 180 - gap / 2, 320, 360, 120) + bar(880 + 180 + gap / 2, 320, 360, 120); s += `<line x1="880" y1="${150 - 30 * (1 - k)}" x2="880" y2="${200 - 30 * (1 - k)}" stroke="${MG_K}" stroke-width="10" opacity="${1 - k}"/>`; }
      s += '</g>' + L1(330, 505, p.a || (m === 'again' ? 'still two poles each' : 'two new magnets'), seg(tl, 0.6, 1.1), MG_F);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ mg_heat
  T.mg_heat = {
    custom: true,
    desc: 'Magnets: the iron wire demo. mode hot (default): an iron wire stretched between two posts glows red hot and a magnet hanging next to it swings away and drops. mode cool: the wire fades back to gray and the magnet swings back and sticks to it again. A big temperature from field a can show beside it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'hot'; let s = mgDrift(t) + g0(t); const k = clamp((t * 0.35) % 1.2), hot = m === 'hot' ? k : 1 - k;
      s += `<rect x="360" y="180" width="40" height="340" fill="#A47148" stroke="${INK}" stroke-width="5"/><rect x="1180" y="180" width="40" height="340" fill="#A47148" stroke="${INK}" stroke-width="5"/>`;
      s += `<line x1="400" y1="300" x2="1180" y2="300" stroke="rgb(${Math.round(134 + 110 * hot)},${Math.round(142 - 80 * hot)},${Math.round(150 - 110 * hot)})" stroke-width="16"/>`; if (hot > 0.6) s += `<line x1="400" y1="300" x2="1180" y2="300" stroke="#FF6B6B" stroke-width="30" opacity="${(hot - 0.6) * 1.5}"/>`;
      const sw = hot > 0.7 ? 35 : 0; s += `<g transform="rotate(${sw} 790 90)"><line x1="790" y1="90" x2="790" y2="${300 - 60}" stroke="${INK}" stroke-width="4"/>${bar(790, 300 - 30, 160, 60, 90)}</g>`;
      if (m === 'hot') s += flame(560, 560, t, 0.7) + flame(1020, 560, t + 1, 0.7);
      if (p.a) s += big(1480, 330, p.a, 100, MG_O);
      s += '</g>' + (p.a ? '' : L1(330, 112, p.b || (m === 'hot' ? 'too hot to stick' : 'cooled: it sticks'), seg(tl, 0.6, 1.1), m === 'hot' ? MG_O : MG_S));
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ mg_fridge
  T.mg_fridge = {
    custom: true,
    desc: 'Magnets: fridge magnets. mode door (default): a fridge door with colorful notes held up by flat magnets that wiggle slightly. mode stripes: a cutaway of a flat fridge magnet against the steel door, showing narrow alternating red N and blue S stripes, with short field loops dipping into the door from each N stripe to the next S stripe. mode make: a long flexible sheet slides over a row of magnets set in alternating directions, and stripes appear on it as it passes.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'door'; let s = mgDrift(t) + g0(t);
      if (m === 'stripes') { s += `<rect x="260" y="380" width="1240" height="90" fill="#CED4DA" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 12; i++) s += `<rect x="${300 + i * 96}" y="290" width="96" height="90" fill="${i % 2 ? MG_S : MG_N}" stroke="${INK}" stroke-width="3"/>`; for (let i = 0; i < 11; i++) s += `<path d="M${348 + i * 96},380 Q${396 + i * 96},${450 + 6 * Math.sin(t * 3 + i)} ${444 + i * 96},380" fill="none" stroke="${MG_F}" stroke-width="5" stroke-dasharray="12 8" stroke-dashoffset="${-t * 40 * (i % 2 ? -1 : 1)}"/>`; }
      else if (m === 'make') { const k = (t * 0.25) % 1; for (let i = 0; i < 6; i++) s += bar(500 + i * 160, 470, 140, 60, 90, i % 2 === 1); const sx = 200 + 1100 * k; s += `<rect x="${sx - 500}" y="330" width="600" height="60" fill="#495057" stroke="${INK}" stroke-width="4"/>`; for (let i = 0; i < 12; i++) { const x = sx - 500 + i * 50; if (x < 1400 && x > 380 && x < sx + 100) s += `<rect x="${x}" y="330" width="50" height="60" fill="${Math.floor((x - 420) / 80) % 2 ? MG_S : MG_N}" opacity="0.8"/>`; } }
      else { s += `<rect x="560" y="60" width="640" height="500" rx="24" fill="#F1F3F5" stroke="${INK}" stroke-width="7"/><rect x="1130" y="200" width="24" height="160" rx="10" fill="${MG_K}"/>`; [['#FFE066', 680, 160], ['#B2F2BB', 900, 200], ['#FFC9C9', 720, 380], ['#A5D8FF', 960, 400]].forEach(([c, x, y], i) => { s += `<g transform="rotate(${4 * Math.sin(t * 2 + i)} ${x} ${y})"><rect x="${x - 80}" y="${y - 60}" width="160" height="150" fill="${c}" stroke="${INK}" stroke-width="4"/><rect x="${x - 34}" y="${y - 80}" width="68" height="40" rx="8" fill="${[MG_N, MG_S, MG_G, MG_O][i]}" stroke="${INK}" stroke-width="4"/></g>`; }); }
      const def = { door: 'flat fridge magnets', stripes: 'N and S stripes', make: 'magnetized in stripes' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), MG_F);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ mg_earth
  T.mg_earth = {
    custom: true,
    desc: 'Magnets: the Earth. mode compass (default): a big compass whose needle wobbles and settles, beside the Earth with faint purple field loops around it. mode core: a cutaway Earth showing the hot outer core with swirling orange loops of moving iron.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'compass'; let s = mgDrift(t) + g0(t);
      const earth = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4DABF7" stroke="${INK}" stroke-width="6"/><path d="M${x - r * 0.5},${y - r * 0.4} q${r * 0.3},-${r * 0.3} ${r * 0.6},0 q-${r * 0.1},${r * 0.4} -${r * 0.4},${r * 0.5} Z" fill="${MG_G}"/><path d="M${x + r * 0.1},${y + r * 0.2} q${r * 0.3},-${r * 0.1} ${r * 0.5},${r * 0.2} q-${r * 0.2},${r * 0.4} -${r * 0.5},${r * 0.3} Z" fill="${MG_G}"/>`;
      if (m === 'core') { s += `<circle cx="880" cy="320" r="260" fill="#4DABF7" stroke="${INK}" stroke-width="6"/><path d="M880,320 L880,60 A260,260 0 0 1 1140,320 Z" fill="#A47148" stroke="${INK}" stroke-width="5"/><circle cx="880" cy="320" r="170" fill="${MG_O}" stroke="${INK}" stroke-width="5"/><circle cx="880" cy="320" r="70" fill="#FFE066" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 4; i++) { const a = t * 1.2 + i * 1.57; s += `<ellipse cx="${880 + 120 * Math.cos(a)}" cy="${320 + 120 * Math.sin(a)}" rx="40" ry="22" fill="none" stroke="#C92A2A" stroke-width="6" transform="rotate(${a * 57} ${880 + 120 * Math.cos(a)} ${320 + 120 * Math.sin(a)})"/>`; } }
      else { s += field(520, 320, 120, t, 3, 1.2) + earth(520, 320, 150); const ang = -90 + 25 * Math.exp(-((t * 0.6) % 3)) * Math.sin(t * 6); s += `<circle cx="1280" cy="320" r="200" fill="#FFF" stroke="${INK}" stroke-width="8"/><g transform="rotate(${ang + 90} 1280 320)"><path d="M1280,140 L1310,320 L1250,320 Z" fill="${MG_N}" stroke="${INK}" stroke-width="4"/><path d="M1280,500 L1310,320 L1250,320 Z" fill="#DEE2E6" stroke="${INK}" stroke-width="4"/></g><circle cx="1280" cy="320" r="14" fill="${INK}"/>`; }
      s += '</g>' + L1(330, 505, p.a || (m === 'core' ? 'moving iron inside' : 'a giant magnet'), seg(tl, 0.6, 1.1), m === 'core' ? MG_O : MG_F);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ mg_kinds
  T.mg_kinds = {
    custom: true,
    desc: 'Magnets: kinds of magnets. mode hard (default): a permanent bar magnet holding a paper clip with field loops on all the time. mode soft: an iron nail picks up clips only while a magnet touches it; when the magnet lifts away the clips fall. mode electro: a coil around a nail wired to a battery with a switch; when the switch closes the clips jump up, when it opens they drop. mode neo: a small shiny disc magnet beside three element tiles drawn as plain colored squares labelled by color only, pulsing.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'hard'; let s = mgDrift(t) + g0(t); const on = Math.sin(t * 2.2) > 0;
      const clipsAt = (x, y, n, hang) => { let g = ''; for (let i = 0; i < n; i++) g += `<rect x="${x - 50 + i * 40}" y="${hang ? y : 500}" width="28" height="64" rx="14" fill="none" stroke="${MG_K}" stroke-width="6"/>`; return g; };
      if (m === 'soft') { const lift = 0.5 + 0.5 * Math.sin(t * 1.4); s += `<rect x="860" y="200" width="40" height="220" rx="8" fill="${MG_K}" stroke="${INK}" stroke-width="5"/>` + bar(880, 60 + 90 * lift, 260, 80, 0); for (let i = 0; i < 3; i++) s += `<rect x="${830 + i * 40}" y="${430 + 70 * clamp((0.45 - lift) * 4) * (1 + i * 0.1)}" width="28" height="64" rx="14" fill="none" stroke="${MG_K}" stroke-width="6"/>`; }
      else if (m === 'electro') { s += `<g transform="translate(${40 * Math.sin(t * 1.1)} ${15 * Math.sin(t * 1.7)})">`; s += `<rect x="860" y="160" width="40" height="240" rx="8" fill="${MG_K}" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 8; i++) s += `<ellipse cx="880" cy="${190 + i * 26}" rx="50" ry="12" fill="none" stroke="#D9480F" stroke-width="7"/>`; s += `<circle cx="880" cy="280" r="${on ? 150 + 20 * Math.sin(t * 6) : 0}" fill="#FFE066" opacity="0.25"/><rect x="1180" y="240" width="160" height="90" rx="10" fill="${MG_O}" stroke="${INK}" stroke-width="5"/><path d="M930,190 L1180,250 M930,380 L1030,380 L${on ? 1110 : 1100},${on ? 380 : 330} M1120,380 L1180,320" stroke="${INK}" stroke-width="6" fill="none"/>` + clipsAt(880, 410, 3, on); if (on) { s += field(880, 280, 60, t, 2, 0.8); for (let i = 0; i < 8; i++) { const a2 = t * 5 + i * 0.785; s += `<circle cx="${880 + 50 * Math.cos(a2)}" cy="${190 + ((t * 80 + i * 26) % 208)}" r="9" fill="#FFE066" stroke="${INK}" stroke-width="2"/>`; } } s += '</g>'; }
      else if (m === 'neo') { s += `<ellipse cx="620" cy="330" rx="170" ry="60" fill="#CED4DA" stroke="${INK}" stroke-width="6"/><ellipse cx="620" cy="300" rx="170" ry="60" fill="#E9ECEF" stroke="${INK}" stroke-width="6"/>`; ['#868E96', '#FAB005', '#7048E8'].forEach((c, i) => { s += `<rect x="${1000 + i * 180}" y="${250 + 10 * Math.sin(t * 2 + i)}" width="140" height="140" rx="18" fill="${c}" stroke="${INK}" stroke-width="6"/>`; }); s += `<path d="M800,310 L980,310" stroke="${MG_F}" stroke-width="8" stroke-dasharray="20 12" stroke-dashoffset="${-t * 40}"/>`; }
      else { const dx = 60 * Math.sin(t * 0.9); s += field(880 + dx, 260, 360, t, 3) + bar(880 + dx, 260, 360, 110) + `<g transform="rotate(${15 * Math.sin(t * 2)} ${1040 + dx} 316)">${clipsAt(1040 + dx, 330, 1, true)}</g>`; }
      const def = { hard: 'always magnetic', soft: 'only near a magnet', electro: 'on with electricity', neo: 'iron, boron, neodymium' }[m];
      s += '</g>' + L1(m === 'neo' ? 380 : 330, 112, p.a || def, seg(tl, 0.6, 1.1), MG_F);
      return out(p, s, tl, L, 'lab');
    },
  };
})(MK);
