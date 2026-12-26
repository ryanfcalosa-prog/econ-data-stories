// Topic pack: going down to the deepest point in the ocean (Challenger Deep), told as five questions: how deep,
// how dark, how cold, how crushing, who lives there; then who has been. Wide scenes (1760 x 600), drawn large for
// phones, one label at most: a depth column, darkness and living light, pressure, submersibles, deep life and maps.
//   templates: dp_column, dp_dark, dp_press, dp_sub, dp_life, dp_map
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, rnd, esc, rg, lg } = MK;
  const WS = { w: 1760, h: 600 };
  function wide(L, inner) {
    if (L.name === 'long') return MK.wideCam ? MK.wideCam(inner) : `<g transform="translate(80 262)">${inner}</g>`;
    const s = MK.PANSCALE || 0.86, view = L.W / s, room = WS.w - view, tl = MK.SCENE_TL || 0;
    const pan = MK.PANFIX !== null && MK.PANFIX !== undefined ? (room > 0 ? clamp(MK.PANFIX) * room + 40 * Math.sin(tl * 1.1) : room / 2 + 45 * Math.sin(tl * 1.1))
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

  // --- shared drawings (dp prefix)
  const DP_1 = '#74C0FC', DP_2 = '#1C7ED6', DP_3 = '#1864AB', DP_4 = '#0B2E59', DP_5 = '#061A33', DP_Y = '#FAB005', DP_R = '#E03131', DP_G = '#63E6BE', DP_S = '#ADB5BD', DP_K = '#F783AC';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const pulse = (t, col = '#FFF', op = 0.16) => `<circle cx="${880 + 60 * Math.sin(t * 1.1)}" cy="300" r="${120 + 80 * Math.sin(t * 2.6)}" fill="${col}" opacity="${op}"/>` + fish(880 + 260 * Math.sin(t * 0.9), 300 + 60 * Math.sin(t * 1.7), 0.8, '#A5D8FF', Math.cos(t * 0.9) > 0 ? 180 : 0);
  const deep = (c = DP_5) => `<rect x="0" y="0" width="1760" height="600" fill="${c}"/>`;
  const bubbles = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const k = (t * 0.3 + rnd(i)) % 1; g += `<circle cx="${200 + rnd(i + 3) * 1360 + 20 * Math.sin(t + i)}" cy="${600 - k * 620}" r="${4 + 8 * rnd(i + 7)}" fill="none" stroke="#FFF" stroke-width="3" opacity="${0.6 * (1 - k)}"/>`; } return g; };
  const fish = (x, y, s, col = DP_K, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><ellipse rx="60" ry="26" fill="${col}" stroke="${INK}" stroke-width="5" opacity="0.9"/><path d="M55,0 L95,-24 L95,24 Z" fill="${col}" stroke="${INK}" stroke-width="5" opacity="0.9"/><circle cx="-34" cy="-6" r="6" fill="${INK}"/></g>`;
  const sub = (x, y, s, kind = 'modern') => kind === 'trieste' ? `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-220,-40 C-220,-100 220,-100 220,-40 L200,0 L-200,0 Z" fill="#DEE2E6" stroke="${INK}" stroke-width="6"/><rect x="-30" y="-130" width="60" height="50" fill="#868E96" stroke="${INK}" stroke-width="5"/><circle cx="0" cy="50" r="50" fill="#495057" stroke="${INK}" stroke-width="6"/><circle cx="-18" cy="44" r="12" fill="${DP_Y}"/></g>` : `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-50" y="-170" width="100" height="300" rx="50" fill="#FFD43B" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="90" r="26" fill="${DP_1}" stroke="${INK}" stroke-width="5"/><rect x="-70" y="-40" width="20" height="80" fill="#868E96"/><rect x="50" y="-40" width="20" height="80" fill="#868E96"/></g>`;

  // ================================================================ dp_column
  const snow = (t, n = 28) => { let o = ''; for (let i = 0; i < n; i++) { const q = (t * (0.08 + 0.06 * rnd(i + 7)) + rnd(i)) % 1; o += `<circle cx="${(rnd(i + 3) * 1760 + 40 * Math.sin(t * 0.9 + i)) % 1760}" cy="${620 - q * 660}" r="${3 + 4 * rnd(i + 11)}" fill="#E9F2FF" opacity="${0.55 * Math.sin(q * Math.PI)}"/>`; } return o; };
  T.dp_column = {
    custom: true,
    desc: 'Deepest ocean: a tall cross-section of the ocean from the bright surface to the black trench floor, banded from light blue to near black, with a small submersible sinking down it; field b is the big depth figure. mode zones: the bands glow one after another from top to bottom as the marker passes them. mode everest: a grey mountain sits on the trench floor with its peak still well under the surface line. mode average: a dashed line marks the average ocean depth, far above the trench floor.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'depth'; let s = g0(t); const C = [DP_1, DP_2, DP_3, DP_4, DP_5];
      C.forEach((c, i) => { const hi = m === 'zones' && Math.floor((t * 0.6) % 5) === i; s += `<rect x="0" y="${i * 120}" width="1760" height="120" fill="${c}"/>` + (hi ? `<rect x="0" y="${i * 120}" width="1760" height="120" fill="#FFF" opacity="${0.15 + 0.1 * Math.sin(t * 5)}"/>` : ''); });
      s += `<rect x="0" y="0" width="1760" height="8" fill="#FFF"/>` + bubbles(t, 8);
      if (m === 'everest') { s += `<path d="M560,600 L880,${200 + 10 * Math.sin(t)} L1200,600 Z" fill="#868E96" stroke="${INK}" stroke-width="6"/><path d="M820,${270} L880,${200 + 10 * Math.sin(t)} L940,270 Z" fill="#FFF"/><line x1="880" y1="10" x2="880" y2="190" stroke="${DP_Y}" stroke-width="8" stroke-dasharray="16 12"/>`; }
      else if (m === 'average') { const y = 200 + 10 * Math.sin(t * 2); s += `<line x1="100" y1="${y}" x2="1660" y2="${y}" stroke="${DP_Y}" stroke-width="10" stroke-dasharray="30 18"/><path d="M700,600 L800,${560} L960,${560} L1060,600 Z" fill="#000"/>`; }
      const k = (t * 0.25) % 1; s += sub(880 + 60 * Math.sin(t * 1.5), 60 + 480 * k, 0.35, 'modern');
      if (p.b) s += big(1320, 340, p.b, 100, '#FFF');
      const def = { depth: 'the Challenger Deep', zones: 'zone by zone', everest: 'Everest fits inside', average: 'the average depth' }[m];
      s += '</g>' + (p.b ? '' : L1(400, 112, p.a || def, seg(tl, 0.6, 1.1), DP_3));
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ dp_dark
  T.dp_dark = {
    custom: true,
    desc: 'Deepest ocean: light and cold. mode light (default): sunbeams slant down from the surface and fade to nothing as the water turns black. mode glow: total darkness with small living lights blinking on and off in different colors. mode cold: dark water with a thermometer whose red column sits just above the freezing mark while frosty specks drift. mode silt: a cloud of brown sediment billows up from the seafloor and hides everything.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'light'; let s = '';
      if (m === 'light') { s += `<defs><linearGradient id="dpl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${DP_1}"/><stop offset="0.5" stop-color="${DP_3}"/><stop offset="1" stop-color="#000"/></linearGradient></defs><rect x="0" y="0" width="1760" height="600" fill="url(#dpl)"/>` + g0(t); for (let i = 0; i < 6; i++) { const x = 300 + i * 220 + 40 * Math.sin(t * 0.8 + i); s += `<path d="M${x},0 L${x + 80},0 L${x + 220},${360 + 40 * Math.sin(t + i)} L${x + 160},${360 + 40 * Math.sin(t + i)} Z" fill="#FFF" opacity="0.22"/>`; } s += bubbles(t, 10); }
      else if (m === 'glow') { s += deep('#000') + g0(t); const cols = [DP_G, DP_1, '#E599F7', DP_Y]; for (let i = 0; i < 24; i++) { const on = Math.sin(t * (1.5 + rnd(i)) + i * 2) > 0.2; s += `<circle cx="${200 + rnd(i) * 1360 + 30 * Math.sin(t * 0.7 + i)}" cy="${80 + rnd(i + 9) * 440}" r="${on ? 14 + 10 * rnd(i + 2) : 4}" fill="${cols[i % 4]}" opacity="${on ? 0.9 : 0.2}"/>`; } }
      else if (m === 'cold') { s += deep(DP_4) + g0(t) + `<rect x="840" y="80" width="80" height="400" rx="40" fill="#FFF" stroke="${INK}" stroke-width="7"/><rect x="855" y="${420 + 10 * Math.sin(t * 2)}" width="50" height="${50 - 10 * Math.sin(t * 2)}" fill="${DP_R}"/><circle cx="880" cy="500" r="56" fill="${DP_R}" stroke="${INK}" stroke-width="7"/><line x1="820" y1="420" x2="940" y2="420" stroke="${DP_1}" stroke-width="6"/>`; for (let i = 0; i < 20; i++) { const k = (t * 0.2 + rnd(i)) % 1; s += `<path d="M${200 + rnd(i + 4) * 1360},${k * 600} l0,16 m-8,-8 l16,0" stroke="#FFF" stroke-width="3" opacity="0.7"/>`; } }
      else { s += deep(DP_5) + g0(t) + `<rect x="0" y="500" width="1760" height="100" fill="#5C4033"/>`; for (let i = 0; i < 14; i++) { const k = (t * 0.35 + rnd(i)) % 1; s += `<circle cx="${700 + (rnd(i + 2) - 0.5) * 800 * k}" cy="${500 - 380 * k}" r="${40 + 120 * k}" fill="#8D6E63" opacity="${0.5 * (1 - k)}"/>`; } }
      s += pulse(t, m === 'glow' ? DP_G : '#FFF', m === 'glow' ? 0.12 : 0.16); const def = { light: 'light fades', glow: 'living light', cold: 'near freezing', silt: 'a sediment cloud' }[m];
      s += '</g>' + L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), DP_3);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ dp_press
  T.dp_press = {
    custom: true,
    desc: 'Deepest ocean: pressure. mode gauge (default): a big round pressure gauge whose needle pushes into the red, with the big figure (field b). mode elephants: grey elephant shapes stacked on a small box that squashes and springs back. mode cup: a cup sinks into dark water and shrinks smaller and smaller, then rises back up still small.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'gauge'; let s = deep(DP_4) + g0(t) + bubbles(t, 8);
      if (m === 'elephants') { const sq = 0.85 + 0.15 * Math.abs(Math.sin(t * 1.5)); s += `<rect x="760" y="${520 - 120 * sq}" width="240" height="${120 * sq}" rx="10" fill="${DP_Y}" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 3; i++) { const y = 520 - 120 * sq - 90 - i * 110; s += `<g transform="translate(${880 + 20 * Math.sin(t + i)} ${y})"><ellipse rx="100" ry="50" fill="#868E96" stroke="${INK}" stroke-width="5"/><circle cx="-90" cy="-10" r="40" fill="#868E96" stroke="${INK}" stroke-width="5"/><path d="M-120,10 q-20,40 0,60" stroke="${INK}" stroke-width="10" fill="none"/></g>`; } }
      else if (m === 'cup') { const k = (t * 0.3) % 1, down = k < 0.5, y = down ? 100 + 760 * k : 480 - 760 * (k - 0.5), sc = down ? 1 - 0.6 * (k / 0.5) : 0.4; s += `<g transform="translate(880 ${y}) scale(${sc})"><path d="M-80,-100 L80,-100 L60,100 L-60,100 Z" fill="#FFF" stroke="${INK}" stroke-width="7"/><ellipse cx="0" cy="-100" rx="80" ry="16" fill="#E9ECEF" stroke="${INK}" stroke-width="6"/></g>`; s += `<g opacity="0.35"><path d="M420,200 L580,200 L560,400 L440,400 Z" fill="none" stroke="#FFF" stroke-width="6" stroke-dasharray="14 10"/></g>`; for (let i = 0; i < 10; i++) { const q = (t * 0.5 + i / 10) % 1; s += `<circle cx="${760 + 240 * rnd(i) + 20 * Math.sin(t * 2 + i)}" cy="${600 - q * 560}" r="${6 + 8 * rnd(i + 4)}" fill="none" stroke="#A5D8FF" stroke-width="4" opacity="${0.9 * (1 - q)}"/>`; } }
      else { const a = -1.2 + 2.6 * (0.5 + 0.5 * Math.sin(t * 1.1)); s += `<circle cx="700" cy="320" r="230" fill="#FFF" stroke="${INK}" stroke-width="10"/><path d="M${700 + 200 * Math.sin(0.6)},${320 - 200 * Math.cos(0.6)} A200,200 0 0 1 ${700 + 200 * Math.sin(2.2)},${320 - 200 * Math.cos(2.2)}" fill="none" stroke="${DP_R}" stroke-width="30"/><line x1="700" y1="320" x2="${700 + 190 * Math.sin(a)}" y2="${320 - 190 * Math.cos(a)}" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><circle cx="700" cy="320" r="22" fill="${INK}"/>`; if (p.b) s += big(1300, 340, p.b, 100, '#FFF'); }
      if (m === 'elephants') s += pulse(t, DP_Y, 0.14); const def = { gauge: 'crushing pressure', elephants: '100 elephants', cup: 'cups shrink' }[m];
      s += '</g>' + (p.b ? '' : L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), DP_R));
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ dp_sub
  T.dp_sub = {
    custom: true,
    desc: 'Deepest ocean: crewed vessels. mode trieste (default): a wide old float-shaped vessel with a round crew ball underneath sinks slowly, dropping small iron pellets. mode float: a cutaway of the same vessel showing its big hull filled with fuel tanks for floating, sloshing gently. mode window: a close-up of a round viewing port with a thin crack spreading across it. mode modern: a tall, slim modern submersible glides down past the trench wall with lights shining ahead.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'trieste'; let s = deep(DP_4) + g0(t) + bubbles(t, 8);
      if (m === 'float') { s += sub(880, 300 + 10 * Math.sin(t), 1.6, 'trieste'); for (let i = 0; i < 5; i++) s += `<rect x="${600 + i * 110}" y="${170 + 6 * Math.sin(t * 3 + i)}" width="90" height="70" rx="20" fill="${DP_Y}" opacity="0.85" stroke="${INK}" stroke-width="4"/>`; }
      else if (m === 'window') { const k = Math.min(1, ((t * 0.3) % 1) * 1.5); s += `<circle cx="880" cy="300" r="230" fill="#868E96" stroke="${INK}" stroke-width="10"/><circle cx="880" cy="300" r="170" fill="${DP_3}" stroke="${INK}" stroke-width="8"/>` + fish(880 + 120 * Math.sin(t * 1.6), 300 + 40 * Math.sin(t * 2.2), 1, DP_G) + `<path d="M760,200 L${760 + 120 * k},${200 + 80 * k} L${760 + 200 * k},${200 + 60 * k} L${760 + 260 * k},${200 + 160 * k}" fill="none" stroke="#FFF" stroke-width="6"/>`; }
      else if (m === 'modern') { s += `<path d="M0,0 L320,0 L420,600 L0,600 Z" fill="#212529"/><path d="M1760,0 L1440,0 L1340,600 L1760,600 Z" fill="#212529"/>`; for (let i = 0; i < 10; i++) { const q = (t * 0.35 + i / 10) % 1, yy = 620 - q * 680; s += `<path d="M${40 + 30 * rnd(i)},${yy} l${200 + 60 * rnd(i + 2)},${-10}" stroke="#495057" stroke-width="10" stroke-linecap="round"/><path d="M${1720 - 30 * rnd(i + 5)},${yy + 30} l${-200 - 60 * rnd(i + 6)},${-10}" stroke="#495057" stroke-width="10" stroke-linecap="round"/>`; } const y = 230 + 60 * Math.sin(t * 0.8); s += `<path d="M880,${y + 130} L700,600 L1060,600 Z" fill="${DP_Y}" opacity="${0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 3))}"/>` + sub(880 + 40 * Math.sin(t * 1.2), y, 0.9, 'modern'); }
      else { const y = 160 + 120 * ((t * 0.2) % 1); s += sub(880 + 30 * Math.sin(t), y, 1.2, 'trieste'); for (let i = 0; i < 8; i++) { const k = (t * 0.8 + i / 8) % 1; s += `<circle cx="${870 + 20 * rnd(i)}" cy="${y + 120 + 400 * k}" r="7" fill="${INK}" opacity="${1 - k}"/>`; } }
      if (m === 'trieste' || m === 'window') s += pulse(t, DP_Y, m === 'window' ? 0.3 : 0.12); s += snow(t); const def = { trieste: 'Trieste', float: 'a fuel-filled float', window: 'a cracked window', modern: 'modern dives' }[m];
      s += '</g>' + L1(400, 112, p.a || def, seg(tl, 0.6, 1.1), DP_Y);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ dp_life
  T.dp_life = {
    custom: true,
    desc: 'Deepest ocean: deep-sea life (gentle, never scary). mode snail (default): a small pale pink snailfish with a soft, wobbly, see-through body glides slowly near the seafloor. mode crust: small shrimp-like crustaceans scurry over the seafloor and swirl around bait. mode school: a big school of small fish swirls in the dim twilight water. mode flat: a flat fish shape on the seafloor with a large question mark pulsing above it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'snail'; let s = deep(DP_5) + g0(t) + `<rect x="0" y="500" width="1760" height="100" fill="#3E2C23"/>` + bubbles(t, 6);
      if (m === 'snail') { const x = 880 + 300 * Math.sin(t * 0.5), w = 1 + 0.08 * Math.sin(t * 4); s += `<g transform="translate(${x} 380) scale(${2.2 * w} ${2.2 / w})"><ellipse rx="70" ry="34" fill="#FCC2D7" stroke="${INK}" stroke-width="3" opacity="0.75"/><path d="M60,0 Q110,${-20 * Math.sin(t * 5)} 140,0 Q110,${20 * Math.sin(t * 5)} 60,0 Z" fill="#FCC2D7" stroke="${INK}" stroke-width="3" opacity="0.75"/><circle cx="-40" cy="-8" r="7" fill="${INK}"/></g>`; }
      else if (m === 'crust') { s += `<rect x="840" y="460" width="80" height="40" fill="#868E96"/>`; for (let i = 0; i < 14; i++) { const a = t * (1 + rnd(i)) + i, r = 80 + 160 * rnd(i + 3); s += `<g transform="translate(${880 + r * Math.cos(a)} ${420 + 0.4 * r * Math.sin(a)}) rotate(${a * 57})"><path d="M-20,0 Q0,-14 20,0 Q0,10 -20,0 Z" fill="#FFC9C9" stroke="${INK}" stroke-width="2"/></g>`; } }
      else if (m === 'school') { s = deep(DP_3) + g0(t) + bubbles(t, 6); for (let i = 0; i < 26; i++) { const a = t * 0.8 + i * 0.24, r = 140 + 120 * Math.sin(i * 1.3); s += fish(880 + r * Math.cos(a) * 1.8, 300 + r * Math.sin(a) * 0.7, 0.35, '#CED4DA', a * 57 + 90); } }
      else { s += `<ellipse cx="880" cy="480" rx="160" ry="30" fill="#A9744F" stroke="${INK}" stroke-width="5"/><circle cx="830" cy="472" r="7" fill="${INK}"/>` + big(880, 300 + 10 * Math.sin(t * 2), '?', 200 + 30 * Math.sin(t * 3), DP_Y); }
      if (m === 'crust') s += pulse(t, '#FFC9C9', 0.12); s += snow(t); const def = { snail: 'a snailfish', crust: 'crustaceans', school: 'the twilight zone', flat: 'a flatfish?' }[m];
      s += '</g>' + L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), DP_K);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ dp_map
  T.dp_map = {
    custom: true,
    desc: 'Deepest ocean: maps. mode trench (default): a sea chart with a small island and a long curved dark trench line running past it, a pin pulsing at its southern end. mode mapped: a grid over the seafloor where a little under a third of the squares fill in with color, with the big figure (field b). mode seen: the same grid, all grey, with one tiny glowing dot that is all we have seen.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'trench'; let s = `<rect x="0" y="0" width="1760" height="600" fill="${DP_2}"/>` + g0(t);
      if (m === 'trench') { s += `<path d="M1200,80 Q1300,300 1100,520" fill="none" stroke="${DP_5}" stroke-width="40" stroke-linecap="round"/><ellipse cx="1420" cy="380" rx="40" ry="26" fill="#69DB7C" stroke="${INK}" stroke-width="5"/>`; const r = 30 + 18 * Math.sin(t * 4); s += `<circle cx="1105" cy="505" r="${r}" fill="none" stroke="${DP_Y}" stroke-width="8"/><circle cx="1105" cy="505" r="14" fill="${DP_R}"/>`; for (let i = 0; i < 4; i++) s += `<path d="M${200 + i * 160 + 40 * Math.sin(t + i)},${150 + i * 90} q40,-20 80,0" fill="none" stroke="#FFF" stroke-width="5" opacity="0.5"/>`; s += `<circle cx="880" cy="300" r="${60 + 40 * Math.sin(t * 2.5)}" fill="#FFF" opacity="0.12"/>`; }
      else { const cols = 20, rows = 8; let n = 0; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const on = m === 'mapped' && rnd(r * 31 + c) < 0.29 * Math.min(1, ((t * 0.4) % 1) * 1.5 + 0.2); s += `<rect x="${200 + c * 56}" y="${110 + r * 52}" width="50" height="46" fill="${on ? DP_Y : DP_S}" opacity="${on ? 0.95 : 0.5}"/>`; n++; } if (m === 'seen') s += `<circle cx="${880 + 20 * Math.sin(t)}" cy="300" r="${8 + 6 * Math.abs(Math.sin(t * 4))}" fill="${DP_Y}"/><circle cx="880" cy="300" r="${40 + 30 * Math.sin(t * 2)}" fill="none" stroke="${DP_Y}" stroke-width="5"/>`; if (p.b) s += big(1520, 340, p.b, 90, "#FFF"); }
      if (m === 'trench') s += pulse(t); const def = { trench: 'the Mariana Trench', mapped: 'mapped in detail', seen: 'barely seen' }[m];
      s += '</g>' + (p.b ? '' : L1(400, 112, p.a || def, seg(tl, 0.6, 1.1), DP_5));
      return out(p, s, tl, L, 'space');
    },
  };
})(MK);
