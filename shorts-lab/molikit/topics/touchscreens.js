// Topic pack: touchscreens. Wide scenes (1760 x 600): the 1965 touch display, the layer stack,
// ion-exchanged cover glass, ITO, a mutual-capacitance grid, a finger stealing field, row scanning,
// node centroids, report rate, gloves, water, charger noise, palm rejection, ghost points, separation,
// edge accuracy, a stylus, proximity, cleaning, cracks, thin glass, pressure myth, and in-cell touch.
//   templates: ts_history, ts_stack, ts_glass, ts_ito, ts_grid, ts_report, ts_glove, ts_noise,
//              ts_palm, ts_multi, ts_precision, ts_clean
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, bob, rnd, esc, lg } = MK;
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
  const small = (x, y, text, size = 30, col = '#5B4A40') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const T = MK.TEMPLATES;
  const titleOver = (p, tl, L) => MK.title(L, p.title, seg(tl, 0.1, 0.45));
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'lab', stage: '', over: wide(L, s) + titleOver(p, tl, L) });

  // --- shared drawings (ts prefix)
  const tsFinger = (x, y, s = 1, glove = false, thread = false) => {
    const skin = glove ? '#8194AA' : '#F2C9A5';
    let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
    g += `<rect x="-36" y="-196" width="72" height="166" rx="36" fill="${skin}" stroke="${INK}" stroke-width="7"/>`;
    g += `<circle cx="0" cy="-28" r="40" fill="${skin}" stroke="${INK}" stroke-width="7"/>`;
    g += `<rect x="-50" y="-258" width="100" height="56" rx="22" fill="#4566C8" stroke="${INK}" stroke-width="7"/>`;
    if (thread) for (let i = 0; i < 4; i++) g += `<path d="M${-24 + i * 16},-196 L${-24 + i * 16},-16" stroke="#FFD166" stroke-width="6" stroke-dasharray="9 8"/>`;
    return g + `</g>`;
  };
  const tsField = (x, y, t, k = 1) => {
    let g = '';
    for (let i = 0; i < 5; i++) {
      const w = 44 + i * 16, h = 34 + i * 12, s = Math.sin(t * 3.2 + i) * 6;
      g += `<path d="M${x - w},${y - 16} Q${x - w * 0.3},${y + h + s} ${x},${y + 8} Q${x + w * 0.3},${y + h + s} ${x + w},${y - 16}" fill="none" stroke="#FFD166" stroke-width="6" stroke-linecap="round" opacity="${0.35 + 0.35 * k}"/>`;
    }
    return g;
  };
  const tsGrid = (x, y, w, h, cols, rows, t, scan = -1, gc = -1, gr = -1) => {
    let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${lg('#0E1B2A', '#16324A')}" stroke="${INK}" stroke-width="7"/>`;
    for (let c = 0; c < cols; c++) {
      const gx = x + (c + 0.5) * w / cols;
      g += `<line x1="${gx}" y1="${y + 10}" x2="${gx}" y2="${y + h - 10}" stroke="#2D7D8A" stroke-width="4" opacity="0.85"/>`;
    }
    for (let r = 0; r < rows; r++) {
      const gy = y + (r + 0.5) * h / rows;
      g += `<line x1="${x + 10}" y1="${gy}" x2="${x + w - 10}" y2="${gy}" stroke="#2D7D8A" stroke-width="4" opacity="0.85"/>`;
      if (r === scan) g += `<rect x="${x + 8}" y="${gy - 10}" width="${w - 16}" height="20" rx="10" fill="#FFD166" opacity="0.25"/>`;
    }
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const gx = x + (c + 0.5) * w / cols, gy = y + (r + 0.5) * h / rows;
      g += `<circle cx="${gx}" cy="${gy}" r="${c === gc && r === gr ? 8 + 2 * Math.sin(t * 5) : 4}" fill="#7FE7DC" opacity="0.9"/>`;
    }
    return g;
  };
  const tsPanel = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${lg('#10243A', '#0B1524')}" stroke="${INK}" stroke-width="7"/>`;

  // ================================================================ ts_history
  T.ts_history = {
    custom: true,
    desc: 'Touchscreen history: a 1965 cathode-ray touch display with wires across its face, one finger, one touch point, and a scan line.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', year: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<rect x="380" y="160" width="800" height="330" rx="36" fill="#D8C3A5" stroke="${INK}" stroke-width="9"/>`;
      s += `<rect x="430" y="200" width="700" height="240" rx="20" fill="${lg('#12304A', '#0A1A2A')}" stroke="${INK}" stroke-width="6"/>`;
      for (let i = 0; i < 7; i++) s += `<line x1="${470 + i * 100}" y1="220" x2="${470 + i * 100}" y2="420" stroke="#7FE7DC" stroke-width="4" opacity="0.45"/>`;
      for (let i = 0; i < 4; i++) s += `<line x1="450" y1="${240 + i * 50}" x2="1110" y2="${240 + i * 50}" stroke="#7FE7DC" stroke-width="4" opacity="0.45"/>`;
      const q = (t * 0.55) % 1, scanX = 450 + q * 660;
      s += `<line x1="${scanX}" y1="210" x2="${scanX}" y2="430" stroke="#FFD166" stroke-width="8" opacity="0.7"/>`;
      const tx = 850, ty = 315;
      s += `<circle cx="${tx}" cy="${ty}" r="${24 + 5 * Math.sin(t * 5)}" fill="none" stroke="#FF8A1F" stroke-width="8"/>`;
      s += tsFinger(tx, ty - 10, 0.7);
      s += `<rect x="360" y="490" width="840" height="26" rx="13" fill="#B08B63" stroke="${INK}" stroke-width="6"/>`;
      s += big(1450, 140, p.year || '', 74);
      s += lab(1450, 500, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_stack
  T.ts_stack = {
    custom: true,
    desc: 'Touchscreen stack: cover glass, touch sensor and display; modes add a field, a latency pulse, a crack, a thin-glass arrow, a future in-cell sensor, or a resistive versus capacitive comparison.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'layers', x = 260, y = 260, w = 1240;
      if (m === 'compare') {
        let s = `<rect x="200" y="300" width="620" height="34" rx="10" fill="#D7DCE2" stroke="${INK}" stroke-width="6"/>`;
        s += `<rect x="200" y="370" width="620" height="34" rx="10" fill="#C2CBD5" stroke="${INK}" stroke-width="6"/>`;
        s += `<path d="M520,225 L520,330" stroke="#E0464E" stroke-width="12" stroke-linecap="round"/><path d="M500,330 L520,360 L540,330 Z" fill="#E0464E"/>`;
        s += `<circle cx="520" cy="350" r="${14 + 4 * Math.sin(t * 5)}" fill="#FF8A1F" opacity="0.9"/>`;
        s += `<rect x="1040" y="330" width="400" height="40" rx="10" fill="#BFE7FF" stroke="${INK}" stroke-width="6"/>`;
        s += tsFinger(1240, 300, 0.64);
        s += tsField(1240, 300, t, 1);
        s += lab(510, 520, p.a || 'pressure', seg(tl, 0.9, 1.4), INK, 30);
        s += lab(1240, 520, p.b || 'field', seg(tl, 1.2, 1.7), INK, 30);
        return out(p, s, tl, L);
      }
      let s = '';
      for (let i = 0; i < 8; i++) {
        const xx = x + 100 + i * 145 + 30 * Math.sin(t * 2 + i);
        s += `<path d="M${xx},470 L${xx + 20},280" stroke="#8FD3FF" stroke-width="6" opacity="${0.2 + 0.2 * Math.sin(t * 2 + i)}"/>`;
      }
      s += `<rect x="${x}" y="${y}" width="${w}" height="52" rx="12" fill="#BFE7FF" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="${x}" y="${y + 52}" width="${w}" height="34" fill="#2D7D8A" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="${x}" y="${y + 86}" width="${w}" height="120" rx="12" fill="${lg('#1B2B4A', '#0E1B2A')}" stroke="${INK}" stroke-width="7"/>`;
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) s += `<circle cx="${x + 80 + i * 130 + (j % 2) * 30}" cy="${y + 115 + j * 24}" r="4" fill="#7FE7DC" opacity="0.5"/>`;
      const fx = 900, fy = y;
      s += tsFinger(fx, fy - 18 + 18 * Math.sin(t * 2.2), 0.62);
      if (m === 'touch') s += tsField(fx, fy, t, 1);
      if (m === 'latency') {
        const q = (t * 1.2) % 1;
        for (let k = 0; k < 3; k++) { const qq = (q + k / 3) % 1; s += `<circle cx="${x + 120 + qq * (w - 240)}" cy="${y + 68}" r="${18 + 4 * Math.sin(t * 8 + k)}" fill="#FFD166" stroke="${INK}" stroke-width="4"/>`; }
      }
      if (m === 'crack') {
        s += `<path d="M760,${y} L800,${y + 30} L770,${y + 62} L830,${y + 92}" fill="none" stroke="#E0464E" stroke-width="7"/>`;
        s += `<path d="M800,${y + 30} L870,${y + 24}" fill="none" stroke="#E0464E" stroke-width="6"/>`;
        s += `<circle cx="800" cy="${y + 46}" r="${50 + 22 * Math.sin(t * 3)}" fill="none" stroke="#E0464E" stroke-width="6" opacity="${0.35 + 0.3 * Math.sin(t * 3)}"/>`;
        for (let i = 0; i < 5; i++) { const q = (t * 0.8 + i / 5) % 1; s += `<circle cx="${820 + q * 520}" cy="${y + 68}" r="12" fill="#FFD166" stroke="${INK}" stroke-width="3" opacity="${1 - q}"/>`; }
      }
      if (m === 'thin') {
        s += `<path d="M1240,${y - 32} L1240,${y + 14}" stroke="#E0464E" stroke-width="8"/><path d="M1228,${y - 18} L1240,${y - 36} L1252,${y - 18}" fill="none" stroke="#E0464E" stroke-width="8"/><path d="M1228,${y} L1240,${y + 18} L1252,${y}" fill="none" stroke="#E0464E" stroke-width="8"/>`;
      }
      if (m === 'future') {
        s += `<rect x="${x + 40}" y="${y + 100}" width="${w - 80}" height="26" rx="10" fill="#FFD166" opacity="${0.45 + 0.2 * Math.sin(t * 4)}"/>`;
      }
      s += lab(1450, 510, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      s += lab(1450, 130, p.b || '', seg(tl, 1.2, 1.7), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_glass
  T.ts_glass = {
    custom: true,
    desc: 'Cover glass: a pane dips into a molten salt bath while sodium ions leave and larger potassium ions enter; mode stress adds compression arrows on the surface.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', temp: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'bath';
      let s = `<rect x="280" y="235" width="1040" height="260" rx="26" fill="#F5A623" opacity="0.9"/>`;
      s += `<path d="M300,255 Q520,225 740,255 T1180,255 T1300,255" fill="none" stroke="#FFD166" stroke-width="8" opacity="0.8"/>`;
      const py = 80 + 18 * Math.sin(t * 1.8);
      s += `<g transform="translate(580 ${py}) rotate(-2 220 60)"><rect x="0" y="0" width="440" height="120" rx="12" fill="#BFE7FF" stroke="${INK}" stroke-width="8"/></g>`;
      for (let i = 0; i < 9; i++) {
        const q = (t * 0.5 + i / 9) % 1, x1 = 600 + i * 42, y1 = 170 + q * 190;
        s += `<circle cx="${x1}" cy="${y1}" r="${10 + 2 * Math.sin(t * 4 + i)}" fill="#5AA9E6" stroke="${INK}" stroke-width="3" opacity="${0.9 - q * 0.4}"/>`;
        const x2 = 610 + i * 40, y2 = 430 - q * 180;
        s += `<circle cx="${x2}" cy="${y2}" r="${14 + 2 * Math.sin(t * 4 + i + 1)}" fill="#E0464E" stroke="${INK}" stroke-width="3" opacity="${0.9 - q * 0.4}"/>`;
      }
      if (m === 'stress') {
        for (let i = 0; i < 7; i++) {
          const x = 600 + i * 60, k = 0.5 + 0.5 * Math.sin(t * 3 + i);
          s += `<path d="M${x},100 L${x},150" stroke="#E0464E" stroke-width="6" opacity="${k}"/><path d="M${x - 10},118 L${x},96 L${x + 10},118" fill="none" stroke="#E0464E" stroke-width="6" opacity="${k}"/>`;
        }
      }
      s += big(1450, 140, p.temp || '', 70);
      s += lab(1450, 500, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_ito
  T.ts_ito = {
    custom: true,
    desc: 'ITO: a transparent conductive pane passes light while electrons move across it; modes brighten the light or bring a 2.5 mm passive stylus tip down to the pane.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'film';
      let s = '';
      for (let i = 0; i < 9; i++) {
        const x = 470 + i * 105 + 18 * Math.sin(t * 2 + i);
        s += `<path d="M${x},480 L${x + 24},250" stroke="#8FD3FF" stroke-width="12" opacity="${(m === 'light' ? 0.6 : 0.4) + 0.3 * Math.sin(t * 3 + i)}"/>`;
      }
      s += `<rect x="420" y="235" width="920" height="220" rx="16" fill="#8FD3FF" opacity="0.28" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="420" y="235" width="920" height="220" rx="16" fill="none" stroke="#7FE7DC" stroke-width="4" opacity="0.8"/>`;
      for (let i = 0; i < 12; i++) {
        const q = (t * 0.9 + i / 12) % 1, x = 450 + q * 860, y = 300 + 70 * Math.sin(i * 1.7 + t * 2);
        s += `<circle cx="${x}" cy="${y}" r="14" fill="#FFD166" stroke="${INK}" stroke-width="3" opacity="0.9"/>`;
      }
      if (m === 'stylus') {
        s += `<path d="M900,120 L920,250 L880,250 Z" fill="#D7DCE2" stroke="${INK}" stroke-width="7"/>`;
        s += `<circle cx="900" cy="250" r="${16 + 4 * Math.sin(t * 5)}" fill="none" stroke="#FF8A1F" stroke-width="8"/>`;
      }
      s += lab(240, 510, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_grid
  T.ts_grid = {
    custom: true,
    desc: 'Mutual-capacitance grid: drive rows and sense columns cross; modes show idle nodes, a finger stealing field, row scanning, centroiding, pixel resolution, proximity, or a recap.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'idle', x = 300, y = 320, w = 1120, h = 190, cols = 8, rows = 5;
      const c = 5, r = 3, gx = x + (c + 0.5) * w / cols, gy = y + (r + 0.5) * h / rows;
      const scan = m === 'scan' ? Math.floor((t * 1.9) % rows) : -1;
      let s = tsGrid(x, y, w, h, cols, rows, t, scan, c, r);
      const fy = m === 'proximity' ? gy - 125 : m === 'finger' ? gy - 10 : gy - 65;
      if (m !== 'idle') {
        s += tsField(gx, fy, t, m === 'finger' ? 1 : 0.55);
        s += tsFinger(gx, fy, 0.72);
      }
      s += `<circle cx="${gx}" cy="${gy}" r="${25 + 6 * Math.sin(t * 5)}" fill="none" stroke="#FFD166" stroke-width="7" opacity="${0.75 + 0.2 * Math.sin(t * 4)}"/>`;
      if (m === 'centroid') {
        for (let i = 0; i < 3; i++) s += `<circle cx="${x + (4.5 + i) * w / cols}" cy="${gy}" r="${18 + 4 * Math.sin(t * 5 + i)}" fill="none" stroke="#FF8A1F" stroke-width="5"/>`;
        s += `<circle cx="${gx}" cy="${gy}" r="12" fill="#FF8A1F" stroke="${INK}" stroke-width="4"/>`;
      }
      if (m === 'resolution') {
        for (let i = 0; i < 14; i++) for (let j = 0; j < 5; j++) s += `<circle cx="${x + 40 + i * 78}" cy="${y + 28 + j * 34}" r="3" fill="#FFFFFF" opacity="0.55"/>`;
      }
      s += lab(220, 510, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      s += lab(1450, 120, p.b || '', seg(tl, 1.3, 1.8), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_report
  T.ts_report = {
    custom: true,
    desc: 'Report rate: a moving finger with a trail of position reports; 60, 150 and 240 Hz show denser reports, slow shows a sparse trail.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || '60', x = 360, y = 230, w = 1040, h = 250;
      let s = tsPanel(x, y, w, h);
      const n = m === '60' ? 12 : m === '150' ? 26 : m === '240' ? 40 : 8;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), xx = x + 100 + u * (w - 200), yy = y + 120 + 70 * Math.sin(u * 3.2);
        s += `<circle cx="${xx}" cy="${yy}" r="${m === 'slow' ? 10 : 6}" fill="#7FE7DC" opacity="${0.2 + 0.65 * u}"/>`;
      }
      const q = (t * 0.7) % 1, fx = x + 100 + q * (w - 200), fy = y + 120 + 70 * Math.sin(q * 3.2);
      s += tsFinger(fx, fy, 0.7);
      s += big(1450, 140, p.a || '', 68);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_glove
  T.ts_glove = {
    custom: true,
    desc: 'Gloves and water: a finger over a node grid; modes show an insulating glove, conductive thread, a water drop that looks like a finger, or water rejection that still tracks one wet finger.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'glove', x = 360, y = 370, w = 1040, h = 140;
      let s = tsGrid(x, y, w, h, 8, 3, t, -1, 4, 1);
      const fx = 860, fy = 360;
      s += tsFinger(fx, fy, 0.78, m === 'glove', m === 'thread');
      if (m !== 'glove') s += tsField(fx, fy, t, 1);
      if (m === 'water' || m === 'reject') {
        const dy = 320 + 18 * Math.sin(t * 3);
        s += `<path d="M${fx + 150},${dy - 40} C${fx + 110},${dy + 10} ${fx + 120},${dy + 55} ${fx + 150},${dy + 55} C${fx + 180},${dy + 55} ${fx + 190},${dy + 10} ${fx + 150},${dy - 40} Z" fill="#5AA9E6" stroke="${INK}" stroke-width="7"/>`;
      }
      if (m === 'reject') {
        s += `<rect x="1260" y="300" width="250" height="120" rx="18" fill="#FFFFFF" stroke="${INK}" stroke-width="7"/>`;
        s += `<path d="M1320,360 L1370,410 L1450,325" fill="none" stroke="#2E9E5B" stroke-width="14" stroke-linecap="round"/>`;
      }
      s += lab(240, 510, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      s += lab(1460, 120, p.b || '', seg(tl, 1.3, 1.8), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_noise
  T.ts_noise = {
    custom: true,
    desc: 'Charger noise: a jagged noise wave couples into the sensor; filter mode sends it through a filter box and leaves a smooth touch signal.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'noise', x = 360, y = 240, w = 900, h = 220;
      let s = tsPanel(x, y, w, h);
      s += `<rect x="1380" y="280" width="170" height="150" rx="22" fill="#D7DCE2" stroke="${INK}" stroke-width="7"/><path d="M1420,280 L1420,230" stroke="${INK}" stroke-width="8"/>`;
      let d1 = '';
      for (let i = 0; i <= 40; i++) {
        const u = i / 40, xx = 400 + u * 800, amp = m === 'noise' ? 50 : 26;
        const yy = 380 + Math.sin(u * 40 + t * 5) * amp * (m === 'noise' ? 1 : Math.sin(u * 6) ** 2);
        d1 += (i ? 'L' : 'M') + xx + ',' + yy;
      }
      s += `<path d="${d1}" fill="none" stroke="${m === 'noise' ? '#E0464E' : '#2E9E5B'}" stroke-width="8" opacity="0.9"/>`;
      if (m === 'filter') s += `<rect x="1080" y="300" width="150" height="130" rx="18" fill="#FFFFFF" stroke="${INK}" stroke-width="7"/>` + small(1155, 385, 'FILTER', 22, INK);
      s += lab(240, 510, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_palm
  T.ts_palm = {
    custom: true,
    desc: 'Palm rejection: a large palm contact and a smaller finger contact; modes show a suppressed palm, an accepted finger, or a hovering finger before contact.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'palm', x = 360, y = 240, w = 1040, h = 280;
      let s = tsPanel(x, y, w, h);
      const px = 720 + 10 * Math.sin(t * 2);
      if (m !== 'hover') {
        s += `<rect x="${px}" y="290" width="260" height="130" rx="60" fill="${m === 'palm' ? '#E0464E' : '#C9D1DA'}" opacity="${0.55 + 0.15 * Math.sin(t * 4)}" stroke="${INK}" stroke-width="7"/>`;
      }
      const fy = m === 'hover' ? 185 : 350;
      s += tsFinger(1140, fy, 0.76);
      if (m === 'palm') s += `<path d="M720,410 L1000,410" stroke="#E0464E" stroke-width="12" opacity="0.7"/>`;
      if (m === 'accept') s += `<path d="M810,350 L860,400 L960,310" fill="none" stroke="#2E9E5B" stroke-width="14" stroke-linecap="round"/>`;
      s += lab(240, 510, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      s += lab(1450, 120, p.b || '', seg(tl, 1.3, 1.8), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_multi
  T.ts_multi = {
    custom: true,
    desc: 'Multitouch: ten tracked points, two fingers with a ghost point, or a moving pinch and zoom.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'ten', x = 400, y = 260, w = 960, h = 240;
      let s = tsPanel(x, y, w, h);
      if (m === 'ten') {
        for (let i = 0; i < 10; i++) {
          const xx = x + 110 + (i % 5) * 180 + 20 * Math.sin(t * 2 + i), yy = y + 70 + Math.floor(i / 5) * 100;
          s += `<circle cx="${xx}" cy="${yy}" r="${18 + 4 * Math.sin(t * 4 + i)}" fill="none" stroke="#FFD166" stroke-width="7"/><circle cx="${xx}" cy="${yy}" r="8" fill="#FF8A1F"/>`;
        }
        s += big(1450, 140, '10', 76);
      }
      if (m === 'ghost') {
        const ax = 720 + 25 * Math.sin(t * 2), bx = 1060 - 25 * Math.sin(t * 2);
        s += tsFinger(ax, 350, 0.7) + tsFinger(bx, 350, 0.7);
        s += `<circle cx="${(ax + bx) / 2}" cy="350" r="${24 + 5 * Math.sin(t * 5)}" fill="none" stroke="#E0464E" stroke-width="8"/><path d="M${(ax + bx) / 2 - 16},334 L${(ax + bx) / 2 + 16},366 M${(ax + bx) / 2 + 16},334 L${(ax + bx) / 2 - 16},366" stroke="#E0464E" stroke-width="8"/>`;
      }
      if (m === 'pinch') {
        const g = 110 + 50 * Math.sin(t * 2), ax = 880 - g, bx = 880 + g;
        s += tsFinger(ax, 350, 0.7) + tsFinger(bx, 350, 0.7);
        s += `<path d="M${ax},450 L${bx},450" stroke="#FFD166" stroke-width="8"/><path d="M${ax},438 L${ax},462 M${bx},438 L${bx},462" stroke="#FFD166" stroke-width="8"/>`;
      }
      s += lab(240, 510, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_precision
  T.ts_precision = {
    custom: true,
    desc: 'Touch precision: two fingers with a separation bracket, or a finger near the display edge with an accuracy circle.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'separate', x = 360, y = 250, w = 1040, h = 260;
      let s = tsPanel(x, y, w, h);
      if (m === 'separate') {
        const ax = 760 + 20 * Math.sin(t * 2), bx = 1030 - 20 * Math.sin(t * 2);
        s += tsFinger(ax, 360, 0.74) + tsFinger(bx, 360, 0.74);
        s += `<path d="M${ax},455 L${bx},455" stroke="#FFD166" stroke-width="8"/><path d="M${ax},443 L${ax},467 M${bx},443 L${bx},467" stroke="#FFD166" stroke-width="8"/>`;
      } else {
        const fx = 1050 + 220 * (0.5 + 0.5 * Math.sin(t * 1.4)), r = 34 + 40 * (fx - 1050) / 220;
        s += `<circle cx="${fx}" cy="350" r="${r}" fill="#FFD166" opacity="0.25"/>`;
        s += `<line x1="1280" y1="${y + 20}" x2="1280" y2="${y + h - 20}" stroke="#E0464E" stroke-width="7" stroke-dasharray="12 10"/>`;
        s += tsFinger(fx, 350, 0.74);
        s += `<circle cx="${fx}" cy="350" r="${r + 5 * Math.sin(t * 5)}" fill="none" stroke="#FFD166" stroke-width="8"/>`;
      }
      s += lab(240, 510, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ts_clean
  T.ts_clean = {
    custom: true,
    desc: 'Cleaning and interference: a film, case, glove or stylus over the glass, or a cloth wiping smudges away.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'film', x = 400, y = 220, w = 920, h = 300;
      let s = tsPanel(x, y, w, h);
      for (let i = 0; i < 6; i++) s += `<circle cx="${x + 120 + i * 130}" cy="${y + 90 + (i % 2) * 90}" r="${36 + 8 * Math.sin(t * 2 + i)}" fill="#FFFFFF" opacity="0.12"/>`;
      if (m === 'film') {
        s += `<rect x="${x + 60}" y="${y + 40}" width="${w - 120}" height="60" rx="14" fill="#BFE7FF" opacity="0.35" stroke="${INK}" stroke-width="5"/>`;
        s += `<rect x="${x + 80}" y="${y + 170}" width="210" height="70" rx="18" fill="#8FA3BA" stroke="${INK}" stroke-width="5"/>`;
        s += `<path d="M${x + 360},${y + 130} L${x + 430},${y + 210}" stroke="#E0464E" stroke-width="12"/>`;
      } else {
        const cx = x + 120 + ((t * 0.35) % 1) * (w - 240);
        s += `<path d="M${cx},${y + 40} L${cx + 80},${y + 40} L${cx + 50},${y + 280} L${cx - 30},${y + 280} Z" fill="#FFD166" stroke="${INK}" stroke-width="6"/>`;
      }
      s += lab(240, 510, p.a || '', seg(tl, 0.9, 1.4), INK, 28);
      s += lab(1450, 120, p.b || '', seg(tl, 1.3, 1.8), INK, 28);
      return out(p, s, tl, L);
    },
  };
})(MK);
