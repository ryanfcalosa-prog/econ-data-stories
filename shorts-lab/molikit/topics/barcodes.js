// Topic pack: barcodes. Wide scenes (1760 x 600): ID key vs price, UPC anatomy, the 7-module digit, guard bars,
//   laser and camera engines, reflection, the waveform, print size, the checkout fan, quiet zone and damage,
//   the check digit, bullseye history and the first scan, then 2D codes.
//   templates: bc_key, bc_anatomy, bc_modules, bc_guards, bc_beam, bc_bounce, bc_wave, bc_ratio, bc_omni,
//   bc_quiet, bc_check, bc_past, bc_qr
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
  // --- your templates
  const bcRED = '#E0464E', bcBLUE = '#4C9BFF', bcGREEN = '#3FBF7F', bcORANGE = '#FF8A1F';
  const bcCard = (x, y, w, h, fill, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 16}" fill="${fill}" stroke="${INK}" stroke-width="6"/>`;
  const bcMap = (seed, n) => {
    const u = []; let tot = 0;
    for (let i = 0; i < n; i++) { const v = 1 + Math.floor(rnd(seed + i * 7) * 3); u.push(v); tot += v; }
    const a = []; let x = 0;
    for (let i = 0; i < n; i++) { a.push({ x: x / tot, w: u[i] / tot, k: i % 2 === 0 }); x += u[i]; }
    return a;
  };
  const bcBars = (x0, y0, w, h, seed, n, col, op) => {
    const a = bcMap(seed, n); let s = '';
    for (let i = 0; i < a.length; i++) if (a[i].k) s += `<rect x="${x0 + a[i].x * w}" y="${y0}" width="${a[i].w * w}" height="${h}" fill="${col || INK}" opacity="${op === undefined ? 1 : op}"/>`;
    return s;
  };
  const bcDark = (map, x0, w, x) => {
    for (let i = 0; i < map.length; i++) if (map[i].k && x >= x0 + map[i].x * w && x < x0 + (map[i].x + map[i].w) * w) return true;
    return false;
  };
  const bcSweepX = (x0, x1, t, sp) => { const q = (t * (sp || 0.5)) % 1; return lerp(x0, x1, eio(q < 0.5 ? q * 2 : 2 - q * 2)); };
  const bcLine = (x, y0, y1, col, w) => `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="${col || bcRED}" stroke-width="${w || 7}" stroke-linecap="round"/>`;
  const bcBeep = (cx, cy, t, col) => {
    let s = '';
    for (let i = 0; i < 3; i++) { const q = ((t * 0.9) + i / 3) % 1; s += `<circle cx="${cx}" cy="${cy}" r="${20 + q * 90}" fill="none" stroke="${col || bcGREEN}" stroke-width="6" opacity="${(1 - q) * 0.8}"/>`; }
    return s;
  };
  T.bc_key = {
    custom: true,
    desc: 'Barcodes: the symbol is an ID key, not a price. mode id: carton, ID tag and a crossed-out price; lookup: a query dot runs to the product file and a price tag comes back; sale: the file price flips while the printed label stays; tags: parcel, case and book all carry keys.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'id';
      let s = `<rect x="60" y="474" width="1640" height="22" rx="11" fill="${lg('#E9EEF3', '#B9C2CB')}" stroke="${INK}" stroke-width="5"/>`;
      const boxes = m === 'tags' ? [[150, 250, 210, 224], [400, 286, 200, 188], [650, 306, 180, 168]] : [[170, 196, 300, 278]];
      for (let i = 0; i < boxes.length; i++) {
        const bx = boxes[i], by = bx[1] + bob(t, 4, 0.5, i * 1.7);
        s += bcCard(bx[0], by, bx[2], bx[3], lg('#FFF6E6', '#EFD8B6'), 14);
        s += bcCard(bx[0] + 24, by + bx[3] - 128, bx[2] - 48, 104, '#FFF', 8);
        s += bcBars(bx[0] + 36, by + bx[3] - 116, bx[2] - 72, 80, 13 + i * 29, 26);
        s += bcLine(lerp(bx[0] + 36, bx[0] + bx[2] - 36, (t * 0.55 + i * 0.27) % 1), by + bx[3] - 122, by + bx[3] - 30);
        const wy = m === 'tags' ? 250 + i * 80 : 330;
        s += `<path d="M${bx[0] + bx[2]},${by + 40} L1110,${wy}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="3 12"/>`;
        const q = (t * 0.45 + i * 0.2) % 1, k = q < 0.5 ? q * 2 : 2 - q * 2;
        s += `<circle cx="${lerp(bx[0] + bx[2], 1110, k)}" cy="${lerp(by + 40, wy, k)}" r="15" fill="${q < 0.5 ? bcBLUE : bcORANGE}" stroke="${INK}" stroke-width="4"/>`;
      }
      s += bcCard(1120, 176, 440, 298, lg('#DCE6F2', '#AFC2D8'), 16);
      for (let i = 0; i < 3; i++) {
        s += bcCard(1150, 200 + i * 92, 380, 76, '#FFF', 10);
        s += `<rect x="1290" y="${230 + i * 92}" width="100" height="16" rx="8" fill="${INK}"/>`;
        s += `<circle cx="1196" cy="${238 + i * 92}" r="12" fill="${i === Math.floor(t * 1.5) % 3 ? bcGREEN : '#C9D3DE'}" stroke="${INK}" stroke-width="3"/>`;
      }
      const sw = 8 * Math.sin(t * 1.6);
      s += `<g transform="translate(940 210) rotate(${sw})"><path d="M-70,-46 L70,-46 L70,46 L-70,46 L-104,0 Z" fill="${m === 'sale' ? bcORANGE : '#FFF'}" stroke="${INK}" stroke-width="6"/><circle cx="-72" cy="0" r="12" fill="#FFF" stroke="${INK}" stroke-width="5"/></g>`;
      s += small(950, 228, '$', 52, INK);
      if (m === 'id') s += `<path d="M880,160 L1010,260 M1010,160 L880,260" stroke="${bcRED}" stroke-width="12" stroke-linecap="round"/>`;
      if (m === 'sale') s += bcBeep(940, 210, t, bcORANGE);
      s += lab(680, 120, p.a || 'ID NUMBER', seg(tl, 0.9, 1.4));
      s += lab(1340, 120, p.b || 'NOT A PRICE', seg(tl, 1.3, 1.8));
      return out(p, s, tl, L, 'city');
    },
  };
  T.bc_anatomy = {
    custom: true,
    desc: 'Barcodes: the retail strip. mode digits: bars over digit slots (wide=true draws a 13-digit EAN); parts: tinted company, item and check blocks; items: three pack versions with different codes; keypad: keys are pressed to type the digits when the label will not read.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text', c: 'text', wide: 'bool' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'digits', n = p.wide ? 13 : 12;
      let s = '';
      if (m === 'items') {
        const cards = [[160, 210, 300, 260], [620, 170, 340, 300], [1120, 230, 300, 240]];
        for (let i = 0; i < 3; i++) {
          const c = cards[i], y = c[1] + bob(t, 6, 0.45, i * 2);
          s += bcCard(c[0], y, c[2], c[3], lg('#FFF6E6', '#EFD8B6'), 14);
          s += bcCard(c[0] + 26, y + c[3] - 130, c[2] - 52, 106, '#FFF', 8);
          s += bcBars(c[0] + 38, y + c[3] - 118, c[2] - 76, 82, 31 + i * 41, 26);
          s += bcLine(lerp(c[0] + 38, c[0] + c[2] - 38, (t * 0.5 + i * 0.33) % 1), y + c[3] - 124, y + c[3] - 30);
        }
        s += lab(310, 505, p.a || 'SMALL', seg(tl, 0.8, 1.3), INK, 30);
        s += lab(790, 505, p.b || 'LARGE', seg(tl, 1.1, 1.6), INK, 30);
        s += lab(1270, 505, p.c || 'NEW FLAVOR', seg(tl, 1.4, 1.9), INK, 30);
        return out(p, s, tl, L, 'kitchen');
      }
      const cx = m === 'keypad' ? 140 : 150, cw = m === 'keypad' ? 820 : 1460, bx = cx + 60, bw = cw - 120;
      s += bcCard(cx, 150, cw, 300, '#FFF', 18);
      if (m === 'parts') {
        const segs = [[0, 0.46, '#DCEBFF'], [0.46, 0.84, '#FFE7CC'], [0.84, 1, '#DCF5E6']];
        for (let i = 0; i < segs.length; i++) s += `<rect x="${bx + segs[i][0] * bw}" y="180" width="${(segs[i][1] - segs[i][0]) * bw}" height="180" fill="${segs[i][2]}"/>`;
      }
      s += bcBars(bx, 190, bw, 170, 7, 40);
      s += bcLine(bcSweepX(bx, bx + bw, t, 0.5), 176, 366);
      const sw = bw / n, typed = Math.floor(t * 2.2) % (n + 4);
      for (let i = 0; i < n; i++) {
        const on = m === 'keypad' ? typed > i : true;
        s += `<rect x="${bx + i * sw + 6}" y="372" width="${sw - 12}" height="58" rx="8" fill="${on ? '#FFF' : '#EFEFEF'}" stroke="${INK}" stroke-width="4"/>`;
        if (on) s += small(bx + i * sw + sw / 2, 414, '#', 34, i === n - 1 ? '#2E7D52' : '#5B4A40');
      }
      if (m === 'keypad') {
        s += bcCard(1020, 150, 560, 320, lg('#E6EBF0', '#B9C2CB'), 18);
        const hot = Math.floor(t * 2.2) % 12;
        for (let i = 0; i < 12; i++) {
          const kx = 1050 + (i % 3) * 175, ky = 172 + Math.floor(i / 3) * 74;
          s += bcCard(kx, ky, 150, 60, i === hot ? bcORANGE : '#FFF', 10);
          s += `<circle cx="${kx + 75}" cy="${ky + 30}" r="9" fill="${INK}" opacity="0.45"/>`;
        }
        s += lab(550, 505, p.a || 'KEYED BY HAND', seg(tl, 0.9, 1.4), INK, 30);
        s += lab(1300, 505, p.b || 'CHECKED AGAIN', seg(tl, 1.2, 1.7), INK, 30);
        return out(p, s, tl, L, 'city');
      }
      if (m === 'parts') {
        s += lab(bx + bw * 0.23, 112, p.a || 'COMPANY', seg(tl, 0.8, 1.3), INK, 30);
        s += lab(bx + bw * 0.65, 112, p.b || 'ITEM', seg(tl, 1.1, 1.6), INK, 30);
        s += lab(bx + bw * 0.92, 112, p.c || 'CHECK DIGIT', seg(tl, 1.4, 1.9), INK, 30);
      } else {
        s += lab(bx + bw * 0.25, 112, p.a || 'UPC-A', seg(tl, 0.9, 1.4), INK, 30);
        s += lab(bx + bw * 0.75, 112, p.b || '12 DIGITS', seg(tl, 1.2, 1.7), INK, 30);
      }
      return out(p, s, tl, L, 'lab');
    },
  };
  T.bc_modules = {
    custom: true,
    desc: 'Barcodes: one digit zoomed into its seven modules. mode units: the equal slots fill in, a highlight marches across them and a bracket measures the slice; pattern: the same slots with the inverted right-hand copy underneath.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'units', pat = [0, 0, 1, 1, 0, 0, 1];
      const x0 = 300, w = 1160, u = w / 7, y0 = 170, h = 190, hot = Math.floor(t * 2) % 7;
      let s = bcCard(x0 - 30, y0 - 30, w + 60, h + 60, '#FFF', 16);
      for (let i = 0; i < 7; i++) {
        const k = seg(tl, 0.2 + i * 0.1, 0.6 + i * 0.1);
        s += `<rect x="${x0 + i * u}" y="${y0}" width="${u}" height="${h * k}" fill="${pat[i] ? INK : '#FFF'}" stroke="${INK}" stroke-width="4"/>`;
        if (i === hot) s += `<rect x="${x0 + i * u + 8}" y="${y0 + 8}" width="${u - 16}" height="${h - 16}" fill="none" stroke="${bcORANGE}" stroke-width="8" opacity="${0.45 + 0.45 * Math.sin(t * 6)}"/>`;
      }
      if (m === 'pattern') {
        for (let i = 0; i < 7; i++) s += `<rect x="${x0 + i * u}" y="400" width="${u}" height="74" fill="${pat[i] ? '#FFF' : INK}" stroke="${INK}" stroke-width="4" opacity="0.92"/>`;
        s += small(180, 446, 'OTHER SIDE', 26, '#5B4A40');
        s += bcLine(bcSweepX(x0, x0 + w, t, 0.5), y0 - 20, 490);
      } else {
        for (let i = 0; i < 7; i++) s += `<circle cx="${x0 + i * u + u / 2}" cy="412" r="18" fill="${pat[i] ? INK : '#FFF'}" stroke="${INK}" stroke-width="4"/>`;
        s += `<path d="M${x0},444 L${x0},462 L${x0 + w},462 L${x0 + w},444" fill="none" stroke="${INK}" stroke-width="5"/>`;
        s += bcLine(bcSweepX(x0, x0 + w, t, 0.5), y0 - 20, 380);
      }
      s += lab(880, 116, p.a || 'PER DIGIT', seg(tl, 0.9, 1.4), INK, 30);
      s += lab(880, 505, p.b || '7 UNITS', seg(tl, 1.2, 1.7), INK, 30);
      return out(p, s, tl, L, 'lab');
    },
  };
  T.bc_guards = {
    custom: true,
    desc: 'Barcodes: guard bars and reading direction. mode guards: the taller start, centre and end bars pulse red; flip: the symbol turns over edge-on while the left and right halves stay colour-coded.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'guards', x0 = 260, w = 1240, y0 = 180, h = 190;
      const fx = m === 'flip' ? Math.cos(t * 0.55) : 1, ang = m === 'flip' ? 6 * Math.sin(t * 1.1) : 0;
      let g = bcCard(x0 - 40, y0 - 40, w + 80, h + 120, '#FFF', 16);
      if (m === 'flip') {
        g += `<rect x="${x0}" y="${y0 - 10}" width="${w * 0.44}" height="${h + 20}" fill="#DCEBFF"/>`;
        g += `<rect x="${x0 + w * 0.56}" y="${y0 - 10}" width="${w * 0.44}" height="${h + 20}" fill="#FFE7CC"/>`;
      }
      g += bcBars(x0, y0, w, h, 5, 44);
      const gp = [0.02, 0.045, 0.485, 0.51, 0.955, 0.98];
      for (let i = 0; i < gp.length; i++) {
        const gx = x0 + gp[i] * w, pulse = 0.55 + 0.45 * Math.sin(t * 4 + i);
        g += `<rect x="${gx}" y="${y0}" width="14" height="${h + 56}" fill="${m === 'guards' ? bcRED : INK}" opacity="${m === 'guards' ? pulse : 1}"/>`;
      }
      g += bcLine(bcSweepX(x0, x0 + w, t, 0.45), y0 - 30, y0 + h + 70);
      let s = `<g transform="translate(880 300) rotate(${ang}) scale(${fx} 1) translate(-880 -300)">${g}</g>`;
      s += lab(560, 116, p.a || 'GUARD BARS', seg(tl, 0.9, 1.4), INK, 30);
      s += lab(1240, 116, p.b || 'NOT DIGITS', seg(tl, 1.2, 1.7), INK, 30);
      return out(p, s, tl, L, 'lab');
    },
  };
  T.bc_beam = {
    custom: true,
    desc: 'Barcodes: the scan engine. mode laser: a red diode hits a spinning polygon mirror that sweeps the line over the label; imager: a camera floods the label with light and snaps the whole code in a repeating flash.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'laser';
      let s = bcCard(880, 140, 700, 230, '#FFF', 16);
      s += bcBars(920, 170, 620, 150, 17, 34);
      s += `<path d="M180,520 L760,520 L700,380 L240,380 Z" fill="${lg('#D5DCE3', '#8C96A3')}" stroke="${INK}" stroke-width="7"/>`;
      s += bcCard(230, 356, 480, 30, '#CFE6F5', 8);
      if (m === 'laser') {
        const mx = 470, my = 452, rot = (t * 220) % 360;
        s += `<g transform="rotate(${rot} ${mx} ${my})"><path d="M${mx - 46},${my - 26} L${mx},${my - 52} L${mx + 46},${my - 26} L${mx + 46},${my + 26} L${mx},${my + 52} L${mx - 46},${my + 26} Z" fill="${lg('#E9EEF3', '#9AA3AE')}" stroke="${INK}" stroke-width="6"/></g>`;
        s += `<circle cx="270" cy="470" r="26" fill="${bcRED}" stroke="${INK}" stroke-width="6"/>`;
        s += `<line x1="296" y1="470" x2="${mx - 40}" y2="${my}" stroke="${bcRED}" stroke-width="7"/>`;
        const hx = bcSweepX(920, 1540, t, 0.9);
        s += `<line x1="${mx}" y1="${my - 40}" x2="${hx}" y2="245" stroke="${bcRED}" stroke-width="6" opacity="0.9"/>`;
        s += `<circle cx="${hx}" cy="245" r="14" fill="#FFF" stroke="${bcRED}" stroke-width="6"/>`;
        s += bcLine(hx, 160, 330, bcRED, 5);
      } else {
        const fl = (t * 0.8) % 1, flash = fl > 0.8 ? 1 - (fl - 0.8) / 0.2 : 0;
        s += `<path d="M470,415 L900,150 L1560,150 L1560,360 L900,360 Z" fill="#FFE9A8" opacity="${0.22 + 0.22 * Math.sin(t * 3)}"/>`;
        s += bcCard(380, 400, 220, 110, lg('#5B6470', '#2E343C'), 14);
        s += `<circle cx="490" cy="455" r="42" fill="${lg('#9FD8F5', '#2F6FD9')}" stroke="${INK}" stroke-width="7"/>`;
        s += `<rect x="880" y="140" width="700" height="230" rx="16" fill="#FFF" opacity="${flash * 0.7}"/>`;
        s += bcCard(1080, 420, 300, 110, '#FFF', 10);
        s += bcBars(1100, 440, 260, 70, 17, 34);
        s += `<rect x="1080" y="420" width="300" height="110" rx="10" fill="none" stroke="${bcGREEN}" stroke-width="${4 + 5 * flash}"/>`;
      }
      s += lab(300, 120, p.a || 'RED BEAM', seg(tl, 0.9, 1.4), INK, 30);
      s += lab(700, 120, p.b || 'SPINNING MIRROR', seg(tl, 1.2, 1.7), INK, 30);
      return out(p, s, tl, L, 'lab');
    },
  };
  T.bc_bounce = {
    custom: true,
    desc: 'Barcodes: light in, light back. mode contrast: photons bounce off white spaces and die on black bars; sensor: the photocell meter follows the sweep; red: red bars reflect like paper so the meter never dips; dark: a dark panel absorbs everywhere.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'contrast', x0 = 260, w = 1240, y0 = 250, h = 150;
      const barCol = m === 'red' ? bcRED : INK, panel = m === 'dark' ? '#2F4F8F' : '#FFF', map = bcMap(23, 36);
      let s = bcCard(x0 - 40, y0 - 30, w + 80, h + 60, panel, 14);
      s += bcBars(x0, y0, w, h, 23, 36, barCol);
      s += bcCard(180, 100, 180, 90, lg('#5B6470', '#2E343C'), 12);
      s += bcCard(1400, 100, 180, 90, lg('#5B6470', '#2E343C'), 12);
      s += `<circle cx="270" cy="190" r="16" fill="${bcRED}"/>`;
      s += `<circle cx="1490" cy="190" r="16" fill="${bcGREEN}"/>`;
      if (m === 'sensor') s += bcBeep(1490, 190, t, bcGREEN);
      for (let i = 0; i < 10; i++) {
        const q = ((t * 0.7) + i / 10) % 1, px = x0 + ((i / 10 + t * 0.05) % 1) * w;
        const dark = bcDark(map, x0, w, px);
        const refl = m === 'red' ? true : (m === 'dark' ? false : !dark);
        const xx = q < 0.5 ? lerp(270, px, q * 2) : (refl ? lerp(px, 1490, (q - 0.5) * 2) : px);
        const yy = q < 0.5 ? lerp(200, y0, q * 2) : (refl ? lerp(y0, 200, (q - 0.5) * 2) : y0 + 22);
        const op = q < 0.5 ? 1 : (refl ? 1 : Math.max(0, 1 - (q - 0.5) * 4));
        s += `<circle cx="${xx}" cy="${yy}" r="11" fill="${bcRED}" opacity="${op}"/>`;
      }
      const sx = bcSweepX(x0, x0 + w, t, 0.5), darkNow = bcDark(map, x0, w, sx);
      const lvl = m === 'red' ? 0.9 : (m === 'dark' ? 0.12 : (darkNow ? 0.12 : 0.9));
      s += bcCard(1610, 250, 80, 200, '#FFF', 10);
      s += `<rect x="1624" y="${440 - 176 * lvl}" width="52" height="${176 * lvl}" rx="8" fill="${bcGREEN}"/>`;
      s += small(1650, 486, 'LIGHT', 26, '#5B4A40');
      s += bcLine(sx, y0 - 24, y0 + h + 24);
      s += lab(620, 120, p.a || 'REFLECTED', seg(tl, 0.9, 1.4), INK, 30);
      s += lab(1150, 120, p.b || 'ABSORBED', seg(tl, 1.2, 1.7), INK, 30);
      return out(p, s, tl, L, 'lab');
    },
  };
  T.bc_wave = {
    custom: true,
    desc: 'Barcodes: the reflected signal. mode wave: a cursor sweeps the strip and rides the square wave below; blur: the same signal arrives rounded and the decoder marks the edges it rebuilds from.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'wave', x0 = 220, w = 1320, map = bcMap(23, 36), hi = 350, lo = 480;
      let s = bcCard(x0 - 30, 96, w + 60, 150, '#FFF', 12);
      s += bcBars(x0, 116, w, 110, 23, 36);
      const sx = bcSweepX(x0, x0 + w, t, 0.5);
      s += bcLine(sx, 100, 242);
      s += bcCard(x0 - 30, 320, w + 60, 190, '#FFF', 12);
      let dpath = `M${x0},${lo}`;
      for (let i = 0; i < map.length; i++) {
        const xa = x0 + map[i].x * w, xb = xa + map[i].w * w, y = map[i].k ? lo : hi;
        dpath += ` L${xa},${y} L${xb},${y}`;
      }
      s += `<path d="${dpath}" fill="none" stroke="${m === 'blur' ? '#9AA3AE' : bcBLUE}" stroke-width="${m === 'blur' ? 15 : 7}" stroke-linejoin="round" stroke-linecap="round" opacity="${m === 'blur' ? 0.85 : 1}"/>`;
      if (m === 'blur') for (let i = 0; i < map.length; i++) {
        const xa = x0 + map[i].x * w;
        s += `<line x1="${xa}" y1="332" x2="${xa}" y2="498" stroke="${bcGREEN}" stroke-width="3" stroke-dasharray="6 8" opacity="${0.3 + 0.4 * Math.abs(Math.sin(t * 3 + i))}"/>`;
      }
      const cy = bcDark(map, x0, w, sx) ? lo : hi;
      s += `<line x1="${sx}" y1="330" x2="${sx}" y2="500" stroke="${bcRED}" stroke-width="5"/>`;
      s += `<circle cx="${sx}" cy="${cy}" r="14" fill="${bcRED}" stroke="#FFF" stroke-width="4"/>`;
      s += lab(430, 282, p.a || 'WIDTHS MATTER', seg(tl, 0.9, 1.4), INK, 30);
      s += lab(1240, 282, p.b || 'HIGH AND LOW', seg(tl, 1.2, 1.7), INK, 30);
      return out(p, s, tl, L, 'lab');
    },
  };
  T.bc_ratio = {
    custom: true,
    desc: 'Barcodes: print size. mode scale: the same pattern printed small and large, both breathing together; range: the symbol grows and shrinks along a track between the 80% and 200% marks.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'scale';
      let s = '';
      if (m === 'scale') {
        const k = 1 + 0.06 * Math.sin(t * 1.2), sm = 300 * k, bg2 = 700 * k;
        s += bcCard(200, 220, sm + 60, 170, '#FFF', 12);
        s += bcBars(230, 250, sm, 110, 29, 30);
        s += bcCard(760, 170, bg2 + 60, 250, '#FFF', 14);
        s += bcBars(790, 200, bg2, 190, 29, 30);
        s += bcLine(bcSweepX(230, 230 + sm, t, 0.6), 240, 370);
        s += bcLine(bcSweepX(790, 790 + bg2, t, 0.6), 190, 400);
        s += lab(400, 470, p.a || 'SMALL PRINT', seg(tl, 0.9, 1.4), INK, 30);
        s += lab(1200, 470, p.b || 'BIG PRINT', seg(tl, 1.2, 1.7), INK, 30);
      } else {
        const q = (Math.sin(t * 0.8) + 1) / 2, bw = 420 * lerp(0.8, 2.0, q);
        s += bcCard(880 - bw / 2 - 30, 200, bw + 60, 200, '#FFF', 12);
        s += bcBars(880 - bw / 2, 230, bw, 140, 29, 30);
        s += `<rect x="260" y="452" width="1240" height="18" rx="9" fill="${bcGREEN}" opacity="0.55"/>`;
        s += `<rect x="260" y="452" width="1240" height="18" rx="9" fill="none" stroke="${INK}" stroke-width="4"/>`;
        s += `<circle cx="${lerp(260, 1500, q)}" cy="461" r="22" fill="${bcORANGE}" stroke="${INK}" stroke-width="5"/>`;
        s += lab(260, 512, p.a || '80%', seg(tl, 0.8, 1.3), INK, 28);
        s += lab(1500, 512, p.b || '200%', seg(tl, 1.1, 1.6), INK, 28);
      }
      return out(p, s, tl, L, 'kitchen');
    },
  };
  T.bc_omni = {
    custom: true,
    desc: 'Barcodes: the checkout fan. A star of laser lines sweeps out of the counter glass while a carton turns above it; whenever the sweep lands on the code the reader flashes and beeps.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = bcCard(420, 430, 920, 110, lg('#D5DCE3', '#8C96A3'), 16);
      s += bcCard(470, 448, 820, 74, '#CFE6F5', 10);
      const cx = 880, cy = 470;
      for (let i = 0; i < 12; i++) {
        const a0 = -Math.PI / 2 + (i - 5.5) * 0.16 + 0.12 * Math.sin(t * 1.3 + i);
        const len = 330 + 40 * Math.sin(t * 2 + i), op = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.1 + i * 0.7));
        s += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a0) * len}" y2="${cy + Math.sin(a0) * len}" stroke="${bcRED}" stroke-width="4" opacity="${op}"/>`;
      }
      const ang = 26 * Math.sin(t * 0.9), by = 210 + bob(t, 8, 0.6, 0);
      s += `<g transform="rotate(${ang} 880 ${by + 90})">` + bcCard(740, by, 280, 190, lg('#FFF6E6', '#EFD8B6'), 14) + bcCard(766, by + 96, 228, 76, '#FFF', 8) + bcBars(778, by + 106, 204, 56, 41, 26) + `</g>`;
      if ((t * 0.8) % 1 > 0.6) s += bcBeep(880, by + 130, t, bcGREEN);
      s += lab(300, 140, p.a || 'ANY ANGLE', seg(tl, 0.9, 1.4));
      s += lab(1450, 140, p.b || 'CROSSING LINES', seg(tl, 1.2, 1.7));
      return out(p, s, tl, L, 'city');
    },
  };
  T.bc_quiet = {
    custom: true,
    desc: 'Barcodes: what stops a read. mode margin: a logo slides into the blank quiet zone and the read fails, then retreats; curve: the symbol wraps around a bottle so its ends fade away; damage: a scratch crosses the bars and the reader finds a path above it.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'margin';
      let s = '';
      if (m === 'curve') {
        s += `<path d="M700,120 L1060,120 L1060,180 Q1120,240 1120,330 L1120,470 Q1120,510 1080,510 L680,510 Q640,510 640,470 L640,330 Q640,240 700,180 Z" fill="${lg('#DFF3E6', '#A9D8BF')}" stroke="${INK}" stroke-width="7"/>`;
        const map = bcMap(37, 30), k = 2 * Math.sin(1.1);
        for (let i = 0; i < map.length; i++) {
          if (!map[i].k) continue;
          const xa = 660 + 440 * (0.5 + Math.sin((map[i].x - 0.5) * 2.2) / k);
          const wa = 440 * (Math.sin((map[i].x + map[i].w - 0.5) * 2.2) - Math.sin((map[i].x - 0.5) * 2.2)) / k;
          const mid = map[i].x + map[i].w / 2, fade = 0.2 + 0.8 * Math.max(0, Math.cos((mid - 0.5) * 2.2));
          s += `<rect x="${xa}" y="290" width="${Math.max(1, wa)}" height="150" fill="${INK}" opacity="${fade}"/>`;
        }
        s += bcLine(bcSweepX(700, 1060, t, 0.5), 270, 460);
        s += lab(330, 200, p.a || 'WRAPPED ENDS', seg(tl, 0.9, 1.4), INK, 30);
        s += lab(1420, 200, p.b || 'OUT OF SIGHT', seg(tl, 1.2, 1.7), INK, 30);
        return out(p, s, tl, L, 'kitchen');
      }
      s += bcCard(240, 160, 1280, 290, '#FFF', 16);
      s += `<rect x="270" y="190" width="120" height="230" fill="#DCF5E6"/>`;
      s += `<rect x="1370" y="190" width="120" height="230" fill="#DCF5E6"/>`;
      s += bcBars(410, 200, 940, 210, 43, 34);
      if (m === 'margin') {
        const q = (t * 0.35) % 1, intr = q < 0.5 ? eo(q * 2) : eo(2 - q * 2), lx = lerp(1620, 1400, intr);
        s += `<g transform="translate(${lx} 300)"><circle r="70" fill="${bcORANGE}" stroke="${INK}" stroke-width="6"/><path d="M-30,-20 L30,-20 M-30,10 L20,10" stroke="${INK}" stroke-width="8" stroke-linecap="round"/></g>`;
        const bad = intr > 0.55;
        s += `<g transform="translate(880 500) scale(${eb(clamp(seg(tl, 1, 1.5)))})">` + (bad ? `<path d="M-26,-26 L26,26 M26,-26 L-26,26" stroke="${bcRED}" stroke-width="12" stroke-linecap="round"/>` : `<path d="M-28,0 L-8,22 L28,-22" fill="none" stroke="${bcGREEN}" stroke-width="12" stroke-linecap="round"/>`) + `</g>`;
      } else {
        const yy = 300 + 10 * Math.sin(t * 2);
        s += `<path d="M410,${yy} q120,-26 240,4 q160,26 300,-6 q140,-24 400,8" fill="none" stroke="#FFF" stroke-width="16" stroke-linecap="round"/>`;
        const sy = 232 + 40 * (0.5 + 0.5 * Math.sin(t * 0.9));
        s += `<line x1="410" y1="${sy}" x2="1350" y2="${sy}" stroke="${bcRED}" stroke-width="6"/>`;
        s += bcBeep(1420, sy, t, bcGREEN);
      }
      s += lab(560, 116, p.a || 'QUIET ZONE', seg(tl, 0.9, 1.4), INK, 30);
      s += lab(1240, 116, p.b || 'CROWDED', seg(tl, 1.2, 1.7), INK, 30);
      return out(p, s, tl, L, 'kitchen');
    },
  };
  T.bc_check = {
    custom: true,
    desc: 'Barcodes: the checksum. mode calc: a highlight marches over the payload slots and feeds the check digit; verify: calculated and printed digits are compared and the read passes or is rejected; score: two error figures, scanner versus keypad.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'calc';
      let s = '';
      if (m === 'score') {
        s += bcCard(140, 150, 660, 320, '#FFF', 18);
        s += bcCard(960, 150, 660, 320, '#FFF', 18);
        s += small(470, 220, '1 ERROR IN', 32, '#5B4A40');
        s += small(1290, 220, '1 ERROR IN', 32, '#5B4A40');
        s += big(470, 330, p.a || '394,000', 86);
        s += big(1290, 330, p.b || '300', 86);
        s += `<rect x="200" y="382" width="540" height="26" rx="13" fill="${bcGREEN}" opacity="${0.55 + 0.35 * Math.sin(t * 2)}"/>`;
        s += `<rect x="1020" y="382" width="540" height="26" rx="13" fill="${bcRED}" opacity="${0.55 + 0.35 * Math.sin(t * 2 + 1)}"/>`;
        s += lab(470, 505, 'SCANNER READS', seg(tl, 0.9, 1.4), INK, 30);
        s += lab(1290, 505, 'TYPED BY HAND', seg(tl, 1.2, 1.7), INK, 30);
        return out(p, s, tl, L, 'lab');
      }
      const x0 = 200, w = 1360, n = 12, sw = w / n, hot = Math.floor(t * 3) % 11;
      s += bcCard(x0 - 30, 130, w + 60, 150, '#FFF', 16);
      for (let i = 0; i < n; i++) {
        const last = i === n - 1;
        s += `<rect x="${x0 + i * sw + 8}" y="160" width="${sw - 16}" height="90" rx="10" fill="${last ? '#DCF5E6' : (i === hot && m === 'calc' ? '#FFE7CC' : '#F2F5F8')}" stroke="${INK}" stroke-width="4"/>`;
        s += small(x0 + i * sw + sw / 2, 222, '#', 40, last ? '#2E7D52' : '#5B4A40');
      }
      if (m === 'calc') {
        s += `<path d="M${x0 + 5.5 * sw},290 L${x0 + 5.5 * sw},350 L${x0 + 11.5 * sw},350 L${x0 + 11.5 * sw},290" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="3 12"/>`;
        s += `<circle cx="${lerp(x0 + 5.5 * sw, x0 + 11.5 * sw, (t * 0.6) % 1)}" cy="350" r="15" fill="${bcORANGE}" stroke="${INK}" stroke-width="4"/>`;
        s += bcCard(660, 390, 440, 110, lg('#FFF6E6', '#EFD8B6'), 14);
        s += small(880, 442, 'SUM', 44, INK);
        s += `<rect x="700" y="466" width="${360 * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.5)))}" height="14" rx="7" fill="${bcORANGE}"/>`;
      } else {
        const ok = ((t * 0.4) % 1) < 0.6;
        s += bcCard(240, 330, 520, 130, '#FFF', 14);
        s += bcCard(1000, 330, 520, 130, '#FFF', 14);
        s += small(500, 410, 'CALCULATED', 36, '#5B4A40');
        s += small(1260, 410, 'PRINTED', 36, '#5B4A40');
        s += `<g transform="translate(880 395) scale(${1 + 0.08 * Math.sin(t * 4)})">` + (ok ? `<path d="M-40,0 L-12,32 L44,-30" fill="none" stroke="${bcGREEN}" stroke-width="14" stroke-linecap="round"/>` : `<path d="M-36,-32 L36,32 M36,-32 L-36,32" stroke="${bcRED}" stroke-width="14" stroke-linecap="round"/>`) + `</g>`;
      }
      s += lab(500, 100, p.a || '11 DIGITS', seg(tl, 0.9, 1.4), INK, 30);
      s += lab(1300, 100, p.b || 'CHECK DIGIT', seg(tl, 1.2, 1.7), INK, 30);
      return out(p, s, tl, L, 'lab');
    },
  };
  T.bc_past = {
    custom: true,
    desc: 'Barcode history. mode rings: the bullseye patent target pulses beside its year; stripes: the rings collapse while bars grow; gum: a pack rides the checkout belt past the glass and beeps; today: a wall of codes with the daily totals.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'rings';
      let s = '';
      if (m === 'rings' || m === 'stripes') {
        const shrink = m === 'stripes' ? 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(t * 0.6)) : 1;
        for (let i = 6; i >= 1; i--) {
          const r = i * 34 * shrink + 4 * Math.sin(t * 2 + i);
          s += `<circle cx="480" cy="300" r="${r}" fill="${i % 2 ? '#FFF' : INK}" stroke="${INK}" stroke-width="4"/>`;
        }
        if (m === 'stripes') {
          s += bcCard(900, 170, 620, 260, '#FFF', 14);
          s += bcBars(930, 200, 560, 200 * (1 - shrink) + 10, 47, 34);
          s += bcLine(bcSweepX(930, 1490, t, 0.6), 190, 410);
        } else {
          s += big(1230, 330, '1952', 110);
          s += `<circle cx="480" cy="300" r="${232 + 18 * Math.sin(t * 1.5)}" fill="none" stroke="${bcORANGE}" stroke-width="6" opacity="0.6"/>`;
        }
        s += lab(480, 505, p.a || 'RINGS, NOT BARS', seg(tl, 0.9, 1.4), INK, 30);
        s += lab(1230, 505, p.b || 'PATENTED', seg(tl, 1.2, 1.7), INK, 30);
        return out(p, s, tl, L, 'city');
      }
      if (m === 'gum') {
        s += `<rect x="120" y="400" width="1000" height="70" rx="12" fill="${lg('#5B6470', '#2E343C')}" stroke="${INK}" stroke-width="6"/>`;
        for (let i = 0; i < 14; i++) s += `<rect x="${130 + ((i * 72 + t * 90) % 960)}" y="410" width="16" height="50" rx="6" fill="#8C96A3"/>`;
        s += bcCard(560, 384, 220, 26, '#CFE6F5', 6);
        const px = 160 + ((t * 130) % 880);
        s += `<g transform="translate(${px} 326)">` + bcCard(0, 0, 190, 70, lg('#EAF7EE', '#BFE3CB'), 10) + bcBars(14, 14, 162, 42, 53, 24) + `</g>`;
        if (px > 520 && px < 760) s += bcBeep(670, 356, t, bcGREEN);
        s += bcCard(1220, 150, 340, 320, '#FFF', 10);
        for (let i = 0; i < 6; i++) s += `<rect x="1250" y="${180 + ((i * 46 + t * 26) % 260)}" width="${200 - (i % 3) * 40}" height="12" rx="6" fill="#C9D3DE"/>`;
        s += lab(400, 130, p.a || "WRIGLEY'S GUM", seg(tl, 0.9, 1.4), INK, 30);
        s += lab(1390, 505, p.b || 'TROY, OHIO', seg(tl, 1.2, 1.7), INK, 30);
        return out(p, s, tl, L, 'city');
      }
      for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
        const x = 180 + c * 180, y = 150 + r * 110, k = 0.55 + 0.45 * Math.abs(Math.sin(t * 2 + r * 2 + c));
        s += bcCard(x, y, 150, 84, '#FFF', 8);
        s += bcBars(x + 12, y + 14, 126, 56, 61 + r * 8 + c, 20, INK, k);
      }
      s += lab(480, 505, p.a || '10 BILLION A DAY', seg(tl, 0.9, 1.4), INK, 30);
      s += lab(1280, 505, p.b || '1 BILLION PRODUCTS', seg(tl, 1.2, 1.7), INK, 30);
      return out(p, s, tl, L, 'city');
    },
  };
  T.bc_qr = {
    custom: true,
    desc: '2D codes. mode code: a QR square with a sweeping read highlight; finder: the three corner targets pulse beside the 1:1:3:1:1 band strip; damage: a stain covers part of the square and it still reads; side: a thin barcode beside a square code with a note above.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text', note: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'code';
      const bcFinder = (fx, fy, u, hot) => `<rect x="${fx}" y="${fy}" width="${7 * u}" height="${7 * u}" fill="${INK}"/><rect x="${fx + u}" y="${fy + u}" width="${5 * u}" height="${5 * u}" fill="#FFF"/><rect x="${fx + 2 * u}" y="${fy + 2 * u}" width="${3 * u}" height="${3 * u}" fill="${hot ? bcORANGE : INK}"/>`;
      const bcSquare = (qx, qy, size, seed, hotRow, stain) => {
        const n = 21, u = size / n;
        let g = `<rect x="${qx - 12}" y="${qy - 12}" width="${size + 24}" height="${size + 24}" rx="10" fill="#FFF" stroke="${INK}" stroke-width="6"/>`;
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
          if ((r < 8 && c < 8) || (r < 8 && c > n - 9) || (r > n - 9 && c < 8)) continue;
          if (rnd(seed + r * 31 + c * 7) > 0.5) g += `<rect x="${qx + c * u}" y="${qy + r * u}" width="${u}" height="${u}" fill="${r === hotRow ? bcORANGE : INK}"/>`;
        }
        g += bcFinder(qx, qy, u, hotRow < 8);
        g += bcFinder(qx + (n - 7) * u, qy, u, hotRow < 8);
        g += bcFinder(qx, qy + (n - 7) * u, u, hotRow > n - 9);
        if (stain) g += `<path d="M${qx + size * 0.5},${qy + size * 0.55} q60,-40 120,10 q40,60 -20,110 q-90,30 -130,-40 q-20,-60 30,-80 Z" fill="#8B6B4A" opacity="0.75"/>`;
        return g;
      };
      let s = '';
      const hotRow = Math.floor(t * 6) % 21;
      if (m === 'finder') {
        s += bcSquare(300, 140, 340, 91, hotRow, false);
        const bands = [1, 1, 3, 1, 1], u = 40;
        let bx = 1050;
        for (let i = 0; i < bands.length; i++) {
          s += `<rect x="${bx}" y="230" width="${bands[i] * u}" height="110" fill="${i % 2 ? '#FFF' : INK}" stroke="${INK}" stroke-width="4"/>`;
          bx += bands[i] * u;
        }
        s += `<rect x="1040" y="220" width="${7 * u + 20}" height="130" rx="10" fill="none" stroke="${bcORANGE}" stroke-width="${5 + 4 * Math.abs(Math.sin(t * 3))}"/>`;
        s += lab(1190, 150, p.b || 'FINDER PATTERN', seg(tl, 1.2, 1.7), INK, 30);
        s += lab(1190, 420, p.a || '1:1:3:1:1', seg(tl, 0.9, 1.4), INK, 30);
        return out(p, s, tl, L, 'lab');
      }
      if (m === 'side') {
        s += bcCard(150, 220, 610, 180, '#FFF', 14);
        s += bcBars(180, 250, 550, 120, 71, 32);
        s += bcLine(bcSweepX(180, 730, t, 0.6), 240, 380);
        s += bcSquare(1080, 150, 300, 97, hotRow, false);
        if (p.note) s += big(880, 150, p.note, 60);
        s += lab(450, 480, p.a || 'STRIPES', seg(tl, 0.9, 1.4), INK, 30);
        s += lab(1230, 505, p.b || 'SQUARES', seg(tl, 1.2, 1.7), INK, 30);
        return out(p, s, tl, L, 'city');
      }
      s += bcSquare(620, 130, 340, 83, hotRow, m === 'damage');
      s += `<rect x="596" y="106" width="388" height="388" rx="14" fill="none" stroke="${m === 'damage' ? bcGREEN : bcBLUE}" stroke-width="${5 + 4 * Math.abs(Math.sin(t * 2.4))}"/>`;
      if (m === 'damage') s += `<g transform="translate(1420 350) scale(${1 + 0.08 * Math.sin(t * 4)})"><path d="M-44,0 L-14,34 L48,-34" fill="none" stroke="${bcGREEN}" stroke-width="14" stroke-linecap="round"/></g>`;
      s += lab(300, 150, p.a || '2D CODE', seg(tl, 0.9, 1.4), INK, 30);
      s += lab(1420, 150, p.b || '2000 CHARACTERS', seg(tl, 1.2, 1.7), INK, 30);
      return out(p, s, tl, L, 'city');
    },
  };
})(MK);
