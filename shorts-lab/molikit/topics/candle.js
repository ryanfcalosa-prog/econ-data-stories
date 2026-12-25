// Topic pack: candles (what actually burns, and why the flame looks the way it does). Wide scenes (1760 x 600):
// a candle cut open with its melt pool and wick, liquid wax climbing the wick, the flame's zones, glowing soot,
// air flowing around the flame, the smoke after blowing it out, a self-trimming wick and a candle clock.
//   templates: cd_burn, cd_wick, cd_flame, cd_soot, cd_air, cd_puff, cd_react, cd_trim, cd_old
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, rnd, esc, rg, lg } = MK;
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
  const small = (x, y, text, size = 30, col = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const T = MK.TEMPLATES;
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'kitchen', stage: '', over: wide(L, s) + MK.title(L, p.title, seg(tl, 0.1, 0.45)) });
  const F = { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' };

  // --- shared drawings (cd prefix)
  const CD_W = '#FFF3BF', CD_WD = '#E9D8A6', CD_LQ = '#FFD43B', CD_B = '#4DABF7', CD_Y = '#FFC107', CD_O = '#FF922B', CD_DK = '#5C3D2E', CD_SM = '#CED4DA', CD_G = '#2F9E44', CD_R = '#E03131';
  const cdDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 151 + t * 90) % 1560), y = 120 + (i * 61) % 360 + 22 * Math.sin(t * 1.5 + i); g += `<circle cx="${x}" cy="${y}" r="${30 + 14 * rnd(i + 7) + 6 * Math.sin(t * 2.1 + i)}" fill="#FFFFFF" opacity="0.6"/>`; } return g; };
  // a teardrop flame standing on (cx, by), height h, half-width w; fl = flicker amount
  const fpath = (cx, by, h, w, sway = 0) => { const top = by - h; return `M${cx + sway},${top} C${cx + w * 0.9 + sway * 0.4},${top + h * 0.45} ${cx + w},${by - h * 0.12} ${cx},${by} C${cx - w},${by - h * 0.12} ${cx - w * 0.9 + sway * 0.4},${top + h * 0.45} ${cx + sway},${top} Z`; };
  const flame = (cx, by, h, w, t, fl = 1, glow = 1) => {
    const sw = fl * (14 * Math.sin(t * 7) + 7 * Math.sin(t * 13)), hh = h * (1 + 0.07 * fl * Math.sin(t * 9));
    return `<ellipse cx="${cx}" cy="${by - hh * 0.45}" rx="${w * 2.2}" ry="${hh * 0.8}" fill="#FFE066" opacity="${0.18 * glow}"/><path d="${fpath(cx, by, hh, w, sw)}" fill="${CD_Y}" stroke="${CD_O}" stroke-width="4"/><path d="${fpath(cx, by - hh * 0.05, hh * 0.55, w * 0.5, sw * 0.5)}" fill="#FFF9DB" opacity="0.8"/><path d="M${cx - w * 0.55},${by - hh * 0.02} Q${cx},${by + hh * 0.05} ${cx + w * 0.55},${by - hh * 0.02} Q${cx},${by - hh * 0.22} ${cx - w * 0.55},${by - hh * 0.02} Z" fill="${CD_B}" opacity="0.85"/>`;
  };
  // a candle body: centre x, top y, width, height; pool = depth of melt pool (0..1)
  const candle = (cx, top, w, h, pool = 1, cut = false) => {
    let s = `<rect x="${cx - w / 2}" y="${top}" width="${w}" height="${h}" rx="14" fill="${CD_W}" stroke="${INK}" stroke-width="6"/>`;
    if (pool > 0) s += `<path d="M${cx - w / 2 + 10},${top + 6} Q${cx},${top + 6 + 40 * pool} ${cx + w / 2 - 10},${top + 6} Z" fill="${CD_LQ}" opacity="0.85" stroke="${INK}" stroke-width="3"/>`;
    if (cut) s += `<line x1="${cx}" y1="${top + 10}" x2="${cx}" y2="${top + h - 10}" stroke="${CD_DK}" stroke-width="6" stroke-dasharray="4 6" opacity="0.5"/>`;
    return s;
  };
  const wick = (cx, top, len = 50, curl = 0) => `<path d="M${cx},${top + 12} L${cx},${top - len * 0.6} Q${cx},${top - len} ${cx + 22 * curl},${top - len - 6 * curl}" stroke="${CD_DK}" stroke-width="9" fill="none" stroke-linecap="round"/>`;

  // ================================================================ cd_burn
  T.cd_burn = {
    custom: true,
    desc: 'Candles: a candle cut open down the middle with its flame. A shallow pool of melted wax sits on top; yellow drops of liquid wax climb up the wick, turn into pale vapor at the top of the wick and stream into the flame. mode melt: the pool starts empty and spreads as the flame heats the top. mode heat: orange arcs of heat spread out from the flame and back down onto the wax, which keeps melting. mode start: a just-lit candle whose small flame flickers and gives off a little smoke before it settles.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'flow', cx = 880, top = 300, q = (t * 0.25) % 1;
      const pool = m === 'melt' ? clamp(q * 1.4) : 1, start = m === 'start' ? clamp(q * 1.6) : 1;
      let s = cdDrift(t) + `<g transform="translate(${16 * Math.sin(t * 1.3)} ${12 * Math.sin(t * 1.9)}) rotate(${1.5 * Math.sin(t * 1.1)} 880 300)">` + `<g transform="translate(${6 * Math.sin(t * 1.2)} ${4 * Math.sin(t * 1.8)})">`;
      s += candle(cx, top, 260, 240, pool, true) + wick(cx, top, 60);
      if (m === 'heat') for (let i = 0; i < 4; i++) { const r = 60 + ((t * 80 + i * 45) % 180); s += `<circle cx="${cx}" cy="${top - 130}" r="${r}" fill="none" stroke="${CD_O}" stroke-width="6" opacity="${0.7 * (1 - r / 240)}"/>`; }
      for (let i = 0; i < 6; i++) { const k = ((t * 0.7 + i / 6) % 1); s += `<circle cx="${cx + 4 * Math.sin(t * 5 + i)}" cy="${top + 4 - 64 * k}" r="${7}" fill="${CD_LQ}" stroke="${INK}" stroke-width="2" opacity="${pool}"/>`; }
      s += flame(cx, top - 50, 210 * (0.55 + 0.45 * start), 62, t, m === 'start' ? 3 * (1 - start) + 1 : 1);
      for (let i = 0; i < 5; i++) { const k = ((t * 0.9 + i / 5) % 1); s += `<circle cx="${cx + 18 * Math.sin(i * 2 + t * 3)}" cy="${top - 70 - 90 * k}" r="${10 + 8 * k}" fill="#FFFFFF" opacity="${0.6 * (1 - k)}"/>`; }
      if (m === 'start') for (let i = 0; i < 4; i++) { const k = ((t * 0.5 + i / 4) % 1); s += `<circle cx="${cx + 30 * Math.sin(t * 2 + i)}" cy="${top - 260 - 120 * k}" r="${14 + 14 * k}" fill="#868E96" opacity="${0.5 * (1 - start) * (1 - k)}"/>`; }
      s += '</g>' + ('</g>' + lab(cx - 470, 350, p.a || 'melted wax', seg(tl, 0.6, 1.1), CD_O) + lab(cx + 460, 180, p.b || 'wax vapor', seg(tl, 1.1, 1.6), INK));
      return out(p, s, tl, L);
    },
  };

  // ================================================================ cd_wick
  T.cd_wick = {
    custom: true,
    desc: 'Candles: a wick shown very large as twisted strands of fiber, standing in a pool of liquid wax. Yellow wax creeps up through the tiny gaps between the fibers, wetting the wick from the bottom up. mode towel: the corner of a towel dipped in a bowl of water, with the wet patch climbing up the cloth the same way. mode cup: a paper cup of water held over a flame; the water inside keeps the paper from burning, and a matching wick beside it stays cool inside its coat of wax vapor.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'wick', q = (t * 0.25) % 1, wet = eio(clamp(q * 1.5));
      let s = cdDrift(t) + `<g transform="translate(${16 * Math.sin(t * 1.3)} ${12 * Math.sin(t * 1.9)}) rotate(${1.5 * Math.sin(t * 1.1)} 880 300)">` + `<g transform="translate(${6 * Math.sin(t * 1.3)} ${4 * Math.sin(t * 2)})">`;
      if (m === 'towel') {
        s += `<path d="M560,500 Q880,560 1200,500 L1160,420 L600,420 Z" fill="${CD_B}" opacity="0.6" stroke="${INK}" stroke-width="5"/><path d="M820,110 L960,110 L980,480 L800,480 Z" fill="#F8F9FA" stroke="${INK}" stroke-width="6"/><rect x="${800 + 4}" y="${480 - 360 * wet}" width="${172}" height="${360 * wet}" fill="${CD_B}" opacity="0.45"/>`;
        for (let i = 0; i < 6; i++) s += `<line x1="820" y1="${140 + i * 60}" x2="960" y2="${140 + i * 60}" stroke="${INK}" stroke-width="2" opacity="0.3"/>`;
      } else if (m === 'cup') {
        s += `<path d="M420,140 L640,140 L610,360 L450,360 Z" fill="#F8F9FA" stroke="${INK}" stroke-width="6"/><path d="M432,190 L628,190 L610,360 L450,360 Z" fill="${CD_B}" opacity="0.55"/>`;
        s += flame(530, 520, 140, 50, t);
        s += candle(1180, 420, 160, 110, 1) + wick(1180, 420, 70);
        for (let i = 0; i < 6; i++) { const k = ((t * 0.9 + i / 6) % 1); s += `<circle cx="${1180 + 16 * Math.sin(i + t * 4)}" cy="${400 - 80 * k}" r="${8 + 6 * k}" fill="#FFFFFF" opacity="${0.7 * (1 - k)}"/>`; }
        s += flame(1180, 340, 160, 48, t, 1, 0.6);
      } else {
        s += `<path d="M560,520 Q880,560 1200,520 L1180,440 L580,440 Z" fill="${CD_LQ}" opacity="0.8" stroke="${INK}" stroke-width="5"/>`;
        for (let k = 0; k < 3; k++) { let d2 = `M${820 + k * 40},480`; for (let y = 480; y >= 90; y -= 30) d2 += ` Q${840 + k * 40 + (y % 60 ? 30 : -30)},${y - 15} ${820 + k * 40},${y - 30}`; s += `<path d="${d2}" stroke="${CD_DK}" stroke-width="30" fill="none" opacity="0.85"/>`; }
        const ytop = 470 - 370 * wet; s += `<rect x="790" y="${ytop}" width="150" height="${470 - ytop}" fill="${CD_LQ}" opacity="0.5"/>`;
        for (let i = 0; i < 8; i++) { const k = ((t * 0.5 + i / 8) % 1) * wet; s += `<circle cx="${805 + (i % 4) * 40}" cy="${470 - 370 * k}" r="7" fill="${CD_LQ}" stroke="${INK}" stroke-width="2"/>`; }
      }
      s += '</g>' + ('</g>' + lab(380, 112, p.a || (m === 'towel' ? 'water climbs' : m === 'cup' ? 'kept cool' : 'wax climbs'), seg(tl, 0.6, 1.1), m === 'cup' ? CD_G : CD_O) + lab(1400, 505, p.b || (m === 'towel' ? 'like a towel' : m === 'cup' ? 'paper cup trick' : 'capillary action'), seg(tl, 1.1, 1.6), INK));
      return out(p, s, tl, L);
    },
  };

  // ================================================================ cd_flame
  T.cd_flame = {
    custom: true,
    desc: 'Candles: one candle flame drawn very large on the top of a short candle, split into its zones: a blue cup at the base, a small dark orange-brown region just above the wick, the big bright yellow region, and a faint blue edge (the veil) around the outside. The zone named in field a (blue, dark, yellow or veil) glows and pulses while the others dim; field b can show its temperature beside it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const z = (p.a || '').toLowerCase(), cx = 880, by = 470, h = 380 * (1 + 0.06 * Math.sin(t * 4)), w = 120 * (1 + 0.05 * Math.sin(t * 5.3)), sw = 16 * Math.sin(t * 6) + 8 * Math.sin(t * 11), pul = 0.75 + 0.25 * Math.sin(t * 5);
      const dim = (k) => (z && !z.includes(k) ? 0.35 : 1);
      let s = cdDrift(t) + `<g transform="translate(${16 * Math.sin(t * 1.3)} ${12 * Math.sin(t * 1.9)}) rotate(${1.5 * Math.sin(t * 1.1)} 880 300)">` + candle(cx, by + 20, 300, 120, 1) + wick(cx, by + 20, 50);
      s += `<ellipse cx="${cx}" cy="${by - h * 0.45}" rx="${w * 2.4}" ry="${h * 0.75}" fill="#FFE066" opacity="0.15"/>`;
      s += `<path d="${fpath(cx, by + 6, h + 14, w + 14, sw)}" fill="none" stroke="${CD_B}" stroke-width="${z.includes('veil') ? 14 * pul : 7}" opacity="${dim('veil') * 0.8}"/>`;
      s += `<path d="${fpath(cx, by, h, w, sw)}" fill="${CD_Y}" opacity="${dim('yellow')}" stroke="${CD_O}" stroke-width="4"/>`;
      s += `<path d="${fpath(cx, by - h * 0.06, h * 0.5, w * 0.45, sw * 0.4)}" fill="#FFF9DB" opacity="${0.8 * dim('yellow')}"/>`;
      s += `<ellipse cx="${cx}" cy="${by - 60}" rx="${w * 0.32}" ry="55" fill="#8B5A2B" opacity="${0.85 * dim('dark') * (z.includes('dark') ? pul : 1)}"/>`;
      s += `<path d="M${cx - w * 0.75},${by - 4} Q${cx},${by + 26} ${cx + w * 0.75},${by - 4} Q${cx},${by - 60} ${cx - w * 0.75},${by - 4} Z" fill="${CD_B}" opacity="${dim('blue') * (z.includes('blue') ? pul : 0.9)}"/>`;
      s += '</g>' + (lab(1360, 200, p.a ? p.a : 'four zones', seg(tl, 0.6, 1.1), INK) + (p.b ? lab(1360, 360, p.b, seg(tl, 1.1, 1.6), CD_R) : ''));
      return out(p, s, tl, L);
    },
  };

  // ================================================================ cd_soot
  T.cd_soot = {
    custom: true,
    desc: 'Candles: a large flame with tiny particles of carbon (soot) forming in the dark region above the wick. As they rise they heat up and glow, first dull red, then bright yellow, and they burn away near the tip of the flame. mode smoke: the flame flickers and flares, and some dark particles escape out of the top as a thin wisp of smoke.',
    fields: F,
    draw(p, tl, d, t, L) {
      const smoke = p.mode === 'smoke', cx = 880, by = 480, h = 380, w = 120;
      let s = cdDrift(t) + `<g transform="translate(${16 * Math.sin(t * 1.3)} ${12 * Math.sin(t * 1.9)}) rotate(${1.5 * Math.sin(t * 1.1)} 880 300)">` + candle(cx, by + 20, 300, 120, 1) + wick(cx, by + 20, 50);
      s += `<path d="${fpath(cx, by, h * (smoke ? 1 + 0.15 * Math.sin(t * 9) : 1), w, smoke ? 30 * Math.sin(t * 5) : 6 * Math.sin(t * 6))}" fill="${CD_Y}" opacity="0.55" stroke="${CD_O}" stroke-width="4"/>`;
      for (let i = 0; i < 18; i++) {
        const k = ((t * 0.35 + i / 18) % 1), y = by - 60 - (h - 40) * k, x = cx + (w * 0.5) * Math.sin(i * 2.3) * (1 - k) + 6 * Math.sin(t * 4 + i);
        const esc2 = smoke && i % 4 === 0, col = k < 0.25 ? '#343A40' : k < 0.45 ? '#C92A2A' : '#FFD43B', alive = esc2 ? 1 : 1 - clamp((k - 0.85) * 6.7);
        s += `<circle cx="${x}" cy="${y}" r="${6 + 6 * k}" fill="${esc2 && k > 0.6 ? '#495057' : col}" opacity="${alive}"/>`;
        if (esc2) { const k2 = ((t * 0.35 + i / 18 + 0.5) % 1); s += `<circle cx="${cx + 30 * Math.sin(t * 2 + i)}" cy="${by - h - 20 - 120 * k2}" r="${10 + 16 * k2}" fill="#495057" opacity="${0.5 * (1 - k2)}"/>`; }
      }
      s += '</g>' + (lab(1360, 200, p.a || 'soot glows', seg(tl, 0.6, 1.1), CD_O) + lab(1360, 400, p.b || (smoke ? 'smoke escapes' : 'burns away'), seg(tl, 1.1, 1.6), smoke ? CD_R : CD_G));
      return out(p, s, tl, L);
    },
  };

  // ================================================================ cd_air
  T.cd_air = {
    custom: true,
    desc: 'Candles: a candle flame with the air around it. Blue arrows of cool air flow in from both sides at the base of the flame, and orange arrows of warm air rise above it, stretching the flame into a tall teardrop. mode space: the same candle in microgravity, floating in a space station: there are no arrows, and the flame is a round, dim, blue-tinged ball.',
    fields: F,
    draw(p, tl, d, t, L) {
      const sp = p.mode === 'space', cx = 880, top = 380;
      let s = cdDrift(t) + `<g transform="translate(${16 * Math.sin(t * 1.3)} ${12 * Math.sin(t * 1.9)}) rotate(${1.5 * Math.sin(t * 1.1)} 880 300)">` + `<g transform="translate(${sp ? 30 * Math.sin(t * 0.9) : 0} ${sp ? 24 * Math.sin(t * 0.7) : 0}) rotate(${sp ? 10 * Math.sin(t * 0.6) : 0} ${cx} 400)">`;
      s += candle(cx, top, 200, 160, 1) + wick(cx, top, 50);
      if (!sp) {
        s += flame(cx, top - 40, 230, 66, t);
        for (let i = 0; i < 3; i++) { const k = ((t * 0.6 + i / 3) % 1); s += `<path d="M${cx - 420 + 300 * k},${top - 20 - 10 * i} l50,0 m-16,-14 l16,14 l-16,14" stroke="${CD_B}" stroke-width="9" fill="none" opacity="${1 - k}"/><path d="M${cx + 420 - 300 * k},${top - 20 - 10 * i} l-50,0 m16,-14 l-16,14 l16,14" stroke="${CD_B}" stroke-width="9" fill="none" opacity="${1 - k}"/>`; }
        for (let i = 0; i < 3; i++) { const k = ((t * 0.5 + i / 3) % 1); s += `<path d="M${cx - 60 + 60 * i},${top - 260 - 160 * k} l0,-50 m-14,16 l14,-16 l14,16" stroke="${CD_O}" stroke-width="9" fill="none" opacity="${1 - k}"/>`; }
      } else {
        const r = 70 + 14 * Math.sin(t * 2.5);
        s += `<circle cx="${cx}" cy="${top - 80}" r="${r * 1.6}" fill="#74C0FC" opacity="0.15"/><circle cx="${cx}" cy="${top - 80}" r="${r}" fill="${CD_B}" opacity="0.55" stroke="#1C7ED6" stroke-width="5"/><circle cx="${cx}" cy="${top - 80}" r="${r * 0.55}" fill="#FFE8CC" opacity="0.6"/>`;
      }
      s += '</g>' + ('</g>' + lab(380, 140, p.a || (sp ? 'no up' : 'cool air in'), seg(tl, 0.6, 1.1), CD_B) + lab(1400, 140, p.b || (sp ? 'round flame' : 'warm air up'), seg(tl, 1.1, 1.6), sp ? CD_B : CD_O));
      return out(p, s, tl, L);
    },
  };

  // ================================================================ cd_puff
  T.cd_puff = {
    custom: true,
    desc: 'Candles: a candle that has just been blown out. A ribbon of white smoke rises and wavers from the hot wick. mode relight: a lit match is held up in the smoke a little above the wick; a small flame runs down the white ribbon and relights the wick, and the candle burns again.',
    fields: F,
    draw(p, tl, d, t, L) {
      const rel = p.mode === 'relight', cx = 880, top = 400, q = (t * 0.3) % 1, run = rel ? clamp((q - 0.3) * 4) : 0, lit = rel && q > 0.55;
      let s = cdDrift(t) + `<g transform="translate(${16 * Math.sin(t * 1.3)} ${12 * Math.sin(t * 1.9)}) rotate(${1.5 * Math.sin(t * 1.1)} 880 300)">` + candle(cx, top, 220, 140, 0.6) + wick(cx, top, 55);
      s += `<circle cx="${cx}" cy="${top - 55}" r="8" fill="#FF6B6B" opacity="${lit ? 0 : 0.6 + 0.3 * Math.sin(t * 6)}"/>`;
      if (!lit) { let d2 = `M${cx},${top - 60}`; for (let i = 1; i <= 12; i++) d2 += ` Q${cx + 40 * Math.sin(t * 2 + i) },${top - 60 - 26 * i + 13} ${cx + 30 * Math.sin(t * 1.5 + i * 0.8)},${top - 60 - 26 * i}`; s += `<path d="${d2}" stroke="#F1F3F5" stroke-width="22" fill="none" stroke-linecap="round" opacity="0.9"/><path d="${d2}" stroke="#ADB5BD" stroke-width="3" fill="none" opacity="0.6"/>`; }
      if (rel && !lit) { const my = top - 280; s += `<g transform="rotate(-30 ${cx + 150} ${my})"><rect x="${cx + 40}" y="${my - 6}" width="200" height="12" rx="4" fill="#E8B04A" stroke="${INK}" stroke-width="3"/></g>` + flame(cx + 40, my + 10, 60, 18, t); if (run > 0) s += flame(cx + 20 * Math.sin(t * 2), my + (top - 60 - my) * run, 70, 22, t); }
      if (lit) s += flame(cx, top - 50, 200, 60, t);
      s += '</g>' + (lab(380, 140, p.a || (rel ? 'match in the smoke' : 'white smoke'), seg(tl, 0.6, 1.1), INK) + lab(1400, 470, p.b || (lit ? 'relit' : 'wax vapor'), seg(tl, 1.1, 1.6), lit ? CD_G : CD_O));
      return out(p, s, tl, L);
    },
  };

  // ================================================================ cd_react
  T.cd_react = {
    custom: true,
    desc: 'Candles: what happens to the wax in the flame, shown with ball-and-stick molecules. On the left, a chain of black carbon and white hydrogen atoms (wax) drifts into a flame together with red oxygen molecules from the air; on the right, small molecules of water (one red, two white) and carbon dioxide (one black, two red) float up and away, with light rays and heat waves spreading out.',
    fields: F,
    draw(p, tl, d, t, L) {
      const q = (t * 0.25) % 1, cx = 880;
      const at = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
      let s = cdDrift(t) + `<g transform="translate(${16 * Math.sin(t * 1.3)} ${12 * Math.sin(t * 1.9)}) rotate(${1.5 * Math.sin(t * 1.1)} 880 300)">` + flame(cx, 470, 330, 100, t);
      const wx = 260 + 380 * clamp(q * 1.6), wy = 300 + 10 * Math.sin(t * 2);
      s += `<g opacity="${1 - clamp((q - 0.55) * 4)}">`; for (let i = 0; i < 6; i++) { const x = wx + i * 38, y = wy + (i % 2 ? 14 : -14); s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 34}" stroke="${INK}" stroke-width="3"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 34}" stroke="${INK}" stroke-width="3"/>` + at(x, y - 34, 10, '#FFF') + at(x, y + 34, 10, '#FFF') + at(x, y, 16, '#343A40'); } s += '</g>';
      for (let i = 0; i < 3; i++) { const ox = 300 + 330 * clamp(q * 1.6) + 60 * i, oy = 450 - 30 * i; s += `<g opacity="${1 - clamp((q - 0.55) * 4)}">${at(ox, oy, 14, '#FA5252')}${at(ox + 26, oy, 14, '#FA5252')}</g>`; }
      for (let i = 0; i < 4; i++) { const k = ((t * 0.3 + i / 4) % 1), x = 1060 + 360 * k, y = 360 - 160 * k + 40 * Math.sin(i * 2 + t); s += i % 2 ? `<g opacity="${1 - k * 0.6}">${at(x, y, 15, '#FA5252')}${at(x - 20, y + 16, 10, '#FFF')}${at(x + 20, y + 16, 10, '#FFF')}</g>` : `<g opacity="${1 - k * 0.6}">${at(x - 26, y, 13, '#FA5252')}${at(x, y, 15, '#343A40')}${at(x + 26, y, 13, '#FA5252')}</g>`; }
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.3, r1 = 220 + 20 * Math.sin(t * 4 + i); s += `<line x1="${cx + 170 * Math.cos(a)}" y1="${300 + 170 * Math.sin(a)}" x2="${cx + r1 * Math.cos(a)}" y2="${300 + r1 * Math.sin(a)}" stroke="#FFD43B" stroke-width="6" opacity="0.6"/>`; }
      s += '</g>' + (lab(380, 140, p.a || 'wax + oxygen', seg(tl, 0.6, 1.1), INK) + lab(1400, 505, p.b || 'water + carbon dioxide', seg(tl, 1.1, 1.6), CD_B));
      return out(p, s, tl, L);
    },
  };

  // ================================================================ cd_trim
  T.cd_trim = {
    custom: true,
    desc: 'Candles: a modern wick that bends over as it burns, so its tip curls out to the edge of the flame, glows and burns away, trimming itself. mode old: an old-style straight wick that grows long, making the flame tall, ragged and smoky, until a pair of candle scissors snips the end off and the flame calms down.',
    fields: F,
    draw(p, tl, d, t, L) {
      const old = p.mode === 'old', cx = 880, top = 400, q = (t * 0.25) % 1;
      let s = cdDrift(t) + `<g transform="translate(${16 * Math.sin(t * 1.3)} ${12 * Math.sin(t * 1.9)}) rotate(${1.5 * Math.sin(t * 1.1)} 880 300)">` + candle(cx, top, 220, 140, 1);
      if (!old) {
        s += wick(cx, top, 90, 1.4) + flame(cx + 10, top - 50, 240, 72, t) + `<circle cx="${cx + 30}" cy="${top - 100}" r="${10 + 4 * Math.sin(t * 8)}" fill="#FF6B6B" opacity="0.9"/>`;
      } else {
        const len = 60 + 90 * clamp(q * 1.6), snip = q > 0.7;
        s += wick(cx, top, snip ? 55 : len) + flame(cx, top - (snip ? 50 : len - 10), snip ? 200 : 200 + len, 60 + (snip ? 0 : len * 0.2), t, snip ? 1 : 2.5);
        if (!snip) for (let i = 0; i < 3; i++) { const k = ((t * 0.5 + i / 3) % 1); s += `<circle cx="${cx + 30 * Math.sin(t + i)}" cy="${top - len - 220 - 100 * k}" r="${12 + 12 * k}" fill="#495057" opacity="${0.4 * (1 - k) * clamp(q * 3)}"/>`; }
        if (q > 0.55 && q < 0.8) { const o = 20 * Math.sin(t * 20); s += `<g transform="translate(${cx + 160} ${top - 70})"><path d="M0,0 L-140,${-10 - o} M0,0 L-140,${10 + o}" stroke="${CD_DK}" stroke-width="10"/><circle cx="20" cy="-18" r="18" fill="none" stroke="${CD_DK}" stroke-width="8"/><circle cx="20" cy="18" r="18" fill="none" stroke="${CD_DK}" stroke-width="8"/></g>`; }
      }
      s += '</g>' + (lab(380, 140, p.a || (old ? 'long wick' : 'wick curls over'), seg(tl, 0.6, 1.1), old ? CD_R : INK) + lab(1400, 470, p.b || (old ? 'trimmed by hand' : 'trims itself'), seg(tl, 1.1, 1.6), CD_G));
      return out(p, s, tl, L);
    },
  };

  // ================================================================ cd_old
  T.cd_old = {
    custom: true,
    desc: 'Candles: three candles side by side, made of tallow, beeswax and paraffin, each with a small flame and the material named underneath; the one named in field a glows. mode clock: a tall candle clock with hour marks along its side, slowly burning down past one mark after another.',
    fields: F,
    draw(p, tl, d, t, L) {
      const clk = p.mode === 'clock', pick = (p.a || '').toLowerCase();
      let s = cdDrift(t) + `<g transform="translate(${16 * Math.sin(t * 1.3)} ${12 * Math.sin(t * 1.9)}) rotate(${1.5 * Math.sin(t * 1.1)} 880 300)">`;
      if (clk) {
        const q = (t * 0.08) % 1, top = 130 + 220 * q, cx = 880;
        s += `<rect x="${cx - 70}" y="${top}" width="140" height="${520 - top}" rx="10" fill="${CD_W}" stroke="${INK}" stroke-width="6"/>`;
        for (let i = 0; i < 6; i++) { const y = 170 + i * 60; if (y > top + 10) s += `<line x1="${cx - 70}" y1="${y}" x2="${cx - 20}" y2="${y}" stroke="${CD_R}" stroke-width="6"/>` + small(cx - 110, y + 10, String(i + 1), 28, CD_R); }
        s += wick(cx, top, 40) + flame(cx, top - 30, 140, 40, t);
      } else {
        [['tallow', '#F1E3C8'], ['beeswax', '#F4C430'], ['paraffin', '#FFFFFF']].forEach(([k, c], i) => {
          const x = 500 + i * 380, on = pick.includes(k), hgt = 220 + 20 * Math.sin(t * 1.5 + i);
          s += `<g transform="translate(0 ${on ? -10 * Math.abs(Math.sin(t * 3)) : 0})"><rect x="${x - 60}" y="${480 - hgt}" width="120" height="${hgt}" rx="10" fill="${c}" stroke="${on ? CD_O : INK}" stroke-width="${on ? 10 : 6}"/>` + wick(x, 480 - hgt, 40) + flame(x, 480 - hgt - 30, 120, 34, t + i) + '</g>' + small(x, 505, k, 30, on ? CD_O : INK);
        });
      }
      s += '</g>' + (clk ? lab(1400, 200, p.b || 'candle clock', seg(tl, 0.6, 1.1), INK) : '');
      return out(p, s, tl, L);
    },
  };
})(MK);
