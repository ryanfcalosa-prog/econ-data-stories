// Topic pack: aluminum foil (how a metal block becomes a sheet thinner than paper, and why it has two sides). Wide
// scenes (1760 x 600): casting and hot rolling, a cold rolling mill, two sheets rolled together, the shiny and dull
// sides, thickness, the oxide skin that stops rust, foil as a barrier, and a dead fold.
//   templates: af_cast, af_roll, af_sides, af_thin, af_oxide, af_barrier, af_fold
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

  // --- shared drawings (af prefix)
  const AF_S = '#E9ECEF', AF_SD = '#868E96', AF_SL = '#FFFFFF', AF_M = '#ADB5BD', AF_HOT = '#FF922B', AF_HD = '#E03131', AF_B = '#1C7ED6', AF_G = '#2F9E44', AF_RU = '#C2410C';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const afDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 149 + t * 100) % 1560), y = 120 + (i * 59) % 360 + 22 * Math.sin(t * 1.6 + i); g += `<circle cx="${x}" cy="${y}" r="${30 + 14 * rnd(i + 11) + 6 * Math.sin(t * 2.2 + i)}" fill="#FFFFFF" opacity="0.6"/>`; } return g; };
  const roll = (x, y, r, t, col = AF_SD) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${INK}" stroke-width="6"/><g transform="rotate(${t * 140} ${x} ${y})"><line x1="${x - r * 0.8}" y1="${y}" x2="${x + r * 0.8}" y2="${y}" stroke="${AF_S}" stroke-width="6"/></g><circle cx="${x}" cy="${y}" r="${r * 0.15}" fill="${INK}"/>`;
  const glint = (x, y, s, t, i) => { const k = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); return `<path d="M${x},${y - s * k} L${x + s * 0.2 * k},${y} L${x},${y + s * k} L${x - s * 0.2 * k},${y} Z" fill="#FFFFFF" opacity="${0.4 + 0.6 * k}"/>`; };

  // ================================================================ af_cast
  T.af_cast = {
    custom: true,
    desc: 'Aluminum foil: the start of the process. A ladle pours glowing molten aluminum that sets into a thick, hot slab; the slab slides between two big rolls and comes out thinner and longer, still glowing orange, and winds onto a coil. mode coil: the hot rolled strip winds onto a fat coil while the next slab arrives.',
    fields: F,
    draw(p, tl, d, t, L) {
      const coil = p.mode === 'coil', q = (t * 0.25) % 1; let s = afDrift(t) + g0(t);
      if (!coil) s += `<path d="M180,80 l180,0 l-30,90 l-120,0 Z" fill="${AF_SD}" stroke="${INK}" stroke-width="6"/>` + Array.from({ length: 5 }, (_, i) => { const k = ((t * 1.2 + i / 5) % 1); return `<circle cx="${280 + 6 * Math.sin(t * 5 + i)}" cy="${180 + 160 * k}" r="${14 - 6 * k}" fill="${AF_HOT}"/>`; }).join('');
      const sx = coil ? 200 : 220 + 280 * q; s += `<rect x="${sx}" y="360" width="300" height="90" rx="10" fill="${AF_HOT}" stroke="${INK}" stroke-width="5" opacity="0.95"/>`;
      s += roll(880, 300, 90, t) + roll(880, 500, 90, -t);
      s += `<rect x="880" y="392" width="${380 + 60 * Math.sin(t)}" height="18" fill="${AF_HOT}" stroke="${INK}" stroke-width="3"/>`;
      const cr = coil ? 70 + 60 * q : 60; s += `<circle cx="1420" cy="330" r="${cr}" fill="${AF_HOT}" stroke="${INK}" stroke-width="5"/>`; for (let i = 1; i < 5; i++) s += `<circle cx="1420" cy="330" r="${cr * i / 5}" fill="none" stroke="${INK}" stroke-width="2" opacity="0.6"/>`;
      s += `<path d="M1260,401 Q1340,${330 + cr} 1420,${330 + cr}" stroke="${AF_HOT}" stroke-width="14" fill="none"/>`;
      s += '</g>' + lab(330, 505, p.a || (coil ? 'hot rolled' : 'molten aluminum'), seg(tl, 0.6, 1.1), AF_HD) + lab(1420, 112, p.b || (coil ? 'onto a coil' : 'thick slab'), seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ af_roll
  T.af_roll = {
    custom: true,
    desc: 'Aluminum foil: a cold rolling mill drawn large. A sheet of aluminum feeds between two small work rolls, each backed by a bigger backup roll pressing on it; the sheet leaves thinner and faster than it came in, with a mist of lubricant. mode double: two sheets go through the rolls together, then peel apart on the far side; their outer faces come out bright with glints and the faces that touched each other come out dull and grey.',
    fields: F,
    draw(p, tl, d, t, L) {
      const dbl = p.mode === 'double', sh = (t * 120) % 60; let s = afDrift(t) + g0(t);
      s += roll(880, 150, 110, -t, AF_M) + roll(880, 450, 110, t, AF_M) + roll(880, 248, 48, t * 2.3) + roll(880, 352, 48, -t * 2.3);
      s += `<rect x="160" y="${dbl ? 276 : 280}" width="680" height="${dbl ? 48 : 40}" fill="${AF_S}" stroke="${INK}" stroke-width="4"/>`; if (dbl) s += `<line x1="160" y1="300" x2="840" y2="300" stroke="${INK}" stroke-width="3"/>`;
      for (let i = 0; i < 10; i++) s += `<line x1="${180 + ((i * 70 + sh) % 660)}" y1="${dbl ? 280 : 284}" x2="${180 + ((i * 70 + sh) % 660)}" y2="${dbl ? 320 : 316}" stroke="${AF_SD}" stroke-width="3"/>`;
      if (!dbl) { s += `<rect x="920" y="296" width="760" height="10" fill="${AF_S}" stroke="${INK}" stroke-width="3"/>`; for (let i = 0; i < 6; i++) s += glint(980 + ((i * 130 + sh * 2.5) % 680), 301, 20, t, i); }
      else { const gap = 60; s += `<path d="M920,296 Q1100,296 1680,${296 - gap}" stroke="${INK}" stroke-width="12" fill="none"/><path d="M920,296 Q1100,296 1680,${296 - gap}" stroke="${AF_S}" stroke-width="7" fill="none"/><path d="M920,306 Q1100,306 1680,${306 + gap}" stroke="${INK}" stroke-width="12" fill="none"/><path d="M920,306 Q1100,306 1680,${306 + gap}" stroke="${AF_M}" stroke-width="7" fill="none"/>`; for (let i = 0; i < 5; i++) { const x = 1150 + i * 110; s += glint(x, 296 - gap * ((x - 920) / 760) - 16, 18, t, i) + `<circle cx="${x + 20}" cy="${306 + gap * ((x - 920) / 760) + 14}" r="5" fill="${AF_SD}"/>`; } }
      for (let i = 0; i < 6; i++) { const k = ((t * 0.7 + i / 6) % 1); s += `<circle cx="${800 + 40 * Math.sin(i)}" cy="${240 - 120 * k}" r="${6 + 6 * k}" fill="#A5D8FF" opacity="${0.8 - 0.8 * k}"/>`; }
      s += '</g>' + lab(330, 112, p.a || (dbl ? 'two sheets at once' : 'work rolls'), seg(tl, 0.6, 1.1), INK) + lab(1420, 505, p.b || (dbl ? 'inner faces go dull' : 'thinner and longer'), seg(tl, 1.1, 1.6), dbl ? AF_SD : AF_B);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ af_sides
  T.af_sides = {
    custom: true,
    desc: 'Aluminum foil: a big sheet of foil turning slowly in the air, one face bright with moving glints and the other face dull grey. mode cook: a pan lined with foil under an oven element; red heat arrows reach the foil and bounce back the same on a shiny side and a dull side, shown side by side.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cook = p.mode === 'cook'; let s = afDrift(t) + g0(t);
      if (!cook) {
        const c = Math.cos(t * 0.8), w = 420 * Math.abs(c), shiny = c > 0;
        s += `<path d="M${880 - w},120 Q880,${90 + 20 * Math.sin(t * 2)} ${880 + w},120 L${880 + w},480 Q880,${510 + 20 * Math.sin(t * 2)} ${880 - w},480 Z" fill="${shiny ? AF_S : AF_M}" stroke="${INK}" stroke-width="6"/>`;
        if (shiny) for (let i = 0; i < 8; i++) s += glint(880 + (rnd(i) - 0.5) * w * 1.6, 160 + rnd(i + 9) * 280, 30, t, i); else for (let i = 0; i < 40; i++) s += `<circle cx="${880 + (rnd(i) - 0.5) * w * 1.8}" cy="${140 + rnd(i + 40) * 320}" r="4" fill="${AF_SD}"/>`;
        s += '</g>' + lab(330, 112, p.a || (shiny ? 'shiny side' : 'dull side'), seg(tl, 0.6, 1.1), INK) + lab(1420, 505, p.b || 'same metal', seg(tl, 1.1, 1.6), AF_B);
      } else {
        s += `<rect x="300" y="70" width="1160" height="24" rx="12" fill="${AF_HD}" opacity="${0.6 + 0.3 * Math.sin(t * 4)}"/>`;
        [[580, 1], [1180, 0]].forEach(([x, sh]) => { s += `<path d="M${x - 220},400 L${x + 220},400 L${x + 180},480 L${x - 180},480 Z" fill="${sh ? AF_S : AF_M}" stroke="${INK}" stroke-width="5"/>`; if (sh) for (let i = 0; i < 4; i++) s += glint(x - 150 + i * 100, 420, 16, t, i); for (let i = 0; i < 3; i++) { const k = ((t * 0.8 + i / 3) % 1), y = k < 0.5 ? 110 + 560 * k : 390 - 560 * (k - 0.5); s += `<circle cx="${x - 80 + i * 80}" cy="${y}" r="12" fill="${AF_HD}" opacity="0.85"/>`; } });
        s += '</g>' + lab(580, 270, p.a || 'shiny side', seg(tl, 0.6, 1.1), INK) + lab(1180, 270, p.b || 'dull side', seg(tl, 1.1, 1.6), INK);
      }
      return out(p, s, tl, L);
    },
  };

  // ================================================================ af_thin
  T.af_thin = {
    custom: true,
    desc: 'Aluminum foil: how thin it is. A magnifier sweeps over the cut edge of a foil sheet; inside the lens the edge is blown up into a thin bar beside a short scale marked in millimeters, with the thickness from field a written large.',
    fields: F,
    draw(p, tl, d, t, L) {
      const lx = 820 + 160 * Math.sin(t * 0.7); let s = afDrift(t) + g0(t);
      s += `<path d="M180,330 L1580,${330 + 6 * Math.sin(t * 2)}" stroke="${AF_SD}" stroke-width="4"/><path d="M180,330 L180,250 Q600,${230 + 10 * Math.sin(t)} 1580,250 L1580,330" fill="${AF_S}" opacity="0.6"/>`;
      s += `<circle cx="${lx}" cy="330" r="170" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/><line x1="${lx + 120}" y1="450" x2="${lx + 220}" y2="540" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>`;
      s += `<rect x="${lx - 140}" y="318" width="280" height="24" fill="${AF_S}" stroke="${INK}" stroke-width="4"/>`; for (let i = 0; i <= 4; i++) s += `<line x1="${lx - 120 + i * 60}" y1="370" x2="${lx - 120 + i * 60}" y2="${i % 2 ? 385 : 395}" stroke="${INK}" stroke-width="4"/>`;
      s += '</g>' + big(1380, 180 + 6 * Math.sin(t * 2), p.a ? p.a + ' mm' : '', 90, AF_B) + lab(330, 112, p.b || 'the cut edge', seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ af_oxide
  T.af_oxide = {
    custom: true,
    desc: 'Aluminum foil: the surface of the metal seen very close. Oxygen specks from the air land on the aluminum and join into a thin, clear skin that covers it; new specks bounce off the skin instead of reaching the metal. mode iron: for contrast, a piece of iron in damp air grows a thick, brown-red, crumbly crust of rust that keeps flaking off.',
    fields: F,
    draw(p, tl, d, t, L) {
      const iron = p.mode === 'iron'; let s = afDrift(t) + g0(t);
      s += `<rect x="260" y="360" width="1240" height="160" fill="${iron ? '#5C5F66' : AF_S}" stroke="${INK}" stroke-width="6"/>`;
      if (!iron) { s += `<rect x="260" y="346" width="1240" height="14" fill="#A5D8FF" opacity="0.8"/>`; for (let i = 0; i < 12; i++) { const k = ((t * 0.6 + i / 12) % 1), x = 320 + (i * 103) % 1120, y = k < 0.6 ? 90 + 420 * k : 342 - 300 * (k - 0.6); s += `<circle cx="${x + 30 * Math.sin(i)}" cy="${y}" r="10" fill="${AF_HD}" opacity="0.85"/>`; } }
      else { for (let i = 0; i < 26; i++) { const ph = (t * 0.4 + rnd(i)) % 1, x = 280 + rnd(i + 3) * 1200; s += `<path d="M${x},${360 - 10 - 30 * rnd(i + 7)} l${30 + 20 * rnd(i)},-10 l10,30 l-40,${10 + 10 * rnd(i + 1)} Z" fill="${AF_RU}" transform="translate(0 ${ph > 0.7 ? (ph - 0.7) * 400 : 0})" opacity="${ph > 0.7 ? 1 - (ph - 0.7) * 3 : 1}"/>`; } for (let i = 0; i < 8; i++) { const k = ((t * 0.6 + i / 8) % 1); s += `<circle cx="${320 + (i * 151) % 1120}" cy="${90 + 250 * k}" r="10" fill="${AF_HD}" opacity="0.85"/>`; } }
      s += '</g>' + lab(330, 112, p.a || (iron ? 'iron: rust' : 'oxygen from the air'), seg(tl, 0.6, 1.1), iron ? AF_RU : AF_HD) + lab(1420, 112, p.b || (iron ? 'crumbly crust' : 'thin oxide skin'), seg(tl, 1.1, 1.6), iron ? AF_RU : AF_B);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ af_barrier
  T.af_barrier = {
    custom: true,
    desc: 'Aluminum foil: a sandwich wrapped tightly in foil. Yellow light rays, blue water drops and grey gas specks fly at the wrapper from all sides and bounce off; nothing gets through. mode cold: the same parcel beside a frost-blue box, with heat arrows passing quickly through the thin foil to show it carries heat well.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cold = p.mode === 'cold'; let s = afDrift(t) + g0(t);
      s += `<rect x="640" y="200" width="480" height="220" rx="40" fill="${AF_S}" stroke="${INK}" stroke-width="7"/>`; for (let i = 0; i < 6; i++) s += glint(700 + i * 75, 250 + (i % 2) * 110, 22, t, i) + `<path d="M${680 + i * 75},210 l20,200" stroke="${AF_SD}" stroke-width="2" opacity="0.5"/>`;
      if (!cold) for (let i = 0; i < 12; i++) { const k = ((t * 0.7 + i / 12) % 1), a = i * 0.52, r0 = 520, rr = k < 0.6 ? r0 - (r0 - 270) * (k / 0.6) : 270 + 250 * ((k - 0.6) / 0.4), col = i % 3 === 0 ? '#FAB005' : i % 3 === 1 ? AF_B : AF_SD; s += `<circle cx="${880 + rr * Math.cos(a)}" cy="${310 + rr * 0.45 * Math.sin(a)}" r="11" fill="${col}"/>`; }
      else { s += `<rect x="1240" y="120" width="300" height="380" rx="20" fill="#D0EBFF" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 5; i++) { const k = ((t * 0.9 + i / 5) % 1); s += `<path d="M${700 + 600 * k},${240 + i * 30} l40,0 m-14,-14 l14,14 l-14,14" stroke="${AF_HD}" stroke-width="7" fill="none" opacity="${1 - k}"/>`; } }
      s += '</g>' + lab(330, 112, p.a || (cold ? 'heat moves fast' : 'light, water, air'), seg(tl, 0.6, 1.1), cold ? AF_HD : INK) + lab(1420, 505, p.b || (cold ? 'into the cold' : 'kept out'), seg(tl, 1.1, 1.6), AF_G);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ af_fold
  T.af_fold = {
    custom: true,
    desc: 'Aluminum foil: a sheet of foil pressed around a bowl, then lifted away; it keeps the shape of the bowl and stays put, folded edges and all. mode recycle: crumpled foil balls drop into a furnace, melt into a glowing pool, and come back out as a fresh shiny sheet, around and around.',
    fields: F,
    draw(p, tl, d, t, L) {
      const rec = p.mode === 'recycle', q = (t * 0.3) % 1; let s = afDrift(t) + g0(t);
      if (!rec) { const lift = clamp((q - 0.4) * 3) * 120; s += `<path d="M560,420 Q880,620 1200,420 Z" fill="#FFD8A8" stroke="${INK}" stroke-width="6"/><path d="M520,${410 - lift} Q880,${610 - lift} 1240,${410 - lift} L1260,${390 - lift} L500,${390 - lift} Z" fill="${AF_S}" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 5; i++) s += glint(640 + i * 120, 440 - lift + 20 * Math.sin(i), 18, t, i); }
      else { s += `<rect x="760" y="300" width="300" height="200" rx="20" fill="${AF_SD}" stroke="${INK}" stroke-width="6"/><ellipse cx="910" cy="330" rx="${110 + 10 * Math.sin(t * 3)}" ry="24" fill="${AF_HOT}"/>`; for (let i = 0; i < 4; i++) { const k = ((t * 0.6 + i / 4) % 1); s += `<circle cx="${450 + 460 * k}" cy="${150 + 180 * k * k}" r="${30 - 10 * k}" fill="${AF_M}" stroke="${INK}" stroke-width="3"/>`; } const k2 = (t * 0.4) % 1; s += `<rect x="${1080 + 400 * k2}" y="420" width="220" height="16" fill="${AF_S}" stroke="${INK}" stroke-width="3"/>` + glint(1190 + 400 * k2, 428, 16, t, 1); }
      s += '</g>' + lab(330, 112, p.a || (rec ? 'melted down' : 'keeps its shape'), seg(tl, 0.6, 1.1), rec ? AF_HD : INK) + lab(1420, 112, p.b || (rec ? 'new foil' : 'dead fold'), seg(tl, 1.1, 1.6), AF_G);
      return out(p, s, tl, L);
    },
  };
})(MK);
