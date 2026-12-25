// Topic pack: bicycles (why a moving bike stays up). Wide scenes (1760 x 600), drawn large for phones, one label at
// most: a bike seen from the side, from behind and from above, a broom balanced on a hand, the spinning wheel,
// the trail under the fork, the riderless test bike, the backwards-steering bike, and early studies.
//   templates: bk_bike, bk_steer, bk_broom, bk_gyro, bk_trail, bk_riderless, bk_reverse, bk_history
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

  // --- shared drawings (bk prefix)
  const BK_F = '#1C7ED6', BK_T = '#343A40', BK_R = '#E03131', BK_G = '#2F9E44', BK_O = '#F76707', BK_Y = '#FAB005';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const bkDrift = (t, n = 9) => { let g = ''; for (let i = 0; i < n; i++) { const x = 80 + ((i * 173 + t * 60) % 1600), y = 90 + (i * 59) % 200 + 10 * Math.sin(t * 1.4 + i); g += `<circle cx="${x}" cy="${y}" r="${5 + 4 * rnd(i + 2)}" fill="#FFFFFF" opacity="0.45"/>`; } return g; };
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const road = (t, y = 520, sp = 1) => { let g = `<rect x="0" y="${y}" width="1760" height="80" fill="#868E96"/>`; for (let i = 0; i < 9; i++) g += `<rect x="${((i * 220 - t * 300 * sp) % 1980 + 1980) % 1980 - 110}" y="${y + 34}" width="110" height="12" fill="#FFF"/>`; return g; };
  const wheel = (x, y, r, spin) => { let g = `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${BK_T}" stroke-width="14"/>`; for (let i = 0; i < 6; i++) { const a = spin + i * Math.PI / 3; g += `<line x1="${x}" y1="${y}" x2="${x + r * Math.cos(a)}" y2="${y + r * Math.sin(a)}" stroke="#ADB5BD" stroke-width="4"/>`; } return g + `<circle cx="${x}" cy="${y}" r="12" fill="${BK_T}"/>`; };
  const side = (x, y, s, spin, ext = 0, col = BK_F) => { const rx = -190, fx = 190 + ext; return `<g transform="translate(${x} ${y}) scale(${s})">${wheel(rx, 0, 120, spin)}${wheel(fx, 0, 120, spin)}<path d="M${rx},0 L-40,0 L60,-170 L-90,-170 Z M-40,0 L-110,-200 M60,-170 L${120 + ext * 0.6},-210 L${fx},0" fill="none" stroke="${col}" stroke-width="16" stroke-linejoin="round"/><rect x="-150" y="-222" width="90" height="22" rx="10" fill="${BK_T}"/><path d="M${100 + ext * 0.6},-230 l60,-10" stroke="${BK_T}" stroke-width="14" stroke-linecap="round"/></g>`; };
  const rear = (x, y, lean, s = 1, col = BK_F) => `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${s})"><rect x="-14" y="-240" width="28" height="240" rx="14" fill="${BK_T}"/><line x1="0" y1="-120" x2="0" y2="-320" stroke="${col}" stroke-width="16"/><rect x="-50" y="-340" width="100" height="24" rx="12" fill="${BK_T}"/><line x1="-130" y1="-360" x2="130" y2="-360" stroke="${BK_T}" stroke-width="14" stroke-linecap="round"/></g>`;
  const top = (x, y, rot, steer, col = BK_F) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-260" y="-12" width="200" height="24" rx="12" fill="${BK_T}"/><line x1="-160" y1="0" x2="150" y2="0" stroke="${col}" stroke-width="18"/><g transform="translate(160 0) rotate(${steer})"><rect x="-10" y="-12" width="200" height="24" rx="12" fill="${BK_T}"/><line x1="0" y1="-90" x2="0" y2="90" stroke="${BK_T}" stroke-width="12" stroke-linecap="round"/></g><circle cx="-60" cy="0" r="22" fill="${BK_R}"/></g>`;

  // ================================================================ bk_bike
  T.bk_bike = {
    custom: true,
    desc: 'Bicycle: a bike seen from behind, rolling down a road. mode ride (default): the bike stays upright with tiny side-to-side wobbles as the road stripes rush past. mode still: a parked bike with no one holding it slowly tips over and lands on its side. mode wobble: a close-up of the handlebars making small quick left-right corrections while the bike sways a little. mode slow: the road crawls by and the bike sways much more, the bars swinging wide to keep it up.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'ride'; let s = bkDrift(t) + g0(t);
      if (m === 'still') { const k = (t * 0.35) % 1, lean = 85 * Math.pow(clamp(k * 1.4), 2); s += road(0) + rear(880, 520, lean, 1.1); }
      else if (m === 'wobble') { s += road(t, 520, 1.2); const st = 12 * Math.sin(t * 5); s += `<g transform="translate(880 300) rotate(${st})"><line x1="-380" y1="0" x2="380" y2="0" stroke="${BK_T}" stroke-width="30" stroke-linecap="round"/><rect x="-420" y="-30" width="90" height="60" rx="20" fill="${BK_R}"/><rect x="330" y="-30" width="90" height="60" rx="20" fill="${BK_R}"/></g><rect x="860" y="300" width="40" height="220" fill="${BK_F}"/>`; }
      else if (m === 'slow') { s += road(t, 520, 0.2) + rear(880, 520, 14 * Math.sin(t * 1.6), 1.1); s += `<g transform="translate(880 ${520 - 396}) rotate(${-30 * Math.sin(t * 1.6)})"><line x1="-160" y1="0" x2="160" y2="0" stroke="${BK_R}" stroke-width="10" stroke-dasharray="20 12"/></g>`; }
      else { s += road(t, 520, 1.5) + rear(880, 520, 3 * Math.sin(t * 3), 1.1); }
      const def = { ride: 'moving and upright', still: 'parked, it tips over', wobble: 'tiny corrections', slow: 'slow, bigger swings' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), BK_F);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ bk_steer
  T.bk_steer = {
    custom: true,
    desc: 'Bicycle: a bike seen from directly above. mode under (default): a red dot for the rider drifts to one side, the front wheel turns that way and the bike curves until its wheels are back under the dot. mode counter: to turn left, the front wheel flicks right for a moment, the bike leans left, then the bars swing left and the bike carves a left curve. mode line: a narrow straight painted line, with the bike tire track wiggling back and forth across it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'under'; let s = bkDrift(t) + g0(t); s += `<rect x="60" y="80" width="1640" height="460" rx="30" fill="#CED4DA" opacity="0.5"/>`;
      if (m === 'counter') { const k = (t * 0.3) % 1, st = k < 0.25 ? 20 : -25, rot = k < 0.25 ? 0 : -40 * (k - 0.25); s += `<path d="M300,420 L700,420 Q1000,420 1200,180" fill="none" stroke="${BK_G}" stroke-width="10" stroke-dasharray="24 16"/>` + top(300 + 1000 * Math.min(k, 0.7), 420 - (k > 0.4 ? 360 * (k - 0.4) : 0), rot, st); }
      else if (m === 'line') { s += `<line x1="100" y1="320" x2="1660" y2="320" stroke="${BK_Y}" stroke-width="10"/>`; let d0 = 'M100,320'; for (let x = 100; x <= 1660; x += 20) d0 += ` L${x},${320 + 40 * Math.sin(x / 90 + t * 2)}`; s += `<path d="${d0}" fill="none" stroke="${BK_T}" stroke-width="8"/>` + top(1100, 320 + 40 * Math.sin(1100 / 90 + t * 2), 20 * Math.cos(1100 / 90 + t * 2), 15 * Math.cos(t * 2)); }
      else { const ph = t * 1.2, off = 80 * Math.sin(ph); s += top(880, 320 + off * 0.6, 12 * Math.cos(ph), 25 * Math.cos(ph)) + `<circle cx="${880}" cy="${320 + off}" r="34" fill="${BK_R}" opacity="0.8"/><path d="M880,${320 + off} l0,${off > 0 ? 50 : -50}" stroke="${BK_R}" stroke-width="8"/>`; }
      const def = { under: 'wheels move under you', counter: 'steer right to go left', line: 'never quite straight' }[m];
      s += '</g>' + L1(1300, 505, p.a || def, seg(tl, 0.6, 1.1), BK_G);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ bk_broom
  T.bk_broom = {
    custom: true,
    desc: 'Bicycle: a tall broomstick balanced upright on the palm of a big hand; the stick starts to tip and the hand slides under it to catch it, back and forth.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = bkDrift(t) + g0(t); const tip = 14 * Math.sin(t * 1.7), hx = 880 + 90 * Math.sin(t * 1.7 - 0.6);
      s += `<g transform="rotate(${tip} ${hx} 470)"><line x1="${hx}" y1="470" x2="${hx}" y2="90" stroke="#8B5E3C" stroke-width="22" stroke-linecap="round"/><path d="M${hx - 60},110 L${hx + 60},110 L${hx + 40},60 L${hx - 40},60 Z" fill="${BK_Y}" stroke="${INK}" stroke-width="5"/></g><path d="M${hx - 120},470 Q${hx},430 ${hx + 120},470 L${hx + 100},540 L${hx - 100},540 Z" fill="#F2C9A0" stroke="${INK}" stroke-width="6"/>`;
      s += '</g>' + L1(330, 112, p.a || 'move under the tip', seg(tl, 0.6, 1.1), BK_O);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ bk_gyro
  T.bk_gyro = {
    custom: true,
    desc: 'Bicycle: the spinning front wheel. mode spin (default): a big front wheel spins fast with curved arrows; as the bike leans, the wheel swings to point into the lean. mode cancel: a small wheel spins one way while a matching disk beside it spins the other way, the two arrows cancelling. mode slow: the front wheel turning lazily, its arrows thin and faint.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'spin'; let s = bkDrift(t) + g0(t);
      if (m === 'cancel') { s += wheel(700, 320, 150, t * 6) + wheel(1060, 320, 150, -t * 6) + `<path d="M600,120 A150,150 0 0 1 800,120" fill="none" stroke="${BK_G}" stroke-width="10" marker-end="none"/><path d="M1160,120 A150,150 0 0 0 960,120" fill="none" stroke="${BK_R}" stroke-width="10"/><polygon points="800,120 780,100 776,130" fill="${BK_G}"/><polygon points="960,120 980,100 984,130" fill="${BK_R}"/>`; }
      else if (m === 'slow') { s += wheel(880, 320, 200, t * 0.6) + `<path d="M720,90 A200,200 0 0 1 1040,90" fill="none" stroke="${BK_G}" stroke-width="5" opacity="0.4"/>`; }
      else { const lean = 15 * Math.sin(t * 1.2); s += `<g transform="rotate(${lean} 880 540)"><g transform="translate(880 320) scale(${Math.cos(lean * Math.PI / 90)} 1)">${wheel(0, 0, 200, t * 8)}</g></g><path d="M700,80 A200,200 0 0 1 1060,80" fill="none" stroke="${BK_G}" stroke-width="12"/><polygon points="1060,80 1030,64 1036,100" fill="${BK_G}"/>`; }
      const def = { spin: 'a spinning wheel', cancel: 'spin cancelled out', slow: 'too slow to matter' }[m];
      s += '</g>' + L1(330, 505, p.a || def, seg(tl, 0.6, 1.1), BK_G);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ bk_trail
  T.bk_trail = {
    custom: true,
    desc: 'Bicycle: the front fork seen from the side. mode trail (default): a dashed line runs down the tilted steering axis and meets the ground ahead of where the tire touches; the gap between the two points glows. mode forward: a bike whose front wheel sticks out far ahead on a long fork rolls along, wobbles and crashes onto its side. mode hands: a bike rolls along with nobody holding the bars, which gently correct themselves.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'trail'; let s = bkDrift(t) + g0(t);
      if (m === 'forward') { const k = (t * 0.3) % 1, fall = 80 * Math.pow(clamp((k - 0.4) * 2), 2); s += road(k < 0.4 ? t : 0, 520, 1) + `<g transform="rotate(${fall * 0.3} 880 520)" opacity="${1 - fall / 200}">${side(800, 400, 0.85, t * 6, 140, BK_O)}</g>`; }
      else if (m === 'hands') { s += road(t, 520, 1.2) + side(880, 400, 0.9, t * 6) + `<path d="M1040,170 q30,-30 60,0" fill="none" stroke="${BK_G}" stroke-width="8" transform="rotate(${8 * Math.sin(t * 2)} 1070 170)"/>`; }
      else { s += `<rect x="0" y="500" width="1760" height="100" fill="#868E96"/>` + wheel(1000, 330, 170, t * 0.5) + `<line x1="1000" y1="330" x2="880" y2="40" stroke="${BK_F}" stroke-width="22"/><line x1="880" y1="40" x2="${880 + 1.28 * 460 * 0.41}" y2="500" stroke="${BK_R}" stroke-width="8" stroke-dasharray="22 14"/><circle cx="1000" cy="500" r="16" fill="${INK}"/><circle cx="${880 + 1.28 * 460 * 0.41 - 20}" cy="500" r="16" fill="${BK_R}"/><rect x="${1000 - 28}" y="486" width="${-1}" height="28"/><line x1="${880 + 1.28 * 460 * 0.41 - 20}" y1="500" x2="1000" y2="500" stroke="${BK_Y}" stroke-width="${16 + 6 * Math.sin(t * 4)}"/>`; }
      const def = { trail: 'the trail', forward: 'it crashed', hands: 'no hands needed' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), BK_R);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ bk_riderless
  T.bk_riderless = {
    custom: true,
    desc: 'Bicycle: a bike with no rider. mode coast (default): an empty bike coasts along the road on its own, upright. mode push: seen from behind, the empty bike gets a shove from the side, leans, its front wheel turns into the lean, and it straightens back upright. mode mass: the test bike with two small wheels; a blue dot marks the low weight of the front end and an orange dot the higher weight of the rear frame; the front dips first and swings into the fall. mode range: a speed gauge with a green band in the middle; the needle sweeps from slow to fast, and the bike wobbles outside the band and holds steady inside it, with the band figures from field a.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'coast'; let s = bkDrift(t) + g0(t);
      if (m === 'push') { const k = (t * 0.4) % 1, lean = k < 0.2 ? 0 : 22 * Math.exp(-(k - 0.2) * 5) * Math.cos((k - 0.2) * 14); s += road(t, 520, 1) + rear(880, 520, lean, 1.1) + (k > 0.15 && k < 0.3 ? `<path d="M520,300 l200,0" stroke="${BK_R}" stroke-width="16"/><polygon points="740,300 700,276 700,324" fill="${BK_R}"/>` : ''); }
      else if (m === 'mass') { const dip = 10 * Math.sin(t * 1.5); s += road(t * 0.3, 520, 1) + `<g transform="translate(880 430)">${wheel(-230, 0, 80, t * 5)}${wheel(230, dip, 80, t * 5)}<path d="M-230,0 L-40,0 L60,-170 L-90,-170 Z M60,-170 L160,-200 L230,${dip}" fill="none" stroke="${BK_F}" stroke-width="16"/><circle cx="-60" cy="-120" r="34" fill="${BK_O}" stroke="${INK}" stroke-width="5"/><circle cx="230" cy="${dip - 10}" r="28" fill="${BK_F}" stroke="${INK}" stroke-width="5"/><circle cx="230" cy="${dip}" r="50" fill="none" stroke="${BK_G}" stroke-width="6" stroke-dasharray="10 8"/></g>`; }
      else if (m === 'range') { const k = (Math.sin(t * 0.7) + 1) / 2, inb = k > 0.35 && k < 0.65; s += `<path d="M480,460 A400,400 0 0 1 1280,460" fill="none" stroke="#DEE2E6" stroke-width="60"/><path d="M${880 - 400 * Math.cos(Math.PI * 0.35)},${460 - 400 * Math.sin(Math.PI * 0.35)} A400,400 0 0 1 ${880 + 400 * Math.cos(Math.PI * 0.35)},${460 - 400 * Math.sin(Math.PI * 0.35)}" fill="none" stroke="${BK_G}" stroke-width="60"/><line x1="880" y1="460" x2="${880 - 340 * Math.cos(Math.PI * k)}" y2="${460 - 340 * Math.sin(Math.PI * k)}" stroke="${BK_R}" stroke-width="14" stroke-linecap="round"/>` + rear(1520, 520, inb ? 2 * Math.sin(t * 3) : 16 * Math.sin(t * 4), 0.7); if (p.a) s += big(880, 500, p.a, 60, BK_G); }
      else { s += road(t, 520, 1.3) + side(880, 400, 0.9, t * 6) + `<g opacity="0.6"><circle cx="880" cy="140" r="40" fill="none" stroke="${BK_T}" stroke-width="6" stroke-dasharray="10 10"/></g>`; }
      const def = { coast: 'nobody riding', push: 'it rights itself', mass: 'the front falls first', range: 'only at the right speed' }[m];
      s += '</g>' + (m === 'range' && p.a ? '' : L1(m === 'push' ? 1300 : 330, m === 'push' ? 505 : 112, p.a || def, seg(tl, 0.6, 1.1), BK_F));
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ bk_reverse
  T.bk_reverse = {
    custom: true,
    desc: 'Bicycle: the backwards-steering bike. mode gears (default): a close-up of the handlebars joined to the front fork by two crossed gears, so turning the bars left turns the wheel right, with arrows showing the opposite motions. mode learn: a bike seen from behind wobbling wildly while calendar pages flip past above it, month after month.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'gears'; let s = bkDrift(t) + g0(t);
      if (m === 'learn') { s += road(t * 0.3, 520, 1) + rear(1200, 520, 20 * Math.sin(t * 3), 1); const pg = Math.floor(t * 1.5) % 12; for (let i = 0; i < 3; i++) s += `<rect x="${380 + i * 24}" y="${150 + i * 18}" width="300" height="240" rx="18" fill="#FFF" stroke="${INK}" stroke-width="6"/>`; s += `<rect x="428" y="186" width="300" height="60" fill="${BK_R}"/><g transform="translate(578 330)">${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${-120 + c * 50}" y="${-50 + r * 30}" width="34" height="20" fill="${(r * 5 + c + pg) % 7 ? '#DEE2E6' : BK_R}"/>`).join('')).join('')}</g>`; }
      else { const a = 25 * Math.sin(t * 1.5); s += `<g transform="translate(640 300) rotate(${a})"><circle r="150" fill="${BK_Y}" stroke="${INK}" stroke-width="8"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="-16" y="-180" width="32" height="40" fill="${BK_Y}" stroke="${INK}" stroke-width="5" transform="rotate(${i * 45})"/>`).join('')}<line x1="-260" y1="0" x2="260" y2="0" stroke="${BK_T}" stroke-width="24" stroke-linecap="round"/></g><g transform="translate(980 300) rotate(${-a})"><circle r="150" fill="${BK_F}" stroke="${INK}" stroke-width="8"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="-16" y="-180" width="32" height="40" fill="${BK_F}" stroke="${INK}" stroke-width="5" transform="rotate(${i * 45 + 22})"/>`).join('')}<rect x="-14" y="-10" width="28" height="260" fill="${BK_T}"/></g><path d="M560,90 q80,-40 160,0" fill="none" stroke="${BK_G}" stroke-width="10"/><path d="M1060,90 q-80,-40 -160,0" fill="none" stroke="${BK_R}" stroke-width="10"/>`; }
      s += '</g>' + L1(1350, m === 'learn' ? 112 : 505, p.a || (m === 'learn' ? 'months of practice' : 'bars and wheel swapped'), seg(tl, 0.6, 1.1), BK_R);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ bk_history
  T.bk_history = {
    custom: true,
    desc: 'Bicycle: history. mode old (default): an old-fashioned bicycle from the late 1800s, drawn in sepia, rolling slowly past, with a big year from field a when given. mode paper: an open science journal with a bicycle diagram, pages fluttering, and equation squiggles appearing line by line.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'old'; let s = bkDrift(t) + g0(t);
      if (m === 'paper') { s += `<path d="M480,140 L880,170 L880,520 L480,490 Z" fill="#FFF" stroke="${INK}" stroke-width="7"/><path d="M880,170 L1280,140 L1280,490 L880,520 Z" fill="#FFF" stroke="${INK}" stroke-width="7"/>` + side(680, 380, 0.4, t * 2) ; const n = Math.floor((t * 1.5) % 6) + 1; for (let i = 0; i < n; i++) s += `<path d="M940,${210 + i * 48} q30,-20 60,0 t60,0 t60,0 t60,0" fill="none" stroke="${BK_T}" stroke-width="6"/>`; }
      else { s += road(t * 0.4, 520, 1) + `<g filter="none" opacity="0.9">${side(700 + 60 * Math.sin(t * 0.5), 400, 0.85, t * 3, 0, '#8B5E3C')}</g>`; if (p.a) s += big(1380, 330, p.a, 110, '#8B5E3C'); }
      s += '</g>' + (m === 'old' && p.a ? '' : L1(330, 112, p.b || (m === 'paper' ? 'the math of a bike' : 'an old question'), seg(tl, 0.6, 1.1), INK));
      return out(p, s, tl, L, 'living_room');
    },
  };
})(MK);
