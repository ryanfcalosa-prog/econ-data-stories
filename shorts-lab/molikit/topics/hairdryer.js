// Topic pack: hair dryers (how a fan and a hot wire dry hair). Wide scenes (1760 x 600), drawn large for phones, one
// label at most: the dryer and its insides, a strand of hair with water, warm and cool air, the fan, the hot wire,
// the safety parts, the special plug, and early dryers.
//   templates: hd_dryer, hd_hair, hd_air, hd_fan, hd_coil, hd_safety, hd_plug, hd_history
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

  // --- shared drawings (hd prefix)
  const HD_P = '#E64980', HD_W = '#4DABF7', HD_H = '#F76707', HD_K = '#495057', HD_G = '#2F9E44', HD_HAIR = '#8D5524', HD_R = '#E03131';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const hdDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 80 + ((i * 151 + t * 50) % 1600), y = 100 + (i * 67) % 420 + 14 * Math.sin(t * 1.5 + i); g += `<circle cx="${x}" cy="${y}" r="${6 + 5 * rnd(i + 4)}" fill="#FFFFFF" opacity="0.5"/>`; } return g; };
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const dryer = (x, y, s = 1, rot = 0, cut = false) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-260,-90 L160,-70 Q230,-60 230,0 Q230,60 160,70 L-260,90 Q-320,90 -320,0 Q-320,-90 -260,-90 Z" fill="${cut ? '#FFF0F6' : HD_P}" stroke="${INK}" stroke-width="7"/><path d="M-200,80 L-150,330 L-60,330 L-90,80 Z" fill="${HD_P}" stroke="${INK}" stroke-width="7"/><rect x="230" y="-55" width="60" height="110" rx="10" fill="${HD_K}" stroke="${INK}" stroke-width="6"/><rect x="-140" y="160" width="40" height="70" rx="10" fill="#FFF" stroke="${INK}" stroke-width="4"/></g>`;
  const streaks = (x, y, t, n = 5, len = 320, col = HD_H) => { let g = ''; for (let i = 0; i < n; i++) { const k = (t * 0.9 + i / n) % 1, yy = y + (i - (n - 1) / 2) * 34; g += `<path d="M${x + 400 * k},${yy} q40,-14 80,0 t80,0" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" opacity="${1 - k}"/>`; } return g; };
  const drop = (x, y, r = 18, col = HD_W) => `<path d="M${x},${y - r * 1.5} C${x + r},${y - r * 0.2} ${x + r},${y + r} ${x},${y + r} C${x - r},${y + r} ${x - r},${y - r * 0.2} ${x},${y - r * 1.5} Z" fill="${col}" stroke="${INK}" stroke-width="3"/>`;
  const strand = (x1, x2, y, t, col = HD_HAIR, amp = 14) => { let d = `M${x1},${y}`; for (let x = x1; x <= x2; x += 20) d += ` L${x},${y + amp * Math.sin(x / 60 + t)}`; return `<path d="${d}" fill="none" stroke="${col}" stroke-width="22" stroke-linecap="round"/>`; };
  const coilWire = (x, y, w, col, glow = 0) => { let d = `M${x},${y}`; for (let i = 0; i <= 24; i++) d += ` Q${x + i * w / 24 + w / 48},${y + (i % 2 ? 40 : -40)} ${x + (i + 1) * w / 24},${y}`; return (glow ? `<path d="${d}" fill="none" stroke="#FFA94D" stroke-width="22" opacity="${glow * 0.6}"/>` : '') + `<path d="${d}" fill="none" stroke="${col}" stroke-width="8"/>`; };

  // ================================================================ hd_dryer
  T.hd_dryer = {
    custom: true,
    desc: 'Hair dryer: a big pink hair dryer. mode blow (default): it blows wavy orange streaks of warm air from its nozzle. mode cut: a cutaway shows the fan at the back pulling air in, the coiled wire in the barrel glowing, and air streaming out the front. mode switch: a close-up of the handle switch clicking between three positions while the air streaks grow and shrink. mode nozzle: a narrow nozzle on the front squeezes the air into a tight jet.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'blow'; let s = hdDrift(t) + g0(t);
      if (m === 'cut') { s += dryer(700, 230, 1.1, 0, true); s += `<g transform="translate(${700 - 280} 230)">${[0, 1, 2, 3].map((i) => `<ellipse cx="0" cy="0" rx="16" ry="80" fill="${HD_K}" transform="rotate(${t * 400 + i * 45})"/>`).join('')}</g>` + coilWire(560, 230, 300, HD_H, 0.6 + 0.4 * Math.sin(t * 4)); for (let i = 0; i < 6; i++) { const k = (t * 0.8 + i / 6) % 1; s += `<circle cx="${300 + 760 * k}" cy="${210 + 40 * Math.sin(i * 2)}" r="11" fill="${k > 0.45 ? HD_H : HD_W}"/>`; } s += streaks(1030, 230, t, 4); }
      else if (m === 'switch') { s += dryer(1100, 160, 0.8); const pos = Math.floor(t * 0.8) % 3; s += `<rect x="440" y="150" width="200" height="340" rx="30" fill="${HD_P}" stroke="${INK}" stroke-width="7"/><rect x="500" y="190" width="80" height="260" rx="20" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="510" y="${200 + pos * 85}" width="60" height="70" rx="14" fill="${HD_K}"/>`; s += streaks(1330, 160, t, 2 + pos * 2, 320, pos === 0 ? HD_W : HD_H); }
      else if (m === 'nozzle') { s += dryer(640, 300, 1.05) + `<path d="M945,240 L1080,275 L1080,325 L945,360 Z" fill="${HD_K}" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 4; i++) { const k = (t * 1.2 + i / 4) % 1; s += `<path d="M${1090 + 500 * k},${300 + (i - 1.5) * 10} l100,0" stroke="${HD_H}" stroke-width="9" stroke-linecap="round" opacity="${1 - k * 0.7}"/>`; } }
      else { s += dryer(640 + 20 * Math.sin(t * 1.4), 300 + 14 * Math.sin(t * 2), 1.05, 6 * Math.sin(t)) + streaks(960, 300, t, 6); }
      const def = { blow: 'warm, moving air', cut: 'a fan and a hot wire', switch: 'speed and heat settings', nozzle: 'a focused stream' }[m];
      s += '</g>' + L1(m === 'switch' ? 1300 : 330, m === 'switch' ? 505 : 112, p.a || def, seg(tl, 0.6, 1.1), HD_P);
      return out(p, s, tl, L, 'bathroom');
    },
  };

  // ================================================================ hd_hair
  T.hd_hair = {
    custom: true,
    desc: 'Hair dryer: a giant strand of hair. mode wet (default): water drops cling to the strand and shrink away as warm air sweeps over it. mode absorb: a cutaway of the strand swelling as blue water dots soak into it. mode evap: tiny water specks lift off the strand into the air, and a cool blue glow spreads along the strand where they leave. mode bonds: two long hair chains linked by short rungs; blue water dots slip in and pop the rungs apart, then as the dots leave the rungs click back in a new spot.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'wet'; let s = hdDrift(t) + g0(t);
      if (m === 'bonds') { const k = (t * 0.35) % 1, wet = k < 0.5, shift = wet ? 0 : 60; s += `<path d="M260,220 L1500,220" stroke="${HD_HAIR}" stroke-width="26" stroke-linecap="round"/><path d="M260,420 L1500,420" stroke="${HD_HAIR}" stroke-width="26" stroke-linecap="round"/>`; for (let i = 0; i < 8; i++) { const x = 360 + i * 150; const broken = wet && k > 0.15; s += broken ? `<path d="M${x},235 L${x},290 M${x},350 L${x},405" stroke="${HD_G}" stroke-width="10" opacity="0.5"/>` + drop(x + 20, 330, 16) : `<path d="M${x + shift},235 L${x + shift},405" stroke="${HD_G}" stroke-width="10"/>`; } }
      else if (m === 'absorb') { const k = (t * 0.3) % 1, w = 90 + 40 * k; s += `<rect x="260" y="${320 - w / 2}" width="1240" height="${w}" rx="${w / 2}" fill="#C08552" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < Math.floor(24 * k); i++) s += `<circle cx="${300 + rnd(i + 3) * 1160}" cy="${320 + (rnd(i + 9) - 0.5) * (w - 30)}" r="9" fill="${HD_W}"/>`; for (let i = 0; i < 4; i++) s += drop(500 + i * 250, 200 + 30 * Math.sin(t * 2 + i), 18); }
      else if (m === 'evap') { s += strand(260, 1500, 360, t * 1.6, HD_HAIR, 24) + `<path d="M260,360 L1500,360" stroke="#A5D8FF" stroke-width="40" opacity="${0.25 + 0.15 * Math.sin(t * 2)}" stroke-linecap="round"/>`; for (let i = 0; i < 14; i++) { const k = (t * 0.5 + rnd(i) ) % 1; s += `<circle cx="${300 + i * 85 + 20 * Math.sin(t + i)}" cy="${340 - 260 * k}" r="${10 * (1 - k * 0.5)}" fill="${HD_W}" opacity="${1 - k}"/>`; } }
      else { s += strand(260, 1500, 360, t * 0.8, HD_HAIR, 18); const k = (t * 0.25) % 1; for (let i = 0; i < 8; i++) { const x = 340 + i * 150, r = 22 * Math.max(0.1, 1 - k * (1 + i * 0.15)); s += drop(x + 10 * Math.sin(t * 2 + i), 380 + 18 * Math.sin(x / 60 + t * 0.8) + 30 + 8 * Math.sin(t * 3 + i), r); } s += streaks(200, 200, t, 4, 320, HD_H); }
      const def = { wet: 'water clings to hair', absorb: 'hair soaks up water', evap: 'water lifts away', bonds: 'water breaks bonds' }[m];
      s += '</g>' + L1(1300, m === 'evap' ? 505 : 112, p.a || def, seg(tl, 0.6, 1.1), HD_W);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ hd_air
  T.hd_air = {
    custom: true,
    desc: 'Hair dryer: what air can carry. mode hold (default): two big glass boxes of air side by side, a cool blue one holding only a few water drops and a warm orange one holding many, with drops drifting in. mode move: a gust sweeps damp, drop-filled air away from a strand of hair and fresh dry air flows in behind it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'hold'; let s = hdDrift(t) + g0(t);
      if (m === 'move') { s += strand(260, 1500, 470, t * 0.5, HD_HAIR, 10); const k = (t * 0.4) % 1; s += `<ellipse cx="${400 + 1000 * k}" cy="280" rx="220" ry="120" fill="${HD_W}" opacity="0.25"/>`; for (let i = 0; i < 8; i++) s += drop(400 + 1000 * k + (rnd(i) - 0.5) * 300, 280 + (rnd(i + 5) - 0.5) * 160, 12); s += `<ellipse cx="${400 + 1000 * k - 500}" cy="280" rx="220" ry="120" fill="#FFF" opacity="0.5"/>` + streaks(200, 160, t, 3, 320, HD_H); }
      else { s += `<rect x="300" y="140" width="480" height="360" rx="24" fill="#E7F5FF" stroke="${INK}" stroke-width="7"/><rect x="980" y="140" width="480" height="360" rx="24" fill="#FFF4E6" stroke="${INK}" stroke-width="7"/>`; for (let i = 0; i < 3; i++) s += drop(400 + i * 140, 320 + 20 * Math.sin(t * 2 + i), 16); for (let i = 0; i < 12; i++) s += drop(1040 + (i % 4) * 110, 200 + Math.floor(i / 4) * 100 + 14 * Math.sin(t * 2 + i), 16); s += `<g opacity="${0.5 + 0.5 * Math.sin(t * 3)}">${streaks(980, 110, t, 2, 200, HD_H)}</g>`; }
      s += '</g>' + L1(880, m === 'move' ? 112 : 112, p.a || (m === 'move' ? 'damp air swept away' : 'warm air holds more'), seg(tl, 0.6, 1.1), HD_H);
      return out(p, s, tl, L, 'bathroom');
    },
  };

  // ================================================================ hd_fan
  T.hd_fan = {
    custom: true,
    desc: 'Hair dryer: the fan. mode spin (default): a big motor with a fan on its shaft spinning fast, air arrows flowing past. mode intake: a close-up of the air holes on the side of the dryer covered by a wire screen; air arrows stream in while a few hairs and bits of fluff get stopped at the screen.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'spin'; let s = hdDrift(t) + g0(t);
      if (m === 'intake') { s += `<circle cx="880" cy="320" r="230" fill="${HD_P}" stroke="${INK}" stroke-width="8"/>`; for (let r = -3; r <= 3; r++) for (let c = -3; c <= 3; c++) if (r * r + c * c <= 10) s += `<circle cx="${880 + c * 60}" cy="${320 + r * 60}" r="20" fill="#343A40"/>`; for (let i = -4; i <= 4; i++) s += `<line x1="${880 + i * 45}" y1="110" x2="${880 + i * 45}" y2="530" stroke="#CED4DA" stroke-width="4"/><line x1="660" y1="${320 + i * 45}" x2="1100" y2="${320 + i * 45}" stroke="#CED4DA" stroke-width="4"/>`; for (let i = 0; i < 5; i++) { const k = (t * 0.8 + i / 5) % 1; s += `<path d="M${300 + 520 * k},${200 + i * 60} l60,0" stroke="${HD_W}" stroke-width="10" stroke-linecap="round" opacity="${1 - k}"/>`; } s += `<path d="M650,${250 + 10 * Math.sin(t * 3)} q-60,30 -20,80 q40,40 -10,80" fill="none" stroke="${HD_HAIR}" stroke-width="6"/><circle cx="${640 + 6 * Math.sin(t * 4)}" cy="430" r="22" fill="#DEE2E6" stroke="${INK}" stroke-width="3"/>`; }
      else { s += `<rect x="420" y="220" width="260" height="200" rx="30" fill="${HD_K}" stroke="${INK}" stroke-width="7"/><rect x="680" y="305" width="200" height="30" fill="#ADB5BD" stroke="${INK}" stroke-width="5"/>`; s += `<g transform="translate(900 320)">${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="0" cy="-90" rx="34" ry="90" fill="${HD_P}" stroke="${INK}" stroke-width="4" transform="rotate(${t * 500 + i * 72})"/>`).join('')}<circle r="30" fill="${HD_K}"/></g>`; for (let i = 0; i < 6; i++) { const k = (t * 1.1 + i / 6) % 1; s += `<path d="M${1040 + 500 * k},${220 + i * 40} l80,0" stroke="${HD_W}" stroke-width="10" stroke-linecap="round" opacity="${1 - k}"/>`; } }
      s += '</g>' + L1(330, 112, p.a || (m === 'intake' ? 'a screen on the holes' : 'motor spins the fan'), seg(tl, 0.6, 1.1), HD_K);
      return out(p, s, tl, L, 'bathroom');
    },
  };

  // ================================================================ hd_coil
  T.hd_coil = {
    custom: true,
    desc: 'Hair dryer: the heating element. mode glow (default): a coiled nichrome wire wound around a cross of mica boards glows orange while current dots flow and air passes through it, warming as it goes. mode compare: a thick copper wire stays cool and dark while a thin nichrome wire carrying the same current glows hot. mode watts: two hair dryers side by side, a small old one giving a thin warm puff and a modern one giving a big blast, with a big wattage figure from field a above.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'glow'; let s = hdDrift(t) + g0(t); const gl = 0.6 + 0.4 * Math.sin(t * 4);
      if (m === 'compare') { s += `<line x1="300" y1="220" x2="1460" y2="220" stroke="#D9480F" stroke-width="30" stroke-linecap="round"/>` + coilWire(300, 430, 1160, HD_H, gl); for (let i = 0; i < 6; i++) { const k = (t * 0.7 + i / 6) % 1; s += `<circle cx="${300 + 1160 * k}" cy="220" r="10" fill="#FFF"/><circle cx="${300 + 1160 * k}" cy="430" r="10" fill="#FFE066"/>`; } }
      else if (m === 'watts') { s += dryer(480, 300, 0.55) + dryer(1180, 300, 0.85) + streaks(640, 300, t, 2, 150, HD_H) + streaks(1440, 300, t, 6, 300, HD_H); if (p.a) s += big(880, 170, p.a, 100, HD_H); }
      else { s += `<rect x="300" y="300" width="1160" height="40" fill="#F1F3F5" stroke="${INK}" stroke-width="5"/>` + coilWire(300, 320, 1160, HD_H, gl); for (let i = 0; i < 6; i++) { const k = (t * 0.8 + i / 6) % 1; s += `<path d="M${200 + 1300 * k},${180 + i * 50} l70,0" stroke="${k > 0.5 ? HD_H : HD_W}" stroke-width="9" stroke-linecap="round" opacity="${1 - k * 0.6}"/>`; } }
      const def = { glow: 'a glowing coil', compare: 'resistance makes heat', watts: 'more watts, more heat' }[m];
      s += '</g>' + (m === 'watts' && p.a ? '' : L1(360, 505, p.a && m !== 'watts' ? p.a : def, seg(tl, 0.6, 1.1), HD_H));
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ hd_safety
  T.hd_safety = {
    custom: true,
    desc: 'Hair dryer: built-in safety parts. mode bimetal (default): a two-layer metal strip warms, bends upward and pops a switch open, and the coil glow fades. mode fuse: a small thermal fuse with a thin wire inside gets hot and the wire snaps, breaking the circuit. mode shield: a cutaway of the dryer barrel with a silver heat shield lining the plastic, heat waves bouncing off it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'bimetal'; let s = hdDrift(t) + g0(t); const k = (t * 0.4) % 1;
      if (m === 'fuse') { const broke = k > 0.6; s += `<rect x="560" y="240" width="640" height="160" rx="80" fill="#E9ECEF" stroke="${INK}" stroke-width="8" opacity="0.9"/><line x1="380" y1="320" x2="560" y2="320" stroke="${HD_K}" stroke-width="14"/><line x1="1200" y1="320" x2="1380" y2="320" stroke="${HD_K}" stroke-width="14"/>`; s += broke ? `<path d="M560,320 L840,320 l20,-30 M1200,320 L920,320 l-20,30" stroke="${HD_R}" stroke-width="8" fill="none"/>` : `<line x1="560" y1="320" x2="1200" y2="320" stroke="rgb(${150 + 100 * k},${120 - 60 * k},60)" stroke-width="8"/>`; if (!broke) for (let i = 0; i < 3; i++) s += `<path d="M${760 + i * 120},${230 - 20 * Math.sin(t * 4 + i)} q-14,-20 0,-40 q14,-20 0,-40" fill="none" stroke="${HD_R}" stroke-width="6"/>`; }
      else if (m === 'shield') { s += `<rect x="300" y="160" width="1160" height="320" rx="40" fill="${HD_P}" stroke="${INK}" stroke-width="8"/><rect x="330" y="190" width="1100" height="260" rx="30" fill="#DEE2E6" stroke="${INK}" stroke-width="5"/><rect x="360" y="220" width="1040" height="200" rx="24" fill="#FFF4E6"/>` + coilWire(420, 320, 920, HD_H, 0.7); for (let i = 0; i < 5; i++) { const x = 480 + i * 200, kk = (t + i / 5) % 1; s += `<path d="M${x},${320 - 100 * kk} l0,-20" stroke="${HD_R}" stroke-width="8" opacity="${1 - kk}"/><path d="M${x + 30},${220 + 100 * kk} l0,20" stroke="${HD_R}" stroke-width="8" opacity="${kk}"/>`; } }
      else { const bend = 80 * clamp(k * 1.6); s += `<path d="M380,400 Q880,${400 - bend * 2} 1300,${400 - bend}" fill="none" stroke="#ADB5BD" stroke-width="36"/><path d="M380,436 Q880,${436 - bend * 2} 1300,${436 - bend}" fill="none" stroke="#D9480F" stroke-width="36"/><rect x="1260" y="${200}" width="160" height="60" rx="10" fill="${HD_K}" stroke="${INK}" stroke-width="5"/><line x1="1300" y1="${400 - bend}" x2="1340" y2="260" stroke="${INK}" stroke-width="8" opacity="${bend > 60 ? 1 : 0.2}"/>`; s += coilWire(380, 150, 600, HD_H, 1 - clamp(k * 1.6)); }
      const def = { bimetal: 'bends and cuts power', fuse: 'a fuse as backup', shield: 'a heat shield' }[m];
      s += '</g>' + L1(m === 'bimetal' ? 1300 : 330, m === 'bimetal' ? 505 : 112, p.a || def, seg(tl, 0.6, 1.1), HD_R);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ hd_plug
  T.hd_plug = {
    custom: true,
    desc: 'Hair dryer: the electrical safety plug. mode plug (default): a big rectangular plug block with a reset button glowing, its cord running off to a dryer. mode drop: a hair dryer tips toward a sink full of water while a plug block on the wall flashes and a crossed-out lightning bolt shows the power cut.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'plug'; let s = hdDrift(t) + g0(t);
      const plug = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-130" y="-90" width="260" height="180" rx="24" fill="#F8F9FA" stroke="${INK}" stroke-width="7"/><rect x="-60" y="-50" width="50" height="34" rx="8" fill="${HD_R}" stroke="${INK}" stroke-width="4" opacity="${0.6 + 0.4 * Math.sin(t * 4)}"/><rect x="20" y="-50" width="50" height="34" rx="8" fill="${HD_K}" stroke="${INK}" stroke-width="4"/><rect x="-60" y="90" width="22" height="70" fill="#ADB5BD"/><rect x="38" y="90" width="22" height="70" fill="#ADB5BD"/></g>`;
      if (m === 'drop') { const k = (t * 0.4) % 1, tip = 50 * clamp(k * 1.5); s += `<path d="M700,420 L1400,420 L1340,560 L760,560 Z" fill="#E9ECEF" stroke="${INK}" stroke-width="7"/><path d="M720,440 L1380,440" stroke="${HD_W}" stroke-width="20" opacity="0.6"/>` + dryer(1020, 220, 0.6, tip) + plug(360, 260, 0.9); if (k > 0.5) s += `<g opacity="${0.5 + 0.5 * Math.sin(t * 8)}"><path d="M560,140 l-40,70 l30,0 l-40,70" fill="none" stroke="#FAB005" stroke-width="12"/><line x1="480" y1="140" x2="600" y2="300" stroke="${HD_R}" stroke-width="12"/></g>`; }
      else { s += plug(700, 300, 1.4 + 0.03 * Math.sin(t * 2)) + `<path d="M880,300 C1050,${300 + 60 * Math.sin(t)} 1150,200 1250,260" fill="none" stroke="${INK}" stroke-width="12"/>` + dryer(1420, 230, 0.45); }
      s += '</g>' + L1(330, 505, p.a || (m === 'drop' ? 'power cut off' : 'a reset button'), seg(tl, 0.6, 1.1), HD_R);
      return out(p, s, tl, L, 'bathroom');
    },
  };

  // ================================================================ hd_history
  T.hd_history = {
    custom: true,
    desc: 'Hair dryer: history. mode old (default): a bulky metal hand-held dryer from long ago puffing a little warm air, with a big year from field a. mode bonnet: a salon chair with a big domed bonnet dryer over it, warm air glowing evenly inside the dome.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'old'; let s = hdDrift(t) + g0(t);
      if (m === 'bonnet') { s += `<rect x="700" y="380" width="360" height="40" rx="10" fill="${HD_K}"/><rect x="760" y="420" width="40" height="140" fill="${HD_K}"/><rect x="960" y="420" width="40" height="140" fill="${HD_K}"/><path d="M640,300 Q880,40 1120,300 Z" fill="#CED4DA" stroke="${INK}" stroke-width="7"/><path d="M680,290 Q880,90 1080,290 Z" fill="${HD_H}" opacity="${0.25 + 0.15 * Math.sin(t * 3)}"/><rect x="1110" y="260" width="30" height="300" fill="${HD_K}"/>`; }
      else { s += `<g transform="rotate(${3 * Math.sin(t)} 640 300)"><path d="M380,220 L820,240 L820,360 L380,380 Z" fill="#ADB5BD" stroke="${INK}" stroke-width="7"/><rect x="440" y="370" width="60" height="180" rx="10" fill="#8B5E3C" stroke="${INK}" stroke-width="6"/></g>` + streaks(830, 300, t, 2, 160, HD_H); if (p.a) s += big(1380, 330, p.a, 110, HD_P); }
      s += '</g>' + (m === 'old' && p.a ? '' : L1(330, 112, p.b || (m === 'bonnet' ? 'the bonnet dryer' : 'early dryers'), seg(tl, 0.6, 1.1), INK));
      return out(p, s, tl, L, 'living_room');
    },
  };
})(MK);
