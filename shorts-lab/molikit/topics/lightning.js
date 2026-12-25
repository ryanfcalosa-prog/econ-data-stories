// Topic pack: what really happens when lightning strikes a person. Wide scenes (1760 x 600), drawn large for
// phones, one label at most: inside the storm cloud, the five ways lightning reaches people, a calm outline of the
// body showing where the injury lands, big-number meters, simple bar charts, and how to stay safe.
//   templates: lt_cloud, lt_ways, lt_body, lt_meter, lt_chart, lt_safe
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

  // --- shared drawings (lt prefix)
  const LT_Y = '#FAB005', LT_B = '#1C7ED6', LT_R = '#E03131', LT_G = '#2F9E44', LT_N = '#1B1F3B', LT_S = '#868E96', LT_C = '#495057', LT_W = '#E7F5FF';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const sky = (c = '#2B3A55') => `<rect x="0" y="0" width="1760" height="600" fill="${c}"/>`;
  const ground = (c = '#5C940D') => `<rect x="0" y="480" width="1760" height="120" fill="${c}"/>`;
  const cloud = (x, y, s, c = '#495057') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="220" ry="70" fill="${c}"/><circle cx="-110" cy="-20" r="60" fill="${c}"/><circle cx="20" cy="-35" r="70" fill="${c}"/><circle cx="130" cy="-15" r="55" fill="${c}"/></g>`;
  const bolt = (x1, y1, x2, y2, n, seed, w = 14, col = LT_Y) => { let d = `M${x1},${y1}`; for (let i = 1; i <= n; i++) { const k = i / n, x = lerp(x1, x2, k) + (i < n ? (rnd(seed + i) - 0.5) * 90 : 0), y = lerp(y1, y2, k); d += ` L${x},${y}`; } return `<path d="${d}" fill="none" stroke="#FFF" stroke-width="${w + 12}" stroke-linejoin="round" opacity="0.5"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>`; };
  const person = (x, y, s = 1, col = LT_B) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-150" r="30" fill="#FFD8A8" stroke="${INK}" stroke-width="5"/><rect x="-28" y="-118" width="56" height="80" rx="18" fill="${col}" stroke="${INK}" stroke-width="5"/><rect x="-24" y="-40" width="20" height="40" fill="${INK}"/><rect x="4" y="-40" width="20" height="40" fill="${INK}"/></g>`;
  const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-14" y="-140" width="28" height="140" fill="#8B5E3C"/><circle cx="0" cy="-190" r="80" fill="${LT_G}"/></g>`;
  const ring = (x, y, r, col, w = 8, op = 1) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.25}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${op}"/>`;

  // ================================================================ lt_cloud
  T.lt_cloud = {
    custom: true,
    desc: 'Lightning: inside the storm. mode charge (default): a big storm cloud with small ice bits bouncing and colliding inside it, plus signs gathering at the top and minus signs at the bottom. mode leader: a jagged yellow channel steps down from the cloud in short jumps while a thin streamer rises from a tree to meet it. mode flash: the channel lights up as one bright bolt and the whole sky flickers white. mode thunder: after the flash, rings of sound spread outward from the bolt across the sky.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'charge'; let s = sky() + g0(t);
      if (m === 'charge') { s += cloud(880, 260, 2.3, '#5C677D'); for (let i = 0; i < 18; i++) { const x = 880 + 360 * Math.sin(t * 2.2 + i * 1.7), y = 250 + 110 * Math.cos(t * 2.9 + i * 2.3); s += `<circle cx="${x}" cy="${y}" r="${10 + 6 * rnd(i)}" fill="${LT_W}" stroke="${INK}" stroke-width="3"/>`; } for (let i = 0; i < 5; i++) s += big(620 + i * 130, 150 + 8 * Math.sin(t * 3 + i), '+', 56, LT_R) + big(620 + i * 130, 400 + 8 * Math.sin(t * 3 + i), '-', 70, LT_B); }
      else if (m === 'leader') { s += `<g transform="translate(${60 * Math.sin(t * 0.9)} 0)">` + cloud(880, 150, 1.4, '#5C677D') + '</g>' + `<circle cx="880" cy="300" r="${120 + 60 * Math.sin(t * 4)}" fill="${LT_Y}" opacity="0.18"/>` + ground() + tree(1080, 480, 1); const k = (t * 0.45) % 1, n = Math.max(1, Math.floor(k * 9)); s += bolt(860, 170, 860 + 160 * (n / 9), 170 + 270 * (n / 9), n, 7, 10); const up = Math.min(1, k * 1.3); s += `<line x1="1080" y1="290" x2="1080" y2="${290 - 60 * up}" stroke="${LT_W}" stroke-width="8" stroke-dasharray="10 8"/>`; }
      else if (m === 'flash') { const k = (t * 1.1) % 1, on = k < 0.35; s += `<g transform="translate(${60 * Math.sin(t * 0.9)} 0)">` + cloud(880, 150, 1.4, '#5C677D') + '</g>' + `<circle cx="970" cy="260" r="${100 + 60 * Math.sin(t * 5)}" fill="${LT_Y}" opacity="0.2"/>` + ground() + tree(1080, 480, 1) + bolt(860, 170, 1080, 300, 8, 7, on ? 22 : 12); if (on) s += `<rect x="0" y="0" width="1760" height="600" fill="#FFF" opacity="${0.55 * (1 - k / 0.35)}"/>`; }
      else { s += cloud(880, 150, 1.4, '#5C677D') + ground() + bolt(860, 160, 900, 480, 8, 3, 12); for (let i = 0; i < 4; i++) { const r = 80 + (((t * 0.8) + i / 4) % 1) * 700; s += `<circle cx="880" cy="320" r="${r}" fill="none" stroke="${LT_W}" stroke-width="10" opacity="${1 - r / 780}"/>`; } }
      const def = { charge: 'ice bits collide', leader: 'a stepped leader', flash: 'the return stroke', thunder: 'a shock wave' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), LT_Y);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ lt_ways
  T.lt_ways = {
    custom: true,
    desc: 'Lightning: how it reaches a person, shown on a field with a tree and a person. mode direct (default): the bolt comes straight down onto the person in the open. mode side: the bolt hits the tree and a short spark jumps sideways to the person standing next to it. mode ground: the bolt hits the ground and bright rings of current spread out through the soil under the person. mode contact: the bolt hits a long wire fence and the current runs along the wire to the person touching it. mode streamer: thin upward streamers rise from the person, the tree and a post toward the cloud as the bolt connects to one of them.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'direct'; let s = sky('#34405A') + g0(t) + cloud(880, 130, 1.2, '#5C677D') + ground();
      const k = (t * 0.9) % 1, on = k < 0.4;
      if (m === 'direct') { s += person(880, 480, 1.2) + (on ? bolt(860, 140, 880, 280, 7, 11, 14) : ''); s += `<circle cx="880" cy="300" r="${40 + 30 * Math.sin(t * 5)}" fill="none" stroke="${LT_Y}" stroke-width="8" opacity="${on ? 0.9 : 0.2}"/>`; }
      else if (m === 'side') { s += tree(760, 480, 1.2) + person(900, 480, 1.1) + (on ? bolt(740, 140, 760, 300, 6, 21, 14) + bolt(780, 330, 880, 330, 3, 5, 9) : ''); s += `<circle cx="830" cy="330" r="${30 + 20 * Math.sin(t * 6)}" fill="none" stroke="${LT_Y}" stroke-width="6"/>`; }
      else if (m === 'ground') { s += tree(560, 480, 1.1) + person(1000, 480, 1.1) + (on ? bolt(540, 140, 560, 300, 6, 31, 12) : ''); for (let i = 0; i < 4; i++) { const r = 60 + (((t * 0.9) + i / 4) % 1) * 600; s += ring(560, 520, r, LT_Y, 9, 1 - r / 660); } }
      else if (m === 'contact') { s += person(1180, 480, 1.1); for (let i = 0; i < 6; i++) s += `<rect x="${300 + i * 160}" y="360" width="16" height="120" fill="#8B5E3C"/>`; s += `<line x1="300" y1="390" x2="1170" y2="390" stroke="${LT_S}" stroke-width="8"/>`; if (on) s += bolt(400, 140, 308, 380, 6, 41, 12); const x = 310 + ((t * 1.4) % 1) * 860; s += `<circle cx="${x}" cy="390" r="22" fill="${LT_Y}" stroke="${INK}" stroke-width="4"/>`; }
      else { s += tree(600, 480, 1.1) + person(880, 480, 1.1) + `<rect x="1160" y="300" width="20" height="180" fill="${LT_S}"/>`; [[600, 210], [880, 300], [1170, 290]].forEach(([x, y], i) => { const h = 60 + 50 * Math.abs(Math.sin(t * 3 + i)); s += `<line x1="${x}" y1="${y}" x2="${x + 10 * Math.sin(t * 7 + i)}" y2="${y - h}" stroke="${LT_W}" stroke-width="7" stroke-dasharray="8 6"/>`; }); if (on) s += bolt(620, 140, 600, 120, 2, 9, 10); }
      const def = { direct: 'a direct strike', side: 'a side flash', ground: 'ground current', contact: 'through a wire', streamer: 'streamers rise' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), LT_Y);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ lt_body
  T.lt_body = {
    custom: true,
    desc: 'Lightning: a calm, simple outline of a standing person (no injuries drawn) with one area highlighted. mode nerve (default): glowing lines of nerves run from the head down the arms and legs and pulse softly. mode heart: a big heart icon on the chest beats, pauses, then starts beating again. mode skin: a light, feathery, branching pattern draws itself along one arm, like frost on a window. mode ear: sound waves arrive at the ear and a small spark marks the eardrum. mode eye: a large eye icon beside the head slowly clouds over and clears. mode legs: the legs fade to blue and tingle, then warm back to normal color.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'nerve'; let s = `<rect x="0" y="0" width="1760" height="600" fill="#E7F5FF"/>` + g0(t);
      const cx = 880, legC = m === 'legs' ? (Math.sin(t * 1.5) > 0 ? '#74C0FC' : '#FFD8A8') : '#FFD8A8';
      s += `<circle cx="${cx}" cy="140" r="56" fill="#FFD8A8" stroke="${INK}" stroke-width="6"/><rect x="${cx - 70}" y="200" width="140" height="170" rx="40" fill="#FFD8A8" stroke="${INK}" stroke-width="6"/><rect x="${cx - 130}" y="210" width="50" height="150" rx="25" fill="#FFD8A8" stroke="${INK}" stroke-width="6" transform="rotate(${8 + 6 * Math.sin(t * 1.4)} ${cx - 105} 215)"/><rect x="${cx + 80}" y="210" width="50" height="150" rx="25" fill="#FFD8A8" stroke="${INK}" stroke-width="6" transform="rotate(${-8 - 6 * Math.sin(t * 1.4)} ${cx + 105} 215)"/><rect x="${cx - 60}" y="365" width="50" height="170" rx="25" fill="${legC}" stroke="${INK}" stroke-width="6"/><rect x="${cx + 10}" y="365" width="50" height="170" rx="25" fill="${legC}" stroke="${INK}" stroke-width="6"/>`;
      if (m === 'nerve') { const op = 0.4 + 0.6 * Math.abs(Math.sin(t * 3)); s += `<circle cx="880" cy="300" r="${200 + 60 * Math.sin(t * 3)}" fill="${LT_Y}" opacity="0.22"/>`; s += `<path d="M${cx},170 L${cx},360 M${cx},230 L${cx - 110},350 M${cx},230 L${cx + 110},350 M${cx},360 L${cx - 35},530 M${cx},360 L${cx + 35},530" stroke="${LT_Y}" stroke-width="10" fill="none" opacity="${op}"/>`; const k = (t * 0.8) % 1; s += `<circle cx="${cx}" cy="${170 + 360 * k}" r="18" fill="${LT_Y}" stroke="${INK}" stroke-width="3"/>`; }
      else if (m === 'heart') { const k = (t * 0.4) % 1, beat = k < 0.35 || k > 0.65 ? 1 + 0.18 * Math.abs(Math.sin(t * 9)) : 0.9; s += `<g transform="translate(${cx} 270) scale(${beat * 1.5})"><path d="M0,30 C-50,-5 -40,-45 0,-20 C40,-45 50,-5 0,30 Z" fill="${LT_R}" stroke="${INK}" stroke-width="4"/></g>`; }
      else if (m === 'skin') { const k = (t * 0.4) % 1; let br = ''; for (let i = 0; i < 6; i++) { const y = 230 + i * 22; br += `<path d="M${cx + 110},${y} l${-30 * k},${16} m${15 * k},-8 l${-14 * k},${-14}" stroke="#E599F7" stroke-width="5" fill="none"/>`; } s += br + `<ellipse cx="${cx + 300}" cy="290" rx="${120 + 10 * Math.sin(t * 2)}" ry="120" fill="#FFF" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 5; i++) s += `<path d="M${cx + 300},${360} l${(i - 2) * 30 * k},${-110 * k} m${-10 * (i - 2) * k},${40 * k} l${(i - 2) * -20 * k},${-30 * k}" stroke="#E599F7" stroke-width="6" fill="none"/>`; }
      else if (m === 'ear') { for (let i = 0; i < 4; i++) { const r = 40 + (((t * 1.2) + i / 4) % 1) * 320; s += `<path d="M${cx - 60 - r},${140 - r * 0.6} A${r},${r} 0 0 1 ${cx - 60 - r},${140 + r * 0.6}" fill="none" stroke="${LT_B}" stroke-width="10" opacity="${1 - r / 360}"/>`; } s += `<circle cx="${cx - 56}" cy="140" r="${10 + 6 * Math.sin(t * 6)}" fill="${LT_Y}" stroke="${INK}" stroke-width="3"/>`; }
      else if (m === 'eye') { const k = (Math.sin(t * 1.2) + 1) / 2; s += `<g transform="translate(${cx + 330} 220)"><ellipse rx="170" ry="90" fill="#FFF" stroke="${INK}" stroke-width="8"/><circle r="60" fill="${LT_B}"/><circle r="26" fill="${INK}"/><ellipse rx="170" ry="90" fill="#DEE2E6" opacity="${0.8 * k}"/></g>`; }
      else { for (let i = 0; i < 8; i++) s += `<circle cx="${cx - 60 + rnd(i) * 120}" cy="${380 + ((t * 0.9 + rnd(i + 4)) % 1) * 150}" r="7" fill="${LT_B}"/>`; }
      const def = { nerve: 'the nervous system', heart: 'the heart', skin: 'branching marks', ear: 'the eardrums', eye: 'the eyes', legs: 'legs go numb' }[m];
      s += '</g>' + L1(360, 112, p.a || def, seg(tl, 0.6, 1.1), LT_R);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ lt_mind
  T.lt_mind = {
    custom: true,
    desc: 'Lightning: after-effects and helping, drawn calmly (no injuries). mode ecg (default): a heart-monitor line runs across, goes flat for a moment, then the beats come back. mode brain: a brain outline with little sparks; some dots fade and light again (memory, confusion). mode scan: a brain-scan picture that looks normal (green tick) while faint sparks flicker inside. mode doc: a factsheet page with lines writing themselves and a small cross badge. mode friends: one person in the middle with six friends around, links lighting up between them. mode smile: a big friendly smiley with soft rays. mode nocharge: a person with a battery reading 0 and calm sparks that fizzle out. mode help: one person kneels beside another, a small speech bubble with a phone. mode phone: a big phone ringing with waves (calling for help).',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'ecg'; let s = `<rect x="0" y="0" width="1760" height="600" fill="${LT_W}"/>` + g0(t);
      if (m === 'ecg') { const W = 1360, x0 = 200, sp = (t * 0.5) % 1; let dd = `M${x0},320`; for (let x = 0; x <= W; x += 8) { const ph = ((x / W) + 1 - sp) % 1, flat = ph > 0.42 && ph < 0.62, b = (x % 170) / 170; const y = flat ? 320 : 320 - (b > 0.45 && b < 0.5 ? 150 : b > 0.5 && b < 0.55 ? -70 : 6 * Math.sin(x * 0.05)); dd += ` L${x0 + x},${y}`; } s += `<rect x="150" y="120" width="1460" height="400" rx="30" fill="#0B1B2B"/><path d="${dd}" fill="none" stroke="#51CF66" stroke-width="8" stroke-linejoin="round"/><circle cx="${x0 + W * sp}" cy="320" r="14" fill="#B2F2BB"/>`; }
      else if (m === 'brain' || m === 'scan') { const bx = m === 'scan' ? 700 : 880; s += `<g transform="translate(${bx} 300) scale(${1 + 0.03 * Math.sin(t * 2)})"><path d="M-200,40 C-230,-60 -150,-150 -40,-140 C0,-190 120,-180 160,-110 C240,-90 240,20 190,70 C170,130 60,150 0,120 C-60,150 -170,130 -200,40 Z" fill="#FFC9C9" stroke="${INK}" stroke-width="7"/><path d="M0,-150 C-20,-60 20,0 0,120" fill="none" stroke="${INK}" stroke-width="5"/></g>`; for (let i = 0; i < 14; i++) { const a = rnd(i) * 6.28, r = 40 + rnd(i + 3) * 140, on = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); s += `<circle cx="${bx + r * Math.cos(a)}" cy="${300 + r * 0.6 * Math.sin(a)}" r="${8 + 6 * on}" fill="${LT_Y}" opacity="${m === 'scan' ? 0.25 * on : 0.2 + 0.8 * on}"/>`; } if (m === 'scan') s += `<rect x="1080" y="160" width="320" height="280" rx="20" fill="#FFF" stroke="${INK}" stroke-width="6"/><path d="M1160,300 l50,50 l100,-110" fill="none" stroke="${LT_G}" stroke-width="${18 + 3 * Math.sin(t * 3)}" stroke-linecap="round" stroke-linejoin="round"/>`; }
      else if (m === 'doc') { s += `<g transform="rotate(${3 * Math.sin(t * 1.2)} 880 300)"><rect x="660" y="90" width="440" height="440" rx="18" fill="#FFF" stroke="${INK}" stroke-width="7"/>`; for (let i = 0; i < 8; i++) { const k = clamp(((t * 0.4) % 1) * 8 - i); s += `<rect x="710" y="${170 + i * 42}" width="${300 * k + (i % 3) * 20 * k}" height="14" rx="7" fill="#ADB5BD"/>`; } s += `<circle cx="1050" cy="140" r="${40 + 4 * Math.sin(t * 3)}" fill="${LT_R}"/><rect x="1040" y="115" width="20" height="50" fill="#FFF"/><rect x="1025" y="130" width="50" height="20" fill="#FFF"/></g>`; }
      else if (m === 'friends') { s += person(880, 420, 1.3, LT_Y); for (let i = 0; i < 6; i++) { const a = Math.PI * (0.05 + i * 0.18), x = 880 + 520 * Math.cos(a + Math.PI), y = 420 - 140 * Math.sin(a), on = 0.5 + 0.5 * Math.sin(t * 2.5 - i); s += `<line x1="880" y1="300" x2="${x}" y2="${y - 80}" stroke="${LT_R}" stroke-width="${4 + 6 * on}" opacity="${0.3 + 0.6 * on}"/>` + person(x, y + 40 * Math.sin(t * 1.5 + i) * 0.2, 0.9, [LT_B, LT_G, '#AE3EC9'][i % 3]); } }
      else if (m === 'smile') { const r = 170 + 8 * Math.sin(t * 2); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + t * 0.4; s += `<line x1="${880 + (r + 30) * Math.cos(a)}" y1="${300 + (r + 30) * Math.sin(a)}" x2="${880 + (r + 80) * Math.cos(a)}" y2="${300 + (r + 80) * Math.sin(a)}" stroke="${LT_Y}" stroke-width="12" stroke-linecap="round"/>`; } s += `<circle cx="880" cy="300" r="${r}" fill="#FFE066" stroke="${INK}" stroke-width="8"/><circle cx="820" cy="260" r="16" fill="${INK}"/><circle cx="940" cy="260" r="16" fill="${INK}"/><path d="M790,330 Q880,${410 + 10 * Math.sin(t * 3)} 970,330" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>`; }
      else if (m === 'nocharge') { const k = (t * 0.5) % 1; s += person(700, 500, 1.6, LT_B); s += `<rect x="1020" y="170" width="300" height="160" rx="20" fill="#FFF" stroke="${INK}" stroke-width="8"/><rect x="1320" y="220" width="24" height="60" rx="6" fill="${INK}"/><text x="1170" y="275" text-anchor="middle" font-weight="900" font-size="80" fill="${LT_S}" data-k="widget">0</text>`; for (let i = 0; i < 6; i++) { const q = (k + i / 6) % 1; s += `<circle cx="${700 + 120 * Math.cos(i) * q}" cy="${280 - 100 * q}" r="${10 * (1 - q)}" fill="${LT_Y}" opacity="${1 - q}"/>`; } }
      else if (m === 'help') { s += person(700, 500, 1.4, LT_B) + `<g transform="translate(1180 500) rotate(-90)">${person(0, 0, 1.3, '#ADB5BD')}</g>`; s += `<ellipse cx="760" cy="300" rx="${60 + 8 * Math.sin(t * 3)}" ry="40" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="742" y="276" width="36" height="48" rx="8" fill="${LT_B}"/>`; for (let i = 0; i < 3; i++) { const r = 40 + (((t * 1.2) + i / 3) % 1) * 120; s += `<circle cx="760" cy="300" r="${r}" fill="none" stroke="${LT_G}" stroke-width="5" opacity="${1 - r / 160}"/>`; } }
      else { s += `<g transform="translate(880 310) rotate(${8 * Math.sin(t * 14) * (Math.sin(t * 2) > 0 ? 1 : 0.1)})"><rect x="-110" y="-200" width="220" height="400" rx="34" fill="${INK}"/><rect x="-90" y="-170" width="180" height="300" rx="12" fill="${LT_W}"/><circle cx="0" cy="165" r="18" fill="#FFF"/><path d="M-40,-40 q40,-50 80,0" fill="none" stroke="${LT_G}" stroke-width="12" stroke-linecap="round"/></g>`; for (let i = 0; i < 4; i++) { const r = 150 + (((t * 1.3) + i / 4) % 1) * 300; s += `<path d="M${880 + r},${310 - r * 0.5} A${r},${r} 0 0 1 ${880 + r},${310 + r * 0.5}" fill="none" stroke="${LT_G}" stroke-width="8" opacity="${1 - (r - 150) / 300}"/><path d="M${880 - r},${310 - r * 0.5} A${r},${r} 0 0 0 ${880 - r},${310 + r * 0.5}" fill="none" stroke="${LT_G}" stroke-width="8" opacity="${1 - (r - 150) / 300}"/>`; } }
      const def = { ecg: 'heartbeat', brain: 'the brain', scan: 'scans look normal', doc: 'the factsheet', friends: 'family and friends', smile: 'a sense of humor', nocharge: 'no charge left', help: 'safe to help', phone: 'call for help' }[m];
      s += '</g>' + L1(360, 112, p.a || def, seg(tl, 0.6, 1.1), LT_R);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ lt_meter
  T.lt_meter = {
    custom: true,
    desc: 'Lightning: big numbers. mode temp (default): a tall thermometer beside a bolt, its red column racing to the top, with a small Sun next to it for comparison; field b is the big figure. mode count: a big figure (field b) with a row of small person icons lighting up one by one beneath it. mode odds: a wide grid of tiny grey dots with a single yellow dot that blinks; field b is the big figure. mode miles: a storm on the left and a person on the right with a dashed line between them that stretches; field b is the big distance.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'temp'; let s = sky('#26304A') + g0(t);
      if (m === 'temp') { const k = Math.min(1, ((t * 0.5) % 1) * 1.4); s += `<rect x="760" y="80" width="80" height="380" rx="40" fill="#FFF" stroke="${INK}" stroke-width="7"/><rect x="775" y="${450 - 360 * k}" width="50" height="${360 * k}" fill="${LT_R}"/><circle cx="800" cy="480" r="62" fill="${LT_R}" stroke="${INK}" stroke-width="7"/>` + bolt(600, 80, 640, 460, 7, 13, 14) + `<circle cx="1000" cy="${400 + 8 * Math.sin(t * 2)}" r="${40 + 4 * Math.sin(t * 3)}" fill="${LT_Y}" stroke="${INK}" stroke-width="5"/>`; s += `<circle cx="880" cy="300" r="${90 + 50 * Math.sin(t * 3.5)}" fill="${LT_R}" opacity="0.25"/>`; if (p.b) s += big(1320, 340, p.b, 110, LT_Y); }
      else if (m === 'count') { for (let i = 0; i < 10; i++) { const on = ((t * 2) % 10) > i; s += person(420 + i * 100, 540 - (on ? 30 * Math.abs(Math.sin(t * 4 + i)) : 0), 0.55, on ? LT_Y : LT_S); } s += `<circle cx="880" cy="260" r="${150 + 40 * Math.sin(t * 3)}" fill="${LT_Y}" opacity="0.25"/>`; if (p.b) s += `<g transform="translate(${30 * Math.sin(t * 1.7)} ${15 * Math.sin(t * 2.3)})">` + big(880, 300, p.b, 150, LT_Y) + '</g>'; }
      else if (m === 'odds') { for (let r = 0; r < 8; r++) for (let c = 0; c < 30; c++) s += `<circle cx="${300 + c * 40}" cy="${190 + r * 40}" r="9" fill="${LT_S}"/>`; s += `<circle cx="${300 + 17 * 40}" cy="${190 + 5 * 40}" r="${14 + 8 * Math.abs(Math.sin(t * 4))}" fill="${LT_Y}" stroke="${INK}" stroke-width="3"/>`; if (p.b) s += big(880, 540, p.b, 80, LT_Y); }
      else { const k = 0.5 + 0.5 * Math.sin(t * 1.2); s += cloud(330, 200, 1.1, '#5C677D') + bolt(330, 240, 330, 470, 6, 17, 12) + person(700 + 600 * k, 500, 0.9) + `<line x1="360" y1="470" x2="${670 + 600 * k}" y2="470" stroke="${LT_Y}" stroke-width="8" stroke-dasharray="20 14"/>`; if (p.b) s += big(880, 380, p.b, 100, LT_Y); }
      const def = { temp: 'hotter than the Sun', count: 'each year', odds: 'very rare', miles: 'from the storm' }[m];
      s += '</g>' + (p.b ? '' : L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), LT_Y));
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ lt_chart
  T.lt_chart = {
    custom: true,
    desc: 'Lightning: simple bar charts that grow from the bottom. mode fish (default): five bars for deaths during fishing, camping, boating, soccer and golf, each with its number and a small icon, the fishing bar tallest. mode sex: two bars, the left one about four times taller than the right. mode outdoors: a big circle that fills about two thirds with yellow for leisure activities.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'fish'; let s = `<rect x="0" y="0" width="1760" height="600" fill="#FFF9DB"/>` + g0(t) + `<line x1="200" y1="470" x2="1560" y2="470" stroke="${INK}" stroke-width="6"/>`;
      const k = Math.min(1, ((t * 0.35) % 1) * 2), w = 0.92 + 0.08 * Math.sin(t * 3);
      if (m === 'fish') { [['fishing', 26], ['camping', 15], ['boating', 14], ['soccer', 12], ['golf', 8]].forEach(([n, v], i) => { const h = v * 12 * k * w, x = 380 + i * 250; s += `<rect x="${x - 70}" y="${470 - h}" width="140" height="${h}" rx="12" fill="${i ? LT_B : LT_Y}" stroke="${INK}" stroke-width="5"/>` + small(x, 512, n, 30) + (k > 0.9 ? small(x, 455 - h, String(v), 40) : ''); }); }
      else if (m === 'sex') { const h1 = 320 * k * w, h2 = 80 * k * w; s += `<rect x="650" y="${470 - h1}" width="180" height="${h1}" rx="14" fill="${LT_B}" stroke="${INK}" stroke-width="5"/><rect x="930" y="${470 - h2}" width="180" height="${h2}" rx="14" fill="${LT_R}" stroke="${INK}" stroke-width="5"/>` + small(740, 512, 'males', 32) + small(1020, 512, 'females', 32); }
      else { const a = 2 * Math.PI * 0.64 * k; s += `<circle cx="880" cy="300" r="190" fill="${LT_S}" stroke="${INK}" stroke-width="6"/><path d="M880,300 L880,110 A190,190 0 ${a > Math.PI ? 1 : 0} 1 ${880 + 190 * Math.sin(a)},${300 - 190 * Math.cos(a)} Z" fill="${LT_Y}" stroke="${INK}" stroke-width="5" transform="rotate(${4 * Math.sin(t * 2)} 880 300)"/>`; if (p.b) s += big(1300, 330, p.b, 100, LT_Y); }
      const def = { fish: 'deaths by activity', sex: 'mostly male', outdoors: 'mostly leisure' }[m];
      s += '</g>' + (p.b ? '' : L1(m === 'fish' ? 1300 : 330, 112, p.a || def, seg(tl, 0.6, 1.1), INK));
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ lt_safe
  T.lt_safe = {
    custom: true,
    desc: 'Lightning: staying safe. mode house (default): a house with a storm outside and a person safe inside, while a tap and a corded phone in the house blink with red crosses. mode car: a closed hard-top car in the rain, a bolt hits it and the current flows around the metal body to the ground while the person inside stays calm. mode tree: a person under a lone tree with a big red cross over the scene. mode count: a flash, then a stopwatch counting seconds next to a divide-by-five sign. mode wait: a clock hand sweeping round half the face after the last thunder, with a door that opens at the end.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'house'; let s = sky('#34405A') + g0(t) + ground('#4C7A12');
      const k = (t * 0.9) % 1, on = k < 0.3;
      if (m === 'house') { s += cloud(1400, 130, 1.1, '#5C677D') + (on ? bolt(1400, 160, 1500, 480, 6, 51, 12) : '') + `<rect x="600" y="230" width="520" height="250" fill="#FFE8CC" stroke="${INK}" stroke-width="7"/><path d="M570,230 L860,80 L1150,230 Z" fill="${LT_R}" stroke="${INK}" stroke-width="7"/>` + person(760, 470, 0.8, LT_G); const op = 0.5 + 0.5 * Math.sin(t * 5); s += `<rect x="930" y="330" width="70" height="40" fill="${LT_S}"/><path d="M910,300 l110,110 m0,-110 l-110,110" stroke="${LT_R}" stroke-width="12" opacity="${op}"/>`; }
      else if (m === 'car') { s += cloud(880, 130, 1.2, '#5C677D') + `<g transform="translate(${880 + 20 * Math.sin(t)} 0)"><rect x="-260" y="350" width="520" height="110" rx="30" fill="${LT_R}" stroke="${INK}" stroke-width="7"/><path d="M-170,350 L-110,260 L120,260 L190,350 Z" fill="${LT_B}" stroke="${INK}" stroke-width="7"/><circle cx="-160" cy="470" r="45" fill="${INK}"/><circle cx="160" cy="470" r="45" fill="${INK}"/>${person(-20, 360, 0.5, LT_G)}</g>` + (on ? bolt(880, 140, 880, 260, 4, 61, 12) : ''); const kk = (t * 1.2) % 1; s += `<circle cx="${880 + 240 * Math.cos(Math.PI * (1 + kk))}" cy="${360 - 100 * Math.sin(Math.PI * kk)}" r="18" fill="${LT_Y}" stroke="${INK}" stroke-width="3"/>`; }
      else if (m === 'tree') { s += `<g transform="translate(${60 * Math.sin(t)} 0)">` + cloud(880, 130, 1.2, '#5C677D') + '</g>' + `<g transform="rotate(${14 * Math.sin(t * 2)} 880 480)">` + tree(880, 480, 1.4) + '</g>' + person(960 + 60 * Math.sin(t * 2.5), 480 - 20 * Math.abs(Math.sin(t * 3)), 0.9) + (on ? bolt(860, 140, 880, 200, 3, 71, 12) : '') + `<circle cx="880" cy="320" r="${150 + 60 * Math.sin(t * 3)}" fill="${LT_R}" opacity="0.2"/><path d="M${640 + 30 * Math.sin(t * 3)},120 L1120,520 M1120,120 L${640 + 30 * Math.sin(t * 3)},520" stroke="${LT_R}" stroke-width="26" stroke-linecap="round" opacity="0.85"/>`; }
      else if (m === 'count') { if (on) s += `<rect x="0" y="0" width="1760" height="600" fill="#FFF" opacity="0.4"/>` + bolt(400, 60, 420, 470, 7, 81, 12); s += `<circle cx="880" cy="300" r="170" fill="#FFF" stroke="${INK}" stroke-width="8"/><line x1="880" y1="300" x2="${880 + 140 * Math.sin(t * 2)}" y2="${300 - 140 * Math.cos(t * 2)}" stroke="${LT_R}" stroke-width="10" stroke-linecap="round"/>` + big(1330, 340, '÷ 5', 110, LT_Y); }
      else { const a = ((t * 0.3) % 1) * Math.PI; s += `<circle cx="880" cy="290" r="190" fill="#FFF" stroke="${INK}" stroke-width="8"/><path d="M880,290 L880,100 A190,190 0 0 1 ${880 + 190 * Math.sin(a)},${290 - 190 * Math.cos(a)} Z" fill="${LT_Y}" opacity="0.7"/><line x1="880" y1="290" x2="${880 + 170 * Math.sin(a)}" y2="${290 - 170 * Math.cos(a)}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` + `<rect x="1300" y="200" width="160" height="280" fill="#8B5E3C" stroke="${INK}" stroke-width="6" transform="skewY(${a > 3 ? -10 : 0})"/>`; }
      const def = { house: 'safe indoors', car: 'a hard-top car', tree: 'not under a tree', count: 'count the seconds', wait: 'wait 30 minutes' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), m === 'tree' ? LT_R : LT_Y);
      return out(p, s, tl, L, 'city');
    },
  };
})(MK);
