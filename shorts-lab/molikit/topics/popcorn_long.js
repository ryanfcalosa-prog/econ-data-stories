// Topic pack: popcorn. Wide scenes (1760 x 600): two pans, a field of corn, the kernel cut open,
// heat and steam pressure, two hulls, the burst, the jump on a starch leg, the pop sound and duds.
//   templates: po_pan, po_field, po_kernel, po_heat, po_hull, po_burst, po_jump, po_sound, po_bars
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
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'kitchen', stage: '', over: wide(L, s) + MK.title(L, p.title, seg(tl, 0.1, 0.45)) });
  const F = { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' };

  // --- shared drawings (po prefix)
  const PO_HULL = '#E3A21A', PO_STARCH = '#FFF6D8', PO_WATER = '#4FA3E0', PO_RED = '#E0464E', PO_STEAM = '#DDE6EE';
  const poDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 171 + t * 110) % 1560), y = 120 + (i * 59) % 360 + 22 * Math.sin(t * 1.4 + i); g += `<circle cx="${x}" cy="${y}" r="${40 + 18 * rnd(i) + 8 * Math.sin(t * 2 + i)}" fill="#FFFFFF" opacity="0.7"/>`; } return g; };
  // closed kernel (teardrop), seen whole
  const poKernel = (x, y, s, rot = 0, col = PO_HULL) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})"><path d="M0,-40 C30,-40 34,-6 26,18 C18,38 -18,38 -26,18 C-34,-6 -30,-40 0,-40 Z" fill="${col}" stroke="${INK}" stroke-width="4"/><path d="M-8,26 C-4,34 4,34 8,26" stroke="#FFF2C4" stroke-width="5" fill="none"/></g>`;
  // popped puff
  const poPuff = (x, y, s, rot = 0) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})">${[[0, -10, 26], [-22, 6, 20], [22, 6, 20], [-10, 20, 18], [12, 22, 18], [0, -30, 16]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${PO_STARCH}" stroke="${INK}" stroke-width="3"/>`).join('')}<path d="M-8,30 l8,10 l8,-10 Z" fill="${PO_HULL}" stroke="${INK}" stroke-width="3"/></g>`;
  const poPan = (x, y, w, t) => `<g transform="translate(${x} ${y + 3 * Math.sin(t * 8)})"><path d="M${-w / 2},0 L${w / 2},0 L${w / 2 - 30},50 L${-w / 2 + 30},50 Z" fill="#2E343C" stroke="${INK}" stroke-width="6"/><rect x="${w / 2}" y="6" width="120" height="16" rx="8" fill="#2E343C"/></g>`;
  const poFlames = (x, y, w, t, n = 5) => { let g = ''; for (let i = 0; i < n; i++) { const fx = x - w / 2 + (i + 0.5) * w / n; g += `<path transform="translate(${fx} ${y}) scale(${0.8 + 0.15 * Math.sin(t * 9 + i)} ${0.9 + 0.2 * Math.sin(t * 7 + i)})" d="M0,0 C-20,-20 -10,-46 0,-66 C10,-46 20,-20 0,0 Z" fill="${rg('#FFE27A', '#FF8A1F', '#D7301E', 0.5, 0.7)}" stroke="#8C2A10" stroke-width="2"/>`; } return g; };

  // ================================================================ po_pan
  T.po_pan = {
    custom: true,
    desc: 'Popcorn: two hot pans on flames. Left: popcorn kernels jiggle, then burst into white puffs that hop out. Right: ordinary corn kernels only jiggle and slowly brown.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = poDrift(t);
      [[520, 1], [1240, 0]].forEach(([x, pops]) => {
        s += poFlames(x, 470, 320, t) + poPan(x, 380, 380, t);
        for (let i = 0; i < 9; i++) {
          const kx = x - 140 + i * 35, q = (t * 0.5 + rnd(i)) % 1;
          if (pops && q > 0.45) { const h = Math.sin((q - 0.45) / 0.55 * Math.PI); s += poPuff(kx + 40 * (q - 0.45) * (rnd(i + 3) - 0.5) * 4, 370 - 220 * h, 0.9, q * 400); }
          else s += poKernel(kx + 3 * Math.sin(t * 20 + i), 368 + 3 * Math.cos(t * 17 + i), 0.45, 20 * Math.sin(t * 6 + i), pops ? PO_HULL : (Math.sin(t * 0.8 + i) > 0.3 ? '#B5652B' : '#D9A15B'));
        }
      });
      s += lab(520, 110, p.a || 'popcorn', seg(tl, 0.6, 1.1), PO_HULL) + lab(1240, 110, p.b || 'other corn', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ po_field
  T.po_field = {
    custom: true,
    desc: 'Popcorn: a field of corn rows swaying in the wind; a thin strip of the rows (about one row in seventy) is highlighted yellow as popcorn.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = poDrift(t) + `<rect x="60" y="440" width="1640" height="100" fill="#8C6A3A"/>`;
      const hi = eo(seg(tl, 0.6, 1.4));
      for (let i = 0; i < 70; i++) {
        const x = 90 + i * 23, sw = 10 * Math.sin(t * 2 + i * 0.3), pop = i === 52;
        s += `<path d="M${x},440 Q${x + sw / 2},340 ${x + sw},${220 + 20 * rnd(i)}" stroke="${pop && hi > 0 ? PO_HULL : '#4E8A3A'}" stroke-width="${pop ? 10 : 7}" fill="none"/><path d="M${x + sw * 0.6},${330} l${14 + sw / 3},-20" stroke="${pop && hi > 0 ? PO_HULL : '#5FA14A'}" stroke-width="5"/>`;
      }
      if (hi > 0) s += `<rect x="${1290}" y="200" width="30" height="250" rx="12" fill="none" stroke="${PO_RED}" stroke-width="6" stroke-dasharray="12 8" opacity="${hi}" transform="translate(${4 * Math.sin(t * 4)} 0)"/>`;
      s += lab(420, 130, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1310, 130, p.b || '', seg(tl, 1.1, 1.6), PO_HULL);
      return out(p, s, tl, L, 'outdoors');
    },
  };

  // ================================================================ po_kernel
  T.po_kernel = {
    custom: true,
    desc: 'Popcorn: one big kernel cut open. A thick, hard yellow hull wraps soft white starch with a blue drop of water inside, plus the small seed at the base. mode water: the water drop pulses and a moisture gauge needle settles near 14%; dry: the drop shrinks and wisps leak out of the hull.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'parts', cx = 760, cy = 300, wob = 6 * Math.sin(t * 2);
      let s = poDrift(t) + `<g transform="translate(${cx} ${cy}) rotate(${wob}) scale(${4.6 + 0.15 * Math.sin(t * 3)})"><path d="M0,-40 C30,-40 34,-6 26,18 C18,38 -18,38 -26,18 C-34,-6 -30,-40 0,-40 Z" fill="${PO_HULL}" stroke="${INK}" stroke-width="1.6"/><path d="M0,-34 C24,-34 27,-6 21,15 C14,31 -14,31 -21,15 C-27,-6 -24,-34 0,-34 Z" fill="${PO_STARCH}" stroke="${INK}" stroke-width="0.8"/>`;
      for (let i = 0; i < 14; i++) s += `<circle cx="${-16 + 32 * rnd(i)}" cy="${-26 + 46 * rnd(i + 7)}" r="${1.6 + rnd(i + 3)}" fill="#F0E2B0"/>`;
      const wr = m === 'dry' ? 6 - 4 * eio(seg(tl, 0.3, 1.6)) : 7 + 1.2 * Math.sin(t * 4);
      s += `<circle cx="0" cy="-6" r="${wr}" fill="${PO_WATER}" stroke="${INK}" stroke-width="0.8"/><path d="M-6,24 C-3,30 3,30 6,24 L0,18 Z" fill="#C98A1A" stroke="${INK}" stroke-width="0.8"/></g>`;
      if (m === 'dry') for (let i = 0; i < 6; i++) { const q = (t * 0.6 + i / 6) % 1; s += `<circle cx="${cx + 150 + 120 * q}" cy="${cy - 60 + i * 24 - 40 * q}" r="${10 + 14 * q}" fill="${PO_STEAM}" opacity="${0.9 * (1 - q)}"/>`; }
      if (m === 'water') { const a = -60 + 120 * 0.62 + 6 * Math.sin(t * 5); s += `<g transform="translate(1340 300)"><rect x="-140" y="-120" width="280" height="190" rx="20" fill="#FFF" stroke="${INK}" stroke-width="6"/><path d="M-100,30 A110,110 0 0 1 100,30" fill="none" stroke="#C9CFD8" stroke-width="12"/><path d="M${100 * Math.cos(Math.PI * 1.22)},${30 + 100 * Math.sin(Math.PI * 1.22)} A100,100 0 0 1 ${100 * Math.cos(Math.PI * 1.42)},${30 + 100 * Math.sin(Math.PI * 1.42)}" stroke="#3BB273" stroke-width="14" fill="none"/><line x1="0" y1="30" x2="${90 * Math.sin(a * Math.PI / 180)}" y2="${30 - 90 * Math.cos(a * Math.PI / 180)}" stroke="${PO_RED}" stroke-width="8" stroke-linecap="round"/><circle cy="30" r="10" fill="${INK}"/></g>`; }
      s += lab(300, 160, p.a || 'hard hull', seg(tl, 0.6, 1.1), '#B07A00') + lab(1360, 505, p.b || '', seg(tl, 1.1, 1.6), PO_WATER);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ po_heat
  T.po_heat = {
    custom: true,
    desc: 'Popcorn: a big kernel cut open over flames with a thermometer. mode boil: the water drop turns into swirling steam inside the starch; pressure: steam fills the kernel, arrows push on the hull from inside and a pressure gauge climbs.',
    fields: F,
    draw(p, tl, d, t, L) {
      const pr = p.mode === 'pressure', cx = 760, cy = 270, k = eio(seg(tl, 0.3, 1.8));
      let s = poDrift(t) + poFlames(cx, 540, 420, t, 6);
      s += `<g transform="translate(${cx} ${cy}) rotate(${4 * Math.sin(t * 2)}) scale(${4.2 + (pr ? 0.25 * Math.abs(Math.sin(t * 6)) : 0)})"><path d="M0,-40 C30,-40 34,-6 26,18 C18,38 -18,38 -26,18 C-34,-6 -30,-40 0,-40 Z" fill="${PO_HULL}" stroke="${INK}" stroke-width="1.6"/><path d="M0,-34 C24,-34 27,-6 21,15 C14,31 -14,31 -21,15 C-27,-6 -24,-34 0,-34 Z" fill="${PO_STARCH}" stroke="${INK}" stroke-width="0.8"/>`;
      const n = pr ? 14 : 8;
      for (let i = 0; i < n; i++) { const a = t * (2 + rnd(i)) + i, r = (pr ? 18 : 6 + 10 * k) * (0.4 + 0.6 * rnd(i + 2)); s += `<circle cx="${r * Math.cos(a)}" cy="${-6 + r * Math.sin(a) * 0.9}" r="${2.4 + 1.4 * rnd(i)}" fill="${PO_STEAM}" stroke="#8C96A3" stroke-width="0.5"/>`; }
      if (!pr) s += `<circle cx="0" cy="-6" r="${7 * (1 - 0.6 * k)}" fill="${PO_WATER}" stroke="${INK}" stroke-width="0.8"/>`;
      if (pr) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, pu = 2 * Math.sin(t * 6 + i); s += `<path d="M${14 * Math.cos(a)},${-4 + 14 * Math.sin(a)} L${(22 + pu) * Math.cos(a)},${-4 + (22 + pu) * Math.sin(a)}" stroke="${PO_RED}" stroke-width="2.4" stroke-linecap="round"/>`; }
      s += '</g>';
      const th = pr ? 0.85 : 0.35 + 0.35 * k;
      s += `<rect x="260" y="110" width="56" height="330" rx="28" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="270" y="${430 - 300 * (th + 0.03 * Math.sin(t * 3))}" width="36" height="${300 * (th + 0.03 * Math.sin(t * 3))}" rx="16" fill="${PO_RED}"/><circle cx="288" cy="462" r="40" fill="${PO_RED}" stroke="${INK}" stroke-width="6"/>`;
      if (pr) { const a = -60 + 120 * (0.4 + 0.5 * eio(seg(tl, 0.3, 1.8))) + 4 * Math.sin(t * 9); s += `<g transform="translate(1300 260)"><circle r="120" fill="#FFF" stroke="${INK}" stroke-width="8"/><path d="M-90,30 A95,95 0 0 1 90,30" fill="none" stroke="#C9CFD8" stroke-width="12"/><line x1="0" y1="10" x2="${88 * Math.sin(a * Math.PI / 180)}" y2="${10 - 88 * Math.cos(a * Math.PI / 180)}" stroke="${PO_RED}" stroke-width="9" stroke-linecap="round"/><circle cy="10" r="12" fill="${INK}"/></g>`; }
      s += lab(288, 70 + 20, p.a || '', seg(tl, 0.6, 1.1), PO_RED) + lab(1300, 470, p.b || '', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ po_hull
  T.po_hull = {
    custom: true,
    desc: 'Popcorn: two kernels cut open over flames. Left: popcorn with a thick, tight hull; steam builds inside and the hull holds. Right: an ordinary corn kernel with a thinner, leaky hull; steam seeps out through it in wisps and nothing builds up.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = poDrift(t);
      [[520, 1], [1240, 0]].forEach(([cx, tight]) => {
        s += poFlames(cx, 540, 300, t, 4);
        s += `<g transform="translate(${cx} 260) rotate(${4 * Math.sin(t * 2 + cx)}) scale(${3.6 + (tight ? 0.15 * Math.abs(Math.sin(t * 5)) : 0)})"><path d="M0,-40 C30,-40 34,-6 26,18 C18,38 -18,38 -26,18 C-34,-6 -30,-40 0,-40 Z" fill="${tight ? PO_HULL : '#E9C46A'}" stroke="${INK}" stroke-width="${tight ? 1.8 : 1}"/><path d="M0,${tight ? -34 : -37} C${tight ? 24 : 28},${tight ? -34 : -37} ${tight ? 27 : 31},-6 ${tight ? 21 : 24},15 C${tight ? 14 : 16},${tight ? 31 : 34} ${tight ? -14 : -16},${tight ? 31 : 34} ${tight ? -21 : -24},15 C${tight ? -27 : -31},-6 ${tight ? -24 : -28},${tight ? -34 : -37} 0,${tight ? -34 : -37} Z" fill="${PO_STARCH}" stroke="${INK}" stroke-width="0.8"/>`;
        for (let i = 0; i < (tight ? 14 : 5); i++) { const a = t * 2 + i; s += `<circle cx="${12 * rnd(i) * Math.cos(a)}" cy="${-6 + 12 * rnd(i) * Math.sin(a)}" r="2.6" fill="${PO_STEAM}" stroke="#8C96A3" stroke-width="0.5"/>`; }
        if (!tight) for (let i = 0; i < 6; i++) s += `<circle cx="${(26 + 2 * i % 3) * Math.cos(i)}" cy="${-6 + 30 * Math.sin(i)}" r="1.4" fill="${INK}"/>`;
        s += '</g>';
        if (!tight) for (let i = 0; i < 8; i++) { const q = (t * 0.7 + i / 8) % 1, a = i * 0.8; s += `<circle cx="${cx + (110 + 160 * q) * Math.cos(a)}" cy="${260 + (110 + 120 * q) * Math.sin(a) - 60 * q}" r="${10 + 16 * q}" fill="${PO_STEAM}" stroke="#8C96A3" stroke-width="2" opacity="${0.9 * (1 - q)}"/>`; }
      });
      s += lab(520, 90, p.a || 'tight hull', seg(tl, 0.6, 1.1), '#B07A00') + lab(1240, 90, p.b || 'steam leaks', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ po_burst
  T.po_burst = {
    custom: true,
    desc: 'Popcorn: on a loop, a big kernel cracks open and its soft starch foams out, swelling into a white puff many times bigger while the hull flips to the bottom; a thermometer shows the temperature (temp).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', temp: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const cyc = (t * 0.35) % 1, crack = clamp((cyc - 0.25) / 0.1), grow = eo(clamp((cyc - 0.3) / 0.45)), cx = 880, cy = 300;
      let s = poDrift(t);
      if (crack < 1) s += poKernel(cx + 4 * Math.sin(t * 30) * (cyc > 0.15 ? 1 : 0), cy, 3.2 + 0.2 * crack, 6 * Math.sin(t * 3)) + (crack > 0 ? `<path d="M${cx - 40},${cy - 90} l20,30 l-14,24 l22,30" stroke="${INK}" stroke-width="6" fill="none"/>` : '');
      else {
        s += `<g transform="translate(${cx + 30 * Math.sin(t * 3)} ${cy - 20 * Math.abs(Math.sin(t * 4))}) scale(${0.8 + 3.4 * grow + 0.15 * Math.sin(t * 6)}) rotate(${40 * grow + 12 * Math.sin(t * 4)})">${[[0, -10, 26], [-22, 6, 20], [22, 6, 20], [-10, 20, 18], [12, 22, 18], [0, -30, 16], [-28, -16, 14], [28, -16, 14]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${PO_STARCH}" stroke="${INK}" stroke-width="${3 / (0.8 + 3.4 * grow)}"/>`).join('')}</g>`;
        s += poKernel(cx + 10, cy + 40 + 110 * grow, 1.4, 180, PO_HULL);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 120 + 260 * grow; s += `<circle cx="${cx + r * Math.cos(a)}" cy="${cy + r * 0.8 * Math.sin(a)}" r="${14 * (1 - grow) + 3}" fill="${PO_STEAM}" opacity="${1 - grow}"/>`; }
      }
      s += `<rect x="1460" y="160" width="56" height="250" rx="28" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="1470" y="${400 - 220 * (0.6 + 0.3 * Math.min(1, cyc * 3))}" width="36" height="${220 * (0.6 + 0.3 * Math.min(1, cyc * 3))}" rx="16" fill="${PO_RED}"/><circle cx="1488" cy="432" r="40" fill="${PO_RED}" stroke="${INK}" stroke-width="6"/>`;
      if (p.temp) s += big(1488, 130, p.temp, 46, PO_RED);
      s += lab(360, 160, p.a || '', seg(tl, 0.6, 1.1), '#B07A00') + lab(1180, 505, p.b || '', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ po_jump
  T.po_jump = {
    custom: true,
    desc: 'Popcorn: slow motion on a loop. A kernel cracks on a hot plate, a leg of starch pushes out and squashes against the plate like a spring, then the kernel vaults up and somersaults through the air; faint ghost frames trail behind. mode gym: a small stick-figure gymnast flips beside it for comparison.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cyc = (t * 0.4) % 1, cx = 700, ground = 460;
      let s = poDrift(t) + `<rect x="300" y="${ground}" width="900" height="30" rx="10" fill="#5B6470" stroke="${INK}" stroke-width="5"/>` + poFlames(750, ground + 70, 700, t, 7);
      const legK = clamp((cyc - 0.15) / 0.2), fly = clamp((cyc - 0.35) / 0.6);
      for (let g = 3; g >= 0; g--) {
        const f = clamp(fly - g * 0.06), x = cx + 260 * f, y = ground - 40 - 300 * Math.sin(f * Math.PI) * (f > 0 ? 1 : 0), rot = 360 * f;
        const op = g ? 0.18 : 1;
        if (fly <= 0 && g) continue;
        s += `<g opacity="${op}">` + (fly > 0 ? poPuff(x, y, 1.6, rot) : poKernel(cx, ground - 40, 1.6, 0)) + '</g>';
      }
      if (fly <= 0) { const sq = legK > 0 ? 1 - 0.5 * Math.sin(legK * Math.PI) : 1; s += `<ellipse cx="${cx}" cy="${ground - 10}" rx="${30 + 20 * legK}" ry="${16 * sq}" fill="${PO_STARCH}" stroke="${INK}" stroke-width="4"/>`; }
      if (p.mode === 'gym') {
        const gx = 1420, gf = (t * 0.4 + 0.1) % 1, gy = 400 - 160 * Math.sin(gf * Math.PI);
        s += `<line x1="1250" y1="470" x2="1640" y2="470" stroke="${INK}" stroke-width="6"/><g transform="translate(${gx + 120 * (gf - 0.5)} ${gy}) rotate(${360 * gf})"><circle cy="-50" r="16" fill="#FFF" stroke="${INK}" stroke-width="5"/><path d="M0,-34 L0,10 M0,-20 L-26,-4 M0,-20 L26,-4 M0,10 L-18,46 M0,10 L18,46" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></g>`;
      }
      s += lab(360, 160, p.a || 'starch leg', seg(tl, 0.6, 1.1), '#B07A00') + lab(1300, 160, p.b || '', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ po_sound
  T.po_sound = {
    custom: true,
    desc: 'Popcorn: on a loop, a kernel cracks silently (a crack line, no sound), then a puff of steam bursts out and only then sound rings spread from the steam; a small speaker icon lights up with the rings, not with the crack.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cyc = (t * 0.4) % 1, cx = 760, cy = 300, crack = cyc > 0.25, steam = clamp((cyc - 0.4) / 0.5);
      let s = poDrift(t) + poKernel(cx + (cyc < 0.25 ? 4 * Math.sin(t * 30) : 0), cy, 3.4, 8 * Math.sin(t * 2));
      if (crack) s += `<path d="M${cx - 30},${cy - 110} l24,36 l-18,30 l26,40" stroke="${INK}" stroke-width="7" fill="none"/>`;
      if (steam > 0) {
        for (let i = 0; i < 6; i++) { const q = clamp(steam - i * 0.05); s += `<circle cx="${cx + 40 + 180 * q * Math.cos(-0.8 + i * 0.3)}" cy="${cy - 100 - 140 * q * Math.sin(0.6 + i * 0.2)}" r="${18 + 40 * q}" fill="${PO_STEAM}" stroke="#8C96A3" stroke-width="3" opacity="${1 - 0.7 * q}"/>`; }
        for (let j = 0; j < 3; j++) { const r = 80 + 260 * clamp(steam - j * 0.12); s += `<circle cx="${cx + 80}" cy="${cy - 140}" r="${r}" fill="none" stroke="${PO_RED}" stroke-width="7" opacity="${clamp(1 - steam + j * 0.1)}"/>`; }
      }
      const on = steam > 0 && steam < 0.7;
      s += `<g transform="translate(1400 300) scale(${on ? 1.15 : 1})"><path d="M-60,-30 L-20,-30 L30,-70 L30,70 L-20,30 L-60,30 Z" fill="${on ? PO_RED : '#C9CFD8'}" stroke="${INK}" stroke-width="6"/>${on ? `<path d="M50,-40 q30,40 0,80 M70,-60 q50,60 0,120" stroke="${PO_RED}" stroke-width="7" fill="none"/>` : ''}</g>`;
      s += lab(360, 160, p.a || 'crack: silent', seg(tl, 0.6, 1.1), INK) + lab(1400, 470, p.b || 'steam: pop!', seg(tl, 1.1, 1.6), PO_RED);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ po_bars
  T.po_bars = {
    custom: true,
    desc: 'Popcorn: a bowl of popped puffs with a few unpopped kernels rattling at the bottom, beside bars (items: label, val) that grow to their values; unit text from a.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', a: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3), n = Math.max(1, I.length), mx = Math.max(1, ...I.map(it => Number(it.val ?? 1)));
      let s = poDrift(t) + `<path d="M180,300 Q180,480 380,480 Q580,480 580,300 Z" fill="${PO_RED}" stroke="${INK}" stroke-width="7"/>`;
      for (let i = 0; i < 12; i++) s += poPuff(220 + (i % 6) * 60 + 6 * Math.sin(t * 2 + i), 290 - Math.floor(i / 6) * 40 + 4 * Math.cos(t * 3 + i), 0.8, i * 30 + 10 * Math.sin(t + i));
      for (let i = 0; i < 4; i++) s += poKernel(300 + i * 40 + 8 * Math.sin(t * 9 + i), 430 + 6 * Math.abs(Math.sin(t * 7 + i)), 0.4, 40 * Math.sin(t * 5 + i));
      s += `<line x1="760" y1="470" x2="1560" y2="470" stroke="${INK}" stroke-width="6"/>`;
      I.forEach((it, i) => {
        const x = 780 + (i + 0.5) * (760 / n), k = eo(seg(tl, 0.4 + i * 0.5, 1.4 + i * 0.5)), h = 300 * Number(it.val ?? 1) / mx * k + 6 * Math.sin(t * 3 + i);
        s += `<rect x="${x - 80}" y="${470 - h}" width="160" height="${h}" rx="12" fill="${i ? PO_RED : '#E9C46A'}" stroke="${INK}" stroke-width="5"/>`;
        if (k > 0.6) s += small(x, 455 - h, `${it.val}`, 38);
        s += lab(x, 515, it.label, seg(tl, 0.7 + i * 0.5, 1.2 + i * 0.5), INK, 26);
      });
      s += lab(1160, 110, p.a || '', seg(tl, 1.2, 1.7), INK);
      return out(p, s, tl, L);
    },
  };
})(MK);
