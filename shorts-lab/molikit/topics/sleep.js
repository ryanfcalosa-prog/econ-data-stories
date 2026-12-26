// Topic pack: what happens if you don't sleep for days (told hour by hour, never as a challenge). Wide scenes
// (1760 x 600), drawn large for phones, one label at most: a clock of hours awake, a calm brain diagram, simple
// meters, a quiet night road, a body outline with one area highlighted, and a bed.
//   templates: sl_clock, sl_brain, sl_meter, sl_road, sl_body, sl_bed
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

  // --- shared drawings (sl prefix)
  const SL_N = '#1B1F3B', SL_P = '#7048E8', SL_B = '#1C7ED6', SL_Y = '#FAB005', SL_R = '#E03131', SL_G = '#2F9E44', SL_S = '#868E96', SL_W = '#E7F5FF', SL_K = '#F783AC';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const night = `<rect x="0" y="0" width="1760" height="600" fill="${SL_N}"/>`;
  const brain = (x, y, s, fill = SL_K) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-150,40 C-190,-20 -150,-110 -70,-110 C-40,-150 40,-150 70,-110 C150,-110 190,-20 150,40 C140,100 60,120 0,100 C-60,120 -140,100 -150,40 Z" fill="${fill}" stroke="${INK}" stroke-width="7"/><path d="M0,-130 C-20,-60 20,-20 0,90 M-100,-60 C-60,-40 -80,0 -40,20 M100,-60 C60,-40 80,0 40,20" fill="none" stroke="${INK}" stroke-width="5" opacity="0.6"/></g>`;
  const head = (x, y, s, eyes = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="80" fill="#FFD8A8" stroke="${INK}" stroke-width="6"/><path d="M-40,-10 l24,0 M16,-10 l24,0" stroke="${INK}" stroke-width="6" opacity="${1 - eyes}"/><ellipse cx="-28" cy="-10" rx="12" ry="${12 * eyes}" fill="${INK}"/><ellipse cx="28" cy="-10" rx="12" ry="${12 * eyes}" fill="${INK}"/><path d="M-20,35 Q0,45 20,35" stroke="${INK}" stroke-width="5" fill="none"/></g>`;

  // ================================================================ sl_clock
  T.sl_clock = {
    custom: true,
    desc: 'No sleep: the passing hours. Default: a big round clock whose hands race round, with the big figure for hours awake (field b) beside it. mode days: a window where the Sun and the Moon take turns crossing the sky over and over. mode calendar: a desk calendar whose pages flip one after another, with the big figure (field b).',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'clock'; let s = '';
      if (m === 'days') { const k = (t * 0.35) % 1, day = k < 0.5; s += `<rect x="0" y="0" width="1760" height="600" fill="${day ? '#A5D8FF' : SL_N}"/>` + g0(t); const a = Math.PI * ((k % 0.5) * 2); s += `<circle cx="${880 - 520 * Math.cos(a)}" cy="${520 - 380 * Math.sin(a)}" r="70" fill="${day ? SL_Y : '#F1F3F5'}" stroke="${INK}" stroke-width="5"/><rect x="0" y="500" width="1760" height="100" fill="#495057"/><rect x="380" y="60" width="1000" height="480" fill="none" stroke="#8B5E3C" stroke-width="22"/><line x1="880" y1="60" x2="880" y2="540" stroke="#8B5E3C" stroke-width="14"/>`; }
      else if (m === 'calendar') { s += `<rect x="0" y="0" width="1760" height="600" fill="#FFF4E6"/>` + g0(t) + `<rect x="560" y="120" width="360" height="380" rx="20" fill="#FFF" stroke="${INK}" stroke-width="7"/><rect x="560" y="120" width="360" height="90" rx="20" fill="${SL_R}"/>`; const k = (t * 1.2) % 1; s += `<g transform="translate(0 210) scale(1 ${1 - k}) translate(0 -210)"><rect x="560" y="210" width="360" height="290" fill="#F8F9FA" stroke="${INK}" stroke-width="5" opacity="${1 - k}"/></g>`; if (p.b) s += big(1300, 340, p.b, 100, SL_P); }
      else { s += night + g0(t); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<line x1="${700 + 200 * Math.sin(a)}" y1="${300 - 200 * Math.cos(a)}" x2="${700 + 225 * Math.sin(a)}" y2="${300 - 225 * Math.cos(a)}" stroke="#FFF" stroke-width="8"/>`; } s += `<circle cx="700" cy="300" r="240" fill="none" stroke="#FFF" stroke-width="10"/><line x1="700" y1="300" x2="${700 + 120 * Math.sin(t * 0.8)}" y2="${300 - 120 * Math.cos(t * 0.8)}" stroke="${SL_Y}" stroke-width="16" stroke-linecap="round"/><line x1="700" y1="300" x2="${700 + 190 * Math.sin(t * 6)}" y2="${300 - 190 * Math.cos(t * 6)}" stroke="#FFF" stroke-width="8" stroke-linecap="round"/><circle cx="880" cy="300" r="${40 + 30 * Math.sin(t * 3)}" fill="${SL_Y}" opacity="0.2"/>`; if (p.b) s += big(1320, 340, p.b, 100, SL_Y); }
      const def = { clock: 'hours awake', days: 'day and night pass', calendar: 'days go by' }[m];
      s += '</g>' + (p.b ? '' : L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), SL_P));
      return out(p, s, tl, L, m === 'calendar' ? 'living_room' : 'space');
    },
  };

  // ================================================================ sl_brain
  T.sl_brain = {
    custom: true,
    desc: 'No sleep: a calm, simple brain diagram. Default: the brain with small sparks of activity flickering across it. mode focus: a beam of attention from the brain toward a target that wobbles and keeps missing. mode wash: blue waves of fluid sweep through the brain from bottom to top, carrying small grey specks away. mode micro: the brain fades dark for a moment, then lights up again, like a blink. mode mood: a little grey storm cloud hovers over the brain and drifts. mode see: soft, ghostly shapes drift around the brain that are not really there.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'spark'; let s = `<rect x="0" y="0" width="1760" height="600" fill="${SL_W}"/>` + g0(t);
      const dim = m === 'micro' ? (((t * 0.5) % 1) < 0.3 ? 0.25 : 1) : 1;
      s += `<g opacity="${dim}">` + brain(880, 320, 1.6) + '</g>';
      if (m === 'spark') for (let i = 0; i < 10; i++) { const k = (t * 1.5 + rnd(i)) % 1; s += `<circle cx="${700 + rnd(i + 2) * 360}" cy="${200 + rnd(i + 5) * 220}" r="${6 + 16 * k}" fill="${SL_Y}" opacity="${1 - k}"/>`; }
      else if (m === 'focus') { const tx = 1450 + 60 * Math.sin(t * 2.3), ty = 300 + 120 * Math.sin(t * 1.7); s += `<circle cx="1450" cy="300" r="90" fill="#FFF" stroke="${SL_R}" stroke-width="10"/><circle cx="1450" cy="300" r="40" fill="${SL_R}"/><path d="M1100,300 L${tx},${ty - 40} L${tx},${ty + 40} Z" fill="${SL_Y}" opacity="0.5"/>`; }
      else if (m === 'wash') { for (let i = 0; i < 4; i++) { const k = ((t * 0.5) + i / 4) % 1, y = 520 - 420 * k; s += `<path d="M600,${y} Q740,${y - 40} 880,${y} T1160,${y}" fill="none" stroke="${SL_B}" stroke-width="18" opacity="${0.8 * (1 - k)}"/>`; } for (let i = 0; i < 8; i++) { const k = (t * 0.5 + rnd(i)) % 1; s += `<circle cx="${700 + rnd(i + 1) * 360}" cy="${450 - 400 * k}" r="10" fill="${SL_S}" opacity="${1 - k}"/>`; } }
      else if (m === 'micro') { const k = ((t * 0.5) % 1); s += head(1400, 300, 1.2, k < 0.3 ? 0.1 : 1); }
      else if (m === 'mood') { const x = 880 + 120 * Math.sin(t * 0.9); s += `<g transform="translate(${x} 90)"><ellipse rx="160" ry="50" fill="#495057"/><circle cx="-60" cy="-20" r="50" fill="#495057"/><circle cx="40" cy="-35" r="60" fill="#495057"/></g>`; for (let i = 0; i < 6; i++) { const k = (t * 1.5 + i / 6) % 1; s += `<line x1="${x - 120 + i * 45}" y1="${130 + 60 * k}" x2="${x - 130 + i * 45}" y2="${150 + 60 * k}" stroke="${SL_B}" stroke-width="6" opacity="${1 - k}"/>`; } }
      else { for (let i = 0; i < 5; i++) { const a = t * 0.7 + i * 1.26; s += `<ellipse cx="${880 + 420 * Math.cos(a)}" cy="${300 + 200 * Math.sin(a)}" rx="60" ry="80" fill="${SL_P}" opacity="${0.15 + 0.2 * Math.abs(Math.sin(t * 2 + i))}"/>`; } }
      const def = { spark: 'the brain', focus: 'harder to focus', wash: 'a nightly rinse', micro: 'microsleep', mood: 'mood drops', see: 'seeing things' }[m];
      s += '</g>' + L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), SL_P);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ sl_meter
  T.sl_meter = {
    custom: true,
    desc: 'No sleep: simple meters. Default: a half-circle gauge whose needle swings, with the big figure (field b). mode bac: two tall bars side by side, a clock icon over the left one and a glass icon over the right one, both rising to the same height, with the big figure (field b). mode bars: a row of person icons, some of them highlighted, with the big figure (field b) or a label.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'gauge'; let s = `<rect x="0" y="0" width="1760" height="600" fill="#F3F0FF"/>` + g0(t);
      if (m === 'bac') { const h = 320 * Math.min(1, ((t * 0.4) % 1) * 1.6); s += `<rect x="560" y="${480 - h}" width="150" height="${h}" rx="14" fill="${SL_P}" stroke="${INK}" stroke-width="5"/><rect x="800" y="${480 - h}" width="150" height="${h}" rx="14" fill="${SL_Y}" stroke="${INK}" stroke-width="5"/><circle cx="635" cy="520" r="30" fill="#FFF" stroke="${INK}" stroke-width="5"/><line x1="635" y1="520" x2="${635 + 20 * Math.sin(t * 3)}" y2="${520 - 20 * Math.cos(t * 3)}" stroke="${INK}" stroke-width="4"/><path d="M855,495 L905,495 L895,545 L865,545 Z" fill="#FFF" stroke="${INK}" stroke-width="5"/><line x1="530" y1="480" x2="980" y2="480" stroke="${INK}" stroke-width="6"/>`; if (p.b) s += big(1350, 340, p.b, 110, SL_P); }
      else if (m === 'bars') { for (let i = 0; i < 9; i++) { const on = i % 3 === 0; const y = 380 - (on ? 20 * Math.abs(Math.sin(t * 3 + i)) : 0); s += `<g transform="translate(${360 + i * 130} ${y})"><circle cx="0" cy="-90" r="32" fill="${on ? SL_P : SL_S}" stroke="${INK}" stroke-width="4"/><rect x="-34" y="-55" width="68" height="100" rx="24" fill="${on ? SL_P : SL_S}" stroke="${INK}" stroke-width="4"/></g>`; } if (p.b) s += big(880, 515, p.b, 60, SL_P); }
      else { const a = -1.4 + 2.8 * (0.5 + 0.5 * Math.sin(t * 1.2)); s += `<path d="M480,460 A320,320 0 0 1 1120,460" fill="none" stroke="${SL_S}" stroke-width="40"/><path d="M960,190 A320,320 0 0 1 1120,460" fill="none" stroke="${SL_R}" stroke-width="40"/><line x1="800" y1="460" x2="${800 + 280 * Math.sin(a)}" y2="${460 - 280 * Math.cos(a)}" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><circle cx="800" cy="460" r="24" fill="${INK}"/>`; if (p.b) s += big(1400, 340, p.b, 100, SL_R); }
      const def = { gauge: 'impaired', bac: 'like alcohol', bars: 'very common' }[m];
      s += '</g>' + (p.b ? '' : L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), SL_P));
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ sl_road
  T.sl_road = {
    custom: true,
    desc: 'No sleep: a quiet road at night seen from behind a car. The road lines rush toward the viewer, the car drifts gently toward the edge line and back, and a yellow warning sign with a sleepy face glows at the roadside. Nothing crashes.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = night + g0(t) + `<path d="M780,120 L980,120 L1560,600 L200,600 Z" fill="#343A40"/>`;
      for (let i = 0; i < 6; i++) { const k = ((t * 0.8) + i / 6) % 1, y = 130 + 470 * k * k, w = 6 + 20 * k; s += `<rect x="${880 - w / 2}" y="${y}" width="${w}" height="${20 + 60 * k}" fill="${SL_Y}"/>`; }
      const dx = 120 * Math.sin(t * 0.9); s += `<g transform="translate(${880 + dx} 470)"><rect x="-140" y="-70" width="280" height="110" rx="24" fill="${SL_B}" stroke="${INK}" stroke-width="6"/><rect x="-100" y="-110" width="200" height="50" rx="14" fill="#A5D8FF" stroke="${INK}" stroke-width="5"/><circle cx="-110" cy="20" r="16" fill="${SL_R}"/><circle cx="110" cy="20" r="16" fill="${SL_R}"/></g>`;
      s += `<g transform="translate(1450 260) rotate(${6 * Math.sin(t * 2)})"><polygon points="0,-110 110,0 0,110 -110,0" fill="${SL_Y}" stroke="${INK}" stroke-width="7"/>` + head(0, 0, 0.6, 0.15) + '</g>';
      s += '</g>' + L1(380, 112, p.a || 'drowsy driving', seg(tl, 0.6, 1.1), SL_Y);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ sl_body
  T.sl_body = {
    custom: true,
    desc: 'No sleep: a calm outline of a person (nothing frightening drawn) with one area highlighted. Default: the whole outline breathes slowly with a soft glow. mode heart: a red heart on the chest beats. mode sugar: a blood drop beside the figure fills up with small sugar cubes. mode shield: a shield in front of the figure flickers, with small germ dots bouncing toward it. mode temp: a thermometer beside the figure rises and falls with small flame-like marks for inflammation.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'calm'; let s = `<rect x="0" y="0" width="1760" height="600" fill="#FFF9DB"/>` + g0(t); const b = 1 + 0.08 * Math.sin(t * 1.5);
      s += `<circle cx="880" cy="300" r="${220 + 60 * Math.sin(t * 2)}" fill="${SL_Y}" opacity="0.3"/><g transform="translate(880 300) scale(${b}) translate(-880 -300)"><circle cx="880" cy="120" r="56" fill="#FFD8A8" stroke="${INK}" stroke-width="6"/><rect x="810" y="180" width="140" height="190" rx="44" fill="#FFD8A8" stroke="${INK}" stroke-width="6"/><rect x="820" y="370" width="50" height="160" rx="24" fill="#FFD8A8" stroke="${INK}" stroke-width="6"/><rect x="890" y="370" width="50" height="160" rx="24" fill="#FFD8A8" stroke="${INK}" stroke-width="6"/></g>`;
      if (m === 'heart') { const k = 1 + 0.2 * Math.abs(Math.sin(t * 6)); s += `<g transform="translate(880 260) scale(${k * 1.6})"><path d="M0,30 C-50,-5 -40,-45 0,-20 C40,-45 50,-5 0,30 Z" fill="${SL_R}" stroke="${INK}" stroke-width="4"/></g>`; }
      else if (m === 'sugar') { const k = (t * 0.4) % 1; s += `<path d="M1300,100 C1380,220 1420,300 1420,360 A120,120 0 0 1 1180,360 C1180,300 1220,220 1300,100 Z" fill="${SL_R}" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < Math.floor(k * 8); i++) s += `<rect x="${1240 + (i % 3) * 45}" y="${430 - Math.floor(i / 3) * 45}" width="36" height="36" fill="#FFF" stroke="${INK}" stroke-width="3"/>`; }
      else if (m === 'shield') { const op = 0.5 + 0.5 * Math.abs(Math.sin(t * 4)); s += `<path d="M1150,140 L1300,180 L1300,320 C1300,420 1220,470 1150,500 C1080,470 1000,420 1000,320 L1000,180 Z" fill="${SL_B}" opacity="${op}" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 6; i++) { const x = 1650 - ((t * 200 + i * 120) % 400); s += `<circle cx="${x}" cy="${180 + i * 55}" r="16" fill="${SL_G}" stroke="${INK}" stroke-width="3"/>`; } }
      else if (m === 'temp') { const h = 200 + 100 * Math.sin(t * 1.5); s += `<rect x="1200" y="120" width="60" height="340" rx="30" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="1212" y="${450 - h}" width="36" height="${h}" fill="${SL_R}"/>`; for (let i = 0; i < 4; i++) s += `<path d="M${820 + i * 40},${260 + 10 * Math.sin(t * 5 + i)} q10,-30 20,0 q10,-20 0,-40" fill="none" stroke="#FF922B" stroke-width="6"/>`; }
      const def = { calm: 'the body', heart: 'heart health', sugar: 'blood sugar', shield: 'germ defenses', temp: 'inflammation' }[m];
      s += '</g>' + L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), SL_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ sl_bed
  T.sl_bed = {
    custom: true,
    desc: 'No sleep: a bedroom at night. mode sleep (default): a person asleep in bed under a blanket that rises and falls, with Z letters floating up and a soft moon in the window. mode wake: the person sits up in bed with wide eyes while a clock on the nightstand ticks. mode nod: a person sitting at a desk whose head slowly nods down and jerks back up.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'sleep'; let s = night + g0(t) + `<rect x="1300" y="80" width="260" height="200" fill="#364FC7" stroke="#8B5E3C" stroke-width="12"/><circle cx="${1430 + 30 * Math.sin(t * 0.5)}" cy="160" r="40" fill="#F1F3F5"/>`; s += `<ellipse cx="880" cy="330" rx="${260 + 80 * Math.sin(t * 2)}" ry="${120 + 40 * Math.sin(t * 2)}" fill="#5C7CFA" opacity="0.25"/>`; for (let i = 0; i < 8; i++) s += `<circle cx="${700 + ((t * 60 + i * 50) % 400)}" cy="${120 + 30 * Math.sin(t * 2 + i)}" r="6" fill="#FFF" opacity="0.7"/>`;
      if (m === 'nod') { s += `<circle cx="880" cy="220" r="${100 + 90 * Math.sin(t * 3)}" fill="${SL_Y}" opacity="0.35"/>`; const k = (t * 0.6) % 1, a = k < 0.7 ? 60 * (k / 0.7) : 60 * (1 - (k - 0.7) / 0.3); s += `<rect x="600" y="380" width="560" height="30" fill="#8B5E3C"/><rect x="620" y="410" width="20" height="160" fill="#8B5E3C"/><rect x="1120" y="410" width="20" height="160" fill="#8B5E3C"/><rect x="830" y="260" width="100" height="130" rx="30" fill="${SL_P}" stroke="${INK}" stroke-width="6"/><g transform="rotate(${a} 880 260)">` + head(880, 190, 0.8, k < 0.7 ? 1 - k : 1) + '</g>'; }
      else { s += `<rect x="460" y="360" width="840" height="140" rx="20" fill="#8B5E3C"/><rect x="460" y="300" width="40" height="220" fill="#8B5E3C"/>`; if (m === 'wake') { s += `<circle cx="880" cy="300" r="${100 + 50 * Math.sin(t * 3)}" fill="${SL_Y}" opacity="0.2"/><rect x="560" y="300" width="300" height="80" rx="30" fill="#E9ECEF"/>` + head(700 + 30 * Math.sin(t * 2), 240, 0.9, 1) + `<path d="M760,320 L1240,320 L1240,380 L760,380 Z" fill="${SL_B}"/><rect x="1180" y="420" width="100" height="80" fill="#495057"/>` + `<circle cx="1230" cy="390" r="36" fill="#FFF" stroke="${INK}" stroke-width="5"/><line x1="1230" y1="390" x2="${1230 + 26 * Math.sin(t * 4)}" y2="${390 - 26 * Math.cos(t * 4)}" stroke="${SL_R}" stroke-width="5"/>`; }
        else { const br = 10 * Math.sin(t * 1.4); s += `<rect x="520" y="310" width="200" height="60" rx="30" fill="#E9ECEF"/>` + head(620, 300, 0.7, 0.05) + `<path d="M700,${330 - br} Q980,${280 - br} 1260,${330 - br} L1260,380 L700,380 Z" fill="${SL_B}" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 3; i++) { const k = ((t * 0.5) + i / 3) % 1; s += `<text x="${720 + 200 * k + i * 30}" y="${300 - 140 * k}" font-size="${40 + 30 * k}" font-weight="900" fill="#FFF" opacity="${1 - k}">Z</text>`; } } }
      if (p.b) s += big(1400, 500, p.b, 80, SL_Y);
      const def = { sleep: 'asleep', wake: 'still awake', nod: 'nodding off' }[m];
      s += '</g>' + (p.b ? '' : L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), SL_Y));
      return out(p, s, tl, L, 'living_room');
    },
  };
})(MK);
