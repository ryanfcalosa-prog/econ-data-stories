// Topic pack: soap. Wide scenes (1760 x 600): the interrogation, water vs oil, the two-faced molecule, saponification,
// micelles, enveloped viruses, skin ridges, the myth board, three sinks, hard water, the 20-second countdown.
//   templates: sp_room, sp_water, sp_agent, sp_saponify, sp_micelle, sp_virus, sp_ridges, sp_board, sp_temps, sp_hard, sp_count
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, bob, rnd, esc, rg, lg } = MK;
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
  const lab = (x, y, text, k = 1, col = INK, size = 34) => {
    if (k <= 0 || !text || !String(text).trim()) return '';
    const w = 56 + MK.textW(text, size, 900) * 1.02;
    return `<g transform="translate(${x} ${y}) scale(${eb(clamp(k))})" filter="url(#soft)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 2}" rx="${size}" fill="#FFF" stroke="${col}" stroke-width="5"/><text y="${size * 0.36}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  };
  const lead = (x0, y0, x1, y1, k) => k <= 0 || MK.CLEAN ? '' : `<path d="M${x0},${y0} L${lerp(x0, x1, clamp(k))},${lerp(y0, y1, clamp(k))}" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11"/><circle cx="${x1}" cy="${y1}" r="${9 * clamp(k * 2 - 1)}" fill="#FFF" stroke="${INK}" stroke-width="4"/>`;
  const big = (x, y, text, size = 96, col = '#FF8A1F') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" stroke="${INK}" stroke-width="${size / 9}" paint-order="stroke" data-k="widget">${esc(text)}</text>`;
  const small = (x, y, text, size = 32, col = '#5B4A40') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const commas = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const flame = (x, y, s = 1, op = 1, t = 0) => op <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${s * (1 + 0.06 * Math.sin(t * 9 + x))})" opacity="${clamp(op)}"><path d="M0,-30 C14,-14 22,-2 18,12 C14,26 -14,26 -18,12 C-22,-2 -10,-10 -4,-22 C-2,-12 4,-10 0,-30 Z" fill="${rg('#FFE27A', '#FF8A1F', '#D7301E', 0.5, 0.7)}" stroke="#8C2A10" stroke-width="3"/></g>`;
  const snow = (x, y, s = 1, op = 1, r = 0) => op <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${clamp(op)}" stroke="#2F6FD9" stroke-width="5" stroke-linecap="round">${[0, 60, 120].map(a => `<line x1="0" y1="-18" x2="0" y2="18" transform="rotate(${a})"/>`).join('')}</g>`;
  const bolt = (x, y, s = 1, op = 1) => op <= 0 ? '' : `<path transform="translate(${x} ${y}) scale(${s})" opacity="${clamp(op)}" d="M4,-22 L-12,4 L0,4 L-6,24 L14,-4 L2,-4 Z" fill="#5CC8FF" stroke="#1F4E9A" stroke-width="3"/>`;
  function thermo(x, y, h, k, col = '#E0464E', label = '') {
    const fill = h * clamp(k);
    return `<g filter="url(#soft)"><rect x="${x - 18}" y="${y - h}" width="36" height="${h + 10}" rx="18" fill="#FFF" stroke="${INK}" stroke-width="6"/><circle cx="${x}" cy="${y + 22}" r="30" fill="${col}" stroke="${INK}" stroke-width="6"/><rect x="${x - 8}" y="${y - fill}" width="16" height="${fill + 14}" rx="8" fill="${col}"/></g>` + (label ? small(x, y + 92, label, 28, INK) : '');
  }
  function meter(x, y, r, k, label) {
    const a = lerp(-110, 110, clamp(k)) * Math.PI / 180;
    let g = MK.card(x - r - 26, y - r - 26, 2 * r + 52, 2 * r + 80) + `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF" stroke="${INK}" stroke-width="6"/>`;
    for (let i = 0; i <= 6; i++) { const b = lerp(-110, 110, i / 6) * Math.PI / 180; g += `<line x1="${x + Math.sin(b) * r * 0.8}" y1="${y - Math.cos(b) * r * 0.8}" x2="${x + Math.sin(b) * r * 0.96}" y2="${y - Math.cos(b) * r * 0.96}" stroke="${i > 4 ? '#E0464E' : INK}" stroke-width="5"/>`; }
    g += `<line x1="${x}" y1="${y}" x2="${x + Math.sin(a) * r * 0.78}" y2="${y - Math.cos(a) * r * 0.78}" stroke="#E0464E" stroke-width="8" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="10" fill="${INK}"/>`;
    return g + small(x, y + r + 40, label, 26, INK);
  }
  // a phone, front view, local box 220 x 420 centred; bar = battery fraction shown on screen
  function phone(x, y, s, o = {}) {
    const bar = clamp(o.bar === undefined ? 1 : o.bar), col = bar < 0.2 ? '#E0464E' : bar < 0.5 ? '#FFB020' : '#3CC46B';
    let g = `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-110" y="-210" width="220" height="420" rx="34" fill="${o.caseCol || '#2E343C'}" stroke="${INK}" stroke-width="8"/>`;
    g += `<rect x="-94" y="-190" width="188" height="380" rx="22" fill="${o.screen || lg('#2B3A67', '#4C6FB5')}"/>`;
    if (o.frost) g += `<rect x="-94" y="-190" width="188" height="380" rx="22" fill="#E8F6FF" opacity="${0.75 * o.frost}"/>`;
    g += `<rect x="-46" y="-40" width="84" height="44" rx="8" fill="none" stroke="#FFF" stroke-width="6"/><rect x="40" y="-28" width="8" height="20" rx="3" fill="#FFF"/><rect x="-40" y="-34" width="${72 * bar}" height="32" rx="4" fill="${col}"/>`;
    if (o.pct !== undefined) g += `<text y="60" text-anchor="middle" font-weight="900" font-size="46" fill="#FFF" data-k="widget">${esc(o.pct)}</text>`;
    if (o.note) g += `<rect x="-90" y="-180" width="180" height="62" rx="14" fill="#FFF" opacity="0.95"/><text y="-140" text-anchor="middle" font-weight="900" font-size="20" fill="${INK}" data-k="widget">${esc(o.note)}</text>`;
    return g + '</g>';
  }

  const T = MK.TEMPLATES;
  const titleOver = (p, tl, L) => MK.title(L, p.title, seg(tl, 0.1, 0.45));
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) });
  // --- shared drawings
  const HEAD = '#4C9BFF', TAIL = '#F2A93B', GREASE = '#E8C15A';
  // soap molecule: charged head + zigzag tail; ang in degrees (tail direction)
  function soap(x, y, s, ang, t, o = {}) {
    let d = 'M0,0'; const n = o.n || 6;
    for (let i = 0; i < n; i++) d += ` l14,${i % 2 ? -10 : 10}`;
    const wig = o.still ? 0 : 6 * Math.sin(t * 6 + x * 0.05);
    return `<g transform="translate(${x} ${y}) rotate(${ang + wig}) scale(${s})"><path d="${d}" fill="none" stroke="${TAIL}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle r="14" fill="${HEAD}" stroke="${INK}" stroke-width="4"/><text y="6" text-anchor="middle" font-weight="900" font-size="16" fill="#FFF">−</text></g>`;
  }
  // water molecule: V shape, oxygen red (−), hydrogens blue (+)
  const water = (x, y, s, ang) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><line x1="0" y1="0" x2="-16" y2="14" stroke="${INK}" stroke-width="4"/><line x1="0" y1="0" x2="16" y2="14" stroke="${INK}" stroke-width="4"/><circle r="14" fill="#E0464E" stroke="${INK}" stroke-width="3"/><circle cx="-18" cy="16" r="8" fill="#8FC4F5" stroke="${INK}" stroke-width="3"/><circle cx="18" cy="16" r="8" fill="#8FC4F5" stroke="${INK}" stroke-width="3"/></g>`;
  const germ = (x, y, s, t, kind = 'rod') => kind === 'rod'
    ? `<g transform="translate(${x} ${y}) rotate(${20 * Math.sin(t + x)}) scale(${s})"><rect x="-26" y="-11" width="52" height="22" rx="11" fill="#7DCB6B" stroke="#2E6B2A" stroke-width="4"/></g>`
    : `<g transform="translate(${x} ${y}) rotate(${t * 20}) scale(${s})">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="0" y1="0" x2="${26 * Math.cos(i * 0.785)}" y2="${26 * Math.sin(i * 0.785)}" stroke="#B4501F" stroke-width="4"/>`).join('')}<circle r="17" fill="#F28C5A" stroke="#B4501F" stroke-width="4"/></g>`;
  // micelle: ring of soaps with tails inward around a grease core
  function micelle(x, y, r, t, o = {}) {
    let g = `<circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="${GREASE}" opacity="0.9"/>`;
    if (o.germ) g += germ(x, y, 0.6, t, o.germ);
    const n = Math.round(r / 5);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * 0.3; g += soap(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.55, a * 180 / Math.PI + 180, t, { n: 4, still: true }); }
    return g;
  }

  // ================================================================ sp_room
  T.sp_room = {
    custom: true,
    desc: 'Soap: interrogation room; a soap molecule under a swinging lamp between a water drop and a grease blob, taking a badge from each.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const sw = 14 * Math.sin(t * 1.3);
      let s = `<rect x="0" y="0" width="1760" height="600" fill="#1F1A2B" opacity="0.85"/>`;
      s += `<g transform="rotate(${sw} 880 -40)"><line x1="880" y1="-40" x2="880" y2="90" stroke="#9AA3AE" stroke-width="5"/><path d="M820,90 L940,90 L910,140 L850,140 Z" fill="#3E4650"/><path d="M850,140 L600,600 L1160,600 L910,140 Z" fill="#FFF3B0" opacity="0.22"/></g>`;
      s += `<rect x="560" y="420" width="640" height="30" rx="8" fill="#6B747F"/>` + soap(820 + sw, 380, 2.2, 0, t);
      s += `<g transform="translate(330 360)"><path d="M0,-110 C40,-50 80,0 80,40 A80,80 0 0 1 -80,40 C-80,0 -40,-50 0,-110 Z" fill="#8FD3FF" stroke="#2F6FD9" stroke-width="6"/><text x="-30" y="20" font-weight="900" font-size="34" fill="#E0464E">−</text><text x="20" y="50" font-weight="900" font-size="34" fill="#2F6FD9">+</text></g>`;
      s += `<path d="M1350,330 Q1430,250 1520,320 Q1580,380 1500,440 Q1400,480 1340,420 Q1290,370 1350,330 Z" fill="${lg('#FFE38A', '#D9A43A')}" stroke="#9A6A1A" stroke-width="6"/>`;
      const k1 = eio(seg(tl, 0.8, 1.8)), k2 = eio(seg(tl, 1.6, 2.6));
      s += `<rect x="${lerp(420, 760, k1)}" y="400" width="60" height="40" rx="6" fill="${HEAD}" stroke="${INK}" stroke-width="4"/><rect x="${lerp(1280, 960, k2)}" y="400" width="60" height="40" rx="6" fill="${TAIL}" stroke="${INK}" stroke-width="4"/>`;
      s += lab(330, 540, p.a || 'water', 1, '#2F6FD9', 28) + lab(1440, 540, p.b || 'grease', 1, '#9A6A1A', 28);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ sp_water
  T.sp_water = {
    custom: true,
    desc: 'Soap: water molecules (− oxygen, + hydrogens) cling together (mode oil: an oil drop gets squeezed out; mode tap: rinse water slides past grease on a fingertip).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'tap') {
        s += `<path d="M700,0 L700,80 Q700,120 740,120 L820,120" fill="none" stroke="#9AA3AE" stroke-width="40"/>`;
        for (let i = 0; i < 10; i++) { const q = (t * 1.2 + i / 10) % 1, y = 140 + q * 420, x = y > 300 ? 800 + (i % 2 ? 1 : -1) * Math.min(120, (y - 300) * 0.8) : 800; s += `<ellipse cx="${x}" cy="${y}" rx="12" ry="18" fill="#8FD3FF" stroke="#2F6FD9" stroke-width="3"/>`; }
        s += `<ellipse cx="800" cy="340" rx="140" ry="40" fill="${GREASE}" stroke="#9A6A1A" stroke-width="5"/>` + germ(760, 335, 0.6, t) + germ(850, 340, 0.6, t, 'virus');
        s += `<g transform="translate(${40 * Math.sin(t * 1.1)} ${14 * Math.sin(t * 1.7)})"><path d="M560,600 L560,380 Q560,330 620,330 L980,330 Q1040,330 1040,380 L1040,600" fill="${lg('#F6C9A8', '#D99C78')}" stroke="#8C5A3C" stroke-width="6" opacity="0.9"/>`;
        s += `<ellipse cx="800" cy="320" rx="140" ry="36" fill="${GREASE}" stroke="#9A6A1A" stroke-width="5"/>` + germ(760, 318, 0.6, t) + germ(850, 322, 0.6, t, 'virus') + '</g>';
        s += lab(1350, 240, p.a || 'water slides past', seg(tl, 0.8, 1.3), '#2F6FD9', 30);
        return out(p, s, tl, L, 'bathroom');
      }
      const oil = p.mode === 'oil', k = eio(seg(tl, 0.8, d * 0.7));
      for (let i = 0; i < 40; i++) {
        let x = 160 + (i % 10) * 160 + 30 * Math.sin(t * 2.6 + i), y = 110 + Math.floor(i / 10) * 120 + 26 * Math.cos(t * 2.2 + i * 2);
        if (oil) { const dx = x - 880, dy = y - 300, r = Math.hypot(dx, dy) || 1; if (r < 330) { x = 880 + dx / r * lerp(r, 330, k); y = 300 + dy / r * lerp(r, 330, k); } }
        s += water(x, y, 1.1, 40 * Math.sin(t + i));
      }
      if (oil) { s += `<ellipse cx="880" cy="300" rx="${60 + 200 * k}" ry="${50 + 150 * k}" fill="${GREASE}" stroke="#9A6A1A" stroke-width="5" opacity="0.95"/>`; for (let i = 0; i < 6; i++) { let dd = `M${760 + (i % 3) * 80},${250 + Math.floor(i / 3) * 80}`; for (let j = 0; j < 5; j++) dd += ` l14,${j % 2 ? -10 : 10}`; s += `<path d="${dd}" fill="none" stroke="#9A6A1A" stroke-width="5" opacity="${k}"/>`; } }
      s += lab(880, 505, p.a || (oil ? 'oil: no charges' : 'water clings to water'), seg(tl, 1, 1.5), oil ? '#9A6A1A' : '#2F6FD9', 28);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ sp_agent
  T.sp_agent = {
    custom: true,
    desc: 'Soap: one big soap molecule scanned: charged head (loves water) and oily tail (loves oil); mode inwater: water crowds the head, the tail twists away.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'inwater') {
        for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + t * 0.4; s += water(560 + Math.cos(a) * (110 + 10 * Math.sin(t * 3 + i)), 300 + Math.sin(a) * (110 + 10 * Math.sin(t * 3 + i)), 0.9, a * 57 + 90); }
        s += soap(560, 300, 4.5, 8 * Math.sin(t * 1.5), t, { n: 10, still: true });
      } else {
        s += soap(560, 300, 4.5, 0, t, { n: 10, still: true });
        const bx = 400 + ((t * 0.35) % 1) * 900;
        s += `<rect x="${bx}" y="160" width="14" height="280" fill="#7CF0FF" opacity="0.5"/>`;
      }
      s += lab(560, 120, p.a || 'charged head: loves water', seg(tl, 0.8, 1.3), '#2F6FD9', 30) + lab(1250, 460, p.b || 'oily tail: loves oil', seg(tl, d * 0.45, d * 0.45 + 0.5), '#B45309', 30);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ sp_saponify
  T.sp_saponify = {
    custom: true,
    desc: 'Soap: water through wood ash drips out as lye; lye splits a fat (three tails on a backbone) into three soap molecules plus glycerol.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', year: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'ash') {
        s += `<g transform="rotate(${9 * Math.sin(t * 1.6)} 690 120)"><path d="M560,120 L820,120 L760,330 L620,330 Z" fill="#B88A55" stroke="${INK}" stroke-width="6"/><ellipse cx="690" cy="130" rx="130" ry="26" fill="#8C8C8C"/>`;
        for (let i = 0; i < 5; i++) { const q = (t * 0.6 + i / 5) % 1; s += `<circle cx="${620 + i * 35 + 10 * Math.sin(t * 2 + i)}" cy="${110 - q * 90}" r="${8 + 10 * q}" fill="#BDBDBD" opacity="${0.7 * (1 - q)}"/>`; }
        s += '</g>';
        for (let i = 0; i < 8; i++) { const q = (t * 1.2 + i / 8) % 1; s += `<ellipse cx="${690 + (i % 3 - 1) * 22}" cy="${340 + q * 170}" rx="13" ry="19" fill="#C9B6F2" stroke="#6B4FB8" stroke-width="3"/>`; }
        { const w = 6 * Math.sin(t * 6); s += `<g transform="rotate(${-35 + 4 * Math.sin(t * 1.3)} 470 40)"><path d="M400,0 L520,0 L510,90 L410,90 Z" fill="#9FD3FF" stroke="${INK}" stroke-width="5"/></g><path d="M520,70 Q${600 + w},${40} ${660 + w},110" fill="none" stroke="#74C0FC" stroke-width="${12 + 3 * Math.sin(t * 7)}" stroke-linecap="round" opacity="0.9"/>`; for (let i = 0; i < 3; i++) { const r = 20 + (((t * 1.1) + i / 3) % 1) * 90; s += `<ellipse cx="690" cy="540" rx="${r}" ry="${r * 0.25}" fill="none" stroke="#6B4FB8" stroke-width="4" opacity="${1 - r / 110}"/>`; } }
        s += `<path d="M590,500 L790,500 L770,580 L610,580 Z" fill="#E8E0FF" stroke="${INK}" stroke-width="5"/>` + lab(1100, 470, p.a || 'lye (alkali)', seg(tl, 0.8, 1.3), '#6B4FB8', 32);
        if (p.year) s += `<g transform="translate(1200 200) scale(${1 + 0.05 * Math.sin(t * 2.2)}) translate(-1200 -200)">${big(1200, 200, p.year, 80, '#B45309')}</g>`;
        return out(p, s, tl, L, 'kitchen');
      }
      const k = eio(seg(tl, 0.8, d * 0.75));
      s += `<rect x="430" y="${170}" width="24" height="260" rx="10" fill="#9AA3AE" stroke="${INK}" stroke-width="4"/>` + small(442, 470, 'glycerol', 26, INK);
      [0, 1, 2].forEach(i => {
        const y0 = 200 + i * 100, x = lerp(470, 880 + i * 160, k), y = lerp(y0, 160 + i * 140, k);
        s += soap(x, y, 2, 0, t, { n: 9, still: k < 0.5 });
        if (k < 0.5) s += `<circle cx="${x}" cy="${y}" r="28" fill="${GREASE}" stroke="#9A6A1A" stroke-width="4"/>`;
      });
      for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i / 4) % 1; s += `<circle cx="${300 + q * 160}" cy="${150 + i * 90}" r="16" fill="#C9B6F2" stroke="#6B4FB8" stroke-width="3" opacity="${1 - q}"/>`; }
      s += lab(1350, 520, p.a || 'fat + alkali = soap', seg(tl, d * 0.5, d * 0.5 + 0.5), '#B45309', 30);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ sp_micelle
  T.sp_micelle = {
    custom: true,
    desc: 'Soap: soap tails dive into a grease blob holding germs on a skin crease; it peels off as a micelle and drifts away (mode drift: many micelles float off).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<path d="M0,520 Q440,470 880,540 T1760,510 L1760,600 L0,600 Z" fill="${lg('#F6C9A8', '#D99C78')}" stroke="#8C5A3C" stroke-width="6"/>`;
      if (p.mode === 'drift') {
        for (let i = 0; i < 7; i++) { const q = (t * 0.12 + i / 7) % 1; s += micelle(1800 - q * 1900, 160 + (i * 61) % 280 + 20 * Math.sin(t + i), 46, t, { germ: i % 3 === 0 ? 'rod' : (i % 3 === 1 ? 'virus' : null) }); }
        s += lab(880, 470, p.a || 'carried off by water', seg(tl, 0.8, 1.3), '#2F6FD9', 30);
        return out(p, s, tl, L, 'micro');
      }
      const k = eio(seg(tl, 0.6, d * 0.5)), lift = eio(seg(tl, d * 0.5, d * 0.9));
      const cx = 880, cy = lerp(470, 280, lift), R = lerp(150, 110, lift);
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${R * (1.4 - 0.4 * lift)}" ry="${R * (0.5 + 0.5 * lift)}" fill="${GREASE}" stroke="#9A6A1A" stroke-width="5"/>` + germ(cx - 40, cy, 0.8, t) + germ(cx + 50, cy - 10, 0.8, t, 'virus');
      const n = 22;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, far = 1 + 1.6 * (1 - k), rx = R * (1.4 - 0.4 * lift) + 26, ry = R * (0.5 + 0.5 * lift) + 26;
        const x = cx + Math.cos(a) * rx * far + (1 - k) * 30 * Math.sin(t * 2 + i), y = cy + Math.sin(a) * ry * far;
        if (y < 500 || lift > 0.4) s += soap(x, y, 0.8, a * 57.3 + 180, t, { n: 5 });
      }
      for (let i = 0; i < 8; i++) s += water(200 + i * 200 + 30 * Math.sin(t + i), 90 + 20 * Math.cos(t * 1.4 + i), 0.8, 30 * Math.sin(t + i));
      s += lab(1450, 300, p.a || 'micelle', seg(tl, d * 0.75, d * 0.75 + 0.4), '#B45309', 32);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ sp_virus
  T.sp_virus = {
    custom: true,
    desc: 'Soap: an enveloped virus with a fatty double-layer coat; soap tails press in (mode burst: it splits; mode compare: soap removes, sanitizer kills).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'compare') {
        const q = (t * 0.25) % 1;
        s += `<path d="M120,500 L760,500" stroke="#D99C78" stroke-width="30" stroke-linecap="round"/>` + micelle(lerp(440, 760, q), lerp(470, 160, q), 50, t, { germ: 'rod' });
        s += small(440, 570, p.a || 'soap + water: removes', 30, '#2F6FD9');
        s += `<path d="M1000,500 L1640,500" stroke="#D99C78" stroke-width="30" stroke-linecap="round"/>` + germ(1320, 470, 1.2, t) + `<g opacity="${0.5 + 0.5 * Math.sin(t * 4)}"><line x1="1280" y1="430" x2="1360" y2="510" stroke="#D7301E" stroke-width="10"/><line x1="1360" y1="430" x2="1280" y2="510" stroke="#D7301E" stroke-width="10"/></g>`;
        for (let i = 0; i < 5; i++) { const qq = (t * 0.8 + i / 5) % 1; s += `<circle cx="${1250 + i * 35}" cy="${300 + qq * 150}" r="8" fill="#BFE6FF" opacity="${1 - qq}"/>`; }
        s += small(1320, 570, p.b || 'sanitizer: kills', 30, '#D7301E');
        return out(p, s, tl, L, 'micro');
      }
      const k = p.mode === 'burst' ? eio(seg(tl, d * 0.35, d * 0.8)) : 0.08 * (1 + Math.sin(t * 2)), cx = 880, cy = 300;
      const n = 30;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + t * 0.15, gap = (Math.abs(Math.sin(a * 1.5)) > 0.95 ? 1 : 0) * k;
        const r1 = 170 + 70 * k * (i % 2 ? 1 : -0.3);
        s += `<circle cx="${cx + Math.cos(a) * (r1 + 18)}" cy="${cy + Math.sin(a) * (r1 + 18)}" r="9" fill="#B9A3E3" stroke="#6B4FB8" stroke-width="2" opacity="${1 - gap}"/><circle cx="${cx + Math.cos(a) * (r1 - 18)}" cy="${cy + Math.sin(a) * (r1 - 18)}" r="9" fill="#B9A3E3" stroke="#6B4FB8" stroke-width="2" opacity="${1 - gap}"/><line x1="${cx + Math.cos(a) * (r1 + 9)}" y1="${cy + Math.sin(a) * (r1 + 9)}" x2="${cx + Math.cos(a) * (r1 - 9)}" y2="${cy + Math.sin(a) * (r1 - 9)}" stroke="#E8C15A" stroke-width="5"/>`;
        if (i % 3 === 0) s += `<line x1="${cx + Math.cos(a) * (r1 + 26)}" y1="${cy + Math.sin(a) * (r1 + 26)}" x2="${cx + Math.cos(a) * (r1 + 56)}" y2="${cy + Math.sin(a) * (r1 + 56)}" stroke="#B4501F" stroke-width="6"/><circle cx="${cx + Math.cos(a) * (r1 + 60)}" cy="${cy + Math.sin(a) * (r1 + 60)}" r="9" fill="#F28C5A"/>`;
      }
      s += `<circle cx="${cx}" cy="${cy}" r="${70 + 40 * k}" fill="#F7B6C4" opacity="${0.7 * (1 - k)}"/>`;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = lerp(330, 190, eio(seg(tl, 0.6, d * 0.4))); s += soap(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, a * 57.3 + 180, t, { n: 5 }); }
      s += lab(1450, 160, p.a || 'fatty coat', seg(tl, 0.6, 1.1), '#6B4FB8', 30) + lab(1450, 440, p.b || 'pried apart', seg(tl, d * 0.6, d * 0.6 + 0.4), '#D7301E', 30);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ sp_ridges
  T.sp_ridges = {
    custom: true,
    desc: 'Soap: skin at germ scale as ridges and canyons with germs in the cracks; rubbing shears the terrain and knocks micelles loose; a stopwatch counts.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', secs: 'num' },
    draw(p, tl, d, t, L) {
      const sh = 40 * Math.sin(t * 5) * seg(tl, 0.8, 1.2);
      let ridge = `M${-60 + sh},560`;
      for (let x = -60; x <= 1820; x += 60) ridge += ` L${x + sh},${430 + 70 * Math.sin(x / 90)}`;
      let s = `<path d="${ridge} L1820,600 L-60,600 Z" fill="${lg('#F6C9A8', '#D99C78')}" stroke="#8C5A3C" stroke-width="6"/>`;
      for (let i = 0; i < 9; i++) { const x = 100 + i * 190, q = ((t * 0.3 + i / 9) % 1), up = seg(tl, 1, 2) * q; s += micelle(x + sh, 470 - up * 200, 30, t, { germ: i % 2 ? 'virus' : 'rod' }); }
      const secs = Math.min(Number(p.secs || 20), Math.floor(tl * 2.2));
      s += `<g transform="translate(1560 130)">${MK.card(-110, -100, 220, 200)}<circle r="70" fill="#FFF" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${56 * Math.sin(secs / 20 * Math.PI * 2)}" y2="${-56 * Math.cos(secs / 20 * Math.PI * 2)}" stroke="#E0464E" stroke-width="7"/><text y="140" text-anchor="middle" font-weight="900" font-size="34" fill="${INK}" data-k="widget">${secs} s</text></g>`;
      s += lab(500, 160, p.a || 'friction knocks it loose', seg(tl, 1, 1.5), '#B45309', 30);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ sp_board
  T.sp_board = {
    custom: true,
    desc: 'Soap: corkboard of myth cards joined by red string; one card at a time gets stamped (items: label + verdict TRUE/FALSE; show = card index).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', show: 'num' },
    draw(p, tl, d, t, L) {
      const I = p.items || [], show = Number(p.show || 0);
      let s = `<rect x="140" y="20" width="1480" height="560" rx="18" fill="#C9935A" stroke="#7A5230" stroke-width="10"/>`;
      const pos = I.map((_, i) => [380 + i * 340, 200 + (i % 2) * 190]);
      for (let i = 1; i < pos.length; i++) s += `<line x1="${pos[i - 1][0]}" y1="${pos[i - 1][1]}" x2="${pos[i][0]}" y2="${pos[i][1]}" stroke="#D7301E" stroke-width="5"/>`;
      I.forEach((it, i) => {
        const [x, y] = pos[i], act = i === show, rot = (i % 2 ? 3 : -3) + (act ? 2 * Math.sin(t * 3) : 0), sc = act ? 1.12 : 0.92;
        s += `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" filter="url(#soft)"><rect x="-140" y="-80" width="280" height="160" rx="8" fill="#FFFDF2" stroke="${INK}" stroke-width="4" opacity="${act ? 1 : 0.75}"/><circle cy="-70" r="10" fill="#E0464E"/><text y="0" text-anchor="middle" font-weight="900" font-size="26" fill="${INK}">${esc(it.label)}</text></g>`;
        const k = i < show ? 1 : (act ? seg(tl, d * 0.55, d * 0.55 + 0.3) : 0);
        if (k > 0 && it.verdict) s += `<g transform="translate(${x} ${y + 40}) rotate(-12) scale(${lerp(1.8, 1, eo(k))})" opacity="${k}"><rect x="-90" y="-30" width="180" height="60" rx="8" fill="none" stroke="${it.verdict === 'TRUE' ? '#2FA36B' : '#D7301E'}" stroke-width="7"/><text y="14" text-anchor="middle" font-weight="900" font-size="38" fill="${it.verdict === 'TRUE' ? '#2FA36B' : '#D7301E'}">${esc(it.verdict)}</text></g>`;
      });
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ sp_temps
  T.sp_temps = {
    custom: true,
    desc: 'Soap: three sinks at different water temperatures; germ counters over each drop by the same amount.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', temps: 'items', note: 'text' },
    draw(p, tl, d, t, L) {
      const S = p.temps || [{ label: '60°F' }, { label: '79°F' }, { label: '100°F' }], k = eo(seg(tl, 0.8, d * 0.8));
      let s = '';
      S.forEach((it, i) => {
        const x = 340 + i * 540;
        s += `<path d="M${x - 180},360 Q${x},520 ${x + 180},360 Z" fill="${lg('#FFFFFF', '#C9D0D8')}" stroke="#5B6470" stroke-width="7"/><rect x="${x - 10}" y="200" width="20" height="60" fill="#9AA3AE"/>`;
        for (let j = 0; j < 5; j++) { const q = (t * 1.3 + j / 5 + i * 0.2) % 1; s += `<ellipse cx="${x + 4 * Math.sin(t * 9 + j)}" cy="${270 + q * 110}" rx="12" ry="18" fill="${['#8FC4F5', '#9FD3FF', '#FFB38A'][i]}" opacity="0.9"/>`; }
        const n = Math.round(8 - 6 * k);
        for (let j = 0; j < n; j++) s += germ(x - 80 + (j % 4) * 50 + 18 * Math.sin(t * 2.4 + j), 110 + Math.floor(j / 4) * 40 + 16 * Math.cos(t * 2.1 + j), 0.6, t + j);
        s += small(x, L.name === 'long' ? 560 : 50, it.label, 40, INK);
      });
      if (p.note) s += lab(880, 470, p.note, seg(tl, d * 0.6, d * 0.6 + 0.5), '#3E7A2F', 28);
      return out(p, s, tl, L, 'bathroom');
    },
  };

  // ================================================================ sp_stat
  T.sp_stat = {
    custom: true,
    desc: 'Soap: a big percentage beside a crowd of 60 little people; a share of them (pct of the crowd) stop sneezing and turn green, on a loop.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', value: 'text', pct: 'num', a: 'text' },
    draw(p, tl, d, t, L) {
      const n = Math.round(60 * Number(p.pct || 18) / 100), k = seg(tl, 0.8, 2);
      let s = `<g transform="translate(400 260) scale(${1 + 0.04 * Math.sin(t * 3)})">${big(0, 40, p.value || '', 130, '#2FA36B')}</g>`;
      for (let i = 0; i < 60; i++) {
        const x = 860 + (i % 12) * 70, y = 90 + Math.floor(i / 12) * 90 + 5 * Math.sin(t * 4 + i * 0.7), well = i < n && ((t * 0.5 + i / n) % 2) > 0.3 * (1 - k) + (1 - k);
        const col = well ? '#7DD18B' : '#F4B183';
        s += `<circle cx="${x}" cy="${y}" r="16" fill="${col}" stroke="${INK}" stroke-width="3"/><path d="M${x - 20},${y + 50} Q${x},${y + 14} ${x + 20},${y + 50} Z" fill="${col}" stroke="${INK}" stroke-width="3"/>`;
        if (!well && i % 5 === 2) { const q = (t * 0.9 + i * 0.13) % 1; s += `<circle cx="${x + 18 + q * 26}" cy="${y - 4 - q * 10}" r="${3 + 4 * q}" fill="#BFE6FF" opacity="${1 - q}"/>`; }
      }
      s += lab(400, 470, p.a || '', seg(tl, 1, 1.5), '#2FA36B', 28);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ sp_hard
  T.sp_hard = {
    custom: true,
    desc: 'Soap: in hard water calcium and magnesium ions grab soap molecules and clump into scum; a grey bathtub ring.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text' },
    draw(p, tl, d, t, L) {
      const k = eio(seg(tl, 0.8, d * 0.7));
      let s = `<path d="M120,260 Q120,560 600,560 Q1080,560 1080,260" fill="${lg('#FFFFFF', '#DDE3E8')}" stroke="#7A828C" stroke-width="8"/><path d="M150,${300 + 6 * Math.sin(t * 2)} Q600,${320 + 6 * Math.sin(t * 2)} 1050,${300 + 6 * Math.sin(t * 2)}" fill="none" stroke="#9AA3AE" stroke-width="${6 + 14 * k}" opacity="0.8"/>`;
      for (let i = 0; i < 6; i++) {
        const cx = lerp(1250 + (i % 3) * 140, 1420, k), cy = lerp(150 + Math.floor(i / 3) * 220, 300, k);
        s += `<g transform="translate(${cx} ${cy})"><circle r="24" fill="${i % 2 ? '#C7E8C7' : '#E8E8E8'}" stroke="${INK}" stroke-width="4"/><text y="8" text-anchor="middle" font-weight="900" font-size="18" fill="${INK}">${i % 2 ? 'Mg' : 'Ca'}</text></g>`;
        s += soap(cx + 30 + 10 * Math.sin(t * 3 + i), cy + 10, 0.9, 20 + 40 * i, t, { n: 5 }) + soap(cx - 30, cy - 10, 0.9, 200 + 40 * i, t, { n: 5 });
      }
      s += lab(600, 180, p.a || 'soap scum', seg(tl, d * 0.5, d * 0.5 + 0.5), '#5B6470', 30);
      return out(p, s, tl, L, 'bathroom');
    },
  };

  // ================================================================ sp_count
  T.sp_count = {
    custom: true,
    desc: 'Soap: overhead sink, soapy hands rubbing, a big countdown and a small molecule inset that cycles (step = which inset).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', from: 'num', to: 'num', step: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const from = Number(p.from ?? 20), to = Number(p.to ?? 0), sec = Math.max(to, Math.ceil(lerp(from, to, clamp(tl / Math.max(1, d - 0.3)))));
      let s = `<ellipse cx="700" cy="330" rx="420" ry="230" fill="${lg('#FFFFFF', '#C9D0D8')}" stroke="#5B6470" stroke-width="8"/><ellipse cx="700" cy="350" rx="300" ry="150" fill="#E8F4FB"/>`;
      const rub = 30 * Math.sin(t * 7);
      const hand = (x, y, ang, col, flip) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${flip} 1)">${[-45, -15, 15, 45].map((fy, j) => `<rect x="40" y="${fy - 13}" width="${[110, 130, 125, 95][j]}" height="26" rx="13" fill="${col}" stroke="#8C5A3C" stroke-width="5"/>`).join('')}<rect x="-20" y="80" width="80" height="26" rx="13" transform="rotate(-35 -20 80)" fill="${col}" stroke="#8C5A3C" stroke-width="5"/><ellipse rx="85" ry="72" fill="${col}" stroke="#8C5A3C" stroke-width="5"/><rect x="-230" y="-45" width="170" height="90" rx="40" fill="${col}" stroke="#8C5A3C" stroke-width="5"/></g>`;
      s += hand(560 + rub, 320, 8, '#EBB898', 1) + hand(840 - rub, 345, -8, '#F2C3A2', -1);
      for (let i = 0; i < 14; i++) { const q = (t * 0.6 + i / 14) % 1; s += `<circle cx="${600 + (i * 37) % 220 + 10 * Math.sin(t * 3 + i)}" cy="${280 + (i * 23) % 120 - 20 * q}" r="${10 + 10 * q}" fill="#FFF" stroke="#C9D7E3" stroke-width="2" opacity="${1 - q * 0.6}"/>`; }
      s += `<g transform="translate(1420 230)">${MK.card(-170, -150, 340, 300)}${big(0, 40, String(sec), 150, sec === 0 ? '#2FA36B' : '#FF8A1F')}</g>`;
      const st = p.step || 'micelle';
      s += `<g transform="translate(1420 510)">${MK.card(-170, -70, 340, 140)}</g>` + (st === 'virus' ? germ(1420, 510, 1, t, 'virus') : micelle(1420, 510, 50, t, { germ: 'rod' }));
      if (p.a) s += lab(700, 580 - 20, p.a, seg(tl, 0.3, 0.6), '#B45309', 28);
      return out(p, s, tl, L, 'bathroom');
    },
  };
})(MK);
