// Topic pack: GPS (how a phone works out where it is from satellite signals). Wide scenes (1760 x 600): satellites
// circling Earth, a timed signal racing down to a phone, atomic and quartz clocks, spheres of distance that meet at
// one point, the signal slowed by air and bounced by buildings, and the relativity fix for the satellite clocks.
//   templates: gp_orbit, gp_signal, gp_time, gp_clock, gp_sphere, gp_error, gp_relat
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

  // --- shared drawings (gp prefix)
  const GP_E = '#4DABF7', GP_L = '#69DB7C', GP_S = '#ADB5BD', GP_P = '#FFD43B', GP_R = '#E03131', GP_B = '#1C7ED6', GP_G = '#2F9E44', GP_O = '#F76707';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const gpDrift = (t, n = 14) => { let g = ''; for (let i = 0; i < n; i++) { const x = 60 + ((i * 131 + t * 40) % 1640), y = 90 + (i * 67) % 440; g += `<circle cx="${x}" cy="${y}" r="${3 + 3 * rnd(i + 5) + 1.5 * Math.sin(t * 3 + i)}" fill="#FFFFFF" opacity="0.8"/>`; } return g; };
  const sat = (x, y, a = 0, col = GP_S) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-70" y="-14" width="44" height="28" fill="${GP_B}" stroke="${INK}" stroke-width="4"/><rect x="26" y="-14" width="44" height="28" fill="${GP_B}" stroke="${INK}" stroke-width="4"/><rect x="-24" y="-24" width="48" height="48" rx="8" fill="${col}" stroke="${INK}" stroke-width="5"/><circle cx="0" cy="24" r="8" fill="${GP_P}" stroke="${INK}" stroke-width="3"/></g>`;
  const phone = (x, y, col = '#343A40') => `<g transform="translate(${x} ${y})"><rect x="-40" y="-70" width="80" height="140" rx="14" fill="${col}" stroke="${INK}" stroke-width="5"/><rect x="-30" y="-56" width="60" height="100" rx="6" fill="${GP_E}"/><path d="M0,-30 a14,14 0 1,1 0.1,0 Z M-10,-22 L0,0 L10,-22" fill="${GP_R}"/></g>`;
  const earth = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${GP_E}" stroke="${INK}" stroke-width="6"/><path d="M${cx - r * 0.6},${cy - r * 0.3} q${r * 0.3},${-r * 0.3} ${r * 0.5},0 q${r * 0.1},${r * 0.4} ${-r * 0.2},${r * 0.5} Z M${cx + r * 0.1},${cy + r * 0.2} q${r * 0.4},${-r * 0.2} ${r * 0.5},${r * 0.2} q${-r * 0.2},${r * 0.4} ${-r * 0.5},${r * 0.1} Z" fill="${GP_L}" stroke="${INK}" stroke-width="4"/>`;
  const dial = (x, y, r, ang, col, face = '#FFFFFF') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${face}" stroke="${INK}" stroke-width="6"/>${[0, 1, 2, 3].map((i) => `<line x1="${x + (r - 12) * Math.cos(i * 1.5708)}" y1="${y + (r - 12) * Math.sin(i * 1.5708)}" x2="${x + (r - 2) * Math.cos(i * 1.5708)}" y2="${y + (r - 2) * Math.sin(i * 1.5708)}" stroke="${INK}" stroke-width="4"/>`).join('')}<line x1="${x}" y1="${y}" x2="${x + (r - 16) * Math.sin(ang)}" y2="${y - (r - 16) * Math.cos(ang)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="8" fill="${INK}"/>`;
  const wave = (x1, y1, x2, y2, k, col = GP_O) => { const x = lerp(x1, x2, k), y = lerp(y1, y2, k); return `<line x1="${x1}" y1="${y1}" x2="${x}" y2="${y}" stroke="${col}" stroke-width="5" stroke-dasharray="14 10" opacity="0.7"/><circle cx="${x}" cy="${y}" r="16" fill="${col}" stroke="${INK}" stroke-width="3"/>`; };

  // ================================================================ gp_orbit
  T.gp_orbit = {
    custom: true,
    desc: 'GPS: Earth in the middle with tilted orbit rings around it and satellites gliding along them, each going round twice a day. mode view: a phone on the ground with four satellites above it, a dashed line from each one down to the phone.',
    fields: F,
    draw(p, tl, d, t, L) {
      const view = p.mode === 'view'; let s = gpDrift(t) + g0(t);
      if (!view) { s += earth(880, 310, 150); [[-20, 0], [25, 1.3], [80, 2.6]].forEach(([rot, ph], i) => { s += `<ellipse cx="880" cy="310" rx="430" ry="120" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="10 10" transform="rotate(${rot} 880 310)"/>`; for (let j = 0; j < 2; j++) { const a = t * 0.5 + ph + j * 3.14, ex = 430 * Math.cos(a), ey = 120 * Math.sin(a), r = rot * 0.01745, x = 880 + ex * Math.cos(r) - ey * Math.sin(r), y = 310 + ex * Math.sin(r) + ey * Math.cos(r); s += sat(x, y, a * 20, GP_S); } }); }
      else { s += `<path d="M100,560 Q880,470 1660,560 L1660,600 L100,600 Z" fill="${GP_L}" stroke="${INK}" stroke-width="5"/>` + phone(880, 450); [[360, 170], [700, 120], [1060, 130], [1400, 190]].forEach(([x, y], i) => { const xx = x + 20 * Math.sin(t * 0.8 + i), k = (t * 0.5 + i * 0.25) % 1; s += `<line x1="${xx}" y1="${y}" x2="880" y2="400" stroke="${GP_O}" stroke-width="4" stroke-dasharray="12 10" opacity="0.8"/>` + wave(xx, y, 880, 400, k) + sat(xx, y, 0); }); }
      s += '</g>' + lab(250, 112, p.a || (view ? 'four in view' : 'satellites in orbit'), seg(tl, 0.6, 1.1), GP_B) + lab(1480, 112, p.b || (view ? 'your phone' : 'twice around a day'), seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ gp_signal
  T.gp_signal = {
    custom: true,
    desc: 'GPS: one satellite high on the left sends a stream of signal pulses down to a phone on the right; each pulse carries a little tag with a clock face (the time it was sent) and a dot (where the satellite was). mode listen: the phone only receives, a crossed-out arrow shows it needs to send nothing back, and many phones nearby pick up the same pulses.',
    fields: F,
    draw(p, tl, d, t, L) {
      const listen = p.mode === 'listen'; let s = gpDrift(t) + g0(t);
      s += sat(300, 170, 10 * Math.sin(t));
      for (let i = 0; i < 4; i++) { const k = (t * 0.4 + i / 4) % 1, x = lerp(330, 1200, k), y = lerp(200, 400, k); s += `<g transform="translate(${x} ${y})"><circle r="22" fill="${GP_O}" stroke="${INK}" stroke-width="4"/><circle cx="0" cy="-48" r="18" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/><line x1="0" y1="-48" x2="${10 * Math.sin(t * 4 + i)}" y2="${-48 - 10 * Math.cos(t * 4 + i)}" stroke="${GP_R}" stroke-width="4"/></g>`; }
      s += phone(1260, 420);
      if (listen) { s += `<path d="M1310,330 L1460,200 m-30,0 l30,0 l0,30" stroke="${GP_R}" stroke-width="8" fill="none"/><line x1="1340" y1="210" x2="1450" y2="310" stroke="${GP_R}" stroke-width="10"/>` + phone(1460, 470, '#495057') + phone(1600, 430, '#868E96'); }
      s += '</g>' + lab(250, 505, p.a || (listen ? 'it only listens' : 'time and position'), seg(tl, 0.6, 1.1), GP_O) + lab(1480, 112, p.b || (listen ? 'no reply needed' : 'pulse arriving'), seg(tl, 1.1, 1.6), listen ? GP_R : INK);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ gp_time
  T.gp_time = {
    custom: true,
    desc: 'GPS: a pulse leaves a satellite on the left while a stopwatch starts; it races along a long ruler to a phone on the right, the stopwatch stops when it lands, and the travel time times the speed of light turns into the distance shown on the ruler.',
    fields: F,
    draw(p, tl, d, t, L) {
      const k = (t * 0.35) % 1, run = clamp(k / 0.7); let s = gpDrift(t) + g0(t);
      s += sat(220, 260, 0) + phone(1560, 300);
      s += `<rect x="260" y="400" width="1260" height="40" fill="${GP_P}" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i <= 12; i++) s += `<line x1="${260 + i * 105}" y1="400" x2="${260 + i * 105}" y2="${i % 3 ? 420 : 440}" stroke="${INK}" stroke-width="4"/>`;
      s += wave(280, 300, 1500, 300, run) + `<rect x="260" y="400" width="${1260 * run}" height="40" fill="${GP_O}" opacity="0.5"/>`;
      s += dial(880, 200, 70, run * 6.28 * 3, GP_R);
      s += '</g>' + lab(250, 505, p.a || 'travel time', seg(tl, 0.6, 1.1), GP_R) + lab(1480, 505, p.b || 'x speed of light', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ gp_clock
  T.gp_clock = {
    custom: true,
    desc: 'GPS: on the left, a satellite carrying a big gold atomic clock that ticks perfectly evenly; on the right, a phone with a small quartz clock whose hand wobbles a little fast or slow. mode reset: each time a new signal arrives, the phone clock is nudged back into line with the satellite clock.',
    fields: F,
    draw(p, tl, d, t, L) {
      const reset = p.mode === 'reset', k = (t * 0.4) % 1, wob = reset ? 0.5 * (1 - eo(clamp(k * 3))) * Math.sin(t * 2) : 0.35 * Math.sin(t * 1.7); let s = gpDrift(t) + g0(t);
      const bob = 14 * Math.sin(t * 1.6); s += `<circle cx="400" cy="${340 + bob}" r="${130 + 10 * Math.sin(t * 3)}" fill="#FFE066" opacity="0.35"/>` + sat(400, 150 + bob, 8 * Math.sin(t)) + `<line x1="400" y1="${180 + bob}" x2="400" y2="${240 + bob}" stroke="${INK}" stroke-width="4"/>` + dial(400, 340 + bob, 110, t * 1.5, GP_B, '#FFE066');
      s += phone(1280, 180) + dial(1280, 380, 80, t * 1.5 + wob, GP_R);
      if (reset) s += wave(520, 300, 1190, 360, clamp(k * 3));
      s += '</g>' + lab(250, 112, p.a || 'atomic clock', seg(tl, 0.6, 1.1), GP_B) + lab(1480, 112, p.b || (reset ? 'reset by the signal' : 'cheap quartz clock'), seg(tl, 1.1, 1.6), GP_R);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ gp_sphere
  T.gp_sphere = {
    custom: true,
    desc: 'GPS: the idea of trilateration, drawn flat. A distance from one satellite puts you somewhere on a big circle around it; a second circle from another satellite crosses it; a third circle narrows it to one spot, where a pin drops. mode two: only two satellites, so the circles cross at two points, one high in space and one on the ground, and the ground one is picked.',
    fields: F,
    draw(p, tl, d, t, L) {
      const two = p.mode === 'two', k = (t * 0.25) % 1; let s = gpDrift(t) + g0(t);
      s += `<path d="M60,520 Q880,470 1700,520 L1700,600 L60,600 Z" fill="${GP_L}" stroke="${INK}" stroke-width="5"/>`;
      const C = two ? [[620, 300, 330, GP_B], [1140, 300, 330, GP_O]] : [[520, 150, 400, GP_B], [1240, 170, 400, GP_O], [880, 80, 420, GP_G]];
      C.forEach(([x, y, r, col], i) => { const g = clamp(k * C.length * 1.3 - i); s += `<circle cx="${x}" cy="${y}" r="${r * eo(g)}" fill="${col}" fill-opacity="0.08" stroke="${col}" stroke-width="5" stroke-dasharray="16 10"/>` + sat(x, y, 0); });
      if (two) { const kk = clamp(k * 3 - 2.2); s += `<circle cx="880" cy="97" r="${18 * kk}" fill="${GP_R}" stroke="${INK}" stroke-width="3" opacity="0.5"/><circle cx="880" cy="503" r="${18 * kk}" fill="${GP_R}" stroke="${INK}" stroke-width="3"/>`; }
      else { const kk = clamp(k * 4.4 - 3.4); s += `<g transform="translate(880 ${490 - 60 * (1 - eb(kk))})" opacity="${kk}"><path d="M0,0 L-24,-50 A26,26 0 1,1 24,-50 Z" fill="${GP_R}" stroke="${INK}" stroke-width="4"/></g>`; }
      s += '</g>' + lab(250, 505, p.a || (two ? 'two crossings' : 'one sphere each'), seg(tl, 0.6, 1.1), GP_B) + lab(1480, 505, p.b || (two ? 'pick the ground one' : 'they meet here'), seg(tl, 1.1, 1.6), GP_R);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ gp_error
  T.gp_error = {
    custom: true,
    desc: 'GPS: what blurs the fix. A pulse comes down from a satellite and slows as it crosses a thick hazy band of atmosphere, the dashes bunching up. mode city: in a street of tall buildings, one pulse goes straight to the phone and a second bounces off a tower and arrives late, and the map pin jitters between two spots.',
    fields: F,
    draw(p, tl, d, t, L) {
      const city = p.mode === 'city', k = (t * (city ? 0.35 : 0.6)) % 1; let s = gpDrift(t) + g0(t);
      if (!city) { s += `<rect x="60" y="${260 + 30 * Math.sin(t * 1.4)}" width="1640" height="120" fill="#E599F7" opacity="0.35"/>` + sat(880 + 60 * Math.sin(t * 0.9), 110, 14 * Math.sin(t * 1.2)) + phone(880, 500); const y = k < 0.3 ? lerp(140, 260, k / 0.3) : k < 0.8 ? lerp(260, 380, (k - 0.3) / 0.5) : lerp(380, 430, (k - 0.8) / 0.2); s += `<circle cx="880" cy="${y}" r="18" fill="${GP_O}" stroke="${INK}" stroke-width="3"/>`; for (let i = 0; i < 16; i++) s += `<circle cx="${60 + ((i * 103 + t * 160) % 1640)}" cy="${280 + (i * 37) % 90 + 20 * Math.sin(t * 2 + i)}" r="${12 + 6 * rnd(i + 3)}" fill="#CC5DE8" opacity="0.5"/>`; [-1, 1].forEach((sg) => { const kk = (k + 0.5) % 1, yy = lerp(140, 430, kk); s += `<circle cx="${880 + sg * (200 + 120 * kk)}" cy="${yy}" r="14" fill="${GP_O}" opacity="0.7"/>`; }); for (let i = 0; i < 6; i++) s += `<line x1="${560 + i * 120 + 30 * Math.sin(t * 1.7 + i)}" y1="${300 + 30 * Math.sin(t * 2.5 + i)}" x2="${640 + i * 120}" y2="${320 + 30 * Math.sin(t * 2.5 + i)}" stroke="#AE3EC9" stroke-width="5"/>`; }
      else { [[260, 220], [480, 300], [1240, 160], [1480, 260]].forEach(([x, h]) => { s += `<rect x="${x - 90}" y="${560 - h}" width="180" height="${h}" fill="#CED4DA" stroke="${INK}" stroke-width="5"/>`; }); s += phone(880, 480) + sat(880, 90, 0) + sat(1600, 100, 20); s += wave(880, 120, 880, 410, clamp(k * 1.6)) + wave(1580, 120, 1240, 360, clamp(k * 2)) + wave(1240, 360, 920, 450, clamp(k * 2 - 1)); const j = 30 * Math.sin(t * 5); s += `<g transform="translate(${880 + j} 300)"><path d="M0,0 L-20,-40 A22,22 0 1,1 20,-40 Z" fill="${GP_R}" stroke="${INK}" stroke-width="4"/></g>`; }
      s += '</g>' + lab(250, 112, p.a || (city ? 'bounced signal' : 'air slows it'), seg(tl, 0.6, 1.1), city ? INK : '#AE3EC9') + lab(1480, 505, p.b || (city ? 'pin jitters' : 'arrives a bit late'), seg(tl, 1.1, 1.6), GP_R);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ gp_relat
  T.gp_relat = {
    custom: true,
    desc: 'GPS: Einstein and the satellite clocks. A satellite clock high up and an identical clock on the ground tick side by side; the satellite hand creeps ahead a little more each turn. mode fix: before launch the satellite clock is set to run a touch slow, so in orbit the two stay together. mode drift: with no fix, a map pin slides farther from the true spot as a day goes by.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'fast'; let s = gpDrift(t) + g0(t);
      if (m !== 'drift') { const ahead = m === 'fix' ? 0 : 0.4 * ((t * 0.2) % 1); s += sat(520, 110, 0) + dial(520, 320, 120, t * 1.2 + ahead, GP_B, '#FFE066') + `<path d="M1000,560 Q1240,520 1480,560" stroke="${INK}" stroke-width="5" fill="${GP_L}"/>` + dial(1240, 360, 120, t * 1.2, GP_G, '#FFFFFF'); if (m === 'fix') s += `<path d="M700,200 q60,-40 120,0" stroke="${GP_G}" stroke-width="8" fill="none"/><path d="M815,185 l10,20 l-22,4" stroke="${GP_G}" stroke-width="6" fill="none"/>`; }
      else { const k = (t * 0.15) % 1; s += `<rect x="260" y="140" width="1240" height="380" rx="20" fill="#E9ECEF" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 6; i++) s += `<line x1="${260 + i * 248}" y1="140" x2="${260 + i * 248}" y2="520" stroke="#CED4DA" stroke-width="4"/>`; s += `<circle cx="500" cy="360" r="20" fill="${GP_G}" stroke="${INK}" stroke-width="4"/><g transform="translate(${500 + 900 * k} ${360 - 60 * k})"><path d="M0,0 L-24,-50 A26,26 0 1,1 24,-50 Z" fill="${GP_R}" stroke="${INK}" stroke-width="4"/></g><line x1="500" y1="360" x2="${500 + 900 * k}" y2="${360 - 60 * k}" stroke="${GP_R}" stroke-width="5" stroke-dasharray="12 8"/>` + dial(1580, 230, 60, k * 6.28, GP_R); }
      s += '</g>' + lab(250, m === 'drift' ? 505 : 112, p.a || (m === 'drift' ? 'true spot' : m === 'fix' ? 'set slow at launch' : 'satellite clock'), seg(tl, 0.6, 1.1), m === 'drift' ? GP_G : GP_B) + lab(1480, m === 'drift' ? 505 : 112, p.b || (m === 'drift' ? 'error grows each day' : 'ground clock'), seg(tl, 1.1, 1.6), m === 'drift' ? GP_R : GP_G);
      return out(p, s, tl, L, 'space');
    },
  };
})(MK);
