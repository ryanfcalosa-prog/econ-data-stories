// Topic pack: what if you fell into a tunnel straight through the Earth (thought experiment: airless tunnel,
// still Earth, walls that survive). Wide scenes (1760 x 600), drawn large for phones, one label at most: a cutaway
// Earth with the tunnel, a depth gauge for each layer, speed and time dials, swing and yo-yo comparisons, real
// drilling, and a uniform marble against a layered Earth.
//   templates: te_globe, te_depth, te_speed, te_swing, te_drill, te_density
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

  // --- shared drawings (te prefix)
  const TE_CR = '#A9744F', TE_MA = '#F08C00', TE_OC = '#FFD43B', TE_IC = '#FFF3BF', TE_B = '#1C7ED6', TE_R = '#E03131', TE_N = '#1B1F3B', TE_S = '#868E96', TE_G = '#2F9E44';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const night = `<rect x="0" y="0" width="1760" height="600" fill="${TE_N}"/>`;
  const earth = (x, y, r, hi = -1, t = 0) => { const L = [[1, TE_B], [0.985, TE_CR], [0.95, TE_MA], [0.55, TE_OC], [0.19, TE_IC]]; let g = ''; L.forEach(([f, c], i) => { const glow = i === hi ? 6 + 4 * Math.sin(t * 5) : 4; g += `<circle cx="${x}" cy="${y}" r="${r * f}" fill="${c}" stroke="${i === hi ? '#FFF' : INK}" stroke-width="${glow}"/>`; }); return g; };
  const faller = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-26" r="14" fill="#FFD8A8" stroke="${INK}" stroke-width="4"/><rect x="-13" y="-12" width="26" height="34" rx="9" fill="${TE_R}" stroke="${INK}" stroke-width="4"/></g>`;
  const dial = (x, y, r, a, col = TE_R) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF" stroke="${INK}" stroke-width="8"/><line x1="${x}" y1="${y}" x2="${x + r * 0.8 * Math.sin(a)}" y2="${y - r * 0.8 * Math.cos(a)}" stroke="${col}" stroke-width="12" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="14" fill="${INK}"/>`;

  // ================================================================ te_globe
  T.te_globe = {
    custom: true,
    desc: 'Tunnel through Earth: a cutaway Earth showing its layers (thin crust, thick orange mantle, yellow outer core, pale inner core). mode tunnel (default): a straight tunnel runs through the center and a small falling figure moves down through the center and up the other side, back and forth. mode layers: the layers glow one after another from the outside in. mode cut: the cutaway slice slowly turns with earthquake-wave lines bending through it. mode compare: a tiny red notch at the surface marks the deepest hole ever drilled next to the huge distance to the center.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'tunnel'; let s = night + g0(t), r = 250;
      if (m === 'layers') { const hi = Math.floor((t * 0.8) % 5); s += earth(880, 300, r, hi, t); }
      else if (m === 'cut') { s += `<g transform="rotate(${t * 20} 880 300)">` + earth(880, 300, r) + '</g>'; for (let i = 0; i < 3; i++) { const k = ((t * 0.5) + i / 3) % 1; s += `<path d="M${640},${120 + i * 60} Q880,${300 + 120 * Math.sin(k * 6)} 1120,${120 + i * 60 + 300 * k}" fill="none" stroke="#FFF" stroke-width="6" stroke-dasharray="14 10"/>`; } }
      else if (m === 'compare') { s += earth(880, 300, r); const k = (Math.sin(t * 2) + 1) / 2; s += `<rect x="868" y="48" width="24" height="${6 + 10 * k}" fill="${TE_R}" stroke="#FFF" stroke-width="3"/><line x1="880" y1="70" x2="880" y2="300" stroke="#FFF" stroke-width="6" stroke-dasharray="16 12"/><circle cx="880" cy="300" r="${14 + 8 * k}" fill="#FFF"/><path d="M930,58 l120,-20" stroke="#FFF" stroke-width="6"/>`; }
      else { s += `<g transform="rotate(${10 * Math.sin(t * 1.2)} 880 300)">` + earth(880, 300, r) + `<rect x="864" y="44" width="32" height="512" fill="#212529" opacity="0.85"/>` + "</g>"; const y = 300 - 230 * Math.cos(t * 1.8); s += faller(880, y, 1.2) + `<circle cx="880" cy="300" r="${70 + 50 * Math.sin(t * 3)}" fill="none" stroke="#FFF" stroke-width="8" opacity="0.8"/>`; for (let i = 0; i < 6; i++) { const a = t * 1.5 + i * 1.05; s += `<circle cx="${880 + 150 * Math.cos(a)}" cy="${300 + 150 * Math.sin(a)}" r="12" fill="#FFF" opacity="0.8"/>`; } }
      const def = { tunnel: 'a tunnel through Earth', layers: 'four main layers', cut: 'read by earthquake waves', compare: 'the deepest hole' }[m];
      s += '</g>' + L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), TE_OC);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ te_depth
  T.te_depth = {
    custom: true,
    desc: 'Tunnel through Earth: a stop on the way down. A tall depth gauge on the left with a marker sliding down it, and a wide window showing the layer the faller is passing, with the faller drifting down through it; field b is the big figure. mode crust (default): brown rock in bands with small stones drifting up past. mode mantle: thick orange rock that slowly swirls and oozes. mode outer: a glowing yellow liquid that ripples and flows. mode inner: a pale, glowing solid ball of metal that shimmers with heat.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'crust'; const col = { crust: TE_CR, mantle: TE_MA, outer: TE_OC, inner: TE_IC }[m], depth = { crust: 0.15, mantle: 0.45, outer: 0.75, inner: 0.95 }[m];
      let s = `<rect x="0" y="0" width="1760" height="600" fill="${col}"/>` + g0(t);
      for (let i = 0; i < 14; i++) { const k = (t * 0.4 + rnd(i)) % 1; const x = 500 + rnd(i + 3) * 1000 + (m === 'crust' ? 0 : 60 * Math.sin(t * 1.5 + i)); s += m === 'crust' ? `<rect x="${x}" y="${600 - k * 640}" width="${30 + 30 * rnd(i + 1)}" height="${20 + 20 * rnd(i + 2)}" rx="8" fill="#6F4E37" opacity="0.7"/>` : `<ellipse cx="${x}" cy="${600 - k * 640}" rx="${50 + 50 * rnd(i + 1)}" ry="${18 + 14 * rnd(i + 2)}" fill="#FFF" opacity="${m === 'inner' ? 0.5 : 0.3}"/>`; }
      if (m === 'inner') s += `<circle cx="880" cy="320" r="${170 + 12 * Math.sin(t * 3)}" fill="#FFF9DB" stroke="${INK}" stroke-width="6"/>`;
      s += faller(880 + 30 * Math.sin(t * 1.7), 300 + 40 * Math.sin(t * 2.3), 2) + `<rect x="120" y="80" width="40" height="440" rx="20" fill="#FFF" stroke="${INK}" stroke-width="6"/><circle cx="140" cy="${90 + 420 * depth + 8 * Math.sin(t * 3)}" r="26" fill="${TE_R}" stroke="${INK}" stroke-width="5"/>`;
      if (p.b) s += big(1320, 340, p.b, 100, '#FFF');
      const def = { crust: 'the crust', mantle: 'the mantle', outer: 'the outer core', inner: 'the inner core' }[m];
      s += '</g>' + (p.b ? '' : L1(420, 112, p.a || def, seg(tl, 0.6, 1.1), INK));
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ te_speed
  T.te_speed = {
    custom: true,
    desc: 'Tunnel through Earth: speed, time and the center. mode speed (default): a big speedometer whose needle swings up and down as the faller speeds up and slows; field b is the big figure. mode clock: a big stopwatch whose hand sweeps round; field b is the big time. mode float: a figure floating at the center with equal arrows pulling in every direction around it, gently turning.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'speed'; let s = night + g0(t);
      if (m === 'clock') { s += dial(700, 300, 200, t * 2.2, TE_R) + `<rect x="680" y="70" width="40" height="40" rx="8" fill="${TE_S}"/>`; if (p.b) s += big(1280, 340, p.b, 110, TE_OC); }
      else if (m === 'float') { const a0 = t * 0.6; for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4, l = 150 + 20 * Math.sin(t * 3); s += `<line x1="${880 + 60 * Math.cos(a)}" y1="${300 + 60 * Math.sin(a)}" x2="${880 + l * Math.cos(a)}" y2="${300 + l * Math.sin(a)}" stroke="${TE_OC}" stroke-width="12" stroke-linecap="round"/>`; } s += `<g transform="rotate(${30 * Math.sin(t)} 880 300)">` + faller(880, 320, 2) + '</g>' + `<circle cx="880" cy="300" r="230" fill="none" stroke="#FFF" stroke-width="4" stroke-dasharray="10 12"/>`; }
      else { const a = -2 + 4 * (0.5 + 0.5 * Math.sin(t * 1.3)); s += dial(700, 320, 210, a, TE_R) + `<path d="M520,${320} A180,180 0 0 1 880,320" fill="none" stroke="${TE_OC}" stroke-width="14" opacity="0.6"/>`; for (let i = 0; i < 6; i++) { const x = ((t * 900 + i * 300) % 1700); s += `<line x1="${x}" y1="${520 + (i % 2) * 30}" x2="${x + 120}" y2="${520 + (i % 2) * 30}" stroke="#FFF" stroke-width="8" opacity="0.6"/>`; } if (p.b) s += big(1300, 340, p.b, 100, TE_OC); }
      const def = { speed: 'faster and faster', clock: 'how long?', float: 'zero gravity' }[m];
      s += '</g>' + (p.b ? '' : L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), TE_OC));
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ te_swing
  T.te_swing = {
    custom: true,
    desc: 'Tunnel through Earth: everyday comparisons. mode swing (default): a child on a playground swing rushing back and forth past the lowest point. mode yoyo: a ball rolling back and forth in a U-shaped track, rising to the same height on each side. mode drag: the same ball in the U-shaped track, each swing a little smaller until it rests at the bottom.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'swing'; let s = `<rect x="0" y="0" width="1760" height="600" fill="#E7F5FF"/>` + g0(t);
      if (m === 'swing') { const a = 0.9 * Math.sin(t * 1.6); s += `<rect x="560" y="70" width="640" height="20" fill="#8B5E3C"/><rect x="560" y="70" width="20" height="470" fill="#8B5E3C"/><rect x="1180" y="70" width="20" height="470" fill="#8B5E3C"/><g transform="rotate(${a * 57} 880 90)"><line x1="860" y1="90" x2="860" y2="420" stroke="${INK}" stroke-width="6"/><line x1="900" y1="90" x2="900" y2="420" stroke="${INK}" stroke-width="6"/><rect x="840" y="420" width="80" height="16" fill="${TE_R}"/>` + faller(880, 410, 1.6) + '</g>' + `<rect x="0" y="540" width="1760" height="60" fill="${TE_G}"/>`; }
      else { const amp = m === 'drag' ? Math.exp(-((t * 0.25) % 1) * 3) : 1, x = 880 + 480 * amp * Math.sin(t * 1.5), y = 230 + 260 * (1 - Math.pow((x - 880) / 520, 2)); s += `<path d="M360,100 Q880,820 1400,100" fill="none" stroke="${INK}" stroke-width="14"/><circle cx="${x}" cy="${y - 4}" r="38" fill="${TE_R}" stroke="${INK}" stroke-width="6"/>`; if (m === 'drag') for (let i = 0; i < 5; i++) s += `<line x1="${x - 60 - i * 30}" y1="${y - 20 + i * 8}" x2="${x - 100 - i * 30}" y2="${y - 20 + i * 8}" stroke="${TE_S}" stroke-width="6" opacity="${amp}"/>`; }
      const def = { swing: 'like a swing', yoyo: 'back and forth', drag: 'air slows you' }[m];
      s += '</g>' + L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), TE_B);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ te_drill
  T.te_drill = {
    custom: true,
    desc: 'Tunnel through Earth: real drilling. mode drill (default): a drilling tower on the surface with a long drill string pushing down into brown rock, the bit spinning at the bottom; field b is the big figure. mode hot: the drill bit glowing red deep underground while a thermometer beside it climbs and the rock around it sags and bends like soft plastic; field b is the big figure.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'drill'; let s = `<rect x="0" y="0" width="1760" height="160" fill="#D0EBFF"/><rect x="0" y="160" width="1760" height="440" fill="${TE_CR}"/>` + g0(t);
      for (let i = 0; i < 5; i++) s += `<path d="M0,${220 + i * 80} Q440,${200 + i * 80 + (m === 'hot' ? 30 * Math.sin(t * 2 + i) : 0)} 880,${220 + i * 80} T1760,${220 + i * 80}" fill="none" stroke="#6F4E37" stroke-width="6" opacity="0.6"/>`;
      const k = m === 'drill' ? 0.5 + 0.5 * Math.sin(t * 0.8) : 1, bot = 200 + 320 * k;
      s += `<path d="M820,160 L880,20 L940,160 Z" fill="none" stroke="${INK}" stroke-width="10"/><rect x="870" y="20" width="20" height="${bot - 20}" fill="${TE_S}"/>`;
      s += `<g transform="translate(880 ${bot}) rotate(${t * 400})"><polygon points="-30,-20 30,-20 0,40" fill="${m === 'hot' ? TE_R : '#495057'}" stroke="${INK}" stroke-width="4"/></g>`;
      if (m === 'hot') { const h = 300 * (0.5 + 0.5 * Math.sin(t * 1.4)); s += `<circle cx="880" cy="${bot}" r="${70 + 20 * Math.sin(t * 4)}" fill="${TE_R}" opacity="0.35"/><rect x="1100" y="200" width="60" height="320" rx="30" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="1112" y="${510 - h}" width="36" height="${h}" fill="${TE_R}"/>`; }
      if (p.b) s += big(1380, 380, p.b, 100, '#FFF');
      const def = { drill: 'the deepest dig', hot: 'too hot to drill' }[m];
      s += '</g>' + (p.b ? '' : L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), TE_R));
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ te_density
  T.te_density = {
    custom: true,
    desc: 'Tunnel through Earth: how the planet is built. Default: side by side, a plain grey marble of one even material on the left and the layered Earth on the right, both turning. mode marble: only the even grey marble, big, with evenly spaced dots showing the same density everywhere. mode layered: only the layered Earth, big, with dots packed more tightly toward the dense core.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'both'; let s = night + g0(t);
      const marble = (x, r) => { let g = `<circle cx="${x}" cy="300" r="${r}" fill="#ADB5BD" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 40; i++) { const a = i * 2.4 + t * 1.4, rr = r * Math.sqrt((i + 0.5) / 40) * 0.9; g += `<circle cx="${x + rr * Math.cos(a)}" cy="${300 + rr * Math.sin(a)}" r="6" fill="${INK}" opacity="0.5"/>`; } return g; };
      const layered = (x, r) => { let g = earth(x, 300, r); for (let i = 0; i < 50; i++) { const a = i * 2.4 + t * 0.6, rr = r * Math.pow((i + 0.5) / 50, 1.8) * 0.9; g += `<circle cx="${x + rr * Math.cos(a)}" cy="${300 + rr * Math.sin(a)}" r="6" fill="${INK}" opacity="0.6"/>`; } return g; };
      if (m === 'marble') s += marble(880 + 70 * Math.sin(t * 1.3), 240);
      else if (m === 'layered') s += layered(880 + 40 * Math.sin(t), 240);
      else s += marble(560, 200) + layered(1200, 200) + `<line x1="880" y1="${120 + 20 * Math.sin(t * 2)}" x2="880" y2="${480 - 20 * Math.sin(t * 2)}" stroke="#FFF" stroke-width="6" stroke-dasharray="14 10"/>`;
      const def = { both: 'marble or layers?', marble: 'even all the way', layered: 'denser inside' }[m];
      s += '</g>' + L1(380, 112, p.a || def, seg(tl, 0.6, 1.1), TE_OC);
      return out(p, s, tl, L, 'space');
    },
  };
})(MK);
