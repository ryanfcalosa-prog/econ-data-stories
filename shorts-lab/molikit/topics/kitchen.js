// Topic pack: every kitchen appliance (list video). Wide scenes (1760 x 600), one template per appliance with modes.
//   templates: ka_row, ka_disposal, ka_dish, ka_coffee, ka_kettle, ka_rice, ka_slow, ka_induction, ka_toaster, ka_air, ka_oven, ka_icons
//   (fridge, microwave and pressure-cooker chapters reuse fr_*, mw_depth and pc_lock)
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
    if (k <= 0 || !text) return '';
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
  const HOT = '#FF6A2B', COLD = '#4C9BFF', WAT = '#8FD3FF', GR = '#5B6470';
  const st = (c = INK, w = 6) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const kdrop = (x, y, s = 1, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,-14 C6,-5 10,1 10,6 A10,10 0 0 1 -10,6 C-10,1 -6,-5 0,-14 Z" fill="${WAT}" stroke="#2F6FD9" stroke-width="3" opacity="${o}"/>`;
  const heatDot = (x, y, r = 8, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${HOT}" opacity="${o}"/>`;
  const steamW = (x, y, t, n = 4, h = 120, col = '#CFE3F2') => [...Array(n)].map((_, i) => { const q = (t * 0.6 + i / n) % 1; return `<path d="M${x + (i - n / 2) * 18},${y - q * h} q12,-18 0,-36" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity="${1 - q}"/>`; }).join('');
  const slash = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#D7301E" stroke-width="10"/><line x1="${x - r * 0.7}" y1="${y + r * 0.7}" x2="${x + r * 0.7}" y2="${y - r * 0.7}" stroke="#D7301E" stroke-width="10"/>`;
  const qmark = (x, y, t, s = 1) => `<text x="${x}" y="${y + 6 * Math.sin(t * 3)}" text-anchor="middle" font-weight="900" font-size="${70 * s}" fill="#FF8A1F" stroke="${INK}" stroke-width="3">?</text>`;
  // 13 small appliance outlines
  const ICON = {
    fridge: c => `<rect x="-38" y="-80" width="76" height="160" rx="8" fill="${c}" ${st()}/><line x1="-38" y1="-20" x2="38" y2="-20" ${st()}/>`,
    disposal: c => `<rect x="-34" y="-50" width="68" height="100" rx="16" fill="${c}" ${st()}/><rect x="-14" y="-74" width="28" height="24" fill="${c}" ${st()}/>`,
    dish: c => `<rect x="-46" y="-60" width="92" height="120" rx="6" fill="${c}" ${st()}/><line x1="-46" y1="-36" x2="46" y2="-36" ${st()}/>`,
    coffee: c => `<path d="M-40,60 L-40,-60 L36,-60 L36,-30 L-10,-30 L-10,60 Z" fill="${c}" ${st()}/><path d="M0,20 L36,20 L30,56 L6,56 Z" fill="${c}" ${st()}/>`,
    kettle: c => `<path d="M-40,50 L-30,-30 Q0,-56 30,-30 L40,50 Z" fill="${c}" ${st()}/><path d="M36,-20 Q66,0 40,30" fill="none" ${st()}/>`,
    rice: c => `<path d="M-50,50 L-50,-10 Q0,-60 50,-10 L50,50 Z" fill="${c}" ${st()}/>`,
    micro: c => `<rect x="-60" y="-40" width="120" height="80" rx="8" fill="${c}" ${st()}/><rect x="-46" y="-26" width="66" height="52" rx="4" fill="none" ${st(INK, 4)}/>`,
    slow: c => `<ellipse cx="0" cy="10" rx="54" ry="40" fill="${c}" ${st()}/><ellipse cx="0" cy="-26" rx="44" ry="12" fill="${c}" ${st()}/>`,
    pressure: c => `<rect x="-50" y="-20" width="100" height="70" rx="10" fill="${c}" ${st()}/><path d="M-56,-20 Q0,-60 56,-20 Z" fill="${c}" ${st()}/>`,
    induction: c => `<rect x="-60" y="-14" width="120" height="28" rx="6" fill="${c}" ${st()}/><ellipse cx="0" cy="-14" rx="34" ry="8" fill="none" ${st(INK, 4)}/>`,
    toaster: c => `<rect x="-54" y="-36" width="108" height="76" rx="18" fill="${c}" ${st()}/><line x1="-26" y1="-36" x2="-26" y2="-20" ${st()}/><line x1="26" y1="-36" x2="26" y2="-20" ${st()}/>`,
    air: c => `<rect x="-44" y="-56" width="88" height="112" rx="26" fill="${c}" ${st()}/><circle cx="0" cy="-16" r="16" fill="none" ${st(INK, 4)}/>`,
    oven: c => `<rect x="-60" y="-64" width="120" height="128" rx="8" fill="${c}" ${st()}/><rect x="-44" y="-30" width="88" height="70" rx="6" fill="none" ${st(INK, 4)}/>`,
  };
  const icon = (k, x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${ICON[k](c)}</g>`;
  const ORDER = ['fridge', 'disposal', 'dish', 'coffee', 'kettle', 'rice', 'micro', 'slow', 'pressure', 'induction', 'toaster', 'air', 'oven'];
  const thermoV = (x, y, h, frac, marks = []) => `<rect x="${x - 18}" y="${y - h}" width="36" height="${h}" rx="18" fill="#FFF" ${st()}/><rect x="${x - 9}" y="${y - h * frac}" width="18" height="${h * frac}" rx="9" fill="${HOT}"/><circle cx="${x}" cy="${y + 20}" r="30" fill="${HOT}" ${st()}/>` + marks.map(([f, lb, dy = 0]) => `<line x1="${x + 18}" y1="${y - h * f}" x2="${x + 50}" y2="${y - h * f - dy}" ${st(INK, 4)}/>` + small(x + 150, y - h * f - dy + 10, lb, 26, INK)).join('');

  // ================================================================ ka_row
  T.ka_row = {
    custom: true,
    desc: 'Kitchen list: a counter with 13 appliance outlines; a glow sweeps along lighting each one (mode cards: one card flips up big; mode end: all lit, the oven glows and pulses; value text above the oven).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', value: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<rect x="0" y="420" width="1760" height="40" fill="#C9A27A" ${st(INK, 4)}/>`;
      const sweep = ((t * 0.25) % 1.3) * 13;
      ORDER.forEach((k, i) => {
        const x = 90 + i * 132, lit = p.mode === 'end' || Math.abs(sweep - i) < 1.2, bob = 4 * Math.sin(t * 2 + i);
        const col = k === 'oven' && (p.mode === 'end' || p.value) ? `rgb(255,${Math.round(150 + 60 * Math.sin(t * 4))},80)` : (lit ? '#FFE3A3' : '#D7DCE1');
        s += icon(k, x, 330 + bob, 0.95, col);
      });
      if (p.value) s += big(90 + 12 * 132, 170 + 6 * Math.sin(t * 3), p.value, 60, '#E8590C');
      if (p.a) s += lab(700, 120, p.a, seg(tl, 0.6, 1.1), INK, 30);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_disposal
  T.ka_disposal = {
    custom: true,
    desc: 'Kitchen list, garbage disposal (mode guess: a thought bubble with a spinning knife gets crossed out; parts: exploded plate, blunt impellers, grind ring; fling: top-down plate flings chunks to the ring; flush: water carries particles down the pipe; safety: breaker off, tongs, no hands).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'parts';
      let s = '';
      const unit = (x, y) => `<rect x="${x - 200}" y="${y - 210}" width="400" height="30" fill="#DDE3E8" ${st()}/><rect x="${x - 40}" y="${y - 180}" width="80" height="40" fill="#AEB6BF" ${st()}/><rect x="${x - 110}" y="${y - 140}" width="220" height="230" rx="40" fill="${lg('#C9D0D8', '#8A939D')}" ${st()}/>`;
      if (m === 'guess') {
        s += unit(500, 420);
        const k = seg(tl, d * 0.55, d * 0.75);
        s += `<g transform="translate(1100 240)"><ellipse rx="300" ry="190" fill="#FFF" ${st()}/><g transform="rotate(${t * 500})">${[0, 1, 2].map(i => `<path transform="rotate(${i * 120})" d="M0,0 L120,-18 L130,0 L120,18 Z" fill="#C9D0D8" ${st(INK, 4)}/>`).join('')}</g>${[0, 1, 2, 3].map(i => `<rect x="${-200 + i * 50 + 6 * Math.sin(t * 9 + i)}" y="${100 + 4 * Math.cos(t * 7 + i)}" width="40" height="20" rx="6" fill="#F28C28"/>`).join('')}${k > 0 ? `<line x1="-200" y1="-130" x2="${-200 + 400 * k}" y2="${-130 + 260 * k}" stroke="#D7301E" stroke-width="16" stroke-linecap="round"/>` : ''}</g><circle cx="760" cy="380" r="16" fill="#FFF" ${st(INK, 4)}/><circle cx="700" cy="420" r="10" fill="#FFF" ${st(INK, 4)}/>`;
      } else if (m === 'parts') {
        const k = eio(seg(tl, 0.4, 1.6)), gap = 90 * k;
        s += `<g transform="translate(880 300)"><rect x="-240" y="${60 + gap}" width="480" height="120" rx="40" fill="#AEB6BF" ${st()}/><ellipse cx="0" cy="${-20}" rx="250" ry="60" fill="none" stroke="#5B6470" stroke-width="26"/><ellipse cx="0" cy="${-20}" rx="250" ry="60" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="20 14"/><g transform="translate(0 ${-20 - gap})"><ellipse rx="200" ry="48" fill="#C9D0D8" ${st()}/>${[0, 1].map(i => { const a = t * 3 + i * Math.PI; return `<rect x="${170 * Math.cos(a) - 22}" y="${48 * Math.sin(a) - 30}" width="44" height="40" rx="10" fill="#7A828C" ${st(INK, 4)}/>`; }).join('')}</g></g>`;
        s += lab(1420, 140, p.a || 'blunt impellers', seg(tl, 1, 1.4), INK, 28) + lab(1420, 290, p.b || 'fixed grind ring', seg(tl, 1.4, 1.8), INK, 28);
      } else if (m === 'fling') {
        s += `<g transform="translate(880 300)"><circle r="260" fill="none" stroke="#5B6470" stroke-width="34"/><circle r="260" fill="none" stroke="#DDE3E8" stroke-width="6" stroke-dasharray="10 22"/><g transform="rotate(${t * 200})"><circle r="220" fill="#C9D0D8" ${st()}/>${[0, 1].map(i => `<rect transform="rotate(${i * 180})" x="150" y="-24" width="48" height="48" rx="10" fill="#7A828C" ${st(INK, 4)}/>`).join('')}</g>`;
        for (let i = 0; i < 12; i++) { const q = (t * 0.45 + i / 12) % 1, a = i * 0.52 + q * 4, r = 30 + q * 220; s += q < 0.85 ? `<rect x="${r * Math.cos(a) - 16}" y="${r * Math.sin(a) - 12}" width="32" height="24" rx="6" fill="${['#F28C28', '#7DCB6B', '#E0464E'][i % 3]}" ${st(INK, 3)}/>` : [0, 1, 2].map(j => `<circle cx="${(262 + j * 6) * Math.cos(a + j * 0.05)}" cy="${(262 + j * 6) * Math.sin(a + j * 0.05)}" r="4" fill="#B07A3A"/>`).join(''); }
        s += `</g>` + lab(1450, 300, p.a || 'spin, fling, grind', seg(tl, 0.8, 1.2), INK, 28);
      } else if (m === 'flush') {
        s += unit(700, 400) + `<rect x="790" y="420" width="700" height="44" fill="#C9D0D8" ${st()}/><path d="M700,0 L700,150" stroke="${WAT}" stroke-width="22"/>`;
        for (let i = 0; i < 14; i++) { const q = (t * 0.7 + i / 14) % 1; s += q < 0.4 ? `<circle cx="${700 + 30 * Math.sin(i)}" cy="${170 + q * 560}" r="6" fill="#B07A3A"/>` : `<rect x="${790 + (q - 0.4) / 0.6 * 700}" y="${436 + 6 * Math.sin(i)}" width="22" height="8" rx="4" fill="#B07A3A"/>`; }
        for (let i = 0; i < 6; i++) { const q = (t * 1.2 + i / 6) % 1; s += `<rect x="${790 + q * 700}" y="430" width="40" height="6" rx="3" fill="${WAT}"/>`; }
        s += lab(1300, 300, p.a || 'water carries it out', seg(tl, 0.8, 1.2), '#2F6FD9', 28);
      } else {
        const k1 = seg(tl, 0.5, 1.2), k2 = seg(tl, 1.4, 2.6), k3 = seg(tl, 2.6, 3.2);
        s += `<g transform="translate(330 300)">${MK.card(-120, -170, 240, 340)}<rect x="-40" y="-110" width="80" height="140" rx="10" fill="#DDE3E8" ${st()}/><rect x="-26" y="${lerp(-100, -30, eio(k1))}" width="52" height="60" rx="8" fill="${k1 > 0.5 ? '#9AA3AE' : '#2FA36B'}" ${st(INK, 4)}/>${small(0, 130, 'breaker off', 28, INK)}</g>`;
        const ty = 150 + 160 * Math.sin(Math.PI * k2);
        s += unit(880, 470) + `<g transform="translate(880 ${ty})"><line x1="-20" y1="-200" x2="-6" y2="60" ${st(GR, 12)}/><line x1="20" y1="-200" x2="6" y2="60" ${st(GR, 12)}/><circle cy="70" r="${k2 > 0.5 ? 16 : 0}" fill="#E0464E"/></g>`;
        s += `<g transform="translate(1430 300)" opacity="${k3}"><path d="M-40,60 L-40,-40 Q-40,-60 -24,-60 Q-8,-60 -8,-40 L-8,-70 Q-8,-90 8,-90 Q24,-90 24,-70 L24,-50 Q24,-66 38,-66 Q54,-66 54,-46 L54,30 Q54,80 10,80 L-20,80 Z" fill="#F2C3A2" ${st(INK, 5)}/>${slash(6, 0, 130)}</g>`;
      }
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_dish
  T.ka_dish = {
    custom: true,
    desc: 'Kitchen list, dishwasher cutaway (mode guess: it fills to the top, then turns dotted and drains; loop: small pool, pump, arms, rain; spin: spray arm beside a lawn sprinkler, both spun by jets; heat: one drop loops past a heater, a thermometer creeps up).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'loop';
      let s = '';
      const tub = (x, dotted) => `<rect x="${x - 260}" y="30" width="520" height="520" rx="16" fill="#F4F7FA" stroke="${INK}" stroke-width="6" ${dotted ? 'stroke-dasharray="18 12"' : ''}/>` + [150, 330].map(y => `<line x1="${x - 230}" y1="${y}" x2="${x + 230}" y2="${y}" ${st(GR, 5)}/>` + [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="${x - 180 + i * 72}" cy="${y - 50}" rx="12" ry="50" fill="#FFF" ${st(INK, 4)}/>`).join('')).join('');
      if (m === 'guess') {
        const k = seg(tl, 0.4, d * 0.5), dr = seg(tl, d * 0.6, d * 0.9), lvl = 540 - 480 * k * (1 - dr);
        s += tub(880, dr > 0) + `<rect x="625" y="${lvl}" width="510" height="${540 - lvl}" fill="${WAT}" opacity="0.6"/><path d="M625,${lvl} ${[...Array(10)].map((_, i) => `q25.5,${(i % 2 ? 1 : -1) * 10 * Math.sin(t * 3)} 51,0`).join(' ')}" fill="none" stroke="#2F6FD9" stroke-width="4"/>`;
      } else if (m === 'spin') {
        [[500, 'arm'], [1260, 'sprinkler']].forEach(([x, kind]) => {
          s += `<g transform="translate(${x} 300) rotate(${t * 140})"><rect x="-200" y="-18" width="400" height="36" rx="18" fill="${kind === 'arm' ? '#AEB6BF' : '#7DCB6B'}" ${st()}/>`;
          for (let i = 0; i < 6; i++) { const q = (t * 2 + i / 6) % 1; s += `<circle cx="${200 + q * 60}" cy="${-20 - q * 70}" r="${6 - 3 * q}" fill="${WAT}"/><circle cx="${-200 - q * 60}" cy="${20 + q * 70}" r="${6 - 3 * q}" fill="${WAT}"/>`; }
          s += `<circle r="26" fill="${GR}"/></g>`;
        });
        s += small(500, 570, 'spray arm', 30, INK) + small(1260, 570, 'lawn sprinkler', 30, INK);
      } else {
        s += tub(700, false) + `<path d="M450,520 Q700,470 950,520 L950,545 L450,545 Z" fill="${WAT}"/><rect x="980" y="440" width="80" height="80" rx="14" fill="#9AA3AE" ${st()}/><path d="M1020,440 L1020,90 L960,90" fill="none" ${st(GR, 10)}/><path d="M1020,300 L960,300" fill="none" ${st(GR, 10)}/>`;
        [120, 300].forEach(y => s += `<g transform="translate(700 ${y}) scale(1 0.3) rotate(${t * 150})"><rect x="-230" y="-14" width="460" height="28" rx="14" fill="#AEB6BF" ${st(INK, 5)}/></g>`);
        for (let i = 0; i < 18; i++) { const q = (t * 0.9 + i / 18) % 1; s += kdrop(480 + (i * 47) % 440, 130 + q * 380, 0.6); }
        for (let i = 0; i < 6; i++) { const q = (t * 0.8 + i / 6) % 1; s += `<circle cx="1020" cy="${440 - q * 350}" r="9" fill="${WAT}" ${st('#2F6FD9', 2)}/>`; }
        if (m === 'heat') { const glow = 0.5 + 0.5 * Math.sin(t * 5); s += `<path d="M480,555 l30,-14 l30,14 l30,-14 l30,14 l30,-14 l30,14 l30,-14 l30,14" fill="none" stroke="rgb(255,${Math.round(120 + 80 * glow)},40)" stroke-width="10"/>` + thermoV(1350, 470, 340, 0.3 + 0.35 * clamp(tl / d) + 0.03 * Math.sin(t * 3)); }
      }
      if (p.a) s += lab(m === 'heat' ? 1400 : 1420, m === 'heat' ? 70 : 300, p.a, seg(tl, 0.8, 1.2), '#2F6FD9', 28);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_coffee
  T.ka_coffee = {
    custom: true,
    desc: 'Kitchen list, drip coffee maker cutaway: reservoir, one-way valve, heated tube, riser, showerhead, carafe (mode puzzle: question marks along the tube; valve: water passes a flap into the glowing tube; bubbles: bubbles lift slugs of water up a riser; drip: drips through grounds, carafe fills).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'puzzle';
      let s = `<rect x="500" y="200" width="220" height="320" rx="14" fill="#EAF6FF" ${st()}/><rect x="506" y="${300}" width="208" height="214" fill="${WAT}" opacity="0.7"/><path d="M610,520 L610,560 L900,560 L900,80 L1060,80" fill="none" ${st(GR, 18)}/><path d="M610,520 L610,560 L900,560 L900,80 L1060,80" fill="none" stroke="#DDE3E8" stroke-width="8"/>`;
      s += `<path d="M1060,60 L1180,60 L1170,110 L1070,110 Z" fill="#9AA3AE" ${st()}/><path d="M1040,150 L1200,150 L1140,280 L1100,280 Z" fill="#B07A3A" ${st()}/><path d="M1020,330 L1220,330 L1240,540 L1000,540 Z" fill="#EAF6FF" ${st()}/>`;
      if (m === 'puzzle') [0, 1, 2].forEach(i => { if (tl > 0.6 + i * 0.5) s += qmark(940, 480 - i * 150, t + i); });
      const glow = m === 'valve' ? seg(tl, 0.8, d * 0.7) : (m === 'puzzle' ? 0 : 1);
      s += `<path d="M700,580 l30,-14 l30,14 l30,-14 l30,14 l30,-14 l30,14" fill="none" stroke="rgb(255,${Math.round(220 - 120 * glow)},${Math.round(220 - 180 * glow)})" stroke-width="10"/>`;
      if (m !== 'puzzle') { const fl = Math.abs(Math.sin(t * 3)); s += `<line x1="640" y1="560" x2="${640 + 30 * Math.cos(fl)}" y2="${560 - 30 * Math.sin(fl)}" ${st('#E0464E', 6)}/>`; for (let i = 0; i < 6; i++) { const q = (t * 0.8 + i / 6) % 1; s += `<circle cx="${610 + q * 290}" cy="560" r="7" fill="${WAT}"/>`; } }
      if (m === 'bubbles' || m === 'drip' || m === 'valve') for (let i = 0; i < 8; i++) { const q = (t * (m === 'valve' ? 0.2 : 0.7) + i / 8) % 1; s += `<circle cx="900" cy="${540 - q * 450}" r="10" fill="#FFF" ${st('#2F6FD9', 3)}/><rect x="892" y="${520 - q * 450}" width="16" height="14" fill="${WAT}"/>`; }
      if (m === 'drip') { const lv = 0.2 + 0.4 * clamp(tl / d); s += `<rect x="1010" y="${540 - 200 * lv}" width="220" height="${200 * lv}" fill="#6B3E1E" opacity="0.85"/>` + steamW(1120, 320, t, 3, 80); for (let i = 0; i < 5; i++) { const q = (t + i / 5) % 1; s += kdrop(1100 + i * 10, 115 + q * 30, 0.5) + kdrop(1120, 290 + q * 40, 0.4, 0.9); } }
      s += lab(1450, m === 'drip' ? 200 : 300, p.a || '', seg(tl, 0.8, 1.2), INK, 28);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_kettle
  T.ka_kettle = {
    custom: true,
    desc: 'Kitchen list, electric kettle (mode guess: a dial thermometer in the water sweeps to 212 with a question mark; altitude: a mountain kettle boils before a shoreline one; steam: a channel carries steam down to a disc; snap: a two-layer disc flips and the switch pops off).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'steam';
      let s = '';
      const kettle = (x, y, sc, boil) => { let g = `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-170,200 L-130,-120 Q0,-200 130,-120 L170,200 Z" fill="#E8EEF3" ${st()}/><path d="M-160,190 L-140,-20 L140,-20 L160,190 Z" fill="${WAT}" opacity="0.6"/>`; if (boil) for (let i = 0; i < 10; i++) { const q = (t * 1.2 + i / 10) % 1; g += `<circle cx="${-110 + (i * 53) % 220}" cy="${180 - q * 190}" r="${5 + 6 * q}" fill="#FFF" opacity="${1 - q * 0.5}"/>`; } return g + `<rect x="-180" y="200" width="360" height="40" rx="10" fill="${GR}"/></g>`; };
      if (m === 'altitude') {
        s += `<path d="M150,560 L470,140 L790,560 Z" fill="#B7C4CF" ${st()}/><path d="M400,232 L470,140 L540,232 Z" fill="#FFF"/>` + kettle(470, 330, 0.55, true) + `<path d="M960,500 Q1300,470 1700,500 L1700,600 L960,600 Z" fill="#7FC8F8"/>` + kettle(1300, 330, 0.55, tl > d * 0.6);
        s += small(470, 590, 'high up: boils sooner', 28, INK) + small(1300, 590, 'sea level', 28, INK);
      } else if (m === 'snap') {
        const ph = (t * 0.5) % 1, flip = ph > 0.5 ? 1 : -1;
        // the disc holds its shape (it does not bend slowly), trembles as steam heats it, then snaps; steam keeps rising from below
        const bow = ph > 0.5 ? 90 : -90 + (ph > 0.3 ? 9 : 4) * Math.sin(t * 22);
        for (let i = 0; i < 16; i++) { const q = (t * 0.9 + i / 16) % 1; s += `<circle cx="${490 + (i * 53) % 420 + 22 * Math.sin(t * 3 + i)}" cy="${540 - q * 210}" r="${16 + 18 * q}" fill="#D6E8F5" stroke="#7A9CB8" stroke-width="2" opacity="${1 - q}"/>`; }
        s += `<ellipse cx="700" cy="330" rx="${300 + 30 * Math.sin(t * 3.3)}" ry="${150 + 20 * Math.sin(t * 3.3)}" fill="#FFB347" opacity="${0.25 + 0.2 * Math.sin(t * 3.3)}"/>`;   // the disc warms and cools in waves
        s += `<g transform="translate(700 300)"><path d="M-220,0 Q0,${-bow} 220,0" fill="none" stroke="#E8A33A" stroke-width="22"/><path d="M-220,22 Q0,${-bow + 22} 220,22" fill="none" stroke="#9AA3AE" stroke-width="22"/></g>`;
        s += `<g transform="translate(1250 300)"><rect x="-80" y="40" width="160" height="40" fill="${GR}"/><line x1="0" y1="40" x2="${flip > 0 ? 90 : 0}" y2="${flip > 0 ? -60 : -100}" ${st(INK, 14)}/><path d="M-300,120 L300,120" stroke="${flip > 0 ? '#9AA3AE' : '#FFC23D'}" stroke-width="10" stroke-dasharray="20 10"/></g>` + small(1250, 520, flip > 0 ? 'OFF' : 'ON', 44, flip > 0 ? '#C62828' : '#2E7D32');
        s += small(700, 140, 'two metals', 30, INK);
      } else {
        s += kettle(700, 300, 1, true);
        if (m === 'guess') { const k = seg(tl, 0.5, d * 0.7), a = -120 + 240 * k; s += `<g transform="translate(1250 280)">${MK.card(-170, -170, 340, 360)}<circle r="120" fill="#FFF" ${st()}/><line x1="0" y1="0" x2="${100 * Math.sin(a * Math.PI / 180)}" y2="${-100 * Math.cos(a * Math.PI / 180)}" ${st('#E0464E', 8)}/>${small(0, 160, '212°F?', 40, INK)}</g>` + qmark(1250, 60, t); }
        else { s += `<path d="M830,140 Q960,160 960,300 L960,470 L870,500" fill="none" ${st(GR, 26)}/><path d="M830,140 Q960,160 960,300 L960,470 L870,500" fill="none" stroke="#FFF" stroke-width="12"/>`; for (let i = 0; i < 8; i++) { const q = (t * 0.6 + i / 8) % 1, pt = q < 0.5 ? [830 + q * 260, 140 + q * 100] : [960, 190 + (q - 0.5) * 560]; s += `<circle cx="${pt[0]}" cy="${pt[1]}" r="9" fill="#D6E8F5" ${st('#7A9CB8', 2)}/>`; } s += `<ellipse cx="860" cy="505" rx="44" ry="14" fill="#E8A33A" ${st(INK, 4)}/>` + steamW(700, 120, t, 5, 100); }
      }
      s += lab(1420, 120, p.a || '', seg(tl, 0.8, 1.2), INK, 28);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_rice
  T.ka_rice = {
    custom: true,
    desc: 'Kitchen list, rice cooker (mode notimer: lid steams, a stopwatch is crossed out; graph: pot water drops while a temperature line sits flat at boiling; climb: water gone, the line climbs; magnet: base cutaway, magnet clings to ferrite on a spring; release: ferrite passes its Curie temperature, the magnet drops, power off; warm: COOK light fades, WARM glows).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'graph';
      let s = '';
      if (m === 'graph' || m === 'climb') {
        const climb = m === 'climb', k = climb ? eo(seg(tl, 0.4, d * 0.6)) : clamp(tl / d), wl = climb ? 0 : 0.7 - 0.6 * k;
        s += `<path d="M260,180 L260,480 Q260,520 300,520 L620,520 Q660,520 660,480 L660,180" fill="#EDEFF2" ${st()}/><rect x="266" y="${520 - 300 * wl}" width="388" height="${300 * wl}" fill="${WAT}" opacity="0.7"/>`;
        for (let i = 0; i < 40; i++) s += `<ellipse cx="${290 + (i * 37) % 340}" cy="${500 - Math.floor(i / 10) * 26 - (climb ? 9 * Math.abs(Math.sin(t * 5 + i * 1.3)) : 10 * Math.sin(t * 3 + i))}" rx="${12 + 3 * (1 - wl)}" ry="7" fill="#FFFDF5" ${st(INK, 2)}/>`;
        if (climb) { const ph = 0.5 + 0.5 * Math.sin(t * 3.4); s += `<ellipse cx="460" cy="510" rx="${230 + 40 * ph}" ry="${50 + 30 * ph}" fill="#FF6B3D" opacity="${0.12 + 0.38 * ph}"/>`; }
        if (climb) for (let i = 0; i < 6; i++) { const q = (t * 0.8 + i / 6) % 1; s += `<path d="M${290 + i * 60 + 12 * Math.sin(t * 3 + i)},${480 - q * 320} q20,-24 40,0 t40,0" fill="none" stroke="#FF6B3D" stroke-width="11" stroke-linecap="round" opacity="${0.9 * (1 - q)}"/>`; }
        if (climb) s += `<rect x="266" y="500" width="388" height="20" fill="rgb(255,${Math.round(150 - 80 * k)},60)"/>`; s += steamW(460, 160, t, climb ? 2 : 4, 120);
        const X0 = 860, Y0 = 500, Yb = 260; let path = `M${X0},${Y0} L${X0 + 120},${Yb}`; const end = climb ? 1 : k;
        path += ` L${X0 + 120 + 480 * (climb ? 1 : end)},${Yb}`; if (climb) path += ` L${X0 + 600 + 200 * k},${Yb - 220 * k}`;
        s += `<line x1="${X0}" y1="${Y0}" x2="${X0 + 840}" y2="${Y0}" ${st(INK, 4)}/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="40" ${st(INK, 4)}/><line x1="${X0}" y1="${Yb}" x2="${X0 + 840}" y2="${Yb}" stroke="${INK}" stroke-width="3" stroke-dasharray="14 10"/><path d="${path}" fill="none" ${st(HOT, 10)}/>` + small(X0 + 740, Yb + 40, 'boiling', 28, INK);
        const hx = climb ? X0 + 600 + 200 * k : X0 + 120 + 480 * end, hy = climb ? Yb - 200 * k : Yb; s += `<circle cx="${hx}" cy="${hy}" r="${44 + 26 * Math.sin(t * 4)}" fill="${HOT}" opacity="0.45"/><circle cx="${hx}" cy="${hy}" r="${12 + 3 * Math.sin(t * 6)}" fill="${HOT}"/>`;
      } else if (m === 'magnet' || m === 'release') {
        const rel = m === 'release' ? eio(seg(tl, d * 0.45, d * 0.65)) : 0, heat = m === 'release' ? seg(tl, 0.3, d * 0.5) : 0.2 + 0.05 * Math.sin(t * 2);
        s += `<rect x="560" y="60" width="640" height="110" rx="20" fill="#EDEFF2" ${st()}/><rect x="800" y="170" width="160" height="50" rx="8" fill="rgb(${Math.round(140 + 100 * heat)},${Math.round(140 - 60 * heat)},${Math.round(150 - 100 * heat)})" ${st()}/>` + small(1080, 205, 'ferrite', 30, INK);
        const my = 230 + 120 * rel + (rel < 0.5 ? 4 * Math.sin(t * 9) : 0);
        s += `<rect x="820" y="${my}" width="120" height="60" rx="8" fill="#E0464E" ${st()}/><rect x="820" y="${my}" width="60" height="60" fill="#4C9BFF"/>` + small(1060, my + 42, 'magnet', 30, INK);
        let spr = `M880,${my + 60}`; const len = 540 - my - 60; for (let i = 1; i <= 10; i++) spr += ` L${880 + (i % 2 ? 30 : -30)},${my + 60 + len * i / 10}`; s += `<path d="${spr}" fill="none" ${st(GR, 6)}/>`;
        const on = rel < 0.5; s += `<path d="M300,560 L700,560" stroke="${on ? '#FFC23D' : '#9AA3AE'}" stroke-width="12" stroke-dasharray="${on ? `${20} 10` : '0'}" stroke-dashoffset="${-t * 60}"/>` + small(500, 520, on ? 'heater ON' : 'heater OFF', 32, on ? '#E8590C' : '#5B6470');
        if (m === 'release') s += lab(1400, 120, p.a || 'Curie point: lets go', seg(tl, d * 0.45, d * 0.6), '#C62828', 28);
        for (let i = 0; i < 8; i++) { const q = (t * 0.6 + i / 8) % 1; s += heatDot(620 + i * 75 + 15 * Math.sin(t * 2 + i), 560 - q * 380, 11, (1 - q) * (on ? 0.9 : 0.15)); }
      } else {
        s += `<path d="M560,520 L560,240 Q880,60 1200,240 L1200,520 Z" fill="#F4F7FA" ${st()}/>` + steamW(880, 170, t, 4, 120);
        if (m === 'notimer') { s += `<g transform="translate(1420 250)"><circle r="90" fill="#FFF" ${st()}/><line x1="0" y1="0" x2="${70 * Math.sin(t * 2)}" y2="${-70 * Math.cos(t * 2)}" ${st('#E0464E', 6)}/>${seg(tl, 1, 1.4) > 0 ? slash(0, 0, 120) : ''}</g>` + qmark(880, 330, t, 1.2); }
        else { const k = seg(tl, 0.6, 1.6); s += `<circle cx="780" cy="420" r="34" fill="${k < 0.5 ? '#FF8A1F' : '#DDD'}" ${st(INK, 4)}/><circle cx="980" cy="420" r="34" fill="${k > 0.5 ? `rgb(255,${Math.round(200 + 40 * Math.sin(t * 3))},80)` : '#DDD'}" ${st(INK, 4)}/>` + small(780, 490, 'COOK', 28, INK) + small(980, 490, 'WARM', 28, INK); if (k > 0.5) { const ph = 0.5 + 0.5 * Math.sin(t * 2.4); s += `<path d="M520,530 L520,230 Q880,30 1240,230 L1240,530" fill="none" stroke="#FFC23D" stroke-width="${10 + 14 * ph}" opacity="${0.2 + 0.3 * ph}"/>`; s += `<circle cx="980" cy="420" r="${60 + 50 * ph}" fill="#FFC23D" opacity="${0.15 + 0.25 * ph}"/>`; for (let i = 0; i < 8; i++) { const q = (t * 0.45 + i / 8) % 1; s += heatDot(640 + i * 70 + 20 * Math.sin(t * 1.5 + i), 360 - q * 300, 9, 1 - q); } } }
      }
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_slow
  T.ka_slow = {
    custom: true,
    desc: 'Kitchen list, slow cooker (mode bath: a lazy bathtub morphs into the cooker; range: a thermometer bar fills between two marks while heat, clock and steam icons lock into a triangle; lid: lid lifts, steam escapes, rebuilds; thaw: a frozen block goes to the fridge, thaws, then into the cooker).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', lo: 'text', hi: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'range';
      let s = '';
      const cooker = (x, y, lid) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="60" rx="260" ry="150" fill="${lg('#6B4A3A', '#3E2A20')}" ${st()}/><g transform="translate(0 ${-lid})"><ellipse cx="0" cy="-70" rx="220" ry="50" fill="#EAF6FF" opacity="0.85" ${st()}/><circle cx="0" cy="-118" r="18" fill="${GR}"/></g></g>`;
      if (m === 'bath') { const k = eio(seg(tl, 0.6, d * 0.7)); s += `<g opacity="${1 - k}"><path d="M480,280 L1280,280 Q1280,520 880,520 Q480,520 480,280 Z" fill="#FFF" ${st()}/></g><g opacity="${k}">${cooker(880, 360, 0)}</g>` + steamW(880, 260, t, 5, 200) + qmark(1280, 140, t); }
      else if (m === 'range') {
        const k = eo(seg(tl, 0.6, 2)), X = v => 200 + (v - 100) / 250 * 900;
        s += `<rect x="200" y="200" width="900" height="70" rx="35" fill="#FFF" ${st()}/><rect x="${X(170)}" y="206" width="${(X(280) - X(170)) * k}" height="58" fill="${HOT}" opacity="${0.8 + 0.2 * Math.sin(t * 3)}"/>` + small(X(170), 320, p.lo || '170°F', 34, INK) + small(X(280), 320, p.hi || '280°F', 34, INK);
        const ic = [['heat', HOT], ['time', COLD], ['steam', '#8A939D']]; ic.forEach(([n, c], i) => { const kk = eb(seg(tl, 1.2 + i * 0.4, 1.6 + i * 0.4)), a = -Math.PI / 2 + i * 2.094 + t * 0.4; if (kk > 0) s += `<g transform="translate(${1420 + 130 * Math.cos(a)} ${300 + 130 * Math.sin(a)}) scale(${kk})">${MK.card(-80, -50, 160, 100)}<text y="12" text-anchor="middle" font-weight="900" font-size="30" fill="${c}">${n}</text></g>`; });
      } else if (m === 'lid') { const lift = (0.5 + 0.5 * Math.sin(t * 1.1)) * 70; s += cooker(880, 360, lift); for (let i = 0; i < 10; i++) { const q = (t * 0.7 + i / 10) % 1; s += `<circle cx="${740 + (i * 31) % 280 + 20 * Math.sin(t + i)}" cy="${320 - (lift > 20 ? q * 260 : q * 30)}" r="${10 + 8 * q}" fill="#EEF4F8" opacity="${0.9 - 0.6 * q}"/>`; } }
      else { const k = seg(tl, 0.4, d * 0.9), x = k < 0.4 ? lerp(200, 640, k / 0.4) : (k < 0.7 ? 640 : lerp(640, 1240, (k - 0.7) / 0.3)), y = k < 0.7 ? 420 : lerp(420, 260, (k - 0.7) / 0.3), ice = clamp(1 - (k - 0.4) / 0.3);
        s += `<rect x="520" y="120" width="240" height="420" rx="16" fill="#EAF2F8" ${st()}/>` + cooker(1240, 380, 0) + `<g transform="translate(${x} ${y})"><rect x="-70" y="-40" width="140" height="80" rx="14" fill="${ice > 0.5 ? '#CDE7F7' : '#E8A08A'}" ${st()}/>${[0, 1, 2].map(i => `<line x1="${-50 + i * 40}" y1="-30" x2="${-30 + i * 40}" y2="30" stroke="#FFF" stroke-width="5" opacity="${ice}"/>`).join('')}</g><g transform="translate(640 80)"><circle r="40" fill="#FFF" ${st(INK, 4)}/><line x1="0" y1="0" x2="${30 * Math.sin(t * 4)}" y2="${-30 * Math.cos(t * 4)}" ${st(INK, 4)}/></g>`; }
      s += lab(1420, m === 'range' ? 540 : 120, p.a || '', seg(tl, 0.8, 1.2), INK, 28);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_induction
  T.ka_induction = {
    custom: true,
    desc: 'Kitchen list, induction cooktop (mode pan: the pan base glows while the ring stays gray; field: coil under glass pulses field lines, looping currents circle in the pan base; magnet: a magnet slips off one pan and snaps onto the other, which heats; lift: lifting the pan stops the heat; bars show up to 3x).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'pan';
      let s = `<rect x="160" y="400" width="1440" height="40" rx="10" fill="#2E343C"/>`;
      const pan = (x, y, glow, w = 360) => `<rect x="${x - w / 2}" y="${y - 90}" width="${w}" height="90" rx="10" fill="${glow > 0 ? `rgb(${Math.round(120 + 135 * glow)},${Math.round(125 - 30 * glow)},${Math.round(135 - 100 * glow)})` : '#7A828C'}" ${st()}/><rect x="${x + w / 2}" y="${y - 70}" width="200" height="22" rx="10" fill="#3E2A20"/>`;
      if (m === 'magnet') {
        const k1 = seg(tl, 0.4, 1.4), k2 = seg(tl, 1.6, 2.6), g = seg(tl, 2.6, 3.4);
        s += pan(500, 400, 0, 320) + pan(1150, 400, g * (0.9 + 0.1 * Math.sin(t * 4)), 320);
        const mx = k2 > 0 ? lerp(500, 1150, eio(k2)) : 500, my = k2 > 0 ? (k2 < 1 ? 230 : 290) : lerp(120, 290, eio(k1)) + (k1 >= 1 ? 60 * ((t * 0.8) % 1) : 0);
        s += `<rect x="${mx - 40}" y="${my - 20}" width="80" height="40" rx="8" fill="#E0464E" ${st(INK, 4)}/>` + small(500, 500, 'magnet slips', 28, INK) + small(1150, 500, 'magnet sticks', 28, INK); if (g > 0) for (let i = 0; i < 6; i++) { const q = (t * 0.6 + i / 6) % 1; s += `<path d="M${1020 + i * 50 + 20 * Math.sin(t * 2 + i)},${300 - q * 220} q15,-18 30,0 t30,0" fill="none" stroke="#FF8A50" stroke-width="7" stroke-linecap="round" opacity="${g * (1 - q)}"/>`; } [500, 1150].forEach(cx => { for (let i = 0; i < 3; i++) { const q = ((t * 0.7) + i / 3) % 1; s += `<ellipse cx="${cx}" cy="420" rx="${160 + 200 * q}" ry="${18 + 40 * q}" fill="none" stroke="#7FC8F8" stroke-width="6" opacity="${0.8 * (1 - q)}"/>`; } }); for (let i = 0; i < 3; i++) { const r = 30 + (((t * 0.9) + i / 3) % 1) * 140; s += `<circle cx="500" cy="330" r="${r}" fill="none" stroke="#9AA3AE" stroke-width="4" stroke-dasharray="10 10" opacity="${0.8 * (1 - r / 170)}"/>`; }
      } else if (m === 'lift') {
        const up = Math.max(0, Math.sin(t * 0.9)) * 120, gl = clamp(1 - up / 60);
        s += `<ellipse cx="520" cy="400" rx="200" ry="14" fill="none" stroke="#9AA3AE" stroke-width="4"/>` + pan(520, 400 - up, gl * (0.85 + 0.15 * Math.sin(t * 5)));
        const k = eo(seg(tl, 0.8, 2)); s += `<rect x="1050" y="${380 - 300 * k}" width="120" height="${300 * k}" fill="${COLD}" ${st()}/><rect x="1270" y="${380 - 100 * k}" width="120" height="${100 * k}" fill="#F2A93B" ${st()}/>` + small(1110, 470, 'induction', 28, INK) + small(1330, 470, 'gas', 28, INK) + (k > 0.9 ? big(1220, 60, 'up to 3×', 50, '#1F5FB8') : '');
      } else {
        const g = m === 'pan' ? seg(tl, 0.3, d * 0.4) * (0.75 + 0.25 * Math.sin(t * 4)) : 0.6 + 0.3 * Math.sin(t * 3);
        s += `<ellipse cx="880" cy="400" rx="230" ry="16" fill="none" stroke="#9AA3AE" stroke-width="5"/>` + pan(880, 395, g, 420);
        s += steamW(880, 290, t, 6, 180, '#FFC9A8');
        if (m === 'pan') for (let i = 0; i < 4; i++) { const q = ((t * 0.7) + i / 4) % 1; s += `<ellipse cx="880" cy="420" rx="${200 + 420 * q}" ry="${20 + 50 * q}" fill="none" stroke="#7FC8F8" stroke-width="7" opacity="${0.85 * (1 - q)}"/>`; }
        if (m === 'pan') for (let i = 0; i < 7; i++) { const q = (t * 0.6 + i / 7) % 1; s += `<path d="M${700 + i * 60 + 25 * Math.sin(t * 2 + i)},${300 - q * 240} q15,-18 30,0 t30,0" fill="none" stroke="#FF8A50" stroke-width="7" stroke-linecap="round" opacity="${0.9 * (1 - q)}"/>`; }
        if (m === 'field') { for (let i = 0; i < 6; i++) { const q = (t * 0.8 + i / 6) % 1; s += `<path d="M${700 + i * 70},${560 - q * 260} q20,-20 0,-40" fill="none" stroke="#7FC8F8" stroke-width="6" opacity="${1 - q}"/>`; } s += `<path d="M640,520 ${[...Array(10)].map((_, i) => `q24,${i % 2 ? 30 : -30} 48,0`).join(' ')}" fill="none" ${st('#C88A3A', 10)}/>`; for (let i = 0; i < 5; i++) s += `<ellipse cx="${720 + i * 80}" cy="350" rx="26" ry="10" fill="none" stroke="#FFE08A" stroke-width="5" stroke-dasharray="20 10" stroke-dashoffset="${-t * 80}"/>`; }
      }
      s += lab(1420, 120, p.a || '', seg(tl, 0.8, 1.2), '#E8590C', 28);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_toaster
  T.ka_toaster = {
    custom: true,
    desc: 'Kitchen list, toaster (mode wire: nichrome glows and stays whole while an iron wire rusts and crumbles; infrared: red waves brown a slice from both sides; batches: a dark slice and a light slice, a two-metal strip bends; clocks: run 1 slow bend, run 2 fast; pop: electromagnet lets go, a spring pops the toast).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'infrared';
      let s = '';
      const slice = (x, y, br, sc = 1) => `<path transform="translate(${x} ${y}) scale(${sc})" d="M-110,140 L-110,-60 Q-130,-140 -40,-150 Q0,-170 40,-150 Q130,-140 110,-60 L110,140 Z" fill="rgb(${Math.round(245 - 120 * br)},${Math.round(215 - 140 * br)},${Math.round(160 - 120 * br)})" ${st()}/>`;
      if (m === 'wire') {
        const k = seg(tl, 0.5, d * 0.8), gl = 0.7 + 0.3 * Math.sin(t * 5);
        let z = 'M300,300'; for (let i = 0; i < 16; i++) z += ` l30,${i % 2 ? -60 : 60}`;
        s += `<path d="${z}" fill="none" stroke="rgb(255,${Math.round(90 + 60 * gl)},40)" stroke-width="10"/>` + small(540, 440, 'nichrome', 32, INK);
        let z2 = 'M1100,300'; for (let i = 0; i < 16; i++) z2 += ` l30,${i % 2 ? -60 : 60}`;
        s += `<path d="${z2}" fill="none" stroke="rgb(${Math.round(255 - 120 * k)},${Math.round(120 - 40 * k)},40)" stroke-width="${10 - 6 * k}" stroke-dasharray="${k > 0.5 ? '18 10' : '0'}"/>`;
        for (let i = 0; i < 10; i++) { const q = (t * 0.5 + i / 10) % 1; s += `<rect x="${1110 + i * 46}" y="${300 + q * 220 * k}" width="10" height="8" fill="#A0522D" opacity="${k * (1 - q)}"/>`; }
        s += small(1340, 440, 'plain iron', 32, INK);
      } else if (m === 'infrared') {
        const br = 0.1 + 0.7 * seg(tl, 0.5, d * 0.9);
        s += `<rect x="560" y="120" width="40" height="360" fill="rgb(255,${Math.round(110 + 40 * Math.sin(t * 5))},40)" ${st()}/><rect x="1160" y="120" width="40" height="360" fill="rgb(255,${Math.round(110 + 40 * Math.sin(t * 5 + 1))},40)" ${st()}/>` + slice(880, 300, br);
        for (let i = 0; i < 6; i++) { const q = (t * 1.2 + i / 6) % 1; s += `<path d="M${610 + q * 130},${150 + i * 55} q10,-12 20,0 t20,0" fill="none" stroke="#E0464E" stroke-width="5" opacity="${1 - q}"/><path d="M${1150 - q * 130},${150 + i * 55} q-10,-12 -20,0 t-20,0" fill="none" stroke="#E0464E" stroke-width="5" opacity="${1 - q}"/>`; }
      } else if (m === 'batches' || m === 'clocks') {
        if (m === 'batches') s += slice(420, 280, 0.85, 0.9) + slice(760, 280, 0.35, 0.9) + small(420, 470, 'batch 1', 30, INK) + small(760, 470, 'batch 2', 30, INK) + qmark(590, 120, t);
        else [[420, 1], [760, 2]].forEach(([x, r]) => { const sp = r === 1 ? 0.5 : 1.4, a = ((t * sp) % 1) * (r === 1 ? 300 : 120); s += `<g transform="translate(${x} 260)"><circle r="120" fill="#FFF" ${st()}/><path d="M0,0 L0,-100 A100,100 0 ${a > 180 ? 1 : 0} 1 ${100 * Math.sin(a * Math.PI / 180)},${-100 * Math.cos(a * Math.PI / 180)} Z" fill="${r === 1 ? '#FFB38A' : '#BFE1FF'}"/></g>` + small(x, 450, r === 1 ? 'run 1: cold start' : 'run 2: hot start', 28, INK); });
        const bend = m === 'clocks' ? 20 + 60 * ((t * 0.6) % 1) : 40 + 30 * Math.sin(t * 1.5);
        s += `<path d="M1100,420 Q1300,${420 - bend} 1500,${420 - bend * 1.6}" fill="none" stroke="#E8A33A" stroke-width="18"/><path d="M1100,438 Q1300,${438 - bend} 1500,${438 - bend * 1.6}" fill="none" stroke="#9AA3AE" stroke-width="18"/>` + small(1300, 520, 'two-metal strip', 28, INK);
      } else {
        const ph = (t * 0.4) % 1, up = ph > 0.75 ? Math.sin((ph - 0.75) / 0.25 * Math.PI) * 220 : 0; { const gl = 0.5 + 0.5 * Math.sin(t * 3); s += `<rect x="640" y="230" width="480" height="60" rx="30" fill="#FF8A1F" opacity="${0.15 + 0.45 * gl}"/><circle cx="1200" cy="${ph < 0.75 ? 480 : 360}" r="${30 + 20 * gl}" fill="#4C9BFF" opacity="${0.2 + 0.3 * gl}"/>`; }
        s += `<g transform="rotate(${2.2 * Math.sin(t * 5.5)} 880 540)">` + slice(880, 260 - up - 12 * Math.abs(Math.sin(t * 5.5)), 0.6, 0.8) + `<rect x="620" y="260" width="520" height="280" rx="60" fill="${lg('#E8EEF3', '#AEB6BF')}" ${st()}/><rect x="380" y="300" width="160" height="${30}" fill="${GR}"/><rect x="380" y="340" width="${160 * Math.min(1, ph / 0.75)}" height="20" fill="#FFC23D"/></g>`;
        s += `<rect x="1180" y="${ph < 0.75 ? 440 : 320}" width="40" height="80" rx="8" fill="${INK}"/>` + small(460, 420, 'timer', 28, INK) + small(1380, 420, ph < 0.75 ? 'magnet holds' : 'spring pops', 26, INK); for (let i = 0; i < 6; i++) { const q = (t * 0.7 + i / 6) % 1; s += `<path d="M${700 + i * 70 + 18 * Math.sin(t * 2 + i)},${250 - q * 200} q12,-15 24,0 t24,0" fill="none" stroke="#FF8A50" stroke-width="6" stroke-linecap="round" opacity="${(ph < 0.75 ? 0.9 : 0.3) * (1 - q)}"/>`; }
      }
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_air
  T.ka_air = {
    custom: true,
    desc: 'Kitchen list, air fryer (mode loop: fan above food blows hot air down past the heater, around the basket and back; compare: heat dots crawl to food in still air and rush to it in moving air; bars: three unlabeled bars oven < air fryer < hot oil, no numbers; cap: a thermometer tops out at a marked band).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', band: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'loop';
      let s = '';
      if (m === 'loop') {
        s += `<rect x="580" y="40" width="600" height="520" rx="120" fill="#2E343C" ${st()}/><g transform="translate(880 120) scale(1 0.25) rotate(${t * 600})">${[0, 1, 2, 3].map(i => `<path transform="rotate(${i * 90})" d="M0,0 C30,-30 120,-40 140,-10 C110,20 30,20 0,0 Z" fill="#AEB6BF"/>`).join('')}</g><path d="M680,180 ${[...Array(8)].map((_, i) => `l25,${i % 2 ? -20 : 20}`).join(' ')} l200,0" fill="none" stroke="rgb(255,${Math.round(110 + 40 * Math.sin(t * 5))},40)" stroke-width="10"/><rect x="700" y="330" width="360" height="160" rx="20" fill="none" stroke="#9AA3AE" stroke-width="8" stroke-dasharray="12 10"/>` + [0, 1, 2, 3, 4].map(i => `<rect x="${740 + i * 60}" y="420" width="40" height="60" rx="8" fill="#E8B04A"/>`).join('');
        for (let i = 0; i < 16; i++) { const q = (t * 0.6 + i / 16) % 1, a = q * Math.PI * 2, side = i % 2 ? 1 : -1; s += `<circle cx="${880 + side * (150 + 100 * Math.sin(a))}" cy="${310 - 170 * Math.cos(a)}" r="9" fill="${HOT}" opacity="0.9"/>`; }
      } else if (m === 'compare') {
        [[480, 0.15, 'still air'], [1280, 0.9, 'moving air']].forEach(([x, sp, lb], j) => { s += `<rect x="${x - 300}" y="60" width="600" height="440" rx="20" fill="#FFF8EC" ${st()}/><rect x="${x - 80}" y="380" width="160" height="80" rx="14" fill="${j ? `rgb(${210},${150},${70})` : '#F2D38A'}" ${st(INK, 4)}/>`; for (let i = 0; i < 12; i++) { const q = (t * sp + i / 12) % 1, sx = x - 260 + (i * 47) % 520, sy = 90 + (i * 31) % 120; s += heatDot(lerp(sx, x, q), lerp(sy, 380, q), 8, 1 - q * 0.6); } s += small(x, 560, lb, 30, INK); });
      } else if (m === 'bars') {
        const k = eo(seg(tl, 0.5, d * 0.8)); [['oven, still air', 0.05, '#F2D38A'], ['air fryer', 0.3, HOT], ['hot oil', 1, '#B45309']].forEach(([lb, f, c], i) => { const w = 1200 * f * clamp(k * 1.5 - i * 0.25); s += `<rect x="360" y="${120 + i * 140}" width="${Math.max(8, w)}" height="80" rx="12" fill="${c}" ${st(INK, 4)}/>` + small(220, 172 + i * 140, lb, 28, INK); if (w > 40) for (let j = 0; j < 4; j++) { const q = (t * (0.3 + f) + j / 4) % 1; s += `<circle cx="${360 + q * w}" cy="${160 + i * 140}" r="6" fill="#FFF" opacity="0.8"/>`; } });
      } else {
        const f = 0.85 + 0.02 * Math.sin(t * 4);
        s += thermoV(700, 500, 440, f) + `<rect x="680" y="${500 - 440 * 0.9}" width="40" height="${440 * 0.06}" fill="#FFC23D" opacity="0.7"/>` + small(950, 500 - 440 * 0.87, p.band || '450–500°F', 40, '#E8590C') + small(950, 500 - 440 * 0.87 + 50, 'safety cap', 28, INK);
        s += `<rect x="1200" y="140" width="300" height="360" rx="80" fill="#2E343C" ${st()}/>` + steamW(1350, 140, t, 4, 100, '#FFB38A');
      }
      s += lab(1500, 60, p.a || '', seg(tl, 0.8, 1.2), '#E8590C', 26);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_oven
  T.ka_oven = {
    custom: true,
    desc: 'Kitchen list, self-cleaning oven (mode glow: self-clean pressed, door locks, window glows; scale: a tall thermometer climbs past marks (items: label, frac) to the top; ash: baked-on blobs crumble to ash, a cloth wipes; empty: items slide out, window opens, hood fan turns; birds: a birdcage glides out of the room and the door shuts).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', items: 'items', a: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'glow';
      let s = '';
      const oven = (x, y, g) => `<g transform="translate(${x} ${y})"><rect x="-260" y="-230" width="520" height="460" rx="16" fill="${lg('#E8EEF3', '#AEB6BF')}" ${st()}/><rect x="-200" y="-140" width="400" height="260" rx="14" fill="rgb(${Math.round(40 + 215 * g)},${Math.round(40 + 90 * g)},${Math.round(50 + 10 * g)})" ${st()}/><rect x="-200" y="-210" width="400" height="40" rx="8" fill="${GR}"/></g>`;
      if (m === 'glow') { const g = seg(tl, 0.6, d * 0.8) * (0.85 + 0.15 * Math.sin(t * 4)); s += oven(700, 300, g) + `<g transform="translate(1200 200)">${MK.card(-140, -90, 280, 180)}<rect x="-40" y="-20" width="80" height="60" rx="10" fill="${INK}"/><path d="M-26,-20 L-26,-46 Q0,${tl > 1 ? -76 : -96} 26,-46 L26,-20" fill="none" ${st(INK, 10)}/></g>` + small(1200, 360, 'SELF CLEAN', 34, INK); }
      else if (m === 'scale') {
        const I = p.items || [], k = eo(seg(tl, 0.5, d * 0.85)), top = Math.max(...I.map(x => Number(x.frac)), 1) * k;
        s += thermoV(560, 520, 470, top + 0.01 * Math.sin(t * 4), I.filter(x => Number(x.frac) <= top + 0.02).map(x => [Number(x.frac), x.label, Number(x.dy || 0)]));
        s += oven(1350, 300, 0.4 + 0.5 * k);
      } else if (m === 'ash') {
        const k = seg(tl, 0.5, d * 0.7), w = seg(tl, d * 0.7, d * 0.95);
        s += oven(880, 300, 0.3);
        for (let i = 0; i < 6; i++) { const x = 720 + i * 60; if (x > 680 + 400 * w) s += `<ellipse cx="${x}" cy="${400 - 4 * Math.sin(t * 2 + i)}" rx="${26 * (1 - 0.6 * k)}" ry="${12 * (1 - 0.5 * k)}" fill="${k > 0.6 ? '#B5B5B5' : '#3E2A20'}"/>`; }
        s += `<rect x="${660 + 400 * w}" y="370" width="90" height="50" rx="10" fill="#7FC8F8" ${st(INK, 4)}/>`;
        for (let i = 0; i < 6; i++) { const q = (t * 0.5 + i / 6) % 1; s += `<circle cx="${740 + i * 50}" cy="${380 - q * 100}" r="4" fill="#9AA3AE" opacity="${(1 - q) * k}"/>`; }
      } else if (m === 'empty') {
        const k = seg(tl, 0.4, d * 0.7);
        s += oven(600, 300, 0);
        ['foil', 'mat', 'pan', 'rack'].forEach((n, i) => { const kk = clamp(k * 4 - i), x = lerp(600, 1000 + i * 40, eio(kk)), y = lerp(300, 520 - i * 36, eio(kk)); s += `<rect x="${x - 80}" y="${y - 14}" width="160" height="28" rx="6" fill="${['#DDE3E8', '#E0464E', '#5B6470', '#AEB6BF'][i]}" ${st(INK, 3)}/>`; });
        s += `<g transform="translate(1450 160)"><rect x="-110" y="-90" width="220" height="180" fill="#9CCBEA" ${st()}/><rect x="-110" y="-90" width="${110 * (1 - seg(tl, d * 0.5, d * 0.7))}" height="180" fill="#FFF" opacity="0.6" ${st(INK, 4)}/></g><g transform="translate(1450 400) scale(1 0.3) rotate(${t * 400})">${[0, 1, 2].map(i => `<path transform="rotate(${i * 120})" d="M0,0 C20,-20 80,-24 90,0 C70,12 20,12 0,0 Z" fill="${GR}"/>`).join('')}</g>`;
      } else {
        const k = seg(tl, d * 0.3, d * 0.75), door = seg(tl, d * 0.75, d * 0.95);
        s += `<rect x="1180" y="60" width="220" height="440" fill="#C9A27A" ${st()}/><rect x="1180" y="60" width="${220 * (1 - door)}" height="440" fill="#FFF8EC" ${st(INK, 4)}/>`;
        const cx = lerp(600, 1290, eio(k)); s += `<g transform="translate(${cx} ${300 + 6 * Math.sin(t * 3)})" opacity="${1 - door}"><path d="M-70,100 L-70,-40 Q0,-130 70,-40 L70,100 Z" fill="none" ${st(GR, 6)}/>${[-40, -10, 20, 50].map(x => `<line x1="${x}" y1="-60" x2="${x}" y2="100" ${st(GR, 3)}/>`).join('')}<ellipse cx="0" cy="40" rx="22" ry="16" fill="#7DCB6B" transform="rotate(${10 * Math.sin(t * 6)})"/></g>`;
      }
      s += lab(1450, 540, p.a || '', seg(tl, 0.8, 1.2), '#C62828', 26);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ ka_icons
  T.ka_icons = {
    custom: true,
    desc: 'Kitchen list recap: appliance icons pop in as rows with short captions (items: key + label; keys from the 13 appliance outlines).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items' },
    draw(p, tl, d, t, L) {
      const I = p.items || []; let s = '';
      I.forEach((it, i) => { const k = eb(seg(tl, 0.3 + i * 0.6, 0.8 + i * 0.6)), x = 300 + (i % 3) * 580, y = 170 + Math.floor(i / 3) * 260 + 6 * Math.sin(t * 2 + i); if (k > 0) s += `<g transform="translate(${x} ${y}) scale(${k})">${icon(it.key, 0, 0, 1.2, '#FFE3A3')}</g>` + small(x, y + 130, it.label, 30, INK); });
      return out(p, s, tl, L, 'kitchen');
    },
  };
})(MK);
