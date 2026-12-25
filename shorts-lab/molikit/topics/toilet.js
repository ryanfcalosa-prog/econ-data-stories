// Topic pack: toilet flush. Wide scenes (1760 x 600): the whole toilet cut open, the tank up close,
// the bowl's rim and jet, the S-shaped trapway (seal, siphon, gurgle, a caught toy), a slow cup vs a
// fast bucket, a flush clock, water per flush and the home's water use.
//   templates: tl_cut, tl_tank, tl_bowl, tl_trap, tl_pour, tl_timer, tl_bars, tl_house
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
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'bathroom', stage: '', over: wide(L, s) + MK.title(L, p.title, seg(tl, 0.1, 0.45)) });
  const F = { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' };

  // --- shared drawings (tl prefix)
  const TL_W = '#5AA9E6', TL_WD = '#2F7FC0', TL_POR = '#F4F6F8', TL_PORS = '#C9D1DA', TL_RED = '#E0464E', TL_GREEN = '#7FB24A', TL_GAS = '#A7C957';
  const tlDrift = (t, n = 14) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 131 + t * 160) % 1560), y = 110 + (i * 47) % 380 + 30 * Math.sin(t * 1.8 + i); g += `<circle cx="${x}" cy="${y}" r="${42 + 18 * rnd(i) + 10 * Math.sin(t * 2.5 + i)}" fill="#FFFFFF" opacity="0.75"/>`; } return g; };
  const tlFizz = (cx, cy, w, h, t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const q = (t * 0.7 + i / n) % 1; g += `<circle cx="${cx - w / 2 + w * rnd(i + 11) + 10 * Math.sin(t * 3 + i)}" cy="${cy + h / 2 - h * q}" r="${5 + 4 * rnd(i)}" fill="#FFFFFF" opacity="${0.9 * (1 - q)}"/>`; } return g; };
  const bz = (a, b, c, e, u) => { const v = 1 - u; return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * e[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * e[1]]; };
  // S-shaped trapway centreline, u in 0..2 (0 bowl outlet, 1 top of the bend, 2 drain), placed at (ox, oy) scale k
  const trapPt = (u, ox = 0, oy = 0, k = 1) => { const p = u <= 1 ? bz([0, 240], [100, 240], [180, 0], [340, 0], u) : bz([340, 0], [500, 0], [580, 110], [580, 330], u - 1); return [ox + p[0] * k, oy + p[1] * k]; };
  const trapPath = (u0, u1, ox, oy, k) => { let d = ''; const n = Math.max(2, Math.ceil((u1 - u0) * 40)); for (let i = 0; i <= n; i++) { const [x, y] = trapPt(u0 + (u1 - u0) * i / n, ox, oy, k); d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); } return d; };
  const trapTube = (ox, oy, k, w = 90) => `<path d="${trapPath(0, 2, ox, oy, k)}" stroke="${INK}" stroke-width="${(w + 14) * k}" fill="none" stroke-linecap="butt"/><path d="${trapPath(0, 2, ox, oy, k)}" stroke="#FFFFFF" stroke-width="${w * k}" fill="none" stroke-linecap="butt"/>`;
  const trapWater = (u0, u1, ox, oy, k, w = 76, col = TL_W) => u1 > u0 ? `<path d="${trapPath(u0, u1, ox, oy, k)}" stroke="${col}" stroke-width="${w * k}" fill="none" stroke-linecap="butt"/>` : '';
  const flowDots = (u0, u1, ox, oy, k, t, sp = 0.6, n = 14) => { let g = ''; for (let i = 0; i < n; i++) { const u = u0 + ((i / n + t * sp) % 1) * (u1 - u0); const [x, y] = trapPt(u, ox, oy, k); g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${8 * k}" fill="#FFFFFF" opacity="0.8"/>`; } return g; };
  // bowl basin: a U shape whose outlet meets the trap start (ox, oy + 240k); level 0..1 fills it
  const bowl = (ox, oy, k, level) => { const bx = ox - 300 * k, by = oy + 20 * k; const shape = `M${bx},${by} L${bx + 330 * k},${by} C${bx + 330 * k},${by + 140 * k} ${bx + 300 * k},${by + 220 * k} ${ox},${oy + 196 * k} L${ox},${oy + 284 * k} C${bx + 200 * k},${by + 300 * k} ${bx + 40 * k},${by + 200 * k} ${bx},${by} Z`; const wy = by + (1 - clamp(level)) * 230 * k + 20 * k; return `<clipPath id="tlb${Math.round(ox)}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#FFFFFF" stroke="${INK}" stroke-width="${7 * k}"/><rect x="${bx - 10}" y="${wy}" width="${360 * k}" height="${320 * k}" fill="${TL_W}" clip-path="url(#tlb${Math.round(ox)})"/><path d="M${bx - 20 * k},${by} L${bx + 350 * k},${by}" stroke="${TL_PORS}" stroke-width="${18 * k}" stroke-linecap="round"/>`; };
  const ring = (x, y, r, col, op) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="6" opacity="${op}"/>`;

  // ================================================================ tl_cut
  T.tl_cut = {
    custom: true,
    desc: 'Toilet: the whole toilet cut open from the side on a loop: tank on top, bowl below, S-shaped trapway to the floor drain. The flapper lifts, the tank water drops into the bowl, the trapway fills and the bowl empties down the drain, a few air bubbles gurgle, then the float rises as the tank refills and a thin stream tops the bowl back up. mode refill: the same loop with the float and the refill stream circled.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cyc = (t * 0.22) % 1, ox = 760, oy = 220, k = 0.8;
      const tank = cyc < 0.1 ? 1 : cyc < 0.28 ? 1 - eio((cyc - 0.1) / 0.18) * 0.9 : cyc < 0.6 ? 0.1 : 0.1 + 0.9 * eio(clamp((cyc - 0.6) / 0.35));
      const bowlL = cyc < 0.12 ? 0.55 : cyc < 0.3 ? 0.55 + 0.35 * eo((cyc - 0.12) / 0.18) : cyc < 0.5 ? 0.9 - 0.75 * eio((cyc - 0.3) / 0.2) : 0.15 + 0.4 * eio(clamp((cyc - 0.6) / 0.35));
      const trapF = cyc > 0.24 && cyc < 0.52 ? 2 : 0.85 * (bowlL > 0.5 ? 1 : 0.6 + bowlL);
      let s = tlDrift(t) + `<rect x="60" y="500" width="1640" height="40" fill="#D9CBB5"/>` + trapTube(ox, oy, k) + trapWater(0, trapF, ox, oy, k) + bowl(ox, oy, k, bowlL);
      if (trapF >= 2) s += flowDots(0, 2, ox, oy, k, t, 1.2);
      const tx = 380, ty = 70, tw = 340, th = 180, wl = th * tank;
      s += `<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="7"/><rect x="${tx + 6}" y="${ty + th - wl}" width="${tw - 12}" height="${wl - 4}" fill="${TL_W}"/>`;
      const open = cyc > 0.08 && cyc < 0.3 ? 1 : 0, fy = ty + th - wl - 14;
      s += `<path d="M${tx + 150},${ty + th - 8} l${open ? 30 : 60},${open ? -46 : 0}" stroke="${TL_RED}" stroke-width="12" stroke-linecap="round"/><path d="M${tx + 250},${ty + 20} L${tx + 250},${Math.max(ty + 26, fy)}" stroke="${INK}" stroke-width="5"/><circle cx="${tx + 250}" cy="${Math.max(ty + 26, fy)}" r="22" fill="#F2C14E" stroke="${INK}" stroke-width="5"/>`;
      if (open && tank > 0.15) for (let i = 0; i < 6; i++) { const q = (t * 2 + i / 6) % 1; s += `<circle cx="${tx + 165 + 8 * Math.sin(i)}" cy="${ty + th + q * 70}" r="9" fill="${TL_W}"/>`; }
      if (cyc > 0.6 && cyc < 0.97) { for (let i = 0; i < 5; i++) { const q = (t * 1.5 + i / 5) % 1; s += `<circle cx="${tx + 60}" cy="${ty + th + q * 60}" r="5" fill="${TL_WD}"/>`; } }
      if (cyc > 0.5 && cyc < 0.62) for (let i = 0; i < 4; i++) { const [bx, by] = trapPt(0.2 + i * 0.15 + 0.1 * Math.sin(t * 8 + i), ox, oy, k); s += `<circle cx="${bx}" cy="${by}" r="${10 + 4 * Math.sin(t * 9 + i)}" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>`; }
      if (p.mode === 'refill') s += ring(tx + 250, Math.max(ty + 26, fy), 44 + 4 * Math.sin(t * 5), TL_RED, 0.9) + ring(tx + 60, ty + th + 40, 40 + 4 * Math.sin(t * 5 + 1), TL_RED, 0.9);
      s += lab(1180, 120, p.a || '', seg(tl, 0.6, 1.1), TL_WD) + lab(1300, 470, p.b || '', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ tl_tank
  T.tl_tank = {
    custom: true,
    desc: 'Toilet: the tank up close, cut open: handle and chain, the rubber flapper over the hole at the bottom, the overflow tube and the fill valve with its float. mode lift: the handle tips, the chain pulls the flapper up and the water swirls down the hole; fill: the float rides up as water rises, a stream from the fill valve and a thin refill tube trickles into the overflow tube; overflow: the water climbs to the top of the overflow tube and spills down into it.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'lift', cyc = (t * 0.3) % 1, x0 = 420, y0 = 80, w = 760, h = 420;
      const lvl = m === 'lift' ? 0.85 - 0.7 * eio(clamp((cyc - 0.15) / 0.6)) : m === 'fill' ? 0.15 + 0.65 * eio(clamp(cyc / 0.85)) : 0.8 + 0.06 * Math.sin(t * 2);
      const wy = y0 + h - h * lvl, open = m === 'lift' && cyc > 0.1 && cyc < 0.85;
      let s = tlDrift(t) + `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="18" fill="#FFFFFF" stroke="${INK}" stroke-width="8"/><rect x="${x0 + 8}" y="${wy}" width="${w - 16}" height="${y0 + h - wy - 8}" fill="${TL_W}" opacity="0.9"/>`;
      s += `<path d="M${x0 + 8},${wy} Q${x0 + w / 2},${wy + 10 * Math.sin(t * 3)} ${x0 + w - 8},${wy}" stroke="${TL_WD}" stroke-width="5" fill="none"/>`;
      const ox = x0 + 560; s += `<rect x="${ox - 20}" y="${y0 + 110}" width="40" height="${h - 110}" fill="#E8ECF0" stroke="${INK}" stroke-width="5"/>`;
      const hx = x0 + 330, hy = y0 + h - 12; s += `<rect x="${hx - 60}" y="${hy - 6}" width="120" height="16" fill="${INK}"/>`;
      s += `<path d="M${hx - 50},${hy - 6} l${open ? 30 : 100},${open ? -70 : 0}" stroke="${TL_RED}" stroke-width="16" stroke-linecap="round"/>`;
      const hr = open ? -24 : 0; s += `<g transform="rotate(${hr} ${x0 + 40} ${y0 + 60})"><rect x="${x0 - 50}" y="${y0 + 50}" width="90" height="22" rx="10" fill="#9AA3AD" stroke="${INK}" stroke-width="5"/><path d="M${x0 + 40},${y0 + 60} L${hx - 10},${y0 + 60}" stroke="${INK}" stroke-width="8"/></g>`;
      s += `<path d="M${hx - 10},${y0 + 60 + (open ? -40 : 0)} L${hx - 20 + (open ? 0 : 0)},${hy - 6 + (open ? -60 : 0)}" stroke="#6B7280" stroke-width="5" stroke-dasharray="8 6"/>`;
      if (open && lvl > 0.17) for (let i = 0; i < 8; i++) { const a = t * 6 + i * 0.8, r = 70 - 50 * ((t * 1.5 + i / 8) % 1); s += `<circle cx="${hx + r * Math.cos(a)}" cy="${hy - 30 + 0.3 * r * Math.sin(a)}" r="7" fill="#FFFFFF" opacity="0.8"/>`; }
      s += tlFizz(x0 + w / 2, (wy + y0 + h) / 2, w - 80, (y0 + h - wy) * 0.8, t, 10);
      const fx = x0 + 120, fy = Math.min(y0 + h - 60, wy - 10); s += `<rect x="${fx - 16}" y="${y0 + 70}" width="32" height="${h - 70}" fill="#D7DCE2" stroke="${INK}" stroke-width="5"/><rect x="${fx - 46}" y="${fy - 30}" width="92" height="60" rx="14" fill="#F2C14E" stroke="${INK}" stroke-width="5"/>`;
      if (m === 'fill') { for (let i = 0; i < 6; i++) { const q = (t * 2 + i / 6) % 1; s += `<circle cx="${fx + 30 + 6 * Math.sin(i * 2)}" cy="${y0 + 80 + q * (wy - y0 - 80)}" r="7" fill="${TL_WD}"/>`; } s += `<path d="M${fx},${y0 + 74} C${fx + 120},${y0 + 10} ${ox - 60},${y0 + 30} ${ox},${y0 + 104}" stroke="#2E343C" stroke-width="10" fill="none"/>`; for (let i = 0; i < 4; i++) { const q = (t * 2.5 + i / 4) % 1; s += `<circle cx="${ox}" cy="${y0 + 120 + q * 200}" r="6" fill="${TL_WD}"/>`; } }
      if (m === 'overflow') for (let i = 0; i < 6; i++) { const q = (t * 2 + i / 6) % 1; s += `<circle cx="${ox + 8 * Math.sin(i)}" cy="${y0 + 120 + q * 220}" r="8" fill="${TL_WD}"/>`; }
      s += lab(260, 470, p.a || '', seg(tl, 0.6, 1.1), TL_RED) + lab(1380, 160, p.b || '', seg(tl, 1.1, 1.6), TL_WD);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ tl_bowl
  T.tl_bowl = {
    custom: true,
    desc: 'Toilet: the bowl cut open with the hollow rim around its top. Tank water races round the rim and sprays down from small rim holes in thin streams, while a bigger jet at the bottom shoots water straight into the trapway; the water in the bowl swirls and rises.',
    fields: F,
    draw(p, tl, d, t, L) {
      const ox = 900 + 12 * Math.sin(t * 1.4), oy = 150, k = 1, cyc = (t * 0.35) % 1, lvl = 0.5 + 0.25 * Math.sin(cyc * Math.PI);
      let s = tlDrift(t) + trapTube(ox, oy, k) + trapWater(0, 1.4, ox, oy, k) + bowl(ox, oy, k, lvl);
      const bx = ox - 300, by = oy + 20;
      s += `<rect x="${bx - 30}" y="${by - 30}" width="390" height="30" rx="14" fill="${TL_PORS}" stroke="${INK}" stroke-width="5"/>`;
      for (let i = 0; i < 6; i++) { const x = bx + 20 + i * 55; for (let j = 0; j < 3; j++) { const q = (t * 2 + j / 3 + i * 0.1) % 1; s += `<circle cx="${x + 10 * q}" cy="${by + 6 + q * 120}" r="6" fill="${TL_WD}" opacity="${1 - q * 0.6}"/>`; } }
      for (let i = 0; i < 4; i++) { const q = (t * 1.8 + i / 4) % 1; s += `<circle cx="${bx - 10 + 60 * q + (q * 360) % 40}" cy="${by - 16}" r="7" fill="${TL_W}"/>`; }
      const jx = ox - 40, jy = oy + 240; for (let i = 0; i < 6; i++) { const q = (t * 2.5 + i / 6) % 1; s += `<path d="M${jx - 60 + 120 * q},${jy - 10} l30,0" stroke="${TL_WD}" stroke-width="14" stroke-linecap="round" opacity="${1 - q}"/>`; }
      s += flowDots(0, 1.4, ox, oy, k, t, 0.9, 10);
      for (let i = 0; i < 5; i++) { const a = t * 3 + i * 1.3; s += `<path d="M${bx + 160 + 90 * Math.cos(a)},${by + 140 + 20 * Math.sin(a)} a20,10 0 0 1 30,0" stroke="#FFFFFF" stroke-width="5" fill="none"/>`; }
      s += tlFizz(ox - 140, oy + 160, 220, 140, t, 10);
      s += lab(360, 100, p.a || 'rim holes', seg(tl, 0.6, 1.1), TL_WD) + lab(1360, 470, p.b || 'jet', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ tl_trap
  T.tl_trap = {
    custom: true,
    desc: 'Toilet: the S-shaped trapway up close, from the bottom of the bowl, up over a bend and down to the drain. mode seal: water rests in the low part just under the top of the bend while green sewer-gas puffs rise from the drain and bounce off the water; siphon: water fills the whole tube and races over the bend and down, the bowl level falls; gurgle: the bowl runs low, air bubbles slip into the tube and sound rings pop out; catch: a toy duck bobs, stuck at the bottom of the bend.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'seal', ox = 760 + 14 * Math.sin(t * 1.3), oy = 150 + 6 * Math.sin(t * 1.7), k = 0.95;
      let s = tlDrift(t) + trapTube(ox, oy, k);
      if (m === 'siphon') { const lv = 0.85 - 0.6 * ((t * 0.25) % 1); s += trapWater(0, 2, ox, oy, k) + flowDots(0, 2, ox, oy, k, t, 1.1, 18) + bowl(ox, oy, k, lv); for (let i = 0; i < 3; i++) { const q = (t * 1.2 + i / 3) % 1; s += `<path d="M${ox - 120},${oy + 120 + 40 * q} q30,30 60,0" stroke="#FFFFFF" stroke-width="6" fill="none" opacity="${1 - q}"/>`; } }
      else if (m === 'gurgle') { s += trapWater(0, 1.6, ox, oy, k) + flowDots(0.9, 1.6, ox, oy, k, t, 1.4, 8) + bowl(ox, oy, k, 0.12 + 0.05 * Math.sin(t * 4)); for (let i = 0; i < 6; i++) { const u = ((t * 0.8 + i / 6) % 1) * 1.4, [x, y] = trapPt(u, ox, oy, k); s += `<circle cx="${x}" cy="${y}" r="${14 + 6 * Math.sin(t * 7 + i)}" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`; } for (let j = 0; j < 3; j++) { const r = 40 + 120 * ((t * 0.9 + j / 3) % 1); s += ring(ox + 120, oy - 40, r, TL_RED, 1 - ((t * 0.9 + j / 3) % 1)); } }
      else {
        const lv = 0.55 + 0.03 * Math.sin(t * 2); s += trapWater(0, 0.86 + 0.02 * Math.sin(t * 2), ox, oy, k) + bowl(ox, oy, k, lv);
        if (m === 'seal') for (let i = 0; i < 6; i++) { const q = (t * 0.45 + i / 6) % 1, u = 2 - q * 1.05, [x, y] = trapPt(u, ox, oy, k); s += `<circle cx="${x + 10 * Math.sin(t * 3 + i)}" cy="${y}" r="${18 + 6 * Math.sin(t * 4 + i)}" fill="${TL_GAS}" stroke="#5A7D2B" stroke-width="3" opacity="${0.9 - 0.5 * q}"/>`; }
        if (m === 'catch') { const [x, y] = trapPt(0.45, ox, oy, k); s += `<g transform="translate(${x + 6 * Math.sin(t * 3)} ${y - 6 + 4 * Math.sin(t * 4)}) rotate(${10 * Math.sin(t * 2)})"><ellipse rx="34" ry="24" fill="#FFD43B" stroke="${INK}" stroke-width="5"/><circle cx="22" cy="-26" r="18" fill="#FFD43B" stroke="${INK}" stroke-width="5"/><path d="M38,-26 l18,4 l-18,6 Z" fill="#F08C00" stroke="${INK}" stroke-width="3"/><circle cx="26" cy="-30" r="3" fill="${INK}"/></g>`; }
      }
      s += tlFizz(ox - 140, oy + 200, 200, 120, t, 8);
      const [hx, hy] = trapPt(1, ox, oy, k); s += `<path d="M${hx - 60},${hy - 70} L${hx + 60},${hy - 70}" stroke="${TL_RED}" stroke-width="5" stroke-dasharray="10 8" opacity="${0.5 + 0.4 * Math.sin(t * 3)}"/>`;
      s += lab(300, 100, p.a || '', seg(tl, 0.6, 1.1), TL_WD) + lab(1420, 470, p.b || '', seg(tl, 1.1, 1.6), m === 'seal' ? '#5A7D2B' : INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ tl_pour
  T.tl_pour = {
    custom: true,
    desc: 'Toilet: two small bowl-and-trapway cutaways side by side. Left: a cup tips a thin stream in, one cup after another; the bowl level stays put and the extra just trickles over the bend. Right: a bucket dumps a big gush all at once; the trapway fills completely and the bowl empties down the drain.',
    fields: F,
    draw(p, tl, d, t, L) {
      const k = 0.55, cyc = (t * 0.3) % 1;
      let s = tlDrift(t) + `<line x1="880" y1="80" x2="880" y2="540" stroke="${TL_PORS}" stroke-width="6" stroke-dasharray="14 10"/>`;
      const lx = 420, ly = 240; s += trapTube(lx, ly, k) + trapWater(0, 0.9, lx, ly, k) + flowDots(0.98, 2, lx, ly, k, t, 0.8, 4) + bowl(lx, ly, k, 0.55 + 0.02 * Math.sin(t * 6));
      s += `<g transform="translate(${lx - 110} ${ly - 90}) rotate(${-50 - 10 * Math.sin(t * 3)})"><path d="M-30,-40 L30,-40 L24,30 L-24,30 Z" fill="#FFF" stroke="${INK}" stroke-width="5"/></g>`;
      for (let i = 0; i < 4; i++) { const q = (t * 2 + i / 4) % 1; s += `<circle cx="${lx - 80}" cy="${ly - 70 + q * 90}" r="5" fill="${TL_WD}"/>`; }
      const rx = 1300, ry = 240, gush = cyc < 0.35, drain = cyc >= 0.2 && cyc < 0.7, lv = cyc < 0.2 ? 0.55 + 1.5 * cyc : cyc < 0.7 ? 0.85 - 0.7 * eio((cyc - 0.2) / 0.5) : 0.15 + 0.4 * eio((cyc - 0.7) / 0.3);
      s += trapTube(rx, ry, k) + trapWater(0, drain ? 2 : 0.9, rx, ry, k) + (drain ? flowDots(0, 2, rx, ry, k, t, 1.3, 12) : '') + bowl(rx, ry, k, lv);
      s += `<g transform="translate(${rx - 140} ${ry - 110}) rotate(${gush ? -80 : -20 - 10 * Math.sin(t * 2)})"><path d="M-55,-60 L55,-60 L44,50 L-44,50 Z" fill="#9AA3AD" stroke="${INK}" stroke-width="6"/><path d="M-50,-60 Q0,-120 50,-60" stroke="${INK}" stroke-width="5" fill="none"/></g>`;
      if (gush) for (let i = 0; i < 10; i++) { const q = (t * 3 + i / 10) % 1; s += `<circle cx="${rx - 120 + 30 * Math.sin(i)}" cy="${ry - 90 + q * 120}" r="${12}" fill="${TL_W}"/>`; }
      s += lab(420, 100, p.a || 'slow: no flush', seg(tl, 0.6, 1.1), INK) + lab(1300, 100, p.b || 'fast: flush', seg(tl, 1.1, 1.6), TL_WD);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ tl_timer
  T.tl_timer = {
    custom: true,
    desc: 'Toilet: a stopwatch beside a tank-level gauge. mode empty: the gauge drops from full to empty in a quick sweep of the stopwatch hand; refill: the gauge creeps back up while the hand goes much further round.',
    fields: F,
    draw(p, tl, d, t, L) {
      const ref = p.mode === 'refill', cyc = (t * (ref ? 0.12 : 0.45)) % 1, lvl = ref ? eio(clamp(cyc / 0.9)) : 1 - eio(clamp(cyc / 0.7));
      let s = tlDrift(t) + `<g transform="translate(620 300)"><circle r="170" fill="#FFF" stroke="${INK}" stroke-width="10"/><rect x="-22" y="-210" width="44" height="34" rx="6" fill="${INK}"/>`;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<line x1="${150 * Math.sin(a)}" y1="${-150 * Math.cos(a)}" x2="${130 * Math.sin(a)}" y2="${-130 * Math.cos(a)}" stroke="${INK}" stroke-width="6"/>`; }
      const a = (ref ? cyc * 2 : cyc * 0.3) * 2 * Math.PI; s += `<path d="M0,0 L0,-150 A150,150 0 ${a > Math.PI ? 1 : 0} 1 ${150 * Math.sin(a)},${-150 * Math.cos(a)} Z" fill="${ref ? TL_GREEN : TL_RED}" opacity="0.3"/><line x1="0" y1="0" x2="${140 * Math.sin(a)}" y2="${-140 * Math.cos(a)}" stroke="${TL_RED}" stroke-width="10" stroke-linecap="round"/><circle r="14" fill="${INK}"/></g>`;
      s += `<rect x="1100" y="160" width="180" height="330" rx="20" fill="#FFF" stroke="${INK}" stroke-width="8"/><rect x="1112" y="${478 - 306 * lvl}" width="156" height="${306 * lvl}" rx="12" fill="${TL_W}"/><path d="M1112,${478 - 306 * lvl} q78,${12 * Math.sin(t * 5)} 156,0" stroke="${TL_WD}" stroke-width="5" fill="none"/>` + tlFizz(1190, 478 - 153 * lvl, 140, 300 * lvl, t, 8);
      s += lab(620, 520, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1190, 112, p.b || '', seg(tl, 1.1, 1.6), TL_WD);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ tl_bars
  T.tl_bars = {
    custom: true,
    desc: 'Toilet: a row of water jugs beside bars (items: label, val) that grow to their values, each bar filling with rippling water; unit text from a.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', a: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3), n = Math.max(1, I.length), mx = Math.max(1, ...I.map(it => Number(it.val ?? 1)));
      let s = tlDrift(t);
      for (let i = 0; i < 3; i++) { const x = 200 + i * 130, b = 6 * Math.sin(t * 3 + i); s += `<g transform="translate(${x} ${380 + b})"><path d="M-40,-90 L40,-90 L50,80 L-50,80 Z" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="-44" y="${-20 + 10 * Math.sin(t * 2 + i)}" width="88" height="${96 - 10 * Math.sin(t * 2 + i)}" fill="${TL_W}" opacity="0.8"/><rect x="-18" y="-110" width="36" height="22" rx="6" fill="${TL_WD}"/></g>`; }
      s += `<line x1="700" y1="470" x2="1600" y2="470" stroke="${INK}" stroke-width="6"/>`;
      I.forEach((it, i) => {
        const x = 720 + (i + 0.5) * (860 / n), k = eo(seg(tl, 0.4 + i * 0.5, 1.4 + i * 0.5)), h = 300 * Number(it.val ?? 1) / mx * k + 6 * Math.sin(t * 3 + i);
        s += `<rect x="${x - 80}" y="${470 - h}" width="160" height="${h}" rx="12" fill="${[TL_PORS, TL_W, TL_GREEN][i]}" stroke="${INK}" stroke-width="5"/><path d="M${x - 74},${474 - h + 8} q37,${8 * Math.sin(t * 4 + i)} 74,0 t74,0" stroke="#FFFFFF" stroke-width="4" fill="none"/>`;
        if (k > 0.6) s += small(x, 455 - h, `${it.val}`, 38);
        s += lab(x, 515, it.label, seg(tl, 0.7 + i * 0.5, 1.2 + i * 0.5), INK, 26);
      });
      s += lab(1150, 90, p.a || '', seg(tl, 1.2, 1.7), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ tl_house
  T.tl_house = {
    custom: true,
    desc: 'Toilet: a house outline with water drops falling into it; beside it a ring chart of the home\'s indoor water use where one slice (the toilet\'s share, val) grows and pulses while the percentage counts up.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', val: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const v = clamp(Number(p.val || 30) / 100), k = eo(seg(tl, 0.3, 1.3));
      let s = tlDrift(t) + `<g transform="translate(0 ${6 * Math.sin(t * 2)})"><path d="M220,300 L420,140 L620,300 L620,480 L220,480 Z" fill="#FFF" stroke="${INK}" stroke-width="8"/><rect x="380" y="380" width="80" height="100" fill="${TL_PORS}" stroke="${INK}" stroke-width="5"/></g>`;
      for (let i = 0; i < 10; i++) { const q = (t * 1.2 + i / 10) % 1; s += `<path d="M${250 + i * 40},${80 + q * 220} q-14,26 0,36 q14,-10 0,-36 Z" fill="${TL_W}" opacity="${1 - q * 0.6}"/>`; }
      const cx = 1100, cy = 300, r = 150, a1 = 2 * Math.PI * v * k, pulse = 1 + 0.06 * Math.sin(t * 4);
      s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${TL_PORS}" stroke-width="70"/><g transform="translate(${cx} ${cy}) scale(${pulse}) rotate(${-90 + 4 * Math.sin(t)})"><path d="M${r},0 A${r},${r} 0 ${a1 > Math.PI ? 1 : 0} 1 ${r * Math.cos(a1)},${r * Math.sin(a1)}" stroke="${TL_WD}" stroke-width="70" fill="none"/></g>`;
      s += big(cx, cy + 26, `${Math.round(100 * v * k)}%`, 70, TL_WD);
      s += lab(420, 520, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1500, 120, p.b || '', seg(tl, 1.1, 1.6), TL_WD);
      return out(p, s, tl, L);
    },
  };
})(MK);
