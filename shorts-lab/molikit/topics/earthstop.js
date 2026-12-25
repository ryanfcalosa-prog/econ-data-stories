// Topic pack: what if the Earth stopped spinning (two versions: a sudden stop and a slow stop). Wide scenes
// (1760 x 600), drawn large for phones, one label at most: the spinning globe, the ground in a sudden stop, a flat
// world map, day and night without spin, moving air and the magnetic shield, and a split screen of the two versions.
//   templates: es_globe, es_surface, es_map, es_daynight, es_air, es_compare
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

  // --- shared drawings (es prefix)
  const ES_B = '#1C7ED6', ES_G = '#2F9E44', ES_R = '#E03131', ES_O = '#F76707', ES_Y = '#FAB005', ES_N = '#1B1F3B', ES_S = '#ADB5BD', ES_W = '#74C0FC';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const stars = (t, n = 30) => { let g = ''; for (let i = 0; i < n; i++) g += `<circle cx="${60 + rnd(i) * 1640 + 20 * Math.sin(t * 0.7 + i)}" cy="${70 + rnd(i + 50) * 460}" r="${2 + 3 * rnd(i + 9)}" fill="#FFF" opacity="${0.3 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))}"/>`; return g; };
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const night = `<rect x="0" y="0" width="1760" height="600" fill="${ES_N}"/>`;
  const globe = (x, y, r, rot, sq = 1) => { let g = `<g transform="translate(${x} ${y}) scale(${sq} ${1 / sq})"><circle r="${r}" fill="${ES_B}" stroke="${INK}" stroke-width="6"/><clipPath id="gc${Math.round(x)}"><circle r="${r}"/></clipPath><g clip-path="url(#gc${Math.round(x)})">`; for (let i = 0; i < 4; i++) { const cx = ((i * 0.5 * r + rot) % (2 * r)) - r; g += `<ellipse cx="${cx}" cy="${(i % 2 ? -0.3 : 0.25) * r}" rx="${0.28 * r}" ry="${0.22 * r}" fill="${ES_G}"/>`; } for (let j = 0; j < 3; j++) { const ph = rot / r * 1.2 + j * 2.1, w = r * Math.abs(Math.cos(ph)); g += `<ellipse cx="0" cy="0" rx="${w}" ry="${r}" fill="none" stroke="#FFF" stroke-width="5" opacity="0.6"/>`; } g += `<ellipse cx="${((rot * 0.8) % (3 * r)) - 1.5 * r}" cy="0" rx="${0.5 * r}" ry="${r}" fill="#FFF" opacity="0.25"/>`; return g + `</g><line x1="${-r}" y1="0" x2="${r}" y2="0" stroke="${ES_Y}" stroke-width="5" stroke-dasharray="12 10"/></g>`; };
  const house = (x, y, s, ang = 0) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><rect x="-40" y="-60" width="80" height="60" fill="#FFE8CC" stroke="${INK}" stroke-width="4"/><path d="M-50,-60 L0,-100 L50,-60 Z" fill="${ES_R}" stroke="${INK}" stroke-width="4"/></g>`;
  const tree = (x, y, s, ang = 0) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><rect x="-8" y="-60" width="16" height="60" fill="#8B5E3C"/><circle cx="0" cy="-80" r="36" fill="${ES_G}"/></g>`;

  // ================================================================ es_globe
  T.es_globe = {
    custom: true,
    desc: 'Earth stops: the whole globe in space. mode spin (default): Earth turns steadily with a dashed line round its middle and a bright arrow sliding east along it. mode stop: Earth halts with a jolt and small houses and trees on its surface streak off eastward. mode slow: Earth turns slower and slower while a clock beside it runs on, then it barely moves. mode round: a slightly squashed Earth, wider at the middle, slowly relaxes into a rounder ball while its blue water slides toward the top and bottom.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'spin'; let s = night + g0(t) + stars(t);
      if (m === 'stop') { const k = (t * 0.35) % 1, rot = k < 0.3 ? t * 400 : 120; s += globe(800 + 30 * Math.sin(t * 1.3), 300, 220, rot) + `<circle cx="800" cy="300" r="${240 + 30 * Math.sin(t * 6)}" fill="none" stroke="${ES_O}" stroke-width="8" opacity="${k >= 0.3 ? 0.8 : 0}"/>`; if (k >= 0.3) { const f = (k - 0.3) / 0.7; for (let i = 0; i < 6; i++) s += (i % 2 ? house : tree)(800 + 120 + 900 * f + i * 40, 200 + i * 40 - 40 * f, 0.7, 60 * f); } else s += house(800, 100, 0.6) + tree(700, 110, 0.6); }
      else if (m === 'slow') { const sp = 400 * Math.exp(-((t * 0.3) % 1) * 3); s += globe(760 + 30 * Math.sin(t), 300, 220, t * sp) + `<g transform="translate(1350 300)"><circle r="130" fill="#FFF" stroke="${INK}" stroke-width="8"/><line x1="0" y1="0" x2="${100 * Math.sin(t * 3)}" y2="${-100 * Math.cos(t * 3)}" stroke="${ES_R}" stroke-width="8"/><line x1="0" y1="0" x2="${60 * Math.sin(t * 0.3)}" y2="${-60 * Math.cos(t * 0.3)}" stroke="${INK}" stroke-width="10"/></g>`; }
      else if (m === 'round') { const k = (Math.sin(t * 0.8) + 1) / 2, sq = 1.15 - 0.15 * k; s += globe(880, 300, 210, 40, sq) + `<ellipse cx="880" cy="${300 - 200 * k}" rx="${180 * k}" ry="${40 * k}" fill="${ES_W}" opacity="0.8"/><ellipse cx="880" cy="${300 + 200 * k}" rx="${180 * k}" ry="${40 * k}" fill="${ES_W}" opacity="0.8"/>`; }
      else { s += globe(880 + 40 * Math.sin(t * 1.2), 300, 230, t * 300); const k = (t * 0.9) % 1; s += `<path d="M${700 + 360 * k},300 l40,0" stroke="${ES_Y}" stroke-width="14" stroke-linecap="round"/><polygon points="${760 + 360 * k},300 ${730 + 360 * k},284 ${730 + 360 * k},316" fill="${ES_Y}"/>`; }
      const def = { spin: 'always turning', stop: 'a sudden stop', slow: 'a slow stop', round: 'rounder, wetter poles' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), ES_Y);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ es_surface
  // clipped rounded panel for full-bleed day/ground scenes: keeps wind streaks inside and clears the title and source line
  const panel = (inner) => `<defs><clipPath id="es_panel"><rect x="40" y="110" width="1680" height="400" rx="26"/></clipPath></defs><g clip-path="url(#es_panel)">${inner}</g><rect x="40" y="110" width="1680" height="400" rx="26" fill="none" stroke="${INK}" stroke-width="6"/>`;
  T.es_surface = {
    custom: true,
    desc: 'Earth stops: down on the ground in a sudden stop. mode wind (default): a wall of wind streaks rushes across a town, bending trees flat and pushing houses sideways. mode scour: the wind strips the ground bare, rocks and soil flying off to the right, leaving bare bedrock. mode tilt: a person stands on a flat field while a big arrow showing which way is down swings over at an angle, and the person leans to match.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'wind'; let s = `<rect x="0" y="0" width="1760" height="600" fill="#D0EBFF"/>` + g0(t);
      if (m === 'scour') { s += `<rect x="0" y="470" width="1760" height="130" fill="#868E96"/>`; for (let i = 0; i < 30; i++) { const k = (t * 0.6 + rnd(i)) % 1; s += `<circle cx="${(rnd(i + 3) * 400 + k * 1700)}" cy="${470 - 300 * k * rnd(i + 5)}" r="${8 + 14 * rnd(i + 2)}" fill="${i % 2 ? '#8B5E3C' : '#495057'}"/>`; } }
      else if (m === 'tilt') { const a = 30 * (0.5 + 0.5 * Math.sin(t * 1.2)); for (let j = 0; j < 5; j++) { const x = ((t * 500 + j * 360) % 1900) - 70; s += `<line x1="${x}" y1="${120 + j * 70}" x2="${x + 160}" y2="${120 + j * 70}" stroke="#FFF" stroke-width="14" stroke-linecap="round" opacity="0.8"/>`; } s += `<rect x="0" y="470" width="1760" height="130" fill="#69DB7C"/><g transform="rotate(${a} 880 470)"><circle cx="880" cy="250" r="40" fill="#FFD8A8" stroke="${INK}" stroke-width="5"/><rect x="850" y="290" width="60" height="120" rx="20" fill="${ES_B}"/><rect x="852" y="410" width="22" height="60" fill="${INK}"/><rect x="886" y="410" width="22" height="60" fill="${INK}"/></g><g transform="translate(1350 150) rotate(${a})"><line x1="0" y1="0" x2="0" y2="260" stroke="${ES_R}" stroke-width="16"/><polygon points="-30,250 30,250 0,300" fill="${ES_R}"/></g><line x1="1350" y1="150" x2="1350" y2="450" stroke="${ES_S}" stroke-width="6" stroke-dasharray="14 10"/>`; }
      else { const k = 0.5 + 0.5 * Math.sin(t * 2); s += `<rect x="0" y="470" width="1760" height="130" fill="#69DB7C"/>`; for (let i = 0; i < 5; i++) s += house(300 + i * 300, 470, 1, 6 * k) + tree(450 + i * 300, 470, 1, 40 + 25 * k); for (let i = 0; i < 12; i++) { const kk = (t * 1.5 + i / 12) % 1; s += `<path d="M${-200 + 2100 * kk},${120 + (i * 37) % 300} l180,0" stroke="#FFF" stroke-width="10" stroke-linecap="round" opacity="0.9"/>`; } }
      const def = { wind: 'winds sweep east', scour: 'scoured to bedrock', tilt: 'down tips over' }[m];
      s = panel(s + '</g>') + L1(330, 160, p.a || def, seg(tl, 0.6, 1.1), ES_R);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ es_map
  T.es_map = {
    custom: true,
    desc: 'Earth stops: a flat world map. mode now (default): the blue oceans and green continents of today scattered across the map, with an equator line. mode poles: the oceans drain toward the top and bottom edges into two big polar seas, while a wide band of brown land rises across the middle. mode hot: that middle band of land glows orange and red, with heat shimmer rising from it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'now'; let s = `<rect x="120" y="70" width="1520" height="470" rx="20" fill="${ES_B}" stroke="${INK}" stroke-width="8"/>` + g0(t);
      if (m === 'now') { [[300, 220, 160, 90], [520, 380, 90, 120], [880, 200, 140, 80], [900, 360, 110, 110], [1250, 230, 200, 100], [1380, 420, 90, 50]].forEach(([x, y, rx, ry], i) => { s += `<ellipse cx="${x + 40 * Math.sin(t * 1.5 + i)}" cy="${y}" rx="${rx}" ry="${ry}" fill="${ES_G}" stroke="${INK}" stroke-width="4"/>`; }); s += `<line x1="120" y1="305" x2="1640" y2="305" stroke="${ES_Y}" stroke-width="5" stroke-dasharray="16 12"/>`; }
      else { const k = m === 'hot' ? 1 : (Math.sin(t * 0.7) + 1) / 2, h = 60 + 200 * k; s += `<rect x="120" y="${305 - h / 2}" width="1520" height="${h}" fill="${m === 'hot' ? ES_O : '#C08552'}" stroke="${INK}" stroke-width="4"/>`; if (m === 'hot') { s += `<rect x="120" y="${305 - h / 4}" width="1520" height="${h / 2}" fill="${ES_R}" opacity="${0.5 + 0.3 * Math.sin(t * 3)}"/>`; for (let i = 0; i < 8; i++) { const kk = (t * 0.8 + i / 8) % 1; s += `<path d="M${220 + i * 180},${200 - 60 * kk} q-15,-20 0,-40 q15,-20 0,-40" fill="none" stroke="#FFF" stroke-width="6" opacity="${1 - kk}"/>`; } } else { for (let i = 0; i < 10; i++) { const kk = (t * 0.6 + i / 10) % 1, up = i % 2; s += `<circle cx="${180 + i * 150}" cy="${up ? 305 - 230 * kk : 305 + 230 * kk}" r="14" fill="#A5D8FF"/>`; } } }
      const def = { now: 'the map today', poles: 'oceans to the poles', hot: 'a hot middle' }[m];
      s += '</g>' + L1(400, 112, p.a || def, seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ es_daynight
  T.es_daynight = {
    custom: true,
    desc: 'Earth stops: day and night without a spin. mode orbit (default): a non-spinning Earth circles the Sun with a red pin on it; the pin side stays lit for half the trip around and dark for the other half. mode sunset: a landscape where the Sun hangs low on the horizon and barely moves while the sky glows orange. mode heat: a thermometer climbing beside a lake that shrinks as steam rises off it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'orbit'; let s = '';
      if (m === 'sunset') { s += `<rect x="0" y="0" width="1760" height="600" fill="#FFA94D"/><rect x="0" y="0" width="1760" height="300" fill="#FF8787" opacity="0.6"/>` + g0(t) + `<circle cx="${880 + 30 * Math.sin(t * 0.2)}" cy="${430 + 10 * Math.sin(t * 0.5)}" r="130" fill="${ES_Y}"/><rect x="0" y="440" width="1760" height="160" fill="#5C3D2E"/>`; for (let i = 0; i < 5; i++) s += `<ellipse cx="${((t * 60 + i * 400) % 2100) - 200}" cy="${120 + i * 40}" rx="140" ry="24" fill="#FFF" opacity="0.5"/>`; s += '</g>'; }
      else if (m === 'heat') { const k = (t * 0.25) % 1; s += `<rect x="0" y="0" width="1760" height="600" fill="#FFE8CC"/><circle cx="${880 + 200 * Math.sin(t * 0.8)}" cy="110" r="80" fill="${ES_Y}"/>` + g0(t) + `<rect x="0" y="460" width="1760" height="140" fill="#E9C46A"/><ellipse cx="1000" cy="480" rx="${360 * (1 - k * 0.8)}" ry="${50 * (1 - k * 0.8)}" fill="${ES_W}"/><rect x="380" y="100" width="60" height="360" rx="30" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="392" y="${440 - 300 * k}" width="36" height="${300 * k + 20}" rx="18" fill="${ES_R}"/><circle cx="410" cy="470" r="50" fill="${ES_R}" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 6; i++) { const kk = (t * 0.9 + i / 6) % 1; s += `<path d="M${820 + i * 70},${450 - 220 * kk} q-15,-20 0,-40 q15,-20 0,-40" fill="none" stroke="#FFF" stroke-width="7" opacity="${1 - kk}"/>`; } s += '</g>'; }
      else { const a = t * 0.6; s += night + g0(t) + stars(t, 20) + `<circle cx="880" cy="300" r="90" fill="${ES_Y}"/><ellipse cx="880" cy="300" rx="600" ry="210" fill="none" stroke="#868E96" stroke-width="4" stroke-dasharray="12 10"/>`; const x = 880 + 600 * Math.cos(a), y = 300 + 210 * Math.sin(a), lit = Math.cos(a) < 0; s += `<g transform="translate(${x} ${y})"><circle r="70" fill="${ES_B}" stroke="${INK}" stroke-width="5"/><path d="M0,-70 A70,70 0 0 ${x > 880 ? 1 : 0} 0,70 Z" fill="${INK}" opacity="0.55" transform="scale(${x > 880 ? 1 : -1} 1)"/><circle cx="-50" cy="0" r="16" fill="${lit ? ES_R : '#862E2E'}" stroke="#FFF" stroke-width="4"/></g>` + '</g>'; }
      if (m !== 'orbit') s = panel(s);
      const def = { orbit: 'half a year of day', sunset: 'very long sunsets', heat: 'a long, hot day' }[m];
      s += L1(330, m === 'orbit' ? 112 : 160, p.a || def, seg(tl, 0.6, 1.1), m === 'orbit' ? ES_Y : INK);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ es_air
  T.es_air = {
    custom: true,
    desc: 'Earth stops: air and shields. mode coriolis (default): seen from above, a storm cloud spiral turns steadily around its eye. mode straight: on a globe that no longer spins, air arrows flow straight from the hot middle toward the top and bottom. mode shield: curved magnetic field lines loop around Earth and bend a stream of yellow particles from the Sun aside; then the lines fade and the particles reach the planet.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'coriolis'; let s = night + g0(t);
      if (m === 'straight') { s += globe(880, 300, 230, 40) + `<ellipse cx="880" cy="300" rx="230" ry="${60 + 50 * Math.sin(t * 2)}" fill="${ES_O}" opacity="0.45"/>`; for (let i = 0; i < 6; i++) { const kk = (t * 0.7 + i / 6) % 1, x = 720 + (i % 3) * 160, up = i < 3; s += `<path d="M${x},${300 + (up ? -1 : 1) * 200 * kk} l0,${up ? -80 : 80}" stroke="#FFF" stroke-width="22" stroke-linecap="round" opacity="${1 - kk * 0.5}"/>`; } }
      else if (m === 'shield') { const k = (t * 0.2) % 1, fade = k > 0.5 ? 1 - (k - 0.5) * 2 : 1; s += stars(t, 20) + globe(1100, 300, 140, t * 30); for (let i = 1; i <= 3; i++) s += `<ellipse cx="1100" cy="300" rx="${150 + i * 70}" ry="${120 + i * 45}" fill="none" stroke="${ES_W}" stroke-width="6" opacity="${fade}"/>`; for (let i = 0; i < 10; i++) { const kk = (t * 0.8 + i / 10) % 1, x = 100 + 900 * kk, yy = 120 + i * 40; const bend = fade * Math.max(0, x - 700) * 0.6 * (yy < 300 ? -1 : 1); s += `<circle cx="${x}" cy="${yy + bend}" r="10" fill="${ES_Y}"/>`; } }
      else { s += `<g transform="rotate(${t * 60} 880 300)">`; for (let i = 0; i < 4; i++) s += `<path d="M880,300 m0,-40 a${100 + i * 50},${100 + i * 50} 0 0 1 ${120 + i * 60},${140 + i * 40}" fill="none" stroke="#F1F3F5" stroke-width="${40 - i * 6}" stroke-linecap="round" transform="rotate(${i * 90} 880 300)"/>`; s += `</g><circle cx="880" cy="300" r="30" fill="${ES_N}"/>`; }
      const def = { coriolis: 'spin makes storms spin', straight: 'air flows to the poles', shield: 'a fading shield' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), ES_W);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ es_compare
  T.es_compare = {
    custom: true,
    desc: 'Earth stops: the two versions side by side. On the left half, a red-tinted Earth jolts to a stop with debris streaking off; on the right half, a blue-tinted Earth slows gently while a calendar flips page after page. A line divides them, and a glowing marker shows which side the narration is on (field b: left or right).',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = g0(t); const side = p.b === 'right' ? 1 : p.b === 'left' ? 0 : -1;
      s += `<rect x="0" y="0" width="880" height="600" fill="#3B1F1F"/><rect x="880" y="0" width="880" height="600" fill="#1F2A3B"/>`;
      const k = (t * 0.35) % 1; s += globe(440, 320, 170, k < 0.3 ? t * 200 : 60) + globe(1320, 320, 170, t * 25 * Math.exp(-k * 2));
      if (k >= 0.3) for (let i = 0; i < 5; i++) s += `<circle cx="${560 + 300 * (k - 0.3) + i * 30}" cy="${220 + i * 40}" r="10" fill="${ES_O}"/>`;
      s += `<rect x="1530" y="120" width="120" height="140" rx="12" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="1530" y="120" width="120" height="34" fill="${ES_R}"/><rect x="1530" y="${160 + 90 * ((t * 1.2) % 1)}" width="120" height="6" fill="${INK}" opacity="0.5"/><line x1="880" y1="0" x2="880" y2="600" stroke="#FFF" stroke-width="8"/>`;
      if (side >= 0) s += `<rect x="${side * 880 + 10}" y="10" width="860" height="580" rx="20" fill="none" stroke="${ES_Y}" stroke-width="${10 + 4 * Math.sin(t * 4)}"/>`;
      s += '</g>' + L1(side === 1 ? 1320 : 440, 112, p.a || (side === 1 ? 'the slow stop' : side === 0 ? 'the sudden stop' : 'sudden or slow?'), seg(tl, 0.6, 1.1), ES_Y);
      return out(p, s, tl, L, 'space');
    },
  };
})(MK);
