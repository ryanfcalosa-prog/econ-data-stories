// Topic pack: what if the Moon suddenly vanished (a thought experiment). Wide scenes (1760 x 600), drawn large for
// phones, one label at most: the night sky, the tides, moonlit wildlife, Earth's tilt, Earth's spin and the
// Moon's drift, and a timeline of what changes when.
//   templates: mo_sky, mo_tide, mo_life, mo_tilt, mo_spin, mo_time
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
    const w = 56 + MK.textW(text, size, 900) * 1.02;
    return `<g transform="translate(${x} ${y}) scale(${eb(clamp(k))})" filter="url(#soft)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 2}" rx="${size}" fill="#FFF" stroke="${col}" stroke-width="5"/><text y="${size * 0.36}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  };
  const big = (x, y, text, size = 80, col = '#FF8A1F') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" stroke="${INK}" stroke-width="${size / 9}" paint-order="stroke" data-k="widget">${esc(text)}</text>`;
  const small = (x, y, text, size = 30, col = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const T = MK.TEMPLATES;
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'kitchen', stage: '', over: wide(L, s) + MK.title(L, p.title, seg(tl, 0.1, 0.45)) });
  const F = { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' };

  // --- shared drawings (mo prefix)
  const MO_B = '#1C7ED6', MO_N = '#1B1F3B', MO_S = '#F1F3F5', MO_Y = '#FAB005', MO_G = '#2F9E44', MO_R = '#E03131', MO_O = '#F76707', MO_W = '#4DABF7';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const stars = (t, n = 40, op = 1) => { let g = ''; for (let i = 0; i < n; i++) g += `<circle cx="${60 + rnd(i) * 1640}" cy="${70 + rnd(i + 50) * 380}" r="${2 + 3 * rnd(i + 9)}" fill="#FFF" opacity="${op * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)))}"/>`; return g; };
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const night = (op = 1) => `<rect x="0" y="0" width="1760" height="600" fill="${MO_N}" opacity="${op}"/>`;
  const moon = (x, y, r, op = 1) => `<g opacity="${op}"><circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="#FFF9DB" opacity="0.25"/><circle cx="${x}" cy="${y}" r="${r}" fill="#F8F9FA" stroke="#CED4DA" stroke-width="4"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.18}" fill="#DEE2E6"/><circle cx="${x + r * 0.35}" cy="${y + r * 0.3}" r="${r * 0.12}" fill="#DEE2E6"/><circle cx="${x + r * 0.1}" cy="${y - r * 0.45}" r="${r * 0.08}" fill="#DEE2E6"/></g>`;
  const earth = (x, y, r, t, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt})"><circle r="${r}" fill="${MO_B}" stroke="${INK}" stroke-width="6"/><path d="M${-r * 0.5 + 30 * Math.sin(t)},${-r * 0.4} q${r * 0.3},-${r * 0.2} ${r * 0.5},0 q-${r * 0.1},${r * 0.3} -${r * 0.4},${r * 0.35} Z M${r * 0.1 + 30 * Math.sin(t)},${r * 0.2} q${r * 0.3},0 ${r * 0.35},${r * 0.3} q-${r * 0.25},${r * 0.1} -${r * 0.4},-${r * 0.1} Z" fill="${MO_G}"/><line x1="0" y1="${-r * 1.35}" x2="0" y2="${r * 1.35}" stroke="${INK}" stroke-width="6" stroke-dasharray="14 10"/></g>`;
  const ground = `<path d="M0,470 Q300,430 600,460 T1200,450 T1760,460 L1760,600 L0,600 Z" fill="#2B3A2E"/>`;

  // ================================================================ mo_sky
  // clipped rounded panel for full-bleed day/sea scenes, keeps them clear of the title and source line
  const panel = (inner) => `<defs><clipPath id="mo_panel"><rect x="40" y="110" width="1680" height="430" rx="26"/></clipPath></defs><g clip-path="url(#mo_panel)">${inner}</g><rect x="40" y="110" width="1680" height="430" rx="26" fill="none" stroke="${INK}" stroke-width="6"/>`;
  T.mo_sky = {
    custom: true,
    desc: 'Moon: the night sky over dark hills. mode moon (default): a big bright full Moon glows over the hills, lighting them silver. mode gone: the Moon fades out of the sky, the hills go almost black and the stars get brighter. mode venus: a tall bright bar beside the full Moon towers over a tiny bar beside a small bright dot for Venus. mode eclipse: the Sun shines in a daytime sky while the Moon slides across it and covers it; then the Moon fades and the Sun just shines on, never covered.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'moon'; let s = '';
      if (m === 'eclipse') { const k = (t * 0.2) % 1; s += `<rect x="0" y="0" width="1760" height="600" fill="#A5D8FF"/><ellipse cx="${((t * 260) % 2300) - 250}" cy="470" rx="230" ry="60" fill="#FFF"/><ellipse cx="${((t * 180 + 1100) % 2300) - 250}" cy="130" rx="180" ry="50" fill="#FFF"/>` + g0(t) + `<g transform="translate(${50 * Math.sin(t * 0.8)} ${20 * Math.sin(t * 1.2)})"><g transform="rotate(${t * 40} 880 290)">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="870" y="60" width="20" height="60" rx="10" fill="${MO_O}" transform="rotate(${i * 45} 880 290)"/>`).join('')}</g><circle cx="880" cy="290" r="150" fill="${MO_Y}"/></g>`; if (k < 0.6) s += `<circle cx="${500 + 760 * (k / 0.6) + 50 * Math.sin(t * 0.8)}" cy="${290 + 20 * Math.sin(t * 1.2)}" r="155" fill="#343A40"/>`; s += '</g>'; }
      else { const op = m === 'gone' ? 0.85 + 0.15 * clamp((t * 0.3) % 1 * 2) : 0.85; s += night(1) + g0(t) + `<g transform="translate(${40 * Math.sin(t * 0.8)} ${15 * Math.sin(t * 1.3)})">` + stars(t, 60, m === 'gone' ? 1 : 0.5) + '</g>'; if (m === 'gone') { const k = clamp(((t * 0.3) % 1) * 1.6); s += `<ellipse cx="${((t * 220) % 2200) - 220}" cy="300" rx="340" ry="110" fill="#343A40" opacity="0.85"/><line x1="${((t * 500) % 2400) - 300}" y1="${120 + 40 * Math.sin(t)}" x2="${((t * 500) % 2400) - 140}" y2="${170 + 40 * Math.sin(t)}" stroke="#FFF" stroke-width="6" stroke-linecap="round"/>`; s += moon(1250 + 60 * Math.sin(t * 0.9), 200 + 20 * Math.sin(t * 1.4), 110, 1 - k) + `<g opacity="${0.6 * (1 - k)}">${ground}</g><g opacity="${0.15 + 0.2 * (1 - k)}">${ground}</g>`; } else if (m === 'venus') { s += moon(700 + 20 * Math.sin(t * 0.9), 150, 90) + `<circle cx="1260" cy="150" r="${14 + 4 * Math.sin(t * 3)}" fill="#FFF"/><rect x="620" y="${480 - 200 - 20 * Math.sin(t * 2)}" width="160" height="${200 + 20 * Math.sin(t * 2)}" rx="10" fill="#FFF3BF"/><rect x="1180" y="474" width="160" height="6" fill="#FFF3BF"/>`; } else { s += moon(1250, 200 + 10 * Math.sin(t), 120) + ground + `<path d="M0,470 Q300,430 600,460 T1200,450 T1760,460" fill="none" stroke="#DEE2E6" stroke-width="6" opacity="${0.6 + 0.3 * Math.sin(t * 2)}"/>`; } s += '</g>'; }
      const def = { moon: 'moonlight', gone: 'suddenly dark', venus: 'far brighter than Venus', eclipse: 'no more eclipses' }[m];
      s += L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), m === 'eclipse' ? INK : MO_Y);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ mo_tide
  T.mo_tide = {
    custom: true,
    desc: 'Moon: tides. mode bulge (default): Earth seen from above with its ocean stretched into an oval bulge pointing toward the Moon at the side; the bulge swings as Earth turns. mode sun: the Moon is gone and only the far-off Sun pulls, so the ocean bulge is a much flatter oval. mode shore: a beach where the water line climbs high and drops low; a dashed line then shows a much smaller rise and fall. mode churn: an underwater view of a tide sweeping across the sea floor, stirring up sand and bits of food that drift up.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'bulge'; let s = g0(t);
      if (m === 'shore') { const k = Math.sin(t * 0.9); s += panel(`<rect x="0" y="0" width="1760" height="600" fill="#E7F5FF"/><path d="M0,560 L1760,240 L1760,600 L0,600 Z" fill="#F4D58D"/><path d="M0,${440 - 90 * k} L1760,${440 - 90 * k} L1760,600 L0,600 Z" fill="${MO_W}" opacity="0.7"/><line x1="0" y1="${440 - 30 * k}" x2="1760" y2="${440 - 30 * k}" stroke="${MO_N}" stroke-width="8" stroke-dasharray="26 16"/>`); }
      else if (m === 'churn') { let c = ''; c += `<rect x="0" y="0" width="1760" height="600" fill="#1971C2"/><path d="M0,500 Q440,470 880,500 T1760,500 L1760,600 L0,600 Z" fill="#E9C46A"/>`; for (let i = 0; i < 30; i++) { const k = (t * 0.4 + rnd(i)) % 1; c += `<circle cx="${(rnd(i + 3) * 1760 + t * 120) % 1760}" cy="${500 - 300 * k}" r="${5 + 6 * rnd(i + 7)}" fill="${i % 3 ? '#E9C46A' : MO_G}" opacity="${1 - k}"/>`; } for (let i = 0; i < 4; i++) c += `<path d="M${((t * 200 + i * 450) % 2000) - 200},${380 + i * 20} q60,-30 120,0" fill="none" stroke="#FFF" stroke-width="6" opacity="0.6"/>`; s += panel(c); }
      else { const stretch = (m === 'sun' ? 1.1 : 1.3) * (1 + (m === 'sun' ? 0.1 : 0.05) * Math.sin(t * 2.1)), ang = 25 * Math.sin(t * 0.8), ex = 780 + (m === 'sun' ? 110 : 90) * Math.sin(t * 0.6), ey = 300 + 18 * Math.sin(t * 0.9); s += night(1) + `<g transform="translate(${-90 * Math.sin(t * 0.5)} 0)">` + stars(t, 30, 0.4) + '</g>' + `<g transform="translate(${ex} ${ey}) rotate(${ang})"><ellipse rx="${210 * stretch}" ry="${210 / stretch}" fill="${MO_W}" opacity="0.6"/></g>` + earth(ex, ey, 190, t * 0.8); if (m === 'sun') { const r = 90 + 25 * Math.sin(t * 2.4); s += `<circle cx="1640" cy="300" r="60" fill="${MO_Y}" opacity="0.9"/><circle cx="1640" cy="300" r="${r}" fill="${MO_Y}" opacity="0.2"/>`; for (let i = 0; i < 9; i++) { const q = (t * 0.6 + i / 9) % 1; s += `<line x1="${1560 - q * 560}" y1="${300 + (i - 4) * 34 * (1 - q * 0.5)}" x2="${1460 - q * 560}" y2="${300 + (i - 4) * 34 * (1 - q * 0.5)}" stroke="${MO_Y}" stroke-width="12" stroke-linecap="round" opacity="${0.6 * (1 - q)}"/>`; } } else s += moon(1450 + 40 * Math.sin(t * 0.7), 300 + 70 * Math.sin(t * 0.9), 70); }
      const def = { bulge: 'the Moon pulls the ocean', sun: 'just the Sun pulling', shore: 'smaller tides', churn: 'tides stir the sea floor' }[m];
      s += '</g>' + L1(370, m === 'bulge' || m === 'sun' ? 505 : 112, p.a || def, seg(tl, 0.6, 1.1), m === 'shore' || m === 'churn' ? INK : MO_W);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ mo_life
  T.mo_life = {
    custom: true,
    desc: 'Moon: life that follows the Moon. mode coral (default): a reef at night under a glow from above, corals releasing clouds of tiny pink and white bundles that float upward all at once. mode moth: moths fluttering through the night sky, steering by a bright Moon. mode hunt: two glowing owl eyes in the dark over a field; a small mouse scurries by, half lit, then the light fades and the mouse is lost in darkness.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'coral'; let s = g0(t);
      if (m === 'moth') { s += night(1) + stars(t, 30, 0.5) + moon(1400, 160, 90); for (let i = 0; i < 6; i++) { const x = 200 + i * 180 + 60 * Math.sin(t * 2 + i), y = 300 + 80 * Math.sin(t * 1.4 + i * 2), w = 30 * Math.abs(Math.sin(t * 12 + i)); s += `<g transform="translate(${x} ${y})"><ellipse cx="${-w}" cy="0" rx="${w}" ry="26" fill="#CED4DA"/><ellipse cx="${w}" cy="0" rx="${w}" ry="26" fill="#CED4DA"/><ellipse rx="8" ry="22" fill="#868E96"/></g>`; } }
      else if (m === 'hunt') { const k = (t * 0.3) % 1, lit = k < 0.5 ? 1 : Math.max(0.05, 1 - (k - 0.5) * 3); s += night(1) + `<rect x="0" y="0" width="1760" height="600" fill="#495057" opacity="${0.4 * lit}"/>` + ground; s += `<g opacity="${0.6 + 0.4 * Math.sin(t * 3)}"><circle cx="400" cy="200" r="40" fill="${MO_Y}"/><circle cx="520" cy="200" r="40" fill="${MO_Y}"/><circle cx="400" cy="200" r="16" fill="${INK}"/><circle cx="520" cy="200" r="16" fill="${INK}"/></g><g opacity="${lit}" transform="translate(${700 + 700 * k} 500)"><ellipse rx="50" ry="28" fill="#ADB5BD"/><circle cx="46" cy="-14" r="18" fill="#ADB5BD"/><path d="M-50,0 q-40,10 -70,-10" fill="none" stroke="#ADB5BD" stroke-width="5"/></g>`; }
      else { let c = ''; c += `<rect x="0" y="0" width="1760" height="600" fill="#0B3D63"/><ellipse cx="880" cy="110" rx="500" ry="90" fill="#FFF9DB" opacity="0.2"/>`; for (let i = 0; i < 7; i++) { const x = 160 + i * 230; c += `<path d="M${x - 80},560 Q${x - 60},440 ${x},420 Q${x + 60},440 ${x + 80},560 Z" fill="${['#F783AC', '#FFA94D', '#69DB7C'][i % 3]}" stroke="${INK}" stroke-width="4"/>`; } for (let i = 0; i < 40; i++) { const k = (t * 0.25 + rnd(i)) % 1; c += `<circle cx="${160 + (i % 7) * 230 + 40 * Math.sin(t + i)}" cy="${420 - 360 * k}" r="${7 + 5 * rnd(i + 2)}" fill="${i % 2 ? '#FFDEEB' : '#FFF'}" opacity="${1 - k * 0.8}"/>`; } s += panel(c); }
      const def = { coral: 'spawning by the Moon', moth: 'steering by moonlight', hunt: 'hunting by moonlight' }[m];
      s += '</g>' + L1(m === 'coral' ? 880 : 1300, m === 'coral' ? 165 : 505, p.a || def, seg(tl, 0.6, 1.1), MO_Y);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ mo_tilt
  T.mo_tilt = {
    custom: true,
    desc: 'Moon: Earth tilt. mode steady (default): Earth spins on an axis leaning to one side by a steady angle, with the Moon circling nearby; the angle stays put; field a shows the angle. mode wobble: with no Moon, the tilted axis swings far over one way and then the other while warm and cold colors wash across the globe. mode mars: a reddish Mars with its axis tipping back and forth as layers of time stack beside it. mode seasons: the Sun in the middle and a tilted Earth moving around it, with sunlight hitting the top half harder on one side and the bottom half on the other.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'steady'; let s = night(1) + g0(t) + stars(t, 30, 0.4);
      if (m === 'wobble') { const tilt = 40 * Math.sin(t * 1.3); s += `<ellipse cx="${880 + 360 * Math.sin(t * 1.9)}" cy="300" rx="280" ry="240" fill="${tilt > 0 ? '#FF8787' : '#74C0FC'}" opacity="0.55"/>` + earth(880 + 60 * Math.sin(t * 0.9), 300 + 20 * Math.cos(t * 1.1), 200, t * 2, tilt) + `<circle cx="${880 + 60 * Math.sin(t * 0.9)}" cy="${300 + 20 * Math.cos(t * 1.1)}" r="200" fill="${tilt > 0 ? MO_R : MO_W}" opacity="${0.2 + 0.25 * Math.abs(Math.sin(t * 1.3))}"/>`; }
      else if (m === 'mars') { const tilt = 25 + 25 * Math.sin(t * 1.4); s += `<g transform="translate(${840 + 50 * Math.sin(t * 0.9)} 300) rotate(${tilt})"><circle r="190" fill="#C2410C" stroke="${INK}" stroke-width="6"/><ellipse cx="${120 * Math.sin(t * 2)}" cy="-60" rx="70" ry="30" fill="#E8590C"/><ellipse cx="${-120 * Math.sin(t * 2)}" cy="70" rx="60" ry="26" fill="#862E04"/><circle cx="0" cy="-175" r="30" fill="#FFF"/><line x1="0" y1="-260" x2="0" y2="260" stroke="#FFF" stroke-width="6" stroke-dasharray="14 10"/></g>`; for (let i = 0; i < 6; i++) s += `<rect x="1160" y="${470 - i * 60}" width="${300 + 60 * Math.sin(i * 1.7 + t * 0.3)}" height="44" rx="8" fill="${i % 2 ? '#E8590C' : '#FFA94D'}"/>`; }
      else if (m === 'seasons') { const a = t * 0.6; s += `<circle cx="880" cy="300" r="90" fill="${MO_Y}"/><ellipse cx="880" cy="300" rx="620" ry="200" fill="none" stroke="#868E96" stroke-width="4" stroke-dasharray="12 10"/>` + earth(880 + 620 * Math.cos(a), 300 + 200 * Math.sin(a), 70, t * 3, 23); }
      else { s += earth(820, 300, 200, t * 2, 23.5) + moon(820 + 520 * Math.cos(t * 0.6), 300 + 160 * Math.sin(t * 0.6), 50); if (p.a) s += big(1450, 160, p.a, 90, MO_Y); }
      const def = { steady: 'a steady tilt', wobble: 'no Moon, more wobble', mars: 'Mars tips back and forth', seasons: 'tilt makes seasons' }[m];
      s += '</g>' + (m === 'steady' && p.a ? '' : L1(370, 505, p.b || def, seg(tl, 0.6, 1.1), MO_Y));
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ mo_spin
  T.mo_spin = {
    custom: true,
    desc: 'Moon: Earth spin and the Moon drift. mode brake: Earth spinning with the Moon tugging at a bulge of ocean, a small brake pad glowing at the bulge and a clock face beside Earth whose hand creeps slowly. mode away: the Moon drifting slowly outward from Earth along a ruler, with field a showing the distance per year. mode impact: a small planet smashes into the young Earth and a ring of glowing rubble gathers into a new Moon.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'brake'; let s = night(1) + g0(t) + stars(t, 30, 0.4);
      if (m === 'away') { const k = (t * 0.15) % 1; s += earth(400, 300, 150, t * 2) + moon(900 + 400 * k, 300, 60) + `<rect x="560" y="430" width="1100" height="50" rx="8" fill="${MO_Y}"/>`; for (let i = 0; i <= 20; i++) s += `<line x1="${560 + i * 55}" y1="430" x2="${560 + i * 55}" y2="${i % 5 ? 450 : 470}" stroke="${INK}" stroke-width="4"/>`; if (p.a) s += big(1150, 175, p.a, 80, MO_Y); }
      else if (m === 'impact') { const k = (t * 0.25) % 1; s += `<circle cx="800" cy="320" r="200" fill="#C92A2A" opacity="0.9"/>`; if (k < 0.3) s += `<circle cx="${1500 - 700 * (k / 0.3)}" cy="${120 + 150 * (k / 0.3)}" r="100" fill="#868E96"/>`; else { const rk = (k - 0.3) / 0.7; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + t; s += `<circle cx="${800 + 320 * Math.cos(a) * (1 - rk * 0.2)}" cy="${320 + 110 * Math.sin(a)}" r="${10 + 6 * rnd(i)}" fill="#FFA94D"/>`; } s += moon(800 + 320, 320, 20 + 50 * rk, rk); } }
      else { s += `<g transform="translate(700 300)"><ellipse rx="250" ry="200" fill="${MO_W}" opacity="0.5" transform="rotate(${20 + 10 * Math.sin(t)})"/></g>` + earth(700, 300, 190, t * 3) + moon(1350, 280, 60) + `<path d="M1280,280 L940,${230 + 10 * Math.sin(t * 4)}" stroke="${MO_O}" stroke-width="8" stroke-dasharray="20 12"/><g transform="translate(1520 470)"><circle r="70" fill="#FFF" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${50 * Math.sin(t * 0.2)}" y2="${-50 * Math.cos(t * 0.2)}" stroke="${MO_R}" stroke-width="6"/></g>`; }
      const def = { brake: 'the Moon slows our spin', away: 'drifting away', impact: 'born from a crash' }[m];
      s += '</g>' + (m === 'away' && p.a ? '' : L1(370, 112, def, seg(tl, 0.6, 1.1), MO_O));
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ mo_time
  T.mo_time = {
    custom: true,
    desc: 'Moon: a timeline across the screen from tonight to millions of years ahead, with a glowing marker sliding to the point named in field b and a label for that stop. mode clock (default): the marker sits near the start, beside a clock with spinning hands. mode ages: the marker slides far to the right while rock layers stack up underneath.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'clock'; let s = night(1) + g0(t) + stars(t, 30, 0.35);
      const target = m === 'ages' ? 0.85 : 0.12, k = target * seg(tl, 0.1, 1.4), x = 160 + 1440 * k;
      s += `<line x1="160" y1="330" x2="1600" y2="330" stroke="#ADB5BD" stroke-width="12" stroke-linecap="round"/>`; for (let i = 0; i < 5; i++) s += `<circle cx="${160 + i * 360}" cy="330" r="14" fill="#ADB5BD"/>`;
      s += `<circle cx="${x}" cy="330" r="${30 + 6 * Math.sin(t * 4)}" fill="${MO_Y}"/>`;
      if (m === 'ages') { for (let i = 0; i < 5; i++) s += `<rect x="${900 + 20 * Math.sin(t + i)}" y="${520 - i * 26}" width="600" height="22" rx="6" fill="${['#E8590C', '#FFA94D', '#F4D58D', '#ADB5BD', '#868E96'][i]}" opacity="0.8"/>`; }
      else { s += `<g transform="translate(330 480)"><circle r="80" fill="#FFF" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${55 * Math.sin(t * 4)}" y2="${-55 * Math.cos(t * 4)}" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${35 * Math.sin(t * 0.4)}" y2="${-35 * Math.cos(t * 0.4)}" stroke="${MO_R}" stroke-width="8"/></g>`; }
      s += '</g>' + L1(880, 200, p.b || (m === 'ages' ? 'millions of years later' : 'tonight'), seg(tl, 0.6, 1.1), MO_Y);
      return out(p, s, tl, L, 'space');
    },
  };
})(MK);
