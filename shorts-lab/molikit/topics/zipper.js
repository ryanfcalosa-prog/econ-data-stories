// Topic pack: zippers (how a zipper closes, holds and opens). Wide scenes (1760 x 600): the parts of a zipper,
// two rows of teeth meshing, one tooth's hook and hollow up close, a wedge pushing sideways, the slider's
// Y-shaped channel, a pull test, three kinds of teeth, a worn slider, a locking pull and an old rubber boot.
//   templates: zp_parts, zp_teeth, zp_tooth, zp_wedge, zp_slide, zp_pull, zp_types, zp_worn, zp_lock, zp_boot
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

  // --- shared drawings (zp prefix)
  const ZP_T = '#E8B04A', ZP_TP = '#4C6EF5', ZP_TP2 = '#7048E8', ZP_S = '#868E96', ZP_DK = '#495057', ZP_G = '#2F9E44', ZP_R = '#E03131';
  const zpDrift = (t, n = 12) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 137 + t * 140) % 1560), y = 110 + (i * 53) % 380 + 26 * Math.sin(t * 1.7 + i); g += `<circle cx="${x}" cy="${y}" r="${34 + 16 * rnd(i + 3) + 8 * Math.sin(t * 2.3 + i)}" fill="#FFFFFF" opacity="0.7"/>`; } return g; };
  // one tooth seen from the front (top view of the chain): a rounded block with a darker bump (hook) on its tip
  const tooth = (x, y, dir, col = ZP_T, w = 38, h = 46) => `<g transform="translate(${x} ${y}) scale(1 ${dir})"><rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="10" fill="${col}" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="${h - 8}" rx="${w / 4}" ry="7" fill="#B07D24"/></g>`;
  // two rows of teeth along y = yc; gapAt(x) gives 0 (meshed) .. 1 (wide open) at each x. Upper teeth hang from the upper tape, lower teeth stand on the lower tape, offset by half a step
  const chain = (x0, x1, yc, gapAt, col = ZP_T, step = 56, tcol = ZP_TP) => {
    let tp = '', th = '', up = `M${x0},${yc - 150}`, dn = `M${x0},${yc + 150}`;
    for (let x = x0; x <= x1; x += 14) { const g = 70 * gapAt(x); up += ` L${x},${yc - 25 - g}`; dn += ` L${x},${yc + 25 + g}`; }
    up += ` L${x1},${yc - 150} Z`; dn += ` L${x1},${yc + 150} Z`;
    tp = `<path d="${up}" fill="${tcol}" stroke="${INK}" stroke-width="5"/><path d="${dn}" fill="${tcol}" stroke="${INK}" stroke-width="5"/>`;
    for (let x = x0 + 20, i = 0; x <= x1 - 10; x += step / 2, i++) { const g = 70 * gapAt(x); th += i % 2 === 0 ? tooth(x, yc - 35 - g, 1, col) : tooth(x, yc + 35 + g, -1, col); }
    return tp + th;
  };
  const slider = (x, y, s = 1, tabUp = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M80,-78 L-70,-46 L-70,46 L80,78 Z" fill="${ZP_S}" stroke="${INK}" stroke-width="6"/><circle cx="-10" cy="0" r="13" fill="${ZP_DK}"/><g transform="rotate(${180 + 40 * tabUp - 8} -10 0)"><rect x="-16" y="-11" width="150" height="22" rx="11" fill="#CED4DA" stroke="${INK}" stroke-width="5"/></g></g>`;

  MK.NATIVE.zipper = { h: 300, w: 300, face: null, desc: 'zipper (half closed, slider and pull tab)', draw: t => `<g transform="translate(0 -150) scale(0.5)">${chain(-280, 280, 0, x => clamp((x + 40) / 240))}${slider(-40, 0, 1, 0.3 + 0.2 * Math.sin(t * 2))}</g>` };

  // ================================================================ zp_parts
  T.zp_parts = {
    custom: true,
    desc: 'Zippers: a whole zipper lying across the scene: two strips of fabric tape, the two rows of teeth along their edges, the slider with its pull tab, two small top stops at the right end and one bottom stop at the left end. On a loop the slider runs right, meshing the teeth behind it, then back left, opening them; the part named in field a glows. mode separating: the left end shows a jacket-style separating zipper: the insertion pin on the lower half slides into the pin box on the upper half before the slider moves.',
    fields: F,
    draw(p, tl, d, t, L) {
      const sep = p.mode === 'separating', q = (t * 0.22) % 1, xs = sep ? 330 + 1000 * clamp((q - 0.3) * 1.6) * (q < 0.85 ? 1 : 0) : 330 + 1000 * Math.sin(q * Math.PI), yc = 300;
      const pin = sep ? clamp(q * 4) : 1;
      let s = zpDrift(t) + `<g transform="translate(${8 * Math.sin(t * 1.3)} ${6 * Math.sin(t * 1.9)})">`;
      s += chain(240, 1500, yc, (x) => (x < xs ? 0 : clamp((x - xs) / 260)), ZP_T);
      s += `<rect x="1470" y="${yc - 140}" width="22" height="60" rx="6" fill="${ZP_DK}"/><rect x="1470" y="${yc + 80}" width="22" height="60" rx="6" fill="${ZP_DK}"/>`;
      if (sep) s += `<rect x="190" y="${yc - 120}" width="70" height="110" rx="8" fill="${ZP_DK}" stroke="${INK}" stroke-width="5"/><g transform="translate(${-90 + 90 * eio(pin)} ${40 * (1 - pin)})"><rect x="190" y="${yc + 10}" width="70" height="30" rx="8" fill="#ADB5BD" stroke="${INK}" stroke-width="5"/></g>`;
      else s += `<rect x="215" y="${yc - 50}" width="30" height="100" rx="8" fill="${ZP_DK}" stroke="${INK}" stroke-width="4"/>`;
      s += slider(xs, yc, 1, 0.5 + 0.5 * Math.sin(t * 3)) + '</g>';
      s += lab(560, 110, p.a || 'teeth', seg(tl, 0.6, 1.1), INK) + lab(1240, 505, p.b || (sep ? 'pin and box' : 'slider'), seg(tl, 1.1, 1.6), ZP_DK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ zp_teeth
  T.zp_teeth = {
    custom: true,
    desc: 'Zippers: two rows of teeth up close, seen from the front, set half a tooth apart. mode join: the rows close up from left to right, and each tooth slips into the space between two teeth on the other side, one after another, each flashing green as it seats. mode apart: the rows sit open and drift; each tooth shows its bump (the hook) on its tip.',
    fields: F,
    draw(p, tl, d, t, L) {
      const join = p.mode !== 'apart', q = (t * 0.3) % 1, front = join ? 200 + 1500 * clamp(q * 1.3) : -1;
      let s = zpDrift(t) + `<g transform="translate(${10 * Math.sin(t * 1.2)} ${6 * Math.sin(t * 2)})">`;
      s += chain(150, 1620, 300, (x) => (join ? clamp((x - front) / 180) : 0.8 + 0.12 * Math.sin(t * 2 + x / 120)), ZP_T, 80);
      if (join) s += `<circle cx="${front}" cy="300" r="${22 + 6 * Math.sin(t * 9)}" fill="${ZP_G}" opacity="0.55"/>`;
      s += '</g>' + lab(300, 112, p.a || (join ? 'one after another' : 'hook on each tip'), seg(tl, 0.6, 1.1), join ? ZP_G : INK) + lab(1420, 505, p.b || 'teeth', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ zp_tooth
  T.zp_tooth = {
    custom: true,
    desc: 'Zippers: a few teeth seen side on, very large: each tooth has a rounded hook on top and a hollow underneath. mode lock: a tooth from the other row tips in and its hook settles into the hollow of the next one, so the stack nests snugly. mode open: a wedge pushes on the slanted edge of a hook, and the tooth pivots up off the tooth below it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const open = p.mode === 'open', q = (t * 0.32) % 1, f = eio(clamp(q * 1.8)), ang = open ? -38 * f : 38 * (1 - f);
      const one = (x, y, col, a = 0) => `<g transform="rotate(${a} ${x - 120} ${y + 40})"><path d="M${x - 150},${y} L${x + 40},${y} Q${x + 110},${y} ${x + 110},${y + 30} Q${x + 110},${y + 60} ${x + 40},${y + 60} L${x - 150},${y + 60} Z" fill="${col}" stroke="${INK}" stroke-width="6"/><ellipse cx="${x + 50}" cy="${y - 6}" rx="38" ry="18" fill="${col}" stroke="${INK}" stroke-width="6"/><ellipse cx="${x + 50}" cy="${y + 62}" rx="30" ry="12" fill="#B07D24"/></g>`;
      let s = zpDrift(t) + `<g transform="translate(${8 * Math.sin(t * 1.4)} ${6 * Math.sin(t * 2.2)})">`;
      s += one(760, 420, ZP_T) + one(760, 340, '#F2C56B', open ? 0 : ang) + one(760, 260, ZP_T, open ? ang : 0) + one(760, 180, '#F2C56B', open ? ang * 1.2 : 0);
      if (open) s += `<path d="M${1120 - 80 * f},150 L${1000 - 80 * f},240 L${1120 - 80 * f},330 Z" fill="${ZP_S}" stroke="${INK}" stroke-width="6"/>`;
      s += '</g>' + lab(1320, 150, p.a || 'hook', seg(tl, 0.6, 1.1), INK) + lab(1320, 470, p.b || (open ? 'pivots off' : 'hollow'), seg(tl, 1.1, 1.6), open ? ZP_R : ZP_G);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ zp_wedge
  T.zp_wedge = {
    custom: true,
    desc: 'Zippers: a simple wedge, a block with a slanted face, sliding forward. mode apart: it drives into the gap between two blocks and pushes them sideways, one up and one down, at right angles to the way the wedge moves, like a plow pushing snow aside. mode together: two slanted walls form a narrowing channel, and two blocks pushed through it are squeezed toward each other.',
    fields: F,
    draw(p, tl, d, t, L) {
      const tog = p.mode === 'together', q = (t * 0.33) % 1, f = Math.sin(clamp(q * 1.2) * Math.PI);
      let s = zpDrift(t) + `<g transform="translate(${8 * Math.sin(t * 1.3)} ${5 * Math.sin(t * 2.1)})">`;
      if (!tog) {
        const wx = 500 + 650 * f, push = Math.max(0, 100 * (wx - 1000) / 360 - 6);
        s += `<rect x="1000" y="${170 - push}" width="300" height="120" rx="14" fill="${ZP_T}" stroke="${INK}" stroke-width="6"/><rect x="1000" y="${310 + push}" width="300" height="120" rx="14" fill="${ZP_T}" stroke="${INK}" stroke-width="6"/>`;
        s += `<path d="M${wx - 360},200 L${wx - 360},400 L${wx},300 Z" fill="${ZP_S}" stroke="${INK}" stroke-width="7"/>`;
        s += `<path d="M1150,${150 - push} l0,-40 m-16,16 l16,-16 l16,16 M1150,${450 + push} l0,40 m-16,-16 l16,16 l16,-16" stroke="${ZP_G}" stroke-width="8" fill="none" opacity="${clamp(push / 40)}"/>`;
      } else {
        const bx = 300 + 900 * clamp(q * 1.3), g = 80 * clamp((1250 - bx) / 650);
        s += `<path d="M500,100 L1250,${300 - 70} L1500,${300 - 70} L1500,90 Z" fill="${ZP_S}" stroke="${INK}" stroke-width="6"/><path d="M500,500 L1250,${300 + 70} L1500,${300 + 70} L1500,510 Z" fill="${ZP_S}" stroke="${INK}" stroke-width="6"/>`;
        s += `<rect x="${bx - 60}" y="${300 - 60 - g}" width="120" height="58" rx="10" fill="${ZP_T}" stroke="${INK}" stroke-width="5"/><rect x="${bx - 60}" y="${302 + g}" width="120" height="58" rx="10" fill="${ZP_T}" stroke="${INK}" stroke-width="5"/>`;
      }
      s += '</g>' + lab(300, 112, p.a || 'a wedge', seg(tl, 0.6, 1.1), INK) + lab(1300, 505, p.b || (tog ? 'squeezed together' : 'pushed aside'), seg(tl, 1.1, 1.6), ZP_G);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ zp_slide
  T.zp_slide = {
    custom: true,
    desc: 'Zippers: the slider cut open from above, showing its Y-shaped channel: two arms on the right where the open rows come in at an angle, and one exit on the left. mode close: the rows feed through, the slanted inner walls push them together and they leave the exit meshed. mode open: the rows feed the other way, and a plow-shaped wedge in the middle of the Y splits the meshed rows apart into the two arms.',
    fields: F,
    draw(p, tl, d, t, L) {
      const open = p.mode === 'open', sh = ((t * 70) % 56) * (open ? 1 : -1), cx = 880, yc = 300;
      let s = zpDrift(t) + `<g transform="translate(${8 * Math.sin(t * 1.2)} ${5 * Math.sin(t * 2)})">`;
      s += `<g transform="translate(${sh} 0)">` + chain(100, 1700, yc, (x) => clamp((x - 20 - cx + 40) / 420)) + '</g>';
      s += `<path d="M${cx - 260},${yc - 120} L${cx - 40},${yc - 120} L${cx + 460},${yc - 260} L${cx + 460},${yc - 190} L${cx},${yc - 74} L${cx - 260},${yc - 74} Z" fill="${ZP_S}" stroke="${INK}" stroke-width="6" opacity="0.92"/><path d="M${cx - 260},${yc + 120} L${cx - 40},${yc + 120} L${cx + 460},${yc + 260} L${cx + 460},${yc + 190} L${cx},${yc + 74} L${cx - 260},${yc + 74} Z" fill="${ZP_S}" stroke="${INK}" stroke-width="6" opacity="0.92"/>`;
      s += `<path d="M${cx + 120},${yc} L${cx + 460},${yc - 60} L${cx + 460},${yc + 60} Z" fill="${ZP_DK}" stroke="${INK}" stroke-width="6"/>`;
      const ar = open ? `M${cx - 510},${yc - 190} l90,0 m-20,-20 l20,20 l-20,20` : `M${cx - 420},${yc - 190} l-90,0 m20,-20 l-20,20 l20,20`;
      s += `<path d="${ar}" stroke="${ZP_G}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
      s += '</g>' + lab(cx + 560, 505, p.a || 'Y-shaped channel', seg(tl, 0.6, 1.1), INK) + lab(300, 505, p.b || (open ? 'plow wedge' : 'meshed'), seg(tl, 1.1, 1.6), open ? ZP_R : ZP_G);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ zp_pull
  T.zp_pull = {
    custom: true,
    desc: 'Zippers: a closed zipper with two big arrows pulling the two tapes apart sideways. On a loop the arrows strain, the teeth flex a little and spring back, but the rows stay meshed and a green tick appears. Then the slider glides along and opens them easily.',
    fields: F,
    draw(p, tl, d, t, L) {
      const q = (t * 0.25) % 1, strain = q < 0.55 ? 0.5 + 0.5 * Math.sin(q * 30) : 0, xs = q < 0.55 ? 1500 : 1500 - 1250 * clamp((q - 0.55) * 2.4);
      let s = zpDrift(t) + `<g transform="translate(${6 * Math.sin(t * 1.4)} 0)">`;
      s += chain(200, 1560, 300, (x) => (x > xs ? clamp((x - xs) / 200) : 0.04 * strain), ZP_T);
      s += slider(xs, 300, 1, 0.5);
      const a = 14 * strain; s += `<path d="M700,${110 - a} l0,-70 m-26,26 l26,-26 l26,26 M700,${490 + a} l0,70 m-26,-26 l26,26 l26,-26" stroke="${ZP_R}" stroke-width="14" fill="none" stroke-linecap="round" opacity="${q < 0.55 ? 1 : 0.2}"/>`;
      if (q > 0.25 && q < 0.55) s += `<path d="M1000,90 l30,30 l60,-60" stroke="${ZP_G}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
      s += '</g>' + lab(330, 112, p.a || 'pull apart?', seg(tl, 0.6, 1.1), ZP_R) + lab(1350, 505, p.b || 'holds', seg(tl, 1.1, 1.6), ZP_G);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ zp_types
  T.zp_types = {
    custom: true,
    desc: 'Zippers: three short zipper samples side by side, each with its slider gliding up and down: a coil zipper whose teeth are the windings of a plastic spiral, a metal zipper with separate brass-colored teeth, and a molded plastic zipper with chunky colored teeth. The kind named in field a glows (coil, metal or plastic). mode hidden: a fourth sample shows a zipper whose teeth are tucked behind the tape, so only a seam shows.',
    fields: F,
    draw(p, tl, d, t, L) {
      const hid = p.mode === 'hidden', pick = (p.a || '').toLowerCase(), n = hid ? 4 : 3, wcol = 1500 / n;
      let s = zpDrift(t);
      const kinds = [['coil', '#ADB5BD'], ['metal', ZP_T], ['plastic', '#12B886'], ['hidden', ZP_TP]].slice(0, n);
      kinds.forEach(([k, col], i) => {
        const x = 130 + i * wcol + wcol / 2, on = pick.includes(k), xs = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.5);
        s += `<g transform="translate(${x} 300) scale(${on ? 1.06 + 0.03 * Math.sin(t * 4) : 0.94}) rotate(90)">`;
        if (k === 'coil') { let d = 'M-200,-14'; for (let y = -200; y <= 200; y += 16) d += ` Q${y + 8},${-30} ${y + 16},-14`; let d2 = 'M-200,14'; for (let y = -200; y <= 200; y += 16) d2 += ` Q${y + 8},30 ${y + 16},14`; s += `<rect x="-210" y="-120" width="420" height="104" fill="${ZP_TP2}" stroke="${INK}" stroke-width="4"/><rect x="-210" y="16" width="420" height="104" fill="${ZP_TP2}" stroke="${INK}" stroke-width="4"/><path d="${d}" stroke="${INK}" stroke-width="10" fill="none"/><path d="${d}" stroke="${col}" stroke-width="5" fill="none"/><path d="${d2}" stroke="${INK}" stroke-width="10" fill="none"/><path d="${d2}" stroke="${col}" stroke-width="5" fill="none"/>`; }
        else if (k === 'hidden') s += `<rect x="-210" y="-120" width="420" height="118" fill="${col}" stroke="${INK}" stroke-width="4"/><rect x="-210" y="2" width="420" height="118" fill="${col}" stroke="${INK}" stroke-width="4"/><line x1="-210" y1="0" x2="210" y2="0" stroke="${INK}" stroke-width="3"/>`;
        else s += `<rect x="-210" y="-120" width="420" height="100" fill="${ZP_TP}" stroke="${INK}" stroke-width="4"/><rect x="-210" y="20" width="420" height="100" fill="${ZP_TP}" stroke="${INK}" stroke-width="4"/>` + [...Array(14)].map((_, j) => `<rect x="${-200 + j * 30}" y="${j % 2 ? -4 : -36}" width="${k === 'plastic' ? 26 : 20}" height="40" rx="${k === 'plastic' ? 9 : 4}" fill="${col}" stroke="${INK}" stroke-width="3"/>`).join('');
        s += `<g transform="translate(${-160 + 320 * xs} 0)"><rect x="-34" y="-52" width="68" height="104" rx="14" fill="${ZP_S}" stroke="${INK}" stroke-width="5"/></g></g>`;
        s += small(x, 520, k, 30, on ? ZP_G : INK);
      });
      return out(p, s, tl, L);
    },
  };

  // ================================================================ zp_worn
  T.zp_worn = {
    custom: true,
    desc: 'Zippers: a zipper with a worn slider whose back end has spread a little too wide. On a loop the slider moves along, but the teeth behind it fail to mesh and the zipper gapes open behind it, marked red. mode fix: a pair of small pliers gently squeezes the back of the slider, then the slider runs again and the teeth mesh behind it, marked green.',
    fields: F,
    draw(p, tl, d, t, L) {
      const fix = p.mode === 'fix', q = (t * 0.25) % 1;
      const sq = fix ? clamp(q * 4) : 0, run = fix ? clamp((q - 0.35) * 1.8) : clamp(q * 1.3), xs = 300 + 1100 * run;
      const good = fix && q > 0.35;
      let s = zpDrift(t) + `<g transform="translate(${6 * Math.sin(t * 1.4)} ${4 * Math.sin(t * 2)})">`;
      s += chain(150, 1620, 300, (x) => (x > xs ? clamp((x - xs) / 240) : good ? 0 : 0.45 + 0.1 * Math.sin(t * 3 + x / 90)), ZP_T);
      s += `<g transform="translate(${xs} 300) scale(1 ${fix ? 1 - 0.12 * sq : 1.12})">` + slider(0, 0, 1, 0.3) + '</g>';
      if (fix && q < 0.4) { const jaw = 40 - 30 * sq; s += `<path d="M${xs - 70},${300 - 80 - jaw} L${xs - 240},${300 - 140 - jaw} M${xs - 70},${300 + 80 + jaw} L${xs - 240},${300 + 140 + jaw}" stroke="${ZP_DK}" stroke-width="26" stroke-linecap="round"/>`; }
      s += '</g>' + lab(330, 112, p.a || (fix ? 'squeeze the back' : 'worn slider'), seg(tl, 0.6, 1.1), INK) + lab(1300, 505, p.b || (good ? 'meshes again' : 'splits behind'), seg(tl, 1.1, 1.6), good ? ZP_G : ZP_R);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ zp_lock
  T.zp_lock = {
    custom: true,
    desc: 'Zippers: a slider seen side on with its pull tab. A short pin sticks out under the tab. On a loop the tab lies flat and the pin pokes down between two teeth, so a tug on the tape does not move the slider (red); then the tab is lifted, the pin rises out of the teeth, the slider glides along (green), and when the tab is let go the pin drops back between the teeth.',
    fields: F,
    draw(p, tl, d, t, L) {
      const q = (t * 0.3) % 1, lift = q > 0.35 && q < 0.8 ? 1 : 0, sx = 700 + 300 * clamp((q - 0.4) * 2.5), tug = lift ? 0 : 6 * Math.sin(t * 22);
      let s = zpDrift(t) + `<rect x="150" y="380" width="1460" height="40" fill="${ZP_TP}" stroke="${INK}" stroke-width="5"/>`;
      for (let x = 170; x < 1600; x += 50) s += `<rect x="${x}" y="330" width="34" height="52" rx="8" fill="${ZP_T}" stroke="${INK}" stroke-width="4"/>`;
      s += `<g transform="translate(${sx + tug} 0)"><path d="M-150,240 L150,240 L170,330 L-170,330 Z" fill="${ZP_S}" stroke="${INK}" stroke-width="6"/><g transform="rotate(${-30 * lift} -120 230)"><rect x="-120" y="210" width="300" height="34" rx="17" fill="#CED4DA" stroke="${INK}" stroke-width="5"/><rect x="${10}" y="${244}" width="14" height="${lift ? 40 : 110}" fill="${ZP_DK}" stroke="${INK}" stroke-width="3"/></g></g>`;
      s += lab(330, 140, p.a || (lift ? 'tab lifted' : 'pin between teeth'), seg(tl, 0.6, 1.1), INK) + lab(1300, 505, p.b || (lift ? 'slides' : 'held'), seg(tl, 1.1, 1.6), lift ? ZP_G : ZP_R);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ zp_boot
  T.zp_boot = {
    custom: true,
    desc: 'Zippers: an old rubber boot (a galosh) with a zipper up its side; the slider runs up and down, opening and closing the boot, beside a big year from field a. mode jacket: a leather jacket with a long zipper down the front instead.',
    fields: F,
    draw(p, tl, d, t, L) {
      const jac = p.mode === 'jacket', f = 0.5 + 0.5 * Math.sin(t * 1.4);
      let s = zpDrift(t) + `<g transform="translate(0 ${6 * Math.sin(t * 2)}) rotate(${2 * Math.sin(t * 1.1)} 640 300)">`;
      if (!jac) {
        s += `<path d="M480,90 L760,90 L760,380 Q900,390 940,460 L940,520 L420,520 L420,420 Q470,380 480,300 Z" fill="#343A40" stroke="${INK}" stroke-width="7"/><line x1="620" y1="100" x2="620" y2="440" stroke="${ZP_T}" stroke-width="12" stroke-dasharray="10 6"/>`;
        const ys = 120 + 300 * f; s += `<rect x="600" y="${ys - 22}" width="40" height="44" rx="8" fill="${ZP_S}" stroke="${INK}" stroke-width="4"/>`;
      } else {
        s += `<path d="M420,120 L540,90 L740,90 L860,120 L960,420 L880,440 L860,300 L860,520 L420,520 L420,300 L400,440 L320,420 Z" fill="#6E4B32" stroke="${INK}" stroke-width="7"/><line x1="640" y1="100" x2="640" y2="515" stroke="${ZP_T}" stroke-width="10" stroke-dasharray="10 6"/>`;
        const ys = 130 + 350 * f; s += `<rect x="620" y="${ys - 22}" width="40" height="44" rx="8" fill="${ZP_S}" stroke="${INK}" stroke-width="4"/>`;
      }
      s += '</g>' + big(1300, 300 + 8 * Math.sin(t * 2), p.a || '', 100, '#FAB005') + lab(1300, 470, p.b || (jac ? 'on clothing' : 'rubber boots'), seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L);
    },
  };
})(MK);
