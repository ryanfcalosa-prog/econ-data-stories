// Topic pack: pressure cooker. Wide scenes (1760 x 600): open pot vs cooker, the air column, the locked lid,
// the rocking weight, venting a canner, hourglasses, Papin's digester.
//   templates: pc_race, pc_limit, pc_sky, pc_lock, pc_weight, pc_vent, pc_speed, pc_times, pc_papin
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
  // --- shared drawings
  const stove = (x, y, w, fl, t) => {
    let s = `<rect x="${x - w / 2}" y="${y}" width="${w}" height="40" rx="10" fill="#3E4650" stroke="${INK}" stroke-width="6"/>`;
    for (let i = 0; i < 5; i++) s += `<path transform="translate(${x - 80 + i * 40} ${y}) scale(${0.7 * fl * (1 + 0.15 * Math.sin(t * 12 + i))})" d="M0,0 C-14,-20 -6,-40 0,-56 C6,-40 14,-20 0,0 Z" fill="#4C9BFF" stroke="#1F4E9A" stroke-width="3"/>`;
    return s;
  };
  // open stockpot (local origin = bottom centre)
  function stockpot(x, y, s, t, o = {}) {
    let g = `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-170" y="-250" width="340" height="250" rx="20" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="8"/><rect x="-200" y="-262" width="400" height="22" rx="10" fill="#9AA3AE" stroke="${INK}" stroke-width="6"/><ellipse cx="0" cy="-238" rx="160" ry="16" fill="#8FD3FF"/>`;
    const b = o.boil === undefined ? 1 : o.boil;
    for (let i = 0; i < 9; i++) { const q = (t * (0.6 + b) + rnd(i)) % 1; g += `<circle cx="${-130 + i * 32}" cy="${-60 - q * 170}" r="${5 + 8 * q * b}" fill="#FFF" stroke="#5A8FB8" stroke-width="3" opacity="${b * (1 - q)}"/>`; }
    for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1; g += `<path d="M${-60 + i * 60},${-280 - q * 90} q-14,-22 0,-44 q14,-22 0,-44" fill="none" stroke="#FFF" stroke-width="8" stroke-linecap="round" opacity="${0.8 * (1 - q) * b}"/>`; }
    return g + '</g>';
  }
  // stovetop pressure cooker (local origin = bottom centre); rock = weight rocking 0..1
  function cooker(x, y, s, t, o = {}) {
    const rock = o.rock || 0, ang = rock * 14 * Math.sin(t * 9);
    let g = `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-170" y="-230" width="340" height="230" rx="30" fill="${lg('#E6EBF0', '#9AA3AE')}" stroke="${INK}" stroke-width="8"/>`;
    g += `<path d="M-185,-230 Q0,-300 185,-230 Z" fill="${lg('#D5DCE3', '#8C96A3')}" stroke="${INK}" stroke-width="8"/><rect x="170" y="-255" width="140" height="26" rx="12" fill="#2E343C"/><rect x="-310" y="-140" width="140" height="26" rx="12" fill="#2E343C"/>`;
    g += `<rect x="-8" y="-318" width="16" height="40" fill="#5B6470"/><g transform="translate(0 -318) rotate(${ang})"><path d="M-26,-6 L26,-6 L18,-40 L-18,-40 Z" fill="#3E4650" stroke="${INK}" stroke-width="5"/></g>`;
    if (rock > 0.3) { const q = (t * 1.5) % 1; g += `<path d="M${10 + q * 20},${-330 - q * 60} q-10,-16 0,-32" fill="none" stroke="#FFF" stroke-width="7" stroke-linecap="round" opacity="${1 - q}"/>`; }
    if (o.gauge !== undefined) g += `<g transform="translate(-90 -290)"><circle r="34" fill="#FFF" stroke="${INK}" stroke-width="5"/><line x1="0" y1="0" x2="${26 * Math.sin(lerp(-2, 2, o.gauge))}" y2="${-26 * Math.cos(lerp(-2, 2, o.gauge))}" stroke="#E0464E" stroke-width="5"/></g>`;
    return g + '</g>';
  }
  const steamDot = (x, y, r = 12, col = '#8FD3FF') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="#2F6FD9" stroke-width="3"/>`;

  // ================================================================ pc_race
  T.pc_race = {
    custom: true,
    desc: 'Pressure cooker: open pot vs pressure cooker on twin burners with a stopwatch (mode end: the open pot is still at 212).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text', temp: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'end') {
        s += stove(880, 520, 600, 0.8, t) + stockpot(880, 520, 1.25, t, { boil: 0.6 });
        s += thermo(1250, 460, 300, 0.75, '#E0464E') + big(1250, 90, p.temp || '212°F', 64);
        const q = (t * 0.3) % 1;
        s += `<ellipse cx="${830 + 60 * Math.sin(q * 6)}" cy="${270 + 20 * Math.cos(q * 6)}" rx="26" ry="16" fill="#F2E6CF" stroke="#8C6A4A" stroke-width="4"/>`;
        s += lab(500, 200, p.a || 'still not done', seg(tl, d * 0.4, d * 0.4 + 0.5), '#B45309', 32);
        return out(p, s, tl, L);
      }
      const k = seg(tl, 0.5, d * 0.85);
      s += stove(480, 520, 520, 1, t) + stove(1280, 520, 520, 1, t);
      s += stockpot(480, 520, 1.1, t, { boil: 0.5 }) + cooker(1280, 520, 1.1, t, { rock: seg(k, 0.15, 0.3) });
      s += `<g transform="translate(880 200)">${MK.card(-110, -110, 220, 220)}<circle r="80" fill="#FFF" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${64 * Math.sin(k * Math.PI * 2)}" y2="${-64 * Math.cos(k * Math.PI * 2)}" stroke="#E0464E" stroke-width="8" stroke-linecap="round"/><text y="150" text-anchor="middle" font-weight="900" font-size="34" fill="${INK}" data-k="widget">${Math.round(k * 30)} min</text></g>`;
      s += lab(480, 120, p.a || 'open pot', seg(tl, 0.6, 1.1), INK, 32) + lab(1280, 120, p.b || 'pressure cooker', seg(tl, 0.9, 1.4), '#B45309', 32);
      if (k >= 1) s += lab(1280, 40, 'done', 1, '#3E7A2F', 30);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ pc_limit
  // Burner turned up: bigger bubbles and more steam, thermometer stays at 212; heat rides off with the steam.
  T.pc_limit = {
    custom: true,
    desc: 'Pressure cooker: crank the burner under an open pot; the thermometer stays at 212 while heat leaves with the steam.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', temp: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const fl = lerp(0.8, 2.0, eio(seg(tl, 0.8, d * 0.5)));
      let s = stove(700, 520, 600, fl, t) + stockpot(700, 520, 1.2, t, { boil: lerp(0.6, 1.3, eio(seg(tl, 0.8, d * 0.5))) });
      for (let i = 0; i < 8; i++) { const q = (t * 0.45 + i / 8) % 1; s += steamDot(620 + i * 22 + 40 * Math.sin(q * 5 + i), 180 - q * 200, 10, '#FFF') + flame(640 + i * 22 + 40 * Math.sin(q * 5 + i), 160 - q * 200, 0.5, seg(tl, 1.2, 2) * (1 - q), t); }
      s += thermo(1150, 470, 330, 0.8 + 0.01 * Math.sin(t * 20), '#E0464E') + big(1150, 90, p.temp || '212°F', 64);
      s += `<g transform="translate(1480 300)">${MK.card(-150, -110, 300, 220)}<text y="-40" text-anchor="middle" font-weight="900" font-size="30" fill="${INK}">BURNER</text><rect x="-110" y="0" width="220" height="30" rx="15" fill="#E3E7EB" stroke="${INK}" stroke-width="4"/><rect x="-110" y="0" width="${220 * (fl - 0.8) / 1.2}" height="30" rx="15" fill="#4C9BFF"/></g>`;
      s += lab(1480, 520, p.a || 'hotter flame, same 212', seg(tl, d * 0.55, d * 0.55 + 0.5), '#D7301E', 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ pc_sky
  // A column of air presses on the pot; a bubble forms only when its push matches the air's push.
  T.pc_sky = {
    custom: true,
    desc: 'Pressure cooker: the air column presses on the pot; a vapour bubble forms when its push matches (boiling point).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', air: 'text', from: 'num', to: 'num', unit: 'text', short_air: 'bool' },
    draw(p, tl, d, t, L) {
      const k = eio(seg(tl, 0.6, d * 0.7)), T0 = Number(p.from || 190), T1 = Number(p.to || 212), temp = lerp(T0, T1, k);
      const colH = p.short_air ? 220 : 380;
      let s = `<rect x="560" y="${400 - colH - 20}" width="280" height="${colH}" fill="#BFE6FF" opacity="0.7" stroke="#5A8FB8" stroke-width="4" stroke-dasharray="12 8"/>`;
      for (let i = 0; i < 3; i++) s += `<path d="M${620 + i * 80},${420 - colH} l0,${colH - 100} m-16,-20 l16,24 l16,-24" fill="none" stroke="#2F6FD9" stroke-width="7" stroke-linecap="round"/>`;
      s += stove(700, 560, 460, 1, t) + `<g transform="translate(700 560) scale(0.9)"><rect x="-170" y="-200" width="340" height="200" rx="20" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="8"/><rect x="-150" y="-180" width="300" height="160" rx="10" fill="#8FD3FF"/></g>`;
      // bubble at the bottom: squashed until the temperature reaches the boiling point
      const r = lerp(8, 34, k), free = k >= 1, by = free ? 520 - ((t * 120) % 120) : 520;
      s += `<ellipse cx="700" cy="${by}" rx="${r}" ry="${free ? r : r * lerp(0.3, 1, k)}" fill="#FFF" stroke="#2F6FD9" stroke-width="4"/>`;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; s += `<line x1="${700 + Math.cos(a) * (r + 6)}" y1="${520 + Math.sin(a) * (r + 6)}" x2="${700 + Math.cos(a) * (r + 6 + 30 * k)}" y2="${520 + Math.sin(a) * (r + 6 + 30 * k)}" stroke="#E0464E" stroke-width="5"/>`; }
      if (free) for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6) % 1; s += `<circle cx="${600 + i * 40}" cy="${520 - q * 140}" r="${8 + 8 * q}" fill="#FFF" stroke="#2F6FD9" stroke-width="3" opacity="${1 - q}"/>`; }
      s += big(1200, 260, Math.round(temp) + '°' + (p.unit || 'F'), 90) + lab(1200, 380, free ? 'push = push: boiling' : 'bubble squashed', 1, free ? '#3E7A2F' : '#5B4A40', 30);
      s += lab(1200, 110, p.air || 'about 14.7 psi of air', seg(tl, 0.6, 1.1), '#2F6FD9', 30);
      return out(p, s, tl, L, 'sky');
    },
  };

  // ================================================================ pc_lock
  // Lid locks; steam piles up above the water; the gauge climbs and the thermometer passes 212.
  T.pc_lock = {
    custom: true,
    desc: 'Pressure cooker: lid locks, steam crowds above the water, gauge climbs and the boiling point rises (e.g. 10 psi 240°F, 15 psi 250°F).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', stops: 'items', note: 'text', nonum: 'bool' },
    draw(p, tl, d, t, L) {
      const S = p.stops || [{ psi: 0, temp: 212 }, { psi: 10, temp: 240 }, { psi: 15, temp: 250 }];
      const k = eio(seg(tl, 0.8, d * 0.85)), u = k * (S.length - 1), i0 = Math.min(S.length - 2, Math.floor(u)), f = u - i0;
      const psi = lerp(S[i0].psi, S[i0 + 1].psi, f), temp = lerp(S[i0].temp, S[i0 + 1].temp, f);
      let s = stove(620, 560, 560, 1, t);
      s += `<g transform="translate(620 560)"><rect x="-230" y="-330" width="460" height="330" rx="30" fill="${lg('#E6EBF0', '#9AA3AE')}" stroke="${INK}" stroke-width="8"/><rect x="-206" y="-300" width="412" height="280" rx="16" fill="#F4F8FB"/><rect x="-206" y="-150" width="412" height="130" rx="10" fill="#8FD3FF"/><path d="M-250,-330 Q0,-400 250,-330 Z" fill="${lg('#D5DCE3', '#8C96A3')}" stroke="${INK}" stroke-width="8"/></g>`;
      const n = Math.round(6 + 34 * k);
      for (let i = 0; i < n; i++) s += steamDot(440 + (i * 53) % 360 + 6 * Math.sin(t * 6 + i), 290 + (i * 37) % 110 + 6 * Math.cos(t * 5 + i), 10);
      s += `<g transform="translate(620 140)"><rect x="-20" y="-10" width="40" height="30" fill="#5B6470"/><circle cx="0" cy="-10" r="${12 * eb(seg(tl, 0.3, 0.8))}" fill="#E0464E"/></g>`;
      s += meter(1150, 230, 80, psi / 16, p.nonum ? 'pressure' : Math.round(psi) + ' psi');
      s += thermo(1480, 470, 340, (temp - 190) / 70, '#E0464E') + (p.nonum ? '' : big(1480, 90, Math.round(temp) + '°F', 60));
      if (temp > 214 && !p.nonum) s += lab(1480, 300, 'past 212', 1, '#D7301E', 26);
      s += small(1150, 400, 'above outside air', 24, INK) + lab(1150, 470, p.note === undefined ? 'at sea level' : p.note, seg(tl, 1.0, 1.5), INK, 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ pc_weight
  // The regulator weight on the vent pipe lifts, puffs and settles, holding the pressure at the line.
  T.pc_weight = {
    custom: true,
    desc: 'Pressure cooker: regulator weight on the vent pipe lifts and hisses whenever pressure passes the set line.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', set: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const ph = (t * 0.8) % 1, lift = ph > 0.75 ? Math.sin((ph - 0.75) / 0.25 * Math.PI) : 0, pr = ph > 0.75 ? 1.02 - 0.1 * (ph - 0.75) * 4 : lerp(0.92, 1.02, ph / 0.75);
      let s = `<rect x="560" y="300" width="80" height="300" fill="${lg('#C9CFD8', '#7A828C', 1, 0)}" stroke="${INK}" stroke-width="6"/><path d="M220,600 Q600,500 980,600 Z" fill="${lg('#D5DCE3', '#8C96A3')}" stroke="${INK}" stroke-width="8"/>`;
      for (let i = 0; i < 6; i++) { const q = (t * 1.2 + i / 6) % 1; s += steamDot(600 + 14 * Math.sin(i + t * 4), 560 - q * 250, 9); }
      s += `<g transform="translate(600 ${290 - 40 * lift}) rotate(${10 * lift * Math.sin(t * 20)})"><path d="M-110,0 L110,0 L80,-130 L-80,-130 Z" fill="${lg('#5B6470', '#2E343C')}" stroke="${INK}" stroke-width="7"/></g>`;
      if (lift > 0.1) for (let i = 0; i < 4; i++) s += `<path d="M${640 + i * 30},${300 - i * 10} q40,-20 80,-10" fill="none" stroke="#FFF" stroke-width="10" stroke-linecap="round" opacity="${lift}"/>`;
      // pressure bar
      s += `<rect x="1100" y="80" width="90" height="460" rx="20" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="1112" y="${540 - 440 * pr * 0.85}" width="66" height="${440 * pr * 0.85 - 12}" rx="12" fill="#4C9BFF"/>`;
      s += `<line x1="1080" y1="${540 - 440 * 0.85}" x2="1210" y2="${540 - 440 * 0.85}" stroke="#E0464E" stroke-width="6"/>` + small(1330, 540 - 440 * 0.85 + 10, p.set || '15 psi', 34, '#E0464E');
      s += lab(1420, 470, p.a || 'lift, hiss, settle', seg(tl, 1, 1.5), INK, 30);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ pc_vent
  // Canner venting: grey air molecules are herded out by blue steam; then steam condenses on a jar and drops heat in.
  T.pc_vent = {
    custom: true,
    desc: 'Pressure cooker: venting a canner pushes air out so only steam remains (mode condense: steam gives its heat to a jar).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text', value: 'num', unit: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'condense') {
        s += `<g transform="translate(700 330)"><rect x="-150" y="-200" width="300" height="380" rx="40" fill="#E8F6FF" stroke="#5A8FB8" stroke-width="8" opacity="0.9"/><rect x="-120" y="-60" width="240" height="220" rx="20" fill="#C8955E"/><rect x="-110" y="-240" width="220" height="50" rx="10" fill="#9AA3AE" stroke="${INK}" stroke-width="5"/></g>`;
        for (let i = 0; i < 10; i++) {
          const q = (t * 0.4 + i / 10) % 1, side = i % 2 ? 1 : -1, x = 700 + side * lerp(480, 160, q), y = 150 + (i * 47) % 360;
          if (q < 0.8) s += steamDot(x, y, 12); else { s += drop2(700 + side * 160, y + (q - 0.8) * 200) + flame(700 + side * lerp(160, 60, (q - 0.8) * 5), y, 0.6, 1, t); }
        }
        if (p.value) { const k = seg(tl, 0.8, d * 0.7); s += MK.card(1220, 120, 440, 300) + big(1440, 260, commas(lerp(0, p.value, eo(k))), 90) + small(1440, 320, p.unit || 'calories per gram', 28, INK) + small(1440, 380, 'released as it condenses', 24); }
        s += lab(700, 530, p.a || 'steam hands over its heat', seg(tl, 0.8, 1.3), '#D7301E', 28);
        return out(p, s, tl, L);
      }
      const k = eio(seg(tl, 0.6, d * 0.8));
      s += `<g transform="translate(700 560)"><rect x="-260" y="-420" width="520" height="420" rx="40" fill="${lg('#E6EBF0', '#9AA3AE')}" stroke="${INK}" stroke-width="8"/><rect x="-236" y="-396" width="472" height="372" rx="24" fill="#F4F8FB"/></g>`;
      s += `<rect x="690" y="80" width="20" height="70" fill="#5B6470"/>`;
      for (let j = 0; j < 4; j++) s += `<rect x="${500 + j * 110}" y="300" width="80" height="220" rx="16" fill="#E8F6FF" stroke="#5A8FB8" stroke-width="5"/><rect x="${510 + j * 110}" y="380" width="60" height="130" rx="8" fill="#C8955E"/>`;
      for (let i = 0; i < 22; i++) {
        const air = i < 12, gone = air && rnd(i) < k * 1.1;
        let x = 480 + (i * 61) % 440 + 8 * Math.sin(t * 5 + i), y = 170 + (i * 29) % 110 + 8 * Math.cos(t * 4 + i);
        if (gone) { const q = clamp((k * 1.1 - rnd(i)) * 3); x = lerp(x, 700, q); y = lerp(y, 60 - 200 * q, q); }
        s += air ? `<circle cx="${x}" cy="${y}" r="12" fill="#9AA3AE" stroke="#5B6470" stroke-width="3" opacity="${gone ? 1 - clamp((k * 1.1 - rnd(i)) * 2) : 1}"/>` : steamDot(x, y, 12);
      }
      s += `<g transform="translate(1300 200)">${MK.card(-140, -100, 280, 200)}<text y="20" text-anchor="middle" font-weight="900" font-size="64" fill="${INK}" data-k="widget">${Math.max(0, Math.ceil(10 - k * 10))}:00</text></g>`;
      s += lab(1300, 400, p.a || 'air out, steam in', seg(tl, 1, 1.5), '#2F6FD9', 30) + small(1300, 470, 'grey = air   blue = steam', 26, INK);
      return out(p, s, tl, L);
    },
  };
  const drop2 = (x, y) => `<path transform="translate(${x} ${y})" d="M0,-14 C6,-6 10,0 10,6 A10,10 0 0 1 -10,6 C-10,0 -6,-6 0,-14 Z" fill="#8FD3FF" stroke="#2F6FD9" stroke-width="3"/>`;

  // ================================================================ pc_speed
  // Two hourglasses: the hotter one drains faster (rule of thumb: +10 °C ≈ 2× rate).
  T.pc_speed = {
    custom: true,
    desc: 'Pressure cooker: two hourglasses at 212°F and 250°F; the hotter one drains faster (rule-of-thumb label).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text', note: 'text', ratio: 'num' },
    draw(p, tl, d, t, L) {
      const r = Number(p.ratio || 4), k = seg(tl, 0.6, d * 0.95);
      const glass = (x, lvl, txt, col) => {
        let g = `<g transform="translate(${x} 300)"><path d="M-110,-220 L110,-220 L10,0 L110,220 L-110,220 L-10,0 Z" fill="#F4F8FB" stroke="${INK}" stroke-width="7"/>`;
        g += `<path d="M${-100 * (1 - lvl)},${-200 + 190 * lvl} L${100 * (1 - lvl)},${-200 + 190 * lvl} L8,-6 L-8,-6 Z" fill="${col}"/>`;
        g += `<path d="M${-100 * lvl},${210 - 180 * lvl} L${100 * lvl},${210 - 180 * lvl} L100,210 L-100,210 Z" fill="${col}"/>`;
        if (lvl < 1) g += `<line x1="0" y1="0" x2="0" y2="${210 - 180 * lvl}" stroke="${col}" stroke-width="5"/>`;
        return g + `</g>` + small(x, 548, txt, 34, INK);
      };

      let s = glass(420, clamp(k), p.a || '212°F', '#8FC4F5') + glass(900, clamp(k * r), p.b || '250°F', '#FF8A1F');
      s += lab(1420, 220, p.note || 'about 4× faster', seg(tl, d * 0.4, d * 0.4 + 0.5), '#B45309', 34) + small(1420, 320, 'rule of thumb, not a recipe', 26, INK);
      return out(p, s, tl, L);
    },
  };


  // ================================================================ pc_times
  // A bar shrinks by 70%; then small clocks for rice and beans.
  T.pc_times = {
    custom: true,
    desc: 'Pressure cooker: a cooking-time bar shrinks by about 70%, with rice and bean timers.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', pct: 'num', items: 'items' },
    draw(p, tl, d, t, L) {
      const pct = Number(p.pct || 70), k = eio(seg(tl, 0.6, d * 0.5));
      let s = small(260, 150, 'OPEN POT', 30, INK) + small(260, 290, 'PRESSURE', 30, INK);
      s += `<rect x="380" y="100" width="1100" height="80" rx="20" fill="#8FC4F5" stroke="${INK}" stroke-width="5"/><rect x="380" y="240" width="${1100 * lerp(1, 1 - pct / 100, k)}" height="80" rx="20" fill="#FF8A1F" stroke="${INK}" stroke-width="5"/>`;
      if (k > 0.5) s += big(1100, 305, '−' + Math.round(pct * k) + '%', 70, '#3E7A2F');
      const I = p.items || [];
      I.forEach((it, i) => { const kk = seg(tl, d * 0.55 + i * 0.6, d * 0.55 + i * 0.6 + 0.5); s += lab(560 + i * 640, 470, it.label, kk, '#B45309', 34); });
      return out(p, s, tl, L);
    },
  };

  // ================================================================ pc_papin
  // A weighted lever valve on a sealed pot lifts and drops, then becomes a piston in a cylinder.
  T.pc_papin = {
    custom: true,
    desc: 'Pressure cooker: Papin digester with a weighted lever valve; the lever motion morphs into a steam piston.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', year: 'text', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const lift = Math.max(0, Math.sin(t * 3)), m = p.mode === 'piston' ? eio(seg(tl, 0.6, 1.8)) : 0;
      let s = MK.card(160, 20, 1440, 560, '', '#F4EEDF');
      s += `<g opacity="${1 - m}"><path d="M480,560 L480,260 Q480,220 520,220 L820,220 Q860,220 860,260 L860,560 Z" fill="#8C6A4A" stroke="${INK}" stroke-width="8"/><rect x="460" y="190" width="420" height="40" rx="10" fill="#6B4E36" stroke="${INK}" stroke-width="6"/>`;
      s += `<g transform="translate(560 190) rotate(${-8 * lift})"><rect x="0" y="-12" width="520" height="16" fill="${INK}"/><rect x="480" y="4" width="60" height="70" rx="8" fill="#3E4650"/></g>`;
      if (lift > 0.6) s += `<path d="M590,170 q-10,-30 10,-60" fill="none" stroke="#FFF" stroke-width="10" stroke-linecap="round" opacity="${lift}"/>`;
      s += `</g>`;
      if (m > 0) {
        const py = 260 + 120 * (0.5 + 0.5 * Math.sin(t * 3));
        s += `<g opacity="${m}"><rect x="600" y="140" width="200" height="420" fill="#E6EBF0" stroke="${INK}" stroke-width="8"/><rect x="610" y="${py}" width="180" height="40" fill="#5B6470"/><rect x="690" y="40" width="20" height="${py - 40}" fill="${INK}"/><rect x="610" y="${py + 40}" width="180" height="${520 - py}" fill="#DDF2FF"/></g>`;
      }
      if (p.year) s += big(330, 120, p.year, 70, '#B45309');
      s += lab(1300, 220, p.a || 'weighted valve', seg(tl, 0.8, 1.3), INK, 32);
      if (p.b) s += lab(1300, 400, p.b, seg(tl, d * 0.5, d * 0.5 + 0.5), '#B45309', 32);
      return out(p, s, tl, L, 'lab');
    },
  };
})(MK);
