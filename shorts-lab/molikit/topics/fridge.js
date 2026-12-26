// Topic pack: refrigerator. Wide scenes (1760 x 600 "wide stage") for the long 16:9 video and,
// with a panning camera, for Shorts. Drawn like science illustrations: no faces, real parts,
// things that visibly change (heat leaves as little red flames, cold refrigerant is blue).
//   objects: fridge
//   templates: fr_door, fr_jiggle, fr_downhill, fr_iceship, fr_sweat, fr_altitude, fr_poll,
//              fr_loop, fr_thermal, fr_heatpump, fr_history, fr_gwp, fr_thermo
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
  const heatCol = h => {
    const st = [[0, [70, 150, 255]], [0.35, [190, 220, 255]], [0.55, [255, 214, 120]], [0.8, [255, 120, 40]], [1, [215, 30, 30]]];
    h = clamp(h);
    for (let i = 1; i < st.length; i++) if (h <= st[i][0]) {
      const k = (h - st[i - 1][0]) / (st[i][0] - st[i - 1][0]), a = st[i - 1][1], b = st[i][1];
      return `rgb(${a.map((v, j) => Math.round(lerp(v, b[j], k))).join(',')})`;
    }
    return 'rgb(215,30,30)';
  };
  // a little heat "flame" token: the unit of heat that travels in every scene
  const flame = (x, y, s = 1, op = 1, t = 0) => op <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${s * (1 + 0.06 * Math.sin(t * 9 + x))})" opacity="${clamp(op)}"><path d="M0,-30 C14,-14 22,-2 18,12 C14,26 -14,26 -18,12 C-22,-2 -10,-10 -4,-22 C-2,-12 4,-10 0,-30 Z" fill="${rg('#FFE27A', '#FF8A1F', '#D7301E', 0.5, 0.7)}" stroke="#8C2A10" stroke-width="3"/></g>`;
  const snow = (x, y, s = 1, op = 1, r = 0) => op <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${clamp(op)}" stroke="#2F6FD9" stroke-width="5" stroke-linecap="round">${[0, 60, 120].map(a => `<line x1="0" y1="-18" x2="0" y2="18" transform="rotate(${a})"/>`).join('')}</g>`;
  const drop = (x, y, s = 1, op = 1, col = '#8FD3FF') => op <= 0 ? '' : `<path transform="translate(${x} ${y}) scale(${s})" opacity="${clamp(op)}" d="M0,-20 C8,-8 14,0 14,8 A14,14 0 0 1 -14,8 C-14,0 -8,-8 0,-20 Z" fill="${col}" stroke="#2F6FD9" stroke-width="3"/>`;
  const wisp = (x, y, t, i, k = 1, col = '#FFF') => {
    const q = (t * 0.5 + i * 0.37) % 1;
    return k <= 0 ? '' : `<path d="M${x},${y - q * 90} q-16,-24 0,-48 q16,-24 0,-48" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" opacity="${k * 0.8 * (1 - q)}"/>`;
  };
  // thermometer: k = fill 0..1, label under it
  function thermo(x, y, h, k, col = '#E0464E', label = '') {
    const fill = h * clamp(k);
    return `<g filter="url(#soft)"><rect x="${x - 18}" y="${y - h}" width="36" height="${h + 10}" rx="18" fill="#FFF" stroke="${INK}" stroke-width="6"/><circle cx="${x}" cy="${y + 22}" r="30" fill="${col}" stroke="${INK}" stroke-width="6"/>
      <rect x="${x - 8}" y="${y - fill}" width="16" height="${fill + 14}" rx="8" fill="${col}"/></g>` + (label ? small(x, y + 92, label, 30, INK) : '');
  }
  // power meter dial
  function meter(x, y, r, k, label) {
    const a = lerp(-110, 110, clamp(k)) * Math.PI / 180;
    let g = MK.card(x - r - 26, y - r - 26, 2 * r + 52, 2 * r + 80) + `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF" stroke="${INK}" stroke-width="6"/>`;
    for (let i = 0; i <= 6; i++) { const b = lerp(-110, 110, i / 6) * Math.PI / 180; g += `<line x1="${x + Math.sin(b) * r * 0.8}" y1="${y - Math.cos(b) * r * 0.8}" x2="${x + Math.sin(b) * r * 0.96}" y2="${y - Math.cos(b) * r * 0.96}" stroke="${i > 4 ? '#E0464E' : INK}" stroke-width="5"/>`; }
    g += `<line x1="${x}" y1="${y}" x2="${x + Math.sin(a) * r * 0.78}" y2="${y - Math.cos(a) * r * 0.78}" stroke="#E0464E" stroke-width="8" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="10" fill="${INK}"/>`;
    return g + small(x, y + r + 40, label, 26, INK);
  }

  // front view of a two-door fridge (local box 300 x 560, centred). open = 0..1 door swing
  function fridgeFront(t, o = {}) {
    const open = clamp(o.open || 0), inside = open > 0.02;
    let s = `<g transform="translate(-150 -280)"><rect x="0" y="0" width="300" height="560" rx="30" fill="${lg('#F7F9FB', '#CCD3DA')}" stroke="#3E4650" stroke-width="9"/>`;
    if (inside) {
      s += `<rect x="16" y="196" width="268" height="344" rx="14" fill="${lg('#FFFDF2', '#E9F4FF')}" stroke="#7A828C" stroke-width="5"/>`;
      s += [290, 390].map(y => `<rect x="24" y="${y}" width="252" height="8" rx="4" fill="#B8D7F0"/>`).join('');
      s += `<rect x="40" y="226" width="56" height="64" rx="8" fill="#FFF" stroke="#7A828C" stroke-width="4"/><circle cx="170" cy="270" r="20" fill="#E5484D" stroke="#8C1F22" stroke-width="4"/><rect x="210" y="320" width="50" height="70" rx="8" fill="#FFD36B" stroke="#B4501F" stroke-width="4"/><ellipse cx="90" cy="372" rx="48" ry="18" fill="#7DCB6B" stroke="#3E7A2F" stroke-width="4"/>`;
      s += `<rect x="16" y="196" width="268" height="344" rx="14" fill="#FFF8C8" opacity="${0.35 + 0.1 * Math.sin(t * 2)}"/>`;
      // the door swings toward the camera: drawn as a narrowing panel on the left
      const w = 284 * (1 - open);
      s += `<g transform="translate(8 186)"><path d="M0,0 L${-120 * open},${-16 * open} L${-120 * open},${370 + 16 * open} L0,362 Z" fill="${lg('#E6EBF0', '#B8C0C9')}" stroke="#3E4650" stroke-width="7"/>${w > 4 ? `<rect x="0" y="0" width="${w}" height="362" rx="12" fill="${lg('#F7F9FB', '#CCD3DA')}" stroke="#3E4650" stroke-width="7"/>` : ''}</g>`;
    } else s += `<line x1="10" y1="186" x2="290" y2="186" stroke="#3E4650" stroke-width="7"/><rect x="250" y="80" width="14" height="80" rx="7" fill="#9AA3AE"/><rect x="250" y="220" width="14" height="120" rx="7" fill="#9AA3AE"/>`;
    return s + '</g>';
  }
  MK.NATIVE.fridge = { h: 560, w: 300, face: null, desc: 'refrigerator, front view (freezer on top)', draw: t => fridgeFront(t) };

  const T = MK.TEMPLATES;
  const titleOver = (p, tl, L) => MK.title(L, p.title, seg(tl, 0.1, 0.45));
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) });

  // ---------------------------------------------------------------- fr_door
  // The fridge door swings open in a dark kitchen; light floods out and cold air spills to the floor.
  T.fr_door = {
    custom: true,
    desc: 'Fridge: door opens at night, light floods out, cold air spills to the floor, then a label.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', label: 'text' },
    draw(p, tl, d, t, L) {
      const op = eio(seg(tl, 0.3, 1.4)), cx = 880;
      let s = `<rect x="0" y="0" width="1760" height="600" rx="30" fill="#1B2140" opacity="0.88"/>`;
      if (op > 0) s += `<path d="M${cx - 130},90 L${cx - 520},600 L${cx + 520},600 L${cx + 130},90 Z" fill="#FFF3B0" opacity="${0.22 * op}"/>`;
      s += `<g transform="translate(${cx} 310) scale(0.95)">${fridgeFront(t, { open: op })}</g>`;
      // cold air: curls that pour over the shelf edge and slide along the floor
      const ak = seg(tl, 0.9, 2.2), freeze = tl > d * 0.62 ? (tl - d * 0.62) * 0.15 : 0;
      for (let i = 0; i < 9; i++) {
        const q = ((t - freeze * 6) * 0.22 + i / 9) % 1, side = i % 2 ? 1 : -1;
        const x0 = cx + side * (20 + 30 * rnd(i)), y0 = 330 + 30 * rnd(i + 3);
        const x1 = x0 + side * (160 + 360 * q), y1 = Math.min(560, y0 + 260 * Math.sqrt(q));
        s += `<path d="M${x0},${y0} Q${lerp(x0, x1, 0.4)},${y1 + 30} ${x1},${y1} q${side * 40},-24 ${side * 70},4" fill="none" stroke="#BFE3FF" stroke-width="${16 - 8 * q}" stroke-linecap="round" opacity="${ak * 0.6 * (1 - q)}"/>`;
      }
      const lk = seg(tl, d * 0.62, d * 0.62 + 0.5);
      s += lead(1280, 170, cx + 230, 520, lk) + lab(1360, 130, p.label || 'NOT COLD. JUST LESS HOT.', lk, '#2F6FD9', 36);
      return out(p, s, tl, L);
    },
  };

  // ---------------------------------------------------------------- fr_jiggle
  // A lattice of molecules whose jiggle is the temperature.
  //   mode slider: a temperature slider drags the jiggle down and up
  //   mode canister: a "COLD" can tips over the lattice and nothing comes out
  //   mode drain: the jiggle is carried away as little flames, and the molecules calm down
  T.fr_jiggle = {
    custom: true,
    desc: 'Fridge: molecules jiggle; temperature = jiggle (slider, empty COLD can, or heat carried away).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const mode = p.mode || 'slider';
      let temp = 0.55;
      if (mode === 'slider') temp = tl < d * 0.45 ? lerp(0.55, 0.08, eio(seg(tl, 0.6, d * 0.42))) : lerp(0.08, 1, eio(seg(tl, d * 0.5, d * 0.85)));
      if (mode === 'drain') temp = lerp(0.8, 0.15, eio(seg(tl, 0.8, d * 0.85)));
      const X0 = mode === 'slider' ? 420 : 240, Y0 = 110, cols = 8, rows = 5, gap = 82;
      let s = MK.card(X0 - 70, 40, cols * gap + 60, rows * gap + 120, '', '#FFF6E8');
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c, a = 4 + 30 * temp;
        const x = X0 + c * gap + a * Math.sin(t * (6 + 14 * temp) + i * 1.7), y = Y0 + 40 + r * gap + a * Math.cos(t * (5 + 13 * temp) + i * 2.3);
        s += `<circle cx="${x}" cy="${y}" r="28" fill="${heatCol(0.15 + 0.8 * temp)}" stroke="${INK}" stroke-width="5"/><ellipse cx="${x - 9}" cy="${y - 10}" rx="9" ry="5" fill="#FFF" opacity="0.7"/>`;
      }
      if (mode === 'slider') {
        const sx = 1330, top = 90, bot = 520, ky = lerp(bot, top, temp);
        s += `<rect x="${sx - 16}" y="${top}" width="32" height="${bot - top}" rx="16" fill="${lg('#E0464E', '#4C9BFF')}" stroke="${INK}" stroke-width="5"/>`;
        s += `<rect x="${sx - 50}" y="${ky - 22}" width="100" height="44" rx="14" fill="#FFF" stroke="${INK}" stroke-width="6" filter="url(#soft)"/>`;
        s += small(sx + 150, top + 16, 'HOT', 34, '#D7301E') + small(sx + 150, bot + 6, 'COLD', 34, '#2F6FD9');
        s += lab(1560, 300, temp < 0.3 ? (p.b || 'slow = cold') : temp > 0.6 ? (p.a || 'fast = hot') : '', 1, temp < 0.3 ? '#2F6FD9' : '#D7301E', 32);
      }
      if (mode === 'canister') {
        const k = eio(seg(tl, 0.8, 2.0)), ang = lerp(0, 115, k), cx = 1330, cy = 200 + 60 * k;
        s += `<g transform="translate(${cx} ${cy}) rotate(${-ang})" filter="url(#shadow)"><rect x="-80" y="-120" width="160" height="240" rx="24" fill="${lg('#DDEFFF', '#8FC4F5')}" stroke="${INK}" stroke-width="7"/><rect x="-62" y="-150" width="124" height="40" rx="12" fill="#9AA3AE" stroke="${INK}" stroke-width="6"/><text y="18" text-anchor="middle" font-weight="900" font-size="44" fill="#2F6FD9" data-k="label">${esc(p.a || 'COLD')}</text></g>`;
        const shake = seg(tl, 2.0, d * 0.7);
        if (shake > 0) for (let i = 0; i < 5; i++) s += `<circle cx="${cx - 150 - i * 18 + 6 * Math.sin(t * 20 + i)}" cy="${cy + 30 + i * 22}" r="${6 - i}" fill="none" stroke="#9AA3AE" stroke-width="3" stroke-dasharray="3 4" opacity="${0.8 * shake}"/>`;
        s += lab(1330, 520, p.b || 'nothing comes out', seg(tl, d * 0.55, d * 0.55 + 0.5), '#5B4A40', 32);
      }
      if (mode === 'drain') {
        const box = 1400;
        s += `<rect x="${box - 150}" y="160" width="300" height="300" rx="30" fill="#FFF1E0" stroke="${INK}" stroke-width="6" stroke-dasharray="18 12"/>`;
        s += small(box, 500, p.b || 'somewhere else', 32, INK);
        const fk = seg(tl, 0.8, d * 0.9);
        for (let i = 0; i < 10; i++) {
          const q = ((t * 0.35 + i / 10) % 1), x = lerp(X0 + 300 + 40 * Math.sin(i), box - 40 + 80 * rnd(i), eio(q)), y = lerp(150 + 40 * (i % 5) * 1.2, 220 + 200 * rnd(i + 9), q) - 60 * Math.sin(q * Math.PI);
          s += flame(x, y, 0.9, fk * (q < 0.9 ? 1 : (1 - q) * 10), t);
        }
        s += lab(X0 + 270, 560, p.a || 'calmer = colder', seg(tl, d * 0.6, d * 0.6 + 0.5), '#2F6FD9', 30);
      }
      return out(p, s, tl, L, 'micro');
    },
  };

  // ---------------------------------------------------------------- fr_downhill
  //   mode everyday: coffee cools and an ice cube melts (heat flows hot -> cold)
  //   mode hill: a red heat ball rolls from a hot peak down into a cold valley, again and again
  //   mode pump: a push fails, then a motor drags the ball uphill
  T.fr_downhill = {
    custom: true,
    desc: 'Fridge: heat flows hot to cold (cooling coffee, melting ice, ball rolling downhill, pump pulls it up).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const mode = p.mode || 'hill';
      let s = '';
      if (mode === 'everyday') {
        const k = eio(seg(tl, 0.5, d * 0.9));
        // coffee mug (left)
        s += `<g transform="translate(420 360)" filter="url(#shadow)"><path d="M-130,-110 L130,-110 L110,130 Q0,160 -110,130 Z" fill="${lg('#FFFFFF', '#D9DEE4')}" stroke="${INK}" stroke-width="8"/><path d="M130,-60 q90,0 70,80 q-14,50 -80,50" fill="none" stroke="${INK}" stroke-width="14"/><ellipse cx="0" cy="-104" rx="124" ry="22" fill="${heatCol(lerp(0.85, 0.5, k))}" stroke="#5A2E14" stroke-width="5"/></g>`;
        for (let i = 0; i < 4; i++) s += wisp(360 + i * 40, 230, t, i, 1 - k * 0.85, '#C9CFD8');
        for (let i = 0; i < 5; i++) { const q = (t * 0.4 + i / 5) % 1; s += flame(420 + (i - 2) * 50, 230 - q * 160, 0.7, (1 - k * 0.7) * (1 - q), t); }
        s += thermo(170, 420, 300, lerp(0.85, 0.45, k), '#E0464E') + lab(420, 560, p.a || 'coffee cools', seg(tl, 0.8, 1.3), '#B4501F', 32);
        // ice cube melting on a plate (right)
        const m = k, sz = lerp(220, 90, m);
        s += `<ellipse cx="1300" cy="${470}" rx="${260}" ry="40" fill="#FFF" stroke="#9AA3AE" stroke-width="6"/><ellipse cx="1300" cy="470" rx="${lerp(60, 230, m)}" ry="${lerp(10, 30, m)}" fill="#BFE3FF" opacity="0.9"/>`;
        s += `<g transform="translate(1300 ${460 - sz / 2})"><rect x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}" rx="${20 + 20 * m}" fill="${lg('#F2FAFF', '#9BD0F5')}" stroke="#2F6FD9" stroke-width="6" opacity="0.95"/><path d="M${-sz * 0.3},${-sz * 0.3} l${sz * 0.25},0" stroke="#FFF" stroke-width="8" stroke-linecap="round"/></g>`;
        for (let i = 0; i < 6; i++) { const q = (t * 0.45 + i / 6) % 1, a = i / 6 * Math.PI * 2; s += flame(1300 + Math.cos(a) * lerp(320, 80, q), 360 + Math.sin(a) * lerp(200, 40, q), 0.6, seg(tl, 0.5, 1) * Math.sin(q * Math.PI)); }
        s += lab(1300, 560, p.b || 'ice melts', seg(tl, 1.2, 1.7), '#2F6FD9', 32);
        return out(p, s, tl, L);
      }
      // hill profile: hot peak on the left, cold valley on the right
      const hx = x => 120 + x * 1520, hy = x => 120 + 400 * (1 - Math.cos(Math.PI * clamp(x))) / 2;
      let path = `M${hx(0)},600 `;
      for (let i = 0; i <= 40; i++) path += `L${hx(i / 40).toFixed(1)},${hy(i / 40).toFixed(1)} `;
      s += `<path d="${path}L${hx(1)},600 Z" fill="${lg('#FFB27A', '#8FC4F5', 1, 0)}" stroke="${INK}" stroke-width="8"/>`;
      s += small(hx(0.05), 90, 'HOT', 40, '#D7301E') + small(hx(0.95), 470, 'COLD', 40, '#2F6FD9');
      let bx;
      if (mode === 'hill') bx = eio(((tl * 0.32) % 1.1) / 1.1 * 1.05 > 1 ? 1 : ((tl * 0.32) % 1.1));
      else {
        // pump: first a push that fails, then a motor drags the ball all the way up
        const push = seg(tl, 0.5, d * 0.35), drag = eio(seg(tl, d * 0.42, d * 0.9));
        bx = drag > 0 ? lerp(1, 0.08, drag) : 1 - 0.25 * Math.sin(Math.PI * push);
        if (drag <= 0 && push > 0 && push < 1) s += `<g transform="translate(${hx(bx) + 70} ${hy(bx) - 50})"><path d="M0,0 l60,-10 l10,30 l-60,10 z" fill="#F2C9A0" stroke="${INK}" stroke-width="5"/></g>`;
        const mx = hx(0.02), my = hy(0.02) - 120;
        if (drag > 0 || tl > d * 0.38) {
          s += `<g transform="translate(${mx} ${my})" filter="url(#shadow)"><rect x="-70" y="-50" width="140" height="100" rx="18" fill="${lg('#9AA3AE', '#5B6470')}" stroke="${INK}" stroke-width="6"/><circle r="30" fill="#FFF" stroke="${INK}" stroke-width="5"/><line x1="0" y1="0" x2="${24 * Math.cos(t * 12)}" y2="${24 * Math.sin(t * 12)}" stroke="${INK}" stroke-width="6"/></g>`;
          s += `<path d="M${mx},${my + 30} L${hx(bx)},${hy(bx) - 40}" stroke="${INK}" stroke-width="5" stroke-dasharray="14 8" stroke-dashoffset="${t * 40}"/>`;
          s += `<path d="M${mx + 50},${my - 70} l20,-30 l-6,22 l18,0 l-24,34 l6,-22 z" fill="#FFD23F" stroke="${INK}" stroke-width="3"/>`;
          s += lab(mx + 330, my - 10, p.a || 'needs energy', seg(tl, d * 0.45, d * 0.45 + 0.5), '#B45309', 32);
        }
      }
      const X = hx(bx), Y = hy(bx) - 42;
      s += `<circle cx="${X}" cy="${Y}" r="42" fill="${rg('#FF9C7A', '#E5484D', '#A8262B')}" stroke="${INK}" stroke-width="6"/>` + flame(X, Y + 4, 0.8, 1, t);
      if (mode === 'hill') s += lab(1120, 130, p.a || 'heat rolls downhill', seg(tl, 0.8, 1.3), '#D7301E', 32);
      return out(p, s, tl, L, 'sky');
    },
  };

  // ---------------------------------------------------------------- fr_iceship
  //   mode harvest: saws cut blocks out of a frozen lake and the blocks slide away; optional counter
  //   mode ship: a ship carries stacked ice from Boston to Martinique on a map; the stack melts
  T.fr_iceship = {
    custom: true,
    desc: 'Fridge: the ice trade (cutting lake ice into blocks; a ship carrying melting ice on a map).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', count: 'num', count_label: 'text', from: 'text', to: 'text', distance: 'text', trip: 'text' },
    draw(p, tl, d, t, L) {
      const mode = p.mode || 'harvest';
      let s = '';
      if (mode === 'harvest') {
        s += `<path d="M60,180 Q300,120 700,150 Q1100,170 1180,260 L1180,600 L60,600 Z" fill="${lg('#EAF7FF', '#A9D8F5')}" stroke="#5A8FB8" stroke-width="7"/>`;
        // grid of blocks; cut lines appear, then blocks slide down a channel to the right
        const cut = seg(tl, 0.4, d * 0.45);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
          const i = r * 6 + c, x = 170 + c * 150, y = 260 + r * 105;
          const go = seg(tl, d * 0.4 + i * 0.12, d * 0.4 + i * 0.12 + 1.2), slide = (t * 0.25 + i / 18) % 1;
          const bx = go > 0 ? lerp(x, 1260 + slide * 420, go) : x, by = go > 0 ? lerp(y, 360 + slide * 80, go) : y;
          s += `<rect x="${bx}" y="${by}" width="130" height="90" rx="10" fill="${lg('#F7FCFF', '#B9E0F7')}" stroke="${cut > (i / 18) ? '#2F6FD9' : '#CFE8F7'}" stroke-width="${cut > (i / 18) ? 5 : 2}"/>`;
        }
        s += `<path d="M1180,400 L1720,470" stroke="#8C6A4A" stroke-width="18" stroke-linecap="round"/><path d="M1180,470 L1720,540" stroke="#8C6A4A" stroke-width="18" stroke-linecap="round"/>`;
        for (let j = 0; j < 3; j++) {
          const x = 260 + j * 300 + 40 * Math.sin(t * 5 + j), y = 210;
          s += `<g transform="translate(${x} ${y}) rotate(${10 * Math.sin(t * 5 + j)})"><rect x="-80" y="-12" width="160" height="24" rx="6" fill="#C9CFD8" stroke="${INK}" stroke-width="4"/><path d="M-80,12 ${Array.from({ length: 10 }, (_, k) => `l8,10 l8,-10`).join(' ')}" fill="none" stroke="${INK}" stroke-width="3"/><rect x="70" y="-22" width="30" height="44" rx="8" fill="#8C5A2E" stroke="${INK}" stroke-width="4"/></g>`;
        }
        if (p.count) {
          const k = seg(tl, 0.8, d * 0.75);
          s += MK.card(1250, 30, 460, 230) + big(1480, 150, commas(lerp(0, p.count, eo(k))), 96) + small(1480, 215, p.count_label || 'workers', 32);
        }
        return out(p, s, tl, L, 'outdoors');
      }
      // map
      s += MK.card(40, 20, 1680, 570, '', '#BFE6FF');
      s += `<path d="M40,20 L520,20 Q480,120 560,200 Q520,300 420,360 Q380,470 300,590 L40,590 Z" fill="#CDE8B5" stroke="#5E8C3A" stroke-width="5"/>`;
      s += `<path d="M1400,430 q30,-20 50,10 q10,30 -30,40 q-40,0 -20,-50 z" fill="#CDE8B5" stroke="#5E8C3A" stroke-width="5"/><path d="M1320,380 q16,-10 26,6 q-6,16 -26,-6 z M1490,500 q16,-8 22,8 q-10,12 -22,-8 z" fill="#CDE8B5" stroke="#5E8C3A" stroke-width="4"/>`;
      const A = [500, 130], B = [1425, 450];
      const route = `M${A[0]},${A[1]} C800,120 1150,250 ${B[0]},${B[1]}`;
      s += `<path d="${route}" fill="none" stroke="${INK}" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round"/>`;
      s += `<circle cx="${A[0]}" cy="${A[1]}" r="14" fill="${INK}"/><circle cx="${B[0]}" cy="${B[1]}" r="14" fill="#E0464E" stroke="${INK}" stroke-width="4"/>`;
      s += small(A[0] - 10, A[1] - 30, p.from || 'Boston', 34, INK) + small(B[0], B[1] + 70, p.to || 'Martinique', 34, INK);
      const k = eio(seg(tl, 0.6, d * 0.85));
      // bezier point
      const bz = (u, a, b, c, e) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * e;
      const sx = bz(k, A[0], 800, 1150, B[0]), sy = bz(k, A[1], 120, 250, B[1]) + bob(t, 5, 3);
      const melt = k;
      s += `<g transform="translate(${sx} ${sy})" filter="url(#shadow)"><path d="M-110,0 L110,0 L80,50 L-80,50 Z" fill="#8C5A2E" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="0" y2="-170" stroke="${INK}" stroke-width="7"/><path d="M6,-160 L90,-40 L6,-40 Z" fill="#FFF" stroke="${INK}" stroke-width="5"/>`;
      const blocks = Math.max(1, Math.round(lerp(6, 2, melt)));
      for (let i = 0; i < blocks; i++) s += `<rect x="${-96 + (i % 3) * 34}" y="${-30 - Math.floor(i / 3) * 28}" width="32" height="28" rx="5" fill="#E8F6FF" stroke="#2F6FD9" stroke-width="3"/>`;
      s += '</g>';
      for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1; s += drop(sx - 70 + i * 30, sy + 50 + q * 40, 0.6, melt * (1 - q)); }
      s += lab(900, 520, p.distance || '', seg(tl, 1.0, 1.5), INK, 32) + lab(1440, 110, p.trip || '', seg(tl, d * 0.6, d * 0.6 + 0.5), '#B45309', 32);
      return out(p, s, tl, L, 'outdoors');
    },
  };

  // ---------------------------------------------------------------- fr_sweat
  // A forearm beaded with sweat; drops lift off as vapour and each carries a flame away.
  // Optional: cal counter for one gram of water.
  T.fr_sweat = {
    custom: true,
    desc: 'Fridge: evaporating sweat carries heat away from the skin (optional calorie counter).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', value: 'num', unit: 'text', label: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<path d="M60,470 C300,380 700,360 1050,400 C1120,408 1160,450 1150,500 C1140,560 1060,580 980,570 C700,540 300,560 60,600 Z" fill="${lg('#F6C9A3', '#D99A6C')}" stroke="${INK}" stroke-width="8"/>`;
      const ek = seg(tl, 0.5, d);
      for (let i = 0; i < 12; i++) {
        const x = 140 + i * 78, y = 430 - 26 * Math.sin(i / 11 * Math.PI) + 10 * rnd(i);
        const q = ((t * 0.3 + rnd(i + 4)) % 1);
        s += drop(x, y + 6, 0.8, 1 - 0.7 * q);
        if (ek > 0) {
          s += `<circle cx="${x + 20 * Math.sin(q * 6 + i)}" cy="${y - 20 - q * 300}" r="${8 + 10 * q}" fill="#FFF" opacity="${0.6 * (1 - q) * ek}"/>`;
          s += flame(x + 20 * Math.sin(q * 6 + i) + 18, y - 40 - q * 300, 0.55, ek * (1 - q), t);
        }
      }
      // breeze lines
      for (let j = 0; j < 4; j++) { const q = (t * 0.5 + j / 4) % 1; s += `<path d="M${-100 + q * 1300},${150 + j * 50} q60,-20 120,0 t120,0" fill="none" stroke="#FFF" stroke-width="7" stroke-linecap="round" opacity="${0.7 * Math.sin(q * Math.PI)}"/>`; }
      s += lab(640, 70, p.a || 'evaporation takes heat', seg(tl, 0.8, 1.3), '#D7301E', 32);
      if (p.value) {
        const k = seg(tl, 0.8, d * 0.7);
        s += MK.card(1230, 60, 480, 330) + `<path d="M1330,140 L1330,300 Q1330,330 1360,330 L1440,330 Q1470,330 1470,300 L1470,140" fill="#E8F6FF" stroke="${INK}" stroke-width="6"/>` + drop(1400, 270, 1.4);
        s += big(1600, 230, commas(lerp(0, p.value, eo(k))), 84) + small(1600, 290, p.unit || 'calories', 30, INK) + small(1470, 370, p.label || 'to evaporate 1 gram', 28);
      }
      return out(p, s, tl, L, 'body');
    },
  };

  // ---------------------------------------------------------------- fr_altitude
  // A pot boiling beside a mountain; a marker climbs and the boiling thermometer reads lower.
  T.fr_altitude = {
    custom: true,
    desc: 'Fridge: boiling point falls with altitude (pot + mountain, stops like sea level / Denver / Everest).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', stops: 'items', start: 'num', unit: 'text', note: 'text' },
    draw(p, tl, d, t, L) {
      const S = p.stops || [{ label: 'sea level', value: 212 }, { label: 'Denver', value: 202 }, { label: 'Everest', value: 162 }];
      const first = p.start || 0, n = S.length - first, st = (d - 1.2) / Math.max(1, n);
      let idx = first;
      for (let i = first; i < S.length; i++) if (tl > 0.5 + (i - first) * st) idx = i;
      const k = eio(seg(tl, 0.5 + (idx - first) * st, 1.4 + (idx - first) * st));
      const prevI = Math.max(first, idx - 1), from = idx > first ? prevI : idx;
      const alt = i => [0, 0.32, 1][Math.min(2, i)] ?? i / (S.length - 1);
      const a = lerp(alt(from), alt(idx), idx > first ? k : 1);
      const temp = lerp(Number(S[from].value), Number(S[idx].value), idx > first ? k : 1);
      let s = `<path d="M820,600 L1240,${560 - 0} L1460,90 L1560,140 L1720,600 Z" fill="${lg('#B8C0C9', '#7A828C')}" stroke="${INK}" stroke-width="7"/><path d="M1400,170 L1460,90 L1530,128 L1490,170 L1450,150 Z" fill="#FFF" stroke="${INK}" stroke-width="4"/>`;
      // marker on the slope
      const mx = lerp(900, 1460, a), my = lerp(590, 90, a);
      s += `<g transform="translate(${mx} ${my})"><line x1="0" y1="0" x2="0" y2="-70" stroke="${INK}" stroke-width="6"/><path d="M0,-70 L50,-56 L0,-40 Z" fill="#E0464E" stroke="${INK}" stroke-width="4"/></g>`;
      S.forEach((st2, i) => { const ax = lerp(900, 1460, alt(i)), ay = lerp(590, 90, alt(i)); if (i <= idx && i >= first - 1) s += small(ax - 150 + (i === 2 ? -40 : 0), Math.min(ay + 10, 520), st2.label, 30, INK); });
      // pot with bubbles
      s += `<g transform="translate(360 380)"><rect x="-200" y="-80" width="400" height="200" rx="26" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="8"/><rect x="-240" y="-90" width="480" height="26" rx="12" fill="#9AA3AE" stroke="${INK}" stroke-width="6"/><ellipse cx="0" cy="-76" rx="190" ry="20" fill="#8FD3FF"/></g>`;
      for (let i = 0; i < 10; i++) { const q = (t * 0.9 + rnd(i)) % 1; s += `<circle cx="${200 + 32 * i}" cy="${300 - q * 40}" r="${6 + 8 * q}" fill="#FFF" stroke="#5A8FB8" stroke-width="3" opacity="${1 - q}"/>`; }
      for (let i = 0; i < 4; i++) s += wisp(260 + i * 70, 260, t, i, 1, '#E3E7EB');
      s += `<path d="M190,520 q20,-40 0,-60 q30,20 30,60 M300,520 q20,-40 0,-60 q30,20 30,60 M410,520 q20,-40 0,-60 q30,20 30,60" fill="#FF8A1F" stroke="#B4501F" stroke-width="4"/>`;
      s += thermo(700, 470, 330, lerp(0.35, 0.95, (temp - 150) / 70), '#E0464E');
      s += big(700, 115, Math.round(temp) + '°' + (p.unit || 'F'), 70);
      if (p.note) s += lab(1110, 520, p.note, seg(tl, d * 0.65, d * 0.65 + 0.5), '#2F6FD9', 30);
      return out(p, s, tl, L, 'outdoors');
    },
  };

  // ---------------------------------------------------------------- fr_poll
  // 100 dots; the share who answered correctly lights up.
  T.fr_poll = {
    custom: true,
    desc: 'Fridge: a 100-dot poll where the share who answered right lights up.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', value: 'num', label: 'text', note: 'text' },
    draw(p, tl, d, t, L) {
      const k = eo(seg(tl, 0.8, d * 0.6)), pct = lerp(0, Number(p.value || 34), k);
      let s = MK.card(80, 0, 820, 590);
      for (let i = 0; i < 100; i++) {
        const c = i % 10, r = Math.floor(i / 10), x = 160 + c * 74, y = 60 + r * 54, on = i < Math.round(pct);
        s += `<g transform="translate(${x} ${y + (on ? bob(t, 2, 3, i) : 0)})"><circle cy="-8" r="11" fill="${on ? '#FF8A1F' : '#E3E7EB'}" stroke="${on ? '#B45309' : '#B8C0C9'}" stroke-width="3"/><path d="M-16,20 Q0,-6 16,20 Z" fill="${on ? '#FF8A1F' : '#E3E7EB'}" stroke="${on ? '#B45309' : '#B8C0C9'}" stroke-width="3"/></g>`;
      }
      s += big(1300, 240, Math.round(pct) + '%', 130) + small(1300, 340, p.label || 'got it right', 34);
      if (p.note) s += lab(1300, 440, p.note, seg(tl, d * 0.6, d * 0.6 + 0.5), '#2F6FD9', 30);
      return out(p, s, tl, L, 'sky');
    },
  };

  // ================================================================ fr_loop: the refrigeration cycle
  // Side cutaway of a fridge (back on the right). A sealed loop: valve -> evaporator coils in the
  // freezer -> down the back wall -> compressor -> condenser coils outside the back -> valve.
  const LOOP = (() => {
    const P = [[1105, 70]];
    // evaporator: zigzag in the freezer, going left
    for (let i = 0; i < 6; i++) P.push([i % 2 ? 1060 : 700, 86 + i * 24]);
    P.push([1080, 214], [1120, 214], [1120, 520], [1150, 540]);                   // down the inside back wall to the compressor
    P.push([1200, 540]);
    for (let i = 0; i < 9; i++) P.push([i % 2 ? 1250 : 1205, 520 - i * 52]);    // condenser zigzag up the outside back
    P.push([1230, 46], [1150, 46], [1105, 70]);                                   // across the top to the valve
    const len = [0];
    for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const at = u => {
      const L2 = ((u % 1) + 1) % 1 * len[len.length - 1];
      let i = 1; while (i < len.length - 1 && len[i] < L2) i++;
      const k = (L2 - len[i - 1]) / (len[i] - len[i - 1] || 1);
      return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k), i];
    };
    // section boundaries along the loop (fractions of length) by point index
    const frac = i => len[i] / len[len.length - 1];
    return { P, at, total: len[len.length - 1], evapEnd: frac(7), compIn: frac(10), compOut: frac(11), condEnd: frac(20) };
  })();
  // refrigerant state colour along the loop: cold after the valve, red-hot after the compressor
  const stateCol = u => {
    u = ((u % 1) + 1) % 1;
    if (u < LOOP.compIn) return heatCol(lerp(0.0, 0.25, u / LOOP.compIn));
    if (u < LOOP.compOut) return heatCol(lerp(0.25, 1, (u - LOOP.compIn) / (LOOP.compOut - LOOP.compIn)));
    if (u < LOOP.condEnd) return heatCol(lerp(1, 0.55, (u - LOOP.compOut) / (LOOP.condEnd - LOOP.compOut)));
    return heatCol(lerp(0.55, 0.05, (u - LOOP.condEnd) / (1 - LOOP.condEnd)));
  };
  T.fr_loop = {
    custom: true,
    desc: 'Fridge: cutaway of the refrigeration loop (intro, valve, evaporator, compressor, condenser, full).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', label: 'text', note: 'text' },
    draw(p, tl, d, t, L) {
      const mode = p.mode || 'full';
      const focus = { valve: [0.93, 1.0], evaporator: [0, LOOP.evapEnd], compressor: [LOOP.compIn - 0.05, LOOP.compOut + 0.02], condenser: [LOOP.compOut, LOOP.condEnd] }[mode];
      let s = '';
      // cabinet
      s += `<g filter="url(#shadow)"><rect x="640" y="20" width="520" height="560" rx="30" fill="${lg('#F7F9FB', '#D5DCE3')}" stroke="#3E4650" stroke-width="9"/></g>`;
      s += `<rect x="664" y="40" width="440" height="190" rx="14" fill="${lg('#EAF6FF', '#CFE8FB')}" stroke="#7A828C" stroke-width="5"/><rect x="664" y="246" width="440" height="314" rx="14" fill="${lg('#FFFDF2', '#EAF4FF')}" stroke="#7A828C" stroke-width="5"/>`;
      s += small(720, 220, 'FREEZER', 22, '#5A8FB8') + small(720, 550, 'FRIDGE', 22, '#B45309');
      // food: a bag of peas and a pizza box in the freezer, groceries below
      s += `<path d="M740,150 q40,-20 90,0 l-6,60 q-40,10 -80,0 z" fill="#7DCB6B" stroke="#3E7A2F" stroke-width="4"/><rect x="880" y="170" width="150" height="40" rx="6" fill="#F2C07A" stroke="#8C5A2E" stroke-width="4"/>`;
      s += `<rect x="700" y="330" width="60" height="90" rx="8" fill="#FFF" stroke="#7A828C" stroke-width="4"/><circle cx="830" cy="400" r="22" fill="#E5484D" stroke="#8C1F22" stroke-width="4"/><rect x="900" y="460" width="120" height="80" rx="10" fill="#FFD36B" stroke="#B4501F" stroke-width="4"/>`;
      // the loop pipe, coloured by refrigerant state
      const N = 140;
      for (let i = 0; i < N; i++) {
        const u0 = i / N, u1 = (i + 1) / N, a = LOOP.at(u0), b = LOOP.at(u1);
        const dim = focus && !(u0 >= focus[0] && u0 <= focus[1]) && mode !== 'full' && mode !== 'intro';
        s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${stateCol(u0)}" stroke-width="${dim ? 9 : 14}" stroke-linecap="round" opacity="${dim ? 0.35 : 1}"/>`;
      }
      // valve (narrow choke) and compressor
      s += `<g transform="translate(1105 70)"><path d="M-26,-22 L26,-22 L8,0 L26,22 L-26,22 L-8,0 Z" fill="#C9CFD8" stroke="${INK}" stroke-width="5"/></g>`;
      const pump = mode === 'compressor' || mode === 'full' || mode === 'intro' ? Math.sin(t * 10) : 0;
      s += `<g transform="translate(1175 545)" filter="url(#soft)"><rect x="-55" y="-42" width="110" height="84" rx="20" fill="${lg('#5B6470', '#2E343C')}" stroke="${INK}" stroke-width="6"/><rect x="-14" y="${-60 + 10 * pump}" width="28" height="40" rx="6" fill="#9AA3AE" stroke="${INK}" stroke-width="4"/></g>`;
      // beads of refrigerant flowing around the loop
      const speed = mode === 'full' ? 0.09 : 0.06, nb = mode === 'full' ? 9 : 6;
      for (let i = 0; i < nb; i++) {
        let u = (t * speed + i / nb) % 1;
        if (focus && mode !== 'full') u = lerp(focus[0], focus[1], ((t * 0.18 + i / nb) % 1));
        const [x, y] = LOOP.at(u);
        const inEvap = u < LOOP.evapEnd, inComp = u >= LOOP.compIn && u < LOOP.compOut;
        const r = inComp ? 10 : (u > 0.93 ? 8 : 14);
        s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${stateCol(u)}" stroke="${INK}" stroke-width="4"/>`;
        if (inEvap && (mode === 'evaporator' || mode === 'full' || mode === 'valve')) for (let j = 0; j < 3; j++) s += `<circle cx="${x + 18 * Math.sin(t * 7 + j * 2 + i)}" cy="${y - 10 - 8 * j}" r="${4 + j}" fill="#FFF" stroke="#2F6FD9" stroke-width="2" opacity="0.85"/>`;
      }
      const lk = seg(tl, 0.8, 1.3);
      if (mode === 'intro') {
        s += lab(380, 120, p.label || 'sealed loop', lk, INK, 34) + lead(500, 140, 700, 90, lk);
        s += lab(400, 470, p.note || 'refrigerant inside', seg(tl, 1.6, 2.1), '#2F6FD9', 32) + lead(560, 470, 1120, 400, seg(tl, 1.6, 2.1));
      }
      if (mode === 'valve') {
        s += `<circle cx="1105" cy="70" r="${60 + 6 * Math.sin(t * 5)}" fill="none" stroke="#FFD23F" stroke-width="8"/>`;
        s += lab(1460, 150, p.label || 'expansion valve', lk, INK, 34) + lead(1340, 150, 1135, 80, lk);
        s += lab(1460, 300, p.note || 'pressure drops', seg(tl, d * 0.5, d * 0.5 + 0.5), '#2F6FD9', 32);
        // pressure gauge dropping
        s += meter(1460, 470, 60, lerp(0.85, 0.15, eio(seg(tl, d * 0.4, d * 0.75))), 'pressure');
      }
      if (mode === 'evaporator') {
        // heat leaves the food and is pulled into the coils
        const fk = seg(tl, 0.6, 1.4);
        const src = [[785, 170], [955, 180], [730, 360], [830, 395], [960, 490]];
        for (let i = 0; i < 10; i++) {
          const q = (t * 0.35 + i / 10) % 1, [sx, sy] = src[i % 5], tx = 760 + (i * 37) % 300, ty = 100 + (i % 3) * 30;
          s += flame(lerp(sx, tx, eio(q)), lerp(sy, ty, eio(q)), 0.6, fk * Math.sin(q * Math.PI), t);
        }
        s += lab(380, 110, p.label || 'evaporator coils', lk, '#2F6FD9', 34) + lead(520, 120, 700, 110, lk);
        if (p.note) s += lab(370, 430, p.note, seg(tl, d * 0.45, d * 0.45 + 0.5), '#2F6FD9', 28);
      }
      if (mode === 'compressor') {
        s += lab(1480, 470, p.label || 'compressor', lk, INK, 34) + lead(1350, 500, 1235, 545, lk);
        s += meter(1490, 250, 64, 0.55 + 0.35 * Math.abs(Math.sin(t * 3)), 'electricity');
        s += lab(1480, 110, p.note || 'squeezed = hotter', seg(tl, d * 0.5, d * 0.5 + 0.5), '#D7301E', 30);
      }
      if (mode === 'condenser') {
        const fk = seg(tl, 0.6, 1.4);
        for (let i = 0; i < 12; i++) { const q = (t * 0.4 + i / 12) % 1, y0 = 100 + (i * 41) % 420; s += flame(1240 + q * 380, y0 - q * 80, 0.7, fk * (1 - q), t); }
        for (let j = 0; j < 5; j++) s += `<path d="M${1300 + j * 70},560 q-20,-60 0,-120 t0,-120 t0,-120" fill="none" stroke="#FF8A1F" stroke-width="5" opacity="${0.25 + 0.15 * Math.sin(t * 3 + j)}"/>`;
        s += lab(380, 300, p.label || 'condenser coils', lk, '#D7301E', 34) + lead(520, 300, 1205, 300, lk);
        if (p.note) s += lab(380, 470, p.note, seg(tl, d * 0.5, d * 0.5 + 0.5), '#2F6FD9', 30);
      }
      if (mode === 'full') {
        const L4 = [['1 drop pressure', 1460, 80, '#2F6FD9'], ['2 boil, take heat', 360, 120, '#2F6FD9'], ['3 squeeze, get hot', 1480, 440, '#D7301E'], ['4 dump heat', 1500, 290, '#D7301E']];
        L4.forEach(([txt, x, y, c], i) => { s += lab(x, y, txt, seg(tl, 0.6 + i * (d - 1.5) / 4, 1.1 + i * (d - 1.5) / 4), c, 30); });
        for (let i = 0; i < 6; i++) { const q = (t * 0.4 + i / 6) % 1; s += flame(1250 + q * 300, 200 + (i * 53) % 300 - q * 60, 0.6, seg(tl, 1, 2) * (1 - q), t); }
      }
      return out(p, s, tl, L);
    },
  };

  // ---------------------------------------------------------------- fr_thermal
  // Thermal-camera view of an open fridge in a hot kitchen.
  //   mode door: the open door makes a small blue patch; mode both: heat circles from the inside out the
  //   back and into the same room; mode meter: a power meter adds motor heat, the room thermometer rises
  T.fr_thermal = {
    custom: true,
    desc: 'Fridge: thermal view of an open fridge; small cold patch, bigger hot bloom at the back, room warms.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const mode = p.mode || 'door', g = eio(seg(tl, 0.6, d * 0.85));
      const roomH = 0.6 + (mode === 'meter' ? 0.3 * g : mode === 'both' ? 0.12 * g : 0);
      let s = `<rect x="0" y="0" width="1760" height="600" rx="30" fill="${heatCol(roomH)}" opacity="0.55"/>`;
      // cold patch in front of the open door (left), hot bloom behind (right)
      const cold = mode === 'door' ? 120 + 100 * g : 220, hot = mode === 'door' ? 120 : 160 + (mode === 'meter' ? 200 : 130) * g;
      s += `<ellipse cx="560" cy="380" rx="${cold * 1.3}" ry="${cold}" fill="${heatCol(0.05)}" opacity="0.75"/>`;
      s += `<ellipse cx="1180" cy="330" rx="${hot * 1.3}" ry="${hot}" fill="${heatCol(0.95)}" opacity="0.7"/><ellipse cx="1180" cy="330" rx="${hot * 0.7}" ry="${hot * 0.55}" fill="${heatCol(1)}" opacity="0.6"/>`;
      // fridge side view, door open toward the left
      s += `<rect x="760" y="60" width="300" height="520" rx="24" fill="#2A2F5C" stroke="#11142B" stroke-width="8"/><rect x="780" y="80" width="260" height="480" rx="14" fill="${heatCol(0.1)}"/>`;
      s += `<path d="M770,70 L620,20 L620,600 L770,570 Z" fill="#2A2F5C" stroke="#11142B" stroke-width="7"/>`;
      s += `<path d="M1070,90 ${Array.from({ length: 9 }, (_, i) => `L${i % 2 ? 1100 : 1075},${110 + i * 52}`).join(' ')}" fill="none" stroke="${heatCol(1)}" stroke-width="10"/>`;
      if (mode !== 'door') {
        // heat goes in a circle: out of the box -> through the coils -> back into the room -> back into the box
        for (let i = 0; i < 12; i++) {
          const q = (t * 0.22 + i / 12) % 1, a = q * Math.PI * 2;
          s += flame(880 + Math.cos(a) * 520, 320 + Math.sin(a) * 230, 0.8, seg(tl, 0.5, 1.2), t);
        }
      } else for (let i = 0; i < 6; i++) { const q = (t * 0.3 + i / 6) % 1; s += `<path d="M770,${200 + i * 50} q${-120 * q},20 ${-260 * q},${60 * q}" fill="none" stroke="#BFE3FF" stroke-width="10" stroke-linecap="round" opacity="${0.8 * (1 - q)}"/>`; }
      if (mode === 'meter') {
        s += meter(1540, 130, 60, 0.35 + 0.5 * g + 0.05 * Math.sin(t * 6), 'power');
        for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i / 4) % 1; s += flame(1110 + i * 40, 560 - q * 200, 0.8, g * (1 - q), t); }
      }
      s += thermo(130, 420, 300, roomH, '#E0464E', 'ROOM');
      s += lab(420, 560, p.a || 'small cold patch', seg(tl, 0.9, 1.4), '#2F6FD9', 30) + lab(1290, 50, p.b || 'bigger hot bloom', seg(tl, d * 0.45, d * 0.45 + 0.5), '#D7301E', 30);
      return out(p, s, tl, L);
    },
  };

  // ---------------------------------------------------------------- fr_heatpump
  // A house in winter with an outdoor unit; heat is moved indoors. mode ratio: 1 unit of electricity in,
  // up to 3 units of heat out.
  T.fr_heatpump = {
    custom: true,
    desc: 'Fridge: a home heat pump moves heat indoors (optional: 1 unit of power in, 3 units of heat out).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const ratio = p.mode === 'ratio', hx = ratio ? 360 : 700;
      let s = '';
      for (let i = 0; i < 16; i++) { const q = (t * 0.15 + rnd(i)) % 1; s += snow(60 + (i * 113) % 1680, q * 600, 0.8, 0.8, t * 40 + i * 20); }
      s += `<g filter="url(#shadow)"><path d="M${hx - 260},250 L${hx},70 L${hx + 260},250 Z" fill="#C2513A" stroke="${INK}" stroke-width="8"/><rect x="${hx - 220}" y="250" width="440" height="330" fill="${lg('#FFF1DC', '#F2D6AE')}" stroke="${INK}" stroke-width="8"/></g>`;
      const warm = eo(seg(tl, 0.8, d * 0.8));
      s += `<rect x="${hx - 196}" y="274" width="392" height="290" fill="${heatCol(0.5 + 0.35 * warm)}" opacity="0.45"/>`;
      s += `<rect x="${hx - 150}" y="310" width="110" height="110" rx="8" fill="#BFE6FF" stroke="${INK}" stroke-width="6"/><rect x="${hx + 50}" y="420" width="100" height="160" rx="8" fill="#8C5A2E" stroke="${INK}" stroke-width="6"/>`;
      // outdoor unit with a spinning fan
      const ux = hx + 400, uy = 480;
      s += `<g transform="translate(${ux} ${uy})" filter="url(#soft)"><rect x="-100" y="-80" width="200" height="160" rx="16" fill="${lg('#E6EBF0', '#9AA3AE')}" stroke="${INK}" stroke-width="6"/><circle r="56" fill="#3E4650"/>${[0, 120, 240].map(a => `<path d="M0,0 q30,-40 0,-50 q-20,20 0,50" fill="#C9CFD8" transform="rotate(${a + t * 400})"/>`).join('')}</g>`;
      s += `<path d="M${ux - 100},${uy - 20} L${hx + 220},${uy - 20}" stroke="#7A828C" stroke-width="14"/>`;
      // heat collected from outside air and carried in
      for (let i = 0; i < 8; i++) {
        const q = (t * 0.3 + i / 8) % 1, sx = ux + 160 + 120 * Math.cos(i), sy = uy - 160 + 80 * Math.sin(i * 2);
        const x = q < 0.5 ? lerp(sx, ux, q * 2) : lerp(ux, hx, (q - 0.5) * 2), y = q < 0.5 ? lerp(sy, uy, q * 2) : lerp(uy - 20, 400, (q - 0.5) * 2);
        s += flame(x, y, 0.6, seg(tl, 0.5, 1.2) * Math.sin(q * Math.PI), t);
      }
      s += lab(ux + 40, 300, p.a || 'moves heat indoors', seg(tl, 1, 1.5), '#D7301E', 30);
      if (ratio) {
        const k = seg(tl, 1.2, d * 0.7);
        s += MK.card(1060, 40, 650, 330);
        s += `<path d="M1160,120 l26,-40 l-8,30 l24,0 l-32,46 l8,-30 z" fill="#FFD23F" stroke="${INK}" stroke-width="4"/>` + small(1180, 200, p.b || 'electricity', 28, INK);
        s += `<path d="M1260,120 L1340,120" stroke="${INK}" stroke-width="8" marker-end=""/><path d="M1340,104 L1370,120 L1340,136 Z" fill="${INK}"/>`;
        for (let i = 0; i < 3; i++) s += flame(1450 + i * 80, 120, 1.2, seg(k, i / 3, i / 3 + 0.3), t);
        s += big(1385, 320, p.ratio || '2–4×', 72) + small(1530, 200, 'heat', 28, INK);
      }
      return out(p, s, tl, L, 'outdoors');
    },
  };

  // ---------------------------------------------------------------- fr_history
  //   mode leak: a 1920s fridge leaking a hazard cloud with gas names
  //   mode candle: a lungful of the new gas blows a candle out (no person drawn, just the breath)
  //   mode ozone: a globe whose ozone shell thins, then an agreement is signed
  T.fr_history = {
    custom: true,
    desc: 'Fridge: refrigerant history (leaky 1920s gases, the candle demo, ozone damage and the agreement).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', year: 'text', items: 'text_list', label: 'text' },
    draw(p, tl, d, t, L) {
      const mode = p.mode || 'leak';
      let s = '';
      if (mode === 'leak') {
        s += `<g transform="translate(520 320)" filter="url(#shadow)"><rect x="-150" y="-260" width="300" height="440" rx="20" fill="${lg('#F4ECDD', '#CDBFA6')}" stroke="${INK}" stroke-width="8"/><rect x="-110" y="-320" width="220" height="70" rx="30" fill="#9AA3AE" stroke="${INK}" stroke-width="6"/><rect x="-130" y="180" width="30" height="60" fill="#5B4A40"/><rect x="100" y="180" width="30" height="60" fill="#5B4A40"/><rect x="100" y="-170" width="16" height="70" rx="8" fill="#8C6A4A"/></g>`;
        const k = seg(tl, 0.6, d * 0.8);
        for (let i = 0; i < 9; i++) { const q = (t * 0.2 + i / 9) % 1; s += `<circle cx="${700 + q * 500 + 30 * Math.sin(i)}" cy="${150 + (i * 47) % 300 - q * 60}" r="${40 + 60 * q}" fill="#C8E66B" opacity="${0.35 * k * (1 - q)}"/>`; }
        const I = p.items || ['ammonia', 'butane', 'sulfur dioxide'];
        I.forEach((txt, i) => { s += lab(1300 + (i % 2) * 120, 140 + i * 150, txt, seg(tl, 0.9 + i * 0.5, 1.4 + i * 0.5), '#6B7F1A', 32); });
        s += `<g transform="translate(860 470) scale(${eb(seg(tl, 1.4, 1.8))})"><path d="M0,-50 L50,40 L-50,40 Z" fill="#FFD23F" stroke="${INK}" stroke-width="6"/><text y="28" text-anchor="middle" font-weight="900" font-size="54" fill="${INK}">!</text></g>`;
        if (p.year) s += big(200, 110, p.year, 64, '#B45309');
      }
      if (mode === 'candle') {
        const blow = seg(tl, d * 0.35, d * 0.55), out2 = blow >= 1;
        s += `<rect x="760" y="300" width="80" height="260" rx="10" fill="${lg('#FFF8E6', '#F2DDB0')}" stroke="${INK}" stroke-width="6"/><line x1="800" y1="300" x2="800" y2="270" stroke="${INK}" stroke-width="5"/>`;
        if (!out2) s += `<g transform="translate(${800 - 30 * blow} 240) rotate(${-40 * blow})">${flame(0, 0, 1.6 * (1 - blow * 0.6), 1, t)}</g>`;
        else for (let i = 0; i < 3; i++) s += wisp(800 + i * 10, 260, t, i, 1, '#9AA3AE');
        // the breath: a stream of gas puffs from the left
        const bk = seg(tl, 0.8, d * 0.55);
        for (let i = 0; i < 10; i++) { const q = (t * 0.6 + i / 10) % 1; s += `<circle cx="${200 + q * 560}" cy="${250 + 20 * Math.sin(q * 8 + i)}" r="${14 + 30 * q}" fill="#E8F6FF" stroke="#8FC4F5" stroke-width="3" opacity="${bk * (1 - q) * (out2 ? 0.4 : 1)}"/>`; }
        s += lab(1300, 200, p.label || 'safe to breathe?', seg(tl, 1, 1.5), '#2F6FD9', 34);
        s += lab(1300, 360, 'not flammable?', seg(tl, d * 0.6, d * 0.6 + 0.5), '#B45309', 34);
        if (p.year) s += big(1300, 540, p.year, 80, '#B45309');
      }
      if (mode === 'ozone') {
        const thin = eio(seg(tl, 0.8, d * 0.6));
        s += `<circle cx="600" cy="320" r="${230}" fill="none" stroke="#8FD3FF" stroke-width="${40 - 30 * thin}" opacity="${0.8 - 0.4 * thin}" stroke-dasharray="${thin > 0.3 ? `${200 - 120 * thin} ${40 + 80 * thin}` : 'none'}"/>`;
        s += `<circle cx="600" cy="320" r="190" fill="${rg('#9BD7FF', '#3E8EDE', '#1F4E9A')}" stroke="${INK}" stroke-width="7"/><path d="M500,220 q60,-30 110,10 q30,50 -20,80 q-60,20 -90,-30 z M640,360 q50,-20 80,20 q10,60 -50,70 q-50,-10 -30,-90 z" fill="#7DCB6B" stroke="#3E7A2F" stroke-width="4"/>`;
        for (let i = 0; i < 6; i++) { const q = (t * 0.3 + i / 6) % 1; s += `<circle cx="${300 + i * 40}" cy="${560 - q * 400}" r="10" fill="#C8E66B" opacity="${0.8 * (1 - q)}"/>`; }
        s += lab(600, 40, p.label || 'ozone layer thins', seg(tl, 1, 1.5), '#2F6FD9', 32);
        const sk = seg(tl, d * 0.55, d * 0.9);
        s += `<g transform="translate(1300 330)" filter="url(#shadow)"><rect x="-200" y="-220" width="400" height="440" rx="16" fill="#FFF" stroke="${INK}" stroke-width="6"/>${[0, 1, 2, 3, 4].map(i => `<line x1="-150" y1="${-150 + i * 50}" x2="150" y2="${-150 + i * 50}" stroke="#C9CFD8" stroke-width="8"/>`).join('')}<path d="M-140,140 ${Array.from({ length: 12 }, (_, i) => `q12,${i % 2 ? 30 : -30} 24,0`).join(' ')}" fill="none" stroke="#2F6FD9" stroke-width="6" stroke-dasharray="600" stroke-dashoffset="${600 * (1 - sk)}"/></g>`;
        if (p.year) s += big(1300, 80, p.year, 70, '#B45309');
      }
      return out(p, s, tl, L, mode === 'ozone' ? 'space' : 'lab');
    },
  };

  // ---------------------------------------------------------------- fr_gwp
  // Two bars on the global-warming scale: the old gas towers, the new one is barely visible.
  T.fr_gwp = {
    custom: true,
    desc: 'Fridge: warming-potential bars, old fridge gas versus isobutane, with a counter.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', label: 'text' },
    draw(p, tl, d, t, L) {
      const I = p.items || [{ label: 'CFC-12', value: 10900 }, { label: 'isobutane', value: 3 }];
      const max = Math.max(...I.map(i => Number(i.value)));
      let s = `<line x1="200" y1="490" x2="1300" y2="490" stroke="${INK}" stroke-width="7"/>`;
      I.forEach((it, i) => {
        const k = eo(seg(tl, 0.6 + i * 1.2, 2.0 + i * 1.2)), h = Math.max(6, 400 * Number(it.value) / max) * k, x = 300 + i * (I.length > 2 ? 380 : 520);
        const hb = h * (1 + 0.05 * Math.sin(t * 2.4 + i)), gp = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); s += `<ellipse cx="${x}" cy="${490 - hb / 2}" rx="${150 + 30 * gp}" ry="${hb / 2 + 40 + 20 * gp}" fill="${i ? '#7DCB6B' : '#E0464E'}" opacity="${0.08 + 0.2 * gp}"/>`;
        s += `<rect x="${x - 110}" y="${490 - hb}" width="220" height="${hb}" rx="12" fill="${i ? '#7DCB6B' : '#E0464E'}" stroke="${INK}" stroke-width="6"/>`;
        // warming shimmer rising off each bar, more for a stronger gas
        const nw = Math.max(3, Math.round(6 * Number(it.value) / max));
        for (let j = 0; j < nw; j++) { const q = (t * 0.55 + j / nw + i * 0.3) % 1, wx = x - 70 + j * (140 / Math.max(1, nw - 1 || 1)), wy = 490 - hb - 20 - q * 160; s += `<path d="M${wx},${wy} q12,-14 0,-28 q-12,-14 0,-28" fill="none" stroke="${i ? '#3E7A2F' : '#E0464E'}" stroke-width="6" stroke-linecap="round" opacity="${(1 - q) * k * 0.8}"/>`; }
        s += big(x, Math.min(450, 470 - h) - 10, commas(Number(it.value) * k), 64, i ? '#3E7A2F' : '#E0464E') + small(x, 540, it.label, 34, INK);
      });
      // magnifier on the tiny bar
      const last = Number(I[I.length - 1].value), mk = last / max < 0.05 ? seg(tl, d * 0.6, d * 0.6 + 0.6) : 0;
      if (mk > 0) s += `<g transform="translate(${300 + (I.length - 1) * (I.length > 2 ? 380 : 520) + 170} 330) scale(${eb(mk)})"><circle r="70" fill="#FFF" fill-opacity="0.4" stroke="${INK}" stroke-width="8"/><line x1="50" y1="50" x2="110" y2="110" stroke="${INK}" stroke-width="16" stroke-linecap="round"/></g>`;
      s += lab(1340, 200, p.label || 'warming power', seg(tl, 0.4, 0.9), INK, 32);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ---------------------------------------------------------------- fr_thermo
  // An open fridge with a thermometer on each shelf; they settle at the safe temperatures.
  T.fr_thermo = {
    custom: true,
    desc: 'Fridge: thermometers inside the fridge and freezer settle at the safe temperatures.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', fridge: 'text', freezer: 'text' },
    draw(p, tl, d, t, L) {
      const k = eio(seg(tl, 0.6, d * 0.7));
      let s = `<g transform="translate(700 310) scale(1.0)">${fridgeFront(t, { open: 0.9 })}</g>`;
      s += `<rect x="566" y="44" width="268" height="150" rx="14" fill="${lg('#EAF6FF', '#CFE8FB')}" stroke="#7A828C" stroke-width="5"/>`;
      s += thermo(1060, 200, 150, lerp(0.7, 0.1, k), '#4C9BFF') + thermo(1060, 470, 150, lerp(0.8, 0.45, k), '#4C9BFF');
      s += `<path d="M835,120 L1020,120 M835,400 L1020,400" stroke="${INK}" stroke-width="4" stroke-dasharray="4 10"/>`;
      s += lab(1350, 120, p.freezer || 'freezer: 0°F', seg(tl, d * 0.55, d * 0.55 + 0.5), '#2F6FD9', 34);
      s += lab(1350, 400, p.fridge || 'fridge: 40°F or below', seg(tl, d * 0.45, d * 0.45 + 0.5), '#2F6FD9', 34);
      return out(p, s, tl, L);
    },
  };
})(MK);
