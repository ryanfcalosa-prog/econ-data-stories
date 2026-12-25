// Topic pack: non-stick pan. Wide scenes (1760 x 600): steel vs non-stick pans, proteins gripping metal,
// the 1938 cylinder, the fluorine-wrapped chain, gecko grip bars, grit blasting, primer and coats, the bake,
// scratches, the heat ladder and the case board.
//   templates: ns_slide, ns_case, ns_stick, ns_lab, ns_chain, ns_bounce, ns_gecko, ns_blast, ns_layers,
//              ns_bake, ns_scratch, ns_heat
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, bob, rnd, esc, rg, lg } = MK;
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
  const lab = (x, y, text, k = 1, col = INK, size = 34) => {
    if (k <= 0 || !text || !String(text).trim()) return '';
    const w = 44 + MK.textW(text, size, 800) * 0.92;
    return `<g transform="translate(${x} ${y}) scale(${eb(clamp(k))})" filter="url(#soft)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 2}" rx="${size}" fill="#FFF" stroke="${col}" stroke-width="5"/><text y="${size * 0.36}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  };
  const lead = (x0, y0, x1, y1, k) => k <= 0 || MK.CLEAN ? '' : `<path d="M${x0},${y0} L${lerp(x0, x1, clamp(k))},${lerp(y0, y1, clamp(k))}" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11"/><circle cx="${x1}" cy="${y1}" r="${9 * clamp(k * 2 - 1)}" fill="#FFF" stroke="${INK}" stroke-width="4"/>`;
  const big = (x, y, text, size = 96, col = '#FF8A1F') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" stroke="${INK}" stroke-width="${size / 9}" paint-order="stroke" data-k="widget">${esc(text)}</text>`;
  const small = (x, y, text, size = 32, col = '#5B4A40') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const T = MK.TEMPLATES;
  const titleOver = (p, tl, L) => MK.title(L, p.title, seg(tl, 0.1, 0.45));
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) });

  // --- shared drawings (ns prefix: every pack shares one page)
  const NS_TEAL = '#1FA58F', NS_STEEL = ['#E6EBF0', '#8C96A3'], NS_HEAT = '#FF6A2A';
  const nsFlame = (x, y, s, t, i = 0) => `<path transform="translate(${x} ${y}) scale(${s * (1 + 0.14 * Math.sin(t * 11 + i * 1.7))} ${s * (1 + 0.2 * Math.sin(t * 9 + i))})" d="M0,0 C-16,-18 -8,-40 0,-58 C8,-40 16,-18 0,0 Z" fill="${rg('#FFE27A', '#FF8A1F', '#D7301E', 0.5, 0.7)}" stroke="#8C2A10" stroke-width="3"/>`;
  const nsBurner = (x, y, w, t, f = 1) => {
    let s = `<rect x="${x - w / 2}" y="${y}" width="${w}" height="34" rx="10" fill="#3E4650" stroke="${INK}" stroke-width="6"/>`;
    for (let i = 0; i < 5; i++) s += nsFlame(x - w * 0.3 + i * w * 0.15, y + 2, 0.75 * f, t, i);
    return s;
  };
  // frying pan, side view; (x, y) = middle of the pan floor; tilt in degrees; coat = teal lining
  function nsPan(x, y, w, tilt, o = {}) {
    const h = 54, bodyF = o.coat ? lg('#4A4F57', '#23272D') : lg(NS_STEEL[0], NS_STEEL[1]);
    let g = `<g transform="translate(${x} ${y}) rotate(${tilt})">`;
    g += `<rect x="${w / 2 - 6}" y="${-h + 8}" width="${w * 0.42}" height="22" rx="11" fill="#2E343C" stroke="${INK}" stroke-width="6" transform="rotate(-8 ${w / 2} ${-h + 18})"/>`;
    g += `<path d="M${-w / 2},${-h} L${w / 2},${-h} L${w / 2 - 34},0 L${-w / 2 + 34},0 Z" fill="${bodyF}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    if (o.coat) g += `<path d="M${-w / 2 + 12},${-h + 6} L${w / 2 - 12},${-h + 6}" stroke="${NS_TEAL}" stroke-width="9" stroke-linecap="round"/>`;
    return g + (o.inner || '') + '</g>';
  }
  // fried egg seen from the side-ish: white blob + yolk; (x, y) = bottom centre
  const nsEgg = (x, y, s, t, i = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80,0 C-90,-22 -50,-34 -10,-30 C30,-40 88,-26 80,0 Z" fill="#FFFDF5" stroke="#C9B98F" stroke-width="5"/><ellipse cx="${6 + 2 * Math.sin(t * 3 + i)}" cy="-30" rx="30" ry="${20 + 1.5 * Math.sin(t * 4 + i)}" fill="${rg('#FFE38A', '#FFB81F', '#E08A00')}" stroke="#C77A00" stroke-width="5"/></g>`;
  // jagged metal cross-section between x0 and x1, top near y; amp = roughness in px
  const nsProf = (x, amp) => amp * (0.55 * Math.sin(x * 0.045) + 0.3 * Math.sin(x * 0.13 + 1.3) + 0.25 * (rnd(Math.floor(x / 18)) - 0.5));
  function nsMetal(x0, x1, y, amp, col = '#9AA3AE', bottom = 540) {
    let d = `M${x0},${bottom} L${x0},${y + nsProf(x0, amp)}`;
    for (let x = x0 + 9; x <= x1; x += 9) d += ` L${x},${(y + nsProf(x, amp)).toFixed(1)}`;
    return `<path d="${d} L${x1},${bottom} Z" fill="${lg('#C9CFD8', col)}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  }
  // a protein strand: k = 0 folded coil, 1 unravelled wave; (x, y) = left end
  function nsProtein(x, y, len, k, t, i, col = '#E0A23A') {
    let d = '';
    for (let j = 0; j <= 24; j++) {
      const u = j / 24, coilA = u * Math.PI * 6, r = 22;
      const cx = x + lerp(len * 0.5 + r * Math.cos(coilA) * (1 - u * 0.3), u * len, k);
      const cy = y + lerp(r * Math.sin(coilA), 16 * Math.sin(u * 9 + t * 4 + i), k);
      d += (j ? ' L' : 'M') + cx.toFixed(1) + ',' + cy.toFixed(1);
    }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // PTFE chain: carbon zigzag with two fluorines per carbon, scrolling and twisting with time
  function nsChain(x0, x1, y, t, o = {}) {
    let back = '', mid = '', front = '';
    const step = 70, scroll = (t * (o.speed ?? 36)) % (step * 2);
    const pts = [];
    for (let i = -2; i < (x1 - x0) / step + 3; i++) {
      const x = x0 + i * step - scroll;
      if (x < x0 - 10 || x > x1 + 10) continue;
      const n = i + Math.floor((t * (o.speed ?? 36)) / (step * 2)) * 2;
      pts.push([x, y + (n % 2 === 0 ? 24 : -24), n]);
    }
    for (let j = 1; j < pts.length; j++) mid += `<line x1="${pts[j - 1][0]}" y1="${pts[j - 1][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`;
    for (const [x, yy, n] of pts) {
      mid += `<circle cx="${x}" cy="${yy}" r="22" fill="${rg('#8C949E', '#4A515A', '#23272D')}" stroke="${INK}" stroke-width="5"/>`;
      for (const sgn of [1, -1]) {
        const a = n * 0.9 + t * 0.9 + (sgn > 0 ? 0 : Math.PI), dy = 62 * Math.cos(a), depth = Math.sin(a), r = 26 + 6 * depth;
        const atom = `<line x1="${x}" y1="${yy}" x2="${x + 10 * depth}" y2="${yy + dy}" stroke="${INK}" stroke-width="6"/><circle cx="${x + 10 * depth}" cy="${yy + dy}" r="${r}" fill="${rg('#E9FFD2', '#A8E68A', '#5FAE45')}" stroke="#3E7A2F" stroke-width="5"/>`;
        if (depth > 0) front += atom; else back += atom;
      }
    }
    return back + mid + front;
  }

  // drifting background puffs: slow, constant motion behind every scene so nothing ever freezes
  const nsDrift = (t, n = 8, col = '#FFFFFF') => {
    let g = '';
    for (let i = 0; i < n; i++) { const x = 100 + ((i * 197 + t * 80) % 1560), y = 110 + (i * 53) % 380 + 18 * Math.sin(t * 1.3 + i); g += `<circle cx="${x}" cy="${y}" r="${30 + 14 * rnd(i)}" fill="${col}" opacity="0.6"/>`; }
    return g;
  };

  // ================================================================ ns_slide
  T.ns_slide = {
    custom: true,
    desc: 'Non-stick: pans rock on burners; on steel the egg stays put, on the non-stick pan it slides (mode both or one).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const tilt = 9 * Math.sin(t * 1.7), ent = eo(seg(tl, 0, 0.8));
      let s = nsDrift(t);
      if (p.mode === 'one') {
        const slide = 230 * Math.sin(t * 1.7 - 1.1);
        s += nsBurner(880, 500, 520, t, 1.1);
        s += nsPan(880, 450 + 60 * (1 - ent), 760, tilt, { coat: true, inner: nsEgg(slide, -60, 1.3, t) });
        for (let i = 0; i < 3; i++) { const q = (t * 0.7 + i / 3) % 1; s += `<path d="M${780 + i * 100},${360 - q * 160} q-14,-20 0,-40 q14,-20 0,-40" fill="none" stroke="#FFF" stroke-width="8" stroke-linecap="round" opacity="${0.8 * (1 - q)}"/>`; }
        s += lab(880, 110, p.a || 'slides freely', seg(tl, 0.8, 1.3), NS_TEAL, 32);
        return out(p, s, tl, L);
      }
      const slide = 120 * Math.sin(t * 1.7 - 1.1);
      s += nsBurner(460, 500, 380, t) + nsBurner(1300, 500, 380, t);
      s += nsPan(460, 450 + 60 * (1 - ent), 520, tilt, { inner: nsEgg(0, -56, 1, t) + `<path d="M-60,-52 l-12,10 M-20,-50 l-10,12 M30,-52 l-10,12" stroke="#B45309" stroke-width="5" stroke-linecap="round"/>` });
      s += nsPan(1300, 450 + 60 * (1 - ent), 520, tilt, { coat: true, inner: nsEgg(slide, -60, 1, t, 2) });
      s += lab(460, 110, p.a || 'steel', seg(tl, 0.6, 1.1), INK, 32) + lab(1300, 110, p.b || 'non-stick', seg(tl, 0.9, 1.4), NS_TEAL, 32);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ns_case
  T.ns_case = {
    custom: true,
    desc: 'Non-stick: detective board with case folders (items) joined by red string; mode solved stamps each SOLVED. A desk lamp sweeps the board.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', mode: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items && p.items.length ? p.items : [{ label: 'Case one' }, { label: 'Case two' }]).slice(0, 3);
      const n = I.length, xs = I.map((_, i) => 300 + (i + 0.5) * (1160 / n));
      let s = nsDrift(t) + `<rect x="160" y="80" width="1440" height="460" rx="24" fill="${lg('#C9925E', '#A8723F')}" stroke="${INK}" stroke-width="8"/>`;
      for (let i = 0; i < 40; i++) s += `<circle cx="${200 + rnd(i) * 1360}" cy="${110 + rnd(i + 99) * 400}" r="4" fill="#8C5A30" opacity="0.5"/>`;
      for (let i = 1; i < n; i++) {
        const sag = 40 + 12 * Math.sin(t * 2 + i);
        s += `<path d="M${xs[i - 1]},170 Q${(xs[i - 1] + xs[i]) / 2},${170 + sag} ${xs[i]},170" fill="none" stroke="#D7301E" stroke-width="6"/>`;
      }
      I.forEach((it, i) => {
        const x = xs[i], k = eb(seg(tl, 0.3 + i * 0.3, 0.8 + i * 0.3)), sw = 4 * Math.sin(t * 2 + i);
        s += `<g transform="translate(${x} 330) rotate(${sw}) scale(${clamp(k)})"><rect x="-190" y="-150" width="380" height="270" rx="12" fill="#F2D9A0" stroke="${INK}" stroke-width="6"/><rect x="-190" y="-178" width="150" height="40" rx="10" fill="#E8C985" stroke="${INK}" stroke-width="6"/><line x1="-150" y1="-60" x2="150" y2="-60" stroke="#B89A5E" stroke-width="6"/><line x1="-150" y1="-10" x2="110" y2="-10" stroke="#B89A5E" stroke-width="6"/></g>`;
        s += `<circle cx="${x}" cy="170" r="14" fill="#D7301E" stroke="${INK}" stroke-width="4"/>`;
        s += lab(x, 440, it.label, seg(tl, 0.7 + i * 0.3, 1.2 + i * 0.3), INK, 30);
        if (p.mode === 'solved') {
          const ks = seg(tl, 1.2 + i * 0.6, 1.5 + i * 0.6);
          if (ks > 0) s += `<g transform="translate(${x} 320) rotate(-12) scale(${lerp(2, 1, eo(ks))})" opacity="${ks}"><rect x="-150" y="-50" width="300" height="80" rx="10" fill="none" stroke="#D7301E" stroke-width="8"/>${big(0, 14, 'SOLVED', 56, '#D7301E')}</g>`;
        }
      });
      // swinging lamp light
      const lx = 880 + 560 * Math.sin(t * 1.3);
      s += `<ellipse cx="${lx}" cy="330" rx="240" ry="200" fill="#FFF6C8" opacity="0.5"/>`;
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ ns_stick
  T.ns_stick = {
    custom: true,
    desc: 'Non-stick: a steel pan with a stuck egg and a scraping spatula, plus a zoomed window where proteins unravel and bond to the metal (mode fold, bond, pits, fat).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'bond', k = m === 'fold' ? 0 : eio(seg(tl, 0.4, Math.min(2.6, d * 0.5)));
      let s = nsDrift(t) + nsBurner(330, 496, 340, t) + nsPan(330, 446, 460, 0, { inner: nsEgg(0, -56, 1.05, t) });
      const sx = 45 * Math.sin(t * 5);
      s += `<g transform="translate(${470 + sx} 300) rotate(${-38 + 4 * Math.sin(t * 5)})"><rect x="-8" y="0" width="16" height="170" rx="6" fill="#5B6470" stroke="${INK}" stroke-width="5"/><rect x="-40" y="160" width="80" height="34" rx="6" fill="#C9CFD8" stroke="${INK}" stroke-width="5"/></g>`;
      // zoom window
      s += `<rect x="760" y="80" width="900" height="420" rx="30" fill="#FFF8EE" stroke="${INK}" stroke-width="7"/>`;
      s += lead(520, 410, 760, 300, seg(tl, 0.2, 0.7));
      const amp = m === 'pits' ? 34 : 18, top = 420;
      s += nsMetal(790, 1630, top, amp, '#7E8792', 486);
      for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6) % 1; s += `<path d="M${820 + i * 140},${470 - q * 160} q14,-16 0,-32 q-14,-16 0,-32" fill="none" stroke="${NS_HEAT}" stroke-width="7" stroke-linecap="round" opacity="${0.7 * (1 - q)}"/>`; }
      if (m === 'fat') {
        let wave = `M790,${top - 46}`;
        for (let x = 790; x <= 1630; x += 20) wave += ` L${x},${(top - 50 + 14 * Math.sin(x * 0.03 + t * 4)).toFixed(1)}`;
        s += `<path d="${wave} L1630,${top + 10} L790,${top + 10} Z" fill="#F5C542" opacity="0.8"/>`;
        for (let i = 0; i < 5; i++) { const x = 840 + i * 150 + 70 * Math.sin(t * 1.8 + i); s += nsProtein(x, 290 + 18 * Math.sin(t * 2.4 + i), 110, 0.6, t, i); }
      } else {
        for (let i = 0; i < 5; i++) {
          const x = 830 + i * 160, yb = top + nsProf(x + 60, amp) - 30, drift = m === 'fold' ? 50 * Math.sin(t * 2.2 + i) : 0;
          s += nsProtein(x + drift, lerp(240, yb, k) + (m === 'fold' ? 20 * Math.sin(t * 2.6 + i * 1.3) : 0), 110, k, t, i);
          if (k > 0.9) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 6 + i);
            for (let j = 0; j < 3; j++) { const bx = x + 18 + j * 38, by = top + nsProf(bx, amp); s += `<line x1="${bx}" y1="${lerp(240, yb, k) + 8}" x2="${bx}" y2="${by - 4}" stroke="${NS_HEAT}" stroke-width="${3 + 3 * pulse}" stroke-linecap="round"/><circle cx="${bx}" cy="${by - 4}" r="${5 + 4 * pulse}" fill="#FFD23F" stroke="${INK}" stroke-width="2"/>`; }
          }
        }
      }
      s += lab(1000, 140, p.a || (m === 'fat' ? 'fat layer' : 'proteins unravel'), seg(tl, 0.8, 1.3), '#B45309', 30);
      s += lab(1420, 140, p.b || (m === 'fat' ? 'fewer bonds' : 'bonds to the metal'), seg(tl, 1.4, 1.9), INK, 30);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ns_lab
  T.ns_lab = {
    custom: true,
    desc: 'Non-stick: 1938 lab (mode weigh: open valve, nothing comes out, scale holds; open: cylinder cut open, white flakes pour; seal: valve with a white seal and gas flowing; pan: spraying a pan).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', year: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'weigh';
      let s = nsDrift(t);
      if (m === 'open') {
        const k = eio(seg(tl, 0.3, 1.4));
        s += `<rect x="260" y="380" width="760" height="110" rx="55" fill="${lg('#9FB0C0', '#56616E')}" stroke="${INK}" stroke-width="7"/>`;
        s += `<g transform="translate(260 380) rotate(${-26 * k - 5 * k * Math.sin(t * 2.2)})"><rect x="0" y="-70" width="760" height="70" rx="35" fill="${lg('#B8C6D4', '#6A7684')}" stroke="${INK}" stroke-width="7"/></g>`;
        for (let i = 0; i < 30; i++) { const q = (t * 0.8 + rnd(i)) % 1, fx = 1030 + 90 * rnd(i + 7) + 60 * q, fy = 400 + q * 120; s += `<rect x="${fx - 15}" y="${fy - 10}" width="30" height="20" rx="5" fill="#FFF" stroke="#8C96A3" stroke-width="4" transform="rotate(${300 * q + i * 20} ${fx} ${fy})" opacity="${k}"/>`; }
        s += `<ellipse cx="1110" cy="520" rx="${90 + 6 * Math.sin(t * 2)}" ry="22" fill="#FFF" stroke="#B9C2CC" stroke-width="4" opacity="${k}"/>`;
      } else if (m === 'seal') {
        s += `<rect x="180" y="250" width="1220" height="120" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="7"/>`;
        for (let i = 0; i < 28; i++) { const q = (t * 0.9 + i / 28) % 1; s += `<circle cx="${200 + q * 1180}" cy="${310 + 34 * Math.sin(i * 2.1 + t * 3)}" r="24" fill="#C6EA63" stroke="#5F8A1E" stroke-width="5"/>`; }
        s += `<rect x="740" y="200" width="70" height="220" rx="10" fill="#6A7480" stroke="${INK}" stroke-width="7"/><rect x="812" y="214" width="22" height="192" rx="8" fill="#FFF" stroke="#B9C2CC" stroke-width="4"/><rect x="836" y="200" width="70" height="220" rx="10" fill="#6A7480" stroke="${INK}" stroke-width="7"/>`;
        s += `<rect x="808" y="210" width="30" height="200" rx="10" fill="#FFF" opacity="${0.35 + 0.3 * Math.sin(t * 4)}"/>`;
      } else if (m === 'pan') {
        const gx = 880 + 300 * Math.sin(t * 1.4), k = seg(tl, 0.4, d * 0.8);
        s += `<ellipse cx="880" cy="420" rx="420" ry="110" fill="#3E4650" stroke="${INK}" stroke-width="8"/><ellipse cx="880" cy="420" rx="${380 * k}" ry="${92 * k}" fill="${NS_TEAL}" opacity="0.85"/><rect x="1290" y="400" width="300" height="34" rx="16" fill="#2E343C" stroke="${INK}" stroke-width="6"/>`;
        s += `<g transform="translate(${gx} 150)"><rect x="-40" y="-40" width="80" height="60" rx="12" fill="#B45309" stroke="${INK}" stroke-width="6"/><rect x="-12" y="20" width="24" height="40" fill="#5B6470" stroke="${INK}" stroke-width="5"/></g>`;
        for (let i = 0; i < 20; i++) { const q = (t * 1.2 + i / 20) % 1; s += `<circle cx="${gx + (rnd(i) - 0.5) * 220 * q}" cy="${215 + q * 180}" r="${8 + 10 * q}" fill="#FFF" stroke="#C9D2DD" stroke-width="2" opacity="${0.9 * (1 - q)}"/>`; }
        const sh = (t * 1.6) % (Math.PI * 2);
        s += `<line x1="${880 + 300 * Math.cos(sh)}" y1="${420 + 70 * Math.sin(sh)}" x2="${880 + 360 * Math.cos(sh + 0.3)}" y2="${420 + 86 * Math.sin(sh + 0.3)}" stroke="#FFF" stroke-width="12" stroke-linecap="round" opacity="0.8"/>`;
      } else {
        const wheel = t * 200, hand = (t * 90) % 360;
        s += `<g transform="translate(250 170)"><circle r="84" fill="#FFF" stroke="${INK}" stroke-width="7"/><line x1="0" y1="0" x2="${64 * Math.sin(hand * Math.PI / 180)}" y2="${-64 * Math.cos(hand * Math.PI / 180)}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><line x1="0" y1="0" x2="${40 * Math.sin(hand * Math.PI / 2160)}" y2="${-40 * Math.cos(hand * Math.PI / 2160)}" stroke="#D7301E" stroke-width="9" stroke-linecap="round"/><circle r="9" fill="${INK}"/></g>`;
        s += `<rect x="420" y="470" width="360" height="30" rx="8" fill="#5B6470" stroke="${INK}" stroke-width="6"/><rect x="560" y="500" width="80" height="40" fill="#5B6470" stroke="${INK}" stroke-width="6"/>`;
        s += `<g transform="rotate(${7 * Math.sin(t * 2.6)} 600 470)"><rect x="530" y="170" width="140" height="300" rx="60" fill="${lg('#9FB0C0', '#56616E', 1, 0)}" stroke="${INK}" stroke-width="7"/><rect x="580" y="130" width="40" height="44" fill="#7A828C" stroke="${INK}" stroke-width="6"/>`;
        s += `<g transform="translate(600 124) rotate(${wheel})"><circle r="40" fill="none" stroke="#D7301E" stroke-width="10"/><line x1="-40" y1="0" x2="40" y2="0" stroke="#D7301E" stroke-width="8"/><line x1="0" y1="-40" x2="0" y2="40" stroke="#D7301E" stroke-width="8"/></g></g>`;
        for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i / 4) % 1; s += `<circle cx="${650 + 120 * q}" cy="${110 - 30 * q}" r="${20 + 30 * q}" fill="none" stroke="#7A828C" stroke-width="7" stroke-dasharray="10 10" opacity="${1 - q}"/>`; }
        const nd = 0.4 + 0.35 * Math.sin(t * 2.6);
        s += `<g transform="translate(920 400)"><circle r="80" fill="#FFF" stroke="${INK}" stroke-width="6"/><line x1="0" y1="0" x2="${66 * Math.sin(nd)}" y2="${-66 * Math.cos(nd)}" stroke="#E0464E" stroke-width="9" stroke-linecap="round"/><circle r="9" fill="${INK}"/></g>`;
      }
      if (m !== 'pan') { const sw = 22 * Math.sin(t * 2.1); s += `<g transform="translate(1080 60) rotate(${sw})"><line x1="0" y1="0" x2="0" y2="150" stroke="${INK}" stroke-width="5"/><path d="M-60,200 L60,200 L30,150 L-30,150 Z" fill="#2E343C" stroke="${INK}" stroke-width="5"/><path d="M-60,200 L-150,470 L150,470 L60,200 Z" fill="#FFF6C8" opacity="0.4"/></g>`; }
      if (p.year) s += big(1420, 190, p.year, 96, '#B45309');
      s += lab(1420, 330, p.a || '', seg(tl, 0.8, 1.3), INK, 32);
      s += lab(1420, 460, p.b || '', seg(tl, 1.5, 2.0), '#B45309', 32);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ ns_chain
  T.ns_chain = {
    custom: true,
    desc: 'Non-stick: a PTFE chain scrolls and twists, carbon zigzag wrapped in fluorine (mode armor adds a pulsing shell and a probe that bounces off: probe protein or drop).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', probe: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const k = eo(seg(tl, 0, 0.9));
      let s = nsDrift(t);
      if (p.mode === 'armor') {
        s += `<rect x="150" y="${200 - 8 * Math.sin(t * 3)}" width="1460" height="${200 + 16 * Math.sin(t * 3)}" rx="100" fill="${NS_TEAL}" opacity="${0.12 + 0.06 * Math.sin(t * 3)}" stroke="${NS_TEAL}" stroke-width="6" stroke-dasharray="18 12"/>`;
      }
      s += `<g opacity="${k}">${nsChain(160, 1600, 300, t)}</g>`;
      if (p.mode === 'armor') {
        for (let i = 0; i < 2; i++) {
          const q = (t * 0.55 + i * 0.5) % 1, hit = Math.sin(q * Math.PI), x = 560 + i * 640 + 40 * Math.sin(t + i), y = lerp(60, 180, hit);
          if (p.probe === 'drop') s += `<path transform="translate(${x} ${y})" d="M0,-34 C16,-12 26,4 26,16 A26,26 0 0 1 -26,16 C-26,4 -16,-12 0,-34 Z" fill="#8FD3FF" stroke="#2F6FD9" stroke-width="5"/>`;
          else s += nsProtein(x - 60, y, 120, 0.7, t, i);
          if (hit > 0.93) s += `<path d="M${x - 50},${y + 40} l-20,10 M${x + 50},${y + 40} l20,10" stroke="${NS_TEAL}" stroke-width="6" stroke-linecap="round"/>`;
        }
      }
      s += lab(520, 510, p.a || 'carbon', seg(tl, 0.8, 1.3), INK, 32);
      s += lab(1240, 510, p.b || 'fluorine', seg(tl, 1.3, 1.8), '#3E7A2F', 32);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ ns_bounce
  T.ns_bounce = {
    custom: true,
    desc: 'Non-stick: side by side, protein strands land on steel and latch on with bond sparks, while on PTFE they land and slide away.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = nsDrift(t) + nsMetal(140, 820, 440, 16, '#7E8792', 540);
      s += `<rect x="940" y="420" width="680" height="120" rx="14" fill="${lg('#4A4F57', '#23272D')}" stroke="${INK}" stroke-width="6"/><rect x="940" y="404" width="680" height="26" rx="12" fill="${NS_TEAL}" stroke="${INK}" stroke-width="5"/>`;
      for (let i = 0; i < 12; i++) s += `<circle cx="${965 + i * 57}" cy="404" r="${12 + 2 * Math.sin(t * 4 + i)}" fill="#A8E68A" stroke="#3E7A2F" stroke-width="3"/>`;
      for (let i = 0; i < 5; i++) {
        const q = (t * 0.75 + i / 5) % 1;
        const xl = 180 + i * 125, yl = q < 0.35 ? lerp(130, 400, q / 0.35) : 400;
        s += `<g opacity="${q > 0.9 ? (1 - q) * 10 : 1}">${nsProtein(xl, yl, 110, q < 0.35 ? 0.3 : 1, t, i)}</g>`;
        if (q >= 0.35 && q < 0.9) for (let j = 0; j < 3; j++) s += `<circle cx="${xl + 20 + j * 36}" cy="${430 + nsProf(xl + 20 + j * 36, 16)}" r="${6 + 3 * Math.sin(t * 8 + j)}" fill="#FFD23F" stroke="${INK}" stroke-width="2"/>`;
        const xr0 = 980 + i * 125, xr = q < 0.35 ? xr0 : xr0 + (q - 0.35) * 700, yr = q < 0.35 ? lerp(130, 360, q / 0.35) : 360 - 140 * Math.sin((q - 0.35) / 0.65 * Math.PI) * 0.4;
        if (xr < 1640) s += `<g opacity="${q > 0.8 ? (1 - q) * 5 : 1}">${nsProtein(xr, yr, 110, 0.3, t, i + 4)}</g>`;
      }
      s += lab(480, 110, p.a || 'steel: bonds form', seg(tl, 0.6, 1.1), INK, 30);
      s += lab(1280, 110, p.b || 'PTFE: nothing to grab', seg(tl, 1.0, 1.5), NS_TEAL, 30);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ ns_gecko
  T.ns_gecko = {
    custom: true,
    desc: 'Non-stick: geckos cling to test plates (items: label, val, kind glass/ptfe/wet); bars grow to each grip force in newtons; weak grips slip.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', a: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3), n = Math.max(1, I.length), mx = Math.max(1, ...I.map(it => Number(it.val ?? 0)));
      let s = nsDrift(t);
      I.forEach((it, i) => {
        const x = 200 + (i + 0.5) * (1100 / n), v = Number(it.val ?? 0), fr = v / mx, kb = eo(seg(tl, 0.5 + i * 0.4, 1.4 + i * 0.4));
        const plate = it.kind === 'glass' ? '#CFEFFF' : it.kind === 'wet' ? '#7FD9C8' : NS_TEAL;
        s += `<rect x="${x - 90}" y="90" width="180" height="200" rx="14" fill="${plate}" stroke="${INK}" stroke-width="6" opacity="0.9"/>`;
        for (let j = 0; j < 3; j++) { const q = (t * 0.6 + j / 3 + i * 0.2) % 1; s += `<rect x="${x - 86 + 150 * q}" y="96" width="22" height="188" fill="#FFF" opacity="${0.5 * Math.sin(q * Math.PI)}"/>`; }
        if (it.kind === 'wet') for (let j = 0; j < 6; j++) s += `<circle cx="${x - 70 + j * 28}" cy="${110 + ((t * 70 + j * 37) % 160)}" r="9" fill="#DDF6FF" stroke="#2F6FD9" stroke-width="3"/>`;
        const cyc = (t * 0.55 + i * 0.37) % 1, climb = cyc < 0.75 ? cyc / 0.75 : 1 - (cyc - 0.75) / 0.25;
        const gs = n === 1 ? 1.9 : 1.35, gy = 230 - (40 + 60 * fr) * climb, tail = 34 * Math.sin(t * 3 + i);
        s += `<g transform="translate(${x} ${gy}) scale(${gs})"><path d="M0,-30 C14,-30 16,0 12,40 C10,60 4,70 ${tail},100" fill="none" stroke="#6BAE3A" stroke-width="16" stroke-linecap="round"/><ellipse cx="0" cy="-34" rx="16" ry="20" fill="#6BAE3A" stroke="#3E6B23" stroke-width="4"/>`;
        for (const [lx, ly, ax] of [[-12, -12, -40], [14, -12, 40], [-10, 34, -38], [12, 34, 38]]) s += `<path d="M${lx},${ly} L${ax},${ly + (ly < 0 ? -10 : 12)}" stroke="#6BAE3A" stroke-width="9" stroke-linecap="round"/><circle cx="${ax}" cy="${ly + (ly < 0 ? -10 : 12)}" r="${7 + 2 * Math.sin(t * 6 + i)}" fill="#9BD66A"/>`;
        for (let j = 0; j < 4; j++) { const q = (t * 0.9 + j / 4 + i * 0.13) % 1; s += `<circle cx="0" cy="0" r="${20 + 80 * q}" fill="none" stroke="#3E7A2F" stroke-width="6" opacity="${0.85 * (1 - q)}"/>`; }
        s += `</g>`;
        const h = 190 * fr * kb;
        s += `<rect x="${x - 50}" y="${480 - h}" width="100" height="${h}" rx="10" fill="${plate}" stroke="${INK}" stroke-width="5"/>`;
        if (kb > 0.6) s += small(x + 112, 500 - Math.max(h, 40), `${it.val} N`, 30, INK);
        s += lab(x, 524, it.label, seg(tl, 0.7 + i * 0.4, 1.2 + i * 0.4), INK, 26);
      });
      s += `<line x1="230" y1="482" x2="1270" y2="482" stroke="${INK}" stroke-width="5"/>`;
      s += lab(1470, 300, p.a || 'grip force', seg(tl, 1.2, 1.7), '#3E7A2F', 30);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ ns_blast
  T.ns_blast = {
    custom: true,
    desc: 'Non-stick: a nozzle blasts iron grit at an aluminum plate; its surface turns jagged, shown again in a zoom circle with a sweeping light.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const k = eio(seg(tl, 0.3, Math.max(1.5, d * 0.6)));
      let s = nsDrift(t) + nsMetal(140, 1000, 430, 4 + 22 * k, '#A9B3BF', 530);
      s += `<g transform="translate(250 150) rotate(${35 + 3 * Math.sin(t * 9)})"><rect x="-30" y="-110" width="60" height="140" rx="12" fill="#5B6470" stroke="${INK}" stroke-width="6"/><path d="M-30,30 L30,30 L14,70 L-14,70 Z" fill="#3E4650" stroke="${INK}" stroke-width="6"/></g>`;
      for (let i = 0; i < 34; i++) {
        const q = (t * 1.4 + i / 34) % 1, sp = (rnd(i) - 0.5) * 180;
        s += `<circle cx="${lerp(290, 620 + sp, q)}" cy="${lerp(200, 410, q)}" r="${8 + 4 * rnd(i + 3)}" fill="#3A3F46"/>`;
      }
      s += `<circle cx="1350" cy="300" r="200" fill="#FFF" stroke="${INK}" stroke-width="7"/>`;
      let d2 = 'M1170,420';
      for (let x = 1170; x <= 1530; x += 12) d2 += ` L${x},${(340 + 60 * k * (0.6 * Math.sin(x * 0.09) + 0.4 * (rnd(x) - 0.5))).toFixed(1)}`;
      s += `<path d="${d2} L1530,420 L1530,470 L1170,470 Z" fill="${lg('#C9CFD8', '#7E8792')}" stroke="${INK}" stroke-width="6"/>`;
      const lx = 1350 + 150 * Math.sin(t * 1.6);
      s += `<ellipse cx="${lx}" cy="330" rx="60" ry="150" fill="#FFF6C8" opacity="0.45"/>`;
      s += lead(700, 410, 1160, 330, seg(tl, 1.0, 1.5));
      s += lab(700, 110, p.a || 'iron grit', seg(tl, 0.6, 1.1), INK, 30);
      s += lab(1350, 540 - 24, p.b || 'peaks and valleys', seg(tl, 1.3, 1.8), '#B45309', 30);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ns_layers
  T.ns_layers = {
    custom: true,
    desc: 'Non-stick: cross-section of rough metal; mode primer fills the valleys, coats sprays PTFE layers on top, lock tugs the coating and it holds.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'primer', k = eio(seg(tl, 0.4, Math.max(1.6, d * 0.65)));
      const kp = m === 'primer' ? k : 1, kc = m === 'coats' ? k : m === 'lock' ? 1 : 0;
      const base = 440, amp = 30;
      let s = nsDrift(t) + nsMetal(160, 1600, base, amp, '#8C96A3', 540);
      if (kp > 0) {
        let d1 = `M160,${base + nsProf(160, amp)}`;
        for (let x = 160; x <= 1600; x += 9) d1 += ` L${x},${(base + nsProf(x, amp)).toFixed(1)}`;
        for (let x = 1600; x >= 160; x -= 20) d1 += ` L${x},${(lerp(base + nsProf(x, amp), base - amp - 14, kp) + (m === 'primer' ? 9 * Math.sin(x * 0.02 + t * 4) : 0)).toFixed(1)}`;
        s += `<path d="${d1} Z" fill="#B48CE0" stroke="#6E45B0" stroke-width="5"/>`;
      }
      if (kc > 0) {
        const lift = m === 'lock' ? 34 * Math.max(0, Math.sin(t * 2.4)) : 0;
        s += `<path d="M160,${base - amp - 14} L1600,${base - amp - 14} L1600,${base - amp - 14 - 70 * kc} Q1240,${base - amp - 14 - 70 * kc - lift} 1100,${base - amp - 14 - 70 * kc - lift * 0.4} L160,${base - amp - 14 - 70 * kc} Z" fill="${NS_TEAL}" stroke="#13705F" stroke-width="5"/>`;
        for (let i = 0; i < 16; i++) s += `<circle cx="${190 + ((i * 90 + t * 70) % 1440)}" cy="${base - amp - 14 - 70 * kc}" r="${11 + 3 * Math.sin(t * 4 + i)}" fill="#A8E68A" stroke="#3E7A2F" stroke-width="3" opacity="${kc}"/>`;
      }
      if (m === 'coats' || m === 'primer') {
        const gx = 880 + 560 * Math.sin(t * 1.3), col = m === 'primer' ? '#B48CE0' : '#7FD9C8';
        s += `<g transform="translate(${gx} 140)"><rect x="-44" y="-36" width="88" height="56" rx="12" fill="#5B6470" stroke="${INK}" stroke-width="6"/><rect x="-12" y="20" width="24" height="30" fill="#3E4650" stroke="${INK}" stroke-width="5"/></g>`;
        for (let i = 0; i < 12; i++) { const q = (t * 1.5 + i / 12) % 1; s += `<circle cx="${gx + (rnd(i) - 0.5) * 120 * q}" cy="${200 + q * 170}" r="${5 + 5 * q}" fill="${col}" opacity="${0.9 * (1 - q)}"/>`; }
      }
      if (m === 'lock') {
        const pull = Math.max(0, Math.sin(t * 2.4));
        s += `<path d="M1240,${base - amp - 84 - 34 * pull} L1240,${210 - 70 * pull}" stroke="${INK}" stroke-width="8"/><g transform="translate(1240 ${210 - 70 * pull}) rotate(${8 * Math.sin(t * 7) * pull})"><path d="M-40,0 q40,-80 80,0" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/></g>`;
        for (let i = 0; i < 10; i++) { const x = 230 + i * 140, y = base + nsProf(x, amp) + 6; s += `<circle cx="${x}" cy="${y}" r="${9 + 7 * Math.sin(t * 5 + i)}" fill="#FFD23F" stroke="${INK}" stroke-width="3"/>`; }
        for (let j = 0; j < 3; j++) { const q = (t * 0.8 + j / 3) % 1; s += `<path d="M${1150 + j * 0},${330 - q * 120} l40,-40 l40,40" fill="none" stroke="#D7301E" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="${1 - q}" transform="translate(${-130 + j * 90} 0)"/>`; }
      }
      s += lab(420, 110, p.a || (m === 'coats' ? 'PTFE coats' : m === 'lock' ? 'locked in' : 'primer'), seg(tl, 0.7, 1.2), m === 'primer' ? '#6E45B0' : NS_TEAL, 30);
      s += lab(1340, 110, p.b || 'rough metal', seg(tl, 1.2, 1.7), INK, 30);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ns_bake
  T.ns_bake = {
    custom: true,
    desc: 'Non-stick: pans ride a conveyor through a glowing oven; coating dots fuse into a smooth film; a thermometer shows the bake temperature (temp).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', temp: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const glow = 0.5 + 0.5 * Math.sin(t * 4);
      let s = nsDrift(t) + `<rect x="220" y="110" width="1080" height="410" rx="30" fill="#3E2A22" stroke="${INK}" stroke-width="8"/><rect x="250" y="140" width="1020" height="350" rx="18" fill="${lg('#7A2E14', '#E2641E')}" opacity="${0.45 + 0.55 * glow}"/>`;
      for (const y of [170, 380]) { let z = `M270,${y}`; for (let j = 0; j < 24; j++) z += ` l20,${j % 2 ? -16 : 16}`; s += `<path d="${z}" fill="none" stroke="${glow > 0.5 ? '#FFD23F' : NS_HEAT}" stroke-width="${8 + 4 * glow}" stroke-linecap="round"/>`; }
      s += `<rect x="250" y="410" width="1020" height="16" fill="#5B4A40"/>`;
      for (let j = 0; j < 2; j++) {
        const x = 230 + ((t * 160 + j * 520) % 1040), fuse = clamp((x - 400) / 500);
        s += `<g transform="translate(${x} 404)"><path d="M-130,-60 L130,-60 L100,0 L-100,0 Z" fill="${lg('#4A4F57', '#23272D')}" stroke="${INK}" stroke-width="6"/>`;
        s += `<rect x="-118" y="${-68}" width="236" height="12" rx="6" fill="${NS_TEAL}" opacity="${fuse}"/>`;
        for (let i = 0; i < 9; i++) s += `<circle cx="${-110 + i * 27}" cy="-62" r="${8 * (1 - fuse)}" fill="#7FD9C8"/>`;
        s += `</g>`;
      }
      for (let i = 0; i < 9; i++) { const q = (t * 0.9 + i / 9) % 1; s += `<path d="M${300 + i * 110},${380 - q * 180} q16,-20 0,-40 q-16,-20 0,-40" fill="none" stroke="#FFD23F" stroke-width="8" stroke-linecap="round" opacity="${1 - q}"/>`; }
      s += `<g filter="url(#soft)"><rect x="1462" y="200" width="36" height="230" rx="18" fill="#FFF" stroke="${INK}" stroke-width="6"/><circle cx="1480" cy="450" r="32" fill="#E0464E" stroke="${INK}" stroke-width="6"/><rect x="1472" y="${230 - 20 * glow}" width="16" height="${220 + 20 * glow}" rx="8" fill="#E0464E"/></g>`;
      if (p.temp) s += big(1480, 160, p.temp, 64);
      s += lab(1480, 520, p.a || 'sintering', seg(tl, 0.8, 1.3), '#B45309', 30);
      s += lab(760, 300, p.b || '', seg(tl, 1.4, 1.9), NS_TEAL, 30);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ ns_scratch
  T.ns_scratch = {
    custom: true,
    desc: 'Non-stick: a fork drags across the coating, carving a groove into the rough layers below; egg crumbs drift in and lodge there.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const k = eio(seg(tl, 0.3, Math.max(1.5, d * 0.6))), fx = 880 + 380 * Math.sin(t * 1.3), depth = 26 + 50 * k;
      let s = nsDrift(t) + nsMetal(160, 1600, 470, 22, '#8C96A3', 540);
      s += `<rect x="160" y="300" width="1440" height="140" fill="${NS_TEAL}" stroke="#13705F" stroke-width="5"/><rect x="160" y="420" width="1440" height="26" fill="#B48CE0"/>`;
      s += `<path d="M500,300 L520,${300 + depth} L1240,${300 + depth} L1260,300 Z" fill="#8C96A3" stroke="${INK}" stroke-width="5"/>`;
      for (let i = 0; i < 18; i++) s += `<circle cx="${520 + i * 40}" cy="${300 + depth - 8 * rnd(i)}" r="${5 + 4 * rnd(i + 5)}" fill="#6A7480"/>`;
      s += `<g transform="translate(${fx} ${300 + depth * 0.6}) rotate(${-25 + 5 * Math.sin(t * 2.6)})"><rect x="-10" y="-330" width="20" height="240" rx="8" fill="#C9CFD8" stroke="${INK}" stroke-width="5"/>${[-30, -10, 10, 30].map(o => `<rect x="${o - 5}" y="-100" width="10" height="100" rx="4" fill="#C9CFD8" stroke="${INK}" stroke-width="4"/>`).join('')}</g>`;
      for (let i = 0; i < 6; i++) { const q = (t * 0.5 + i / 6) % 1, x = 560 + i * 120, y = lerp(130, 300 + depth - 14, Math.min(1, q * 1.6)); s += `<ellipse cx="${x + 20 * Math.sin(t + i)}" cy="${y}" rx="16" ry="10" fill="#FFE38A" stroke="#C77A00" stroke-width="3" opacity="${q > 0.9 ? (1 - q) * 10 : 1}"/>`; }
      s += lab(420, 140, p.a || 'scratch', seg(tl, 0.7, 1.2), INK, 30);
      s += lab(1340, 140, p.b || 'food catches', seg(tl, 1.3, 1.8), '#B45309', 30);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ns_heat
  T.ns_heat = {
    custom: true,
    desc: 'Non-stick: a pan on a growing flame and a tall temperature bar with marked rungs (items: label, f in °F); the bar climbs to the highest rung and wavers there. oil = label: oil shimmers in the pan and grey smoke rises from it (use whenever the narration talks about smoke).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', a: 'text', oil: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 4), F0 = 150, F1 = 700, yOf = f => 500 - (f - F0) / (F1 - F0) * 390;
      const top = Math.max(...I.map(it => Number(it.f ?? 300)), 300), k = eio(seg(tl, 0.4, Math.max(1.6, d * 0.55)));
      const cur = lerp(F0 + 20, top, k) + 16 * Math.sin(t * 3), fl = 0.7 + 0.8 * (cur - F0) / (F1 - F0);
      const oil = p.oil ? `<path d="M-215,-60 Q-100,${-70 + 3 * Math.sin(t * 4)} 0,-62 T215,-60 L200,-52 L-200,-52 Z" fill="${lg('#FFE58A', '#E0A21F')}" stroke="#A8740E" stroke-width="4"/>` + [0, 1, 2].map(i => `<ellipse cx="${-150 + i * 140 + 30 * Math.sin(t * 2 + i)}" cy="-62" rx="34" ry="4" fill="#FFF" opacity="${0.4 + 0.4 * Math.sin(t * 5 + i * 2)}"/>`).join('') : '';
      let s = nsDrift(t) + nsBurner(460, 486, 420, t, fl * 1.3) + nsPan(460, 440, 520, 2.5 * Math.sin(t * 2), { coat: true, inner: oil });
      const smoke = p.oil ? clamp((cur - 330) / 70) : 0;   // smoke only once the bar nears the smoke rung
      for (let i = 0; i < 8; i++) { const q = (t * 1.1 + i / 8) % 1; s += `<path d="M${310 + i * 45 + 20 * Math.sin(t * 3 + i)},${370 - q * 220} q-18,-22 0,-44 q18,-22 0,-44" fill="none" stroke="${NS_HEAT}" stroke-width="10" stroke-linecap="round" opacity="${(1 - q) * clamp(fl / 1.2) * (1 - smoke * 0.7)}"/>`; }
      for (let i = 0; i < 7; i++) { const q = (t * 0.6 + i / 7) % 1; if (smoke > 0) s += `<circle cx="${330 + i * 42 + 40 * Math.sin(t * 1.5 + i * 2) + q * 30}" cy="${375 - q * 260}" r="${18 + q * 40}" fill="#8A8F96" opacity="${smoke * 0.5 * (1 - q)}"/>`; }
      if (p.oil) s += lab(700, 260, p.oil, seg(tl, 0.8, 1.3), '#A8740E', 28);
      s += `<g transform="translate(160 300) rotate(${(t * 70) % 360})"><circle r="56" fill="#5B6470" stroke="${INK}" stroke-width="6"/><rect x="-10" y="-56" width="20" height="56" rx="8" fill="#FFF"/></g>`;
      s += `<rect x="980" y="100" width="70" height="410" rx="35" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="992" y="${yOf(cur)}" width="46" height="${500 - yOf(cur)}" rx="23" fill="${lg('#FFB020', '#D7301E')}"/>`;
      for (let i = 0; i < 7; i++) { const q = (t * 0.7 + i / 7) % 1, by = lerp(495, yOf(cur) + 14, q); if (by > yOf(cur) + 10) s += `<circle cx="${1004 + (i % 3) * 11}" cy="${by}" r="${7 + (i % 2) * 3}" fill="#FFF" opacity="0.85"/>`; }
      const ys = I.map(it => yOf(Number(it.f ?? 300)));
      const order = ys.map((y, i) => i).sort((a, b) => ys[a] - ys[b]), ly = ys.slice();
      for (let j = 1; j < order.length; j++) if (ly[order[j]] - ly[order[j - 1]] < 80) ly[order[j]] = ly[order[j - 1]] + 80;
      I.forEach((it, i) => {
        const kk = seg(tl, 0.6 + i * 0.4, 1.1 + i * 0.4);
        s += `<line x1="960" y1="${ys[i]}" x2="1070" y2="${ys[i]}" stroke="${INK}" stroke-width="6"/>`;
        s += lead(1080, ys[i], 1150, ly[i], kk) + lab(1380, Math.min(510, ly[i]), it.label, kk, Number(it.f) >= 500 ? '#D7301E' : INK, 28);
      });
      if (p.a) s += lab(460, 130, p.a, seg(tl, 1.0, 1.5), '#B45309', 30);
      return out(p, s, tl, L);
    },
  };
})(MK);
