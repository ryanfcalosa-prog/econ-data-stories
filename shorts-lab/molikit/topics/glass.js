// Topic pack: glass. Wide scenes (1760 x 600): sand vs a pane, quartz grains scattering light, the melt,
// atoms freezing into a jumble, the electron ladder, the float bath, old panes, flaws and tension,
// tempering, shattering, ion exchange and strength bars.
//   templates: gs_sand, gs_trio, gs_grains, gs_melt, gs_atoms, gs_ladder, gs_float, gs_pane, gs_crack,
//              gs_temper, gs_shatter, gs_ion, gs_bars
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
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'living_room', stage: '', over: wide(L, s) + MK.title(L, p.title, seg(tl, 0.1, 0.45)) });
  const F = { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' };

  // --- shared drawings (gl prefix)
  const GL_BLUE = '#BFE6F2', GL_EDGE = '#4FA3BF', GL_HOT = '#FF7A1A';
  const glDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 167 + t * 110) % 1560), y = 120 + (i * 61) % 360 + 22 * Math.sin(t * 1.4 + i); g += `<circle cx="${x}" cy="${y}" r="${34 + 18 * rnd(i)}" fill="#FFFFFF" opacity="0.6"/>`; } return g; };
  // pane of glass seen face-on, with a moving shine
  const glPane = (x, y, w, h, t, o = {}) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="8" fill="${o.fill || GL_BLUE}" opacity="0.55" stroke="${GL_EDGE}" stroke-width="7"/><path d="M${-w / 2 + ((t * 120) % (w + 160)) - 80},${-h / 2 + 8} l-60,${h - 16}" stroke="#FFF" stroke-width="18" opacity="0.7" stroke-linecap="round"/></g>`;
  // a photon: dot with a short wavy tail, colour c, heading angle a
  const glPhoton = (x, y, a, c = '#FFD23F', r = 12) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-60,0 q7.5,-10 15,0 t15,0 t15,0 t15,0" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle r="${r}" fill="${c}" stroke="${INK}" stroke-width="3"/></g>`;
  const glAtom = (x, y, r, c, s = INK) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}" stroke="${s}" stroke-width="3"/>`;
  const glSand = (x, y, w, h, t) => { let g = `<path d="M${x - w / 2},${y} Q${x},${y - h * 2} ${x + w / 2},${y} Z" fill="${lg('#F3D9A4', '#D9B26A')}" stroke="#A9803A" stroke-width="6"/>`; for (let i = 0; i < 40; i++) { const u = rnd(i) - 0.5, v = rnd(i + 50); g += `<circle cx="${x + u * w * 0.8 * (1 - v * 0.6)}" cy="${y - 8 - v * h * 0.9}" r="${4 + 3 * rnd(i + 9)}" fill="#C29655"/>`; } return g; };
  const glTherm = (x, y, k, t) => `<g transform="translate(${x} ${y})"><rect x="-18" y="-200" width="36" height="210" rx="18" fill="#FFF" stroke="${INK}" stroke-width="6"/><circle cy="24" r="30" fill="#E0464E" stroke="${INK}" stroke-width="6"/><rect x="-8" y="${-180 * k - 4 * Math.sin(t * 4)}" width="16" height="${190 * k + 4 * Math.sin(t * 4) + 20}" rx="8" fill="#E0464E"/></g>`;

  // ================================================================ gs_sand
  T.gs_sand = {
    custom: true,
    desc: 'Glass: a lamp shines on a sand pile (light bounces off in all directions) and on a glass pane (light goes straight through to a lit screen).',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = glDrift(t) + `<g transform="translate(160 150)"><circle r="56" fill="${rg('#FFF6B0', '#FFD23F', '#F2A900')}" stroke="${INK}" stroke-width="6"/></g>`;
      s += `<rect x="60" y="470" width="1640" height="22" rx="11" fill="#C9B79A"/>`;
      s += glSand(560, 470, 520, 130, t);
      s += glPane(1200, 330, 60, 280, t) + `<rect x="1520" y="200" width="40" height="260" rx="10" fill="#EFE7DA" stroke="${INK}" stroke-width="5"/><ellipse cx="1520" cy="330" rx="16" ry="${60 + 10 * Math.sin(t * 5)}" fill="#FFE97A" opacity="${0.6 + 0.3 * Math.sin(t * 5)}"/>`;
      for (let i = 0; i < 9; i++) {
        const q = (t * 0.8 + i / 9) % 1;
        // to the sand: travel then scatter
        if (q < 0.5) s += glPhoton(lerp(220, 520, q / 0.5), lerp(180, 390, q / 0.5), 35);
        else { const a = -150 + 300 * rnd(i + Math.floor(t * 0.6 + i / 6) * 7), k = (q - 0.5) / 0.5; s += `<g opacity="${1 - k}">${glPhoton(520 + 220 * k * Math.cos(a * Math.PI / 180), 390 - 220 * k * Math.abs(Math.sin(a * Math.PI / 180)), a, '#FFD23F', 9)}</g>`; }
        // to the pane: straight through
        const q2 = (t * 0.8 + i / 9 + 0.05) % 1;
        s += glPhoton(lerp(220, 1500, q2), lerp(170, 330, Math.min(1, q2 * 1.6)), q2 < 0.62 ? 7 : 0);
      }
      s += lab(560, 505, p.a || 'sand: scattered', seg(tl, 0.6, 1.1), '#A9803A');
      s += lab(1250, 110, p.b || 'glass: straight through', seg(tl, 1.0, 1.5), GL_EDGE);
      return out(p, s, tl, L, 'outdoors');
    },
  };

  // ================================================================ gs_trio
  T.gs_trio = {
    custom: true,
    desc: 'Glass: three items in a row (a clear pane, a cracked pane, a phone) with labels; mode recap ticks each one.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', items: 'items' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3);
      let s = glDrift(t);
      I.forEach((it, i) => {
        const x = 330 + i * 550, k = eb(seg(tl, 0.2 + i * 0.35, 0.7 + i * 0.35)), y = 300 + 14 * Math.sin(t * 2 + i * 2);
        let g = '';
        if (i === 0) g = glPane(0, 0, 220, 260, t);
        else if (i === 1) g = glPane(0, 0, 220, 260, t + 1) + `<path d="M-20,-30 l-60,-90 M-20,-30 l90,-60 M-20,-30 l-30,150 M-20,-30 l100,90 M-20,-30 l-90,40" stroke="${INK}" stroke-width="5" fill="none"/>`;
        else g = `<rect x="-80" y="-140" width="160" height="290" rx="26" fill="#2E343C" stroke="${INK}" stroke-width="7"/><rect x="-64" y="-118" width="128" height="240" rx="12" fill="${GL_BLUE}"/><path d="M${-60 + ((t * 90) % 200)},-114 l-40,232" stroke="#FFF" stroke-width="14" opacity="0.7"/>`;
        s += `<g transform="translate(${x} ${y}) scale(${clamp(k)}) rotate(${3 * Math.sin(t * 1.6 + i)})">${g}</g>`;
        s += lab(x, 505, it.label, seg(tl, 0.5 + i * 0.35, 1.0 + i * 0.35), INK, 28);
        if (p.mode === 'recap') { const kc = seg(tl, 0.8 + i * 0.6, 1.1 + i * 0.6); if (kc > 0) s += `<g transform="translate(${x + 120} 150) scale(${eb(kc)})"><circle r="38" fill="#3BB273" stroke="${INK}" stroke-width="5"/><path d="M-16,0 l10,12 l20,-24" stroke="#FFF" stroke-width="9" fill="none" stroke-linecap="round"/></g>`; }
      });
      return out(p, s, tl, L);
    },
  };

  // ================================================================ gs_grains
  T.gs_grains = {
    custom: true,
    desc: 'Glass: a zoom circle of sand grains, each a little crystal with atoms in rows; light zigzags off the grain edges.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = glDrift(t) + glSand(260, 500, 320, 90, t) + `<path d="M330,420 L640,300" stroke="${INK}" stroke-width="5" stroke-dasharray="2 11"/>`;
      s += `<circle cx="1050" cy="310" r="250" fill="#FFF8EE" stroke="${INK}" stroke-width="7"/>`;
      const G = [[880, 220], [1050, 190], [1220, 240], [930, 370], [1110, 350], [1250, 400], [1000, 480]];
      G.forEach(([gx, gy], i) => {
        const r = 78, rot = i * 23 + 12 * Math.sin(t * 1.5 + i);
        let g = `<g transform="translate(${gx} ${gy}) rotate(${rot})"><polygon points="${[0, 1, 2, 3, 4, 5].map(j => `${(r * Math.cos(j * Math.PI / 3)).toFixed(1)},${(r * Math.sin(j * Math.PI / 3)).toFixed(1)}`).join(' ')}" fill="#F6E2B8" stroke="#A9803A" stroke-width="5"/>`;
        for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) < 4) g += glAtom(a * 22 + (b % 2) * 11, b * 19, (a + b) % 2 ? 6 : 8, (a + b) % 2 ? '#E0464E' : '#6A7480', 'none');
        s += g + '</g>';
      });
      const P = [[760, 160], [900, 260], [860, 380], [1020, 300], [1100, 430], [1230, 330], [1320, 220]];
      const q = (t * 0.6) % 1, seg6 = q * (P.length - 1), j = Math.floor(seg6), f = seg6 - j;
      let path = `M${P[0][0]},${P[0][1]}`; for (let i = 1; i <= j; i++) path += ` L${P[i][0]},${P[i][1]}`;
      const hx = lerp(P[j][0], P[j + 1][0], f), hy = lerp(P[j][1], P[j + 1][1], f);
      s += `<path d="${path} L${hx},${hy}" fill="none" stroke="#FFD23F" stroke-width="7" opacity="0.8"/>` + glPhoton(hx, hy, Math.atan2(P[j + 1][1] - P[j][1], P[j + 1][0] - P[j][0]) * 180 / Math.PI);
      for (let i = 1; i < P.length - 1; i++) if (i <= j) s += `<circle cx="${P[i][0]}" cy="${P[i][1]}" r="${10 + 6 * Math.sin(t * 6 + i)}" fill="#FFF" stroke="#FFD23F" stroke-width="4"/>`;
      s += lab(260, 140, p.a || 'quartz grains', seg(tl, 0.6, 1.1), '#A9803A');
      s += lab(1500, 505, p.b || 'edges scatter light', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ gs_melt
  T.gs_melt = {
    custom: true,
    desc: 'Glass: a furnace and crucible. mode mix: three hoppers drop sand, soda ash and limestone in; melt: sand alone glows in the crucible with a thermometer and the melting temperature (temp); lime: limestone pours into the orange melt; soda: white soda ash pours in.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', temp: 'text', items: 'items', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'mix', glow = 0.5 + 0.5 * Math.sin(t * 4);
      let s = glDrift(t) + `<rect x="420" y="250" width="620" height="290" rx="30" fill="#3E2A22" stroke="${INK}" stroke-width="8"/><rect x="450" y="280" width="560" height="230" rx="18" fill="${lg('#7A2E14', '#E2641E')}" opacity="${0.45 + 0.5 * glow}"/>`;
      const fill = m === 'mix' ? clamp(0.25 + ((t * 0.1) % 0.5)) : 0.8;
      s += `<path d="M560,330 L900,330 L860,500 L600,500 Z" fill="#9AA3AE" stroke="${INK}" stroke-width="7"/>`;
      let top = 500 - 165 * fill, wave = `M${595 - fill * 30},${top}`;
      for (let x = 595 - fill * 30; x <= 865 + fill * 30; x += 15) wave += ` L${x},${(top + 7 * Math.sin(x * 0.05 + t * 4)).toFixed(1)}`;
      const meltCol = m === 'mix' ? '#D9B26A' : lg('#FFD23F', GL_HOT);
      s += `<path d="${wave} L860,500 L600,500 Z" fill="${meltCol}" opacity="0.95"/>`;
      for (let i = 0; i < 10; i++) { const q = (t * 0.9 + i / 10) % 1; s += `<circle cx="${620 + i * 24}" cy="${490 - q * (490 - top)}" r="${8 + 10 * q}" fill="#FFE9A0" opacity="${1 - q}"/>`; }
      for (let i = 0; i < 5; i++) { const q = (t * 0.7 + i / 5) % 1; s += `<path d="M${520 + i * 100},${250 - q * 150} q16,-20 0,-40 q-16,-20 0,-40" fill="none" stroke="${GL_HOT}" stroke-width="8" stroke-linecap="round" opacity="${1 - q}"/>`; }
      const hop = m === 'mix' ? [['#D9B26A', 300], ['#FFFFFF', 730], ['#B9C2CC', 1160]] : m === 'lime' ? [['#B9C2CC', 730]] : m === 'soda' ? [['#FFFFFF', 730]] : [];
      hop.forEach(([c, x]) => {
        s += `<path d="M${x - 90},70 L${x + 90},70 L${x + 24},170 L${x - 24},170 Z" fill="${c}" stroke="${INK}" stroke-width="6"/>`;
        for (let i = 0; i < 10; i++) { const q = (t * 1.1 + i / 10) % 1, ex = lerp(x, 730, q) + 10 * Math.sin(i * 3 + t * 5), ey = lerp(175, top - 10, q); s += `<circle cx="${ex}" cy="${ey}" r="8" fill="${c}" stroke="${INK}" stroke-width="2"/>`; }
      });
      if (m === 'mix') (p.items || []).slice(0, 3).forEach((it, i) => { s += lab([300, 730, 1160][i], i === 1 ? 120 : 230, it.label, seg(tl, 0.5 + i * 0.4, 1.0 + i * 0.4), INK, 26); });
      if (m === 'melt') { s += glTherm(1220, 450, 0.4 + 0.5 * eio(seg(tl, 0.3, 1.8)), t); if (p.temp) s += big(1430, 210, p.temp, 76); }
      if (m !== 'mix') s += lab(1430, 330, p.a || '', seg(tl, 0.8, 1.3), INK) + lab(1430, 470, p.b || '', seg(tl, 1.3, 1.8), GL_HOT);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ gs_atoms
  T.gs_atoms = {
    custom: true,
    desc: 'Glass: silicon (grey) and oxygen (red) atoms. mode freeze: a jiggling liquid jumble slows and freezes as a thermometer drops; both: an ordered crystal (left) beside the jumbled glass (right), light bouncing off the crystal edges and passing through the glass.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'both';
      let s = glDrift(t);
      const net = (cx, cy, w, h, jig, ordered, seed) => {
        let g = '';
        for (let a = 0; a < 9; a++) for (let b = 0; b < 6; b++) {
          const i = a * 6 + b + seed, ox = ordered ? 0 : (rnd(i) - 0.5) * 40, oy = ordered ? 0 : (rnd(i + 99) - 0.5) * 40;
          const x = cx - w / 2 + 30 + a * (w - 60) / 8 + ox + jig * 14 * Math.sin(t * 7 + i), y = cy - h / 2 + 30 + b * (h - 60) / 5 + oy + jig * 14 * Math.cos(t * 6 + i * 1.7);
          g += glAtom(x, y, (a + b) % 2 ? 9 : 13, (a + b) % 2 ? '#E0464E' : '#6A7480', 'none');
        }
        return g;
      };
      if (m === 'freeze') {
        const k = eio(seg(tl, 0.3, Math.max(2, d * 0.75)));
        s += `<rect x="360" y="110" width="760" height="400" rx="24" fill="${lg('#FFE2B8', '#BFE6F2')}" stroke="${INK}" stroke-width="7" opacity="0.9"/>` + net(740, 310, 700, 360, 1 - k * 0.85, false, 3);
        s += glTherm(1280, 470, 0.9 - 0.7 * k, t);
        s += lab(1500, 200, p.a || 'cools fast', seg(tl, 0.6, 1.1), GL_EDGE) + lab(1500, 360, p.b || 'no time to line up', seg(tl, 1.2, 1.7), INK);
        return out(p, s, tl, L, 'micro');
      }
      s += `<rect x="120" y="120" width="660" height="370" rx="20" fill="#F6E2B8" stroke="#A9803A" stroke-width="6"/>` + net(450, 305, 620, 330, 0.15, true, 0);
      s += `<line x1="450" y1="120" x2="450" y2="490" stroke="#A9803A" stroke-width="6" stroke-dasharray="14 10"/>`;
      s += `<rect x="980" y="120" width="660" height="370" rx="20" fill="${GL_BLUE}" stroke="${GL_EDGE}" stroke-width="6"/>` + net(1310, 305, 620, 330, 0.15, false, 7);
      const q = (t * 0.5) % 1;
      s += q < 0.5 ? glPhoton(lerp(140, 440, q / 0.5), 300, 0) : glPhoton(lerp(440, 260, (q - 0.5) / 0.5), lerp(300, 150, (q - 0.5) / 0.5), -140);
      s += glPhoton(lerp(990, 1640, q), 300, 0);
      s += lab(450, 505, p.a || 'crystal: grains', seg(tl, 0.6, 1.1), '#A9803A') + lab(1310, 505, p.b || 'glass: no grains', seg(tl, 1.1, 1.6), GL_EDGE);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ gs_ladder
  T.gs_ladder = {
    custom: true,
    desc: 'Glass: an energy ladder for electrons with a wide gap. mode visible: red, green and blue light waves pass the ladder and leave; uv: a violet wave is swallowed and an electron leaps the gap.',
    fields: F,
    draw(p, tl, d, t, L) {
      const uv = p.mode === 'uv';
      let s = glDrift(t) + `<rect x="700" y="80" width="360" height="460" rx="20" fill="${GL_BLUE}" opacity="0.5" stroke="${GL_EDGE}" stroke-width="6"/>`;
      s += `<line x1="780" y1="90" x2="780" y2="530" stroke="${INK}" stroke-width="10"/><line x1="980" y1="90" x2="980" y2="530" stroke="${INK}" stroke-width="10"/>`;
      [500, 460, 420, 160].forEach((y, i) => { s += `<line x1="780" y1="${y}" x2="980" y2="${y}" stroke="${INK}" stroke-width="${i === 3 ? 10 : 8}"/>`; });
      s += `<path d="M1010,410 L1010,170" stroke="#D7301E" stroke-width="6" stroke-dasharray="12 10"/>`;
      const cyc = (t * 0.7) % 1, jump = uv ? Math.sin(clamp((cyc - 0.45) / 0.4) * Math.PI) : 0;
      [[820, 500], [880, 500], [940, 500], [820, 460], [880, 460], [940, 460], [850, 420], [910, 420]].forEach(([x, y], i) => {
        const yy = i === 7 ? lerp(y, 160, jump) : y + 3 * Math.sin(t * 5 + i);
        s += `<circle cx="${x}" cy="${yy - 14}" r="13" fill="#2F6FD9" stroke="${INK}" stroke-width="3"/>`;
      });
      const wave = (x0, y, len, c, amp, f) => { let g = `M${x0},${y}`; for (let x = 0; x <= len; x += 8) g += ` L${x0 + x},${(y + amp * Math.sin(x * f - t * 8)).toFixed(1)}`; return `<path d="${g}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`; };
      ['#E0464E', '#3BB273', '#2F6FD9'].forEach((c, i) => { const x = 60 + ((t * 260 + i * 330) % 1400); s += wave(x, 180 + i * 130, 260, c, 18, 0.05 - i * 0.008); });
      if (uv) { const x = 60 + clamp(cyc / 0.45) * 640; if (cyc < 0.5) s += wave(x, 300, 240, '#8A3FFC', 14, 0.12); s += `<circle cx="880" cy="${300}" r="${30 + 40 * jump}" fill="#8A3FFC" opacity="${0.4 * jump}"/>`; }
      s += lab(330, 505, p.a || (uv ? 'ultraviolet' : 'visible light'), seg(tl, 0.6, 1.1), uv ? '#8A3FFC' : INK);
      s += lab(1380, 300, p.b || 'big gap', seg(tl, 1.1, 1.6), '#D7301E');
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ gs_float
  T.gs_float = {
    custom: true,
    desc: 'Glass: side view of a float line: orange melt pours from a furnace onto a long bath of molten tin, spreads into a flat ribbon and cools to pale blue as it moves; optional year.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', year: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = glDrift(t) + `<rect x="80" y="170" width="260" height="300" rx="24" fill="#3E2A22" stroke="${INK}" stroke-width="8"/><rect x="110" y="200" width="200" height="120" rx="12" fill="${lg('#FFD23F', GL_HOT)}" opacity="${0.7 + 0.3 * Math.sin(t * 4)}"/>`;
      s += `<path d="M300,330 Q360,${340 + 8 * Math.sin(t * 3)} 380,400" stroke="${GL_HOT}" stroke-width="30" fill="none" stroke-linecap="round"/>`;
      s += `<rect x="340" y="410" width="1320" height="80" rx="16" fill="${lg('#E6EBF0', '#8C96A3')}" stroke="${INK}" stroke-width="7"/>`;
      for (let x = 360; x < 1640; x += 40) s += `<path d="M${x + ((t * 60) % 40)},${450 + 10 * Math.sin(x * 0.05 + t * 4)} q10,-8 20,0" stroke="#FFF" stroke-width="5" fill="none" opacity="0.8"/>`;
      for (let i = 0; i < 6; i++) { const q = (t * 0.8 + i / 6) % 1; s += `<path d="M${450 + i * 200},${380 - q * 170} q14,-18 0,-36 q-14,-18 0,-36" fill="none" stroke="${GL_HOT}" stroke-width="7" stroke-linecap="round" opacity="${(1 - q) * (1 - i / 7)}"/>`; }
      s += `<rect x="380" y="392" width="1260" height="22" rx="10" fill="${lg(GL_HOT, GL_BLUE, 1, 0)}" stroke="${INK}" stroke-width="4"/>`;
      for (let i = 0; i < 8; i++) { const x = 380 + ((t * 120 + i * 160) % 1260); s += `<rect x="${x}" y="396" width="40" height="14" rx="6" fill="#FFF" opacity="0.6"/>`; }
      for (let i = 0; i < 5; i++) { const x = 1300 + i * 70; s += `<circle cx="${x}" cy="380" r="16" fill="#5B6470" stroke="${INK}" stroke-width="4" transform="rotate(${t * 200} ${x} 380)"/><line x1="${x - 12}" y1="380" x2="${x + 12}" y2="380" stroke="#FFF" stroke-width="3" transform="rotate(${t * 200} ${x} 380)"/>`; }
      if (p.year) s += big(900, 240, p.year, 90, '#2F6FD9');
      s += lab(700, 505, p.a || 'molten tin', seg(tl, 0.6, 1.1), '#5B6470') + lab(1420, 300, p.b || 'flat sheet', seg(tl, 1.1, 1.6), GL_EDGE);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ gs_pane
  T.gs_pane = {
    custom: true,
    desc: 'Glass: old window panes. mode cyl: a blown glass cylinder unrolls into a wedge-shaped pane that turns thick edge down into a frame; clock: the uneven pane in its frame beside a clock whose hands spin while nothing sags.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = glDrift(t);
      const wedge = (x, y, rot, k = 1) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-90,-150 L90,-150 L110,150 L-110,150 Z" fill="${GL_BLUE}" opacity="0.7" stroke="${GL_EDGE}" stroke-width="6"/><path d="M-80,-120 L-90,120" stroke="#FFF" stroke-width="12" opacity="${0.6 * k}"/></g>`;
      if (p.mode === 'clock') {
        s += `<rect x="300" y="90" width="420" height="440" rx="14" fill="#8C5A30" stroke="${INK}" stroke-width="8"/><rect x="330" y="120" width="360" height="380" fill="#F2E2C6"/>` + wedge(510, 310, 0) + glPane(510, 310, 10, 10, t, { fill: 'none' });
        const hr = t * 400, mn = t * 2400, pend = 28 * Math.sin(t * 3.2);
        s += `<g transform="translate(1150 470) rotate(${pend})"><line x1="0" y1="0" x2="0" y2="-10" stroke="${INK}" stroke-width="6"/><circle cy="40" r="34" fill="#F2A900" stroke="${INK}" stroke-width="6"/></g>`;
        for (let i = 0; i < 8; i++) { const q = (t * 0.5 + i / 8) % 1; s += `<circle cx="${1360 + 60 * Math.sin(i)}" cy="${480 - q * 360}" r="${14 + 10 * q}" fill="#D9C4A0" opacity="${0.8 * (1 - q)}"/>`; }
        s += `<g transform="translate(1150 300)"><circle r="170" fill="#FFF" stroke="${INK}" stroke-width="8"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<line x1="0" y1="-150" x2="0" y2="-130" stroke="${INK}" stroke-width="6" transform="rotate(${i * 30})"/>`).join('')}<line x1="0" y1="0" x2="0" y2="-90" stroke="${INK}" stroke-width="12" stroke-linecap="round" transform="rotate(${hr})"/><line x1="0" y1="0" x2="0" y2="-140" stroke="#D7301E" stroke-width="7" stroke-linecap="round" transform="rotate(${mn})"/><circle r="12" fill="${INK}"/></g>`;
        s += lab(510, 505, p.a || 'thick edge down', seg(tl, 0.6, 1.1), GL_EDGE) + lab(1500, 505, p.b || 'still no sag', seg(tl, 1.1, 1.6), INK);
        return out(p, s, tl, L);
      }
      const cyc = (t * 0.45) % 1, u = eio(clamp(cyc / 0.45)), r = eio(clamp((cyc - 0.55) / 0.35));
      s += `<g transform="translate(360 300)"><ellipse rx="${110 * (1 - u) + 10}" ry="160" fill="${GL_BLUE}" opacity="0.6" stroke="${GL_EDGE}" stroke-width="6"/><rect x="${-110 * (1 - u) - 10}" y="-160" width="${220 * (1 - u) + 20}" height="320" fill="${GL_BLUE}" opacity="0.35"/></g>`;
      s += `<g opacity="${u}">${wedge(lerp(360, 850, u), 300, lerp(180, 0, r))}</g>`;
      s += `<rect x="1150" y="100" width="420" height="420" rx="14" fill="none" stroke="#8C5A30" stroke-width="18"/>`;
      if (r > 0.95) s += wedge(1360, 310, 0);
      for (let i = 0; i < 3; i++) s += `<path d="M${1000 + i * 30},${300 + 30 * Math.sin(t * 3 + i)} l40,0" stroke="${INK}" stroke-width="6" stroke-linecap="round" opacity="${0.4 + 0.3 * Math.sin(t * 4 + i)}"/>`;
      s += lab(360, 505, p.a || 'blown cylinder', seg(tl, 0.6, 1.1), GL_EDGE) + lab(1360, 505, p.b || 'thick edge down', seg(tl, 1.1, 1.6), '#8C5A30');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ gs_crack
  T.gs_crack = {
    custom: true,
    desc: 'Glass: a pane edge-on. mode flaw: a zoom shows tiny nicks on the surface; bend: the pane bends, its lower face stretches (red arrows) and a crack grows from a nick; ratio: two bars compare tension and compression.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'flaw';
      let s = glDrift(t);
      if (m === 'ratio') {
        const k = eo(seg(tl, 0.4, 1.6));
        s += `<line x1="300" y1="480" x2="1460" y2="480" stroke="${INK}" stroke-width="6"/>`;
        [[600, 0.18, '#D7301E', p.a || 'stretched'], [1160, 0.9, '#2F6FD9', p.b || 'squeezed']].forEach(([x, h, c, l], i) => {
          const hh = 340 * h * k + 6 * Math.sin(t * 3 + i);
          s += `<rect x="${x - 90}" y="${480 - hh}" width="180" height="${hh}" rx="12" fill="${c}" stroke="${INK}" stroke-width="5"/>` + lab(x, 505, l, seg(tl, 0.7 + i * 0.4, 1.2 + i * 0.4), c, 26);
          s += `<g transform="translate(${x} ${110 + 20 * Math.sin(t * 2 + i)})">${i ? `<path d="M-70,0 L-20,0 M70,0 L20,0" stroke="${c}" stroke-width="12" stroke-linecap="round"/><path d="M-34,-16 L-18,0 L-34,16 M34,-16 L18,0 L34,16" stroke="${c}" stroke-width="10" fill="none"/>` : `<path d="M-20,0 L-80,0 M20,0 L80,0" stroke="${c}" stroke-width="12" stroke-linecap="round"/><path d="M-64,-16 L-82,0 L-64,16 M64,-16 L82,0 L64,16" stroke="${c}" stroke-width="10" fill="none"/>`}</g>`;
        });
        s += small(880, 300, 'breaking load', 30);
        return out(p, s, tl, L);
      }
      const bend = m === 'bend' ? 40 + 30 * Math.sin(t * 2.2) : 16 * Math.sin(t * 2);
      s += `<path d="M120,${280} Q880,${280 + bend * 2} 1640,280 L1640,340 Q880,${340 + bend * 2} 120,340 Z" fill="${GL_BLUE}" stroke="${GL_EDGE}" stroke-width="6"/>`;
      for (let i = 0; i < 9; i++) { const x = 240 + i * 160, yb = 340 + (bend * 2) * (1 - Math.pow((x - 880) / 760, 2)); s += `<path d="M${x - 8},${yb} l8,-${10 + 4 * rnd(i)} l8,${10 + 4 * rnd(i)}" fill="#FFF" stroke="${INK}" stroke-width="3"/>`; }
      if (m === 'bend') {
        const yb = 340 + bend * 2, gr = 30 + 30 * clamp((bend - 20) / 50);
        s += `<path d="M880,${yb} L${870 + 10 * Math.sin(t)},${yb - gr} L885,${yb - gr * 1.6}" stroke="#D7301E" stroke-width="5" fill="none"/>`;
        for (let i = 0; i < 2; i++) s += `<path d="M${700 + i * 360},${yb + 50} l${i ? 80 : -80},0" stroke="#D7301E" stroke-width="12" stroke-linecap="round"/><path d="M${i ? 1140 : 560},${yb + 38} l${i ? 22 : -22},12 l${i ? -22 : 22},12" stroke="#D7301E" stroke-width="9" fill="none"/>`;
        s += `<path d="M880,120 L880,${220 + bend}" stroke="${INK}" stroke-width="10"/><path d="M860,${200 + bend} L880,${236 + bend} L900,${200 + bend}" fill="${INK}"/>`;
      } else {
        s += `<circle cx="1180" cy="330" r="150" fill="#FFF8EE" stroke="${INK}" stroke-width="6"/><path d="M1040,360 L1320,360" stroke="${GL_EDGE}" stroke-width="8"/>`;
        s += `<ellipse cx="${1180 + 110 * Math.sin(t * 1.8)}" cy="330" rx="40" ry="120" fill="#FFF6C8" opacity="0.6"/>`;
        for (let i = 0; i < 4; i++) { const x = 1080 + i * 60, dpt = 18 + 12 * Math.sin(t * 3 + i); s += `<path d="M${x - 12},360 l12,${-dpt} l12,${dpt}" fill="#FFF" stroke="#D7301E" stroke-width="4"/>`; }
        s += `<path d="M900,${340} L1040,${330}" stroke="${INK}" stroke-width="5" stroke-dasharray="2 11"/>`;
      }
      s += lab(420, 140, p.a || 'surface flaws', seg(tl, 0.6, 1.1), '#D7301E') + lab(1440, 505, p.b || '', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ gs_temper
  T.gs_temper = {
    custom: true,
    desc: 'Glass: mode quench: a hot pane rolls out of an oven between rows of air nozzles that blast it; stress: a cross-section with squeezed blue skins (arrows in) and a stretched red core (arrows out).',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = glDrift(t);
      if (p.mode === 'stress') {
        const pulse = 0.5 + 0.5 * Math.sin(t * 3), k = eo(seg(tl, 0.3, 1.2)), sweep = 200 + ((t * 300) % 1360);
        s += `<rect x="200" y="160" width="1360" height="70" fill="#7FB8F0" stroke="${INK}" stroke-width="5"/><rect x="200" y="230" width="1360" height="140" fill="#F7A49A" stroke="${INK}" stroke-width="5"/><rect x="200" y="370" width="1360" height="70" fill="#7FB8F0" stroke="${INK}" stroke-width="5"/>`;
        for (let i = 0; i < 7; i++) {
          const x = 290 + i * 195, a = 30 * pulse * k;
          s += `<path d="M${x - 44 - a},195 l30,0 M${x + 44 + a},195 l-30,0 M${x - 44 - a},405 l30,0 M${x + 44 + a},405 l-30,0" stroke="#1E4E9A" stroke-width="9" stroke-linecap="round"/>`;
          s += `<path d="M${x - 10},300 l${-30 - a},0 M${x + 10},300 l${30 + a},0" stroke="#B3261E" stroke-width="9" stroke-linecap="round"/><path d="M${x - 28 - a},288 l-14,12 l14,12 M${x + 28 + a},288 l14,12 l-14,12" stroke="#B3261E" stroke-width="7" fill="none"/>`;
        }
        s += `<rect x="${sweep - 70}" y="160" width="140" height="280" fill="#FFF" opacity="0.5"/>`;
        s += lab(420, 110, p.a || 'skin: squeezed', seg(tl, 0.6, 1.1), '#1E4E9A') + lab(1340, 500, p.b || 'core: stretched', seg(tl, 1.1, 1.6), '#B3261E');
        return out(p, s, tl, L, 'lab');
      }
      const px = 300 + ((t * 140) % 1000), hot = clamp((px - 300) / 900);
      s += `<rect x="60" y="180" width="320" height="280" rx="24" fill="#3E2A22" stroke="${INK}" stroke-width="8"/><rect x="90" y="210" width="260" height="220" rx="12" fill="${lg('#7A2E14', '#E2641E')}" opacity="${0.6 + 0.3 * Math.sin(t * 4)}"/>`;
      s += `<rect x="${px - 150}" y="314" width="300" height="22" rx="8" fill="${hot < 0.35 ? GL_HOT : GL_BLUE}" stroke="${INK}" stroke-width="4"/>`;
      for (let i = 0; i < 12; i++) s += `<circle cx="${420 + i * 105}" cy="350" r="14" fill="#5B6470" stroke="${INK}" stroke-width="3"/>`;
      for (let i = 0; i < 6; i++) {
        const x = 820 + i * 150;
        s += `<rect x="${x - 26}" y="150" width="52" height="50" rx="8" fill="#5B6470" stroke="${INK}" stroke-width="5"/><rect x="${x - 26}" y="470" width="52" height="50" rx="8" fill="#5B6470" stroke="${INK}" stroke-width="5"/>`;
        for (let j = 0; j < 3; j++) { const q = (t * 2 + j / 3 + i * 0.1) % 1; s += `<path d="M${x + 14 * Math.sin(j * 2 + t * 6)},${205 + q * 95} l0,18 M${x + 14 * Math.sin(j * 2 + t * 6)},${465 - q * 95} l0,-18" stroke="#2F6FD9" stroke-width="7" stroke-linecap="round" opacity="${1 - q}"/>`; }
      }
      s += lab(220, 520, p.a || 'oven', seg(tl, 0.6, 1.1), GL_HOT) + lab(1200, 100, p.b || 'air blast', seg(tl, 1.1, 1.6), '#2F6FD9');
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ gs_shatter
  T.gs_shatter = {
    custom: true,
    desc: 'Glass: a ball hits two panes on a loop; the ordinary pane (left) splits into long sharp shards, the tempered pane (right) into many small pieces.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cyc = (t * 0.4) % 1, hit = clamp((cyc - 0.3) / 0.15), fall = clamp((cyc - 0.45) / 0.45);
      let s = glDrift(t);
      [[480, 0], [1280, 1]].forEach(([x, temp]) => {
        const bx = lerp(x - 500, x, clamp(cyc / 0.3));
        if (hit < 1) s += glPane(x, 300, 360, 340, t) + `<circle cx="${bx}" cy="${300 - 120 * Math.sin(clamp(cyc / 0.3) * Math.PI)}" r="30" fill="#D7301E" stroke="${INK}" stroke-width="5"/>`;
        if (hit > 0) {
          if (!temp) for (let i = 0; i < 7; i++) { const a = i * 51 + 10, r1 = 200, dx = Math.cos(a * Math.PI / 180), dy = Math.sin(a * Math.PI / 180); s += `<path d="M${x},300 L${x + r1 * dx + 30 * fall * dx},${300 + r1 * dy * 0.85 + 160 * fall * fall} L${x + r1 * Math.cos((a + 40) * Math.PI / 180)},${300 + r1 * 0.85 * Math.sin((a + 40) * Math.PI / 180) + 160 * fall * fall} Z" fill="${GL_BLUE}" stroke="${GL_EDGE}" stroke-width="4" opacity="${0.85 * (1 - fall * 0.6)}"/>`; }
          else for (let a = 0; a < 9; a++) for (let b = 0; b < 8; b++) { const cx = x - 160 + a * 40, cy = 150 + b * 42, i = a * 8 + b; s += `<rect x="${cx + 30 * fall * (rnd(i) - 0.5)}" y="${cy + 180 * fall * fall * (0.6 + rnd(i + 3))}" width="34" height="36" rx="5" fill="${GL_BLUE}" stroke="${GL_EDGE}" stroke-width="3" transform="rotate(${90 * fall * (rnd(i + 7) - 0.5)} ${cx + 17} ${cy + 18})"/>`; }
        }
      });
      s += lab(480, 505, p.a || 'ordinary: shards', seg(tl, 0.6, 1.1), INK) + lab(1280, 505, p.b || 'tempered: small bits', seg(tl, 1.1, 1.6), GL_EDGE);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ gs_ion
  T.gs_ion = {
    custom: true,
    desc: 'Glass: mode bath: a glass sheet hangs in a tank of molten salt; swap: in a zoom, small sodium ions leave the surface and bigger potassium ions take their seats; squeeze: the crowded surface layer pushes back with arrows.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'swap';
      let s = glDrift(t);
      if (m === 'bath') {
        const dip = eio(seg(tl, 0.2, 1.4));
        s += `<rect x="460" y="260" width="840" height="270" rx="20" fill="#F5C542" opacity="0.85" stroke="${INK}" stroke-width="8"/>`;
        for (let i = 0; i < 10; i++) { const q = (t * 1.0 + i / 10) % 1; s += `<circle cx="${500 + i * 80}" cy="${510 - q * 230}" r="${10 + 10 * q}" fill="#FFF3C0" opacity="${1 - q}"/>`; }
        const bobY = 30 * Math.sin(t * 2.2);
        for (let x = 470; x < 1290; x += 40) s += `<path d="M${x + ((t * 50) % 40)},${275 + 8 * Math.sin(x * 0.04 + t * 4)} q10,-8 20,0" stroke="#FFF" stroke-width="5" fill="none"/>`;
        s += `<line x1="880" y1="60" x2="880" y2="${100 + 160 * dip + bobY}" stroke="${INK}" stroke-width="6"/>` + `<g transform="translate(880 ${250 + 160 * dip + bobY}) rotate(${6 * Math.sin(t * 2)})">${glPane(0, 0, 300, 160, t)}</g>`;
        s += lab(1500, 300, p.a || 'molten salt', seg(tl, 0.6, 1.1), '#B07A00') + lab(260, 200, p.b || '', seg(tl, 1.1, 1.6), GL_EDGE);
        return out(p, s, tl, L, 'lab');
      }
      s += `<rect x="160" y="300" width="1440" height="230" fill="${GL_BLUE}" stroke="${GL_EDGE}" stroke-width="6"/><rect x="160" y="110" width="1440" height="190" fill="#F5C542" opacity="0.5"/>`;
      for (let a = 0; a < 24; a++) for (let b = 0; b < 3; b++) { const x = 200 + a * 60, y = 360 + b * 60; if (b) s += glAtom(x, y + 3 * Math.sin(t * 3 + a), 9, '#6A7480', 'none'); }
      for (let a = 0; a < 24; a++) {
        const x = 200 + a * 60, ph = ((t * 0.25 + rnd(a) * 0.7) % 1), out1 = clamp(ph / 0.4), in1 = clamp((ph - 0.4) / 0.4), sq = m === 'squeeze';
        if (sq) s += glAtom(x, 330, 24 + 2 * Math.sin(t * 4 + a), '#8A3FFC');
        else {
          if (out1 < 1) s += glAtom(x + 10 * out1, lerp(330, 150, out1), 13, '#FF8A1F');
          s += glAtom(x - 10 * (1 - in1), lerp(140, 330, in1), 23, '#8A3FFC');
        }
      }
      if (m === 'squeeze') for (let i = 0; i < 6; i++) { const x = 300 + i * 240, a = 10 * Math.sin(t * 3); s += `<path d="M${x - 70 - a},330 l40,0 M${x + 70 + a},330 l-40,0" stroke="#1E4E9A" stroke-width="10" stroke-linecap="round"/>`; }
      s += lab(420, 160, p.a || 'sodium out', seg(tl, 0.6, 1.1), '#FF8A1F') + lab(1340, 160, p.b || 'potassium in', seg(tl, 1.1, 1.6), '#8A3FFC');
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ gs_bars
  T.gs_bars = {
    custom: true,
    desc: 'Glass: strength bars (items: label, val) grow side by side while a small hammer taps a pane above each bar.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', a: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3), n = Math.max(1, I.length), mx = Math.max(1, ...I.map(it => Number(it.val ?? 1)));
      let s = glDrift(t) + `<line x1="240" y1="490" x2="1280" y2="490" stroke="${INK}" stroke-width="6"/>`;
      I.forEach((it, i) => {
        const x = 260 + (i + 0.5) * (1000 / n), k = eo(seg(tl, 0.4 + i * 0.5, 1.4 + i * 0.5)), h = 300 * Number(it.val ?? 1) / mx * k;
        s += `<rect x="${x - 80}" y="${490 - h - 8 * Math.abs(Math.sin(t * 3 + i))}" width="160" height="${h + 8 * Math.abs(Math.sin(t * 3 + i))}" rx="12" fill="${i ? GL_EDGE : '#9AA3AE'}" stroke="${INK}" stroke-width="5"/>`;
        s += `<g transform="translate(${x + 60} ${150 - 0}) rotate(${-30 + 30 * Math.abs(Math.sin(t * 3 + i))})"><rect x="-6" y="-80" width="12" height="80" fill="#8C5A30"/><rect x="-26" y="-100" width="52" height="28" rx="6" fill="#5B6470" stroke="${INK}" stroke-width="4"/></g>`;
        if (k > 0.6) s += small(x, 480 - h, `${it.val}×`, 34);
        s += lab(x, 515, it.label, seg(tl, 0.7 + i * 0.5, 1.2 + i * 0.5), INK, 26);
      });
      s += lab(1490, 300, p.a || 'strength', seg(tl, 1.2, 1.7), GL_EDGE);
      return out(p, s, tl, L);
    },
  };
})(MK);
