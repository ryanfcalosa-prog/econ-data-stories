// Topic pack: keys, locks and padlocks (how they work with the right key only). Wide scenes (1760 x 600): the
// cylinder cut open with its pin stacks, one pin stack up close, a key sliding under the pins, the plug turning
// a cam and bolt, different keys tried in one lock, a padlock cut open, and an old wooden lock for the history.
//   templates: lk_cut, lk_pin, lk_key, lk_turn, lk_try, lk_pad, lk_wood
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

  // --- shared drawings (lk prefix)
  const LK_K = '#4C6EF5', LK_D = '#E03131', LK_G = '#2F9E44', LK_BR = '#E8B04A', LK_ST = '#ADB5BD', LK_DK = '#495057', LK_W = '#B5835A';
  const lkDrift = (t, n = 14) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 131 + t * 160) % 1560), y = 110 + (i * 47) % 380 + 30 * Math.sin(t * 1.8 + i); g += `<circle cx="${x}" cy="${y}" r="${40 + 18 * rnd(i) + 10 * Math.sin(t * 2.5 + i)}" fill="#FFFFFF" opacity="0.7"/>`; } return g; };
  const CUTS = [0.35, 0.8, 0.2, 0.65, 0.5];
  const spring = (x, y0, y1, w = 22) => { let d = `M${x},${y0}`; const n = 7; for (let i = 1; i <= n; i++) d += ` L${x + (i % 2 ? w / 2 : -w / 2)},${y0 + (y1 - y0) * (i - 0.5) / n}`; d += ` L${x},${y1}`; return `<path d="${d}" stroke="${LK_DK}" stroke-width="4" fill="none"/>`; };
  // a key blade: tip at x, cuts heights c (0..1) at spacing sp, top edge y
  const key = (x, y, c, sp, k = 1) => { let d = `M${x - 5 * sp},${y + 40} L${x - 5 * sp},${y}`; c.forEach((h, i) => { const cx = x - (4 - i) * sp - sp / 2; d += ` L${cx - sp * 0.3},${y + 0} L${cx},${y - 30 * h * k} L${cx + sp * 0.3},${y}`; }); d += ` L${x},${y + 10} L${x},${y + 40} Z`; return `<path d="${d}" fill="${LK_BR}" stroke="${INK}" stroke-width="5"/><rect x="${x - 5 * sp - 160}" y="${y - 30}" width="170" height="100" rx="40" fill="${LK_BR}" stroke="${INK}" stroke-width="6"/><circle cx="${x - 5 * sp - 110}" cy="${y + 20}" r="18" fill="#FFF8E1" stroke="${INK}" stroke-width="5"/>`; };
  // cylinder cutaway: plug rect and housing with 5 stacks. lift[i] 0..1 = how high key pin i is pushed; rot = plug twist (visual skew)
  const cyl = (cx, cy, lift, ok, t, rot = 0) => {
    const W = 760, x0 = cx - W / 2, sh = cy - 10, sp = 120;
    let s = `<rect x="${x0 - 30}" y="${cy - 200}" width="${W + 60}" height="330" rx="24" fill="#DEE2E6" stroke="${INK}" stroke-width="7"/>`;
    s += `<g transform="translate(0 ${rot})"><rect x="${x0}" y="${sh}" width="${W}" height="110" rx="14" fill="#F1F3F5" stroke="${INK}" stroke-width="6"/></g>`;
    s += `<line x1="${x0 - 30}" y1="${sh}" x2="${x0 + W + 30}" y2="${sh}" stroke="${ok ? LK_G : LK_D}" stroke-width="4" stroke-dasharray="14 10" opacity="${0.6 + 0.4 * Math.sin(t * 5)}"/>`;
    for (let i = 0; i < 5; i++) {
      const x = x0 + 120 + i * sp, kl = 40 + 50 * CUTS[i], up = (lift[i] || 0), jig = 5 * Math.sin(t * 7 + i * 1.3), ktop = sh + 100 - kl - up * 60 + (up ? 0 : jig);
      const dtop = ktop - 70 + (up ? 2 * Math.sin(t * 9 + i) : 0);
      s += `<rect x="${x - 24}" y="${cy - 190}" width="48" height="${sh + 110 - (cy - 190)}" fill="#F8F9FA" stroke="${LK_ST}" stroke-width="3"/>`;
      s += spring(x, cy - 190, dtop) + `<rect x="${x - 20}" y="${dtop}" width="40" height="70" rx="8" fill="${LK_D}" stroke="${INK}" stroke-width="4"/><rect x="${x - 20}" y="${ktop}" width="40" height="${kl}" rx="12" fill="${LK_K}" stroke="${INK}" stroke-width="4"/>`;
    }
    return s;
  };

  // ================================================================ lk_cut
  T.lk_cut = {
    custom: true,
    desc: 'Locks: a cylinder lock cut open from the side: the outer housing, the plug along the bottom, and five pin stacks, each with a spring, a red driver pin and a blue key pin of a different length, with the shear line dashed across. mode none: no key; the springs push the red pins down so they cross the dashed line, and the plug only shudders when it tries to turn. mode key: a key slides in, each blue pin rises until every gap sits exactly on the line, the line turns green and the plug drops a little as it turns. mode wrong: a different key lifts the pins to the wrong heights, some red pins still cross the line, it stays red and the plug only shudders.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'none', cx = 900, cy = 300, q = (t * 0.3) % 1, ins = clamp(q * 2.2);
      const sh = cy - 10;
      let lift = [0, 0, 0, 0, 0], ok = false, rot = 0;
      // the right key lifts each key pin so its top meets the shear line: up = (100 - key pin length) / 60
      if (m === 'wrong') lift = CUTS.map((c, i) => clamp(ins * 5 - (4 - i)) * (0.2 + 1.1 * ((i * 0.37) % 1)));
      if (m === 'key') { lift = CUTS.map((c, i) => clamp(ins * 5 - (4 - i)) * (100 - (40 + 50 * c)) / 60); ok = ins >= 1; rot = ok ? 8 * Math.sin(clamp((q - 0.5) * 3) * Math.PI / 2) : 0; }
      else rot = 2 * Math.sin(t * 25) * (q > 0.5 ? 1 : 0);
      let s = lkDrift(t) + `<g transform="translate(${12 * Math.sin(t * 1.3)} ${8 * Math.sin(t * 2)})">` + cyl(cx, cy, lift, ok, t, rot);
      if (m !== 'none') s += `<g transform="translate(${-200 + 330 * ins} 0)">` + key(cx - 380 + 760, sh + 104, m === 'key' ? CUTS : [0.9, 0.1, 0.7, 0.3, 0.9], 120, 1).replace(/<path/, '<path opacity="0.85"') + '</g>';
      s += '</g>' + lab(cx - 520, 140, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(cx + 560, 470, p.b || (ok ? 'turns!' : 'blocked'), seg(tl, 1.1, 1.6), ok ? LK_G : LK_D);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ lk_pin
  T.lk_pin = {
    custom: true,
    desc: 'Locks: one pin stack up close: a spring on top, a red driver pin, a blue key pin, and the dashed shear line where the plug meets the housing. Below, a key edge rises and falls. mode low: the key lifts too little and the red pin still crosses the line; mode high: it lifts too much and the blue pin crosses it; mode right: it lifts exactly enough, the gap between the pins lands on the line and the line flashes green.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'right', target = { low: 0.45, high: 1.55, right: 1 }[m] || 1, f = target * eio(clamp(((t * 0.4) % 1) * 1.6)), cx = 880, sh = 300;
      const kl = 120, ktop = sh + 30 - kl * 0 - 150 * f + 120, ok = m === 'right' && f > 0.95;
      let s = lkDrift(t) + `<rect x="${cx - 260}" y="60" width="520" height="${sh - 60}" fill="#DEE2E6" stroke="${INK}" stroke-width="6"/><rect x="${cx - 260}" y="${sh}" width="520" height="200" fill="#F1F3F5" stroke="${INK}" stroke-width="6"/><rect x="${cx - 50}" y="70" width="100" height="420" fill="#F8F9FA" stroke="${LK_ST}" stroke-width="3"/>`;
      const kt = sh + 150 - 150 * f, dt = kt - 120;
      s += spring(cx, 72, dt, 40) + `<rect x="${cx - 42}" y="${dt}" width="84" height="120" rx="12" fill="${LK_D}" stroke="${INK}" stroke-width="5"/><rect x="${cx - 42}" y="${kt}" width="84" height="${kl}" rx="22" fill="${LK_K}" stroke="${INK}" stroke-width="5"/>`;
      s += `<path d="M${cx - 300},${kt + kl + 4} L${cx - 60},${kt + kl + 4} L${cx},${kt + kl - 10} L${cx + 60},${kt + kl + 4} L${cx + 300},${kt + kl + 4} L${cx + 300},560 L${cx - 300},560 Z" fill="${LK_BR}" stroke="${INK}" stroke-width="5"/>`;
      s += `<line x1="${cx - 320}" y1="${sh}" x2="${cx + 320}" y2="${sh}" stroke="${ok ? LK_G : LK_D}" stroke-width="6" stroke-dasharray="16 10" opacity="${ok ? 0.6 + 0.4 * Math.sin(t * 10) : 0.8}"/>`;
      s += lab(cx - 520, 200, p.a || 'driver pin', seg(tl, 0.6, 1.1), LK_D) + lab(cx + 520, 200, p.b || 'shear point', seg(tl, 1.1, 1.6), ok ? LK_G : INK) + lab(cx - 520, 420, 'key pin', seg(tl, 0.9, 1.4), LK_K);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ lk_key
  T.lk_key = {
    custom: true,
    desc: 'Locks: a key with five cuts of different depths, and above it a row of five blue pins of matching lengths. On a loop the key slides in under the pins from the left; each pin bobs up and down as the ridges pass under it, and more pins move the further the key goes, until all five settle. mode compare: two keys sit one above the other with different cut patterns, and their outlines are traced back and forth to show how they differ.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cmp = p.mode === 'compare';
      let s = lkDrift(t);
      if (cmp) {
        const c2 = [0.7, 0.3, 0.9, 0.2, 0.6], q = (t * 0.5) % 1, xs = 600 + 700 * q;
        s += `<g transform="translate(${8 * Math.sin(t * 2)} 0)">` + key(1300, 200, CUTS, 120, 2) + '</g>' + `<g transform="translate(${-8 * Math.sin(t * 2)} 0)">` + key(1300, 430, c2, 120, 2) + '</g>';
        s += `<line x1="${xs}" y1="90" x2="${xs}" y2="520" stroke="${LK_G}" stroke-width="6" opacity="0.7"/>`;
      } else {
        const q = (t * 0.3) % 1, ins = clamp(q * 1.6), kx = 700 + 600 * ins;
        for (let i = 0; i < 5; i++) { const x = 820 + i * 120, under = kx - (4 - i) * 120 - 60 - x; const bump = Math.abs(under) < 300 && kx > x ? 0.5 + 0.5 * Math.sin(under / 20) : 0; const settled = ins >= 1 ? CUTS[i] : bump; const h = 60 + 60 * CUTS[i]; s += `<rect x="${x - 22}" y="${300 - h - 60 * settled}" width="44" height="${h}" rx="14" fill="${LK_K}" stroke="${INK}" stroke-width="4"/>`; }
        s += `<line x1="700" y1="302" x2="1500" y2="302" stroke="${LK_ST}" stroke-width="3" stroke-dasharray="10 8"/>` + key(kx, 360, CUTS, 120, 2);
      }
      s += lab(420, 140, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(420, 470, p.b || (cmp ? 'different cuts' : 'each cut, one pin'), seg(tl, 1.1, 1.6), LK_BR);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ lk_turn
  T.lk_turn = {
    custom: true,
    desc: 'Locks: the front of a lock, with the round plug and its keyway inside the housing, beside a cutaway of a door edge with a bolt. On a loop the plug turns a quarter turn, a cam behind it swings, and the bolt slides out into the door frame, then back. mode locked: no key; the plug only shudders and the bolt stays where it is.',
    fields: F,
    draw(p, tl, d, t, L) {
      const locked = p.mode === 'locked', q = (t * 0.35) % 1, f = locked ? 0 : Math.sin(clamp(q * 2) * Math.PI), ang = locked ? 7 * Math.sin(t * 25) * (0.5 + 0.5 * Math.sin(t * 2)) : 90 * f;
      let s = lkDrift(t) + `<g transform="translate(${10 * Math.sin(t * 1.4)} ${8 * Math.sin(t * 2.1)})">` + `<circle cx="460" cy="300" r="190" fill="#DEE2E6" stroke="${INK}" stroke-width="8"/><g transform="rotate(${ang} 460 300)"><circle cx="460" cy="300" r="120" fill="${LK_BR}" stroke="${INK}" stroke-width="7"/><path d="M450,200 L470,200 L470,260 L490,280 L470,300 L470,400 L450,400 Z" fill="${INK}"/></g>`;
      s += `<rect x="900" y="80" width="200" height="440" fill="#D8B48A" stroke="${INK}" stroke-width="6"/><rect x="1300" y="80" width="260" height="440" fill="#C69C6D" stroke="${INK}" stroke-width="6"/><rect x="1300" y="250" width="70" height="100" fill="#8D6E4F" stroke="${INK}" stroke-width="4"/>`;
      s += `<g transform="rotate(${ang} 1000 300)"><rect x="985" y="230" width="30" height="80" rx="10" fill="${LK_DK}" stroke="${INK}" stroke-width="4"/></g>`;
      s += `<rect x="${1040 + 250 * f}" y="265" width="160" height="70" rx="10" fill="${LK_ST}" stroke="${INK}" stroke-width="6"/>`;
      if (locked) s += `<rect x="${1040 + 6 * Math.sin(t * 18)}" y="262" width="10" height="76" fill="${LK_D}" opacity="0.6"/>`;
      s += '</g>' + lab(460, 540 - 35, p.a || (locked ? 'no key' : 'plug turns'), seg(tl, 0.6, 1.1), locked ? LK_D : LK_G) + lab(1300, 140, p.b || 'bolt', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ lk_try
  T.lk_try = {
    custom: true,
    desc: 'Locks: one lock and a ring of three keys. One by one, each key slides toward the lock: two get a red cross and slide away, and the third gets a green tick and turns. The row of pins above the lock lines up only for that third key.',
    fields: F,
    draw(p, tl, d, t, L) {
      const q = (t * 0.25) % 1, which = Math.floor(q * 3), f = (q * 3) % 1, slide = Math.sin(clamp(f * 1.4) * Math.PI);
      const keys = [[0.9, 0.2, 0.6, 0.1, 0.8], [0.3, 0.6, 0.6, 0.9, 0.1], CUTS];
      let s = lkDrift(t) + `<rect x="1120" y="140" width="360" height="300" rx="40" fill="#DEE2E6" stroke="${INK}" stroke-width="7"/><circle cx="1300" cy="290" r="80" fill="${LK_BR}" stroke="${INK}" stroke-width="6"/><rect x="1292" y="240" width="16" height="100" fill="${INK}"/>`;
      keys.forEach((c, i) => { const active = i === which; const x = 560 + (active ? 420 * slide : 0), y = 160 + i * 140; s += `<g opacity="${active ? 1 : 0.4}">` + key(x, y, c, 60, 1) + '</g>'; });
      const good = which === 2 && slide > 0.8; if (slide > 0.8) s += good ? `<path d="M1250,90 l30,30 l60,-60" stroke="${LK_G}" stroke-width="14" fill="none" stroke-linecap="round"/>` : `<path d="M1260,60 l60,60 m0,-60 l-60,60" stroke="${LK_D}" stroke-width="14" stroke-linecap="round"/>`;
      s += lab(300, 505, p.a || 'three keys', seg(tl, 0.6, 1.1), INK) + lab(1300, 505, p.b || 'one lock', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ lk_pad
  T.lk_pad = {
    custom: true,
    desc: 'Locks: a padlock cut open: the body, the U-shaped shackle with a notch on each leg, two latches with angled ends pressed outward into the notches by a spring between them, a spring under the long leg, and the key cylinder with a cam at the bottom. mode locked: the latches sit in the notches and the shackle only jiggles. mode open: the key turns, the cam pulls the latches inward out of the notches, and the spring under the long leg pops the shackle up. mode close: the shackle is pushed down, its legs slide past the angled ends, pushing the latches in, and they snap back out into the notches.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'locked', q = (t * 0.3) % 1, cx = 880;
      let up = 0, lin = 0, cam = 0;
      if (m === 'open') { cam = clamp(q * 3); lin = cam; up = clamp((q - 0.35) * 3); }
      if (m === 'close') { up = 1 - clamp(q * 2.2); lin = up > 0.05 && up < 0.35 ? 1 : 0; }
      if (m === 'locked') up = 0.02 * Math.sin(t * 20);
      const sy = -120 * up;
      let s = lkDrift(t) + `<g transform="translate(0 ${sy})"><path d="M${cx - 150},360 L${cx - 150},170 A150,150 0 0 1 ${cx + 150},170 L${cx + 150},300" stroke="${LK_ST}" stroke-width="56" fill="none"/><path d="M${cx - 150},360 L${cx - 150},170 A150,150 0 0 1 ${cx + 150},170 L${cx + 150},300" stroke="${INK}" stroke-width="6" fill="none" opacity="0.5"/><rect x="${cx - 150}" y="300" width="28" height="30" fill="#DEE2E6" stroke="${INK}" stroke-width="3"/><rect x="${cx + 122}" y="250" width="28" height="30" fill="#DEE2E6" stroke="${INK}" stroke-width="3"/></g>`;
      s += `<rect x="${cx - 260}" y="230" width="520" height="320" rx="40" fill="${LK_BR}" stroke="${INK}" stroke-width="8" opacity="0.92"/>`;
      s += spring(cx - 150, 520, 400 + sy * 0.6, 30);
      const lx = 70 * lin; s += `<path d="M${cx - 30},315 L${cx - 120 + lx},315 L${cx - 136 + lx},300 L${cx - 120 + lx},285 L${cx - 30},285 Z" fill="${LK_DK}" stroke="${INK}" stroke-width="4"/><path d="M${cx + 30},265 L${cx + 120 - lx},265 L${cx + 136 - lx},250 L${cx + 120 - lx},235 L${cx + 30},235 Z" fill="${LK_DK}" stroke="${INK}" stroke-width="4" transform="translate(0 50)"/><path d="M${cx - 30 + lx * 0.4},300 L${cx - 15},290 L${cx},310 L${cx + 15},290 L${cx + 30 - lx * 0.4},300" stroke="${LK_DK}" stroke-width="4" fill="none"/>`;
      s += `<circle cx="${cx}" cy="440" r="60" fill="#DEE2E6" stroke="${INK}" stroke-width="6"/><g transform="rotate(${90 * cam} ${cx} 440)"><rect x="${cx - 40}" y="430" width="80" height="20" rx="8" fill="${LK_DK}"/></g>`;
      s += lab(cx - 520, 200, p.a || 'shackle', seg(tl, 0.6, 1.1), INK) + lab(cx + 540, 300, p.b || 'latches', seg(tl, 1.1, 1.6), LK_DK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ lk_wood
  T.lk_wood = {
    custom: true,
    desc: 'Locks: a big wooden lock in a doorway: a wooden bolt with holes, wooden pins dropping into the holes to hold it, and a large wooden key with pegs that slides in under the pins, lifts them and lets the bolt slide; a big year from field a floats beside it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const q = (t * 0.3) % 1, ins = clamp(q * 2.5), lift = clamp((q - 0.4) * 5), slide = clamp((q - 0.6) * 4) * (q < 0.9 ? 1 : 0);
      let s = lkDrift(t) + `<rect x="300" y="120" width="160" height="400" fill="#8D6E4F" stroke="${INK}" stroke-width="6"/><rect x="460" y="190" width="560" height="130" fill="#A47551" stroke="${INK}" stroke-width="6"/>`;
      s += `<g transform="translate(${-200 * slide} 0)"><rect x="380" y="290" width="760" height="70" rx="10" fill="${LK_W}" stroke="${INK}" stroke-width="6"/>${[0, 1, 2].map(i => `<rect x="${640 + i * 110}" y="292" width="40" height="30" fill="#6D4C33"/>`).join('')}</g>`;
      [0, 1, 2].forEach(i => { s += `<rect x="${640 + i * 110}" y="${210 + 80 - 50 * lift + 10 * Math.sin(t * 3 + i) * (1 - lift)}" width="40" height="110" rx="6" fill="#C8A27A" stroke="${INK}" stroke-width="5"/>`; });
      s += `<g transform="translate(${-420 + 420 * ins} 0)"><rect x="600" y="370" width="420" height="40" fill="#C69C6D" stroke="${INK}" stroke-width="5"/>${[0, 1, 2].map(i => `<rect x="${645 + i * 110}" y="350" width="30" height="${30 + 20 * lift}" fill="#C69C6D" stroke="${INK}" stroke-width="4"/>`).join('')}</g>`;
      s += big(1360, 300 + 8 * Math.sin(t * 2), p.a || '', 90, '#FAB005');
      s += lab(1360, 470, p.b || 'wooden pins', seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L);
    },
  };
})(MK);
