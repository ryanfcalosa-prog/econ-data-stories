// Topic pack: quartz clocks and watches (how a vibrating crystal keeps time). Wide scenes (1760 x 600), drawn large
// for phones, one label at most: the watch and its insides, the quartz crystal, the counting chain, the stepping
// motor and gears, accuracy, and history.
//   templates: qz_watch, qz_crystal, qz_count, qz_motor, qz_accuracy, qz_history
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

  // --- shared drawings (qz prefix)
  const QZ_P = '#7048E8', QZ_C = '#C5F6FA', QZ_B = '#1C7ED6', QZ_Y = '#FAB005', QZ_K = '#343A40', QZ_R = '#E03131', QZ_G = '#2F9E44', QZ_S = '#ADB5BD';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const qzDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 80 + ((i * 163 + t * 45) % 1600), y = 90 + (i * 61) % 430 + 12 * Math.sin(t * 1.6 + i); g += `<circle cx="${x}" cy="${y}" r="${5 + 4 * rnd(i + 7)}" fill="#FFFFFF" opacity="0.45"/>`; } return g; };
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const face = (x, y, r, t, tick = true) => { const sec = tick ? Math.floor(t) : t; let g = `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF" stroke="${INK}" stroke-width="${r / 18}"/>`; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g += `<line x1="${x + r * 0.82 * Math.sin(a)}" y1="${y - r * 0.82 * Math.cos(a)}" x2="${x + r * 0.92 * Math.sin(a)}" y2="${y - r * 0.92 * Math.cos(a)}" stroke="${INK}" stroke-width="${r / 30}"/>`; } const sa = sec * Math.PI / 30; return g + `<line x1="${x}" y1="${y}" x2="${x + r * 0.5 * Math.sin(2.1)}" y2="${y - r * 0.5 * Math.cos(2.1)}" stroke="${INK}" stroke-width="${r / 14}" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${x + r * 0.72 * Math.sin(5.2)}" y2="${y - r * 0.72 * Math.cos(5.2)}" stroke="${INK}" stroke-width="${r / 20}" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${x + r * 0.85 * Math.sin(sa)}" y2="${y - r * 0.85 * Math.cos(sa)}" stroke="${QZ_R}" stroke-width="${r / 45}"/><circle cx="${x}" cy="${y}" r="${r / 16}" fill="${QZ_R}"/>`; };
  const fork = (x, y, s, t, amp = 1) => { const w = 10 * amp * Math.sin(t * 40); return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40,120 L-40,${-140} Q-40,-170 ${-60 - w},-170 L${-60 - w},-60" fill="none" stroke="${QZ_P}" stroke-width="0"/><rect x="-30" y="0" width="60" height="140" rx="10" fill="${QZ_C}" stroke="${INK}" stroke-width="5"/><rect x="${-70 - w}" y="-200" width="40" height="210" rx="12" fill="${QZ_C}" stroke="${INK}" stroke-width="5"/><rect x="${30 + w}" y="-200" width="40" height="210" rx="12" fill="${QZ_C}" stroke="${INK}" stroke-width="5"/><rect x="-70" y="0" width="140" height="30" rx="8" fill="${QZ_C}" stroke="${INK}" stroke-width="5"/></g>`; };
  const prism = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${4 * Math.sin(t)})"><path d="M-80,160 L-80,-60 L0,-200 L80,-60 L80,160 Z" fill="${QZ_C}" stroke="${INK}" stroke-width="6"/><path d="M-80,-60 L0,-20 L80,-60 M0,-20 L0,160" fill="none" stroke="#66D9E8" stroke-width="5"/><circle cx="${30 + 20 * Math.sin(t * 2)}" cy="-90" r="10" fill="#FFF" opacity="${0.5 + 0.5 * Math.sin(t * 3)}"/></g>`;

  // ================================================================ qz_watch
  T.qz_watch = {
    custom: true,
    desc: 'Quartz: a watch. mode face (default): a big wristwatch with its red second hand jumping once a second. mode open: the back of the watch opened up, showing a round battery, a small chip, a tiny silver can holding the crystal, a coil motor and a row of gears, with a pulse of light running from battery to chip to motor. mode digital: a digital watch whose dark number segments change each second. mode wall: a round wall clock with its second hand ticking.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'face'; let s = qzDrift(t) + g0(t);
      if (m === 'open') { s += `<circle cx="880" cy="320" r="250" fill="#E9ECEF" stroke="${INK}" stroke-width="10"/><circle cx="740" cy="400" r="80" fill="${QZ_S}" stroke="${INK}" stroke-width="6"/><rect x="820" y="180" width="130" height="90" rx="10" fill="${QZ_K}"/><rect x="990" y="200" width="110" height="34" rx="17" fill="#DEE2E6" stroke="${INK}" stroke-width="5"/><rect x="960" y="320" width="70" height="120" rx="10" fill="#D9480F" stroke="${INK}" stroke-width="5"/>${[0, 1, 2].map((i) => `<g transform="translate(${1060 + i * 30} ${420 - i * 50}) rotate(${t * 60 * (i % 2 ? -1 : 1)})"><circle r="${34 - i * 6}" fill="${QZ_Y}" stroke="${INK}" stroke-width="4" stroke-dasharray="8 5"/></g>`).join('')}`; const k = (t * 0.8) % 1, pts = [[740, 400], [885, 225], [1045, 217], [995, 380]], seg0 = Math.min(2, Math.floor(k * 3)), f = k * 3 - seg0; s += `<circle cx="${pts[seg0][0] + (pts[seg0 + 1][0] - pts[seg0][0]) * f}" cy="${pts[seg0][1] + (pts[seg0 + 1][1] - pts[seg0][1]) * f}" r="16" fill="${QZ_Y}" stroke="${INK}" stroke-width="3"/>`; }
      else if (m === 'digital') { const n = Math.floor(t) % 60; s += `<rect x="560" y="160" width="640" height="300" rx="60" fill="${QZ_K}"/><rect x="620" y="210" width="520" height="200" rx="20" fill="#C0EB75"/>`; for (let dgt = 0; dgt < 4; dgt++) { const x0 = 680 + dgt * 110 + (dgt > 1 ? 30 : 0); for (let sg = 0; sg < 7; sg++) { const on = rnd(n * 7 + dgt * 13 + sg) > 0.35; const pos = [[x0 + 10, 240, 60, 14], [x0 + 70, 250, 14, 70], [x0 + 70, 330, 14, 70], [x0 + 10, 394, 60, 14], [x0 - 4, 330, 14, 70], [x0 - 4, 250, 14, 70], [x0 + 10, 317, 60, 14]][sg]; if (on) s += `<rect x="${pos[0]}" y="${pos[1]}" width="${pos[2]}" height="${pos[3]}" rx="5" fill="${QZ_K}"/>`; } } s += `<circle cx="905" cy="290" r="10" fill="${QZ_K}"/><circle cx="905" cy="360" r="10" fill="${QZ_K}"/>`; s += `<rect x="560" y="60" width="640" height="100" fill="${QZ_K}" opacity="0.8"/><rect x="560" y="460" width="640" height="100" fill="${QZ_K}" opacity="0.8"/>`; }
      else if (m === 'wall') { s += face(880, 310, 230, t) + `<circle cx="880" cy="310" r="245" fill="none" stroke="${QZ_P}" stroke-width="16"/>`; }
      else { s += `<rect x="790" y="40" width="180" height="540" rx="40" fill="#5C3D2E"/>` + `<circle cx="880" cy="310" r="215" fill="${QZ_S}" stroke="${INK}" stroke-width="8"/>` + face(880, 310, 190, t); }
      const def = { face: 'one tick a second', open: 'battery, chip, crystal', digital: 'numbers, not hands', wall: 'the same inside' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), QZ_P);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ qz_crystal
  T.qz_crystal = {
    custom: true,
    desc: 'Quartz: the crystal itself. mode rock (default): a big clear six-sided quartz crystal glinting above a pile of sand grains. mode squeeze: two clamps squeeze a quartz crystal and a meter needle jumps while small yellow sparks of voltage appear on its faces. mode shake: wires carry a pulse of electricity to a crystal, which shivers back and forth in a blur. mode fork: a crystal cut into the shape of a tiny tuning fork, its two prongs vibrating so fast they blur. mode grow: a tank where a clear man-made crystal slowly grows bigger on a seed.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'rock'; let s = qzDrift(t) + g0(t);
      if (m === 'squeeze') { const k = (Math.sin(t * 2) + 1) / 2; s += prism(880, 330, 0.9, 0) + `<rect x="${560 + 40 * k}" y="220" width="140" height="240" rx="16" fill="${QZ_S}" stroke="${INK}" stroke-width="6"/><rect x="${1060 - 40 * k}" y="220" width="140" height="240" rx="16" fill="${QZ_S}" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 4; i++) s += `<path d="M${860 + 30 * Math.sin(i * 2)},${200 + i * 60} l20,-20 l-10,0 l20,-20" fill="none" stroke="${QZ_Y}" stroke-width="6" opacity="${k}"/>`; s += `<path d="M1300,420 A120,120 0 0 1 1540,420" fill="none" stroke="${INK}" stroke-width="6"/><line x1="1420" y1="420" x2="${1420 - 100 * Math.cos(Math.PI * (0.2 + 0.6 * k))}" y2="${420 - 100 * Math.sin(Math.PI * (0.2 + 0.6 * k))}" stroke="${QZ_R}" stroke-width="8"/>`; }
      else if (m === 'shake') { const w = 12 * Math.sin(t * 50); s += `<g transform="translate(${w} ${20 * Math.sin(t * 2)})">${prism(880, 330, 0.9, t)}</g><path d="M300,330 L780,330 M980,330 L1460,330" stroke="${QZ_K}" stroke-width="10"/>`; for (let j = 0; j < 3; j++) { const k = (t * 1.2 + j / 3) % 1; s += `<circle cx="${300 + 480 * k}" cy="330" r="16" fill="${QZ_Y}"/><circle cx="${1460 - 480 * k}" cy="330" r="16" fill="${QZ_Y}"/>`; } s += `<path d="M${800 - 20},${150} q20,-20 40,0 q20,20 40,0" fill="none" stroke="${QZ_P}" stroke-width="6" opacity="0.7"/>`; }
      else if (m === 'fork') { s += fork(880, 360, 1.3, t, 1) + `<path d="M${780},140 q-30,-30 0,-60 M${980},140 q30,-30 0,-60" fill="none" stroke="${QZ_P}" stroke-width="6" opacity="${0.5 + 0.5 * Math.sin(t * 8)}"/>`; }
      else if (m === 'grow') { const k = 0.5 + 0.5 * ((t * 0.15) % 1); s += `<rect x="560" y="140" width="640" height="400" rx="30" fill="#E7F5FF" stroke="${INK}" stroke-width="8"/><rect x="560" y="200" width="640" height="340" rx="0" fill="#A5D8FF" opacity="0.4"/>` + prism(880, 380, 0.4 + 0.5 * k, t); for (let i = 0; i < 8; i++) { const kk = (t * 0.6 + i / 8) % 1; s += `<circle cx="${620 + i * 75}" cy="${520 - 300 * kk}" r="6" fill="#FFF" opacity="${1 - kk}"/>`; } }
      else { s += `<g transform="translate(${30 * Math.sin(t * 1.2)} ${14 * Math.sin(t * 1.7)})">` + prism(880, 300, 1.05, t * 2) + '</g>'; for (let i = 0; i < 40; i++) s += `<circle cx="${500 + rnd(i) * 760 + 10 * Math.sin(t * 2 + i)}" cy="${500 + rnd(i + 40) * 50}" r="${8 + 6 * rnd(i + 3)}" fill="#E9C46A" stroke="#B08900" stroke-width="2"/>`; }
      const def = { rock: 'a common mineral', squeeze: 'squeeze makes voltage', shake: 'voltage makes it shake', fork: 'a tiny tuning fork', grow: 'grown, not dug up' }[m];
      s += '</g>' + L1(m === 'squeeze' ? 1420 : 330, m === 'squeeze' ? 505 : 112, p.a || def, seg(tl, 0.6, 1.1), QZ_B);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ qz_count
  T.qz_count = {
    custom: true,
    desc: 'Quartz: counting the vibrations. mode chain (default): a row of small boxes left to right; a dense stream of dots pours into the first box, and each box lets out only every other dot, so the stream thins box by box until single dots leave the last one, one per second. mode number: a big number from field a pulses while tiny dots flicker past behind it. mode ear: a big ear beside a sound-wave strip; slow waves light up inside a green hearing band while a very fast wave runs above the band, out of reach.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'chain'; let s = qzDrift(t) + g0(t);
      if (m === 'number') { for (let i = 0; i < 30; i++) { const k = (t * 3 + i / 30) % 1; s += `<circle cx="${100 + 1560 * k}" cy="${120 + (i * 37) % 380 + 20 * Math.sin(t * 3 + i)}" r="12" fill="${QZ_P}" opacity="0.5"/>`; } if (p.a) s += `<g transform="translate(${20 * Math.sin(t * 1.5)} ${12 * Math.sin(t * 2.3)})">` + big(880, 340, p.a, 140 + 10 * Math.sin(t * 6), QZ_P) + '</g>'; }
      else if (m === 'ear') { s += `<path d="M360,180 Q360,90 460,90 Q580,90 580,230 Q580,320 500,360 Q470,380 480,440 Q490,500 430,500 Q380,500 380,450" fill="#F2C9A0" stroke="${INK}" stroke-width="8"/><rect x="700" y="300" width="900" height="140" rx="20" fill="${QZ_G}" opacity="0.25"/>`; let d1 = 'M700,370', d2 = 'M700,200'; for (let x = 700; x <= 1600; x += 10) { d1 += ` L${x},${370 + 50 * Math.sin((x - t * 200) / 60)}`; d2 += ` L${x},${200 + 30 * Math.sin((x - t * 400) / 6)}`; } s += `<path d="${d1}" fill="none" stroke="${QZ_G}" stroke-width="8"/><path d="${d2}" fill="none" stroke="${QZ_P}" stroke-width="5"/>`; }
      else { const N = 6; for (let b = 0; b < N; b++) { const x = 260 + b * 230; s += `<rect x="${x}" y="250" width="130" height="140" rx="20" fill="${QZ_C}" stroke="${INK}" stroke-width="6"/>`; const n = Math.max(1, 16 >> b); for (let i = 0; i < n; i++) { const k = (t * 0.5 * (16 / n) / 4 + i / n) % 1; s += `<circle cx="${x - 100 + 100 * k}" cy="${320 + (n > 1 ? (i % 4 - 1.5) * 24 : 0)}" r="9" fill="${QZ_P}"/>`; } } s += `<circle cx="${1640}" cy="320" r="${18 + 10 * Math.max(0, Math.sin(t * Math.PI * 2))}" fill="${QZ_R}"/>`; }
      const def = { chain: 'halve, halve, halve', number: 'a big number', ear: 'too fast to hear' }[m];
      s += '</g>' + (m === 'number' ? '' : L1(330, 112, p.b || def, seg(tl, 0.6, 1.1), QZ_P));
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ qz_motor
  T.qz_motor = {
    custom: true,
    desc: 'Quartz: turning pulses into motion. mode step (default): a coil of wire flashes with each pulse and a round magnet beside it snaps half a turn, once a second. mode gears: a train of gears, big and small, turns in small jumps, ending at a second hand that ticks forward.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'step'; let s = qzDrift(t) + g0(t); const step = Math.floor(t), fr = t - step, snap = step + Math.min(1, fr * 6);
      if (m === 'gears') { [[600, 330, 130, 1], [800, 230, 70, -1.86], [960, 330, 110, 1.18], [1140, 250, 60, -2.2]].forEach(([x, y, r, k]) => { s += `<g transform="translate(${x} ${y}) rotate(${snap * 12 * k})"><circle r="${r}" fill="${QZ_Y}" stroke="${INK}" stroke-width="6" stroke-dasharray="14 8"/><line x1="0" y1="0" x2="${r * 0.8}" y2="0" stroke="${INK}" stroke-width="6"/></g>`; }); s += face(1420, 330, 150, t); }
      else { const on = fr < 0.2; s += `<rect x="460" y="240" width="380" height="160" rx="30" fill="${QZ_S}" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 10; i++) s += `<ellipse cx="${500 + i * 34}" cy="320" rx="14" ry="90" fill="none" stroke="${on ? QZ_Y : '#D9480F'}" stroke-width="8"/>`; s += `<g transform="translate(1100 320) rotate(${snap * 180})"><circle r="150" fill="#FFF" stroke="${INK}" stroke-width="8"/><path d="M-150,0 A150,150 0 0 1 150,0 Z" fill="${QZ_R}"/><path d="M150,0 A150,150 0 0 1 -150,0 Z" fill="${QZ_B}"/></g>`; if (on) s += `<circle cx="650" cy="320" r="200" fill="${QZ_Y}" opacity="0.2"/>`; }
      s += '</g>' + L1(m === 'gears' ? 330 : 1300, m === 'gears' ? 112 : 505, p.a || (m === 'gears' ? 'gears move the hands' : 'one pulse, one step'), seg(tl, 0.6, 1.1), QZ_K);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ qz_accuracy
  T.qz_accuracy = {
    custom: true,
    desc: 'Quartz: how accurate. mode drift (default): two clocks side by side while calendar pages flip; one stays on time and the other slowly creeps ahead. mode temp: a thermometer rising and falling next to a wave that stretches when warm and squeezes when cool. mode pendulum: an old pendulum clock swinging, with a winding key turning and a gravity arrow that grows and shrinks slightly.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'drift'; let s = qzDrift(t) + g0(t);
      if (m === 'temp') { const k = (Math.sin(t * 1.2) + 1) / 2; s += `<rect x="440" y="120" width="60" height="380" rx="30" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="452" y="${480 - 330 * k}" width="36" height="${330 * k}" rx="18" fill="${QZ_R}"/><circle cx="470" cy="500" r="50" fill="${QZ_R}" stroke="${INK}" stroke-width="6"/>`; let d0 = 'M640,320'; for (let x = 640; x <= 1560; x += 8) d0 += ` L${x},${320 + 90 * Math.sin((x - 640) / (40 + 30 * k) - t * 4)}`; s += `<path d="${d0}" fill="none" stroke="${QZ_P}" stroke-width="10"/>`; }
      else if (m === 'pendulum') { const a = 22 * Math.sin(t * 2.2); s += `<rect x="740" y="60" width="280" height="500" rx="30" fill="#8B5E3C" stroke="${INK}" stroke-width="8"/>` + face(880, 180, 100, t, false) + `<g transform="rotate(${a} 880 300)"><line x1="880" y1="300" x2="880" y2="500" stroke="${QZ_Y}" stroke-width="8"/><circle cx="880" cy="500" r="40" fill="${QZ_Y}" stroke="${INK}" stroke-width="5"/></g><g transform="translate(1250 300) rotate(${t * 90})"><rect x="-15" y="-70" width="30" height="140" rx="10" fill="${QZ_S}" stroke="${INK}" stroke-width="5"/></g><path d="M1450,200 l0,${180 + 30 * Math.sin(t)}" stroke="${QZ_G}" stroke-width="14"/><polygon points="1430,${380 + 30 * Math.sin(t)} 1470,${380 + 30 * Math.sin(t)} 1450,${420 + 30 * Math.sin(t)}" fill="${QZ_G}"/>`; }
      else { s += face(560, 320, 190, t) + face(1200, 320, 190, t * 1.08) + `<rect x="${830}" y="${150}" width="100" height="120" rx="10" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="830" y="150" width="100" height="30" fill="${QZ_R}"/><rect x="${830}" y="${150 + 120 * ((t * 0.8) % 1)}" width="100" height="6" fill="${INK}" opacity="0.4"/>`; }
      const def = { drift: 'a few seconds off', temp: 'heat shifts the beat', pendulum: 'gravity and winding' }[m];
      s += '</g>' + L1(m === 'drift' ? 880 : 330, 112, p.a || def, seg(tl, 0.6, 1.1), QZ_G);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ qz_history
  T.qz_history = {
    custom: true,
    desc: 'Quartz: history. mode lab (default): a tall laboratory cabinet full of glowing tubes and dials, with a big year from field a. mode wrist: an early quartz wristwatch on a velvet stand under a spotlight, with a big year from field a. mode market: two stacks of watches growing side by side, the quartz stack shooting far above the mechanical one.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'lab'; let s = qzDrift(t) + g0(t);
      if (m === 'wrist') { s += `<path d="M380,520 L560,180 L740,520 Z" fill="${QZ_Y}" opacity="0.2"/><rect x="420" y="430" width="280" height="90" rx="20" fill="#862E9C"/><rect x="530" y="230" width="60" height="210" rx="20" fill="#5C3D2E"/>` + face(560, 330, 90, t); if (p.a) s += big(1250, 330, p.a, 110, QZ_P); }
      else if (m === 'market') { const k = (t * 0.25) % 1; const hq = 60 + 360 * k, hm = 60 + 80 * k; for (let i = 0; i < hq / 40; i++) s += `<rect x="560" y="${500 - i * 40}" width="200" height="34" rx="12" fill="${QZ_P}" stroke="${INK}" stroke-width="3"/>`; for (let i = 0; i < hm / 40; i++) s += `<rect x="1000" y="${500 - i * 40}" width="200" height="34" rx="12" fill="${QZ_S}" stroke="${INK}" stroke-width="3"/>`; }
      else { s += `<rect x="460" y="90" width="420" height="440" rx="20" fill="#495057" stroke="${INK}" stroke-width="8"/>`; for (let i = 0; i < 6; i++) s += `<rect x="${500 + (i % 3) * 120}" y="${130 + Math.floor(i / 3) * 140}" width="70" height="110" rx="30" fill="#FFD43B" opacity="${0.4 + 0.4 * Math.sin(t * 3 + i)}"/>`; s += `<circle cx="580" cy="460" r="40" fill="#FFF" stroke="${INK}" stroke-width="5"/><circle cx="760" cy="460" r="40" fill="#FFF" stroke="${INK}" stroke-width="5"/>`; if (p.a) s += big(1300, 330, p.a, 110, QZ_P); }
      s += '</g>' + (p.a && m !== 'market' ? '' : L1(m === 'market' ? 1300 : 330, m === 'market' ? 112 : 112, p.b || (m === 'market' ? 'quartz took over' : m === 'wrist' ? 'on the wrist' : 'early quartz clocks'), seg(tl, 0.6, 1.1), INK));
      return out(p, s, tl, L, 'living_room');
    },
  };
})(MK);
