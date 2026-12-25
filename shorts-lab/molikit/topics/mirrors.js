// Topic pack: mirrors. Wide scenes (1760 x 600): a mirror’s layers, the law of reflection,
// flat-mirror images, front/back reversal, curved mirrors, two-way glass and silvering.
//   templates: mi_silver, mi_scatter, mi_ray, mi_flat, mi_swap, mi_curved,
//              mi_two_way, mi_history, mi_edge, mi_ghost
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
  const lab = (x, y, text, k = 1, col = INK, size = 30) => {
    if (k <= 0 || !text || !String(text).trim()) return '';
    const w = 44 + MK.textW(text, size, 800) * 0.92;
    return `<g transform="translate(${x} ${y}) scale(${eb(clamp(k))})" filter="url(#soft)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 2}" rx="${size}" fill="#FFF" stroke="${col}" stroke-width="5"/><text y="${size * 0.36}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  };
  const lead = (x0, y0, x1, y1, k) => k <= 0 || MK.CLEAN ? '' : `<path d="M${x0},${y0} L${lerp(x0, x1, clamp(k))},${lerp(y0, y1, clamp(k))}" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11"/><circle cx="${x1}" cy="${y1}" r="${9 * clamp(k * 2 - 1)}" fill="#FFF" stroke="${INK}" stroke-width="4"/>`;
  const big = (x, y, text, size = 84, col = '#FF8A1F') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" stroke="${INK}" stroke-width="${size / 9}" paint-order="stroke" data-k="widget">${esc(text)}</text>`;
  const small = (x, y, text, size = 30, col = '#5B4A40') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const T = MK.TEMPLATES;
  const titleOver = (p, tl, L) => MK.title(L, p.title, seg(tl, 0.1, 0.45));
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'living_room', stage: '', over: wide(L, s) + titleOver(p, tl, L) });

  // --- shared mirror helpers (mi prefix)
  const miRay = (x0, y0, x1, y1, col = '#FFD43B', k = 1, dash = '') => `<line x1="${x0}" y1="${y0}" x2="${lerp(x0, x1, clamp(k))}" y2="${lerp(y0, y1, clamp(k))}" stroke="${col}" stroke-width="7" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
  const miPhoton = (x0, y0, x1, y1, q, col = '#FFD43B', r = 11) => {
    const x = lerp(x0, x1, clamp(q)), y = lerp(y0, y1, clamp(q));
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${INK}" stroke-width="4"/>`;
  };
  const miMirror = (x, y, w, h) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${lg('#E6F6FF', '#9AD0EE')}" stroke="${INK}" stroke-width="7"/><rect x="${x - 7}" y="${y + 10}" width="14" height="${h - 20}" fill="#C7CDD5"/>`;
  const miArrow = (x, y, len, col = '#FF8A1F', dashed = false, up = true) => {
    const d = up ? -len : len, tip = y + d, base = tip + (up ? 22 : -22);
    return `<line x1="${x}" y1="${y}" x2="${x}" y2="${tip}" stroke="${col}" stroke-width="10" stroke-linecap="round" ${dashed ? 'stroke-dasharray="18 14"' : ''}/><path d="M${x - 18},${base} L${x},${tip} L${x + 18},${base}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`;
  };
  const miCard = (x, y, sx, op = 1) => `<g transform="translate(${x} ${y}) scale(${sx} 1)" opacity="${op}"><rect x="-90" y="-120" width="180" height="240" rx="14" fill="#FFFDF2" stroke="${INK}" stroke-width="6"/><path d="M-46,58 L-46,-58 L36,-58" fill="none" stroke="#E0464E" stroke-width="16" stroke-linecap="round"/><circle cx="54" cy="50" r="18" fill="#4C9BFF" stroke="${INK}" stroke-width="4"/></g>`;
  const miRough = (x0, y0, w, amp, t) => {
    let d = `M${x0},${y0}`;
    for (let i = 0; i <= 22; i++) d += ` L${(x0 + w * i / 22).toFixed(1)},${(y0 + amp * Math.sin(i * 1.9 + t * 3) * rnd(i)).toFixed(1)}`;
    return d;
  };

  // ================================================================ mi_silver
  T.mi_silver = {
    custom: true,
    desc: 'Mirrors: a mirror cross-section, glass plus a reflective metal layer. mode back: light passes through glass, reflects off the back metal and exits; mode front: the coating is on the front and light never enters the glass.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode ?? 'back', gx = 540, gy = 110, gw = 560, gh = 380;
      let s = `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="12" fill="${lg('#E9F7FF', '#B7DDF2')}" stroke="${INK}" stroke-width="7"/>`;
      const sx = m === 'back' ? gx + gw : gx, px = m === 'back' ? sx + 16 : sx - 22;
      s += `<rect x="${sx - 6}" y="${gy + 8}" width="12" height="${gh - 16}" fill="#D7DCE2" stroke="${INK}" stroke-width="4"/>`;
      s += `<rect x="${px - 8}" y="${gy + 8}" width="16" height="${gh - 16}" fill="#C9A27A" stroke="${INK}" stroke-width="4"/>`;
      const hx = m === 'back' ? sx : sx, yIn = gy + 130, yOut = gy + 270;
      s += miRay(150, yIn - 80, hx, yIn, '#FFD43B', 1);
      s += miRay(hx, yIn, 150, yOut, '#FF8A1F', 1);
      s += miRay(150, yIn, hx, yIn, '#FFD43B', 1, '16 14');
      for (let i = 0; i < 5; i++) { const q = (t * 0.9 + i / 5) % 1; s += miPhoton(150, yIn - 80, hx, yIn, q); }
      for (let i = 0; i < 5; i++) { const q = (t * 0.9 + i / 5 + 0.2) % 1; s += miPhoton(hx, yIn, 150, yOut, q, '#FF8A1F'); }
      s += `<circle cx="${hx}" cy="${yIn}" r="${16 + 5 * Math.sin(t * 5)}" fill="#FFF" stroke="#E0464E" stroke-width="5"/>`;
      s += lab(310, 110, p.a || 'glass', seg(tl, 0.6, 1.1), '#2F7FC0') + lab(1390, 500, p.b || 'metal', seg(tl, 1.1, 1.6), '#8A5A2B');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mi_scatter
  T.mi_scatter = {
    custom: true,
    desc: 'Mirrors: smooth versus rough reflection. mode specular: parallel rays bounce in one direction and keep a clear image; mode diffuse: a rough surface scatters rays in all directions.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode ?? 'specular', y0 = 430, x0 = 260, w = 1240;
      let s = '';
      if (m === 'specular') s += `<rect x="${x0}" y="${y0}" width="${w}" height="30" rx="15" fill="${lg('#E6F6FF', '#8CC7EA')}" stroke="${INK}" stroke-width="7"/>`;
      else s += `<path d="${miRough(x0, y0, w, 22, t)}" fill="none" stroke="${INK}" stroke-width="8"/>`;
      for (let i = 0; i < 5; i++) {
        const x = x0 + 130 + i * 210, q = (t * 0.8 + i / 5) % 1;
        s += miRay(x, 130, x, y0, '#FFD43B', 0.9) + miPhoton(x, 130, x, y0, q);
        if (m === 'specular') {
          s += miRay(x, y0, x + 120, 150, '#FF8A1F', 0.9) + miPhoton(x, y0, x + 120, 150, q, '#FF8A1F');
        } else {
          const dx = -130 + 130 * rnd(i + 3), dy = -260 + 60 * rnd(i + 7);
          s += miRay(x, y0, x + dx, y0 + dy, '#FF8A1F', 0.9) + miPhoton(x, y0, x + dx, y0 + dy, q, '#FF8A1F');
        }
      }
      s += lab(320, 110, p.a || 'smooth', seg(tl, 0.6, 1.1), '#2F7FC0') + lab(1390, 500, p.b || 'clear image', seg(tl, 1.1, 1.6), '#E0464E');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mi_ray
  T.mi_ray = {
    custom: true,
    desc: 'Mirrors: a vertical plane mirror with an object arrow. mode law: angle in equals angle out; normal: the dashed normal line is highlighted; virtual: rays diverge toward the eye and are traced back behind the glass; trace: the same rays with a long dashed trace; upside: up and down stay upright.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode ?? 'law', mx = 1030, my = 80, mh = 440, hy = my + mh / 2;
      let s = miMirror(mx, my, 64, mh);
      for (let i = 0; i < 7; i++) s += `<circle cx="${120 + ((i * 213 + t * 80) % 1500)}" cy="${80 + (i * 67) % 420}" r="${9 + 5 * Math.sin(t * 2 + i)}" fill="#FFF3C4" opacity="0.55"/>`;
      s += `<line x1="${mx - 300}" y1="${hy}" x2="${mx + 200}" y2="${hy}" stroke="#8A6A58" stroke-width="6" stroke-dasharray="14 10"/>`;
      const objX = 300, objY = hy + 100;
      if (m === 'upside') {
        s += miArrow(objX, objY, 150, '#FF8A1F', false, true);
        s += miArrow(1450, objY, 150, '#4C9BFF', true, true);
        s += miArrow(objX + 180, objY, 110, '#7FB24A', false, false);
        s += miArrow(1630, objY, 110, '#7FB24A', true, false);
      } else if (m === 'virtual' || m === 'trace') {
        s += miArrow(objX, objY, 130, '#FF8A1F', false, true);
        s += miArrow(1480, objY, 130, '#4C9BFF', true, true);
        s += miRay(objX, objY - 130, mx, hy - 50, '#FFD43B', 1) + miRay(mx, hy - 50, 220, hy + 70, '#FF8A1F', 1);
        s += miRay(mx, hy - 50, 1480, objY - 130, '#9AA3AD', 1, '14 12');
        for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6) % 1; s += miPhoton(objX, objY - 130, mx, hy - 50, q); }
        for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6 + 0.25) % 1; s += miPhoton(mx, hy - 50, 220, hy + 70, q, '#FF8A1F'); }
      } else {
        s += miArrow(objX, objY, 130, '#FF8A1F', false, true);
        s += miRay(180, hy - 140, mx, hy, '#FFD43B', 1) + miRay(mx, hy, 180, hy + 140, '#FF8A1F', 1);
        for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6) % 1; s += miPhoton(180, hy - 140, mx, hy, q); }
        for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6 + 0.2) % 1; s += miPhoton(mx, hy, 180, hy + 140, q, '#FF8A1F'); }
        s += `<path d="M${mx - 150},${hy - 80} A160,160 0 0 0 ${mx - 150},${hy + 80}" fill="none" stroke="#E0464E" stroke-width="6"/>`;
      }
      if (m === 'normal') s += `<circle cx="${mx - 210}" cy="${hy}" r="${20 + 6 * Math.sin(t * 5)}" fill="none" stroke="#E0464E" stroke-width="6"/>`;
      s += lab(290, 110, p.a || 'angle in', seg(tl, 0.6, 1.1), '#E0464E') + lab(1390, 500, p.b || 'angle out', seg(tl, 1.1, 1.6), '#2F7FC0');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mi_flat
  T.mi_flat = {
    custom: true,
    desc: 'Mirrors: a flat mirror with an object arrow and a dashed image arrow behind the glass. mode size: same-size arrows; distance: equal ticks on a ruler; left: left/right arrows; compare: a tick ruler and labels; virtual: dashed image behind the glass.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode ?? 'size', mx = 1000, my = 90, mh = 420, hy = my + mh / 2;
      let s = miMirror(mx, my, 64, mh);
      const bobY = 8 * Math.sin(t * 2);
      s += miArrow(360, hy + 80 + bobY, 150, '#FF8A1F', false, true);
      s += miArrow(1440, hy + 80 - bobY, 150, '#4C9BFF', true, true);
      s += `<line x1="300" y1="520" x2="1460" y2="520" stroke="${INK}" stroke-width="5"/>`;
      for (let i = 0; i <= 12; i++) s += `<line x1="${300 + i * 96.6}" y1="508" x2="${300 + i * 96.6}" y2="532" stroke="${INK}" stroke-width="4"/>`;
      if (m === 'left') {
        s += `<line x1="250" y1="160" x2="430" y2="160" stroke="#E0464E" stroke-width="10" stroke-linecap="round"/><path d="M250,160 l36,-18 l0,36 Z" fill="#E0464E"/>`;
        s += `<line x1="1330" y1="160" x2="1510" y2="160" stroke="#2F7FC0" stroke-width="10" stroke-linecap="round"/><path d="M1510,160 l-36,-18 l0,36 Z" fill="#2F7FC0"/>`;
      }
      if (m === 'compare') s += `<circle cx="360" cy="520" r="14" fill="#FF8A1F"/><circle cx="1440" cy="520" r="14" fill="#4C9BFF"/>`;
      s += lab(320, 110, p.a || 'object', seg(tl, 0.6, 1.1), '#FF8A1F') + lab(1390, 500, p.b || 'image', seg(tl, 1.1, 1.6), '#2F7FC0');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mi_swap
  T.mi_swap = {
    custom: true,
    desc: 'Mirrors: a translucent card in front of a mirror. mode flip: the card turns around its vertical axis; rotate: the same card keeps turning; translucent: the back of the card shows through the paper; hand: a block hand and its mirror image stay on the same side.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode ?? 'flip', mx = 1240, my = 90, mh = 420, hy = my + mh / 2;
      let s = miMirror(mx, my, 64, mh);
      const sx = m === 'flip' ? Math.cos(t * 1.3) : m === 'rotate' ? Math.cos(t * 0.9) : 1;
      const op = m === 'translucent' ? 0.62 : 1;
      s += miCard(540, hy + 10 * Math.sin(t * 2), sx, op);
      if (m === 'hand') {
        s += `<g transform="translate(540 ${hy + 8 * Math.sin(t * 2)})"><rect x="-70" y="20" width="140" height="130" rx="40" fill="#F2C14E" stroke="${INK}" stroke-width="6"/><rect x="-64" y="-60" width="34" height="110" rx="17" fill="#F2C14E" stroke="${INK}" stroke-width="6"/><rect x="-22" y="-72" width="34" height="122" rx="17" fill="#F2C14E" stroke="${INK}" stroke-width="6"/><rect x="20" y="-58" width="34" height="108" rx="17" fill="#F2C14E" stroke="${INK}" stroke-width="6"/></g>`;
      }
      s += `<g transform="translate(${mx + 220} ${hy + 8 * Math.sin(t * 2 + 0.7)}) scale(-1 1)" opacity="${op}">${m === 'hand' ? `<rect x="-70" y="20" width="140" height="130" rx="40" fill="#4C9BFF" stroke="${INK}" stroke-width="6"/><rect x="-64" y="-60" width="34" height="110" rx="17" fill="#4C9BFF" stroke="${INK}" stroke-width="6"/><rect x="-22" y="-72" width="34" height="122" rx="17" fill="#4C9BFF" stroke="${INK}" stroke-width="6"/><rect x="20" y="-58" width="34" height="108" rx="17" fill="#4C9BFF" stroke="${INK}" stroke-width="6"/>` : `<rect x="-90" y="-120" width="180" height="240" rx="14" fill="#EAF6FF" stroke="${INK}" stroke-width="6"/><path d="M-46,58 L-46,-58 L36,-58" fill="none" stroke="#4C9BFF" stroke-width="16" stroke-linecap="round"/><circle cx="54" cy="50" r="18" fill="#FF8A1F" stroke="${INK}" stroke-width="4"/>`}</g>`;
      if (m === 'translucent') for (let i = 0; i < 4; i++) { const q = (t * 0.6 + i / 4) % 1; s += miPhoton(360, hy - 100, mx, hy - 100 + 40 * q, q, '#FFD43B', 8); }
      s += lab(320, 110, p.a || 'front', seg(tl, 0.6, 1.1), '#2F7FC0') + lab(1390, 500, p.b || 'back', seg(tl, 1.1, 1.6), '#E0464E');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mi_curved
  T.mi_curved = {
    custom: true,
    desc: 'Mirrors: a curved mirror arc. mode convex: parallel rays reflect and spread out, image smaller; mode concave: parallel rays meet at a focal point; mode focus: a close object gives a larger upright image while a far object turns upside down.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode ?? 'convex', mx = 1120, my = 80, mh = 440, hy = my + mh / 2;
      let s = '';
      if (m === 'convex') s += `<path d="M${mx - 20},${my} Q${mx + 150},${hy} ${mx - 20},${my + mh}" fill="none" stroke="${INK}" stroke-width="12"/><path d="M${mx - 10},${my + 10} Q${mx + 120},${hy} ${mx - 10},${my + mh - 10}" fill="none" stroke="#BFE6F7" stroke-width="7"/>`;
      else s += `<path d="M${mx + 40},${my} Q${mx - 160},${hy} ${mx + 40},${my + mh}" fill="none" stroke="${INK}" stroke-width="12"/><path d="M${mx + 30},${my + 10} Q${mx - 130},${hy} ${mx + 30},${my + mh - 10}" fill="none" stroke="#BFE6F7" stroke-width="7"/>`;
      const ys = [170, 240, 360, 430];
      ys.forEach((y, i) => {
        const q = (t * 0.8 + i / 5) % 1;
        s += miRay(180, y, mx, y + (m === 'concave' ? 0 : -20 * i), '#FFD43B', 0.9) + miPhoton(180, y, mx, y + (m === 'concave' ? 0 : -20 * i), q);
        if (m === 'convex') {
          s += miRay(mx, y - 20 * i, 420, y - 160 + 80 * i, '#FF8A1F', 0.9) + miPhoton(mx, y - 20 * i, 420, y - 160 + 80 * i, q, '#FF8A1F');
        } else {
          s += miRay(mx, y, 760, hy, '#FF8A1F', 0.9) + miPhoton(mx, y, 760, hy, q, '#FF8A1F');
        }
      });
      if (m === 'concave') s += `<circle cx="760" cy="${hy}" r="${22 + 6 * Math.sin(t * 5)}" fill="#FFF" stroke="#E0464E" stroke-width="6"/><circle cx="760" cy="${hy}" r="6" fill="#E0464E"/>`;
      if (m === 'focus') {
        s += miArrow(300, hy + 90, 160, '#FF8A1F', false, true) + miArrow(1420, hy + 90, 160, '#4C9BFF', true, true);
        s += `<circle cx="760" cy="${hy}" r="18" fill="#FFF" stroke="#E0464E" stroke-width="5"/>`;
      }
      s += lab(300, 110, p.a || 'convex', seg(tl, 0.6, 1.1), '#2F7FC0') + lab(1390, 500, p.b || 'wider view', seg(tl, 1.1, 1.6), '#E0464E');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mi_two_way
  T.mi_two_way = {
    custom: true,
    desc: 'Mirrors: two rooms separated by a partly silvered pane. mode bright: the lit room reflects strongly while the dark room sees through; mode even: both rooms are equally lit and the pane looks like a window.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode ?? 'bright', gx = 860, gy = 80, gh = 440, hy = gy + gh / 2;
      let s = '';
      s += `<rect x="60" y="${gy}" width="780" height="${gh}" rx="18" fill="${m === 'even' ? '#E8EEF5' : '#FFF3C4'}" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="${gx + 20}" y="${gy}" width="800" height="${gh}" rx="18" fill="${m === 'even' ? '#E8EEF5' : '#2B3445'}" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="${gx - 10}" y="${gy}" width="30" height="${gh}" fill="${lg('#EAF6FF', '#9AD0EE')}" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="220" y="${hy - 60}" width="120" height="180" rx="40" fill="#F2C14E" stroke="${INK}" stroke-width="6"/><circle cx="280" cy="${hy - 78}" r="48" fill="#F2C14E" stroke="${INK}" stroke-width="6"/>`;
      s += `<rect x="1420" y="${hy - 60}" width="120" height="180" rx="40" fill="#7FB24A" stroke="${INK}" stroke-width="6"/><circle cx="1480" cy="${hy - 78}" r="48" fill="#7FB24A" stroke="${INK}" stroke-width="6"/>`;
      const strong = m === 'bright' ? 1 : 0.7;
      for (let i = 0; i < 6; i++) {
        const q = (t * 0.7 + i / 6) % 1;
        s += miRay(300, hy - 100 + i * 28, gx, hy - 100 + i * 28, '#FFD43B', strong) + miPhoton(300, hy - 100 + i * 28, gx, hy - 100 + i * 28, q);
        s += miRay(gx, hy - 100 + i * 28, 300, hy - 100 + i * 28, '#FF8A1F', strong) + miPhoton(gx, hy - 100 + i * 28, 300, hy - 100 + i * 28, q, '#FF8A1F');
      }
      for (let i = 0; i < 4; i++) {
        const q = (t * 0.5 + i / 4) % 1;
        s += miRay(1220, hy - 70 + i * 36, gx, hy - 70 + i * 36, '#4C9BFF', 0.8) + miPhoton(1220, hy - 70 + i * 36, gx, hy - 70 + i * 36, q, '#4C9BFF');
      }
      s += lab(300, 110, p.a || 'bright room', seg(tl, 0.6, 1.1), '#E0464E') + lab(1390, 500, p.b || 'dark room', seg(tl, 1.1, 1.6), '#2F7FC0');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mi_history
  T.mi_history = {
    custom: true,
    desc: 'Mirrors: a 19th-century silvering bench with a glass pane in a tank of silver solution; bubbles and silver flecks move as the year counts in from the spec.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', year: 'num', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<rect x="300" y="390" width="1160" height="40" fill="#B98A5E" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="620" y="150" width="520" height="250" rx="18" fill="${lg('#CFEFFF', '#7FB9DF')}" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="760" y="120" width="240" height="280" rx="10" fill="#EAF9FF" stroke="${INK}" stroke-width="6" opacity="0.85"/>`;
      for (let i = 0; i < 18; i++) {
        const q = (t * 0.6 + i / 18) % 1, x = 640 + 480 * rnd(i + 2), y = 390 - 220 * q;
        s += `<circle cx="${x}" cy="${y}" r="${5 + 5 * rnd(i + 9)}" fill="#FFFFFF" stroke="#4C9BFF" stroke-width="3" opacity="${1 - q}"/>`;
      }
      for (let i = 0; i < 8; i++) s += `<circle cx="${620 + 520 * rnd(i + 31)}" cy="${150 + 250 * rnd(i + 41)}" r="${3 + 3 * Math.sin(t * 4 + i)}" fill="#E8ECF0"/>`;
      s += big(900, 110, String(p.year ?? '1835'), 80, '#FF8A1F');
      s += lab(320, 500, p.a || 'silver solution', seg(tl, 0.6, 1.1), '#2F7FC0', 28) + lab(1390, 500, p.b || 'glass', seg(tl, 1.1, 1.6), '#8A5A2B', 28);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mi_edge
  T.mi_edge = {
    custom: true,
    desc: 'Mirrors: the edge of a mirror in cross-section, showing glass, a thin metal layer and protective paint, with a moving glint along the metal.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<rect x="500" y="100" width="560" height="400" rx="14" fill="${lg('#EAF7FF', '#B7DDF2')}" stroke="${INK}" stroke-width="8"/>`;
      s += `<rect x="1060" y="110" width="14" height="380" fill="#D7DCE2" stroke="${INK}" stroke-width="4"/><rect x="1082" y="110" width="16" height="380" fill="#C9A27A" stroke="${INK}" stroke-width="4"/>`;
      for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6) % 1; s += `<circle cx="${1067}" cy="${120 + 360 * q}" r="${7 + 4 * Math.sin(t * 6 + i)}" fill="#FFFFFF" opacity="0.9"/>`; }
      s += lab(300, 110, p.a || 'glass', seg(tl, 0.6, 1.1), '#2F7FC0') + lab(1390, 500, p.b || 'metal + paint', seg(tl, 1.1, 1.6), '#8A5A2B');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ mi_ghost
  T.mi_ghost = {
    custom: true,
    desc: 'Mirrors: a back-silvered mirror with two reflected rays, one faint from the front glass surface and one bright from the silvered back, creating a ghost image.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = `<rect x="620" y="90" width="400" height="420" rx="10" fill="${lg('#EAF7FF', '#B7DDF2')}" stroke="${INK}" stroke-width="8"/>`;
      s += `<rect x="1020" y="100" width="14" height="400" fill="#D7DCE2" stroke="${INK}" stroke-width="4"/>`;
      s += miRay(150, 200, 620, 280, '#FFD43B', 1) + miRay(620, 280, 150, 360, '#9AA3AD', 1, '16 12');
      s += miRay(150, 200, 1020, 300, '#FFD43B', 1) + miRay(1020, 300, 150, 400, '#FF8A1F', 1);
      for (let i = 0; i < 6; i++) { const q = (t * 0.8 + i / 6) % 1; s += miPhoton(150, 200, 1020, 300, q); }
      for (let i = 0; i < 4; i++) { const q = (t * 0.8 + i / 4 + 0.3) % 1; s += miPhoton(620, 280, 150, 360, q, '#9AA3AD', 8); }
      for (let i = 0; i < 6; i++) { const q = (t * 0.8 + i / 6 + 0.4) % 1; s += miPhoton(1020, 300, 150, 400, q, '#FF8A1F'); }
      s += miArrow(1450, 380, 150, '#4C9BFF', true, true) + miArrow(1580, 420, 150, '#9AA3AD', true, true);
      s += lab(300, 110, p.a || 'front surface', seg(tl, 0.6, 1.1), '#8A6A58') + lab(1390, 500, p.b || 'main image', seg(tl, 1.1, 1.6), '#2F7FC0');
      return out(p, s, tl, L);
    },
  };
})(MK);
