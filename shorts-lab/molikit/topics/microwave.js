// Topic pack: microwave oven. Wide scenes (1760 x 600 "wide stage") for the long 16:9 video,
// drawn like science illustrations: no faces, real parts, things that visibly change.
//   objects: microwave_oven
//   templates: mw_plate, mw_oven, mw_molecules, mw_depth, mw_standing, mw_ice, mw_door
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, bob, obj, rnd, esc, rg, lg } = MK;
  const WS = { w: 1760, h: 600 };
  // place the wide stage: long = full width under the title; short = scaled into the middle band
  function wide(L, inner) {
    const long = L.name === 'long';
    const x = long ? 80 : 40, y = long ? 262 : 560, s = long ? 1 : 1000 / WS.w;
    return `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
  }
  const lab = (x, y, text, k = 1, col = INK, size = 34) => {
    if (k <= 0) return '';
    const w = 44 + MK.textW(text, size, 800) * 0.92;
    return `<g transform="translate(${x} ${y}) scale(${eb(clamp(k))})" filter="url(#soft)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 2}" rx="${size}" fill="#FFF" stroke="${col}" stroke-width="5"/><text y="${size * 0.36}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  };
  const lead = (x0, y0, x1, y1, k) => k <= 0 ? '' : `<path d="M${x0},${y0} L${lerp(x0, x1, clamp(k))},${lerp(y0, y1, clamp(k))}" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11"/><circle cx="${x1}" cy="${y1}" r="${9 * clamp(k * 2 - 1)}" fill="#FFF" stroke="${INK}" stroke-width="4"/>`;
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
    fields: { bg: 'bg', chapter: 'text', title: 'lines', labels: 'text_list' },
    draw(p, tl, d, t, L) {
      const lb = p.labels || ['magnetron', 'waveguide', 'metal walls', 'turntable'];
      let s = `<g filter="url(#shadow)"><rect x="300" y="40" width="1160" height="520" rx="34" fill="${lg('#E7EBEF', '#B8C0C9')}" stroke="#3E4650" stroke-width="12"/></g>`;
      s += `<rect x="340" y="80" width="800" height="440" rx="18" fill="${lg('#FFF4D6', '#FFE3A0')}" stroke="#7A828C" stroke-width="10"/>`;
      // magnetron box + waveguide on the right side
      s += `<rect x="1210" y="330" width="200" height="170" rx="18" fill="${lg('#9AA3AE', '#6B747F')}" stroke="#3E4650" stroke-width="8"/>`;
      for (let i = 0; i < 6; i++) s += `<rect x="${1228 + i * 30}" y="300" width="16" height="40" rx="4" fill="#B8C0C9" stroke="#3E4650" stroke-width="4"/>`;
      s += `<circle cx="1310" cy="415" r="40" fill="#E0A93A" stroke="#7A5210" stroke-width="7"/><circle cx="1310" cy="415" r="${14 + 6 * Math.sin(t * 20)}" fill="#FFE45C"/>`;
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
      // turntable with a bowl, rotating
      const rot = t * 40;
      s += `<ellipse cx="740" cy="470" rx="290" ry="40" fill="#E9F3FA" stroke="#7FA7C4" stroke-width="7" opacity="0.95"/>`;
      s += `<g transform="translate(740 450)"><ellipse rx="150" ry="22" fill="#D9DEE4" stroke="#5B6470" stroke-width="6"/><path d="M-150,0 C-140,70 140,70 150,0" fill="${lg('#FFFFFF', '#C9D2DD')}" stroke="#5B6470" stroke-width="6"/>
        <path d="M${-120 * Math.cos(rot * Math.PI / 180)},${10} q0,26 ${12},40" stroke="#E0464E" stroke-width="10" stroke-linecap="round" fill="none"/></g>`;
      for (let i = 0; i < 3; i++) s += steamWisp(700 + i * 40, 420, t, i, seg(tl, d * 0.5, d * 0.6));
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
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) hot.push([X0 + 100 + i * sp + (j % 2) * sp / 2, Y0 + 100 + j * 160]);
      s += hot.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${80 * pul}" fill="url(#mwHot)" opacity="${show * 0.9}"/>`).join('');
      MK.DEFS.mwHot = `<radialGradient id="mwHot"><stop offset="0" stop-color="#FF3B30" stop-opacity="1"/><stop offset="0.5" stop-color="#FF9F1C" stop-opacity="0.6"/><stop offset="1" stop-color="#FF9F1C" stop-opacity="0"/></radialGradient>`;
      if (!turn) {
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
})(MK);
