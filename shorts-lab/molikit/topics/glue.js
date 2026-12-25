// Topic pack: super glue. Wide scenes (1760 x 600): the falling drop, spring molecules, the chain reaction,
// the stabilized tube, surfaces, thin layers vs blobs, lap shear, cotton rag, fingerprint fuming, skin glue, storage.
//   templates: gl_drop, gl_spring, gl_chain, gl_tube, gl_surfaces, gl_stuck, gl_skin, gl_shear, gl_rag, gl_print, gl_tail, gl_fridge, gl_soak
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
  const BLUE = '#4C9BFF', YEL = '#FFC93C', GLOW = '#FFE58A';
  const tube = (x, y, s, ang = 0) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})" filter="url(#soft)"><path d="M-70,-200 L70,-200 L60,40 L-60,40 Z" fill="${lg('#F2F4F7', '#B8C0C9')}" stroke="${INK}" stroke-width="6"/><rect x="-62" y="-150" width="124" height="90" rx="10" fill="#E0464E"/><text y="-96" text-anchor="middle" font-weight="900" font-size="30" fill="#FFF">GLUE</text><path d="M-30,40 L30,40 L12,110 L-12,110 Z" fill="#9AA3AE" stroke="${INK}" stroke-width="5"/></g>`;
  const finger = (x, y, s = 1, ang = 0) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><path d="M-60,200 L-60,0 Q-60,-70 0,-70 Q60,-70 60,0 L60,200 Z" fill="${lg('#F6C9A8', '#D99C78')}" stroke="#8C5A3C" stroke-width="6"/><path d="M-36,-30 Q0,-55 36,-30 L36,10 Q0,-6 -36,10 Z" fill="#FBE3D3" stroke="#C98A6A" stroke-width="3"/></g>`;
  // a glue molecule: little body with a coiled spring; armed = glowing carbon; open = spring snapped
  function mol(x, y, s, t, o = {}) {
    const j = o.still ? 0 : 3 * Math.sin(t * 9 + x * 0.1), open = o.open || 0;
    let g = `<g transform="translate(${x + j} ${y + j * 0.6}) scale(${s})"><rect x="-34" y="-22" width="68" height="44" rx="18" fill="#DDE7F3" stroke="${INK}" stroke-width="4"/>`;
    if (open < 0.5) { let d = 'M-24,0'; for (let i = 0; i < 6; i++) d += ` q4,${i % 2 ? 12 : -12} 8,0`; g += `<path d="${d}" fill="none" stroke="#7A5CC8" stroke-width="4"/>`; }
    else g += `<line x1="-24" y1="0" x2="24" y2="0" stroke="#7A5CC8" stroke-width="4"/>`;
    g += `<circle cx="28" cy="0" r="9" fill="${o.charge ? '#E0464E' : (open < 0.5 ? GLOW : '#C9D0D8')}" stroke="${INK}" stroke-width="3"/>`;
    if (o.armed && open < 0.5) g += `<circle cx="-28" cy="0" r="${11 + 2 * Math.sin(t * 6)}" fill="${GLOW}" stroke="#D49A00" stroke-width="3"/>`;
    return g + '</g>';
  }
  const ion = (x, y, s = 1, col = BLUE, txt = 'OH⁻') => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="22" fill="${col}" stroke="${INK}" stroke-width="4"/><text y="8" text-anchor="middle" font-weight="900" font-size="18" fill="#FFF">${txt}</text></g>`;
  // chain of linked molecules from (x0,y) going right; n links shown
  function chain(x0, y, n, t, o = {}) {
    let g = '';
    for (let i = 0; i < n; i++) { const x = x0 + i * (o.gap || 70), yy = y + (o.wave || 10) * Math.sin(i * 0.9 + t * 2); if (i) g += `<line x1="${x - (o.gap || 70) + 20}" y1="${y + (o.wave || 10) * Math.sin((i - 1) * 0.9 + t * 2)}" x2="${x - 20}" y2="${yy}" stroke="#7A5CC8" stroke-width="6"/>`; g += mol(x, yy, o.s || 0.7, t, { open: 1, still: true, charge: i === n - 1 && !o.capped }); }
    return g;
  }

  // ================================================================ gl_drop
  T.gl_drop = {
    custom: true,
    desc: 'Glue: one drop frozen mid-fall between a nozzle and a fingertip (pos 0..1); mode land: it lands and two fingers press.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', pos: 'num', mode: 'text', a: 'text' },
    draw(p, tl, d, t, L) {
      const pos = Number(p.pos || 0.5);
      let s = tube(560, 40, 0.8, 0);
      if (p.mode === 'land') {
        const k = eio(seg(tl, 0.4, 1.4)), sq = eio(seg(tl, 1.6, 2.4));
        s += `<ellipse cx="880" cy="${lerp(220 + 240 * pos, 440, k)}" rx="${22 + 10 * k}" ry="${28 - 10 * k}" fill="#DFF3FF" stroke="#2F6FD9" stroke-width="5"/>`;
        s += finger(880, 500, 1.2) + finger(880 + lerp(260, 0, sq), lerp(200, 330, sq), 1.1, 180);
        if (sq > 0.9) s += lab(1300, 200, p.a || 'NO', eb(seg(tl, 2.4, 2.8)), '#D7301E', 60);
        return out(p, s, tl, L, 'lab');
      }
      const y = 40 + 220 * pos + 34 * Math.sin(t * 1.6), wob = 1 + 0.06 * Math.sin(t * 5);   // the drop hangs and sways, never a still frame
      s += `<ellipse cx="560" cy="${y + 120}" rx="${36 * wob}" ry="${44 / wob}" fill="#DFF3FF" stroke="#2F6FD9" stroke-width="5"/><ellipse cx="552" cy="${y + 110}" rx="7" ry="10" fill="#FFF"/>`;
      for (let i = 0; i < 3; i++) s += `<circle cx="560" cy="${y + 120}" r="${44 + 26 * ((t * 0.8 + i / 3) % 1)}" fill="none" stroke="#9FD3FF" stroke-width="3" opacity="${1 - ((t * 0.8 + i / 3) % 1)}"/>`;
      s += finger(560 + 18 * Math.sin(t * 1.1), 540 - 30 * Math.sin(t * 1.3), 1.1);
      s += `<line x1="760" y1="${y + 120}" x2="760" y2="460" stroke="${INK}" stroke-width="5" stroke-dasharray="10 8"/>` + small(940, (y + 680) / 2, p.a || 'distance left', 28, INK);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ gl_spring
  T.gl_spring = {
    custom: true,
    desc: 'Glue: the drop as a crowd of cocked-spring molecules (mode crowd) or one molecule with CN and ester magnets (mode one).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text', c: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'one') {
        s += mol(880, 300, 4.2, t, { armed: seg(tl, d * 0.5, d * 0.5 + 0.3) > 0 });
        const mk = seg(tl, 0.6, 1.2);
        [[1240, 210, 'CN'], [1240, 400, 'ester']].forEach(([x, y, tx], i) => {
          s += `<g opacity="${mk}"><path d="M${x - 40},${y} q-60,${i ? -40 : 40} -150,${i ? -90 : 90}" fill="none" stroke="${INK}" stroke-width="5"/><path transform="translate(${x} ${y})" d="M-30,-30 h20 v40 a10,10 0 0 0 20,0 v-40 h20 v40 a30,30 0 0 1 -60,0 Z" fill="#E0464E" stroke="${INK}" stroke-width="4"/></g>` + small(x + 120, y + 10, tx, 32, INK);
          for (let e = 0; e < 3; e++) { const q = (t * 0.7 + e / 3 + i * 0.5) % 1; s += `<circle cx="${lerp(1000, x - 30, q)}" cy="${lerp(300, y, q)}" r="7" fill="#2F6FD9" opacity="${mk}"/>`; }
        });
        s += lab(520, 180, p.a || 'double bond = spring', seg(tl, 1, 1.5), '#7A5CC8', 30);
        s += lab(520, 440, p.b || 'electron-poor carbon', seg(tl, d * 0.5, d * 0.5 + 0.5), '#B45309', 30);
        return out(p, s, tl, L, 'micro');
      }
      for (let i = 0; i < 24; i++) s += mol(220 + (i % 8) * 190 + 30 * Math.sin(t * 1.2 + i), 140 + Math.floor(i / 8) * 150 + 20 * Math.cos(t + i), 1.3, t, { armed: true });
      s += lab(880, 525, p.a || 'ethyl 2-cyanoacrylate', seg(tl, 0.8, 1.3), INK, 30);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ gl_chain
  T.gl_chain = {
    custom: true,
    desc: 'Glue: a hydroxide ion hands over electrons, the spring snaps and the charge passes along a growing chain (mode cap: an acid caps it).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text', trigger: 'text' },
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.8, d * 0.9), n = 1 + Math.floor(k * 18);
      let s = '';
      const ix = lerp(60, 140, eio(seg(tl, 0.2, 0.8)));
      s += ion(ix, 300, 1.4, BLUE, p.trigger || 'OH⁻');
      s += chain(220, 300, n, t, { capped: p.mode === 'cap' && k >= 1 });
      for (let i = n; i < 20; i++) s += mol(220 + i * 70, 300 + 40 * Math.sin(i * 1.7 + t), 0.7, t, { armed: true });
      if (n > 1) s += flame(220 + (n - 1) * 70, 250, 0.4, 0.8, t);
      if (p.mode === 'cap' && k >= 1) s += ion(220 + n * 70, 300, 1.2, YEL, 'H⁺');
      s += lab(500, 120, p.a || 'spring snaps', seg(tl, 0.9, 1.4), '#7A5CC8', 30) + (p.b ? lab(1300, 500, p.b, seg(tl, d * 0.5, d * 0.5 + 0.5), '#B45309', 30) : '');
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ gl_tube
  T.gl_tube = {
    custom: true,
    desc: 'Glue: inside the sealed tube yellow stabilizer acids tackle stray water ions (mode spill: on a plate the water swamps them; mode open: an uncapped nozzle crusts).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      if (p.mode === 'spill') {
        s += `<rect x="300" y="420" width="1160" height="60" rx="12" fill="${lg('#D5DCE3', '#8C96A3')}" stroke="${INK}" stroke-width="6"/>`;
        for (let i = 0; i < 26; i++) s += ion(320 + i * 44 + 6 * Math.sin(t * 4 + i), 400 + 4 * Math.cos(t * 5 + i), 0.55);
        const k = seg(tl, 0.8, d * 0.8);
        s += `<path d="M560,400 Q880,${330 - 30 * Math.sin(t * 2)} 1200,400 Z" fill="#DFF3FF" stroke="#2F6FD9" stroke-width="5" opacity="0.8"/>`;
        for (let i = 0; i < 5; i++) s += ion(640 + i * 120, 360 + 10 * Math.sin(t * 6 + i), 0.6, YEL, 'H⁺');
        for (let r = 0; r < 4; r++) s += chain(600 + r * 40, 380 - r * 30, Math.floor(k * 8), t, { s: 0.45, gap: 46, wave: 6 });
        s += lab(880, 200, p.a || 'water wins', seg(tl, d * 0.4, d * 0.4 + 0.5), BLUE, 32);
        return out(p, s, tl, L, 'lab');
      }
      if (p.mode === 'open') {
        const k = eio(seg(tl, 0.6, d * 0.8));
        s += tube(700, 330, 1.3, 0);
        for (let i = 0; i < 8; i++) { const q = (t * 0.4 + i / 8) % 1; s += ion(1300 - q * 560, 140 + (i * 47) % 160, 0.6); }
        s += `<path d="M675,470 L725,470 L715,${470 + 70 * k} L685,${470 + 70 * k} Z" fill="#F4F4EA" stroke="#9A8F6A" stroke-width="4"/>`;
        s += lab(1300, 480, p.a || 'humid air, slowly', seg(tl, 1, 1.5), INK, 30);
        return out(p, s, tl, L, 'lab');
      }
      s += `<path d="M500,80 L1260,80 L1200,540 L560,540 Z" fill="${lg('#F2F4F7', '#C9D0D8')}" stroke="${INK}" stroke-width="7" opacity="0.6"/>`;
      for (let i = 0; i < 18; i++) s += mol(640 + (i % 6) * 100, 160 + Math.floor(i / 6) * 120 + 8 * Math.sin(t * 2 + i), 1, t, { armed: true });
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.35 + i / 3) % 1, x = lerp(1400, 1050, Math.min(1, q * 1.6)), y = 160 + i * 140, hit = q > 0.62;
        s += hit ? `<g opacity="${1 - (q - 0.62) * 2.6}">${ion(1050, y, 0.8)}${ion(1010 + 30 * Math.sin(t * 20), y, 0.8, YEL, 'H⁺')}</g>` : ion(x, y, 0.8);
        if (!hit) s += ion(980, y + 10 * Math.sin(t * 3 + i), 0.8, YEL, 'H⁺');
      }
      s += lab(300, 200, p.a || 'stabilizer: weak acid', seg(tl, 0.8, 1.3), '#B45309', 30) + lab(300, 400, p.b || 'cap keeps water out', seg(tl, 1.4, 1.9), BLUE, 30);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ gl_surfaces
  T.gl_surfaces = {
    custom: true,
    desc: 'Glue: three plates side by side, steel (fast), wood (slow, acidic), dry air (barely); chains grow at different rates.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text', c: 'text', rh: 'text' },
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.6, d * 0.9);
      let s = '';
      [[300, p.a || 'steel', 1, '#9AA3AE'], [880, p.b || 'wood (acidic)', 0.35, '#C8955E'], [1460, p.c || 'very dry air', 0.12, '#E6EEF5']].forEach(([x, txt, rate, col], i) => {
        s += `<rect x="${x - 230}" y="440" width="460" height="50" rx="10" fill="${col}" stroke="${INK}" stroke-width="6"/>`;
        const n = Math.floor(clamp(k * rate * 1.6) * 7);
        for (let r = 0; r < 3; r++) s += chain(x - 180, 400 - r * 70, n, t + i, { s: 0.5, gap: 52, wave: 6 });
        for (let j = n; j < 7; j++) for (let r = 0; r < 3; r++) s += mol(x - 180 + j * 52, 400 - r * 70, 0.5, t, { armed: true });
        s += small(x, 560, txt, 30, INK);
        if (i === 1) s += `<g transform="translate(${x + 170} 110)"><circle r="40" fill="#FFF" stroke="${INK}" stroke-width="5"/><line x1="0" y1="0" x2="${26 * Math.sin(t * 0.8)}" y2="${-26 * Math.cos(t * 0.8)}" stroke="${INK}" stroke-width="5"/></g>`;
        if (i === 2) s += `<g transform="translate(${x + 150} 110)">${MK.card(-90, -60, 180, 110)}<text y="10" text-anchor="middle" font-weight="900" font-size="36" fill="#D7301E">${p.rh || '< 30% RH'}</text></g>`;
      });
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ gl_stuck
  T.gl_stuck = {
    custom: true,
    desc: 'Glue: a chemist\'s gunsight disc sticks to his fingers and drags a chain of lab objects (mode rejected: stamp; mode box: product box with a label).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', year: 'text' },
    draw(p, tl, d, t, L) {
      let s = MK.card(160, 20, 1440, 560, '', '#F4EEDF');
      if (p.mode === 'box') {
        const k = eb(seg(tl, 0.5, 1.2));
        s += `<g transform="translate(880 330) scale(${k}) rotate(${4 * Math.sin(t * 1.5)})" filter="url(#shadow)"><rect x="-200" y="-170" width="400" height="300" rx="16" fill="${lg('#FFE08A', '#F2B33A')}" stroke="${INK}" stroke-width="7"/><text y="-50" text-anchor="middle" font-weight="900" font-size="56" fill="${INK}">${esc(p.a || 'GLUE 910')}</text><rect x="-150" y="10" width="300" height="70" rx="12" fill="#FFF" stroke="${INK}" stroke-width="4"/>${tube(0, 140, 0.35, 90)}</g>`;
        if (p.year) s += big(400, 150, p.year, 80, '#B45309');
        return out(p, s, tl, L, 'lab');
      }
      const sh = 26 * Math.sin(t * 7);
      s += `<g transform="translate(${700 + sh} 300)">${finger(0, 60, 1, -90)}<circle cx="-150" cy="40" r="70" fill="#DFF3FF" opacity="0.8" stroke="${INK}" stroke-width="5"/><path d="M-150,-20 v120 M-210,40 h120" stroke="#E0464E" stroke-width="5"/>`;
      s += `<rect x="-300" y="40" width="70" height="110" rx="8" fill="#E8F6FF" stroke="${INK}" stroke-width="5" transform="rotate(${10 * Math.sin(t * 7 + 1)} -265 40)"/><rect x="-420" y="70" width="110" height="18" rx="6" fill="${YEL}" stroke="${INK}" stroke-width="4" transform="rotate(${16 * Math.sin(t * 7 + 2)} -310 80)"/></g>`;
      if (p.mode === 'rejected') { const k = seg(tl, d * 0.45, d * 0.45 + 0.3); s += `<g transform="translate(1250 300) rotate(-12) scale(${lerp(2, 1, eo(k))})" opacity="${k}"><rect x="-210" y="-60" width="420" height="120" rx="12" fill="none" stroke="#D7301E" stroke-width="10"/><text y="22" text-anchor="middle" font-weight="900" font-size="64" fill="#D7301E">REJECTED</text></g>`; }
      else s += lab(1300, 200, p.a || 'stuck to everything', seg(tl, 0.8, 1.3), '#D7301E', 32);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ gl_skin
  T.gl_skin = {
    custom: true,
    desc: 'Glue: skin ridges under a moisture film full of triggers (mode press: thin layer between two fingers cures from both walls; mode blob: a thick blob cures only at its base).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      const k = seg(tl, 0.6, d * 0.85);
      if (p.mode === 'press') {
        s += `<rect x="200" y="60" width="1360" height="150" rx="40" fill="${lg('#F6C9A8', '#D99C78', 1, 0)}" stroke="#8C5A3C" stroke-width="6"/><rect x="200" y="390" width="1360" height="150" rx="40" fill="${lg('#F6C9A8', '#D99C78')}" stroke="#8C5A3C" stroke-width="6"/>`;
        s += `<rect x="220" y="210" width="1320" height="180" fill="#E8F7FF" opacity="0.85"/>`;
        for (let i = 0; i < 18; i++) { s += ion(260 + i * 72, 222 + 4 * Math.sin(t * 5 + i), 0.45); s += ion(296 + i * 72, 378 + 4 * Math.cos(t * 5 + i), 0.45); }
        const n = Math.floor(clamp(k * 1.3) * 3);
        for (let c = 0; c < 9; c++) { const x = 300 + c * 140; for (let j = 0; j < 3; j++) { const top = j < n, bot = j < n; s += mol(x, 255 + j * 22, 0.5, t, { open: top ? 1 : 0, armed: !top, still: top }); s += mol(x + 60, 345 - j * 22, 0.5, t, { open: bot ? 1 : 0, armed: !bot, still: bot }); } }
        s += lab(1450, 300, p.a || 'thin layer: seconds', seg(tl, d * 0.5, d * 0.5 + 0.5), '#3E7A2F', 28);
        return out(p, s, tl, L, 'micro');
      }
      if (p.mode === 'blob') {
        s += `<rect x="200" y="470" width="1360" height="60" rx="10" fill="#C8955E" stroke="${INK}" stroke-width="6"/>`;
        s += `<path d="M560,470 Q560,${180 + 8 * Math.sin(t * 2)} 880,${170 + 8 * Math.sin(t * 2)} Q1200,${180 + 8 * Math.sin(t * 2)} 1200,470 Z" fill="#DFF3FF" stroke="#2F6FD9" stroke-width="5"/>`;
        for (let i = 0; i < 12; i++) s += mol(640 + (i % 6) * 100, 300 + Math.floor(i / 6) * 70 + 10 * Math.sin(t * 3 + i), 0.8, t, { armed: true });
        s += chain(600, 445, Math.floor(clamp(k * 2) * 9), t, { s: 0.5, gap: 64, wave: 4 });
        s += lab(1450, 250, p.a || 'middle stays liquid', seg(tl, d * 0.4, d * 0.4 + 0.5), BLUE, 28) + lab(330, 380, p.b || 'cures at the surface', seg(tl, 1, 1.5), '#3E7A2F', 28);
        return out(p, s, tl, L, 'lab');
      }
      let ridge = 'M0,420';
      for (let x = 0; x <= 1760; x += 40) ridge += ` L${x},${380 + 40 * Math.sin(x / 70)}`;
      s += `<path d="${ridge} L1760,600 L0,600 Z" fill="${lg('#F6C9A8', '#D99C78')}" stroke="#8C5A3C" stroke-width="6"/>`;
      s += `<path d="${ridge.replace(/,(\d+(\.\d+)?)/g, (m, v) => ',' + (Number(v) - 26 - 6 * Math.sin(t * 2)).toFixed(1))}" fill="none" stroke="#9FD3FF" stroke-width="22" opacity="0.7"/>`;
      for (let i = 0; i < 16; i++) { const x = 60 + i * 110; s += i % 3 ? ion(x, 340 + 40 * Math.sin(x / 70) + 6 * Math.sin(t * 4 + i), 0.6) : ion(x, 340 + 40 * Math.sin(x / 70) + 6 * Math.sin(t * 4 + i), 0.65, '#3E7A2F', 'NH₂'); }
      s += lab(880, 140, p.a || 'moisture + amino acids', seg(tl, 0.8, 1.3), INK, 32);
      return out(p, s, tl, L, 'body');
    },
  };

  // ================================================================ gl_shear
  T.gl_shear = {
    custom: true,
    desc: 'Glue: a lap-shear test pulls two overlapping glued strips; a readout counts up (value, metal label).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', value: 'num', metal: 'text', note: 'text' },
    draw(p, tl, d, t, L) {
      const k = eo(seg(tl, 0.6, d * 0.7)), str = 6 * k + 2 * k * Math.sin(t * 30) * (k > 0.97 ? 1 : 0);
      const col = /alum/i.test(p.metal || '') ? '#D5DCE3' : '#8C96A3';
      let s = `<rect x="80" y="250" width="120" height="120" rx="12" fill="#3E4650"/><rect x="1060" y="250" width="120" height="120" rx="12" fill="#3E4650"/>`;
      s += `<rect x="${180 - str}" y="285" width="520" height="40" fill="${col}" stroke="${INK}" stroke-width="5"/><rect x="${560 + str}" y="305" width="520" height="40" fill="${col}" stroke="${INK}" stroke-width="5"/><rect x="560" y="320" width="140" height="10" fill="${GLOW}"/>`;
      for (let i = 0; i < 4; i++) s += `<path d="M${40 - 10 * Math.sin(t * 8 + i)},${270 + i * 26} l-30,0" stroke="#D7301E" stroke-width="6"/><path d="M${1220 + 10 * Math.sin(t * 8 + i)},${270 + i * 26} l30,0" stroke="#D7301E" stroke-width="6"/>`;
      s += `<g transform="translate(1470 300)">${MK.card(-200, -170, 400, 330)}${big(0, -20, commas((p.value || 0) * k), 90)}<text y="40" text-anchor="middle" font-weight="900" font-size="34" fill="${INK}">psi</text>${small(0, 110, p.metal || 'clean steel', 28, INK)}</g>`;
      s += small(630, 470, p.note || 'standard lap-shear test', 26, INK);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ gl_rag
  T.gl_rag = {
    custom: true,
    desc: 'Glue: a cotton fiber bristling with hydroxyl groups sets off chains everywhere; shimmer, glow and smoke (no number).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.6, d * 0.8);
      let s = `<path d="M60,330 C400,250 700,410 1000,320 S1500,260 1700,330" fill="none" stroke="#F4F0E6" stroke-width="90" stroke-linecap="round"/><path d="M60,330 C400,250 700,410 1000,320 S1500,260 1700,330" fill="none" stroke="#E0D6C0" stroke-width="6" stroke-dasharray="30 20"/>`;
      for (let i = 0; i < 22; i++) {
        const x = 100 + i * 72, y = 330 + 50 * Math.sin(x / 300) - 50, on = rnd(i) < k * 1.2;
        s += `<line x1="${x}" y1="${y + 30}" x2="${x}" y2="${y - 10}" stroke="${BLUE}" stroke-width="5"/><circle cx="${x}" cy="${y - 14}" r="9" fill="${BLUE}"/>`;
        if (on) { s += `<g transform="rotate(${-90} ${x} ${y - 20})">${chain(x, y - 20, 3, t + i, { s: 0.35, gap: 30, wave: 4 })}</g>`; }
      }
      for (let i = 0; i < 8; i++) s += `<circle cx="${160 + i * 210}" cy="${300 + 40 * Math.sin(i)}" r="${90 + 20 * Math.sin(t * 4 + i)}" fill="url(#glHot)" opacity="${0.8 * k}"/>`;
      MK.DEFS.glHot = `<radialGradient id="glHot"><stop offset="0" stop-color="#FF6B3D" stop-opacity="0.6"/><stop offset="1" stop-color="#FF6B3D" stop-opacity="0"/></radialGradient>`;
      for (let i = 0; i < 6; i++) { const q = (t * 0.4 + i / 6) % 1; s += `<circle cx="${300 + i * 230 + 30 * Math.sin(q * 6)}" cy="${240 - q * 260}" r="${40 + 60 * q}" fill="#E4E4E4" stroke="#C9C9C9" stroke-width="3" opacity="${0.8 * Math.max(k, 0.3) * (1 - q)}"/>`; }
      s = `<g transform="translate(0 ${16 * Math.sin(t * 1.6)})">${s}</g>`;
      s += lab(880, 520, p.a || 'a huge surface of triggers', seg(tl, 1, 1.5), '#D7301E', 30);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ gl_print
  T.gl_print = {
    custom: true,
    desc: 'Glue: fuming chamber; vapor drifts over a glass and invisible fingerprint ridges turn white (labels on ridges).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const k = eio(seg(tl, 0.8, d * 0.8));
      let s = `<rect x="300" y="40" width="1160" height="520" rx="20" fill="#EAF6FF" opacity="0.5" stroke="#5A8FB8" stroke-width="7"/>`;
      s += `<rect x="380" y="470" width="160" height="40" rx="8" fill="#3E4650"/><ellipse cx="460" cy="465" rx="60" ry="12" fill="${GLOW}"/>`;
      for (let i = 0; i < 9; i++) { const q = (t * 0.3 + i / 9) % 1; s += `<path d="M${460 + q * 500},${450 - q * 300 + 20 * Math.sin(q * 8 + i)} q30,-20 60,0" fill="none" stroke="#B8C0C9" stroke-width="10" stroke-linecap="round" opacity="${0.7 * Math.sin(q * Math.PI)}"/>`; }
      s += `<path d="M900,120 L1200,120 L1170,520 L930,520 Z" fill="#6B8AA3" stroke="#3E4650" stroke-width="6" opacity="0.9"/>`;
      for (let r = 0; r < 9; r++) s += `<ellipse cx="1050" cy="330" rx="${20 + r * 12}" ry="${28 + r * 15}" fill="none" stroke="#FFF" stroke-width="9" opacity="${k}" stroke-dasharray="${r % 2 ? '30 8' : '50 6'}"/><ellipse cx="1050" cy="330" rx="${20 + r * 12}" ry="${28 + r * 15}" fill="none" stroke="#9AA3AE" stroke-width="2" opacity="${0.4 * (1 - k)}"/>`;
      s += lab(1400, 220, p.a || 'lactate', seg(tl, d * 0.5, d * 0.5 + 0.4), INK, 28) + lab(1400, 420, p.b || 'alanine', seg(tl, d * 0.6, d * 0.6 + 0.4), INK, 28);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ gl_tail
  T.gl_tail = {
    custom: true,
    desc: 'Glue: short-tail ethyl vs long-tail octyl molecule; a film on a bending knee stays flexible with the long tail.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const bend = 0.5 + 0.5 * Math.sin(t * 1.6);
      let s = '';
      [[420, p.a || 'ethyl: short tail', 2, '#E0464E'], [1300, p.b || 'octyl: long tail', 8, '#3E7A2F']].forEach(([x, txt, n, col], i) => {
        s += mol(x - 120, 160, 2, t);
        let dd = `M${x - 60},160`;
        for (let j = 0; j < n; j++) dd += ` l40,${(j % 2 ? -1 : 1) * (18 + (i ? 10 * bend : 0))}`;
        s += `<path d="${dd}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
        s += `<path d="M${x - 220},450 Q${x},${450 - 120 * bend} ${x + 220},450" fill="none" stroke="#D99C78" stroke-width="60" stroke-linecap="round"/>`;
        s += `<path d="M${x - 200},${410} Q${x},${410 - 120 * bend} ${x + 200},410" fill="none" stroke="${col}" stroke-width="10" stroke-dasharray="${i ? '0' : (bend > 0.6 ? '40 14' : '0')}"/>`;
        s += small(x, 560, txt, 30, INK);
      });
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ gl_fridge
  T.gl_fridge = {
    custom: true,
    desc: 'Glue: a capped tube stored cold, taken out, condensation beads form and fade as it warms; only then the cap comes off.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.6, d * 0.85), beads = k < 0.5 ? k * 2 : 2 - k * 2;
      let s = `<rect x="200" y="40" width="420" height="520" rx="30" fill="${lg('#F7F9FB', '#D5DCE3')}" stroke="#3E4650" stroke-width="8"/><rect x="230" y="70" width="360" height="460" rx="16" fill="#DDF2FF"/>`;
      s += snow(330, 140, 0.8, 1 - k, t * 20) + snow(500, 200, 0.6, 1 - k, -t * 20);
      const tx = lerp(410, 1100, eio(clamp(k * 3))), ang = 6 * Math.sin(t * 1.4);
      s += tube(tx, 330, 0.9, ang);
      for (let i = 0; i < 14; i++) { const bx = tx - 50 + (i * 37) % 100, by = 170 + (i * 53) % 230; s += `<ellipse cx="${bx}" cy="${by + 6 * Math.sin(t * 2 + i)}" rx="7" ry="9" fill="#BFE6FF" stroke="#2F6FD9" stroke-width="2" opacity="${beads}"/>`; }
      s += thermo(1450, 460, 320, lerp(0.15, 0.6, k), '#E0464E');
      s += lab(1450, 80, p.a || '35–45°F storage', seg(tl, 0.6, 1.1), '#2F6FD9', 28) + lab(1100, 500, p.b || 'warm up, then open', seg(tl, d * 0.6, d * 0.6 + 0.5), '#3E7A2F', 28);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ gl_soak
  T.gl_soak = {
    custom: true,
    desc: 'Glue: stuck fingers soaking in a bowl of warm soapy water while a clock spins (patience).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<path d="M400,300 Q880,640 1360,300 Z" fill="${lg('#FFFFFF', '#C9D0D8')}" stroke="#5B6470" stroke-width="8"/><ellipse cx="880" cy="300" rx="480" ry="40" fill="#CFEFFF" stroke="#6DB8F0" stroke-width="5"/>`;
      for (let i = 0; i < 12; i++) { const q = (t * 0.5 + i / 12) % 1; s += `<circle cx="${520 + (i * 67) % 720 + 10 * Math.sin(q * 7)}" cy="${300 - q * 120}" r="${10 + 8 * q}" fill="#FFF" stroke="#9FB3C8" stroke-width="3" opacity="${1 - q}"/>`; }
      s += finger(830, 250 + 6 * Math.sin(t * 2), 0.9, 160) + finger(930, 250 + 6 * Math.sin(t * 2 + 0.5), 0.9, 200);
      s += `<g transform="translate(1550 200)">${MK.card(-110, -110, 220, 220)}<circle r="80" fill="#FFF" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${60 * Math.sin(t * 3)}" y2="${-60 * Math.cos(t * 3)}" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${40 * Math.sin(t * 0.25)}" y2="${-40 * Math.cos(t * 0.25)}" stroke="#E0464E" stroke-width="8"/></g>`;
      s += lab(1550, 420, p.a || 'can take hours', seg(tl, 0.8, 1.3), INK, 30) + (p.b ? lab(260, 200, p.b, seg(tl, d * 0.5, d * 0.5 + 0.5), '#D7301E', 30) : '');
      return out(p, s, tl, L, 'bathroom');
    },
  };
})(MK);
