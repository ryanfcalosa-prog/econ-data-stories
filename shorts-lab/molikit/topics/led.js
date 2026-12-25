// Topic pack: LED light bulb. Wide scenes (1760 x 600): an old glowing-wire bulb vs an LED bulb, the LED bulb cut
// open, a diode with electrons and holes, an electron dropping a gap, white light from a blue chip, the
// direction of the light, slow dimming over the hours and bars.
//   templates: ld_race, ld_bulb, ld_diode, ld_drop, ld_white, ld_beam, ld_dim, ld_bars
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

  // --- shared drawings (ld prefix)
  const LD_Y = '#FFD43B', LD_B = '#4C6EF5', LD_R = '#FA5252', LD_G = '#40C057', LD_HOT = '#FF922B', LD_GR = '#ADB5BD', LD_E = '#228BE6';
  const ldDrift = (t, n = 14) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 131 + t * 160) % 1560), y = 110 + (i * 47) % 380 + 30 * Math.sin(t * 1.8 + i); g += `<circle cx="${x}" cy="${y}" r="${40 + 18 * rnd(i) + 10 * Math.sin(t * 2.5 + i)}" fill="#FFFFFF" opacity="0.7"/>`; } return g; };
  const wave = (x0, y0, x1, y1, ph, col, sw = 6, amp = 12, fr = 14) => { const dx = x1 - x0, dy = y1 - y0, L2 = Math.hypot(dx, dy) || 1, ux = dx / L2, uy = dy / L2; let d = ''; for (let i = 0; i <= 24; i++) { const s = i / 24, o = amp * Math.sin(s * fr + ph); d += (i ? 'L' : 'M') + (x0 + dx * s - uy * o).toFixed(1) + ',' + (y0 + dy * s + ux * o).toFixed(1); } return `<path d="${d}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`; };
  const heat = (x, y, t, n = 3, s = 1, op = 1) => { let g = ''; for (let i = 0; i < n; i++) { const q = (t * 0.7 + i / n) % 1; g += `<path d="M${x + (i - (n - 1) / 2) * 34 * s},${y - q * 100 * s} q${14 * s},${-18 * s} 0,${-36 * s} q${-14 * s},${-18 * s} 0,${-36 * s}" stroke="${LD_HOT}" stroke-width="${7 * s}" fill="none" stroke-linecap="round" opacity="${op * 0.9 * (1 - q)}"/>`; } return g; };
  const glow = (x, y, r, col, k) => `<circle cx="${x}" cy="${y}" r="${r * (1 + 0.6 * k)}" fill="${col}" opacity="${0.25 * k}"/><circle cx="${x}" cy="${y}" r="${r * (1 + 0.25 * k)}" fill="${col}" opacity="${0.35 * k}"/>`;
  // a bulb shape at (x, y): kind 'old' (glass with a glowing wire) or 'led' (dome over chips, fins below); lit 0..1
  const bulb = (x, y, kind, lit, t, k = 1) => {
    let s = glow(x, y - 40 * k, 120 * k, kind === 'old' ? LD_Y : '#FFF9DB', lit);
    if (kind === 'old') {
      s += `<path d="M${x - 70 * k},${y + 30 * k} C${x - 140 * k},${y - 40 * k} ${x - 110 * k},${y - 170 * k} ${x},${y - 170 * k} C${x + 110 * k},${y - 170 * k} ${x + 140 * k},${y - 40 * k} ${x + 70 * k},${y + 30 * k} Z" fill="#FFFBE6" opacity="0.9" stroke="${INK}" stroke-width="${6 * k}"/>`;
      s += `<path d="M${x - 24 * k},${y + 30 * k} L${x - 24 * k},${y - 50 * k} q12,-30 24,0 q12,-30 24,0 L${x + 24 * k},${y + 30 * k}" stroke="${lit > 0.1 ? LD_HOT : LD_GR}" stroke-width="${6 * k}" fill="none"/>`;
    } else {
      s += `<path d="M${x - 90 * k},${y - 40 * k} C${x - 90 * k},${y - 160 * k} ${x + 90 * k},${y - 160 * k} ${x + 90 * k},${y - 40 * k} Z" fill="#FFFFFF" opacity="0.95" stroke="${INK}" stroke-width="${6 * k}"/>`;
      for (let i = 0; i < 3; i++) s += `<rect x="${x - 50 * k + i * 36 * k}" y="${y - 58 * k}" width="${26 * k}" height="${14 * k}" rx="${3 * k}" fill="${lit > 0.1 ? LD_Y : LD_GR}" stroke="${INK}" stroke-width="${3 * k}"/>`;
      s += `<path d="M${x - 90 * k},${y - 40 * k} L${x + 90 * k},${y - 40 * k} L${x + 70 * k},${y + 30 * k} L${x - 70 * k},${y + 30 * k} Z" fill="#DEE2E6" stroke="${INK}" stroke-width="${6 * k}"/>`;
      for (let i = 0; i < 5; i++) s += `<line x1="${x - 70 * k + i * 35 * k}" y1="${y - 34 * k}" x2="${x - 58 * k + i * 29 * k}" y2="${y + 24 * k}" stroke="${INK}" stroke-width="${3 * k}"/>`;
    }
    s += `<rect x="${x - 50 * k}" y="${y + 30 * k}" width="${100 * k}" height="${70 * k}" rx="${10 * k}" fill="#ADB5BD" stroke="${INK}" stroke-width="${6 * k}"/>`;
    for (let i = 0; i < 3; i++) s += `<line x1="${x - 50 * k}" y1="${y + 46 * k + i * 18 * k}" x2="${x + 50 * k}" y2="${y + 52 * k + i * 18 * k}" stroke="${INK}" stroke-width="${4 * k}"/>`;
    return s;
  };
  const meter = (x, y, lv, col, lbl) => `<rect x="${x - 30}" y="${y - 220}" width="60" height="240" rx="14" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="${x - 20}" y="${y + 10 - 220 * lv}" width="40" height="${220 * lv}" rx="8" fill="${col}"/>`;

  // ================================================================ ld_race
  T.ld_race = {
    custom: true,
    desc: 'LED: an old glowing-wire bulb on the left and an LED bulb on the right, both switched on. mode heat: orange heat wiggles pour off the old bulb while its heat meter fills high and its light meter stays low; the LED bulb gives the same glow with only faint heat. mode life: a clock spins; the old bulb\'s wire snaps and it goes dark, then a fresh bulb pops in, while the LED keeps glowing and fades only a little.',
    fields: F,
    draw(p, tl, d, t, L) {
      const life = p.mode === 'life', cyc = (t * 0.3) % 1;
      let s = ldDrift(t);
      const oldLit = life ? (cyc < 0.7 ? 1 : 0) : 0.9 + 0.1 * Math.sin(t * 7), ledLit = life ? 1 - 0.25 * cyc : 0.95 + 0.05 * Math.sin(t * 3);
      s += `<g transform="translate(0 ${6 * Math.sin(t * 2)})">` + bulb(440, 330, 'old', oldLit, t, 1.1) + (oldLit > 0.5 && !life ? heat(440, 130, t, 4, 1.2) : '') + '</g>';
      if (life && cyc >= 0.7) s += `<path d="M420,250 l18,18 m4,-22 l18,22" stroke="${LD_R}" stroke-width="8" stroke-linecap="round"/>`;
      s += `<g transform="translate(0 ${6 * Math.sin(t * 2 + 1)})">` + bulb(1180, 330, 'led', ledLit, t, 1.1) + (!life ? heat(1180, 150, t, 2, 0.8, 0.35) : '') + '</g>';
      if (life) { const a = cyc * 2 * Math.PI; s += `<g transform="translate(810 180)"><circle r="60" fill="#FFF" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${48 * Math.sin(a * 4)}" y2="${-48 * Math.cos(a * 4)}" stroke="${LD_R}" stroke-width="7" stroke-linecap="round"/><line x1="0" y1="0" x2="${30 * Math.sin(a)}" y2="${-30 * Math.cos(a)}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/></g>`; }
      else { s += meter(690, 430, 0.85 + 0.03 * Math.sin(t * 4), LD_HOT) + meter(760, 430, 0.12 + 0.02 * Math.sin(t * 5), LD_Y) + meter(1430, 430, 0.2 + 0.03 * Math.sin(t * 4), LD_HOT) + meter(1500, 430, 0.75 + 0.03 * Math.sin(t * 5), LD_Y); s += small(725, 160, 'heat · light', 26) + small(1465, 160, 'heat · light', 26); }
      s += lab(440, 505, p.a || 'glowing wire', seg(tl, 0.6, 1.1), LD_HOT) + lab(1180, 505, p.b || 'LED', seg(tl, 1.1, 1.6), LD_B);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ld_bulb
  T.ld_bulb = {
    custom: true,
    desc: 'LED: one big LED bulb cut open, slowly turning: a white dome on top, small yellow chips on a board, metal fins below and the screw base. mode parts: the parts light up one after another, dome, chips, fins, base. mode heat: little orange dots flow from the chips down into the fins and drift out into the air. mode on: electricity zips up from the base as a blue spark and the chips light up.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'parts', cx = 880, cy = 330, k = 1.6 + 0.03 * Math.sin(t * 2);
      let s = ldDrift(t) + bulb(cx, cy, 'led', m === 'on' ? 0.6 + 0.4 * Math.sin(t * 3) : 0.8, t, k);
      if (m === 'parts') { const i = Math.floor(t * 0.8) % 4, ys = [cy - 160, cy - 95, cy - 20, cy + 100]; s += `<circle cx="${cx}" cy="${ys[i]}" r="${70 + 10 * Math.sin(t * 6)}" fill="none" stroke="${LD_R}" stroke-width="8" stroke-dasharray="16 10" transform="rotate(${t * 40} ${cx} ${ys[i]})"/>`; }
      if (m === 'heat') for (let i = 0; i < 16; i++) { const q = (t * 0.5 + i / 16) % 1, sx = cx - 60 + 120 * rnd(i), x = sx + (sx - cx) * 2.2 * clamp(q * 2 - 1), y = cy - 85 + 120 * clamp(q * 2) - 60 * clamp(q * 2 - 1); s += `<circle cx="${x}" cy="${y}" r="9" fill="${LD_HOT}" opacity="${1 - 0.7 * q}"/>`; }
      if (m === 'on') for (let i = 0; i < 3; i++) { const q = (t * 1.2 + i / 3) % 1, y = cy + 170 - 260 * q; s += `<path d="M${cx - 10},${y} l20,-16 l-14,0 l20,-18" stroke="${LD_E}" stroke-width="7" fill="none" stroke-linecap="round" opacity="${1 - q}"/>`; }
      s += lab(420, 160, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1340, 470, p.b || '', seg(tl, 1.1, 1.6), m === 'heat' ? LD_HOT : INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ld_diode
  T.ld_diode = {
    custom: true,
    desc: 'LED: a close-up of the chip as two blocks side by side. The left block (N) is crowded with blue electrons, the right block (P) with empty white holes, and a thin zone between them. mode off: everything jiggles in place and nothing crosses the zone. mode on: a battery pushes, the zone shrinks, electrons stream across, drop into holes and each one gives off a yellow flash of light.',
    fields: F,
    draw(p, tl, d, t, L) {
      const on = p.mode === 'on', zw = on ? 30 + 10 * Math.sin(t * 4) : 120 + 6 * Math.sin(t * 2), mx = 880;
      let s = ldDrift(t) + `<rect x="260" y="110" width="${mx - 260 - zw / 2}" height="360" fill="#E7F5FF" stroke="${INK}" stroke-width="6"/><rect x="${mx + zw / 2}" y="110" width="${1500 - mx - zw / 2}" height="360" fill="#FFF0F6" stroke="${INK}" stroke-width="6"/><rect x="${mx - zw / 2}" y="110" width="${zw}" height="360" fill="#F8F9FA" stroke="${INK}" stroke-width="3" stroke-dasharray="10 8"/>`;
      s += big(420, 175, 'N', 60, LD_E) + big(1340, 175, 'P', 60, LD_R);
      for (let i = 0; i < 18; i++) { const r = Math.floor(i / 6), c = i % 6; let x = 330 + c * 85 + 8 * Math.sin(t * 9 + i), y = 230 + r * 85 + 8 * Math.cos(t * 8 + i);
        if (on) { const q = (t * 0.5 + rnd(i)) % 1; x = 330 + c * 85 * (1 - q) + (mx + 40 + 300 * rnd(i + 5) - 330) * q * q; }
        s += `<circle cx="${x}" cy="${y}" r="16" fill="${LD_E}" stroke="${INK}" stroke-width="3" opacity="${on && x > mx + 30 ? 0 : 1}"/>`; }
      for (let i = 0; i < 18; i++) { const r = Math.floor(i / 6), c = i % 6, x = mx + 90 + c * 85 + 6 * Math.sin(t * 7 + i), y = 230 + r * 85 + 6 * Math.cos(t * 6 + i); s += `<circle cx="${x}" cy="${y}" r="16" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`; }
      if (on) for (let i = 0; i < 5; i++) { const q = (t * 0.9 + i / 5) % 1, x = mx + 30 + 260 * rnd(i + 2), y = 160 + 290 * rnd(i + 9); s += `<circle cx="${x}" cy="${y}" r="${8 + 40 * q}" fill="${LD_Y}" opacity="${0.9 * (1 - q)}"/>`; }
      if (on) s += `<rect x="760" y="${490 + 4 * Math.sin(t * 5)}" width="240" height="40" rx="8" fill="${LD_G}" stroke="${INK}" stroke-width="5"/>` + small(880, 520, '+ battery −', 26, '#FFFFFF');
      s += lab(420, 505, p.a || 'extra electrons', seg(tl, 0.6, 1.1), LD_E) + lab(1340, 505, p.b || 'holes', seg(tl, 1.1, 1.6), LD_R);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ ld_drop
  T.ld_drop = {
    custom: true,
    desc: 'LED: two shelves, a high one and a low one, with a gap between. An electron on the high shelf drops to the low shelf and a wavy light ray shoots out sideways, again and again. mode red: a small gap and a long red wave; mode blue: a big gap and a short blue wave; mode ir: a tiny gap and a long grey wave that fades out, light we can\'t see.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'red', gap = { red: 180, blue: 300, ir: 70 }[m] || 180, col = { red: LD_R, blue: LD_B, ir: LD_GR }[m] || LD_R, fr = { red: 9, blue: 20, ir: 5 }[m] || 9;
      const top = 300 - gap / 2, bot = 300 + gap / 2, q = (t * 0.6) % 1, f = eio(clamp(q * 2.5));
      let s = ldDrift(t) + `<rect x="300" y="${top - 16}" width="460" height="24" rx="8" fill="#DEE2E6" stroke="${INK}" stroke-width="5"/><rect x="300" y="${bot - 8}" width="460" height="24" rx="8" fill="#DEE2E6" stroke="${INK}" stroke-width="5"/>`;
      s += `<path d="M260,${top} L260,${bot}" stroke="${INK}" stroke-width="5"/><path d="M248,${top + 14} L260,${top} L272,${top + 14} M248,${bot - 14} L260,${bot} L272,${bot - 14}" stroke="${INK}" stroke-width="5" fill="none"/>`;
      s += `<circle cx="${530 + 40 * Math.sin(t * 2)}" cy="${top - 40 + (bot - top) * f}" r="26" fill="${LD_E}" stroke="${INK}" stroke-width="4"/>`;
      if (q > 0.35) { const g = clamp((q - 0.35) / 0.65); s += `<g opacity="${m === 'ir' ? 0.8 * (1 - g) : 1}">${wave(800, 300, 800 + 700 * g + 10, 300, -t * 12, col, 10, 34, fr * (0.3 + g))}</g>`; }
      s += lab(1300, 140, p.a || '', seg(tl, 0.6, 1.1), col) + lab(530, 505, p.b || 'the gap', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ ld_white
  T.ld_white = {
    custom: true,
    desc: 'LED: a blue chip shining up into a yellow coating. Blue rays leave the chip; part of them turn yellow as they pass through the coating, and blue and yellow together reach a white circle that pulses. mode rgb: three chips, red, green and blue, shine into one spot and their colors overlap to make white in the middle.',
    fields: F,
    draw(p, tl, d, t, L) {
      const rgb = p.mode === 'rgb';
      let s = ldDrift(t);
      if (!rgb) {
        s += `<rect x="420" y="400" width="160" height="60" rx="10" fill="${LD_B}" stroke="${INK}" stroke-width="6"/><path d="M380,380 Q500,${300 + 10 * Math.sin(t * 2)} 620,380 Z" fill="${LD_Y}" opacity="0.85" stroke="${INK}" stroke-width="5"/>`;
        for (let i = 0; i < 6; i++) { const q = (t * 0.6 + i / 6) % 1, ang = -1.1 + 0.44 * i, x0 = 500 + 120 * Math.cos(ang) * 0.3, y0 = 370, x1 = x0 + 700 * q, y1 = y0 - 120 + 40 * i * 0.4 - 60 * q; s += wave(x0, y0, Math.max(x0 + 2, x1), y1, -t * 10 + i, i % 2 ? LD_Y : LD_B, 6, 8, 12); }
        s += `<circle cx="1320" cy="280" r="${120 + 10 * Math.sin(t * 3)}" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/><circle cx="1320" cy="280" r="${150 + 14 * Math.sin(t * 3)}" fill="none" stroke="${LD_Y}" stroke-width="6" opacity="0.6"/>`;
      } else {
        const r = 150, C = [[LD_R, 760, 230], [LD_G, 1000, 230], [LD_B, 880, 400]];
        C.forEach(([c, x, y], i) => { const ox = 30 * Math.sin(t * 1.4 + i * 2), oy = 20 * Math.cos(t * 1.2 + i); s += `<circle cx="${x + ox}" cy="${y + oy}" r="${r}" fill="${c}" opacity="0.55" style="mix-blend-mode:screen"/>`; });
        s += `<circle cx="880" cy="290" r="${46 + 6 * Math.sin(t * 4)}" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`;
        [[LD_R, 300], [LD_G, 420], [LD_B, 540]].forEach(([c, x], i) => { s += `<rect x="${x - 40}" y="${430 + 6 * Math.sin(t * 3 + i)}" width="80" height="44" rx="8" fill="${c}" stroke="${INK}" stroke-width="5"/>`; });
      }
      s += lab(500, 505, p.a || (rgb ? 'red, green, blue' : 'blue chip'), seg(tl, 0.6, 1.1), LD_B) + lab(1320, 505, p.b || 'white', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ld_beam
  T.ld_beam = {
    custom: true,
    desc: 'LED: light rays streaming out of a bulb. mode led: an LED bulb pointing down sends its rays out in one wide cone toward the floor, with a bright pool where they land. mode all: an old glowing-wire bulb sends rays out in every direction, up, sideways and down, and the ceiling glows too.',
    fields: F,
    draw(p, tl, d, t, L) {
      const all = p.mode === 'all', cx = 880, cy = 200;
      let s = ldDrift(t) + `<rect x="200" y="90" width="1360" height="14" fill="#DEE2E6"/><rect x="200" y="500" width="1360" height="20" fill="#DEE2E6"/>`;
      const n = all ? 14 : 9;
      for (let i = 0; i < n; i++) { const q = (t * 0.7 + i / n) % 1, ang = all ? (i / n) * 2 * Math.PI : Math.PI / 2 + (i - (n - 1) / 2) * 0.13, r0 = 80, r1 = 80 + 320 * q; s += `<line x1="${cx + r0 * Math.cos(ang)}" y1="${cy + 40 + r0 * Math.sin(ang)}" x2="${cx + r1 * Math.cos(ang)}" y2="${cy + 40 + r1 * Math.sin(ang)}" stroke="${LD_Y}" stroke-width="8" stroke-linecap="round" opacity="${1 - q}"/>`; }
      s += `<ellipse cx="${cx}" cy="505" rx="${all ? 240 : 200}" ry="18" fill="${LD_Y}" opacity="${all ? 0.35 : 0.8 + 0.2 * Math.sin(t * 3)}"/>` + (all ? `<ellipse cx="${cx}" cy="100" rx="260" ry="14" fill="${LD_Y}" opacity="0.4"/>` : '');
      s += `<g transform="translate(${cx} ${cy + 40}) rotate(180) translate(${-cx} ${-cy - 40})">` + bulb(cx, cy + 80, all ? 'old' : 'led', 1, t, 0.7) + '</g>';
      s += lab(360, 300, p.a || (all ? 'every way' : 'one way'), seg(tl, 0.6, 1.1), INK) + lab(1400, 300, p.b || '', seg(tl, 1.1, 1.6), LD_HOT);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ld_dim
  T.ld_dim = {
    custom: true,
    desc: 'LED: a brightness-over-time chart. A line marked 70% runs across. As a clock-hand sweep moves right, the old bulb\'s line stays flat and then drops straight to zero, while the LED\'s line sinks slowly and finally touches the 70% line, which flashes.',
    fields: F,
    draw(p, tl, d, t, L) {
      const q = (t * 0.18) % 1, X0 = 320, X1 = 1500, Y0 = 470, Y1 = 130, x = X0 + (X1 - X0) * q, yv = v => Y0 - (Y0 - Y1) * v;
      let s = ldDrift(t) + `<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="${INK}" stroke-width="6"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1 - 20}" stroke="${INK}" stroke-width="6"/>`;
      const hit = q > 0.85; s += `<line x1="${X0}" y1="${yv(0.7)}" x2="${X1}" y2="${yv(0.7)}" stroke="${LD_R}" stroke-width="5" stroke-dasharray="16 10" opacity="${hit ? 0.5 + 0.5 * Math.sin(t * 12) : 0.7}"/>` + small(X1 + 60, yv(0.7) + 10, '70%', 30, LD_R);
      const oldEnd = X0 + (X1 - X0) * 0.12; let dOld = `M${X0},${yv(1)} L${Math.min(x, oldEnd)},${yv(1)}`; if (x > oldEnd) dOld += ` L${oldEnd},${Y0}`;
      s += `<path d="${dOld}" stroke="${LD_HOT}" stroke-width="9" fill="none"/>`;
      let dLed = ''; for (let i = 0; i <= 40; i++) { const xx = X0 + (x - X0) * i / 40, v = 1 - 0.3 * Math.pow((xx - X0) / (X1 - X0) / 0.85, 1.4); dLed += (i ? 'L' : 'M') + xx.toFixed(1) + ',' + yv(Math.max(0.6, v)).toFixed(1); }
      s += `<path d="${dLed}" stroke="${LD_B}" stroke-width="9" fill="none"/><circle cx="${x}" cy="${yv(Math.max(0.6, 1 - 0.3 * Math.pow(q / 0.85, 1.4)))}" r="14" fill="${LD_B}" stroke="${INK}" stroke-width="4"/>`;
      s += lab(560, 160, p.a || 'old bulb', seg(tl, 0.6, 1.1), LD_HOT) + lab(1100, 505, p.b || 'LED', seg(tl, 1.1, 1.6), LD_B);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ld_bars
  T.ld_bars = {
    custom: true,
    desc: 'LED: a small LED bulb glowing beside bars (items: label, val) that grow to their values; unit text from a.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', a: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3), n = Math.max(1, I.length), mx = Math.max(1, ...I.map(it => Number(it.val ?? 1)));
      let s = ldDrift(t) + `<g transform="translate(0 ${8 * Math.sin(t * 2)})">` + bulb(360, 340, 'led', 0.8 + 0.2 * Math.sin(t * 3), t, 1) + '</g>';
      s += `<line x1="700" y1="470" x2="1600" y2="470" stroke="${INK}" stroke-width="6"/>`;
      I.forEach((it, i) => {
        const x = 720 + (i + 0.5) * (860 / n), k = eo(seg(tl, 0.4 + i * 0.5, 1.4 + i * 0.5)), h = Math.max(8, 300 * Number(it.val ?? 1) / mx * k) + 6 * Math.sin(t * 3 + i);
        s += `<rect x="${x - 80}" y="${470 - h}" width="160" height="${h}" rx="12" fill="${[LD_HOT, LD_B, LD_G][i]}" stroke="${INK}" stroke-width="5"/>`;
        if (k > 0.6) s += small(x, 455 - h, Number(it.val).toLocaleString("en-US"), 34);
        s += lab(x, 515, it.label, seg(tl, 0.7 + i * 0.5, 1.2 + i * 0.5), INK, 26);
      });
      s += lab(1150, 100, p.a || '', seg(tl, 1.2, 1.7), INK);
      return out(p, s, tl, L);
    },
  };
})(MK);
