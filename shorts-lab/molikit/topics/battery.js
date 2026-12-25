// Topic pack: phone battery (lithium-ion). Wide scenes (1760 x 600). The running picture is a
// cell drawn as two "hotels" (graphite on the left, metal oxide on the right) with an electrolyte
// hallway; gold balls are lithium ions, blue sparks are electrons on the outside road.
//   templates: bt_cell, bt_tank, bt_history, bt_cycle, bt_target, bt_storage, bt_comfort, bt_case,
//              bt_cold, bt_charge80, bt_fast
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, bob, rnd, esc, rg, lg } = MK;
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
  const lab = (x, y, text, k = 1, col = INK, size = 34) => {
    if (k <= 0 || !text) return '';
    const w = 44 + MK.textW(text, size, 800) * 0.92;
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
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'lab', stage: '', over: wide(L, s) + titleOver(p, tl, L) });

  // ================================================================ bt_cell
  const GX0 = 250, GX1 = 560, OX0 = 1200, OX1 = 1510, TOP = 110, BOT = 560, SHEETS = 7;
  const gap = (BOT - TOP) / SHEETS;
  // room positions: between sheets, 4 per row, 6 rows -> 24 rooms on each side
  const room = (side, i) => {
    const r = i % 6, c = Math.floor(i / 6), x0 = side ? OX0 : GX0;
    return [x0 + 45 + c * 74, TOP + gap * (r + 0.5)];
  };
  const NI = 24;
  function cellView(t, o) {
    let s = '';
    // outside road for electrons with a phone screen in the middle
    const lit = o.lit || 0;
    s += `<path d="M${(GX0 + GX1) / 2},${TOP - 6} L${(GX0 + GX1) / 2},30 L${(OX0 + OX1) / 2},30 L${(OX0 + OX1) / 2},${TOP - 6}" fill="none" stroke="#7A828C" stroke-width="12" stroke-linejoin="round"/>`;
    s += `<rect x="810" y="2" width="140" height="56" rx="10" fill="${lit > 0.05 ? '#FFF6B0' : '#2E343C'}" stroke="${INK}" stroke-width="5" opacity="1"/>`;
    if (lit > 0.05) s += `<rect x="810" y="2" width="140" height="56" rx="10" fill="#FFE45C" opacity="${0.5 * lit}"/>`;
    if (o.plug) s += `<g transform="translate(880 30)"><rect x="-40" y="-26" width="80" height="52" rx="12" fill="#3E4650" stroke="${INK}" stroke-width="5"/><rect x="-22" y="-44" width="10" height="20" fill="#C9CFD8"/><rect x="12" y="-44" width="10" height="20" fill="#C9CFD8"/></g>`;
    // hallway (electrolyte) + separator
    s += `<rect x="${GX1}" y="${TOP}" width="${OX0 - GX1}" height="${BOT - TOP}" fill="${lg('#DDF2FF', '#B7E0FA')}" stroke="#5A8FB8" stroke-width="5"/>`;
    s += `<line x1="880" y1="${TOP}" x2="880" y2="${BOT}" stroke="#7A828C" stroke-width="8" stroke-dasharray="10 10"/>`;
    // graphite tower: dark flat sheets; oxide tower: red/blue layers
    s += `<rect x="${GX0}" y="${TOP}" width="${GX1 - GX0}" height="${BOT - TOP}" fill="#EEF0F2" stroke="${INK}" stroke-width="6"/>`;
    for (let i = 0; i <= SHEETS; i++) s += `<rect x="${GX0}" y="${TOP + i * gap - 5}" width="${GX1 - GX0}" height="10" fill="#3E4650"/>`;
    s += `<rect x="${OX0}" y="${TOP}" width="${OX1 - OX0}" height="${BOT - TOP}" fill="#FFF4EC" stroke="${INK}" stroke-width="6"/>`;
    for (let i = 0; i <= SHEETS; i++) s += `<rect x="${OX0}" y="${TOP + i * gap - 6}" width="${OX1 - OX0}" height="12" fill="${i % 2 ? '#3E7DD9' : '#D9534F'}"/>`;
    // SEI crust on the graphite face
    if (o.crust) s += `<path d="M${GX1},${TOP} ${Array.from({ length: 24 }, (_, i) => `L${GX1 + o.crust * (16 + 10 * rnd(i))},${TOP + (i + 0.5) * (BOT - TOP) / 24}`).join(' ')} L${GX1},${BOT} Z" fill="#9AA3AE" stroke="#5B6470" stroke-width="3"/>`;
    // plating crystals
    if (o.plate) for (let i = 0; i < 8; i++) { const y = TOP + 40 + i * 54, h = o.plate * (30 + 30 * rnd(i + 2)); s += `<path d="M${GX1},${y - 14} L${GX1 + h},${y - 4} L${GX1 + h * 0.6},${y} L${GX1 + h * 1.1},${y + 8} L${GX1},${y + 14} Z" fill="${lg('#E8ECF0', '#8C96A3')}" stroke="#3E4650" stroke-width="3"/>`; }
    // ions
    for (let i = 0; i < NI; i++) {
      if (o.gone && i >= NI - o.gone) continue;
      const pr = o.pos ? o.pos(i) : 0, a = room(0, i), b = room(1, i);
      let x, y;
      if (pr <= 0) [x, y] = a; else if (pr >= 1) [x, y] = b;
      else { x = lerp(a[0], b[0], eio(pr)); y = lerp(a[1], b[1], pr) - 60 * Math.sin(pr * Math.PI) + 10 * Math.sin(t * 5 + i); }
      const stuck = o.stuck && i < o.stuck;
      if (stuck) { x = GX1 + 10 + (i % 2) * 10; y = TOP + 30 + i * 18; }
      s += `<circle cx="${x + (pr > 0 && pr < 1 ? 0 : 2 * Math.sin(t * 4 + i))}" cy="${y}" r="15" fill="${stuck ? '#8C96A3' : rg('#FFF2A8', '#F5B82E', '#B47A10')}" stroke="${INK}" stroke-width="4"/>`;
      // electron leaves at the door and goes round the outside road
      if (o.electrons && pr > 0 && pr < 1) {
        const q = pr, path = q < 0.25 ? [lerp(405, 405, 0), lerp(TOP, 30, q * 4)] : q < 0.75 ? [lerp(405, 1355, (q - 0.25) * 2), 30] : [1355, lerp(30, TOP, (q - 0.75) * 4)];
        const [ex, ey] = o.reverse ? [1760 - path[0] + 0, path[1]] : path;
        s += bolt(ex, ey, 0.9, 1);
      }
    }
    return s;
  }
  T.bt_cell = {
    custom: true,
    desc: 'Battery: cell cross-section (graphite | electrolyte | oxide) with lithium ions; modes parts, discharge, charge, sei, plating, fullhot, old.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', labels: 'text_list', label: 'text', note: 'text', hot: 'bool', full: 'bool' },
    draw(p, tl, d, t, L) {
      const mode = p.mode || 'parts';
      let s = '', o = {};
      const k = seg(tl, 0.5, d * 0.85);
      if (mode === 'parts') o = { pos: () => 0 };
      if (mode === 'discharge') o = { pos: i => clamp(k * 1.7 - (i / NI) * 0.7), electrons: true, lit: k > 0 && k < 1 ? 1 : 0.2 };
      if (mode === 'charge') o = { pos: i => 1 - clamp(k * 1.7 - (i / NI) * 0.7), electrons: true, reverse: true, plug: true };
      if (mode === 'sei') { const g = eo(seg(tl, 0.5, d * (p.hot ? 0.55 : 0.9))); o = { pos: () => 0, crust: 0.4 + 1.6 * g, stuck: Math.round(g * (p.hot ? 8 : 6)), gone: 0 }; }
      if (mode === 'plating') o = { pos: i => i < 12 ? clamp(1 - k * 1.4 + i / 30) : 1, plate: eo(k), stuck: 0 };
      if (mode === 'fullhot') o = { pos: () => 0 };
      if (mode === 'old') o = { pos: i => (Math.sin(t * 0.8 + i) > 0 ? 0 : 1), crust: 1.6, stuck: 7, gone: 5, plate: 0.5 };
      s += cellView(t, o);
      if (mode === 'parts') {
        const lb = p.labels || ['graphite', 'electrolyte', 'separator', 'metal oxide'];
        const pos = [[GX0 + 155, 590], [720, 590], [880, 80], [OX0 + 155, 590]];
        lb.forEach((txt, i) => { if (pos[i] && txt) s += lab(pos[i][0], pos[i][1] - (i === 2 ? 0 : 0), txt, seg(tl, 0.6 + i * 0.6, 1.1 + i * 0.6), i === 3 ? '#D9534F' : i === 0 ? INK : '#2F6FD9', 30); });
      }
      if (mode === 'charge' && p.full) s += lab(GX0 + 155, 590, p.label || 'NO VACANCY', seg(tl, d * 0.8, d * 0.8 + 0.4), '#E0464E', 32);
      if (mode === 'discharge' && p.label) s += lab(1650 - 60, 300, p.label, seg(tl, 1, 1.5), '#2F6FD9', 28);
      if (mode === 'sei') {
        s += lab(1680 - 80, 200, p.label || 'SEI crust', seg(tl, 0.8, 1.3), '#5B6470', 30) + lead(1530, 220, GX1 + 30, 300, seg(tl, 0.8, 1.3));
        s += MK.card(1560, 330, 190, 150) + big(1655, 425, String(NI - (o.stuck || 0)), 64, '#F5B82E') + small(1655, 465, 'ions free', 22, INK);
        if (p.hot) s += thermo(1655, 290, 120, eo(seg(tl, 0.5, 1.5)) * 0.9, '#E0464E');
        if (p.note) s += lab(880, 520, p.note, seg(tl, d * 0.5, d * 0.5 + 0.5), INK, 28);
      }
      if (mode === 'plating') {
        s += `<rect x="0" y="0" width="1760" height="600" fill="#DDF2FF" opacity="${0.25 * eo(seg(tl, 0, 1))}"/>`;
        for (let i = 0; i < 10; i++) s += snow(60 + i * 180, 70 + 40 * Math.sin(i * 2 + t), 1, 0.7, t * 30 + i * 17);
        s += lab(1620, 210, p.label || 'battery below 32°F', seg(tl, 0.6, 1.1), '#2F6FD9', 26);
        s += lab(880, 520, p.note || 'lithium plating', seg(tl, d * 0.55, d * 0.55 + 0.5), '#5B6470', 30);
      }
      if (mode === 'fullhot') {
        const hk = seg(tl, d * 0.3, d * 0.6);
        s += meter(1650 - 20, 220, 56, 0.92 + 0.03 * Math.sin(t * 5), 'voltage');
        s += `<g transform="translate(${1350} ${-10 + 30 * (1 - eo(hk))})" opacity="${hk}"><path d="M-60,0 L60,0 L40,40 L-40,40 Z" fill="#3E4650"/><ellipse cx="0" cy="46" rx="44" ry="10" fill="#FFB020"/></g>`;
        if (hk > 0) {
          s += `<rect x="${OX0}" y="${TOP}" width="${OX1 - OX0}" height="${BOT - TOP}" fill="#FF8A1F" opacity="${0.18 * hk}"/>`;
          for (let i = 0; i < 14; i++) { const q = (t * 0.6 + rnd(i)) % 1; s += `<circle cx="${OX0 - 20 - 60 * rnd(i + 3)}" cy="${BOT - 20 - q * 420}" r="${5 + 8 * q}" fill="#FFF" stroke="#8C96A3" stroke-width="2" opacity="${hk * (1 - q)}"/>`; }
          s += lab(1000, 520, p.note || 'electrolyte breaks down', seg(tl, d * 0.55, d * 0.55 + 0.5), '#D7301E', 28);
        }
        s += lab(GX0 + 155, 590, p.label || 'full', seg(tl, 0.6, 1.1), INK, 30);
      }
      if (mode === 'old') s += lab(1640, 300, p.label || 'fewer guests', seg(tl, 0.8, 1.3), '#5B6470', 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bt_tank
  // The gauge always says 100% while the tank behind it shrinks year by year. mode drawer: half full.
  T.bt_tank = {
    custom: true,
    desc: 'Battery: the phone says 100% every year while the tank behind it shrinks (mode drawer: stored half full).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', label: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'drawer') {
        s += `<rect x="420" y="300" width="920" height="260" rx="20" fill="${lg('#C8955E', '#8C5A2E')}" stroke="${INK}" stroke-width="8"/><rect x="460" y="330" width="840" height="200" rx="12" fill="#5A3A1E"/>`;
        const open = eio(seg(tl, 0.4, 1.4));
        s += `<g transform="translate(0 ${-140 * (1 - open)})"><g transform="translate(880 330) rotate(-90)">${phone(0, 0, 0.7, { bar: lerp(1, 0.5, eio(seg(tl, 1, d * 0.6))), pct: Math.round(lerp(100, 50, eio(seg(tl, 1, d * 0.6)))) + '%' })}</g></g>`;
        s += lab(1500, 160, p.label || 'about half charged', seg(tl, d * 0.55, d * 0.55 + 0.5), '#3CC46B', 32);
        return out(p, s, tl, L, 'living_room');
      }
      const yr = Math.min(2, Math.floor(seg(tl, 0.6, d * 0.9) * 3)), k = seg(tl, 0.6, d * 0.9) * 3 - yr;
      const size = lerp([1, 0.86, 0.72][yr], [0.86, 0.72, 0.6][yr], eio(clamp(k * 1.5 - 0.3)));
      s += phone(330, 310, 1.15, { bar: 1, pct: '100%' });
      s += `<g transform="translate(1100 330) scale(${size})" filter="url(#shadow)"><rect x="-300" y="-220" width="600" height="440" rx="60" fill="${lg('#E8ECF0', '#9AA3AE')}" stroke="${INK}" stroke-width="${10 / size}"/><rect x="-250" y="-170" width="500" height="340" rx="40" fill="${lg('#8BE39E', '#2E9E53')}"/><rect x="300" y="-60" width="40" height="120" rx="12" fill="#9AA3AE" stroke="${INK}" stroke-width="8"/></g>`;
      s += `<path d="M470,310 L${1100 - 300 * size - 20},330" stroke="${INK}" stroke-width="5" stroke-dasharray="4 12"/>`;
      s += `<g transform="translate(1600 110)">${MK.card(-100, -70, 200, 150)}<text y="30" text-anchor="middle" font-weight="900" font-size="54" fill="${INK}" data-k="widget">${'YEAR ' + (yr + 1)}</text></g>`;
      s += lab(1100, 590, p.label || 'what 100% holds', seg(tl, 1, 1.5), INK, 30);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ bt_history
  T.bt_history = {
    custom: true,
    desc: 'Battery: lithium history (mode metal: pure lithium fizzes and sparks; coke: a carbon block holds ions; rule: guest vs lump of metal).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', year: 'text', label: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const mode = p.mode || 'metal';
      let s = MK.card(160, 30, 1440, 540, '', '#F4EEDF');
      if (mode === 'metal') {
        const fz = seg(tl, 0.8, d * 0.7);
        s += `<g transform="translate(700 360)" filter="url(#shadow)"><path d="M-160,-60 L120,-100 L170,60 L-120,110 Z" fill="${lg('#F2F4F7', '#9AA3AE')}" stroke="${INK}" stroke-width="7"/><path d="M-100,-40 L60,-70" stroke="#FFF" stroke-width="10" stroke-linecap="round"/></g>`;
        for (let i = 0; i < 12; i++) { const q = (t * 1.2 + rnd(i)) % 1, a = rnd(i + 5) * Math.PI * 2; s += `<line x1="${700 + Math.cos(a) * 140}" y1="${340 + Math.sin(a) * 90}" x2="${700 + Math.cos(a) * (160 + 140 * q)}" y2="${340 + Math.sin(a) * (110 + 120 * q)}" stroke="#FFD23F" stroke-width="6" stroke-linecap="round" opacity="${fz * (1 - q)}"/>`; }
        for (let i = 0; i < 8; i++) { const q = (t * 0.7 + i / 8) % 1; s += `<circle cx="${640 + i * 20}" cy="${260 - q * 160}" r="${8 + 14 * q}" fill="#FFF" stroke="#9AA3AE" stroke-width="3" opacity="${fz * (1 - q)}"/>`; }
        s += lab(1250, 220, p.a || 'pure lithium metal', seg(tl, 0.6, 1.1), INK, 32) + lab(1250, 400, p.b || 'too explosive', seg(tl, d * 0.55, d * 0.55 + 0.5), '#D7301E', 34);
      }
      if (mode === 'coke') {
        s += `<g transform="translate(700 330)" filter="url(#shadow)"><rect x="-220" y="-180" width="440" height="360" rx="20" fill="#2E2A28" stroke="${INK}" stroke-width="7"/>${[0, 1, 2, 3, 4].map(i => `<rect x="-200" y="${-150 + i * 70}" width="400" height="10" fill="#57504A"/>`).join('')}</g>`;
        const k = seg(tl, 0.6, d * 0.85);
        for (let i = 0; i < 12; i++) {
          const q = clamp(k * 1.6 - i / 20), r = i % 4, c = Math.floor(i / 4);
          const tx = 560 + r * 90, ty = 210 + c * 70 + 35, sx = 1150 + 60 * (i % 3), sy = 180 + 40 * c;
          s += `<circle cx="${lerp(sx, tx, eio(q))}" cy="${lerp(sy, ty, q) - 50 * Math.sin(q * Math.PI)}" r="16" fill="${rg('#FFF2A8', '#F5B82E', '#B47A10')}" stroke="${INK}" stroke-width="4"/>`;
        }
        s += lab(1250, 120, p.a || 'carbon holds lithium', seg(tl, 0.8, 1.3), INK, 30) + lab(1250, 470, p.b || 'first viable Li-ion', seg(tl, d * 0.6, d * 0.6 + 0.5), '#3E7A2F', 32);
      }
      if (mode === 'rule') {
        const k1 = seg(tl, 0.5, 1.0), k2 = seg(tl, d * 0.45, d * 0.45 + 0.5);
        s += `<g transform="translate(560 300)" opacity="${k1}"><rect x="-200" y="-60" width="400" height="20" fill="#3E4650"/><rect x="-200" y="60" width="400" height="20" fill="#3E4650"/>${[-120, 0, 120].map(x => `<circle cx="${x}" cy="10" r="24" fill="${rg('#FFF2A8', '#F5B82E', '#B47A10')}" stroke="${INK}" stroke-width="4"/>`).join('')}</g>`;
        s += `<g transform="translate(1200 300)" opacity="${k2}"><path d="M-120,40 L-60,-60 L0,20 L40,-80 L100,30 L140,60 L-140,60 Z" fill="${lg('#E8ECF0', '#8C96A3')}" stroke="${INK}" stroke-width="6"/></g>`;
        s += lab(560, 480, p.a || 'guest in a room', k1, '#3E7A2F', 34) + lab(1200, 480, p.b || 'lump of metal', k2, '#D7301E', 34);
        s += `<g transform="translate(560 150) scale(${eb(k1)})"><circle r="34" fill="#3CC46B"/><path d="M-14,0 L-4,12 L16,-12" fill="none" stroke="#FFF" stroke-width="8"/></g><g transform="translate(1200 150) scale(${eb(k2)})"><circle r="34" fill="#E0464E"/><path d="M-12,-12 L12,12 M12,-12 L-12,12" stroke="#FFF" stroke-width="8"/></g>`;
      }
      if (p.year) s += big(330, 130, p.year, 70, '#B45309');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bt_cycle
  T.bt_cycle = {
    custom: true,
    desc: 'Battery: 75% used one day + 25% the next slide together into one charge cycle.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'num', b: 'num', label: 'text' },
    draw(p, tl, d, t, L) {
      const A = Number(p.a || 75), B = Number(p.b || 25), W = 900, x0 = 430;
      const k1 = eo(seg(tl, 0.5, 2.0)), k2 = eo(seg(tl, d * 0.35, d * 0.55)), mg = eio(seg(tl, d * 0.6, d * 0.8));
      let s = small(260, 210, 'DAY 1', 40, INK) + small(260, 400, 'DAY 2', 40, INK);
      s += `<rect x="${x0}" y="150" width="${W}" height="100" rx="20" fill="#E3E7EB" stroke="${INK}" stroke-width="5"/><rect x="${x0}" y="340" width="${W}" height="100" rx="20" fill="#E3E7EB" stroke="${INK}" stroke-width="5"/>`;
      const y1 = lerp(150, 245, mg), y2 = lerp(340, 245, mg), x2 = lerp(x0, x0 + W * A / 100, mg);
      s += `<rect x="${x0}" y="${y1}" width="${W * A / 100 * k1}" height="100" rx="20" fill="#FF8A1F" stroke="${INK}" stroke-width="5"/>`;
      s += `<rect x="${x2}" y="${y2}" width="${W * B / 100 * k2}" height="100" rx="20" fill="#FFB020" stroke="${INK}" stroke-width="5"/>`;
      if (k1 > 0) s += small(x0 + W * A / 200, y1 + 64, Math.round(A * k1) + '%', 40, '#FFF');
      if (k2 > 0) s += small(x2 + W * B / 200, y2 + 64, Math.round(B * k2) + '%', 40, '#FFF');
      s += lab(880, 540, p.label || '= 1 charge cycle', seg(tl, d * 0.8, d * 0.8 + 0.4), '#3E7A2F', 40);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bt_target
  // Capacity falls from 100% to 80% as the cycle counter climbs to the design target.
  T.bt_target = {
    custom: true,
    desc: 'Battery: capacity line falls to 80% as a cycle counter runs to the design target.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', cycles: 'num', label: 'text', note: 'text' },
    draw(p, tl, d, t, L) {
      const N = Number(p.cycles || 500), k = eio(seg(tl, 0.6, d * 0.75));
      const X0 = 220, X1 = 1180, Y0 = 520, Y100 = 90, y = v => lerp(Y0, Y100, (v - 70) / 30);
      let s = MK.card(140, 20, 1120, 570);
      s += `<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="${INK}" stroke-width="5"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y100 - 20}" stroke="${INK}" stroke-width="5"/>`;
      s += small(X0 - 50, y(100) + 10, '100%', 26, INK) + small(X0 - 50, y(80) + 10, '80%', 26, INK) + `<line x1="${X0}" y1="${y(80)}" x2="${X1}" y2="${y(80)}" stroke="#E0464E" stroke-width="3" stroke-dasharray="10 10"/>`;
      let path = '';
      for (let i = 0; i <= 40; i++) { const u = i / 40 * k; path += (i ? 'L' : 'M') + lerp(X0, X1, u).toFixed(1) + ',' + y(100 - 20 * Math.pow(u, 0.8)).toFixed(1); }
      s += `<path d="${path}" fill="none" stroke="#3E7DD9" stroke-width="10" stroke-linecap="round"/>`;
      s += `<circle cx="${lerp(X0, X1, k)}" cy="${y(100 - 20 * Math.pow(k, 0.8))}" r="16" fill="#3E7DD9" stroke="${INK}" stroke-width="4"/>`;
      s += big(1500, 200, commas(N * k), 96) + small(1500, 260, 'complete cycles', 32, INK);
      s += lab(1500, 380, p.label || 'keeps 80%', seg(tl, d * 0.7, d * 0.7 + 0.4), '#3E7DD9', 32);
      s += lab(1500, 500, p.note || 'under ideal conditions', seg(tl, d * 0.78, d * 0.78 + 0.4), '#B45309', 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bt_storage
  // Four battery CELLS (not phones) stored a year in four rooms; each one's capacity bar drops.
  T.bt_storage = {
    custom: true,
    desc: 'Battery: four cells stored for a year at two room temperatures and two charge levels; capacity bars drop.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', show: 'num', from: 'num', note: 'text' },
    draw(p, tl, d, t, L) {
      const I = p.items || [{ temp: '77°F room', charge: 'kept at 40%', value: 96 }, { temp: '77°F room', charge: 'kept at 100%', value: 80 }, { temp: '104°F room', charge: 'kept at 40%', value: 85 }, { temp: '104°F room', charge: 'kept at 100%', value: 65 }];
      const show = Number(p.show || 4), from = Number(p.from || 0), n = show - from, st = (d - 1.2) / Math.max(1, n);
      let s = '';
      I.forEach((it, i) => {
        if (i >= show) return;
        const c = i, x = 240 + c * 380, hot = /104/.test(it.temp);
        const k = i < from ? 1 : eo(seg(tl, 0.6 + (i - from) * st, 0.6 + (i - from) * st + st * 0.9));
        const v = lerp(100, Number(it.value), k);
        s += `<rect x="${x - 170}" y="20" width="340" height="560" rx="24" fill="${hot ? '#FFE3CC' : '#E6F1FF'}" stroke="${INK}" stroke-width="5"/>`;
        s += small(x, 70, it.temp, 30, hot ? '#D7301E' : '#2F6FD9') + small(x, 110, it.charge, 28, INK);
        // cylindrical cell
        s += `<g transform="translate(${x} 320)"><rect x="-70" y="-170" width="140" height="330" rx="30" fill="${lg('#E8ECF0', '#9AA3AE', 1, 0)}" stroke="${INK}" stroke-width="6"/><rect x="-26" y="-190" width="52" height="24" rx="6" fill="#9AA3AE" stroke="${INK}" stroke-width="5"/>`;
        s += `<rect x="-52" y="${140 - 280 * v / 100}" width="104" height="${280 * v / 100}" rx="16" fill="${v > 90 ? '#3CC46B' : v > 75 ? '#FFB020' : '#E0464E'}"/></g>`;
        if (hot) for (let j = 0; j < 3; j++) s += flame(x - 120 + j * 120, 545, 0.6, 0.8, t);
        s += big(x, 545, Math.round(v) + '%', 50, '#FFF');
      });
      if (p.note) s += lab(880, 300, p.note, seg(tl, d * 0.6, d * 0.6 + 0.5), INK, 30);
      s += small(1680, 590, 'after 1 year', 22, INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bt_comfort
  T.bt_comfort = {
    custom: true,
    desc: 'Battery: a big temperature scale with the comfort zone and the danger zone; a phone slides along it.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', lo: 'num', hi: 'num', danger: 'num' },
    draw(p, tl, d, t, L) {
      const lo = Number(p.lo || 62), hi = Number(p.hi || 72), dg = Number(p.danger || 95);
      const X0 = 200, X1 = 1560, f = v => lerp(X0, X1, (v - 30) / 90);
      let s = `<rect x="${X0}" y="320" width="${X1 - X0}" height="70" rx="35" fill="${lg('#8FC4F5', '#FFB27A', 1, 0)}" stroke="${INK}" stroke-width="6"/>`;
      const k1 = seg(tl, 0.6, 1.2), k2 = seg(tl, d * 0.45, d * 0.45 + 0.6);
      s += `<rect x="${f(lo)}" y="300" width="${(f(hi) - f(lo)) * eo(k1)}" height="110" rx="20" fill="#3CC46B" opacity="0.85" stroke="${INK}" stroke-width="5"/>`;
      s += `<rect x="${f(dg)}" y="300" width="${(X1 - f(dg)) * eo(k2)}" height="110" rx="20" fill="#E0464E" opacity="0.85" stroke="${INK}" stroke-width="5"/>`;
      [40, 60, 80, 100].forEach(v => { s += small(f(v), 450, v + '°F', 28, INK); });
      s += small((f(lo) + f(hi)) / 2, 280, lo + '–' + hi + '°F', 34, '#2E7D45');
      if (k2 > 0) s += small((f(dg) + X1) / 2, 280, 'above ' + dg + '°F', 34, '#D7301E');
      const px = f(lerp(67, 108, eio(seg(tl, d * 0.4, d * 0.8))));
      s += phone(px, 160, 0.45, { bar: 0.8 });
      if (k2 > 0.5) for (let i = 0; i < 3; i++) s += flame(px - 50 + i * 50, 70, 0.6, 1, t);
      s += lab(880, 530, k2 > 0 ? 'can permanently damage capacity' : 'comfort zone', 1, k2 > 0 ? '#D7301E' : '#2E7D45', 30);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bt_case
  // Thermal view of a phone charging in a thick case; the case comes off and the glow fades.
  T.bt_case = {
    custom: true,
    desc: 'Battery: a phone glows hot on the charger in a case; the case comes off and it cools.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', label: 'text' },
    draw(p, tl, d, t, L) {
      const off = eio(seg(tl, d * 0.45, d * 0.65)), cool = eo(seg(tl, d * 0.6, d * 0.95));
      let s = `<rect x="300" y="380" width="1160" height="40" rx="10" fill="#8C5A2E" stroke="${INK}" stroke-width="6"/>`;
      s += `<ellipse cx="880" cy="250" rx="${300 - 120 * cool}" ry="${200 - 80 * cool}" fill="#FF8A1F" opacity="${0.55 - 0.35 * cool}"/>`;
      s += `<g transform="translate(880 250) rotate(-90)">${phone(0, 0, 0.6, { bar: 0.7 })}</g>`;
      s += `<g transform="translate(${880 + 520 * off} ${250 - 60 * off}) rotate(${-90 + 20 * off})"><rect x="-80" y="-145" width="160" height="290" rx="34" fill="none" stroke="#5B3A8C" stroke-width="24" opacity="${1 - 0.3 * off}"/></g>`;
      s += `<path d="M1060,250 C1150,250 1150,400 1260,400" fill="none" stroke="#3E4650" stroke-width="12"/>`;
      s += thermo(1580, 420, 300, lerp(0.85, 0.45, cool), '#E0464E', 'PHONE');
      s += lab(880, 520, p.label || 'case off = cooler', seg(tl, d * 0.6, d * 0.6 + 0.4), '#2F6FD9', 32);
      return out(p, s, tl, L, 'bedroom');
    },
  };

  // ================================================================ bt_cold
  //   mode use: the bar drops in the cold and comes back by a fire (temporary)
  //   mode hold: a frosted phone shows "Charging On Hold" until it warms up
  T.bt_cold = {
    custom: true,
    desc: 'Battery: cold phone (mode use: temporary drop that comes back when warm; mode hold: charging paused until warm).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const mode = p.mode || 'use';
      let s = '';
      for (let i = 0; i < 14; i++) { const q = (t * 0.15 + rnd(i)) % 1; s += snow(60 + (i * 127) % 1680, q * 600, 0.7, mode === 'use' ? 0.7 * (1 - seg(tl, d * 0.55, d * 0.7)) : 0.7 * (1 - seg(tl, d * 0.5, d * 0.8)), t * 40 + i); }
      if (mode === 'use') {
        const drop = eo(seg(tl, 0.6, d * 0.45)), back = eo(seg(tl, d * 0.6, d * 0.9)), bar = lerp(lerp(0.8, 0.25, drop), 0.75, back);
        s += phone(880, 300, 1.1, { bar, pct: Math.round(bar * 100) + '%', frost: drop * (1 - back) });
        s += `<g opacity="${back}">${[0, 1, 2].map(i => flame(560 + i * 60, 470, 1.3, 1, t + i)).join('')}<rect x="520" y="500" width="200" height="24" rx="8" fill="#8C5A2E"/></g>`;
        s += lab(1350, 200, p.a || 'cold: big drop', seg(tl, 1, 1.5), '#2F6FD9', 32) + lab(1350, 420, p.b || 'warm: it comes back', seg(tl, d * 0.7, d * 0.7 + 0.4), '#3E7A2F', 32);
        return out(p, s, tl, L, 'outdoors');
      }
      const warm = eio(seg(tl, d * 0.5, d * 0.85));
      s += phone(880, 300, 1.1, { bar: 0.4, frost: 1 - warm, note: warm < 0.95 ? (p.a || 'Charging On Hold') : (p.b || 'Charging') });
      s += `<path d="M880,520 L880,600" stroke="#3E4650" stroke-width="14"/>`;
      s += thermo(470, 420, 300, lerp(0.15, 0.6, warm), '#4C9BFF', 'PHONE TEMP');
      if (warm >= 0.95) s += bolt(880, 360, 2.2, 1);
      return out(p, s, tl, L, 'outdoors');
    },
  };

  // ================================================================ bt_charge80
  //   default: overnight, the bar climbs and holds at 80% while the clock runs
  //   mode slider: a charge-limit slider moves between 80 and 100
  T.bt_charge80 = {
    custom: true,
    desc: 'Battery: overnight charging holds at 80% while the clock runs (mode slider: charge limit 80 to 100).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'slider') {
        const X0 = 420, X1 = 1340, k = 0.5 + 0.5 * Math.sin(tl * 1.3 - 1.2), v = 80 + 20 * k;
        s += MK.card(300, 120, 1160, 300);
        s += small(880, 190, p.a || 'Charge Limit', 40, INK);
        s += `<rect x="${X0}" y="270" width="${X1 - X0}" height="20" rx="10" fill="#E3E7EB" stroke="${INK}" stroke-width="4"/><rect x="${X0}" y="270" width="${(X1 - X0) * k}" height="20" rx="10" fill="#3CC46B"/>`;
        s += `<circle cx="${lerp(X0, X1, k)}" cy="280" r="30" fill="#FFF" stroke="${INK}" stroke-width="6" filter="url(#soft)"/>`;
        s += small(X0, 350, '80%', 30, INK) + small(X1, 350, '100%', 30, INK);
        s += lab(880, 520, p.b || 'Samsung: stops at 80%', seg(tl, d * 0.5, d * 0.5 + 0.5), '#2F6FD9', 32);
        return out(p, s, tl, L, 'bedroom');
      }
      const k = seg(tl, 0.5, d * 0.95), bar = Math.min(0.8, lerp(0.3, 0.8, eo(seg(k, 0, 0.35)))) + (k > 0.9 ? 0.2 * eo(seg(k, 0.9, 1)) : 0);
      s += `<rect x="460" y="420" width="840" height="40" rx="10" fill="#8C5A2E" stroke="${INK}" stroke-width="6"/>`;
      s += `<g transform="translate(700 330) rotate(-90)">${phone(0, 0, 0.55, { bar, pct: Math.round(bar * 100) + '%' })}</g>`;
      // clock: hand turns through the night
      s += `<g transform="translate(1150 280)">${MK.card(-110, -110, 220, 220)}<circle r="86" fill="#FFF" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${60 * Math.sin(k * Math.PI * 2 * 2)}" y2="${-60 * Math.cos(k * Math.PI * 2 * 2)}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><line x1="0" y1="0" x2="${40 * Math.sin(k * Math.PI * 1.3 + 3)}" y2="${-40 * Math.cos(k * Math.PI * 1.3 + 3)}" stroke="#E0464E" stroke-width="10" stroke-linecap="round"/></g>`;
      s += lab(700, 120, p.a || 'holds at 80%', seg(tl, d * 0.3, d * 0.3 + 0.4), '#3CC46B', 32);
      s += lab(1150, 520, p.b || 'tops up before you wake', seg(tl, d * 0.8, d * 0.8 + 0.4), INK, 28);
      return out(p, s, tl, L, 'bedroom');
    },
  };

  // ================================================================ bt_fast
  T.bt_fast = {
    custom: true,
    desc: 'Battery: charge curve that races to 80% fast, then slows to a trickle.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.5, d * 0.85), X0 = 220, X1 = 1200, Y0 = 520, Y1 = 80;
      const f = u => u < 0.4 ? 80 * (u / 0.4) : 80 + 20 * (1 - Math.exp(-(u - 0.4) * 4)) / (1 - Math.exp(-2.4));
      let s = MK.card(140, 20, 1120, 570) + `<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="${INK}" stroke-width="5"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1}" stroke="${INK}" stroke-width="5"/>`;
      s += `<line x1="${X0}" y1="${lerp(Y0, Y1, 0.8)}" x2="${X1}" y2="${lerp(Y0, Y1, 0.8)}" stroke="#E0464E" stroke-width="3" stroke-dasharray="10 10"/>` + small(X0 - 50, lerp(Y0, Y1, 0.8) + 10, '80%', 26, INK) + small(700, 540, 'time', 26, INK);
      let path = '';
      for (let i = 0; i <= 50; i++) { const u = i / 50 * k; path += (i ? 'L' : 'M') + lerp(X0, X1, u).toFixed(1) + ',' + lerp(Y0, Y1, f(u) / 100).toFixed(1); }
      s += `<path d="${path}" fill="none" stroke="${k < 0.4 ? '#FF8A1F' : '#3E7DD9'}" stroke-width="10" stroke-linecap="round"/>`;
      const v = f(k);
      s += big(1500, 230, Math.round(v) + '%', 110, k < 0.4 ? '#FF8A1F' : '#3E7DD9');
      s += lab(1500, 360, k < 0.45 ? (p.a || 'fast to 80%') : (p.b || 'then a slow trickle'), 1, k < 0.45 ? '#B45309' : '#2F6FD9', 32);
      if (k < 0.4) s += bolt(1500, 470, 2.4, 1); else s += bolt(1500, 470, 1.2, 0.6);
      return out(p, s, tl, L);
    },
  };
})(MK);
