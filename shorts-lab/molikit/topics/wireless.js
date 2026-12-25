// Topic pack: wireless chargers (how power crosses a gap with no cable). Wide scenes (1760 x 600), drawn large for
// phones, one label at most: phone and pad, the two coils and their field, the flipping current, the induced current,
// the rectifier, the toothbrush base, magnets, the signals between phone and pad, energy losses, and metal on the pad.
//   templates: wc_pad, wc_coils, wc_ac, wc_induce, wc_rect, wc_brush, wc_magnet, wc_talk, wc_loss, wc_metal, wc_history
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

  // --- shared drawings (wc prefix)
  const WC_B = '#1C7ED6', WC_R = '#E03131', WC_O = '#F08C00', WC_G = '#2F9E44', WC_K = '#495057', WC_S = '#CED4DA', WC_CU = '#D9480F', WC_P = '#7048E8';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const wcDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 80 + ((i * 151 + t * 50) % 1600), y = 100 + (i * 67) % 420 + 14 * Math.sin(t * 1.5 + i); g += `<circle cx="${x}" cy="${y}" r="${6 + 5 * rnd(i + 4)}" fill="#FFFFFF" opacity="0.5"/>`; } return g; };
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const phone = (x, y, sc = 1, glow = 0) => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-110" y="-200" width="220" height="400" rx="34" fill="#212529" stroke="${INK}" stroke-width="6"/><rect x="-94" y="-176" width="188" height="340" rx="16" fill="${glow > 0 ? '#D3F9D8' : '#343A40'}"/>${glow > 0 ? `<rect x="-40" y="-40" width="80" height="120" rx="10" fill="none" stroke="${WC_G}" stroke-width="8"/><rect x="-20" y="${80 - 110 * glow}" width="40" height="${110 * glow}" fill="${WC_G}"/><rect x="-16" y="-52" width="32" height="12" rx="4" fill="${WC_G}"/>` : ''}</g>`;
  const pad = (x, y, w = 520, on = 0, t = 0) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="18" rx="${w / 2}" ry="40" fill="#ADB5BD"/><ellipse cx="0" cy="0" rx="${w / 2}" ry="40" fill="#F1F3F5" stroke="${INK}" stroke-width="6"/>${on ? [0, 1, 2].map((i) => { const r = ((t * 0.6 + i / 3) % 1); return `<ellipse cx="0" cy="0" rx="${w * 0.45 * r}" ry="${34 * r}" fill="none" stroke="${WC_B}" stroke-width="5" opacity="${1 - r}"/>`; }).join('') : ''}</g>`;
  const coil = (x, y, r = 200, col = WC_CU, turns = 6, sq = 0.32) => { let g = ''; for (let i = 0; i < turns; i++) { const rr = r * (0.35 + 0.65 * i / (turns - 1)); g += `<ellipse cx="${x}" cy="${y}" rx="${rr}" ry="${rr * sq}" fill="none" stroke="${col}" stroke-width="9"/>`; } return g; };
  const fieldLoops = (x, y1, y2, t, s = 1, op = 1) => { let g = ''; for (let i = 1; i <= 3; i++) { const w = 120 * i * s, ph = (t * 2 + i) % 6.28; g += `<path d="M${x - 40 * i},${y2} C${x - w - 60},${y2} ${x - w - 60},${y1} ${x - 40 * i},${y1} M${x + 40 * i},${y2} C${x + w + 60},${y2} ${x + w + 60},${y1} ${x + 40 * i},${y1}" fill="none" stroke="${WC_B}" stroke-width="6" stroke-dasharray="20 14" stroke-dashoffset="${-t * 60}" opacity="${op * (0.6 + 0.4 * Math.sin(ph))}"/>`; } return g; };
  const dots = (cx, cy, rx, ry, t, n = 10, col = WC_O, dir = 1) => { let g = ''; for (let i = 0; i < n; i++) { const a = dir * t * 2 + i * 6.283 / n; g += `<circle cx="${cx + rx * Math.cos(a)}" cy="${cy + ry * Math.sin(a)}" r="13" fill="${col}" stroke="${INK}" stroke-width="3"/>`; } return g; };
  const heat = (x, y, t, n = 3) => { let g = ''; for (let i = 0; i < n; i++) { const yy = y - ((t * 60 + i * 50) % 150); g += `<path d="M${x + i * 50},${yy} q-18,-20 0,-40 q18,-20 0,-40" fill="none" stroke="${WC_R}" stroke-width="7" stroke-linecap="round" opacity="${0.9 - ((t * 60 + i * 50) % 150) / 170}"/>`; } return g; };

  // ================================================================ wc_pad
  T.wc_pad = {
    custom: true,
    desc: 'Wireless charger: a big phone and a round charging pad. mode cable: the phone with a charging cable plugged into its bottom, the cable wiggling. mode pad (default): the phone lies on the glowing pad and its battery bar fills. mode side: the phone sits off to one side of the pad, battery not filling, a red X blinking. mode lift: the phone hovers above the pad with a growing gap arrow and the glow fading. mode car: an electric car parked over a flat charging pad in the ground, purple field lines rising. mode cat: the same car while a cat walks underneath.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'pad'; let s = wcDrift(t) + g0(t); const fill = ((t * 0.25) % 1);
      if (m === 'cable') { s += `<g transform="translate(${30 * Math.sin(t * 1.4)} ${12 * Math.sin(t * 2.1)})">` + phone(880, 300, 1.05, 0) + `</g>` + `<path d="M880,515 C${880 + 140 * Math.sin(t * 2)},600 ${700 + 120 * Math.sin(t * 1.5)},560 ${520 + 60 * Math.sin(t)},590" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><rect x="860" y="505" width="40" height="30" rx="6" fill="${WC_K}"/>`; for (let i = 0; i < 6; i++) { const k = (t * 0.5 + i / 6) % 1; s += `<circle cx="${520 + 360 * k}" cy="${590 - 75 * Math.sin(k * 3.14)}" r="14" fill="${WC_O}" stroke="${INK}" stroke-width="3"/>`; } }
      else if (m === 'car' || m === 'cat') { s += `<rect x="300" y="500" width="1160" height="40" fill="#868E96"/><rect x="700" y="480" width="360" height="30" rx="10" fill="#F1F3F5" stroke="${INK}" stroke-width="5"/>` + `<g transform="translate(880 380)"><path d="M-420,60 L-400,-40 Q-360,-120 -220,-130 L200,-130 Q330,-120 400,-30 L430,60 Z" fill="${WC_B}" stroke="${INK}" stroke-width="7"/><path d="M-300,-40 L-240,-110 L180,-110 L260,-40 Z" fill="#D0EBFF" stroke="${INK}" stroke-width="5"/><circle cx="-260" cy="70" r="56" fill="${INK}"/><circle cx="270" cy="70" r="56" fill="${INK}"/></g>`; for (let i = 0; i < 3; i++) { const r = (t * 0.8 + i / 3) % 1; s += `<path d="M${800 - 40 * r},${478 - 50 * r} L${960 + 40 * r},${478 - 50 * r}" stroke="${WC_P}" stroke-width="6" opacity="${1 - r}"/>`; }
        if (m === 'cat') { const cx = 300 + ((t * 120) % 1200); s += `<g transform="translate(${cx} 470)"><ellipse cx="0" cy="0" rx="50" ry="26" fill="${WC_O}" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="-16" r="20" fill="${WC_O}" stroke="${INK}" stroke-width="4"/><path d="M40,-32 l6,-16 l8,14 M56,-32 l8,-14 l4,16" fill="${WC_O}" stroke="${INK}" stroke-width="3"/><path d="M-50,-6 q-30,-30 -10,-50" fill="none" stroke="${INK}" stroke-width="6"/></g>`; } }
      else if (m === 'side') { s += pad(700, 470, 560, 1, t) + `<g transform="rotate(-80 1240 360)">${phone(1240, 360, 0.8, 0)}</g><text x="1300" y="210" font-size="110" font-weight="900" fill="${WC_R}" opacity="${0.5 + 0.5 * Math.sin(t * 4)}">X</text>`; }
      else if (m === 'lift') { const gap = 40 + 120 * (0.5 + 0.5 * Math.sin(t * 1.2)); s += pad(880, 500, 600, 1, t) + `<g opacity="${1 - gap / 260}"><ellipse cx="880" cy="500" rx="200" ry="26" fill="${WC_B}" opacity="0.25"/></g><g transform="rotate(-80 880 ${470 - gap})">${phone(880, 470 - gap, 0.8, 0)}</g><path d="M1240,${470 - gap} L1240,490" stroke="${WC_R}" stroke-width="8"/><path d="M1220,${490 - 20} l20,20 l20,-20 M1220,${470 - gap + 20} l20,-20 l20,20" fill="none" stroke="${WC_R}" stroke-width="8"/>`; }
      else { s += pad(880, 470, 640, 1, t) + `<g transform="rotate(-80 880 400)">${phone(880, 400, 0.85, fill)}</g>`; }
      const def = { cable: 'plugged in', pad: 'no wire at all', side: 'off to one side', lift: 'too far away', car: 'a coil in the ground', cat: 'sensors watch the area' }[m];
      s += '</g>' + L1(1300, 112, p.a || def, seg(tl, 0.6, 1.1), m === 'side' || m === 'lift' ? WC_R : INK);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ wc_coils
  T.wc_coils = {
    custom: true,
    desc: 'Wireless charger: a large cutaway with two flat copper coils, one in the phone above and one in the pad below. mode pair (default): the two coils stacked, both glowing gently. mode field: blue dashed field loops run from the bottom coil up through the top coil. mode far: the top coil drifts far up and only faint field lines reach it. mode offset: the top coil slides sideways so it only half covers the bottom one. mode flat: one big flat spiral coil seen from above with current dots circling it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'pair'; let s = wcDrift(t) + g0(t);
      if (m === 'flat') { s += coil(880, 320, 250, WC_CU, 7, 1) + dots(880, 320, 250, 250, t, 10, WC_O); s += '</g>' + L1(330, 112, p.a || 'a flat spiral coil', seg(tl, 0.6, 1.1), WC_CU); return out(p, s, tl, L, 'living_room'); }
      const topY = m === 'far' ? 120 + 20 * Math.sin(t) : 200, dx = m === 'offset' ? 260 + 60 * Math.sin(t * 1.3) : 0;
      s += `<rect x="460" y="${topY - 50}" width="840" height="100" rx="20" fill="#343A40" opacity="0.15"/><rect x="460" y="410" width="840" height="100" rx="20" fill="#ADB5BD" opacity="0.4"/>`;
      if (m === 'field' || m === 'far' || m === 'offset') s += fieldLoops(880, topY + 30, 440, t, m === 'far' ? 0.7 : 1, m === 'far' ? 0.35 : 1);
      s += coil(880, 460, 300, WC_CU) + coil(880 + dx, topY, 260, WC_CU);
      if (m === 'pair') s += `<ellipse cx="880" cy="460" rx="${300 + 10 * Math.sin(t * 3)}" ry="${100 + 3 * Math.sin(t * 3)}" fill="none" stroke="${WC_O}" stroke-width="4" opacity="0.6"/><ellipse cx="880" cy="${topY}" rx="${260 + 10 * Math.sin(t * 3 + 1)}" ry="${86}" fill="none" stroke="${WC_O}" stroke-width="4" opacity="0.6"/>`;
      const def = { pair: 'two coils', field: 'magnetic field', far: 'gap too big', offset: 'coils misaligned' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), m === 'far' || m === 'offset' ? WC_R : WC_B);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ wc_ac
  T.wc_ac = {
    custom: true,
    desc: 'Wireless charger: the current in the pad coil. mode wave (default): a big wave scrolling left to right, a dot riding it up and down, plus and minus swapping. mode poles: the pad coil seen side-on as an electromagnet with big N and S letters that swap ends over and over while field arrows flip direction.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'wave'; let s = wcDrift(t) + g0(t);
      if (m === 'poles') { const f = Math.sin(t * 3), up = f > 0; s += coil(880, 330, 280, WC_CU, 6, 0.32) + `<text x="880" y="${up ? 170 : 520}" text-anchor="middle" font-size="110" font-weight="900" fill="${WC_R}">N</text><text x="880" y="${up ? 520 : 170}" text-anchor="middle" font-size="110" font-weight="900" fill="${WC_B}">S</text>`; for (let i = -2; i <= 2; i++) { const x = 880 + i * 150; s += `<path d="M${x},${up ? 260 : 400} L${x},${up ? 200 : 460}" stroke="${WC_P}" stroke-width="10"/><path d="M${x - 22},${up ? 222 : 438} L${x},${up ? 196 : 464} L${x + 22},${up ? 222 : 438}" fill="none" stroke="${WC_P}" stroke-width="10"/>`; } }
      else { s += `<line x1="200" y1="320" x2="1560" y2="320" stroke="${WC_K}" stroke-width="5"/>`; let d1 = ''; for (let x = 200; x <= 1560; x += 10) d1 += (x === 200 ? 'M' : 'L') + x + ',' + (320 - 170 * Math.sin((x - 200) / 140 - t * 3)); s += `<path d="${d1}" fill="none" stroke="${WC_O}" stroke-width="12"/>`; const dy = 320 - 170 * Math.sin(5 - t * 3); s += `<circle cx="900" cy="${dy}" r="26" fill="${WC_R}" stroke="${INK}" stroke-width="5"/><text x="150" y="190" font-size="90" font-weight="900" fill="${WC_R}" text-anchor="middle">${Math.sin(t * 3) > 0 ? '+' : '-'}</text>`; }
      s += '</g>' + L1(1300, 505, p.a || (m === 'poles' ? 'poles keep flipping' : 'current keeps flipping'), seg(tl, 0.6, 1.1), WC_O);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ wc_induce
  T.wc_induce = {
    custom: true,
    desc: 'Wireless charger: the phone coil catching the changing field. mode flow (default): orange electrons race around the big phone coil while blue field lines pulse through its middle, switching direction. mode still: the same coil under a steady field that does not change, the electrons sitting still. mode meter: a big dial needle wired to the coil swinging left and right as the field changes.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'flow'; let s = wcDrift(t) + g0(t); const f = Math.sin(t * 3);
      s += coil(880, 330, 330, WC_CU, 5, 0.38);
      for (let i = -2; i <= 2; i++) { const x = 880 + i * 90, up = m === 'still' ? true : f > 0; s += `<path d="M${x},${up ? 460 : 200} L${x},${up ? 200 : 460}" stroke="${WC_B}" stroke-width="8" stroke-dasharray="18 12" stroke-dashoffset="${-t * 40}" opacity="${m === 'still' ? 0.6 : 0.4 + 0.6 * Math.abs(f)}"/>`; }
      if (m === 'flow') s += dots(880, 330, 330, 125, t * (f > 0 ? 1 : -1) + 0.0001, 12, WC_O);
      else if (m === 'still') s += dots(880, 330, 330, 125, 0.4, 12, '#ADB5BD');
      else { s += `<circle cx="1440" cy="300" r="140" fill="#FFF" stroke="${INK}" stroke-width="7"/><line x1="1440" y1="300" x2="${1440 + 120 * Math.sin(f * 1.1)}" y2="${300 - 120 * Math.cos(f * 1.1)}" stroke="${WC_R}" stroke-width="10" stroke-linecap="round"/><path d="M1210,330 L1300,300" stroke="${INK}" stroke-width="6"/>`; }
      const def = { flow: 'current flows', still: 'steady field: nothing', meter: 'voltage appears' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), m === 'still' ? WC_K : WC_O);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ wc_rect
  T.wc_rect = {
    custom: true,
    desc: 'Wireless charger: inside the phone, a big rectifier box. mode gate (default): back-and-forth current dots arrive on the left; a one-way gate arrow lets dots through only in one direction, the others bounce back. mode out: a smooth one-way stream flows from the box into a big battery that fills.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'gate'; let s = wcDrift(t) + g0(t);
      s += `<rect x="700" y="190" width="360" height="260" rx="30" fill="#E9ECEF" stroke="${INK}" stroke-width="7"/><path d="M800,320 L940,240 L940,400 Z" fill="${WC_G}" stroke="${INK}" stroke-width="5"/><rect x="940" y="240" width="18" height="160" fill="${INK}"/>`;
      if (m === 'gate') { for (let i = 0; i < 7; i++) { const k = (t * 0.5 + i / 7) % 1, x = 160 + 520 * k, back = i % 2 === 1; s += `<circle cx="${back ? 680 - 520 * k : x}" cy="${320 + 60 * Math.sin(k * 12)}" r="16" fill="${back ? '#ADB5BD' : WC_O}" stroke="${INK}" stroke-width="3"/>`; } for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; s += `<circle cx="${1080 + 500 * k}" cy="320" r="16" fill="${WC_O}" stroke="${INK}" stroke-width="3"/>`; } }
      else { const lv = (t * 0.3) % 1; s += `<rect x="1240" y="170" width="300" height="300" rx="24" fill="#FFF" stroke="${INK}" stroke-width="8"/><rect x="1350" y="140" width="80" height="30" rx="8" fill="${INK}"/><rect x="1262" y="${448 - 256 * lv}" width="256" height="${256 * lv}" fill="${WC_G}"/>`; for (let i = 0; i < 5; i++) { const k = (t * 0.7 + i / 5) % 1; s += `<circle cx="${1060 + 170 * k}" cy="320" r="14" fill="${WC_O}" stroke="${INK}" stroke-width="3"/>`; } }
      s += '</g>' + L1(880, 112, p.a || (m === 'gate' ? 'one way only' : 'steady current in'), seg(tl, 0.6, 1.1), WC_G);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ wc_brush
  T.wc_brush = {
    custom: true,
    desc: 'Wireless charger: an electric toothbrush and its base. mode peg (default): a cutaway of the base with a coil around an iron peg poking up into the hollow bottom of the brush, which has its own coil; magnetism glows along the peg. mode wet: the brush on its base by a sink with water drops falling and no metal contacts showing. mode transformer: a classic transformer, two coils on an iron ring, that splits apart into a base half and a brush half.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'peg'; let s = wcDrift(t) + g0(t);
      if (m === 'transformer') { const sp = 120 * (0.5 + 0.5 * Math.sin(t * 1.2)); s += `<path d="M640,${200 - sp} L1120,${200 - sp} L1120,${300 - sp} L640,${300 - sp} Z" fill="none" stroke="${WC_K}" stroke-width="40"/><path d="M640,${340 + 0} L1120,340 L1120,460 L640,460 Z" fill="none" stroke="${WC_K}" stroke-width="40"/>`; for (let i = 0; i < 5; i++) { s += `<ellipse cx="660" cy="${210 - sp + i * 18}" rx="50" ry="10" fill="none" stroke="${WC_CU}" stroke-width="8"/><ellipse cx="660" cy="${360 + i * 20}" rx="50" ry="10" fill="none" stroke="${WC_CU}" stroke-width="8"/>`; } }
      else { const bx = 880; s += `<rect x="${bx - 160}" y="400" width="320" height="120" rx="40" fill="#F8F9FA" stroke="${INK}" stroke-width="7"/><path d="M${bx - 70},${410} C${bx - 80},200 ${bx - 60},80 ${bx},60 C${bx + 60},80 ${bx + 80},200 ${bx + 70},410 Z" fill="#E7F5FF" stroke="${INK}" stroke-width="7"/><rect x="${bx - 12}" y="10" width="24" height="60" rx="8" fill="#FFF" stroke="${INK}" stroke-width="5"/>`;
        if (m === 'peg') { s += `<rect x="${bx - 18}" y="330" width="36" height="150" fill="${WC_K}"/><rect x="${bx - 18}" y="330" width="36" height="150" fill="${WC_B}" opacity="${0.3 + 0.3 * Math.sin(t * 3)}"/>`; for (let i = 0; i < 4; i++) { s += `<ellipse cx="${bx}" cy="${430 + i * 14}" rx="60" ry="10" fill="none" stroke="${WC_CU}" stroke-width="7"/><ellipse cx="${bx}" cy="${330 + i * 14}" rx="54" ry="9" fill="none" stroke="${WC_CU}" stroke-width="7"/>`; } }
        else { for (let i = 0; i < 6; i++) { const y = (t * 120 + i * 80) % 480; s += `<path d="M${640 + i * 90},${y} q-14,26 0,36 q14,-10 0,-36" fill="${WC_B}" opacity="0.8"/>`; } s += `<rect x="1180" y="420" width="380" height="100" rx="30" fill="#DEE2E6" stroke="${INK}" stroke-width="6"/>`; } }
      const def = { peg: 'iron peg links coils', wet: 'no bare contacts', transformer: 'a split transformer' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L, 'bathroom');
    },
  };

  // ================================================================ wc_magnet
  T.wc_magnet = {
    custom: true,
    desc: 'Wireless charger: alignment magnets. mode snap (default): a phone slides toward a puck-shaped charger and snaps into the center, a ring of small magnets glowing. mode ring: a close-up of the charging coil with a ring of red and blue magnet blocks around it, pulsing.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'snap'; let s = wcDrift(t) + g0(t);
      const ring = (cx, cy, r, n, ph) => { let g = ''; for (let i = 0; i < n; i++) { const a = i * 6.283 / n; g += `<rect x="${cx + r * Math.cos(a) - 16}" y="${cy + r * Math.sin(a) - 16}" width="32" height="32" rx="6" fill="${i % 2 ? WC_R : WC_B}" stroke="${INK}" stroke-width="3" opacity="${0.6 + 0.4 * Math.sin(ph + i)}"/>`; } return g; };
      if (m === 'ring') { s += coil(880, 320, 170, WC_CU, 5, 1) + ring(880, 320, 240, 18, t * 3); }
      else { const k = clamp(((t * 0.4) % 1.3) / 0.8), x = 1500 - 620 * eio(k); s += `<circle cx="880" cy="320" r="190" fill="#F1F3F5" stroke="${INK}" stroke-width="7"/>` + ring(880, 320, 150, 14, t * 3) + `<g opacity="0.85">${phone(x, 320, 1, 0)}</g>`; if (k >= 1) s += `<circle cx="880" cy="320" r="${230 + 20 * Math.sin(t * 6)}" fill="none" stroke="${WC_G}" stroke-width="8"/>`; }
      s += '</g>' + L1(1440, 112, p.a || (m === 'ring' ? 'ring of magnets' : 'snaps into place'), seg(tl, 0.6, 1.1), WC_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ wc_talk
  T.wc_talk = {
    custom: true,
    desc: 'Wireless charger: phone and pad signalling. mode ping (default): an empty pad sends out small test pulses, then a phone lands and the pad lights up. mode talk: the phone on the pad sends little green message bubbles down into the pad. mode stop: the phone battery reads full and the pad rings fade out to off.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'ping'; let s = wcDrift(t) + g0(t);
      if (m === 'ping') { const k = (t * 0.3) % 1, landed = k > 0.55; s += pad(880, 470, 640, landed ? 1 : 0, t); for (let i = 0; i < 3; i++) { const r = (t * 1.2 + i / 3) % 1; if (!landed) s += `<path d="M${880 - 200 * r},${440 - 160 * r} Q880,${380 - 200 * r} ${880 + 200 * r},${440 - 160 * r}" fill="none" stroke="${WC_P}" stroke-width="7" opacity="${1 - r}"/>`; } s += `<g transform="rotate(-80 880 ${landed ? 400 : 120 + 500 * k})">${phone(880, landed ? 400 : 120 + 500 * k, 0.85, landed ? 0.3 : 0)}</g>`; }
      else { const full = m === 'stop'; s += pad(880, 470, 640, full ? 0 : 1, t) + `<g transform="rotate(-80 880 400)">${phone(880, 400, 0.85, full ? 1 : 0.5)}</g>`; if (!full) for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; s += `<g transform="translate(${1060 + 40 * i} ${200 + 230 * k})"><rect x="-40" y="-26" width="80" height="52" rx="14" fill="${WC_G}" stroke="${INK}" stroke-width="4" opacity="${1 - k * 0.6}"/><path d="M-10,26 l10,16 l10,-16" fill="${WC_G}"/></g>`; } else s += `<circle cx="880" cy="470" r="${40 + 30 * Math.sin(t * 3)}" fill="none" stroke="${WC_K}" stroke-width="6" opacity="0.4"/>`; }
      const def = { ping: 'pad looks for a phone', talk: 'phone sends signals', stop: 'pad switches off' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), m === 'talk' ? WC_G : WC_P);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ wc_loss
  T.wc_loss = {
    custom: true,
    desc: 'Wireless charger: where energy goes. mode leak (default): a wide orange energy arrow leaves the pad, a thick share curls into the phone battery and thinner gray arrows peel off and fade away. mode close: two coils pressed close together with tight field lines and almost no stray arrows, beside two coils far apart with field lines spilling out.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'leak'; let s = wcDrift(t) + g0(t);
      if (m === 'close') { s += coil(500, 250, 200, WC_CU, 4) + coil(500, 330, 200, WC_CU, 4) + fieldLoops(500, 250, 330, t, 0.4, 1) + coil(1260, 150, 200, WC_CU, 4) + coil(1260, 450, 200, WC_CU, 4) + fieldLoops(1260, 150, 450, t, 1.3, 0.5); for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; s += `<path d="M${1460 + 60 * k},${300 - 40 * i + 20} l60,0" stroke="${WC_R}" stroke-width="6" opacity="${1 - k}"/>`; } }
      else { s += `<path d="M200,400 L600,400" stroke="${WC_O}" stroke-width="90"/><path d="M600,400 C900,400 1000,260 1250,260" fill="none" stroke="${WC_O}" stroke-width="56"/><rect x="1260" y="160" width="220" height="200" rx="20" fill="#FFF" stroke="${INK}" stroke-width="7"/><rect x="1280" y="${340 - 140 * ((t * 0.2) % 1)}" width="180" height="${140 * ((t * 0.2) % 1)}" fill="${WC_G}"/>`; s += `<path d="M620,420 C760,440 820,500 900,520" fill="none" stroke="#ADB5BD" stroke-width="26" stroke-dasharray="30 16" stroke-dashoffset="${-t * 60}"/><path d="M640,380 C760,330 800,250 860,200" fill="none" stroke="#ADB5BD" stroke-width="18" stroke-dasharray="30 16" stroke-dashoffset="${-t * 60}"/>`; for (let i = 0; i < 5; i++) { const k = (t * 0.6 + i / 5) % 1; s += `<circle cx="${200 + 1050 * k}" cy="${k < 0.38 ? 400 : 400 - 140 * clamp((k - 0.38) / 0.6)}" r="14" fill="#FFF" opacity="0.8"/>`; } }
      s += '</g>' + L1(330, 112, p.a || (m === 'close' ? 'closer is better' : 'not all of it arrives'), seg(tl, 0.6, 1.1), WC_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ wc_metal
  T.wc_metal = {
    custom: true,
    desc: 'Wireless charger: stray metal on the pad. mode keys (default): a ring of keys drops onto the pad, which flashes a warning and stops sending power. mode coin: a big coin sits on the pad between the coils with faint red heat waves, then a sensor eye spots it and the field switches off.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'keys'; let s = wcDrift(t) + g0(t); const k = (t * 0.3) % 1, hit = k > 0.4;
      s += pad(880, 470, 640, hit ? 0 : 1, t);
      if (m === 'coin') { s += `<ellipse cx="880" cy="430" rx="110" ry="36" fill="#FAB005" stroke="${INK}" stroke-width="6"/><ellipse cx="880" cy="420" rx="110" ry="36" fill="#FFD43B" stroke="${INK}" stroke-width="6"/>`; if (!hit) s += heat(830, 380, t, 3); else s += `<circle cx="1300" cy="250" r="${60 + 6 * Math.sin(t * 6)}" fill="#FFF" stroke="${WC_P}" stroke-width="8"/><circle cx="1300" cy="250" r="24" fill="${WC_P}"/>`; }
      else { const y = hit ? 420 : 100 + 800 * k; s += `<g transform="translate(880 ${y}) rotate(${hit ? 10 : 200 * k})"><circle cx="0" cy="0" r="40" fill="none" stroke="${WC_K}" stroke-width="12"/><path d="M30,10 L190,10 L190,40 L160,40 L160,24 L130,24 L130,40 L100,40 L100,24 L30,24 Z" fill="#ADB5BD" stroke="${INK}" stroke-width="4"/><path d="M-30,20 L-170,60 L-170,90 L-140,80 L-140,64 L-110,56 L-110,72 L-30,40 Z" fill="#FAB005" stroke="${INK}" stroke-width="4"/></g>`; if (hit) s += `<g opacity="${0.5 + 0.5 * Math.sin(t * 6)}"><path d="M1300,140 L1380,280 L1220,280 Z" fill="#FFD43B" stroke="${INK}" stroke-width="6"/><text x="1300" y="262" text-anchor="middle" font-size="90" font-weight="900" fill="${INK}">!</text></g>`; }
      s += '</g>' + L1(330, 112, p.a || (m === 'coin' ? 'metal can heat up' : 'power stops'), seg(tl, 0.6, 1.1), WC_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ wc_history
  T.wc_history = {
    custom: true,
    desc: 'Wireless charger: an old-time laboratory with a tall coil on a wooden stand, sparks crackling at its top and a glowing bulb nearby with no wire to it, and a big year from field a if given.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = wcDrift(t) + g0(t);
      s += `<rect x="560" y="470" width="400" height="40" fill="#8B5E3C" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 12; i++) s += `<ellipse cx="760" cy="${450 - i * 26}" rx="80" ry="14" fill="none" stroke="${WC_CU}" stroke-width="8"/>`;
      s += `<circle cx="760" cy="130" r="50" fill="#E9ECEF" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.3; s += `<path d="M${760 + 50 * Math.cos(a)},${130 + 50 * Math.sin(a)} l${30 * Math.cos(a) + 10 * Math.sin(t * 9)},${30 * Math.sin(a)} l${20 * Math.cos(a + 1)},${20 * Math.sin(a + 1)}" fill="none" stroke="${WC_P}" stroke-width="5"/>`; }
      s += `<g transform="translate(1200 330)"><circle cx="0" cy="0" r="70" fill="#FFF3BF" stroke="${INK}" stroke-width="6" opacity="${0.7 + 0.3 * Math.sin(t * 5)}"/><rect x="-30" y="66" width="60" height="50" fill="${WC_K}"/></g>`;
      if (p.a) s += big(1440, 230, p.a, 110, WC_B);
      s += '</g>' + L1(330, 112, p.b || 'an old idea', seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L, 'lab');
    },
  };
})(MK);
