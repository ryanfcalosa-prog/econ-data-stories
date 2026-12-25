// Topic pack: yawning (why we yawn and why it spreads). Wide scenes (1760 x 600), drawn large for phones, one label
// at most: a yawning face, faces catching yawns, the brain and its temperature, ear pressure, simple bars and a
// gauge for study results, yawning animals, and the social link between two heads.
//   templates: yw_face, yw_brain, yw_ear, yw_meter, yw_animal, yw_mirror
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

  // --- shared drawings (yw prefix)
  const YW_S = '#FFD8A8', YW_B = '#4DABF7', YW_R = '#FF6B6B', YW_P = '#9775FA', YW_G = '#51CF66', YW_K = '#343A40', YW_Y = '#FCC419';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const ywDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 80 + ((i * 157 + t * 50) % 1600), y = 90 + (i * 61) % 430 + 12 * Math.sin(t * 1.5 + i); g += `<circle cx="${x}" cy="${y}" r="${5 + 4 * rnd(i + 3)}" fill="#FFFFFF" opacity="0.45"/>`; } return g; };
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const face = (x, y, r, open, skin = YW_S) => { const mo = Math.max(0.05, open); return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${skin}" stroke="${INK}" stroke-width="${r / 20}"/><path d="M${-r * 0.45},${-r * 0.2} q${r * 0.15},${open > 0.5 ? r * 0.08 : -r * 0.12} ${r * 0.3},0 M${r * 0.15},${-r * 0.2} q${r * 0.15},${open > 0.5 ? r * 0.08 : -r * 0.12} ${r * 0.3},0" fill="none" stroke="${INK}" stroke-width="${r / 18}" stroke-linecap="round"/><ellipse cx="0" cy="${r * 0.35}" rx="${r * (0.18 + 0.12 * mo)}" ry="${r * 0.42 * mo}" fill="#862E2E" stroke="${INK}" stroke-width="${r / 25}"/>${open > 0.6 ? `<ellipse cx="0" cy="${r * 0.5}" rx="${r * 0.15}" ry="${r * 0.1 * mo}" fill="${YW_R}"/>` : ''}</g>`; };
  const yawnK = (t, sp = 0.35, ph = 0) => { const k = (t * sp + ph) % 1; return k < 0.15 ? k / 0.15 : k < 0.55 ? 1 : k < 0.7 ? 1 - (k - 0.55) / 0.15 : 0; };
  const brain = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-150,40 C-190,-10 -170,-90 -110,-110 C-90,-160 -10,-170 20,-140 C60,-170 140,-150 150,-90 C200,-60 190,20 150,50 C140,100 60,110 20,90 C-20,120 -110,110 -150,40 Z" fill="${col}" stroke="${INK}" stroke-width="8"/><path d="M-100,-40 q40,-30 80,0 t80,0 M-110,20 q50,-20 100,10 t90,-10 M0,-130 q-10,60 10,120" fill="none" stroke="${INK}" stroke-width="5" opacity="0.5"/></g>`;

  // ================================================================ yw_face
  T.yw_face = {
    custom: true,
    desc: 'Yawn: faces. mode yawn (default): one big face slowly opens its mouth wide, eyes squeezing shut, as a curl of air flows in, then closes. mode chain: a row of five faces, each starting to yawn just after the one beside it, like a wave. mode watch: a face watches a small screen where another face yawns; a moment later the watcher yawns too. mode womb: a soft round womb with a curled-up baby inside opening its tiny mouth in a yawn.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'yawn'; let s = ywDrift(t) + g0(t);
      if (m === 'chain') { for (let i = 0; i < 5; i++) s += face(240 + i * 320, 320 + 10 * Math.sin(t * 2 + i), 120, yawnK(t, 0.3, -i * 0.12 + 1)); }
      else if (m === 'watch') { s += `<rect x="1060" y="130" width="460" height="340" rx="30" fill="${YW_K}"/><rect x="1090" y="160" width="400" height="280" rx="16" fill="#E7F5FF"/>` + face(1290, 300, 110, yawnK(t, 0.3)) + face(560, 320, 200, yawnK(t, 0.3, -0.2)) + `<path d="M760,${300 + 10 * Math.sin(t * 3)} l260,0" stroke="${YW_P}" stroke-width="8" stroke-dasharray="20 14"/>`; }
      else if (m === 'womb') { s += `<ellipse cx="880" cy="310" rx="420" ry="250" fill="#FFC9C9" stroke="${INK}" stroke-width="8"/><ellipse cx="880" cy="310" rx="380" ry="215" fill="#FFE3E3"/><g transform="translate(880 330) rotate(${6 * Math.sin(t)})"><ellipse cx="80" cy="40" rx="170" ry="110" fill="${YW_S}" stroke="${INK}" stroke-width="6"/></g>` + face(720, 280 + 6 * Math.sin(t), 110, yawnK(t, 0.3)); }
      else { const k = yawnK(t, 0.3); s += face(880, 300 + 10 * Math.sin(t * 1.5), 230, k) + `<path d="M${1250 - 200 * k},${200} q-80,40 -160,${100 * k}" fill="none" stroke="${YW_B}" stroke-width="12" stroke-linecap="round" opacity="${k}"/>`; }
      const def = { yawn: 'a big, deep breath', chain: 'it spreads', watch: 'see one, do one', womb: 'even before birth' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), YW_P);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ yw_brain
  T.yw_brain = {
    custom: true,
    desc: 'Yawn: the brain. mode cool (default): a warm red brain inside a head outline turns cooler blue as a yawn draws a stream of cool air up toward it, then slowly warms again. mode pack: two foreheads side by side, one with a red warm pack and one with a blue cold pack; above each, a stack of little yawn icons grows, tall over the warm pack and short over the cold one. mode wake: a dim brain with a yawning face beside it; as the yawn finishes, little sparks light up across the brain.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'cool'; let s = ywDrift(t) + g0(t);
      if (m === 'pack') { const k = (t * 0.3) % 1; [[560, YW_R, 9], [1200, YW_B, 2]].forEach(([x, c, n]) => { s += `<path d="M${x - 200},560 L${x - 200},360 Q${x - 200},260 ${x},260 Q${x + 200},260 ${x + 200},360 L${x + 200},560 Z" fill="${YW_S}" stroke="${INK}" stroke-width="7"/><rect x="${x - 120}" y="300" width="240" height="70" rx="20" fill="${c}" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < Math.ceil(n * k); i++) s += `<ellipse cx="${x + (i % 3 - 1) * 60}" cy="${230 - Math.floor(i / 3) * 50}" rx="22" ry="${16 + 4 * Math.sin(t * 4 + i)}" fill="#862E2E"/>`; }); }
      else if (m === 'wake') { const k = yawnK(t, 0.3); s += face(460, 320, 170, k) + brain(1180, 320, 1.3, '#DEE2E6'); for (let i = 0; i < 10; i++) { const a = rnd(i) * 6.28; s += `<circle cx="${1180 + 170 * rnd(i + 5) * Math.cos(a)}" cy="${300 + 110 * rnd(i + 9) * Math.sin(a)}" r="${14 * (1 - k)}" fill="${YW_Y}" opacity="${(1 - k) * (0.5 + 0.5 * Math.sin(t * 6 + i))}"/>`; } }
      else { const k = yawnK(t, 0.3), col = k > 0.4 ? '#74C0FC' : '#FF8787'; s += `<path d="M560,560 L560,300 Q560,80 880,80 Q1200,80 1200,300 L1200,400 L1250,430 L1200,460 L1200,560 Z" fill="${YW_S}" opacity="0.6" stroke="${INK}" stroke-width="6"/>` + brain(880 + 30 * Math.sin(t * 1.4), 270, 1.4 + 0.08 * Math.sin(t * 3), col) + [0, 1, 2].map((i) => `<path d="M${780 + i * 100},${100 - 40 * ((t * 0.8 + i / 3) % 1)} q-20,-25 0,-50 q20,-25 0,-50" fill="none" stroke="${YW_R}" stroke-width="8" opacity="${(1 - k) * 0.9}"/>`).join(''); for (let i = 0; i < 6; i++) { const kk = (t * 1.2 + i / 6) % 1; s += `<circle cx="${1240 - 300 * kk}" cy="${440 - 200 * kk}" r="12" fill="${YW_B}" opacity="${k * (1 - kk)}"/>`; } }
      const def = { cool: 'cooling the brain?', pack: 'warm vs cold packs', wake: 'a wake-up call?' }[m];
      s += '</g>' + L1(m === 'wake' ? 1300 : 330, m === 'pack' ? 112 : 505, p.a || def, seg(tl, 0.6, 1.1), m === 'pack' ? INK : YW_B);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ yw_ear
  T.yw_ear = {
    custom: true,
    desc: 'Yawn: ear pressure. A big ear in cross-section with a curved tube leading to the throat; pressure arrows push on the eardrum until a yawn opens the tube, the arrows ease and a small pop ring appears, while a little airplane climbs in the corner.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = ywDrift(t) + g0(t); const k = yawnK(t, 0.3);
      s += `<path d="M420,140 Q300,140 300,300 Q300,460 420,460 Q480,460 480,400 Q480,360 440,340 Q400,320 420,280 Q440,240 480,240 Q520,240 520,200 Q520,140 420,140 Z" fill="${YW_S}" stroke="${INK}" stroke-width="8"/><path d="M520,300 L800,300" stroke="#E599F7" stroke-width="40" stroke-linecap="round"/><line x1="800" y1="230" x2="800" y2="370" stroke="${INK}" stroke-width="10"/><path d="M820,300 Q1000,300 1050,${420 - 40 * k}" fill="none" stroke="${YW_R}" stroke-width="${16 + 24 * k}" stroke-linecap="round"/>`;
      for (let i = 0; i < 3; i++) s += `<path d="M${700 - 40 * (1 - k)},${260 + i * 40} l${60 * (1 - k)},0" stroke="${YW_B}" stroke-width="10" stroke-linecap="round" opacity="${1 - k}"/>`;
      if (k > 0.5) s += `<circle cx="800" cy="300" r="${60 + 60 * (k - 0.5)}" fill="none" stroke="${YW_Y}" stroke-width="8" opacity="${1.5 - k}"/>`;
      s += `<g transform="translate(${1300 + 200 * ((t * 0.2) % 1)} ${300 - 150 * ((t * 0.2) % 1)}) rotate(-20)"><rect x="-90" y="-16" width="180" height="32" rx="16" fill="#DEE2E6" stroke="${INK}" stroke-width="4"/><path d="M-20,-10 L-60,-70 L0,-10 Z M-20,10 L-60,70 L0,10 Z" fill="#ADB5BD"/></g>`;
      s += '</g>' + L1(330, 112, p.a || 'easing ear pressure', seg(tl, 0.6, 1.1), YW_P);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ yw_meter
  T.yw_meter = {
    custom: true,
    desc: 'Yawn: study results shown simply. mode gauge (default): a big half-circle gauge whose needle swings up to a value, with the figure from field a under it. mode bars: two tall bars without numbers, a warm red one tall and a cool blue one short, rising from zero. mode age: a row of child icons getting taller from left to right along an age line, and from the middle onward each child yawns when a nearby face yawns.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'gauge'; let s = ywDrift(t) + g0(t); const g = seg(tl, 0.1, 1.2);
      if (m === 'bars') { s += `<line x1="460" y1="520" x2="1300" y2="520" stroke="${INK}" stroke-width="8"/><rect x="560" y="${520 - 360 * g}" width="220" height="${360 * g}" rx="14" fill="${YW_R}" stroke="${INK}" stroke-width="5"/><rect x="980" y="${520 - 80 * g}" width="220" height="${80 * g}" rx="14" fill="${YW_B}" stroke="${INK}" stroke-width="5"/><ellipse cx="670" cy="${500 - 360 * g}" rx="${40 + 6 * Math.sin(t * 4)}" ry="20" fill="#862E2E"/><ellipse cx="1090" cy="${500 - 80 * g}" rx="${40 + 6 * Math.sin(t * 4 + 1)}" ry="20" fill="#862E2E"/>`; }
      else if (m === 'age') { s += `<line x1="200" y1="520" x2="1560" y2="520" stroke="${INK}" stroke-width="8"/>`; for (let i = 0; i < 6; i++) { const x = 300 + i * 230, h = 0.55 + i * 0.09, yk = i >= 3 ? yawnK(t, 0.3, -i * 0.05) : 0; s += `<g transform="translate(${x} ${520 - 120 * h})"><rect x="${-35 * h}" y="0" width="${70 * h}" height="${120 * h}" rx="20" fill="${YW_P}"/></g>` + face(x, 520 - 120 * h - 60 * h, 60 * h, yk); } s += face(1600, 160, 70, yawnK(t, 0.3, 0.05)); }
      else { const nums = (String(p.a || '').match(/[0-9.]+/g) || []).map(Number), pv = nums.length ? nums.reduce((x, y) => x + y, 0) / nums.length : 0, v = pv > 0 && pv <= 100 ? pv / 100 : 0.68, ang = Math.PI * (1 - v * g); for (let i = 0; i <= 16; i++) { const a2 = Math.PI * (1 - i / 16), w = 0.5 + 0.5 * Math.sin(t * 3 - i * 0.6); s += `<line x1="${880 + 450 * Math.cos(a2)}" y1="${460 - 450 * Math.sin(a2)}" x2="${880 + (480 + 24 * w) * Math.cos(a2)}" y2="${460 - (480 + 24 * w) * Math.sin(a2)}" stroke="${YW_P}" stroke-width="10" stroke-linecap="round" opacity="${0.3 + 0.7 * w}"/>`; } s += `<path d="M480,460 A400,400 0 0 1 1280,460" fill="none" stroke="#DEE2E6" stroke-width="70"/><path d="M480,460 A400,400 0 0 1 ${880 + 400 * Math.cos(ang)},${460 - 400 * Math.sin(ang)}" fill="none" stroke="${YW_P}" stroke-width="70"/><line x1="880" y1="460" x2="${880 + 330 * Math.cos(ang + 0.07 * Math.sin(t * 4))}" y2="${460 - 330 * Math.sin(ang + 0.07 * Math.sin(t * 4))}" stroke="${YW_K}" stroke-width="14" stroke-linecap="round"/><circle cx="880" cy="460" r="24" fill="${YW_K}"/>`; if (p.a) s += big(880, 500, p.a, 56, YW_P); }
      const def = { gauge: 'how often', bars: 'warm vs cold', age: 'starts around four' }[m];
      s += '</g>' + (m === 'gauge' && p.a ? '' : L1(330, 112, p.b || def, seg(tl, 0.6, 1.1), YW_P));
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ yw_animal
  T.yw_animal = {
    custom: true,
    desc: 'Yawn: animals. mode dog (default): a person yawns and a dog sitting beside them watches, then gives a big yawn too. mode ape: a chimpanzee yawns hugely, showing its long teeth, and a second ape beside it yawns after. mode many: a parade of animal outlines, a bird, a lizard, a cat and a shark, each opening its mouth wide in turn.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'dog'; let s = ywDrift(t) + g0(t);
      const muzzle = (x, y, sc, k, col) => `<g transform="translate(${x} ${y}) scale(${sc})"><circle r="110" fill="${col}" stroke="${INK}" stroke-width="6"/><ellipse cx="-80" cy="-90" rx="35" ry="70" fill="${col}" stroke="${INK}" stroke-width="6" transform="rotate(-20 -80 -90)"/><ellipse cx="80" cy="-90" rx="35" ry="70" fill="${col}" stroke="${INK}" stroke-width="6" transform="rotate(20 80 -90)"/><circle cx="-40" cy="-20" r="12" fill="${INK}"/><circle cx="40" cy="-20" r="12" fill="${INK}"/><ellipse cx="0" cy="55" rx="${30 + 20 * k}" ry="${8 + 50 * k}" fill="#862E2E" stroke="${INK}" stroke-width="5"/><ellipse cx="0" cy="20" rx="18" ry="12" fill="${INK}"/></g>`;
      if (m === 'ape') { s += muzzle(620, 320, 1.4, yawnK(t, 0.3), '#5C3D2E') + muzzle(1180, 340, 1.1, yawnK(t, 0.3, -0.2), '#7B5236'); }
      else if (m === 'many') { const cols = ['#74C0FC', '#8CE99A', '#FFC078', '#A5D8FF']; for (let i = 0; i < 4; i++) { const x = 300 + i * 380, k = yawnK(t, 0.3, -i * 0.15); s += `<g transform="translate(${x} 320)"><ellipse rx="140" ry="90" fill="${cols[i]}" stroke="${INK}" stroke-width="6"/><path d="M60,-10 L170,${-20 - 50 * k} L170,${20 + 50 * k} Z" fill="#862E2E" stroke="${INK}" stroke-width="5"/><circle cx="40" cy="-40" r="12" fill="${INK}"/></g>`; } }
      else { s += face(560, 300, 170, yawnK(t, 0.3)) + muzzle(1200, 350, 1.2, yawnK(t, 0.3, -0.2), '#E8B172'); }
      const def = { dog: 'dogs catch our yawns', ape: 'chimps catch them too', many: 'lots of animals yawn' }[m];
      s += '</g>' + L1(1300, 112, p.a || def, seg(tl, 0.6, 1.1), YW_P);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ yw_mirror
  T.yw_mirror = {
    custom: true,
    desc: 'Yawn: the social link. mode link (default): two head outlines face each other with glowing dots inside each brain; when one face yawns, a pulse of light jumps across to the other head and its dots light up. mode crowd: a group of simple figures in a room; one yawns and a ripple spreads outward as others nearby yawn in turn. mode puzzle: a big question mark made of small yawning faces, slowly turning.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'link'; let s = ywDrift(t) + g0(t);
      if (m === 'crowd') { const r0 = ((t * 0.35) % 1) * 900; s += `<circle cx="880" cy="320" r="${r0}" fill="none" stroke="${YW_P}" stroke-width="10" opacity="${1 - r0 / 900}"/>`; for (let i = 0; i < 9; i++) { const x = 360 + (i % 5) * 260 + (i > 4 ? 130 : 0), y = i > 4 ? 420 : 220, dd = Math.hypot(x - 880, y - 320); s += face(x, y, 70, dd < r0 && dd > r0 - 260 ? 1 : 0); } }
      else if (m === 'puzzle') { s += `<g transform="translate(${40 * Math.sin(t * 1.1)} 0) rotate(${22 * Math.sin(t * 1.3)} 880 300)">`; const pts = [[780, 150], [860, 110], [950, 130], [1000, 200], [970, 270], [900, 320], [880, 390], [880, 520]]; pts.forEach(([x, y], i) => { s += face(x, y, 46, yawnK(t, 0.5, -i * 0.08)); }); s += '</g>'; }
      else { const k = yawnK(t, 0.3), k2 = yawnK(t, 0.3, -0.15); s += `<circle cx="520" cy="300" r="210" fill="${YW_S}" stroke="${INK}" stroke-width="7"/><circle cx="1240" cy="300" r="210" fill="${YW_S}" stroke="${INK}" stroke-width="7"/>`; for (let i = 0; i < 8; i++) { s += `<circle cx="${450 + rnd(i) * 140}" cy="${200 + rnd(i + 4) * 100}" r="12" fill="${YW_Y}" opacity="${0.3 + 0.7 * k}"/><circle cx="${1170 + rnd(i + 8) * 140}" cy="${200 + rnd(i + 12) * 100}" r="12" fill="${YW_Y}" opacity="${0.3 + 0.7 * k2}"/>`; } s += `<ellipse cx="520" cy="400" rx="${50 + 20 * k}" ry="${10 + 60 * k}" fill="#862E2E"/><ellipse cx="1240" cy="400" rx="${50 + 20 * k2}" ry="${10 + 60 * k2}" fill="#862E2E"/><circle cx="${740 + 280 * ((t * 0.6) % 1)}" cy="${250 - 60 * Math.sin(((t * 0.6) % 1) * Math.PI)}" r="20" fill="${YW_Y}"/>`; }
      const def = { link: 'a social mirror?', crowd: 'one yawn, many more', puzzle: 'still a puzzle' }[m];
      s += '</g>' + L1(m === 'puzzle' ? 330 : 880, m === 'link' ? 505 : 112, p.a || def, seg(tl, 0.6, 1.1), YW_P);
      return out(p, s, tl, L, 'living_room');
    },
  };
})(MK);
