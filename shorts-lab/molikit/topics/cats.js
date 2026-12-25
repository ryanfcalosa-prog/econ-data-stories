// Topic pack: falling cats. Wide scenes (1760 x 600): a cat dropping onto a cushion, an 1894 film strip,
// the no-spin puzzle and a spinning skater, the cat as two halves, the twisting spine, front half first,
// the inner ear, the parachute pose and falls in numbers.
//   templates: ct_drop, ct_photo, ct_spin, ct_halves, ct_spine, ct_order, ct_ear, ct_para, ct_bars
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

  // --- shared drawings (ct prefix)
  const CT_FUR = '#F2A65A', CT_DARK = '#B9682C', CT_BLUE = '#3C8DDB', CT_RED = '#E0464E', CT_GREEN = '#3BB273', CT_CUSH = '#8E7CC3';
  const ctDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 171 + t * 110) % 1560), y = 120 + (i * 59) % 360 + 22 * Math.sin(t * 1.4 + i); g += `<circle cx="${x}" cy="${y}" r="${40 + 18 * rnd(i) + 8 * Math.sin(t * 2 + i)}" fill="#FFFFFF" opacity="0.7"/>`; } return g; };
  // roll angle (deg, 0 = feet down, 180 = feet up) shown as a vertical flip of that half
  const flip = th => { const c = Math.cos(th * Math.PI / 180); return (c < 0 ? -1 : 1) * Math.max(0.22, Math.abs(c)); };
  const legs = (xs, len, sy) => xs.map(x => `<path d="M${x},14 L${x + 4},${14 + len}" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M${x},14 L${x + 4},${14 + len}" stroke="${CT_FUR}" stroke-width="9" stroke-linecap="round"/>`).join('');
  // a side-view cat made of two halves that roll on their own: thF / thB roll angles, tuckF / tuckB 0..1
  const ctCat = (x, y, s, thF, thB, o = {}) => {
    const tF = o.tuckF ?? 0, tB = o.tuckB ?? 0, bend = o.bend ?? 0, tail = o.tail !== false;
    const fy = flip(thF), by = flip(thB);
    const front = `<g transform="rotate(${bend}) scale(1 ${fy})"><ellipse cx="34" cy="0" rx="56" ry="30" fill="${CT_FUR}" stroke="${INK}" stroke-width="5"/>${legs([46, 70], 46 - 30 * tF, fy)}<path d="M20,-26 l10,0 M40,-28 l10,0" stroke="${CT_DARK}" stroke-width="6"/><g transform="translate(100 -18)"><circle r="28" fill="${CT_FUR}" stroke="${INK}" stroke-width="5"/><path d="M-20,-16 L-14,-40 L-2,-24 Z M6,-24 L16,-40 L22,-16 Z" fill="${CT_FUR}" stroke="${INK}" stroke-width="4"/><circle cx="10" cy="-4" r="4" fill="${INK}"/><path d="M22,6 l14,-2 M22,10 l14,4" stroke="${INK}" stroke-width="2"/></g></g>`;
    const back = `<g transform="rotate(${-bend}) scale(1 ${by})"><ellipse cx="-34" cy="0" rx="56" ry="30" fill="${CT_FUR}" stroke="${INK}" stroke-width="5"/>${legs([-70, -46], 46 - 30 * tB, by)}<path d="M-50,-28 l10,0 M-30,-26 l10,0" stroke="${CT_DARK}" stroke-width="6"/>${tail ? `<path d="M-88,-6 C-130,-14 -136,-60 -112,-74" stroke="${INK}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M-88,-6 C-130,-14 -136,-60 -112,-74" stroke="${CT_FUR}" stroke-width="9" fill="none" stroke-linecap="round"/>` : ''}</g>`;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})">${back}${front}</g>`;
  };
  const ctCushion = (x, y, w, t) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="0" width="${w}" height="56" rx="26" fill="${CT_CUSH}" stroke="${INK}" stroke-width="6"/><path d="M${-w / 2 + 30},18 Q0,${10 + 4 * Math.sin(t * 3)} ${w / 2 - 30},18" stroke="#B6A8E0" stroke-width="6" fill="none"/></g>`;
  const arc = (cx, cy, r, a0, a1, col, sw = 8) => { const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); const sweep = a1 > a0 ? 1 : 0, lg2 = Math.abs(a1 - a0) > 180 ? 1 : 0; const ang = (a1 + (a1 > a0 ? -14 : 14)) * Math.PI / 180, hx = cx + r * Math.cos(ang), hy = cy + r * Math.sin(ang); return `<path d="M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${lg2} ${sweep} ${x1.toFixed(1)},${y1.toFixed(1)}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/><path d="M${hx.toFixed(1)},${hy.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)}" stroke="${col}" stroke-width="${sw * 1.6}" stroke-linecap="round" opacity="0.8"/>`; };
  // roll angles for one drop: front half first, back half a beat later
  const rollF = q => 180 * (1 - eio(clamp(q / 0.4)));
  const rollB = q => 180 * (1 - eio(clamp((q - 0.12) / 0.4)));

  // ================================================================ ct_drop
  T.ct_drop = {
    custom: true,
    desc: 'Cats: on a loop, a cat is let go upside down above a cushion; its front half rolls over first, then its back half, and it lands on its feet and squashes softly. mode low: a short drop, and the cat is only halfway round when it reaches the cushion; kitten: a small kitten does the same turn beside a calendar page; notail: the same turn by a cat with no tail; cushion: a lab drop next to a ruler marked about 1 m.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'full', low = m === 'low', cyc = (t * 0.38) % 1, top = low ? 330 : 120, gnd = 432;
      const fq = clamp(cyc / 0.78), y = lerp(top, gnd, fq * fq), q = low ? fq * 0.28 : fq;
      const land = clamp((cyc - 0.78) / 0.22), sq = 1 - 0.18 * Math.sin(land * Math.PI);
      const sc = m === 'kitten' ? 0.62 : 1.05, cx = 820 + 20 * Math.sin(t * 1.2);
      let s = ctDrift(t) + ctCushion(cx, 470, 420, t);
      if (!low) for (let i = 0; i < 6; i++) s += `<circle cx="${cx}" cy="${120 + i * 55}" r="5" fill="${INK}" opacity="0.25"/>`;
      s += `<g transform="translate(0 ${(1 - sq) * 40}) scale(1 ${sq}) translate(0 0)">` + ctCat(cx, y, sc, rollF(q), rollB(q), { tuckF: q < 0.4 ? 1 : 0, tuckB: q > 0.12 && q < 0.55 ? 1 : 0, bend: 14 * Math.sin(clamp(q / 0.6) * Math.PI), tail: m !== 'notail' }) + '</g>';
      if (low) s += `<path d="M1120,330 L1120,440" stroke="${CT_RED}" stroke-width="7" stroke-dasharray="12 8"/><path d="M1100,330 l40,0 M1100,440 l40,0" stroke="${CT_RED}" stroke-width="7"/>`;
      if (m === 'kitten') s += `<g transform="translate(1340 ${290 + 6 * Math.sin(t * 2)}) rotate(${4 * Math.sin(t * 1.5)})"><rect x="-110" y="-120" width="220" height="220" rx="18" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="-110" y="-120" width="220" height="56" rx="18" fill="${CT_RED}"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${-75 + (i % 4) * 50}" cy="${-20 + Math.floor(i / 4) * 55}" r="14" fill="${i <= Math.floor(cyc * 8) ? CT_GREEN : '#D7DCE2'}"/>`).join('')}</g>`;
      if (m === 'cushion') { s += `<rect x="1180" y="${120}" width="40" height="350" fill="#FFF" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i <= 10; i++) s += `<line x1="1180" y1="${120 + i * 35}" x2="${i % 5 ? 1200 : 1214}" y2="${120 + i * 35}" stroke="${INK}" stroke-width="4"/>`; s += `<circle cx="1200" cy="${y}" r="10" fill="${CT_RED}"/>`; }
      if (m === 'notail') s += `<circle cx="${cx - 110}" cy="${y - 10}" r="${26 + 4 * Math.sin(t * 6)}" fill="none" stroke="${CT_RED}" stroke-width="6" stroke-dasharray="10 8"/>`;
      s += lab(380, 150, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1340, 505, p.b || '', seg(tl, 1.1, 1.6), CT_BLUE);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ct_photo
  T.ct_photo = {
    custom: true,
    desc: 'Cats: an old film strip slides past like a projector reel; each frame shows the same falling cat a little further round, from feet up to feet down, and a highlight box steps from frame to frame.',
    fields: F,
    draw(p, tl, d, t, L) {
      const off = (t * 70) % 260;
      let s = ctDrift(t) + `<rect x="60" y="150" width="1640" height="290" fill="#3A3128" stroke="${INK}" stroke-width="6"/>`;
      for (let i = 0; i < 34; i++) s += `<rect x="${70 + ((i * 50 - off * 0.5) % 1700 + 1700) % 1640}" y="162" width="26" height="18" rx="4" fill="#F4E9D8"/><rect x="${70 + ((i * 50 - off * 0.5) % 1700 + 1700) % 1640}" y="410" width="26" height="18" rx="4" fill="#F4E9D8"/>`;
      for (let i = -1; i < 8; i++) {
        const fx = 120 + i * 260 - off + 260, k = clamp(((i % 6) + 6) % 6 / 5);
        if (fx < -60 || fx > 1820) continue;
        s += `<rect x="${fx - 110}" y="195" width="220" height="200" fill="#EFE3CC" stroke="#1D1812" stroke-width="5"/>` + ctCat(fx, 300 - 20 * k, 0.58, 180 * (1 - eio(clamp(k * 1.3))), 180 * (1 - eio(clamp(k * 1.3 - 0.3))), { tuckF: k < 0.6 ? 1 : 0, bend: 10 });
      }
      const hi = Math.floor(t * 1.2) % 6;
      s += `<rect x="${200 + hi * 230}" y="185" width="240" height="220" fill="none" stroke="${CT_RED}" stroke-width="8" rx="8" opacity="0.9"/>`;
      s += lab(360, 100, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1360, 500, p.b || '', seg(tl, 1.1, 1.6), CT_DARK);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ ct_spin
  T.ct_spin = {
    custom: true,
    desc: 'Cats: mode still: a brick dropped without any spin falls straight down on a loop and never turns, beside a spin meter stuck at zero. mode skater: a figure skater spins on ice; when she pulls her arms in she spins much faster, and when she stretches them out she slows down.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = ctDrift(t);
      if (p.mode === 'skater') {
        const u = t * 0.3, bump = 0.5 - 0.5 * Math.cos(2 * Math.PI * u), r = 170 - 120 * bump, ang = 1.5 * t + 9 * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI));
        const cx = 760, cy = 300, ex = r * Math.cos(ang), ez = r * Math.sin(ang) * 0.25;
        s += `<ellipse cx="${cx}" cy="500" rx="420" ry="50" fill="#DDEFFB" stroke="${INK}" stroke-width="5"/>`;
        for (let j = 0; j < 4; j++) s += `<ellipse cx="${cx}" cy="${300 + j * 30}" rx="${90 + 30 * bump + j * 10}" ry="18" fill="none" stroke="${CT_BLUE}" stroke-width="4" stroke-dasharray="${30 + 40 * bump} 30" stroke-dashoffset="${-ang * 80}" opacity="${0.3 + 0.5 * bump}"/>`;
        s += `<path d="M${cx},210 L${cx},380 M${cx},380 L${cx - 30},480 M${cx},380 L${cx + 30},480" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${cx - 60},360 L${cx + 60},360 L${cx + 30},300 L${cx - 30},300 Z" fill="${CT_RED}" stroke="${INK}" stroke-width="5"/><path d="M${cx},240 L${cx + ex},${240 + ez} M${cx},240 L${cx - ex},${240 - ez}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><circle cx="${cx}" cy="180" r="32" fill="#FFE0C2" stroke="${INK}" stroke-width="6"/>`;
        const sp = 0.25 + 0.7 * bump;
        s += `<g transform="translate(1340 300)"><rect x="-150" y="-110" width="300" height="190" rx="20" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="-110" y="-30" width="220" height="40" rx="12" fill="#E6EAEF"/><rect x="-110" y="-30" width="${220 * sp}" height="40" rx="12" fill="${CT_BLUE}"/></g>`;
        s += lab(380, 120, p.a || 'arms out: slow', seg(tl, 0.6, 1.1), INK) + lab(1340, 470, p.b || 'arms in: fast', seg(tl, 1.1, 1.6), CT_BLUE);
      } else {
        const cyc = (t * 0.45) % 1, y = lerp(110, 420, cyc * cyc), cx = 760 + 6 * Math.sin(t * 3);
        s += `<rect x="460" y="460" width="600" height="30" rx="10" fill="#9AA3AD" stroke="${INK}" stroke-width="5"/>`;
        for (let g = 1; g <= 3; g++) s += `<rect x="${cx - 90}" y="${lerp(110, 420, Math.max(0, cyc - g * 0.08) ** 2) - 45}" width="180" height="90" rx="8" fill="${CT_DARK}" opacity="${0.15}"/>`;
        s += `<g transform="translate(${cx} ${y})"><rect x="-90" y="-45" width="180" height="90" rx="8" fill="${CT_DARK}" stroke="${INK}" stroke-width="6"/><path d="M-90,0 L90,0 M-30,-45 L-30,0 M30,0 L30,45" stroke="#8A4A1E" stroke-width="5"/></g>`;
        const a = 4 * Math.sin(t * 7);
        s += `<g transform="translate(1340 300)"><circle r="120" fill="#FFF" stroke="${INK}" stroke-width="8"/><path d="M-90,30 A95,95 0 0 1 90,30" fill="none" stroke="#C9CFD8" stroke-width="12"/><line x1="0" y1="10" x2="${88 * Math.sin((a - 60) * Math.PI / 180)}" y2="${10 - 88 * Math.cos((a - 60) * Math.PI / 180)}" stroke="${CT_RED}" stroke-width="9" stroke-linecap="round"/><circle cy="10" r="12" fill="${INK}"/></g>`;
        s += lab(380, 120, p.a || 'no spin', seg(tl, 0.6, 1.1), INK) + lab(1340, 470, p.b || 'spin: zero', seg(tl, 1.1, 1.6), CT_RED);
      }
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ ct_halves
  T.ct_halves = {
    custom: true,
    desc: 'Cats: a big cat floats mid-air on a loop, drawn as a front half and a back half with a red line where it bends. mode bend: the back arches and the halves tilt apart; tuck: front legs pulled in tight, the front half rolls a long way (big arrow) while the back half, legs stretched, rolls a little the other way (small arrow); swap: then the front legs stretch out and stop, the back legs tuck and the back half rolls round; cyl: the cat turns into two hinged cylinders that roll in opposite directions.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'bend', cyc = (t * 0.32) % 1, cx = 820, cy = 300 + 12 * Math.sin(t * 2);
      let s = ctDrift(t), thF = 180, thB = 180, tF = 0, tB = 0, bend = 16 + 6 * Math.sin(t * 3);
      if (m === 'bend') { bend = 8 + 18 * (0.5 - 0.5 * Math.cos(t * 2)); thF = 180 - 20 * Math.sin(t * 1.6); thB = 180 + 20 * Math.sin(t * 1.6); }
      if (m === 'tuck') { const k = eio(clamp(cyc / 0.7)); thF = 180 - 160 * k; thB = 180 + 30 * k; tF = 1; }
      if (m === 'swap') { const k = eio(clamp(cyc / 0.7)); thF = 20; thB = 210 - 210 * k; tB = 1; }
      if (m === 'cyl') {
        const a = 60 * Math.sin(t * 2.2);
        const cyl = (x, rot, col, lab2) => { let g = `<g transform="translate(${x} ${cy})"><rect x="-150" y="-70" width="300" height="140" rx="20" fill="${col}" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 4; i++) { const yy = 60 * Math.sin((rot + i * 45) * Math.PI / 180); g += `<line x1="-140" y1="${yy}" x2="140" y2="${yy}" stroke="${INK}" stroke-width="4" opacity="${0.25 + 0.5 * Math.abs(Math.cos((rot + i * 45) * Math.PI / 180))}"/>`; } return g + '</g>'; };
        s += cyl(cx - 160, -a, '#F8C58C') + cyl(cx + 160, a * 1.6, CT_FUR) + `<circle cx="${cx}" cy="${cy}" r="22" fill="${CT_RED}" stroke="${INK}" stroke-width="5"/>` + arc(cx + 160, cy, 120, -60, -60 + 70 * Math.sign(Math.cos(t * 2.2)) + 1, CT_BLUE) + arc(cx - 160, cy, 120, 240, 240 - 40 * Math.sign(Math.cos(t * 2.2)) - 1, CT_RED);
      } else {
        s += ctCat(cx, cy, 2.1, thF, thB, { tuckF: tF, tuckB: tB, bend }) + `<line x1="${cx}" y1="${cy - 110}" x2="${cx}" y2="${cy + 110}" stroke="${CT_RED}" stroke-width="6" stroke-dasharray="14 10" opacity="0.8"/>`;
        const spinF = m === 'tuck' ? 1 : m === 'swap' ? 0.15 : 0.4, spinB = m === 'swap' ? 1 : m === 'tuck' ? 0.25 : 0.4, w = 8 * Math.sin(t * 4);
        s += arc(cx + 130, cy, 150, -100 + w, -100 + w + 150 * spinF, CT_BLUE) + arc(cx - 130, cy, 150, 280 - w, 280 - w - 150 * spinB, CT_RED);
      }
      s += lab(380, 110, p.a || '', seg(tl, 0.6, 1.1), CT_RED) + lab(1300, 110, p.b || '', seg(tl, 1.1, 1.6), CT_BLUE);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ct_spine
  T.ct_spine = {
    custom: true,
    desc: 'Cats: a long chain of vertebrae across the scene. The front (chest) part twists back and forth a lot, each bone turning a little more than the last, while the rear (lower back) part barely turns. mode zone: a dial beside the chest bones shows a wide free zone where the needle swings with hardly any push.',
    fields: F,
    draw(p, tl, d, t, L) {
      const n = 18, x0 = 230, w = 64, cy = 300, tw = Math.sin(t * 2.2);
      let s = ctDrift(t) + `<path d="M${x0 - 40},${cy} L${x0 + n * w},${cy}" stroke="#D9C9A8" stroke-width="16"/>`;
      for (let i = 0; i < n; i++) {
        const front = i >= 5, k = front ? (i - 4) / 13 : 0.1 * (i / 4), a = 60 * tw * k, x = x0 + (n - 1 - i) * w + 2 * Math.sin(t * 3 + i);
        const sy = Math.cos(a * Math.PI / 180);
        s += `<g transform="translate(${x} ${cy}) scale(1 ${Math.max(0.3, Math.abs(sy))})"><rect x="-26" y="-50" width="52" height="100" rx="12" fill="${front ? '#FFF6E6' : '#EDE3D2'}" stroke="${INK}" stroke-width="5"/><path d="M0,-50 L0,-84" stroke="${INK}" stroke-width="10" stroke-linecap="round" transform="translate(${28 * Math.sin(a * Math.PI / 180)} 0)"/></g>`;
      }
      s += `<path d="M${x0 + 13 * w - 30},420 L${x0 + 13 * w - 30},440 L${x0 + (n - 1) * w + 30},440 L${x0 + (n - 1) * w + 30},420" stroke="${CT_BLUE}" stroke-width="6" fill="none"/><path d="M${x0 - 30},420 L${x0 - 30},440 L${x0 + 4 * w + 30},440 L${x0 + 4 * w + 30},420" stroke="${CT_RED}" stroke-width="6" fill="none"/>`;
      if (p.mode === 'zone') { const a = 23 * Math.sin(t * 1.8); s += `<g transform="translate(1500 210)"><circle r="100" fill="#FFF" stroke="${INK}" stroke-width="7"/><path d="M0,0 L${92 * Math.sin(-23.5 * Math.PI / 180)},${-92 * Math.cos(23.5 * Math.PI / 180)} A92,92 0 0 1 ${92 * Math.sin(23.5 * Math.PI / 180)},${-92 * Math.cos(23.5 * Math.PI / 180)} Z" fill="${CT_GREEN}" opacity="0.5"/><line x1="0" y1="0" x2="${80 * Math.sin(a * Math.PI / 180)}" y2="${-80 * Math.cos(a * Math.PI / 180)}" stroke="${CT_RED}" stroke-width="8" stroke-linecap="round"/><circle r="10" fill="${INK}"/></g>`; }
      s += lab(1150, 505, p.a || 'chest: twists', seg(tl, 0.6, 1.1), CT_BLUE) + lab(420, 505, p.b || 'lower back: stiff', seg(tl, 1.1, 1.6), CT_RED);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ ct_order
  T.ct_order = {
    custom: true,
    desc: 'Cats: slow motion of two falling cats side by side, each with a timeline bar under it; in both, the front half rolls round first and the back half follows a moment later, and a stopwatch hand ticks off the gap between them.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cyc = (t * 0.3) % 1;
      let s = ctDrift(t);
      [[480, 0], [1180, 0.06]].forEach(([cx, lag], j) => {
        const q = clamp(cyc - lag), y = 260 + 10 * Math.sin(t * 2 + j);
        s += ctCat(cx, y, 1.3, rollF(q), rollB(q), { tuckF: q < 0.4 ? 1 : 0, tuckB: q > 0.12 && q < 0.55 ? 1 : 0, bend: 14 });
        s += `<rect x="${cx - 220}" y="420" width="440" height="22" rx="11" fill="#E6EAEF" stroke="${INK}" stroke-width="4"/><rect x="${cx - 220}" y="420" width="${440 * clamp(q / 0.4)}" height="22" rx="11" fill="${CT_BLUE}"/><rect x="${cx - 220}" y="452" width="${440 * clamp((q - 0.12) / 0.4)}" height="22" rx="11" fill="${CT_RED}"/>`;
      });
      const a = cyc * 360;
      s += `<g transform="translate(830 150)"><circle r="54" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="-10" y="-76" width="20" height="18" fill="${INK}"/><line x1="0" y1="0" x2="${44 * Math.sin(a * Math.PI / 180)}" y2="${-44 * Math.cos(a * Math.PI / 180)}" stroke="${CT_RED}" stroke-width="6" stroke-linecap="round"/></g>`;
      s += lab(480, 100, p.a || '', seg(tl, 0.6, 1.1), CT_BLUE) + lab(1180, 100, p.b || '', seg(tl, 1.1, 1.6), CT_RED);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ ct_ear
  T.ct_ear = {
    custom: true,
    desc: 'Cats: a big cat head tips from side to side; a cut-away window over its ear shows three looped balance tubes with fluid sloshing inside and tiny crystals that roll to the low side, while a gravity arrow beside it always points straight down.',
    fields: F,
    draw(p, tl, d, t, L) {
      const tilt = 28 * Math.sin(t * 1.4), cx = 720, cy = 300;
      let s = ctDrift(t) + `<g transform="translate(${cx} ${cy}) rotate(${tilt})"><path d="M-150,-90 L-120,-230 L-40,-130 Z M150,-90 L120,-230 L40,-130 Z" fill="${CT_FUR}" stroke="${INK}" stroke-width="7"/><ellipse rx="190" ry="160" fill="${CT_FUR}" stroke="${INK}" stroke-width="7"/><circle cx="-70" cy="-20" r="16" fill="${INK}"/><circle cx="70" cy="-20" r="16" fill="${INK}"/><path d="M-12,30 l12,12 l12,-12 Z" fill="#E78B9A" stroke="${INK}" stroke-width="4"/><circle cx="120" cy="-90" r="70" fill="#FFF" stroke="${INK}" stroke-width="6"/>`;
      [[0, 1, 0], [1, 0.5, 60], [2, 0.5, -60]].forEach(([i, sx, rot]) => { s += `<ellipse cx="${120 + (i - 1) * 14}" cy="-92" rx="${38 * sx + 10}" ry="38" transform="rotate(${rot} 120 -92)" fill="none" stroke="${CT_BLUE}" stroke-width="9"/>`; });
      const fl = -tilt * 1.2;
      s += `<g transform="rotate(${fl} 120 -60)">${[0, 1, 2, 3].map(i => `<circle cx="${102 + i * 12}" cy="${-46 + 3 * Math.sin(t * 6 + i)}" r="6" fill="#FFF" stroke="${INK}" stroke-width="3"/>`).join('')}</g></g>`;
      s += `<g transform="translate(1320 ${260 + 8 * Math.sin(t * 2)})"><path d="M0,-130 L0,110" stroke="${CT_GREEN}" stroke-width="18" stroke-linecap="round"/><path d="M-40,70 L0,130 L40,70 Z" fill="${CT_GREEN}" stroke="${INK}" stroke-width="5"/></g>`;
      s += lab(380, 110, p.a || 'inner ear', seg(tl, 0.6, 1.1), CT_BLUE) + lab(1320, 500, p.b || 'down', seg(tl, 1.1, 1.6), CT_GREEN);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ct_para
  T.ct_para = {
    custom: true,
    desc: 'Cats: seen from above, a cat falls belly down with all four legs spread wide like a parachute; wind streaks rush up past it, air arrows push up on its body, and a speed dial needle climbs and then levels off.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cx = 760, cy = 300 + 14 * Math.sin(t * 2), spread = 0.85 + 0.15 * Math.sin(t * 3), lev = 1 - Math.exp(-((t * 0.5) % 4));
      let s = ctDrift(t);
      for (let i = 0; i < 14; i++) { const x = 140 + (i * 97) % 1300, y = 560 - ((t * 420 + i * 137) % 520); s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 80}" stroke="#B9C7D6" stroke-width="6" stroke-linecap="round"/>`; }
      s += `<g transform="translate(${cx} ${cy}) rotate(${6 * Math.sin(t * 1.3)})">`;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { s += `<path d="M${a * 50},${b * 30} L${a * 150 * spread},${b * 90 * spread}" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M${a * 50},${b * 30} L${a * 150 * spread},${b * 90 * spread}" stroke="${CT_FUR}" stroke-width="20" stroke-linecap="round"/>`; });
      s += `<ellipse rx="130" ry="70" fill="${CT_FUR}" stroke="${INK}" stroke-width="7"/><path d="M-40,-60 l0,120 M0,-68 l0,136 M40,-60 l0,120" stroke="${CT_DARK}" stroke-width="10" opacity="0.6"/><circle cx="150" cy="0" r="52" fill="${CT_FUR}" stroke="${INK}" stroke-width="7"/><path d="M160,-46 l30,-26 l6,36 Z M160,46 l30,26 l6,-36 Z" fill="${CT_FUR}" stroke="${INK}" stroke-width="5"/><path d="M-130,0 C-200,-10 -230,40 -260,30" stroke="${CT_FUR}" stroke-width="18" fill="none" stroke-linecap="round"/></g>`;
      for (let i = 0; i < 5; i++) { const x = cx - 200 + i * 100, b = 10 * Math.sin(t * 5 + i); s += `<path d="M${x},${cy + 170 + b} L${x},${cy + 110 + b}" stroke="${CT_BLUE}" stroke-width="10" stroke-linecap="round"/><path d="M${x - 16},${cy + 126 + b} L${x},${cy + 104 + b} L${x + 16},${cy + 126 + b}" stroke="${CT_BLUE}" stroke-width="10" fill="none" stroke-linecap="round"/>`; }
      const a = -70 + 120 * lev + 3 * Math.sin(t * 8);
      s += `<g transform="translate(1400 280)"><circle r="120" fill="#FFF" stroke="${INK}" stroke-width="8"/><path d="M-90,30 A95,95 0 0 1 90,30" fill="none" stroke="#C9CFD8" stroke-width="12"/><line x1="0" y1="10" x2="${88 * Math.sin(a * Math.PI / 180)}" y2="${10 - 88 * Math.cos(a * Math.PI / 180)}" stroke="${CT_RED}" stroke-width="9" stroke-linecap="round"/><circle cy="10" r="12" fill="${INK}"/></g>`;
      s += lab(380, 110, p.a || 'legs spread', seg(tl, 0.6, 1.1), INK) + lab(1400, 470, p.b || '', seg(tl, 1.1, 1.6), CT_RED);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ ct_bars
  T.ct_bars = {
    custom: true,
    desc: 'Cats: a cat sits on a cushion, tail swishing, beside bars (items: label, val) that grow to their values; unit text from a.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', a: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3), n = Math.max(1, I.length), mx = Math.max(1, ...I.map(it => Number(it.val ?? 1)));
      let s = ctDrift(t) + ctCushion(380, 420, 380, t) + ctCat(380 + 8 * Math.sin(t * 1.5), 370 - 6 * Math.abs(Math.sin(t * 2)), 1.2, 0, 0, { bend: 4 * Math.sin(t * 2) });
      s += `<line x1="760" y1="470" x2="1560" y2="470" stroke="${INK}" stroke-width="6"/>`;
      I.forEach((it, i) => {
        const x = 780 + (i + 0.5) * (760 / n), k = eo(seg(tl, 0.4 + i * 0.5, 1.4 + i * 0.5)), h = 260 * Number(it.val ?? 1) / mx * k + 6 * Math.sin(t * 3 + i);
        s += `<rect x="${x - 80}" y="${470 - h}" width="160" height="${h}" rx="12" fill="${i ? CT_BLUE : CT_FUR}" stroke="${INK}" stroke-width="5"/>`;
        if (k > 0.6) s += small(x, 455 - h, `${it.val}`, 38);
        s += lab(x, 515, it.label, seg(tl, 0.7 + i * 0.5, 1.2 + i * 0.5), INK, 26);
      });
      s += lab(1160, 110, p.a || '', seg(tl, 1.2, 1.7), INK);
      return out(p, s, tl, L);
    },
  };
})(MK);
