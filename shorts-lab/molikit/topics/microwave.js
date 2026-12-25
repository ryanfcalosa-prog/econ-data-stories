// Topic pack: microwave oven. Wide scenes (1760 x 600 "wide stage") for the long 16:9 video,
// drawn like science illustrations: no faces, real parts, things that visibly change.
//   objects: microwave_oven
//   templates: mw_plate, mw_oven, mw_molecules, mw_depth, mw_standing, mw_ice, mw_door
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, bob, obj, rnd, esc, rg, lg } = MK;
  const WS = { w: 1760, h: 600 };
  // place the wide stage: long = full width under the title; short = scaled into the middle band
  function wide(L, inner) {
    if (L.name === 'long') return MK.wideCam ? MK.wideCam(inner) : `<g transform="translate(80 262)">${inner}</g>`;
    // Shorts: the wide stage is shown larger than the screen and the camera pans left to right
    // over the scene, so text stays readable and the story reads in order.
    const s = MK.PANSCALE || 0.86, view = L.W / s, room = WS.w - view, tl = MK.SCENE_TL || 0;
    const pan = MK.PANFIX !== null && MK.PANFIX !== undefined ? (room > 0 ? clamp(MK.PANFIX + Math.min(0.08, 60 / room) * Math.sin(tl * 1.1)) * room : room / 2 + 45 * Math.sin(tl * 1.1))
      : room * eio(clamp((MK.SCENE_K || 0) * 1.25 - 0.1));
    const y = 520 + (0.86 - s) * WS.h / 2;
    const zs = MK.PANFIX !== null && MK.PANFIX !== undefined ? s * (1 + 0.03 * Math.sin(tl * 1.4)) : s;
    return `<g data-pan="1" transform="translate(0 ${y}) scale(${zs}) translate(${-pan} 0)">${inner}</g>`;
  }
  const lab = (x, y, text, k = 1, col = INK, size = 34) => {
    if (k <= 0) return '';
    const w = 44 + MK.textW(text, size, 800) * 0.92;
    return `<g transform="translate(${x} ${y}) scale(${eb(clamp(k))})" filter="url(#soft)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 2}" rx="${size}" fill="#FFF" stroke="${col}" stroke-width="5"/><text y="${size * 0.36}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  };
  const lead = (x0, y0, x1, y1, k) => k <= 0 || MK.CLEAN ? '' : `<path d="M${x0},${y0} L${lerp(x0, x1, clamp(k))},${lerp(y0, y1, clamp(k))}" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11"/><circle cx="${x1}" cy="${y1}" r="${9 * clamp(k * 2 - 1)}" fill="#FFF" stroke="${INK}" stroke-width="4"/>`;
  // a travelling sine wave between two points (phase moves with t)
  function wave(x0, y0, x1, y1, amp, wl, t, col = '#FF4FA3', w = 7, op = 1, speed = 1) {
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    let d = '';
    for (let s = 0; s <= L; s += 6) {
      const a = amp * Math.sin((s / wl) * 2 * Math.PI - t * 6 * speed);
      d += (s ? 'L' : 'M') + (x0 + ux * s - uy * a).toFixed(1) + ',' + (y0 + uy * s + ux * a).toFixed(1);
    }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
  }
  // heat colour: 0 = icy blue, 0.5 = warm, 1 = red hot
  const heatCol = h => {
    const st = [[0, [90, 170, 255]], [0.35, [200, 225, 255]], [0.55, [255, 214, 120]], [0.8, [255, 120, 40]], [1, [215, 30, 30]]];
    h = clamp(h);
    for (let i = 1; i < st.length; i++) if (h <= st[i][0]) {
      const k = (h - st[i - 1][0]) / (st[i][0] - st[i - 1][0]), a = st[i - 1][1], b = st[i][1];
      return `rgb(${a.map((v, j) => Math.round(lerp(v, b[j], k))).join(',')})`;
    }
    return 'rgb(215,30,30)';
  };
  // travelling microwave arcs (pink), clipped to a box; used to keep 'calm' scenes alive
  function waveArcs(x, y, w, h, t, k = 1, n = 4, id = 'wa') {
    if (k <= 0) return '';
    let g = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></clipPath><g clip-path="url(#${id})" opacity="${0.75 * k}">`;
    for (let i = 0; i < n; i++) { const q = (t * 0.45 + i / n) % 1, cx = x - 60 + q * (w + 120); g += `<path d="M${cx},${y + 10} q-50,${h / 2 - 10} 0,${h - 20}" fill="none" stroke="#FF4FA3" stroke-width="10" stroke-linecap="round" opacity="${Math.sin(q * Math.PI)}"/>`; }
    return g + '</g>';
  }
  function steamWisp(x, y, t, i, k = 1) {
    const q = (t * 0.5 + i * 0.37) % 1;
    return `<path d="M${x},${y - q * 90} q-16,-24 0,-48 q16,-24 0,-48" fill="none" stroke="#FFF" stroke-width="9" stroke-linecap="round" opacity="${k * 0.8 * (1 - q)}"/>`;
  }
  // water molecule: red oxygen, two white hydrogens at 104.5 degrees; ang = which way it points
  function h2o(x, y, r, ang, o = {}) {
    const a1 = (ang - 52) * Math.PI / 180, a2 = (ang + 52) * Math.PI / 180, d = r * 1.05;
    const glow = o.heat ? `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="${heatCol(o.heat)}" opacity="${0.35 * o.heat}"/>` : '';
    return glow + `<g filter="url(#soft)"><circle cx="${x + Math.cos(a1) * d}" cy="${y + Math.sin(a1) * d}" r="${r * 0.55}" fill="${rg('#FFFFFF', '#F2F4F7', '#C9CFD8')}" stroke="#5B6470" stroke-width="${r * 0.09}"/>
      <circle cx="${x + Math.cos(a2) * d}" cy="${y + Math.sin(a2) * d}" r="${r * 0.55}" fill="${rg('#FFFFFF', '#F2F4F7', '#C9CFD8')}" stroke="#5B6470" stroke-width="${r * 0.09}"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="${rg('#FF9C9C', '#E5484D', '#A8262B')}" stroke="#7A1C20" stroke-width="${r * 0.1}"/>
      <ellipse cx="${x - r * 0.35}" cy="${y - r * 0.4}" rx="${r * 0.3}" ry="${r * 0.16}" fill="#FFF" opacity="0.7"/></g>`;
  }
  // front view of a countertop microwave (local box 520 x 320, centred)
  function ovenFront(t, o = {}) {
    const on = o.on === undefined ? 1 : o.on;
    return `<g transform="translate(-260 -160)"><rect x="0" y="0" width="520" height="320" rx="26" fill="${lg('#F4F6F8', '#C9D0D8')}" stroke="#3E4650" stroke-width="10"/>
      <rect x="26" y="30" width="350" height="250" rx="16" fill="${on ? lg('#FFE9A8', '#FFC861') : '#2E343C'}" stroke="#3E4650" stroke-width="8"/>
      <g opacity="0.25">${Array.from({ length: 11 }, (_, i) => `<line x1="${40 + i * 32}" y1="40" x2="${40 + i * 32}" y2="270" stroke="#3E4650" stroke-width="3"/>`).join('')}</g>
      ${o.food ? `<ellipse cx="200" cy="232" rx="110" ry="20" fill="#E8E2D8" stroke="#8E8678" stroke-width="5"/>` : ''}
      <rect x="400" y="34" width="96" height="60" rx="10" fill="#1E2328"/><text x="448" y="76" text-anchor="middle" font-weight="900" font-size="34" fill="#5CFF9D">${esc(o.clock || '3:00')}</text>
      ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${404 + c * 30}" y="${116 + r * 30}" width="24" height="22" rx="5" fill="#9AA3AE"/>`).join('')).join('')}
      <rect x="404" y="220" width="84" height="44" rx="12" fill="#3E4650"/><text x="446" y="250" text-anchor="middle" font-weight="900" font-size="22" fill="#FFF">START</text></g>`;
  }
  MK.NATIVE.microwave_oven = { h: 320, w: 520, face: null, desc: 'countertop microwave oven (front view)', draw: t => ovenFront(t, { food: true }) };

  const T = MK.TEMPLATES;
  const titleOver = (p, tl, L) => MK.title(L, p.title, seg(tl, 0.1, 0.45));

  // ---------------------------------------------------------------- mw_plate
  // Leftovers on a plate; a thermal-camera sweep shows red-hot edges and a frozen middle.
  T.mw_plate = {
    custom: true,
    desc: 'Microwave: a plate of leftovers seen through a thermal camera (hot edges, frozen middle).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', hot: 'text', cold: 'text' },
    draw(p, tl, d, t, L) {
      const cx = 880, cy = 330, sweep = eio(seg(tl, d * 0.25, d * 0.55));
      const food = (therm) => {
        let s = `<ellipse cx="${cx}" cy="${cy + 40}" rx="430" ry="190" fill="${therm ? '#2A2F5C' : '#FFFFFF'}" stroke="${therm ? '#1A1D3A' : '#9AA3AE'}" stroke-width="10"/>`;
        s += `<ellipse cx="${cx}" cy="${cy + 30}" rx="330" ry="140" fill="${therm ? '#20244A' : '#EEF1F4'}"/>`;
        // a mound of rice-and-sauce leftovers, built from lumps
        for (let i = 0; i < 26; i++) {
          const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 40));
          const x = cx + Math.cos(a) * 250 * r, y = cy + 10 + Math.sin(a) * 100 * r, rr = 46 + 26 * rnd(i + 7);
          const fill = therm ? heatCol(lerp(1, 0.05, Math.pow(1 - r, 0.8) * 1.1)) : (i % 3 ? rg('#FFF7E6', '#F1D9A8', '#D9B276') : rg('#FFB27A', '#E8743A', '#B4501F'));
          s += `<circle cx="${x}" cy="${y}" r="${rr}" fill="${fill}" ${therm ? '' : 'stroke="#8C5A2E" stroke-width="5"'}/>`;
        }
        if (!therm) for (let i = 0; i < 5; i++) s += `<path d="M${cx - 60 + i * 30},${cy - 20 + (i % 2) * 30} l10,-8 l8,10 l-10,6 z" fill="#E8F6FF" stroke="#7FB8E0" stroke-width="3" opacity="0.9"/>`;
        return s;
      };
      let s = `<g filter="url(#shadow)">${food(false)}</g>`;
      // thermal view revealed by a sweeping scanner bar
      const sx = lerp(380, 1380, sweep);
      if (sweep > 0) {
        s += `<clipPath id="mwScan"><rect x="300" y="60" width="${sx - 300}" height="540"/></clipPath><g clip-path="url(#mwScan)">${food(true)}</g>`;
        if (sweep < 1) s += `<rect x="${sx - 6}" y="70" width="12" height="520" rx="6" fill="#5CFFDB" opacity="0.9"/><rect x="${sx - 40}" y="70" width="34" height="520" fill="#5CFFDB" opacity="0.18"/>`;
      }
      for (let i = 0; i < 6; i++) s += steamWisp(cx - 300 + i * 120 + (i > 2 ? 60 : 0), cy - 70 + (i % 2) * 30, t, i, seg(tl, 0.5, 1.5));
      const k = seg(tl, d * 0.6, d * 0.6 + 0.5);
      s += lead(310, 120, cx - 270, cy + 20, k) + lab(250, 100, p.hot || 'boiling edge', k, '#D7301E');
      s += lead(1490, 120, cx + 10, cy + 20, seg(tl, d * 0.7, d * 0.7 + 0.5)) + lab(1530, 100, p.cold || 'still frozen', seg(tl, d * 0.7, d * 0.7 + 0.5), '#2F6FD9');
      if (sweep > 0) s += `<g transform="translate(1620 520)" opacity="${clamp(sweep * 3)}">${[0, .25, .5, .75, 1].map((h, i) => `<rect x="${-20}" y="${-i * 34}" width="40" height="34" fill="${heatCol(h)}"/>`).join('')}<rect x="-20" y="-136" width="40" height="170" fill="none" stroke="${INK}" stroke-width="4"/><text x="0" y="66" text-anchor="middle" font-weight="900" font-size="26" fill="${INK}">HEAT</text></g>`;
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_oven
  // Cutaway of the oven: magnetron makes waves, the waveguide carries them, metal walls bounce them,
  // the turntable carries the food through them.
  T.mw_oven = {
    custom: true,
    desc: 'Microwave: cutaway of the oven; magnetron, waveguide, bouncing waves, turntable.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', labels: 'text_list', empty: 'bool' },
    draw(p, tl, d, t, L) {
      const lb = p.labels || ['magnetron', 'waveguide', 'metal walls', 'turntable'];
      const empty = !!p.empty, over = empty ? eio(seg(tl, d * 0.45, d * 0.85)) : 0;
      let s = `<g filter="url(#shadow)"><rect x="300" y="40" width="1160" height="520" rx="34" fill="${lg('#E7EBEF', '#B8C0C9')}" stroke="#3E4650" stroke-width="12"/></g>`;
      s += `<rect x="340" y="80" width="800" height="440" rx="18" fill="${lg('#FFF4D6', '#FFE3A0')}" stroke="#7A828C" stroke-width="10"/>`;
      // magnetron box + waveguide on the right side
      s += `<rect x="1210" y="330" width="200" height="170" rx="18" fill="${lg('#9AA3AE', '#6B747F')}" stroke="#3E4650" stroke-width="8"/>`;
      for (let i = 0; i < 6; i++) s += `<rect x="${1228 + i * 30}" y="300" width="16" height="40" rx="4" fill="#B8C0C9" stroke="#3E4650" stroke-width="4"/>`;
      s += `<circle cx="1310" cy="415" r="${40 + 6 * over * Math.sin(t * 30)}" fill="${empty ? heatCol(0.55 + 0.45 * over) : '#E0A93A'}" stroke="#7A5210" stroke-width="7"/><circle cx="1310" cy="415" r="${14 + 6 * Math.sin(t * 20)}" fill="#FFE45C"/>`;
      if (over > 0.3) for (let i = 0; i < 3; i++) s += steamWisp(1260 + i * 50, 300, t, i, over);
      s += `<path d="M1290,330 L1290,150 L1140,150" fill="none" stroke="#7A828C" stroke-width="56" stroke-linejoin="round"/><path d="M1290,330 L1290,150 L1140,150" fill="none" stroke="#D4DAE0" stroke-width="40" stroke-linejoin="round"/>`;
      const on = seg(tl, 0.6, 1.4);
      if (on > 0) {
        s += wave(1290, 320, 1290, 160, 12, 60, t, '#FF4FA3', 6, on);
        s += wave(1280, 150, 1150, 150, 12, 60, t, '#FF4FA3', 6, on);
        // waves bounce around the cavity (zigzag paths that reflect off the walls)
        const pts = [[1140, 150], [360, 400], [760, 90], [1120, 470], [380, 150], [900, 500], [1130, 260]];
        for (let i = 0; i < pts.length - 1; i++) {
          const kk = seg(tl, 1.0 + i * 0.5, 1.6 + i * 0.5);
          if (kk <= 0) continue;
          const [a, b] = [pts[i], pts[i + 1]];
          s += wave(a[0], a[1], lerp(a[0], b[0], kk), lerp(a[1], b[1], kk), 10, 60, t + i, '#FF4FA3', 5, 0.75);
          if (kk >= 1) s += `<circle cx="${b[0]}" cy="${b[1]}" r="${12 + 6 * Math.sin(t * 8 + i)}" fill="#FFF" opacity="0.8"/>`;
        }
      }
      if (empty && over > 0) { s += wave(1150, 150, 1280, 150, 14, 60, -t, '#FF2F6D', 8, over) + wave(1290, 160, 1290, 320, 14, 60, -t, '#FF2F6D', 8, over); }
      // turntable with a bowl, rotating
      const rot = t * 40;
      s += `<ellipse cx="740" cy="470" rx="290" ry="40" fill="#E9F3FA" stroke="#7FA7C4" stroke-width="7" opacity="0.95"/>`;
      if (!empty) s += `<g transform="translate(740 450)"><ellipse rx="150" ry="22" fill="#D9DEE4" stroke="#5B6470" stroke-width="6"/><path d="M-150,0 C-140,70 140,70 150,0" fill="${lg('#FFFFFF', '#C9D2DD')}" stroke="#5B6470" stroke-width="6"/>
        <path d="M${-120 * Math.cos(rot * Math.PI / 180)},${10} q0,26 ${12},40" stroke="#E0464E" stroke-width="10" stroke-linecap="round" fill="none"/></g>`;
      if (!empty) for (let i = 0; i < 3; i++) s += steamWisp(700 + i * 40, 420, t, i, seg(tl, d * 0.5, d * 0.6));
      const step = Math.max(0.8, (d - 2) / 4);
      const L4 = [[1500, 560, 1360, 470, lb[0]], [1560, 90, 1300, 200, lb[1]], [180, 120, 340, 200, lb[2]], [170, 470, 450, 470, lb[3]]];
      L4.forEach(([x, y, px, py, txt], i) => { const k = seg(tl, 1.2 + i * step, 1.7 + i * step); s += lead(x, y, px, py, k) + lab(x, y, txt, k, i === 0 ? '#B45309' : INK, 30); });
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_molecules
  // The electric field flips back and forth; water molecules try to turn with it, bump into each other,
  // and that jostling is heat.
  T.mw_molecules = {
    custom: true,
    desc: 'Microwave: water molecules spin to follow a flipping electric field and heat up.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', field_label: 'text', note: 'text' },
    draw(p, tl, d, t, L) {
      const f = 0.9, ph = Math.sin(t * f * Math.PI * 2), on = seg(tl, 0.8, 1.6), heat = eio(seg(tl, d * 0.35, d * 0.9));
      let s = '';
      // field plates top and bottom with + / - swapping
      const top = ph > 0 ? '+' : '−', bot = ph > 0 ? '−' : '+';
      s += `<rect x="260" y="10" width="1240" height="40" rx="14" fill="${ph > 0 ? '#FF6B5E' : '#5E8BFF'}" stroke="${INK}" stroke-width="6" opacity="${0.4 + 0.6 * on}"/><rect x="260" y="550" width="1240" height="40" rx="14" fill="${ph > 0 ? '#5E8BFF' : '#FF6B5E'}" stroke="${INK}" stroke-width="6" opacity="${0.4 + 0.6 * on}"/>`;
      for (let i = 0; i < 8; i++) s += `<text x="${330 + i * 160}" y="44" text-anchor="middle" font-weight="900" font-size="40" fill="#FFF">${top}</text><text x="${330 + i * 160}" y="584" text-anchor="middle" font-weight="900" font-size="40" fill="#FFF">${bot}</text>`;
      // field arrows
      for (let i = 0; i < 5; i++) {
        const x = 170 + i * 0, y = 0;
      }
      const arr = (x) => { const dir = ph > 0 ? 1 : -1, len = 120 * Math.abs(ph) * on; return `<path d="M${x},${300 - dir * len / 2} L${x},${300 + dir * len / 2}" stroke="#FFC93C" stroke-width="12" stroke-linecap="round"/><path d="M${x - 18},${300 + dir * (len / 2 - 22)} L${x},${300 + dir * len / 2} L${x + 18},${300 + dir * (len / 2 - 22)}" fill="none" stroke="#FFC93C" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="${len > 30 ? 1 : 0}"/>`; };
      s += arr(150) + arr(1610);
      // 4 x 7 molecules; each lags a little behind the field, with jitter that grows with heat
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
        const i = r * 7 + c, x = 400 + c * 160 + 24 * Math.sin(t * (2 + 6 * heat) + i), y = 140 + r * 110 + 18 * Math.cos(t * (2.3 + 6 * heat) + i * 1.3);
        const target = ph > 0 ? 90 : -90, lag = Math.sin(t * f * Math.PI * 2 - 0.6 - rnd(i) * 0.5);
        const ang = on > 0 ? lerp(rnd(i) * 360, (lag > 0 ? 90 : -90) + 30 * lag, on) + (rnd(i + 3) - 0.5) * 50 * heat : rnd(i) * 360;
        s += h2o(x, y, 30, ang, { heat: heat * (0.6 + 0.4 * rnd(i + 5)) });
        if (heat > 0.4 && rnd(i + Math.floor(t * 6)) > 0.93) s += `<g transform="translate(${x + 60} ${y})">${MK.sparkle(0, 0, 0.7, t, i)}</g>`;
      }
      s += lab(880, -40 + 0, p.field_label || 'electric field flips', on, '#B45309', 30).replace('translate(880 -40)', 'translate(1640 120)');
      if (p.note) s += lab(880, 300, p.note, seg(tl, d * 0.6, d * 0.6 + 0.5), '#D7301E', 36);
      return { bg: p.bg || 'micro', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_depth
  // Side cut of a thick dish: waves only reach the outer layer, which heats; the heat then crawls inward slowly.
  T.mw_depth = {
    custom: true,
    desc: 'Microwave: cross-section of food; waves heat only the outer layer, then heat crawls inward.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', depth_label: 'text', inner_label: 'text' },
    draw(p, tl, d, t, L) {
      const X0 = 420, X1 = 1340, Y0 = 170, Y1 = 520, band = 70;
      const heatOuter = eo(seg(tl, 0.8, d * 0.45)), crawl = eio(seg(tl, d * 0.45, d * 0.95));
      let s = `<rect x="${X0 - 40}" y="${Y1}" width="${X1 - X0 + 80}" height="44" rx="14" fill="${lg('#FFFFFF', '#C9D2DD')}" stroke="#5B6470" stroke-width="6"/>`;
      // the food block drawn as columns of heat colour: hot at the surfaces, cool inside
      const cols = 46, rows = 18, cw = (X1 - X0) / cols, rh = (Y1 - Y0) / rows;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const x = X0 + i * cw, y = Y0 + j * rh;
        const dist = Math.min(x - X0 + cw / 2, X1 - x - cw / 2, y - Y0 + rh / 2);   // distance to the exposed surfaces (not the plate)
        const h = heatOuter * Math.exp(-dist / band) * 1.0 + crawl * 0.55 * Math.exp(-dist / (band * 2.6));
        s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(cw + 0.6).toFixed(1)}" height="${(rh + 0.6).toFixed(1)}" fill="${heatCol(0.1 + 0.9 * clamp(h))}"/>`;
      }
      s += `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" rx="10" fill="none" stroke="${INK}" stroke-width="8"/>`;
      // incoming waves from top and sides, fading out within the band
      const on = seg(tl, 0.3, 1.0);
      for (let i = 0; i < 6; i++) {
        const x = X0 + 80 + i * 150;
        s += `<g opacity="${on}">${wave(x, Y0 - 150, x, Y0 - 6, 10, 46, t + i * 0.3, '#FF4FA3', 6)}${wave(x, Y0 - 6, x, Y0 + band, 10 * 0.5, 46, t + i * 0.3, '#FF4FA3', 4, 0.5)}</g>`;
      }
      [Y0 + 70, Y0 + 210].forEach((y, i) => {
        s += `<g opacity="${on}">${wave(X0 - 170, y, X0 - 6, y, 10, 46, t + i, '#FF4FA3', 6)}${wave(X0 - 6, y, X0 + band, y, 5, 46, t + i, '#FF4FA3', 4, 0.5)}${wave(X1 + 170, y, X1 + 6, y, 10, 46, t + i, '#FF4FA3', 6)}${wave(X1 + 6, y, X1 - band, y, 5, 46, t + i, '#FF4FA3', 4, 0.5)}</g>`;
      });
      // depth bracket
      const bk = seg(tl, 1.4, 2.0);
      if (bk > 0) s += `<g opacity="${bk}"><path d="M${X1 + 30},${Y0} h20 v${band} h-20" fill="none" stroke="${INK}" stroke-width="6"/></g>` + lab(X1 + 200, Y0 + band / 2 + 60, p.depth_label || 'outer layer', bk, '#D7301E', 30);
      // heat crawling inward: arrows
      if (crawl > 0) for (let i = 0; i < 4; i++) {
        const q = (t * 0.4 + i / 4) % 1, x = lerp(X0 + band, (X0 + X1) / 2 - 60, q);
        s += `<path d="M${x},${Y0 + 230} l40,0 m-14,-14 l14,14 l-14,14" fill="none" stroke="#FFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="${crawl * (1 - q)}"/>`;
        const x2 = lerp(X1 - band, (X0 + X1) / 2 + 60, q);
        s += `<path d="M${x2},${Y0 + 230} l-40,0 m14,-14 l-14,14 l14,14" fill="none" stroke="#FFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="${crawl * (1 - q)}"/>`;
      }
      s += lab((X0 + X1) / 2, Y0 + 300, p.inner_label || 'heated by conduction', seg(tl, d * 0.55, d * 0.55 + 0.5), '#2F6FD9', 30);
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_standing
  // Top view of the oven floor: waves add up into a fixed pattern of hot and cold spots.
  // Phase 1: a row of marshmallows (no turntable) melts only at the hot spots, spaced half a wavelength.
  // Phase 2: the turntable carries the food through the spots.
  T.mw_standing = {
    custom: true,
    desc: 'Microwave: top view of standing-wave hot spots; marshmallows melt in spots; turntable evens it out.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', spacing_text: 'text', mode: 'text' },
    draw(p, tl, d, t, L) {
      const turn = p.mode === 'turntable';
      const X0 = 330, Y0 = 40, W = 1100, H = 520, sp = 180;   // sp = distance between hot spots on screen
      let s = `<rect x="${X0 - 20}" y="${Y0 - 20}" width="${W + 40}" height="${H + 40}" rx="30" fill="#5B6470" stroke="#2E343C" stroke-width="10"/><rect x="${X0}" y="${Y0}" width="${W}" height="${H}" rx="18" fill="#3A4048"/>`;
      // the hot-spot map (pulsing)
      const show = seg(tl, 0.4, 1.4), pul = 0.85 + 0.15 * Math.sin(t * 5);
      const hot = [];
      const stir = p.mode === 'stirrer', drift = stir ? t * 60 : 0;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) hot.push([X0 + 100 + ((i * sp + (j % 2) * sp / 2 + drift * (j % 2 ? -1 : 1)) % (W - 120) + W - 120) % (W - 120), Y0 + 100 + j * 160 + (stir ? 30 * Math.sin(t * 1.3 + i) : 0)]);
      s += hot.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${80 * pul}" fill="url(#mwHot)" opacity="${show * 0.9}"/>`).join('');
      MK.DEFS.mwHot = `<radialGradient id="mwHot"><stop offset="0" stop-color="#FF3B30" stop-opacity="1"/><stop offset="0.5" stop-color="#FF9F1C" stop-opacity="0.6"/><stop offset="1" stop-color="#FF9F1C" stop-opacity="0"/></radialGradient>`;
      if (stir) {
        const cx = X0 + W / 2, cy = Y0 + H / 2;
        s += `<g transform="translate(${cx} ${cy}) rotate(${t * 220})" opacity="0.9">${[0, 1, 2, 3].map(i => `<path transform="rotate(${i * 90})" d="M0,0 C40,-30 150,-40 190,-10 C150,20 40,20 0,0 Z" fill="${lg('#DDE3E8', '#9AA3AE')}" stroke="#3E4650" stroke-width="6"/>`).join('')}<circle r="26" fill="#3E4650"/></g>`;
        s += lab(cx, Y0 + H - 70, 'stirrer: spinning metal blades', seg(tl, 0.8, 1.3), '#B45309', 28);
      } else if (!turn) {
        // a row of marshmallows (turntable removed): the ones sitting on hot spots puff up and melt first
        const by = Y0 + 100, melt = seg(tl, d * 0.3, d * 0.6);
        const hx = hot.filter(([, y]) => y === by).map(([x]) => x);
        for (let i = 0; i < 16; i++) {
          const x = X0 + 50 + i * 66, near = Math.min(...hx.map(h => Math.abs(h - x)));
          const m = clamp(melt * 1.4 - near / 120) * (near < 50 ? 1 : 0.25);
          const puff = 1 + 0.7 * eo(m), sag = 6 * m;
          s += `<g transform="translate(${x} ${by + sag})" filter="url(#soft)"><ellipse cx="0" cy="18" rx="${28 * puff}" ry="${12 * puff}" fill="${m > 0.4 ? '#C98A4A' : '#E8E2D8'}"/><rect x="${-28 * puff}" y="${-30 * puff + sag * 0.5}" width="${56 * puff}" height="${48 * puff - sag * 0.5}" rx="14" fill="${m > 0.4 ? rg('#FFE9C2', '#E9B070', '#B87434') : rg('#FFFFFF', '#FBF7F0', '#E6DED0')}" stroke="#9A8F80" stroke-width="4"/><ellipse cx="0" cy="${-30 * puff + sag * 0.5}" rx="${28 * puff}" ry="${10 * puff}" fill="#FFFFFF" stroke="#9A8F80" stroke-width="4"/></g>`;
        }
        // ruler between two melted spots
        const rk = seg(tl, d * 0.62, d * 0.62 + 0.6);
        if (rk > 0) {
          const xa = X0 + 100 + sp, xb = xa + sp * eo(rk);
          s += `<g><path d="M${xa},${by + 80} L${xb},${by + 80}" stroke="#FFE45C" stroke-width="8"/><path d="M${xa},${by + 60} v40 M${xb},${by + 60} v40" stroke="#FFE45C" stroke-width="8"/></g>`;
          s += lab((xa + xa + sp) / 2, by + 140, p.spacing_text || 'half a wavelength', rk, '#B45309', 30);
        }
      } else {
        // turntable: food disc rotates through the spots; its heat evens out over time
        const ang = t * 35, cx = X0 + W / 2, cy = Y0 + H / 2;
        s += `<circle cx="${cx}" cy="${cy}" r="240" fill="#E9F3FA" fill-opacity="0.25" stroke="#BFD4E4" stroke-width="7"/>`;
        const even = seg(tl, 0.5, d * 0.9);
        s += `<g transform="rotate(${ang} ${cx} ${cy})">`;
        for (let i = 0; i < 40; i++) {
          const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 9)) * 180, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          s += `<circle cx="${x}" cy="${y}" r="34" fill="${heatCol(lerp(rnd(i + 2), 0.75, even))}" opacity="0.9"/>`;
        }
        s += `<circle cx="${cx}" cy="${cy}" r="200" fill="none" stroke="#FFF" stroke-width="6" stroke-dasharray="20 14"/></g>`;
        s += `<path d="M${cx + 270},${cy - 60} a280,280 0 0 1 0,120" fill="none" stroke="#FFE45C" stroke-width="10" stroke-linecap="round"/><path d="M${cx + 250},${cy + 50} l22,14 l10,-24" fill="none" stroke="#FFE45C" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      s += lab(X0 + W + 170, Y0 + 60, 'hot spot', show, '#D7301E', 28) + lab(X0 + W + 170, Y0 + 160, 'cold spot', show, '#2F6FD9', 28);
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_ice
  // Left: ice, molecules locked in a lattice barely turn. Right: liquid water, molecules spin freely and heat.
  // Then a frozen block with one thawed pocket that runs away hotter and hotter.
  T.mw_ice = {
    custom: true,
    desc: 'Microwave: ice molecules locked (little heating) vs liquid water spinning (heats); a thawed pocket runs away.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', ice_text: 'text', water_text: 'text', runaway: 'bool' },
    draw(p, tl, d, t, L) {
      let s = '';
      const ph = Math.sin(t * 0.9 * Math.PI * 2);
      if (!p.runaway) {
        [0, 1].forEach(side => {
          const x0 = side ? 920 : 80, w = 760;
          s += MK.card(x0, 20, w, 540);
          const heat = side ? eio(seg(tl, d * 0.3, d * 0.9)) : 0.08 * seg(tl, d * 0.3, d * 0.9);
          for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
            const i = r * 5 + c;
            const x = x0 + 110 + c * 135 + (r % 2) * 60 + (side ? 18 * Math.sin(t * 4 + i) : 2 * Math.sin(t * 9 + i));
            const y = 150 + r * 130 + (side ? 16 * Math.cos(t * 4.4 + i) : 2 * Math.cos(t * 9 + i));
            const ang = side ? (ph > 0 ? 90 : -90) + 40 * Math.sin(t * 3 + i) : 30 + (i % 2) * 120 + 6 * ph;
            if (!side && c < 4) s += `<line x1="${x + 30}" y1="${y}" x2="${x + 105}" y2="${y}" stroke="#7FB8E0" stroke-width="5" stroke-dasharray="6 8"/>`;
            if (!side && r < 2) s += `<line x1="${x + 10}" y1="${y + 30}" x2="${x + 50}" y2="${y + 100}" stroke="#7FB8E0" stroke-width="5" stroke-dasharray="6 8"/>`;
            s += h2o(x, y, 26, ang, { heat });
          }
          s += lab(x0 + w / 2, 520, side ? (p.water_text || 'liquid water: spins') : (p.ice_text || 'ice: locked in place'), seg(tl, 0.4 + side * 0.8, 0.9 + side * 0.8), side ? '#D7301E' : '#2F6FD9', 30);
        });
      } else {
        // a frozen block: one pocket thaws, absorbs more, gets hotter, and spreads a little
        const X0 = 480, Y0 = 80, W = 800, H = 420;
        s += `<g filter="url(#shadow)"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}" rx="40" fill="${rg('#F4FBFF', '#CFE9FA', '#9CCBEA')}" stroke="#5E9FCF" stroke-width="10"/></g>`;
        for (let i = 0; i < 14; i++) s += `<path transform="translate(${X0 + 60 + rnd(i) * (W - 120)} ${Y0 + 50 + rnd(i + 5) * (H - 100)}) rotate(${rnd(i + 2) * 60})" d="M-20,0 h40 M-10,-17 l20,34 M10,-17 l-20,34" stroke="#FFF" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`;
        const g = eio(seg(tl, 0.6, d * 0.9)), px = X0 + 260, py = Y0 + 220;
        s += `<circle cx="${px}" cy="${py}" r="${(40 + 90 * g) * 1.6}" fill="url(#mwHot)" opacity="${0.6 * g}"/><circle cx="${px}" cy="${py}" r="${40 + 90 * g}" fill="${heatCol(0.5 + 0.5 * g)}" opacity="0.92"/><circle cx="${px}" cy="${py}" r="${40 + 90 * g}" fill="none" stroke="#B4501F" stroke-width="6"/>`;
        for (let i = 0; i < 4; i++) s += steamWisp(px - 40 + i * 28, py - 50 - 80 * g, t, i, g);
        for (let i = 0; i < 6; i++) { const a = i + t * 0.8; s += wave(px + Math.cos(a) * 330, py + Math.sin(a) * 230, px + Math.cos(a) * (60 + 90 * g), py + Math.sin(a) * (60 + 90 * g), 8, 40, t + i, '#FF4FA3', 5, 0.8); }
        s += lab(px, py + 190, p.ice_text || 'thawed spot heats faster', seg(tl, 1, 1.5), '#D7301E', 30) + lab(X0 + W - 170, Y0 + 80, p.water_text || 'still frozen', seg(tl, 1.6, 2.1), '#2F6FD9', 30);
      }
      return { bg: p.bg || 'micro', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_door
  // Close-up of the door: a metal mesh with small holes. Light gets through; the much longer microwaves bounce back.
  T.mw_door = {
    custom: true,
    desc: 'Microwave: close-up of the door mesh; light passes through the small holes, microwaves bounce back.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', hole_label: 'text', wave_label: 'text' },
    draw(p, tl, d, t, L) {
      const MX = 880;
      let s = `<rect x="${MX - 40}" y="0" width="80" height="600" fill="#3E4650"/>`;
      for (let i = 0; i < 20; i++) s += `<rect x="${MX - 18}" y="${12 + i * 30}" width="36" height="18" rx="6" fill="#1A1E23"/>`;
      // light: thin yellow rays that pass through
      const lk = seg(tl, 0.5, 1.2);
      for (let i = 0; i < 6; i++) {
        const y = 80 + i * 90, q = (t * 0.6 + i / 6) % 1;
        s += `<line x1="${200}" y1="${y}" x2="${1600}" y2="${y}" stroke="#FFE45C" stroke-width="10" stroke-linecap="round" opacity="${0.45 * lk}"/>`;
        s += `<circle cx="${lerp(200, 1600, q)}" cy="${y}" r="16" fill="#FFF6B0" stroke="#E0A93A" stroke-width="4" opacity="${lk}"/>`;
      }
      // microwaves: big pink waves from the left that hit the mesh and reflect back
      const wk = seg(tl, d * 0.3, d * 0.3 + 0.8);
      [170, 430].forEach((y, i) => {
        s += wave(160, y, MX - 46, y, 40, 300, t + i, '#FF4FA3', 10, wk);
        const q = (t * 0.5 + i * 0.5) % 1;
        s += `<g opacity="${wk * (1 - q)}"><path d="M${MX - 60 - q * 400},${y - 60} l-30,60 l30,60" fill="none" stroke="#FF4FA3" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      });
      s += lab(1300, 560, p.hole_label || 'tiny holes: light gets out', lk, '#B45309', 30);
      s += lab(480, 560, p.wave_label || 'microwaves: too big to pass', wk, '#D7301E', 30);
      s += `<text x="230" y="40" font-weight="900" font-size="30" fill="#FFF" stroke="${INK}" stroke-width="6" paint-order="stroke">INSIDE</text><text x="1500" y="40" font-weight="900" font-size="30" fill="#FFF" stroke="${INK}" stroke-width="6" paint-order="stroke">OUTSIDE</text>`;
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };
  // ================================================================ number scenes drawn for the topic
  const big = (x, y, text, size = 96, col = '#FF8A1F') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" stroke="${INK}" stroke-width="${size / 9}" paint-order="stroke" data-k="widget">${esc(text)}</text>`;
  const small = (x, y, text, size = 32, col = '#5B4A40') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const countTo = (v, k, dec) => MK.num(lerp(0, v, eo(k)), dec);

  // ---------------------------------------------------------------- mw_freq
  // An oscilloscope: the field arrow flips up and down while the trace scrolls; a counter runs.
  T.mw_freq = {
    custom: true,
    desc: 'Microwave: oscilloscope of the field flipping, with the frequency counting up.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', value: 'num', unit: 'text', label: 'text' },
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.4, d * 0.6), f = 0.8 + 2.2 * eo(k);   // the trace speeds up as the number grows
      let s = MK.card(60, 30, 1060, 540, '', '#12202B');
      for (let i = 0; i <= 10; i++) s += `<line x1="${90 + i * 100}" y1="60" x2="${90 + i * 100}" y2="540" stroke="#2E4A5C" stroke-width="2"/>`;
      for (let j = 0; j <= 4; j++) s += `<line x1="90" y1="${60 + j * 120}" x2="1090" y2="${60 + j * 120}" stroke="#2E4A5C" stroke-width="2"/>`;
      let dd = '';
      for (let x = 0; x <= 1000; x += 5) dd += (x ? 'L' : 'M') + (90 + x) + ',' + (300 - 190 * Math.sin(x / 1000 * 2 * Math.PI * (2 + 6 * eo(k)) - t * f * 6)).toFixed(1);
      s += `<path d="${dd}" fill="none" stroke="#5CFFDB" stroke-width="8" stroke-linejoin="round"/><path d="${dd}" fill="none" stroke="#5CFFDB" stroke-width="22" opacity="0.15"/>`;
      // big flipping arrow
      const ph = Math.sin(t * f * 6), len = 200 * ph;
      s += `<g transform="translate(1290 300)"><circle r="230" fill="url(#burst)" opacity="0.6"/><path d="M0,${-len} L0,${len}" stroke="#FFC93C" stroke-width="22" stroke-linecap="round"/>
        <path d="M-36,${len - Math.sign(len) * 40} L0,${len} L36,${len - Math.sign(len) * 40}" fill="none" stroke="#FFC93C" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" opacity="${Math.abs(len) > 50 ? 1 : 0}"/></g>`;
      s += big(1470, 160, countTo(p.value, k, (String(p.value).split('.')[1] || '').length) + ' ' + (p.unit || ''), 84) + small(1470, 215, p.label || '');
      s += lab(1470, 520, 'field flips direction', seg(tl, 1, 1.5), '#B45309', 30);
      return { bg: p.bg || 'lab', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_wavelength
  // A wave is drawn along a ruler; a bracket marks one full wavelength and the number counts to it.
  T.mw_wavelength = {
    custom: true,
    desc: 'Microwave: one wave laid along a ruler with a bracket marking a wavelength.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', value: 'num', unit: 'text', label: 'text', half: 'bool' },
    draw(p, tl, d, t, L) {
      const X0 = 160, cm = 100, wl = 12.2 * cm;   // 1 cm = 100 px on screen... too big; scale down
      const sc = 1300 / (13 * cm), px = v => X0 + v * cm * sc;
      let s = `<rect x="${X0 - 30}" y="400" width="${13 * cm * sc + 60}" height="90" rx="14" fill="${lg('#FFE9A8', '#F2C45A')}" stroke="${INK}" stroke-width="6"/>`;
      for (let i = 0; i <= 130; i++) { const x = px(i / 10); s += `<line x1="${x}" y1="400" x2="${x}" y2="${400 + (i % 10 ? (i % 5 ? 18 : 30) : 44)}" stroke="${INK}" stroke-width="${i % 10 ? 2 : 4}"/>`; if (i % 10 === 0) s += `<text x="${x}" y="476" text-anchor="middle" font-weight="800" font-size="24" fill="${INK}">${i / 10}</text>`; }
      // the wave grows in from the left
      const g = eo(seg(tl, 0.4, 1.8)), W = 12.2 * g;
      let dd = '';
      for (let v = 0; v <= W; v += 0.05) dd += (v ? 'L' : 'M') + px(v).toFixed(1) + ',' + (230 - 130 * Math.sin(2 * Math.PI * v / 12.2 - t * 2.2)).toFixed(1);
      s += `<path d="${dd}" fill="none" stroke="#FF4FA3" stroke-width="12" stroke-linecap="round"/>`;
      // a dot rides the wave so it never sits still
      const q = (t * 0.25) % 1, v = 12.2 * q * g;
      s += `<circle cx="${px(v)}" cy="${230 - 130 * Math.sin(2 * Math.PI * v / 12.2 - t * 2.2)}" r="18" fill="#FFF" stroke="#FF4FA3" stroke-width="6"/>`;
      const bk = seg(tl, 1.8, 2.6), end = p.half ? 6.1 : 12.2;
      if (bk > 0) {
        const x1 = px(end * eo(bk));
        s += `<path d="M${px(0)},80 v-30 H${x1} v30" fill="none" stroke="${INK}" stroke-width="7"/>`;
        if (p.half) s += `<circle cx="${px(3.05)}" cy="100" r="${70 * eb(bk)}" fill="url(#mwHot)"/><circle cx="${px(9.15)}" cy="360" r="${70 * eb(bk)}" fill="url(#mwHot)"/>`;
      }
      s += big(1560, 230, countTo(p.value, seg(tl, 1.8, 3.2), 1) + ' ' + (p.unit || 'cm'), 90) + small(1560, 290, p.label || '');
      return { bg: p.bg || 'lab', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_light
  // The kitchen experiment as a sum: gap x 2 = wavelength, x frequency = speed of light.
  T.mw_light = {
    custom: true,
    desc: 'Microwave: marshmallow gap x 2 x frequency builds up to the speed of light.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', gap: 'text', wl: 'text', freq: 'text', result: 'text' },
    draw(p, tl, d, t, L) {
      const st = Math.max(0.9, (d - 1.5) / 4);
      const parts = [[p.gap || '6.1 cm', 'gap'], ['× 2', ''], [p.wl || '12.2 cm', 'wavelength'], ['×', ''], [p.freq || '2.45 GHz', 'frequency']];
      let s = '', x = 120;
      const ws = [300, 120, 330, 80, 360];
      parts.forEach(([txt, sub], i) => {
        const k = eb(seg(tl, 0.4 + i * st * 0.55, 0.9 + i * st * 0.55));
        if (k > 0) {
          const cx = x + ws[i] / 2;
          s += `<g transform="translate(${cx} ${200 + bob(t, 6, 2, i)}) scale(${k})">${sub ? MK.card(-ws[i] / 2 + 6, -90, ws[i] - 12, 170) : ''}${big(0, 10, txt, sub ? 54 : 70, sub ? '#FF8A1F' : '#FFF')}${sub ? small(0, 62, sub, 26) : ''}</g>`;
        }
        x += ws[i] + 20;
      });
      // marshmallow pair with the gap
      const mk = seg(tl, 0.2, 0.8);
      [0, 1].forEach(j => { s += `<g transform="translate(${180 + j * 180} 460) scale(${eb(mk)})" filter="url(#soft)"><rect x="-40" y="-36" width="80" height="66" rx="18" fill="${rg('#FFE9C2', '#E9B070', '#B87434')}" stroke="#8C5A2E" stroke-width="5"/><ellipse cy="-36" rx="40" ry="13" fill="#FFF3DE" stroke="#8C5A2E" stroke-width="5"/></g>`; });
      s += `<path d="M180,540 H360" stroke="${INK}" stroke-width="6" opacity="${mk}"/><path d="M180,525 v30 M360,525 v30" stroke="${INK}" stroke-width="6" opacity="${mk}"/>`;
      const rk = eb(seg(tl, 0.4 + 4.6 * st * 0.55, 1.0 + 4.6 * st * 0.55));
      if (rk > 0) {
        s += `<g transform="translate(1100 460) scale(${rk})"><rect x="-430" y="-70" width="860" height="140" rx="70" fill="${lg('#FFF6B0', '#FFD23F')}" stroke="${INK}" stroke-width="7"/>${big(0, 24, p.result || '≈ the speed of light', 60, '#FF5F1F')}</g>`;
        for (let i = 0; i < 8; i++) { const a = i * 0.8 + t * 0.5; s += MK.sparkle(1100 + Math.cos(a) * 480, 460 + Math.sin(a) * 110, 1, t, i); }
      }
      return { bg: p.bg || 'lab', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_power
  // Two magnetrons: HIGH stays on; LOW blinks on and off. Bars show the on/off pattern over time.
  T.mw_power = {
    custom: true,
    desc: 'Microwave: full power vs low power; low just cycles the magnetron on and off.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', value: 'num', unit: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      const rows = [['HIGH', 1], ['LOW', 0.35]];
      rows.forEach(([name, duty], r) => {
        const y = 150 + r * 260, period = 2.2, on = duty === 1 || ((t % period) / period) < duty;
        s += MK.card(60, y - 110, 1640, 220);
        s += `<text x="160" y="${y + 14}" text-anchor="middle" font-weight="900" font-size="48" fill="${INK}" data-k="label">${name}</text>`;
        s += `<g transform="translate(330 ${y})"><rect x="-70" y="-60" width="140" height="120" rx="18" fill="${lg('#9AA3AE', '#6B747F')}" stroke="#3E4650" stroke-width="7"/><circle r="38" fill="#E0A93A" stroke="#7A5210" stroke-width="6"/><circle r="${on ? 22 + 5 * Math.sin(t * 25) : 8}" fill="${on ? '#FFE45C' : '#7A5210'}"/></g>`;
        if (on) s += wave(420, y, 760, y, 22, 80, t, '#FF4FA3', 8);
        // timeline strip: on blocks scroll left
        const X0 = 820, Wd = 820;
        s += `<rect x="${X0}" y="${y - 30}" width="${Wd}" height="60" rx="10" fill="#EEF1F4" stroke="#9AA3AE" stroke-width="4"/>`;
        for (let i = -1; i < 6; i++) {
          const x = X0 + ((i * period * 80 - t * 80) % (Wd + period * 80) + Wd + period * 80) % (Wd + period * 80) - period * 80;
          const w = duty * period * 80;
          const xa = Math.max(X0, x), xb = Math.min(X0 + Wd, x + w);
          if (xb > xa) s += `<rect x="${xa}" y="${y - 26}" width="${xb - xa}" height="52" rx="8" fill="#FF8A1F"/>`;
        }
        s += small(X0 + Wd / 2, y + 74, duty === 1 ? 'on the whole time' : 'on, off, on, off', 28);
      });
      s += big(1510, -8 + 0, '', 10);
      const k = seg(tl, 0.3, d * 0.5);
      s += `<g transform="translate(880 30)">${big(0, 0, '600 – ' + MK.num(Math.round(lerp(600, p.value || 1200, eo(k)))) + ' ' + (p.unit || 'W'), 64)}</g>`;
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_leak
  // A probe held 5 cm from the door; a meter needle stays low, far under the red limit line.
  T.mw_leak = {
    custom: true,
    desc: 'Microwave: a leak meter 5 cm from the door, needle under the legal limit; door opens and power cuts.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', limit: 'text', distance: 'text' },
    draw(p, tl, d, t, L) {
      const open = seg(tl, d * 0.65, d * 0.75);
      let s = `<g transform="translate(470 300) scale(1.45)">${ovenFront(t, { food: true, on: open < 0.5 ? 1 : 0, clock: open < 0.5 ? '2:41' : 'OPEN' })}</g>`;
      if (open > 0) s += `<g transform="translate(${470 - 377 + 26 * 1.45} 300)"><rect x="0" y="${-181}" width="${350 * 1.45}" height="${250 * 1.45}" rx="20" fill="${lg('#F4F6F8', '#C9D0D8')}" stroke="#3E4650" stroke-width="8" transform="skewY(${-18 * open}) scale(${1 - 0.6 * open} 1)" opacity="0.95"/></g>`;
      if (open < 0.5) { s += waveArcs(150, 128, 450, 280, t * 1.6, 1, 5, 'waLk'); }
      // probe on a stick, 5 cm from the glass
      const px = 900 + 6 * Math.sin(t * 1.5);
      s += `<path d="M${px},300 L${px + 260},300" stroke="#3E4650" stroke-width="16" stroke-linecap="round"/><circle cx="${px}" cy="300" r="26" fill="#FFC93C" stroke="${INK}" stroke-width="6"/>`;
      s += `<path d="M${px - 70},380 H${px - 4}" stroke="${INK}" stroke-width="5"/><path d="M${px - 70},368 v24 M${px - 4},368 v24" stroke="${INK}" stroke-width="5"/>` + small(px - 37, 430, p.distance || '5 cm', 30, INK);
      // meter
      const mx = 1420, my = 300, r = 170, limitA = 60, val = open < 0.5 ? 4 + 3 * Math.sin(t * 2) : -55;
      s += MK.card(mx - r - 40, my - r - 60, 2 * r + 80, 2 * r + 140) + `<path d="M${mx - r},${my} A${r},${r} 0 0 1 ${mx + r},${my}" fill="none" stroke="#DDE3E8" stroke-width="30"/>`;
      s += `<path d="M${mx + r * Math.cos(Math.PI - (90 + limitA) * Math.PI / 180)},${my - r * Math.sin(Math.PI - (90 + limitA) * Math.PI / 180)} A${r},${r} 0 0 1 ${mx + r},${my}" fill="none" stroke="#FF4B3E" stroke-width="30"/>`;
      const a = (90 - val - 90 + 90) * Math.PI / 180, na = Math.PI / 2 - (val - 0) * Math.PI / 180 * 0 - (-90 + 90) * 0;
      const ang = (-90 + (val + 60)) * Math.PI / 180;   // val -55..60 maps across the dial
      s += `<line x1="${mx}" y1="${my}" x2="${mx + Math.sin(ang) * r * 0.85}" y2="${my - Math.cos(ang) * r * 0.85}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="16" fill="${INK}"/>`;
      s += small(mx + 120, my - r - 10, p.limit || 'legal limit', 26, '#E0464E') + small(mx, my + 80, open < 0.5 ? 'leakage' : 'door open: power off', 30, INK);
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_radarange
  // The 1947 Radarange: a fridge-sized cabinet next to a person and a modern countertop oven; a scale reads its weight.
  T.mw_radarange = {
    custom: true,
    desc: 'Microwave: the 1947 Radarange cabinet beside a person and a modern oven, with a weighing scale.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', height: 'text', weight: 'num', unit: 'text' },
    draw(p, tl, d, t, L) {
      const floor = 560, H = 440;   // 1.8 m = 440 px
      const g = eb(seg(tl, 0.3, 1.0));
      let s = `<rect x="0" y="${floor}" width="1760" height="14" rx="7" fill="#9A6240" opacity="0.5"/>`;
      // the cabinet rises out of the floor
      s += `<g transform="translate(560 ${floor}) scale(1 ${g})" filter="url(#shadow)"><rect x="-150" y="${-H}" width="300" height="${H}" rx="16" fill="${lg('#C9D0D8', '#8E98A4')}" stroke="#3E4650" stroke-width="8"/>
        <rect x="-110" y="${-H + 60}" width="220" height="150" rx="10" fill="#2E343C" stroke="#3E4650" stroke-width="6"/><rect x="-100" y="${-H + 70}" width="200" height="130" rx="8" fill="${lg('#FFE9A8', '#FFC861')}" opacity="${0.4 + 0.3 * Math.sin(t * 3)}"/>
        ${[0, 1, 2, 3].map(i => `<circle cx="${-90 + i * 60}" cy="${-H + 250}" r="18" fill="#3E4650"/>`).join('')}
        ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="-120" y="${-H + 300 + i * 22}" width="240" height="10" rx="5" fill="#6B747F"/>`).join('')}
        <text x="0" y="${-H + 40}" text-anchor="middle" font-weight="900" font-size="30" fill="#3E4650">RADARANGE</text></g>`;
      s += waveArcs(560 - 100, floor - H * g + 70, 200, 130, t, g, 4, 'waRr');
      for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i / 5) % 1; s += `<circle cx="${500 + i * 30 + 30 * Math.sin(q * 5 + i)}" cy="${floor - H * g - 20 - q * 160}" r="${14 + 20 * q}" fill="#FFF" opacity="${0.7 * (1 - q) * g}"/>`; }
      // water pipes (it was water-cooled)
      s += `<path d="M710,${floor - 120} h80 v120" fill="none" stroke="#5E9FCF" stroke-width="14" stroke-linecap="round"/>`;
      for (let i = 0; i < 6; i++) { const q = (t * 1.1 + i / 6) % 1; s += `<circle cx="${710 + 80 * Math.min(1, q * 2)}" cy="${floor - 120 + 120 * Math.max(0, q * 2 - 1)}" r="7" fill="#BFE8FF"/>`; }
      // a person for scale
      const pk = seg(tl, 0.8, 1.4);
      if (pk > 0) s += `<g transform="translate(330 ${floor})" opacity="${pk}"><circle cy="${-H + 34}" r="34" fill="#C9A27A" stroke="${INK}" stroke-width="5"/><rect x="-46" y="${-H + 76}" width="92" height="190" rx="40" fill="#6B8FBF" stroke="${INK}" stroke-width="5"/><rect x="-40" y="${-H + 250}" width="34" height="${H - 250}" rx="14" fill="#3E4A5C"/><rect x="6" y="${-H + 250}" width="34" height="${H - 250}" rx="14" fill="#3E4A5C"/></g>`;
      // modern oven on a counter
      const mk = seg(tl, 1.3, 1.9);
      if (mk > 0) s += `<g opacity="${mk}"><rect x="880" y="${floor - 180}" width="300" height="180" fill="#D99C68" stroke="#9A6240" stroke-width="5"/><g transform="translate(1030 ${floor - 245}) scale(0.48)">${ovenFront(t, { food: true, on: 0, clock: '12:00' })}</g></g>`;
      // height bracket
      const hk = seg(tl, 1.6, 2.2);
      if (hk > 0) s += `<path d="M430,${floor} v${-H * hk} M415,${floor - H * hk} h30" stroke="${INK}" stroke-width="6"/>` + lab(330, floor - H - 40, p.height || '1.8 m', hk, INK, 30);
      // weighing scale
      const wk = seg(tl, 2.0, d * 0.7), kg = Math.round(lerp(0, p.weight || 340, eo(wk)));
      s += `<g transform="translate(1470 330)">${MK.card(-190, -200, 380, 400)}<circle cy="-20" r="120" fill="#FFF" stroke="${INK}" stroke-width="7"/>
        <line x1="0" y1="-20" x2="${Math.sin((-120 + 240 * eo(wk)) * Math.PI / 180) * 100}" y2="${-20 - Math.cos((-120 + 240 * eo(wk)) * Math.PI / 180) * 100}" stroke="#E0464E" stroke-width="9" stroke-linecap="round"/><circle cy="-20" r="12" fill="${INK}"/>
        ${big(0, 165, MK.num(kg) + ' ' + (p.unit || 'kg'), 64)}</g>`;
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_polar
  // One big water molecule spins hard with the field; a long fat molecule barely twitches. Heat bars fill.
  T.mw_polar = {
    custom: true,
    desc: 'Microwave: a water molecule spins with the field while a fat molecule barely moves; heat bars.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const ph = Math.sin(t * 0.9 * Math.PI * 2), on = seg(tl, 0.5, 1.2);
      let s = MK.card(60, 20, 780, 540) + MK.card(920, 20, 780, 540);
      s += h2o(450, 260, 80, (ph > 0 ? 90 : -90) * on + 20 * Math.sin(t * 7) * on, { heat: eio(seg(tl, 1, d * 0.8)) });
      // fat: a zigzag carbon chain with a head; tilts only a little
      const tilt = 8 * ph * on;
      let chain = '';
      for (let i = 0; i < 12; i++) chain += `<circle cx="${-300 + i * 55}" cy="${i % 2 ? 22 : -22}" r="22" fill="${rg('#9AA3AE', '#5B6470', '#3E4650')}" stroke="#2E343C" stroke-width="4"/>`;
      s += `<g transform="translate(1310 260) rotate(${tilt})"><path d="${Array.from({ length: 12 }, (_, i) => (i ? 'L' : 'M') + (-300 + i * 55) + ',' + (i % 2 ? 22 : -22)).join('')}" fill="none" stroke="#2E343C" stroke-width="10"/>${chain}<circle cx="-330" cy="-10" r="34" fill="${rg('#FF9C9C', '#E5484D', '#A8262B')}" stroke="#7A1C20" stroke-width="5"/></g>`;
      [[450, eio(seg(tl, 1, d * 0.8))], [1310, 0.25 * eio(seg(tl, 1, d * 0.8))]].forEach(([x, h]) => {
        s += `<rect x="${x - 200}" y="420" width="400" height="40" rx="20" fill="#EEF1F4" stroke="${INK}" stroke-width="5"/><rect x="${x - 196}" y="424" width="${392 * h}" height="32" rx="16" fill="${heatCol(0.4 + 0.6 * h)}"/>`;
      });
      s += lab(450, 510, p.a || 'water: spins hard', seg(tl, 0.8, 1.3), '#D7301E', 30) + lab(1310, 510, p.b || 'fat: barely turns', seg(tl, 1.4, 1.9), '#5B6470', 30);
      return { bg: p.bg || 'micro', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_defrost
  // Two frozen blocks: full power cooks the edges while the core stays frozen; defrost pulses and heat evens out.
  T.mw_defrost = {
    custom: true,
    desc: 'Microwave: full power vs defrost on two frozen blocks; heat maps evolve differently.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.6, d * 0.85);
      let s = '';
      [0, 1].forEach(side => {
        const X0 = side ? 1000 : 160, Y0 = 100, W = 600, H = 340, cols = 30, rows = 17;
        const pulse = side ? (((t % 2) / 2) < 0.4 ? 1 : 0) : 1;
        s += `<g transform="translate(${X0 + W / 2} ${Y0 - 50})"><circle r="22" fill="${pulse ? '#FFE45C' : '#7A5210'}" stroke="${INK}" stroke-width="5"/></g>` + small(X0 + W / 2 + 120, Y0 - 40, pulse ? 'power ON' : 'power off', 26, INK);
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const x = X0 + i * W / cols, y = Y0 + j * H / rows;
          const dist = Math.min(i + 0.5, cols - i - 0.5, j + 0.5, rows - j - 0.5) / 8.5;
          const h = side ? 0.1 + 0.42 * k * (1 - 0.35 * dist) : 0.1 + k * (1.05 * Math.exp(-dist * 3.2)) ;
          s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(W / cols + 0.6).toFixed(1)}" height="${(H / rows + 0.6).toFixed(1)}" fill="${heatCol(h)}"/>`;
        }
        s += `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" rx="12" fill="none" stroke="${INK}" stroke-width="7"/>`;
        if (!side && k > 0.6) for (let i = 0; i < 4; i++) s += steamWisp(X0 + 40 + i * 170, Y0, t, i, (k - 0.6) * 2.5);
        s += lab(X0 + W / 2, Y0 + H + 70, side ? (p.b || 'defrost: on and off') : (p.a || 'full power'), seg(tl, 0.5 + side * 0.6, 1 + side * 0.6), side ? '#2FA36B' : '#D7301E', 32);
      });
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_spencer
  // 1945: a radar antenna hums, waves reach a candy bar in a shirt pocket, and the bar melts.
  T.mw_spencer = {
    custom: true,
    desc: 'Microwave: 1945 radar lab; waves from the radar melt a candy bar in a shirt pocket.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', year: 'text', label: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      // radar dish on a stand
      s += `<g transform="translate(330 330) rotate(${-15 + 5 * Math.sin(t)})"><path d="M-160,-150 Q40,0 -160,150" fill="${lg('#DDE3E8', '#9AA3AE')}" stroke="#3E4650" stroke-width="9"/><line x1="-120" y1="0" x2="40" y2="0" stroke="#3E4650" stroke-width="10"/><circle cx="40" cy="0" r="16" fill="#E0A93A" stroke="#7A5210" stroke-width="5"/></g>`;
      s += `<rect x="290" y="460" width="40" height="120" fill="#6B747F"/><rect x="220" y="570" width="180" height="20" rx="10" fill="#3E4650"/>`;
      const on = seg(tl, 0.5, 1.2);
      for (let i = 0; i < 3; i++) s += wave(400, 280 + i * 50, 1020, 260 + i * 40, 12, 70, t + i, '#FF4FA3', 6, 0.8 * on);
      // shirt with pocket and candy bar
      const melt = eio(seg(tl, d * 0.35, d * 0.8));
      s += `<g transform="translate(1260 330)"><path d="M-230,-230 L-90,-270 Q0,-220 90,-270 L230,-230 L270,-80 L170,-60 L170,270 L-170,270 L-170,-60 L-270,-80 Z" fill="${lg('#FFFFFF', '#DDE7EE')}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M-90,-270 L0,-160 L90,-270" fill="none" stroke="${INK}" stroke-width="7"/>${[0, 1, 2, 3].map(i => `<circle cx="0" cy="${-120 + i * 90}" r="10" fill="#9AA3AE"/>`).join('')}
        <rect x="-150" y="-70" width="${110}" height="${80 + 20 * melt}" rx="10" fill="#5E3A1E" stroke="#3A1B0C" stroke-width="5" transform="skewX(${8 * melt})"/>
        ${melt > 0.2 ? `<path d="M-140,${10 + 20 * melt} q10,${60 * melt} 20,${80 * melt} q10,-30 18,-20 q8,${50 * melt} 22,${40 * melt}" fill="#6B3A1E" stroke="#3A1B0C" stroke-width="4" opacity="${melt}"/>` : ''}
        <path d="M-160,-40 h130 v90 h-130 z" fill="${lg('#FFFFFF', '#DDE7EE')}" stroke="${INK}" stroke-width="6"/></g>`;
      s += lab(1260, 60, p.label || 'candy bar melts', seg(tl, d * 0.45, d * 0.45 + 0.5), '#B45309', 32);
      s += big(330, 90, p.year || '1945', 90);
      return { bg: p.bg || 'lab', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_superheat
  // A smooth mug of water sits calm past boiling; a spoon of sugar goes in and it erupts.
  T.mw_superheat = {
    custom: true,
    desc: 'Microwave: superheated water in a smooth mug stays calm, then erupts when disturbed.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', calm: 'text', burst: 'text' },
    draw(p, tl, d, t, L) {
      const tb = d * 0.55, b = seg(tl, tb, tb + 1.2), calm = tl < tb;
      const cx = 780, top = 210, bot = 520;
      let s = `<g filter="url(#shadow)"><path d="M${cx - 190},${top} L${cx - 170},${bot} Q${cx},${bot + 40} ${cx + 170},${bot} L${cx + 190},${top} Z" fill="${lg('#FFFFFF', '#DDE7EE')}" stroke="#5B6470" stroke-width="9"/>
        <path d="M${cx + 185},${top + 60} q110,10 90,120 q-20,80 -110,70" fill="none" stroke="#5B6470" stroke-width="22"/></g>`;
      const lvl = top + 50;
      s += `<path d="M${cx - 184},${lvl} L${cx - 170},${bot - 6} Q${cx},${bot + 30} ${cx + 170},${bot - 6} L${cx + 184},${lvl} Z" fill="${lg('#CDEBFF', '#6DB8F0')}" opacity="0.9"/>`;
      s += `<ellipse cx="${cx}" cy="${lvl}" rx="184" ry="16" fill="#E6F5FF" stroke="#6DB8F0" stroke-width="4"/>`;
      // the thermometer creeps just past 100
      const temp = calm ? lerp(20, 104, eo(seg(tl, 0.3, tb))) : 100;
      s += `<g transform="translate(260 120)">${MK.card(-80, -40, 160, 450)}<rect x="-18" y="0" width="36" height="320" rx="18" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="-9" y="${320 - 300 * temp / 110}" width="18" height="${300 * temp / 110 + 10}" rx="9" fill="#FF4B3E"/><line x1="-30" y1="${320 - 300 * 100 / 110}" x2="30" y2="${320 - 300 * 100 / 110}" stroke="#2F6FD9" stroke-width="5"/>${big(0, 400, Math.round(temp) + '°C', 48)}</g>`;
      if (calm) {
        s += waveArcs(cx - 360, top - 20, 720, bot - top + 60, t, 1, 5, 'waSh');
        const hk = temp / 104;
        for (let i = 0; i < 14; i++) { const jx = (10 + 14 * hk) * Math.sin(t * (9 + i) + i), jy = (10 + 14 * hk) * Math.cos(t * (11 + i) + 2 * i); s += `<circle cx="${cx - 130 + (i % 7) * 44 + jx}" cy="${lvl + 70 + Math.floor(i / 7) * 120 + jy}" r="14" fill="#5FA8E8" stroke="#2F6FD9" stroke-width="3"/>`; }
        s += lab(cx, 120, p.calm || 'no bubbles... yet', seg(tl, 1, 1.5), '#2F6FD9', 32);
        const sk = seg(tl, tb - 1, tb);
        if (sk > 0) s += `<g transform="translate(${cx + 40} ${lerp(-20, lvl - 20, eio(sk))}) rotate(-30)"><rect x="-12" y="-120" width="24" height="150" rx="12" fill="#B8C0C9" stroke="#5B6470" stroke-width="5"/><ellipse cx="0" cy="40" rx="34" ry="48" fill="#DDE3E8" stroke="#5B6470" stroke-width="5"/></g>`;
      } else {
        for (let i = 0; i < 26; i++) {
          const q = seg(tl, tb + i * 0.03, tb + 0.9 + i * 0.03), a = -Math.PI / 2 + (rnd(i) - 0.5) * 1.6;
          if (q > 0 && q < 1) s += `<circle cx="${cx + Math.cos(a) * 420 * q}" cy="${lvl + Math.sin(a) * 380 * q + 300 * q * q}" r="${18 * (1 - q) + 6}" fill="#9FD3FF" stroke="#2F7FC4" stroke-width="3" opacity="${1 - q}"/>`;
        }
        for (let i = 0; i < 12; i++) { const q = (t * 1.5 + i / 12) % 1; s += `<circle cx="${cx - 150 + rnd(i) * 300}" cy="${bot - 20 - q * (bot - lvl - 20)}" r="${8 + 10 * q}" fill="#FFF" opacity="0.8"/>`; }
        for (let i = 0; i < 5; i++) s += steamWisp(cx - 120 + i * 60, lvl - 20, t, i, 1);
        s += lab(cx, 120, p.burst || 'sudden boil!', eb(seg(tl, tb, tb + 0.4)), '#D7301E', 36);
      }
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_brown
  // Why no crust: a water-rich food is stuck near 100 °C; browning needs 140-165 °C.
  T.mw_brown = {
    custom: true,
    desc: 'Microwave: food temperature stuck near 100 C versus the 140-165 C browning zone.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', stuck: 'text', zone: 'text' },
    draw(p, tl, d, t, L) {
      const X = 620, Y0 = 60, Y1 = 520, v2y = v => Y1 - (v - 0) / 200 * (Y1 - Y0);
      let s = MK.card(X - 260, Y0 - 40, 520, Y1 - Y0 + 90);
      s += `<rect x="${X - 50}" y="${Y0}" width="100" height="${Y1 - Y0}" rx="50" fill="#FFF" stroke="${INK}" stroke-width="7"/>`;
      // browning zone band
      const zk = seg(tl, d * 0.45, d * 0.45 + 0.6);
      s += `<rect x="${X - 240}" y="${v2y(165)}" width="480" height="${v2y(140) - v2y(165)}" fill="#C98A4A" opacity="${0.35 * zk}"/>`;
      // mercury rises then sticks at 100 (the plateau wobbles a little)
      const tmp = Math.min(100, lerp(20, 130, eo(seg(tl, 0.3, d * 0.4)))) + (tl > d * 0.3 ? 1.2 * Math.sin(t * 6) : 0);
      s += `<rect x="${X - 30}" y="${v2y(tmp)}" width="60" height="${Y1 - v2y(tmp) - 10}" rx="30" fill="#FF4B3E"/>`;
      [0, 50, 100, 150, 200].forEach(v => { s += `<line x1="${X + 50}" y1="${v2y(v)}" x2="${X + 80}" y2="${v2y(v)}" stroke="${INK}" stroke-width="5"/><text x="${X + 92}" y="${v2y(v) + 10}" font-weight="900" font-size="28" fill="${INK}">${v}°</text>`; });
      s += lab(X - 400, v2y(100), p.stuck || 'stuck near 100 °C', seg(tl, d * 0.3, d * 0.3 + 0.5), '#D7301E', 30);
      s += lab(X + 420, v2y(152), p.zone || 'browning: 140–165 °C', zk, '#8C5A2E', 30);
      // two pieces of bread: microwave pale vs toasted
      const bk = seg(tl, d * 0.6, d * 0.6 + 0.6);
      if (bk > 0) [0, 1].forEach(i => { s += `<g transform="translate(${1250 + i * 260} 440) scale(${eb(bk)})" filter="url(#soft)"><path d="M-90,60 L-90,-40 Q-100,-100 -40,-100 Q0,-130 40,-100 Q100,-100 90,-40 L90,60 Z" fill="${i ? rg('#E9B070', '#C98A4A', '#8C5A2E') : rg('#FFF8E8', '#F6E7C8', '#E8D2A6')}" stroke="#8C5A2E" stroke-width="6"/></g>` + small(1250 + i * 260, 545, i ? 'toaster' : 'microwave', 26, INK); });
      for (let i = 0; i < 3; i++) s += steamWisp(560 + i * 60, v2y(tmp) - 10, t, i, seg(tl, d * 0.3, d * 0.4));
      // a bowl of soup: the harder it bubbles, the more water leaves as steam, so it stays near 100
      s += `<path d="M20,440 Q160,640 300,440 Z" fill="${lg('#FFFFFF', '#C9D0D8')}" stroke="#5B6470" stroke-width="7"/><ellipse cx="160" cy="440" rx="140" ry="22" fill="#F2A65A" stroke="#B4501F" stroke-width="4"/>`;
      for (let i = 0; i < 10; i++) { const q = (t * 0.8 + i / 10) % 1, x = 60 + (i * 37) % 200; s += `<circle cx="${x + 20 * Math.sin(q * 6 + i)}" cy="${430 - q * 120}" r="${9 + 8 * q}" fill="#FFF" stroke="#9FB3C8" stroke-width="3" opacity="${1 - q}"/>`; }
      for (let i = 0; i < 6; i++) { const q = (t * 1.6 + i / 6) % 1; s += `<circle cx="${70 + i * 34}" cy="440" r="${6 + 10 * Math.sin(q * Math.PI)}" fill="#FFE0B8" stroke="#B4501F" stroke-width="3"/>`; }
      s += waveArcs(10, 410, 300, 180, t, 1, 3, 'waBr');
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_susceptor
  // A popcorn bag cut open: a thin metal film soaks up microwaves, glows hot and shines infrared onto the oil.
  T.mw_susceptor = {
    custom: true,
    desc: 'Microwave: inside a popcorn bag, a metal-film susceptor heats up and radiates onto the kernels.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', film: 'text', ir: 'text' },
    draw(p, tl, d, t, L) {
      const g = eio(seg(tl, 0.8, d * 0.6));
      let s = `<g filter="url(#shadow)"><path d="M380,120 L1380,120 L1420,520 L340,520 Z" fill="${lg('#FFFFFF', '#F1EBDD')}" stroke="#8E8678" stroke-width="9"/></g>`;
      s += `<rect x="560" y="440" width="640" height="40" rx="8" fill="${heatCol(0.2 + 0.8 * g)}" stroke="#5B6470" stroke-width="5"/>`;
      for (let i = 0; i < 10; i++) s += `<rect x="${580 + i * 62}" y="446" width="40" height="28" rx="4" fill="${g > 0.5 ? '#FFE45C' : '#9AA3AE'}" opacity="${0.3 + 0.5 * g * (0.5 + 0.5 * Math.sin(t * 8 + i))}"/>`;
      // waves come in from above and are swallowed by the film
      for (let i = 0; i < 5; i++) s += wave(640 + i * 120, -40, 640 + i * 120, 430, 10, 50, t + i, '#FF4FA3', 5, 0.8 * seg(tl, 0.3, 0.8));
      // infrared: wavy orange arrows going up into the kernels
      for (let i = 0; i < 6; i++) { const q = (t * 0.8 + i / 6) % 1; s += `<path d="M${600 + i * 110},${430 - q * 160} q-12,-14 0,-28 q12,-14 0,-28" fill="none" stroke="#FF5F1F" stroke-width="9" stroke-linecap="round" opacity="${g * (1 - q)}"/>`; }
      // kernels sitting in oil just above the film, some popping late in the scene
      for (let i = 0; i < 9; i++) {
        const x = 610 + i * 70, pop = seg(tl, d * 0.7 + i * 0.15, d * 0.7 + i * 0.15 + 0.4), jy = -180 * 4 * pop * (1 - pop);
        s += pop > 0 ? `<g transform="translate(${x} ${400 + jy}) rotate(${200 * pop})">${obj('popcorn_puff', 0, 0, 70, { t, face: false, wobble: false })}</g>` : `<g transform="translate(${x} ${405}) rotate(${i * 30}) scale(0.11)"><path d="M0,-226 C124,-230 204,-172 202,-84 C200,18 124,150 46,232 L-46,232 C-124,150 -200,18 -202,-84 C-204,-172 -124,-230 0,-226 Z" fill="#F7A928" stroke="#6E3410" stroke-width="14"/></g>`;
      }
      s += lab(1530, 470, p.film || 'thin metal film', seg(tl, 1, 1.5), '#5B6470', 30) + lab(1540, 330, p.ir || 'gets very hot', seg(tl, d * 0.4, d * 0.4 + 0.5), '#D7301E', 30);
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_homes
  // A 10 x 10 grid of homes fills with microwaves as the years tick: 1971, 1986, 1997.
  T.mw_homes = {
    custom: true,
    desc: 'Microwave: a 100-home grid that fills with microwaves year by year (share of households).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items' },
    draw(p, tl, d, t, L) {
      const I = p.items || [], n = I.length || 1, st = (d - 1.5) / n;
      let idx = 0;
      I.forEach((it, i) => { if (tl > 0.6 + i * st) idx = i; });
      const cur = I[idx] || { value: 0 }, prev = idx ? I[idx - 1].value : 0;
      const k = eo(seg(tl, 0.6 + idx * st, 1.6 + idx * st)), pct = lerp(prev, Number(cur.value), k);
      let s = MK.card(80, 0, 820, 590);
      for (let i = 0; i < 100; i++) {
        const c = i % 10, r = Math.floor(i / 10), x = 130 + c * 74, y = 40 + r * 54, on = i < Math.round(pct);
        s += `<g transform="translate(${x} ${y + (on ? bob(t, 2, 3, i) : 0)})"><path d="M0,14 L22,-6 L44,14 L44,40 L0,40 Z" fill="${on ? '#FF8A1F' : '#E3E7EB'}" stroke="${on ? '#B45309' : '#B8C0C9'}" stroke-width="3"/></g>`;
      }
      s += big(1300, 230, String(cur.value_text || (k >= 1 ? cur.prefix || '' : '') + Math.round(pct) + '%'), 120) + small(1300, 300, cur.label || 'of U.S. homes', 34);
      s += `<g transform="translate(1300 430)">${I.map((it, i) => `<g transform="translate(${(i - (n - 1) / 2) * 200} 0)"><circle r="${i === idx ? 26 : 16}" fill="${i <= idx ? '#FF8A1F' : '#DDE3E8'}" stroke="${INK}" stroke-width="5"/><text y="70" text-anchor="middle" font-weight="900" font-size="${i === idx ? 40 : 30}" fill="${INK}" data-k="widget">${esc(String(it.year))}</text></g>`).join('')}</g>`;
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  function gauge(x, y, r, k, label) {
    const a = lerp(-120, 120, clamp(k)) * Math.PI / 180;
    let g = MK.card(x - r - 30, y - r - 70, 2 * r + 60, 2 * r + 110) + `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF" stroke="${INK}" stroke-width="7"/>`;
    for (let i = 0; i <= 8; i++) { const b = lerp(-120, 120, i / 8) * Math.PI / 180; g += `<line x1="${x + Math.sin(b) * r * 0.82}" y1="${y - Math.cos(b) * r * 0.82}" x2="${x + Math.sin(b) * r * 0.97}" y2="${y - Math.cos(b) * r * 0.97}" stroke="${i > 5 ? '#E0464E' : INK}" stroke-width="5"/>`; }
    g += `<line x1="${x}" y1="${y}" x2="${x + Math.sin(a) * r * 0.8}" y2="${y - Math.cos(a) * r * 0.8}" stroke="#E0464E" stroke-width="9" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="12" fill="${INK}"/>`;
    return g + small(x, y - r - 22, label, 26);
  }
  // ---------------------------------------------------------------- mw_egg
  // An egg in its shell: steam builds inside with nowhere to go, the shell strains, cracks and bursts.
  T.mw_egg = {
    custom: true,
    desc: 'Microwave: steam pressure builds inside a whole egg until the shell bursts.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', label: 'text' },
    draw(p, tl, d, t, L) {
      const tb = d * 0.6, pre = seg(tl, 0.5, tb), b = seg(tl, tb, tb + 1.0), cx = 880, cy = 320;
      let s = `<ellipse cx="${cx}" cy="560" rx="260" ry="26" fill="#3A1F14" opacity="0.15"/>`;
      if (b <= 0) {
        const sh = 8 * pre * pre * Math.sin(t * 45), sw = 1 + 0.05 * pre;
        s += `<g transform="translate(${cx + sh} ${cy}) scale(${sw})"><ellipse rx="170" ry="220" fill="${rg('#FFFFFF', '#FBF3E4', '#E6D3B3')}" stroke="#A8895C" stroke-width="9"/>
          <clipPath id="eggIn"><ellipse rx="150" ry="200"/></clipPath><g clip-path="url(#eggIn)" opacity="0.55"><ellipse cy="40" rx="80" ry="80" fill="#FFC93C"/>${Array.from({ length: 8 }, (_, i) => { const q = (t * (0.5 + pre) + i / 8) % 1; return `<circle cx="${(rnd(i) - 0.5) * 220}" cy="${180 - q * 360}" r="${10 + 16 * pre}" fill="#FFF" stroke="#9FB3C8" stroke-width="3"/>`; }).join('')}</g>
          ${pre > 0.6 ? `<path d="M-60,-150 l30,40 l-20,30 l40,30" fill="none" stroke="#6B4A1E" stroke-width="${8 * (pre - 0.6) * 2.5}" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g>`;
        s += waveArcs(cx - 420, cy - 240, 840, 480, t, 1, 5, 'waEg') + `<g transform="translate(1300 160)">${gauge(0, 80, 90, pre, 'steam pressure')}</g>`;
      } else {
        s += `<circle cx="${cx}" cy="${cy}" r="${100 + 500 * eo(b)}" fill="none" stroke="#FFF" stroke-width="${24 * (1 - b)}" opacity="${1 - b}"/>`;
        for (let i = 0; i < 14; i++) {
          const a = i * 0.45, q = b;
          s += `<path transform="translate(${cx + Math.cos(a) * 460 * eo(q)} ${cy + Math.sin(a) * 300 * eo(q) + 200 * q * q}) rotate(${i * 50 + 300 * q})" d="M-30,-18 Q0,-34 30,-18 L20,16 L-24,12 Z" fill="#FBF3E4" stroke="#A8895C" stroke-width="5" opacity="${1 - q * 0.7}"/>`;
        }
        for (let i = 0; i < 8; i++) s += `<g opacity="${1 - b}">${obj('steam', cx + Math.cos(i * 0.8) * 300 * eo(b), cy + Math.sin(i * 0.8) * 200 * eo(b), 90 + 50 * b, { t, ph: i, face: false })}</g>`;
        s += lab(cx, 80, p.label || 'BANG', eb(seg(tl, tb, tb + 0.3)), '#D7301E', 44);
      }
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_scratch
  // Two mugs heated side by side: the smooth one stays glassy, the scratched one streams bubbles from its scratches.
  T.mw_scratch = {
    custom: true,
    desc: 'Microwave: smooth cup (no bubbles, risky) vs scratched mug where bubbles stream from scratches.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = '';
      [0, 1].forEach(side => {
        const cx = side ? 1260 : 480, top = 170, bot = 520, lvl = top + 50;
        s += `<g filter="url(#shadow)"><path d="M${cx - 170},${top} L${cx - 150},${bot} Q${cx},${bot + 36} ${cx + 150},${bot} L${cx + 170},${top} Z" fill="${lg('#FFFFFF', side ? '#E4D6C4' : '#DDE7EE')}" stroke="#5B6470" stroke-width="9"/></g>`;
        s += `<path d="M${cx - 164},${lvl} L${cx - 150},${bot - 6} Q${cx},${bot + 26} ${cx + 150},${bot - 6} L${cx + 164},${lvl} Z" fill="${lg('#CDEBFF', '#6DB8F0')}" opacity="0.9"/>`;
        const wob = side ? 0 : 0;
        s += `<ellipse cx="${cx}" cy="${lvl + wob}" rx="164" ry="14" fill="#E6F5FF" stroke="#6DB8F0" stroke-width="4"/>`;
        if (side) {
          const sites = [[-110, 470], [-40, 500], [60, 490], [120, 430], [-130, 380]];
          sites.forEach(([dx, y], j) => {
            s += `<path d="M${cx + dx - 14},${y + 6} l10,-12 l8,10 l10,-12" fill="none" stroke="#8C5A2E" stroke-width="4"/>`;
            for (let i = 0; i < 6; i++) { const q = (t * (0.9 + 0.15 * j) + i / 6) % 1; s += `<circle cx="${cx + dx + 8 * Math.sin(q * 8 + j)}" cy="${y - q * (y - lvl)}" r="${5 + 7 * q}" fill="#FFF" stroke="#2F7FC4" stroke-width="2.5" opacity="${1 - 0.6 * q}"/>`; }
          });
          for (let i = 0; i < 3; i++) s += steamWisp(cx - 60 + i * 60, lvl - 20, t, i, 1);
        } else {
          for (let i = 0; i < 8; i++) { const jx = 10 * Math.sin(t * (10 + i) + i), jy = 10 * Math.cos(t * (12 + i) + i); s += `<circle cx="${cx - 105 + (i % 4) * 70 + jx}" cy="${lvl + 90 + Math.floor(i / 4) * 120 + jy}" r="12" fill="#5FA8E8" stroke="#2F6FD9" stroke-width="3"/>`; }
        }
        s += waveArcs(cx - 230, top - 30, 460, bot - top + 70, t + side * 0.7, 1, 3, 'waSc' + side);
        s += lab(cx, 590 - 40, side ? (p.b || 'scratches: bubbles') : (p.a || 'smooth: no bubbles'), seg(tl, 0.5 + side * 0.6, 1 + side * 0.6), side ? '#2FA36B' : '#D7301E', 30);
      });
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_cookware
  // A bowl in cross-section: waves pass straight through the bowl and heat the soup; then the hot soup warms the bowl.
  T.mw_cookware = {
    custom: true,
    desc: 'Microwave: waves pass through the bowl and heat the food; the food then warms the bowl.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const hf = eo(seg(tl, 0.8, d * 0.5)), hb = eo(seg(tl, d * 0.5, d * 0.95));
      const cx = 880, cy = 330;
      let s = `<path d="M${cx - 360},${cy - 60} Q${cx - 340},${cy + 240} ${cx},${cy + 250} Q${cx + 340},${cy + 240} ${cx + 360},${cy - 60} Z" fill="${heatCol(0.25 + 0.35 * hb)}" stroke="#5B6470" stroke-width="10"/>`;
      s += `<path d="M${cx - 320},${cy - 40} Q${cx - 300},${cy + 200} ${cx},${cy + 210} Q${cx + 300},${cy + 200} ${cx + 320},${cy - 40} Z" fill="${heatCol(0.3 + 0.7 * hf)}"/>`;
      s += `<ellipse cx="${cx}" cy="${cy - 40}" rx="320" ry="30" fill="${heatCol(0.35 + 0.65 * hf)}" stroke="#B4501F" stroke-width="4"/>`;
      for (let i = 0; i < 5; i++) s += wave(cx - 560, cy - 20 + i * 40, cx - 200, cy - 10 + i * 30, 10, 50, t + i, '#FF4FA3', 5, 0.85 * seg(tl, 0.3, 0.8)) + wave(cx + 560, cy - 20 + i * 40, cx + 200, cy - 10 + i * 30, 10, 50, t + i, '#FF4FA3', 5, 0.85 * seg(tl, 0.3, 0.8));
      if (hb > 0) for (let i = 0; i < 6; i++) { const a = Math.PI * (0.15 + 0.7 * i / 5), q = (t * 0.5 + i / 6) % 1; s += `<circle cx="${cx - Math.cos(a) * (200 + 120 * q)}" cy="${cy + Math.sin(a) * (120 + 100 * q)}" r="10" fill="#FF8A1F" opacity="${hb * (1 - q)}"/>`; }
      for (let i = 0; i < 4; i++) s += steamWisp(cx - 120 + i * 80, cy - 60, t, i, hf);
      s += lab(cx - 560, 90, p.a || 'waves pass the bowl', seg(tl, 0.6, 1.1), '#B45309', 30) + lab(cx + 520, 560, p.b || 'warmed by the food', seg(tl, d * 0.55, d * 0.55 + 0.5), '#D7301E', 30);
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

  // ---------------------------------------------------------------- mw_915
  // Two food blocks: home 12.2 cm waves heat a thin outer layer; industrial 32.8 cm waves start deeper.
  T.mw_915 = {
    custom: true,
    desc: 'Microwave: home 2.45 GHz versus industrial 915 MHz; the longer wave heats deeper.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const h = eo(seg(tl, 0.8, d * 0.7));
      let s = '';
      [[0, 46, 40, p.a || 'home: 12.2 cm waves'], [1, 120, 110, p.b || 'industrial: 32.8 cm']].forEach(([i, band, wl, txt]) => {
        const X0 = i ? 990 : 170, Y0 = 170, W = 600, H = 300, cols = 30, rows = 15;
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
          const x = X0 + c * W / cols, y = Y0 + r * H / rows, dist = Math.min(x - X0 + 10, X0 + W - x - 10, y - Y0 + 10);
          s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(W / cols + 0.6).toFixed(1)}" height="${(H / rows + 0.6).toFixed(1)}" fill="${heatCol(0.1 + 0.9 * h * Math.exp(-dist / band))}"/>`;
        }
        s += `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" rx="10" fill="none" stroke="${INK}" stroke-width="7"/>`;
        for (let j = 0; j < 3; j++) s += wave(X0 + 120 + j * 180, Y0 - 150, X0 + 120 + j * 180, Y0 + band * 0.8, i ? 22 : 10, wl, t + j, '#FF4FA3', 6, seg(tl, 0.3, 0.8));
        s += lab(X0 + W / 2, Y0 + H + 70, txt, seg(tl, 0.8 + i * 0.6, 1.3 + i * 0.6), i ? '#B45309' : INK, 30);
      });
      return { bg: p.bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) };
    },
  };

})(MK);
