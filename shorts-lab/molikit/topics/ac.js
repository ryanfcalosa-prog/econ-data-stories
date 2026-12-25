// Topic pack: air conditioner. Wide scenes (1760 x 600): the drip, indoor vapor, cold surfaces, sweat, dew point,
// the 1902 press, the cold coil, load split, outdoor plume, slinger ring, drain jug, clammy rooms, heat pump.
//   templates: ac_drop, ac_vapor, ac_mirror, ac_sweat, ac_dew, ac_press, ac_coil, ac_load, ac_outdoor, ac_slinger, ac_jug, ac_clammy, ac_heatpump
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
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) });
  const ICE = '#7FC8F8', HOTC = '#FF7A3D', VAP = '#4C9BFF';
  const vdot = (x, y, r = 9, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${VAP}" stroke="#1F5FB8" stroke-width="2" opacity="${o}"/>`;
  const aflame = (x, y, s = 1, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,-16 C10,-6 12,4 0,12 C-12,4 -10,-6 0,-16 Z" fill="#FF5A3C" stroke="#9A2A12" stroke-width="2" opacity="${o}"/>`;
  const dropP = (x, y, s = 1, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,-18 C8,-6 13,2 13,8 A13,13 0 0 1 -13,8 C-13,2 -8,-6 0,-18 Z" fill="#8FD3FF" stroke="#2F6FD9" stroke-width="3" opacity="${o}"/>`;
  // window AC box (front view, sticking out of a wall)
  const winAC = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="-130" y="-70" width="260" height="140" rx="12" fill="${lg('#F2F4F7', '#BFC6CE')}" stroke="${INK}" stroke-width="6"/>${[0, 1, 2, 3, 4, 5].map(i => `<line x1="-110" y1="${-50 + i * 18}" x2="40" y2="${-50 + i * 18}" stroke="#8A939D" stroke-width="5"/>`).join('')}<rect x="60" y="-50" width="50" height="80" rx="6" fill="#DDE3E8" stroke="#8A939D" stroke-width="4"/></g>`;
  // finned coil block
  function coil(x, y, w, h, col, t) {
    let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${col}" opacity="0.25" stroke="${INK}" stroke-width="5"/>`;
    for (let i = 0; i <= w / 22; i++) g += `<line x1="${x + i * 22}" y1="${y}" x2="${x + i * 22}" y2="${y + h}" stroke="#8A939D" stroke-width="3"/>`;
    for (let j = 1; j < 4; j++) g += `<line x1="${x}" y1="${y + j * h / 4}" x2="${x + w}" y2="${y + j * h / 4}" stroke="${col}" stroke-width="12" stroke-linecap="round" opacity="${0.8 + 0.2 * Math.sin(t * 3 + j)}"/>`;
    return g;
  }
  const house = (x, y, w, h) => `<path d="M${x - 30},${y} L${x + w / 2},${y - 120} L${x + w + 30},${y} Z" fill="#B4533A" stroke="${INK}" stroke-width="6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#E9DCC6" stroke="${INK}" stroke-width="6"/>` + [0.2, 0.62].map(f => `<rect x="${x + w * f}" y="${y + 60}" width="${w * 0.2}" height="110" rx="6" fill="#9CCBEA" stroke="${INK}" stroke-width="5"/><line x1="${x + w * (f + 0.1)}" y1="${y + 60}" x2="${x + w * (f + 0.1)}" y2="${y + 170}" stroke="${INK}" stroke-width="4"/>`).join('');
  const outdoor = (x, y, t, s = 1, frost = 0) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="-150" y="-140" width="300" height="280" rx="16" fill="${lg('#E9EDF1', '#AEB6BF')}" stroke="${INK}" stroke-width="6"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<line x1="-130" y1="${-110 + i * 24}" x2="130" y2="${-110 + i * 24}" stroke="${frost > 0 ? '#DFF3FF' : '#8A939D'}" stroke-width="${4 + 4 * frost}"/>`).join('')}<ellipse cx="0" cy="-140" rx="120" ry="22" fill="#5B6470" stroke="${INK}" stroke-width="5"/><g transform="translate(0 -140) scale(1 0.18) rotate(${t * 400})">${[0, 1, 2].map(i => `<path transform="rotate(${i * 120})" d="M0,0 C30,-20 100,-30 110,0 C90,15 30,15 0,0 Z" fill="#9AA3AE"/>`).join('')}</g></g>`;

  // ================================================================ ac_drop
  T.ac_drop = {
    custom: true,
    desc: 'AC: a window AC on a brick wall drips; a drop falls to the sidewalk onto a passer-by (mode rewind: the drop flies back up into the unit).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<rect x="0" y="0" width="1760" height="600" fill="#C8735A" opacity="0.35"/>`;
      for (let r = 0; r < 12; r++) for (let c = 0; c < 22; c++) s += `<rect x="${c * 84 + (r % 2) * 42 - 40}" y="${r * 40}" width="80" height="36" fill="none" stroke="#A3533D" stroke-width="2" opacity="0.4"/>`;
      s += `<rect x="560" y="10" width="340" height="200" fill="#9CCBEA" stroke="${INK}" stroke-width="6"/>` + winAC(730, 230, 1.2);
      s += `<rect x="0" y="530" width="1760" height="70" fill="#B9BEC4"/>`;
      const q = p.mode === 'rewind' ? 1 - ((t * 0.8) % 1) : (t * 0.55) % 1, dy = 320 + q * q * 210;
      s += dropP(820, dy, 1.4, q > 0.97 ? 0 : 1);
      const bob = 4 * Math.sin(t * 2);
      s += `<g transform="translate(${880 + 60 * Math.sin(t * 0.3)} ${430 + bob})"><circle r="46" fill="#E8B48E" stroke="${INK}" stroke-width="5"/><path d="M-70,110 Q0,40 70,110 L70,140 L-70,140 Z" fill="#4C6EA8" stroke="${INK}" stroke-width="5"/></g>`;
      if (q > 0.95 && p.mode !== 'rewind') for (let i = 0; i < 6; i++) s += dropP(820 + (i - 2.5) * 18, 380 - (q - 0.95) * 600 * (1 - Math.abs(i - 2.5) / 3), 0.4);
      s += lab(1350, 140, p.a || '', seg(tl, 0.8, 1.3), '#2F6FD9', 30);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ ac_vapor
  T.ac_vapor = {
    custom: true,
    desc: 'AC: a cutaway home where a shower, a boiling pot and drying laundry release invisible vapor (blue dots) that drifts through the rooms; one dot has a ring.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<rect x="120" y="40" width="1520" height="500" rx="14" fill="#FFF8EC" stroke="${INK}" stroke-width="6"/><line x1="620" y1="40" x2="620" y2="420" stroke="${INK}" stroke-width="6"/><line x1="1140" y1="40" x2="1140" y2="420" stroke="${INK}" stroke-width="6"/>`;
      s += `<path d="M300,120 L300,90 Q300,70 330,70 L380,70" fill="none" stroke="#9AA3AE" stroke-width="12"/><rect x="230" y="420" width="260" height="110" rx="10" fill="#E8F4FB" stroke="${INK}" stroke-width="5"/>`;
      for (let i = 0; i < 8; i++) { const q = (t * 1.5 + i / 8) % 1; s += `<line x1="${380 + (i - 4) * 8}" y1="${90 + q * 300}" x2="${380 + (i - 4) * 10}" y2="${110 + q * 300}" stroke="#8FD3FF" stroke-width="4"/>`; }
      s += `<rect x="800" y="420" width="160" height="110" fill="#5B6470"/><path d="M820,420 L940,420 L930,340 L830,340 Z" fill="#9AA3AE" stroke="${INK}" stroke-width="5"/>`;
      s += `<line x1="1200" y1="200" x2="1580" y2="200" stroke="#7A5230" stroke-width="6"/>` + ['#E0464E', '#4C9BFF', '#F2A93B', '#7DCB6B'].map((c, i) => `<path transform="translate(${1250 + i * 90} 200) rotate(${4 * Math.sin(t * 2 + i)})" d="M-30,0 L30,0 L36,110 L-36,110 Z" fill="${c}" stroke="${INK}" stroke-width="4"/>`).join('');
      const src = [[380, 300], [880, 330], [1390, 320]];
      for (let i = 0; i < 36; i++) {
        const [sx, sy] = src[i % 3], q = (t * 0.18 + i / 36) % 1, x = sx + 260 * Math.sin(i * 2.3 + q * 4) * q, y = sy - q * 240 + 20 * Math.sin(t * 2 + i);
        s += vdot(x, y, 8, Math.min(1, q * 4) * (1 - q * 0.4));
      }
      const hx = 380 + ((t * 60) % 1100), hy = 160 + 40 * Math.sin(t * 1.5);
      s += vdot(hx, hy, 11) + `<circle cx="${hx}" cy="${hy}" r="20" fill="none" stroke="#FFC23D" stroke-width="5"/>`;
      s += lab(1380, 470, p.a || 'water vapor: invisible', seg(tl, 0.8, 1.3), '#2F6FD9', 26);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ ac_mirror
  T.ac_mirror = {
    custom: true,
    desc: 'AC: a cold surface below the air dew point collects droplets from vapor (mode mirror: bathroom mirror fogs; mode glass: an iced drink sweats).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.5, d * 0.8);
      let s = '';
      const glass = p.mode === 'glass';
      if (glass) s += `<path d="M700,90 L1060,90 L1020,540 L740,540 Z" fill="${lg('#E8F6FF', '#B5DDF5')}" stroke="${INK}" stroke-width="6" opacity="0.9"/><path d="M712,200 L1048,200 L1020,540 L740,540 Z" fill="#B5651D" opacity="0.6"/>` + [0, 1, 2].map(i => `<rect x="${760 + i * 80}" y="${150 + 10 * Math.sin(t + i)}" width="70" height="70" rx="10" fill="#EAF8FF" stroke="#8FC4F5" stroke-width="4" transform="rotate(${10 * i - 8} ${795 + i * 80} 185)"/>`).join('');
      else s += `<rect x="560" y="40" width="640" height="470" rx="20" fill="${lg('#DDEFFA', '#AFCFE4')}" stroke="#7A828C" stroke-width="12"/><rect x="560" y="40" width="640" height="470" rx="20" fill="#FFFFFF" opacity="${0.6 * k}"/>`;
      const x0 = glass ? 730 : 590, x1 = glass ? 1030 : 1170;
      for (let i = 0; i < 70; i++) {
        const ap = clamp(k * 1.6 - (i % 10) / 10), x = x0 + ((i * 97) % (x1 - x0)), y0 = (glass ? 110 : 70) + ((i * 53) % 420), slide = i % 7 === 0 ? ((t * 0.3 + i * 0.1) % 1) * 60 * k : 0;
        if (ap > 0) s += dropP(x, y0 + slide, 0.35 + 0.25 * ap, ap);
      }
      for (let i = 0; i < 14; i++) { const q = (t * 0.4 + i / 14) % 1, x = (i % 2 ? 300 : 1460) + 120 * Math.sin(i + t), y = 520 - q * 440, toward = i % 2 ? 1 : -1; s += vdot(x + toward * q * (glass ? 330 : 250), y, 9, 1 - q * 0.5); }
      s += lab(1440, 300, p.a || '', seg(tl, 0.8, 1.3), '#2F6FD9', 26);
      return out(p, s, tl, L, glass ? 'kitchen' : 'bathroom');
    },
  };

  // ================================================================ ac_sweat
  T.ac_sweat = {
    custom: true,
    desc: 'AC: two patches of skin at the same temperature; on the dry side sweat evaporates and carries heat away, on the humid side it sits (mode dials: two feels-like dials, a and b values).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text', va: 'num', vb: 'num', note: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'dials') {
        [[440, Number(p.va || 96), p.a, '#F2A93B'], [1320, Number(p.vb ?? 124), p.b, '#E0464E']].forEach(([x, v, label, col], i) => {
          if (!v) return;
          const k = eo(seg(tl, 0.6 + i * 0.6, 1.8 + i * 0.6)), val = lerp(80, v, k) + 5 * Math.sin(t * 4 + i), a = -120 + (val - 80) / 60 * 240;
          for (let j = 0; j < 6; j++) { const q = (t * 0.5 + j / 6) % 1; s += `<path d="M${x - 150 + j * 60},${520 - q * 420} q14,-22 0,-44" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" opacity="${0.75 * (1 - q)}"/>`; }
          const pulse = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
          s += `<circle cx="${x}" cy="300" r="${230 + 22 * pulse}" fill="${col}" opacity="${0.10 + 0.12 * pulse}"/>`;
          s += `<g transform="translate(${x} 300)"><path d="M-200,0 A200,200 0 1 1 200,0" fill="none" stroke="#E5E7EB" stroke-width="34" stroke-linecap="round" transform="rotate(-30)"/><line x1="0" y1="0" x2="${170 * Math.sin(a * Math.PI / 180)}" y2="${-170 * Math.cos(a * Math.PI / 180)}" stroke="${col}" stroke-width="14" stroke-linecap="round"/><circle r="20" fill="${INK}"/>${big(0, 130, Math.round(lerp(80, v, k)) + '°F', 70, col)}</g>` + small(x, 560, label || '', 30, INK);
        });
        if (!Number(p.vb ?? 124)) s += `<g transform="translate(1320 260) rotate(${t * 25})">${[...Array(12)].map((_, j) => `<rect x="-10" y="-210" width="20" height="${70 + 20 * Math.sin(t * 3 + j)}" rx="10" fill="#FFC23D" transform="rotate(${j * 30})"/>`).join('')}<circle r="110" fill="#FFD54A" stroke="#E8A317" stroke-width="8"/></g>` + `<rect x="1120" y="420" width="400" height="60" rx="30" fill="#5B6470" opacity="0.25"/>` + small(1320, 560, 'dry air: 15%', 30, INK);
        if (p.note) s += lab(880, 80, p.note, seg(tl, d * 0.5, d * 0.5 + 0.5), '#3E7A2F', 26);
        return out(p, s, tl, L, 'living_room');
      }
      [[440, false], [1320, true]].forEach(([x, humid]) => {
        s += `<path d="M${x - 340},560 Q${x},380 ${x + 340},560 Z" fill="${lg('#F6C9A8', '#D99C78')}" stroke="#8C5A3C" stroke-width="6"/>`;
        for (let i = 0; i < 7; i++) {
          const bx = x - 210 + i * 70, by = 500 - 60 * Math.sin((i + 0.5) / 7 * Math.PI);
          if (humid) { const sw = 1 + 0.15 * Math.sin(t * 2 + i), run = ((t * 0.25 + i * 0.2) % 1) * 30; s += dropP(bx, by + run, 0.9 * sw); for (let j = 0; j < 3; j++) s += vdot(bx + 55 * Math.sin(t * 1.6 + i + j), 120 + j * 70 + 28 * Math.cos(t * 2.2 + i + j), 9, 0.85); s += `<path d="M${bx - 22},${by - 50 - 14 * Math.sin(t * 2.5 + i)} q11,-16 22,0 t22,0" fill="none" stroke="#E0464E" stroke-width="6" stroke-linecap="round" opacity="${0.45 + 0.4 * Math.sin(t * 2.5 + i)}"/>`; }
          else { const q = (t * 0.6 + i / 7) % 1; s += dropP(bx, by, 0.9 * (1 - q * 0.6)) + `<path d="M${bx},${by - 30 - q * 200} q12,-20 0,-40" fill="none" stroke="#9FD3FF" stroke-width="4" opacity="${1 - q}"/>` + aflame(bx + 10, by - 40 - q * 220, 0.8, 1 - q); }
        }
        if (humid) { for (let j = 0; j < 4; j++) { const q = (t * 0.35 + j / 4) % 1; s += `<ellipse cx="${x + 90 * Math.sin(t * 1.3 + j * 1.6)}" cy="${470 - q * 330}" rx="${150 + 90 * q}" ry="${55 + 25 * q}" fill="#F7A6A0" opacity="${0.42 * Math.sin(q * Math.PI)}"/>`; } }
        s += small(x, 60, humid ? (p.b || 'humid: sweat sits') : (p.a || 'dry: sweat evaporates'), 30, humid ? '#E0464E' : '#2F6FD9');
      });
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ ac_dew
  T.ac_dew = {
    custom: true,
    desc: 'AC: a dew point scale with a dry band (at or below 55°F) and a sticky band (65°F and up); a needle sweeps between them.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const X = v => 260 + (v - 40) / 40 * 1240;
      let s = `<rect x="${X(40)}" y="250" width="${X(55) - X(40)}" height="80" rx="16" fill="#9FD9A6"/><rect x="${X(55)}" y="250" width="${X(65) - X(55)}" height="80" fill="#FFE08A"/><rect x="${X(65)}" y="250" width="${X(80) - X(65)}" height="80" rx="16" fill="#F7A6A0"/><rect x="${X(40)}" y="250" width="${X(80) - X(40)}" height="80" rx="16" fill="none" stroke="${INK}" stroke-width="6"/>`;
      [55, 65].forEach(v => s += small(X(v), 390, v + '°F', 34, INK));
      const v = 60 + 13 * Math.sin(t * 0.9);
      s += `<path d="M${X(v)},236 l-20,-36 l40,0 Z" fill="${INK}"/>`;
      for (let i = 0; i < 6; i++) s += vdot(X(v) - 60 + i * 24, 160 - 12 * Math.sin(t * 3 + i), 6 + clamp((v - 50) / 20) * 6);
      s += lab(X(47), 470, p.a || 'dry, comfortable', seg(tl, 0.6, 1.1), '#2E7D32', 28) + lab(X(73), 470, p.b || 'sticky', seg(tl, 1.2, 1.7), '#C62828', 28);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ ac_press
  T.ac_press = {
    custom: true,
    desc: 'AC: a printing press runs a sheet twice; with changing humidity the second color lands off the first (a face with two noses) and edges go wavy (mode fixed: chilled coils hold the room steady, prints line up; year shows).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', year: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const fixed = p.mode === 'fixed';
      let s = `<rect x="0" y="0" width="1760" height="600" fill="#E9D8B4" opacity="0.6"/>`;
      s += `<rect x="160" y="250" width="420" height="230" rx="16" fill="#6B5A45" stroke="${INK}" stroke-width="6"/>` + [0, 1].map(i => `<g transform="translate(${290 + i * 160} 330) rotate(${t * 120})"><circle r="60" fill="#9A8A70" stroke="${INK}" stroke-width="5"/><line x1="-60" y1="0" x2="60" y2="0" stroke="${INK}" stroke-width="5"/></g>`).join('');
      const sx = 700 + ((t * 80) % 160), off = fixed ? 0 : 26 + 10 * Math.sin(t * 1.3), wav = fixed ? 0 : 14;
      let edge = `M${sx},140`; for (let i = 0; i <= 10; i++) edge += ` L${sx + i * 42},${140 + (i % 2 ? wav : -wav) * Math.sin(t * 2)}`;
      s += `<path d="${edge} L${sx + 420},500 L${sx},500 Z" fill="#FFFDF5" stroke="${INK}" stroke-width="5"/>`;
      const fx = sx + 210, fy = 320;
      s += `<circle cx="${fx}" cy="${fy}" r="110" fill="none" stroke="#E0464E" stroke-width="10"/><circle cx="${fx - 40}" cy="${fy - 20}" r="12" fill="#E0464E"/><circle cx="${fx + 40}" cy="${fy - 20}" r="12" fill="#E0464E"/><circle cx="${fx}" cy="${fy + 20}" r="14" fill="#E0464E"/>`;
      s += `<g opacity="0.85"><path d="M${fx - 50 + off},${fy + 55} Q${fx + off},${fy + 90} ${fx + 50 + off},${fy + 55}" fill="none" stroke="#2F6FD9" stroke-width="10"/><circle cx="${fx + off}" cy="${fy + 20 + off * 0.4}" r="14" fill="#2F6FD9"/></g>`;
      if (fixed) { s += coil(1300, 120, 300, 200, ICE, t); for (let i = 0; i < 6; i++) { const q = (t * 0.6 + i / 6) % 1; s += `<path d="M${1300 - q * 160},${160 + i * 26} l-30,0" stroke="#7FC8F8" stroke-width="6" stroke-linecap="round" opacity="${1 - q}"/>`; } }
      if (p.year) s += big(1450, fixed ? 450 : 200, p.year, 70, '#7A5230');
      s += lab(fixed ? 1450 : 1400, fixed ? 540 : 420, p.a || '', seg(tl, 0.8, 1.3), fixed ? '#2F6FD9' : '#C62828', 28);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ ac_coil
  T.ac_coil = {
    custom: true,
    desc: 'AC: humid room air (blue vapor dots) blows across a cold finned coil; vapor sticks and beads into drops that run into a pan; small flame icons (released heat) sink into the coil.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = coil(760, 80, 360, 400, ICE, t) + `<rect x="720" y="500" width="440" height="50" rx="10" fill="#C9D0D8" stroke="${INK}" stroke-width="5"/>`;
      for (let i = 0; i < 28; i++) { const q = (t * 0.35 + i / 28) % 1, x = 120 + q * 640, y = 110 + (i * 47) % 360 + 15 * Math.sin(t * 2 + i); s += vdot(x, y, 9, q < 0.95 ? 1 : 0); if (q > 0.85 && p.mode !== 'nolatent') s += aflame(780, y, 0.7, (1 - q) * 6); }
      for (let i = 0; i < 9; i++) { const q = (t * 0.25 + i / 9) % 1; s += dropP(790 + i * 38, 110 + q * 380, 0.5 + 0.5 * q); }
      for (let i = 0; i < 10; i++) { const q = (t * 0.35 + i / 10) % 1; s += `<path d="M${1150 + q * 500},${130 + i * 36} l40,0" stroke="#7FC8F8" stroke-width="7" stroke-linecap="round" opacity="${1 - q}"/>`; }
      s += lab(940, 40, p.a || 'coil: colder than 55°F', seg(tl, 0.6, 1.1), '#2F6FD9', 26) + lab(1450, 520, p.b || '', seg(tl, d * 0.5, d * 0.5 + 0.5), '#2F6FD9', 26);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ ac_load
  T.ac_load = {
    custom: true,
    desc: 'AC: one example AC load split as a bar: a share for cooling and a share for removing humidity (pct = humidity share).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', pct: 'num', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const pc = Number(p.pct || 30), k = eo(seg(tl, 0.6, 2)), W = 1300, x0 = 230, wc = W * (100 - pc) / 100 * k, wh = W * pc / 100 * clamp(k * 1.6 - 0.6);
      let s = `<rect x="${x0}" y="220" width="${W}" height="140" rx="20" fill="#F1F3F5" stroke="${INK}" stroke-width="6"/><rect x="${x0}" y="220" width="${wc}" height="140" rx="20" fill="${ICE}"/><rect x="${x0 + W * (100 - pc) / 100}" y="220" width="${wh}" height="140" fill="${VAP}"/>`;
      // flowing stripes inside both shares, so the bar keeps moving while it is read
      const off = (t * 60) % 80;
      s += `<clipPath id="acld"><rect x="${x0}" y="220" width="${wc + wh}" height="140" rx="20"/></clipPath><g clip-path="url(#acld)" opacity="0.28">${[...Array(24)].map((_, j) => `<path d="M${x0 - 160 + j * 80 + off},380 l120,-180" stroke="#FFF" stroke-width="22"/>`).join('')}</g>`;
      for (let i = 0; i < 6; i++) { const q = (t * 0.4 + i / 6) % 1; s += snow(x0 + 80 + (i * 157) % (W * (100 - pc) / 100 - 160), 200 - q * 120, 0.9, k * (1 - q), t * 40 + i * 30); }
      for (let i = 0; i < 14; i++) { const q = (t * 0.5 + i / 14) % 1; s += vdot(x0 + W * (100 - pc) / 100 + 40 + (i * 53) % (W * pc / 100 - 60), 340 - q * 180, 10, wh > 10 ? 1 - q : 0); }
      s += small(x0 + W * (100 - pc) / 200, 440, `${100 - pc}% ${p.a || 'cooling'}`, 40, '#1F5FB8') + small(x0 + W * (100 - pc / 2) / 100, 440, `${pc}% ${p.b || 'drying'}`, 40, '#1F5FB8');
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ ac_outdoor
  T.ac_outdoor = {
    custom: true,
    desc: 'AC: an outdoor unit with its top fan spinning and an orange plume of hot air; three bricks stack in the plume (room heat, condensing water heat, compressor electricity); mode hedge: a hedge trimmed back to a 2-ft line.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', bricks: 'num', a: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<rect x="0" y="470" width="1760" height="130" fill="#7DBB63"/>${house(940, 180, 680, 290)}`;
      s += outdoor(560, 330, t);
      for (let i = 0; i < 12; i++) { const q = (t * 0.6 + i / 12) % 1; s += `<path d="M${560 + 90 * Math.sin(i * 1.7) * (0.5 + q)},${180 - q * 180} q20,-25 0,-50" fill="none" stroke="#FF8A3D" stroke-width="${10 - 6 * q}" stroke-linecap="round" opacity="${0.9 * (1 - q)}"/>`; }
      if (p.mode === 'hedge') {
        const g = 1 - eio(seg(tl, d * 0.4, d * 0.7)), hx = 860 + 100 * g * (0.5 + 0.5 * Math.sin(t)) * 0 + 80 * g;
        s += `<line x1="830" y1="160" x2="830" y2="470" stroke="${INK}" stroke-width="4" stroke-dasharray="12 10"/>` + small(770, 520, '2 ft', 32, INK);
        for (let i = 0; i < 6; i++) s += `<circle cx="${hx - 40 + 40 * Math.sin(i)}" cy="${430 - i * 50}" r="${50 + 6 * Math.sin(t * 2 + i)}" fill="#3E8E3E" stroke="#225522" stroke-width="5"/>`;
      } else {
        const B = [['room heat', ICE], ['water heat', '#4FC3B8'], ['electricity', '#FFD54A']], n = Number(p.bricks ?? 3);
        B.slice(0, n).forEach(([lb, c], i) => { const k = eb(seg(tl, 0.6 + i * 0.8, 1.1 + i * 0.8)); if (k > 0) s += `<g transform="translate(1280 ${420 - i * 95}) scale(${k})" filter="url(#soft)"><rect x="-140" y="-40" width="280" height="80" rx="12" fill="${c}" stroke="${INK}" stroke-width="5"/><text y="12" text-anchor="middle" font-weight="900" font-size="30" fill="${INK}">${lb}</text></g>`; });
      }
      s += lab(1350, 100, p.a || '', seg(tl, 0.8, 1.3), '#E8590C', 28);
      return out(p, s, tl, L, 'outdoors');
    },
  };

  // ================================================================ ac_slinger
  T.ac_slinger = {
    custom: true,
    desc: 'AC: cutaway of a window unit: drops fall from the cold coil into a pan, a ring on the outdoor fan flings the water onto the hot coil where it steams away; some drips out the back.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<rect x="260" y="80" width="1240" height="420" rx="20" fill="#F2F4F7" stroke="${INK}" stroke-width="6"/><line x1="880" y1="80" x2="880" y2="500" stroke="${INK}" stroke-width="4" stroke-dasharray="14 10"/>`;
      s += coil(320, 120, 200, 300, ICE, t) + coil(1260, 120, 200, 300, HOTC, t);
      s += `<rect x="300" y="460" width="1180" height="30" rx="8" fill="#C9D0D8" stroke="${INK}" stroke-width="4"/><rect x="300" y="470" width="1180" height="18" fill="#8FD3FF" opacity="${0.6 + 0.2 * Math.sin(t * 3)}"/>`;
      for (let i = 0; i < 6; i++) { const q = (t * 0.4 + i / 6) % 1; s += dropP(350 + i * 30, 430 + q * 30, 0.5); const f = (t * 0.5 + i / 6) % 1; s += dropP(520 + f * 500, 478, 0.35, 0.8); }
      s += `<g transform="translate(1080 300) rotate(${t * 300})"><circle r="150" fill="none" stroke="#5B6470" stroke-width="12"/>${[0, 1, 2, 3].map(i => `<path transform="rotate(${i * 90})" d="M0,0 C30,-30 120,-40 140,-10 C110,20 30,20 0,0 Z" fill="#AEB6BF" stroke="${INK}" stroke-width="3"/>`).join('')}</g>`;
      for (let i = 0; i < 10; i++) { const q = (t * 0.9 + i / 10) % 1, a = -1.2 + q * 1.0; s += dropP(1080 + Math.cos(a) * (150 + q * 90), 300 + Math.sin(a) * (150 + q * 90) + 120, 0.4, 1 - q); }
      for (let i = 0; i < 8; i++) { const q = (t * 0.5 + i / 8) % 1; s += `<path d="M${1290 + i * 22},${120 - q * 70} q10,-15 0,-30" fill="none" stroke="#CFE8F7" stroke-width="5" opacity="${1 - q}"/>`; }
      const dq = (t * 0.6) % 1; s += dropP(1490, 500 + dq * 90, 0.6, 1 - dq * 0.5);
      s += lab(420, 50, p.a || 'cold coil drips', seg(tl, 0.6, 1.1), '#2F6FD9', 26) + lab(1360, 50, p.b || 'flung on hot coil', seg(tl, 1.2, 1.7), '#E8590C', 26);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ ac_jug
  T.ac_jug = {
    custom: true,
    desc: 'AC: a white drain pipe beside a house dribbles into a gallon jug that fills and is swapped in time-lapse; a counter shows the range (value).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', value: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      let s = `${house(100, 180, 560, 290)}<rect x="0" y="470" width="1760" height="130" fill="#7DBB63"/><path d="M640,60 L640,300 Q640,330 670,330 L760,330" fill="none" stroke="#FFFFFF" stroke-width="30"/><path d="M640,60 L640,300 Q640,330 670,330 L760,330" fill="none" stroke="${INK}" stroke-width="4" opacity="0.4"/>`;
      for (let i = 0; i < 5; i++) { const q = (t * 1.6 + i / 5) % 1; s += dropP(775, 345 + q * 90, 0.5); }
      const f = (t * 0.35) % 1;
      s += `<g transform="translate(790 470)"><path d="M-70,0 L-70,-170 Q-70,-190 -40,-200 L-20,-200 L-20,-230 L20,-230 L20,-200 L40,-200 Q70,-190 70,-170 L70,0 Z" fill="#F4F8FB" stroke="${INK}" stroke-width="5" opacity="0.9"/><rect x="-66" y="${-170 * f}" width="132" height="${170 * f}" fill="#8FD3FF" opacity="0.8"/></g>`;
      s += `<g transform="translate(1320 230)">${MK.card(-240, -150, 480, 300)}${big(0, 10, p.value || '', 80, '#1F5FB8')}${small(0, 90, 'gallons a day', 34, INK)}</g>`;
      s += lab(1320, 450, p.a || '', seg(tl, 0.8, 1.3), '#2F6FD9', 26);
      return out(p, s, tl, L, 'outdoors');
    },
  };

  // ================================================================ ac_clammy
  T.ac_clammy = {
    custom: true,
    desc: 'AC: a thermostat beside a humidity gauge (mode clog: a clogged drain backs up and a stain spreads; mode oversized: a big unit short-cycles on and off; mode target: gauge settles in a green 30–50% band, below 60%).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      const gauge = (x, y, v, band) => { const a = -120 + v / 100 * 240; return `<g transform="translate(${x} ${y})">${MK.card(-170, -170, 340, 340)}<path d="M-120,0 A120,120 0 1 1 120,0" fill="none" stroke="#E5E7EB" stroke-width="26" transform="rotate(-30)"/>${band ? `<path d="M${120 * Math.sin(-0.84)},${-120 * Math.cos(-0.84)} A120,120 0 0 1 ${120 * Math.sin(0)},${-120 * Math.cos(0)}" fill="none" stroke="#7DD18B" stroke-width="26"/>` : ''}<line x1="0" y1="0" x2="${100 * Math.sin(a * Math.PI / 180)}" y2="${-100 * Math.cos(a * Math.PI / 180)}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><circle r="14" fill="${INK}"/><text y="110" text-anchor="middle" font-weight="900" font-size="30" fill="${INK}">humidity</text></g>`; };
      if (p.mode === 'target') {
        const v = lerp(75, 42, eio(seg(tl, 0.6, d * 0.7))) + 1.5 * Math.sin(t * 3);
        s += gauge(880, 280, v, true) + small(880 - 260, 520, '30–50%', 40, '#2E7D32') + small(880 + 260, 520, 'below 60%', 40, '#2E7D32');
        for (let i = 0; i < 10; i++) { const q = (t * 0.3 + i / 10) % 1; s += vdot(300 + (i * 131) % 1200, 520 - q * 460, 8, (1 - q) * clamp(1 - seg(tl, 0.6, d * 0.7) + 0.2)); }
        return out(p, s, tl, L, 'living_room');
      }
      if (p.mode === 'oversized') {
        const on = (t * 0.5) % 1 < 0.35;
        s += `<g transform="translate(600 330) scale(${1.25 + (on ? 0.01 * Math.sin(t * 40) : 0)})">${outdoor(0, 0, on ? t : 0)}</g>`;
        s += `<g transform="translate(1280 300)">${MK.card(-150, -120, 300, 240)}${big(0, 30, on ? 'ON' : 'OFF', 80, on ? '#2E7D32' : '#C62828')}</g>`;
        for (let i = 0; i < 3; i++) { const q = (t * 0.3 + i / 3) % 1; s += dropP(1280 + (i - 1) * 50, 470 + q * 60, 0.5, on ? 0.9 : 0.2); }
      } else {
        const k = seg(tl, 0.6, d * 0.9);
        s += `<path d="M200,120 L760,120 Q800,120 800,160 L800,520" fill="none" stroke="#FFFFFF" stroke-width="40"/><path d="M200,120 L760,120 Q800,120 800,160 L800,520" fill="none" stroke="${INK}" stroke-width="4" opacity="0.4"/><circle cx="560" cy="120" r="${18 + 4 * Math.sin(t * 3)}" fill="#7A7A6A"/>`;
        for (let i = 0; i < 8; i++) { const q = (t * 0.7 + i / 8) % 1; s += dropP(220 + q * 320, 120, 0.4, 1 - q * 0.3); }
        s += `<ellipse cx="${1200}" cy="${380}" rx="${60 + 220 * k}" ry="${40 + 130 * k}" fill="#8B6A3E" opacity="${0.25 + 0.2 * Math.sin(t * 2) * 0.3}"/>` + `<rect x="900" y="80" width="600" height="420" fill="none" stroke="${INK}" stroke-width="6"/>`;
      }
      s += lab(880, 40, p.a || '', seg(tl, 0.8, 1.3), '#C62828', 26);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ ac_heatpump
  T.ac_heatpump = {
    custom: true,
    desc: 'AC: a heat pump in winter: a reversing valve flips, refrigerant arrows reverse, the outdoor coil turns cold and frosts over, then briefly defrosts (mode: summer|winter|defrost).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const win = p.mode !== 'summer', defrost = p.mode === 'defrost', frost = win ? (defrost ? 1 - seg(tl, 0.6, d * 0.8) : seg(tl, 0.6, d * 0.8)) : 0;
      let s = `<rect x="0" y="470" width="1760" height="130" fill="${win ? '#F4F8FB' : '#7DBB63'}"/>${house(940, 180, 680, 290)}`;
      if (win) for (let i = 0; i < 24; i++) { const q = (t * 0.15 + i / 24) % 1; s += `<circle cx="${(i * 89) % 1760 + 20 * Math.sin(t + i)}" cy="${q * 600}" r="5" fill="#FFF" stroke="#C9D7E3" stroke-width="1"/>`; }
      s += outdoor(500, 330, t, 1, frost);
      if (defrost) for (let i = 0; i < 6; i++) { const q = (t * 0.6 + i / 6) % 1; s += dropP(400 + i * 40, 470 + q * 60, 0.45); }
      const dir = win ? -1 : 1;
      for (let i = 0; i < 8; i++) { const q = ((t * 0.4 * dir + i / 8) % 1 + 1) % 1, x = 660 + q * 520; s += `<path d="M${x},${250} l${-24 * dir},-14 l0,28 Z" fill="${win ? HOTC : ICE}"/><path d="M${1840 - x},${410} l${24 * dir},-14 l0,28 Z" fill="${win ? ICE : HOTC}"/>`; }
      s += `<line x1="660" y1="250" x2="1180" y2="250" stroke="#9AA3AE" stroke-width="6"/><line x1="660" y1="410" x2="1180" y2="410" stroke="#9AA3AE" stroke-width="6"/>`;
      s += `<g transform="translate(760 330) rotate(${win ? 90 : 0})"><rect x="-40" y="-20" width="80" height="40" rx="10" fill="#FFD54A" stroke="${INK}" stroke-width="5"/></g>`;
      if (win) for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i / 5) % 1; s += `<path d="M${1260 + q * 300},${200 + i * 50} l40,0" stroke="${HOTC}" stroke-width="8" stroke-linecap="round" opacity="${1 - q}"/>`; }
      s += lab(500, 90, p.a || '', seg(tl, 0.8, 1.3), win ? '#1F5FB8' : '#E8590C', 26);
      return out(p, s, tl, L, 'outdoors');
    },
  };
})(MK);
