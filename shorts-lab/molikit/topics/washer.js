// Topic pack: washing machine. Wide scenes (1760 x 600): a dirty shirt going in, the four-part cleaning
// circle, fabric and dirt up close, the top-loader agitator and impeller, the front-loader tumble,
// water bars, the spin, where the energy goes, and an overstuffed drum.
//   templates: wm_load, wm_circle, wm_dirt, wm_top, wm_front, wm_bars, wm_spin, wm_heat, wm_full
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
  const small = (x, y, text, size = 30, col = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const T = MK.TEMPLATES;
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'bathroom', stage: '', over: wide(L, s) + MK.title(L, p.title, seg(tl, 0.1, 0.45)) });
  const F = { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' };

  // --- shared drawings (wm prefix)
  const WM_BLUE = '#4FA3E0', WM_DEEP = '#2F6FD9', WM_RED = '#E0464E', WM_DIRT = '#8A5A2B';
  const CLOTH = ['#E0464E', '#F2A900', '#3BB273', '#8A3FFC', '#FF8A1F', '#2F6FD9'];
  const wmDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 171 + t * 110) % 1560), y = 120 + (i * 59) % 360 + 22 * Math.sin(t * 1.4 + i); g += `<circle cx="${x}" cy="${y}" r="${40 + 18 * rnd(i) + 8 * Math.sin(t * 2 + i)}" fill="#FFFFFF" opacity="0.7"/>`; } return g; };
  const wmBubbles = (x, y, w, h, t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const q = (t * 0.7 + i / n) % 1; g += `<circle cx="${x + rnd(i) * w + 14 * Math.sin(t * 3 + i)}" cy="${y + h - q * h}" r="${6 + 8 * rnd(i + 5)}" fill="#FFF" stroke="${WM_DEEP}" stroke-width="2" opacity="${1 - q}"/>`; } return g; };
  // a sock / shirt blob
  const wmCloth = (x, y, r, col, rot) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"><path d="M${-r},${-r * 0.5} q${r},${-r * 0.7} ${r * 2},0 l${-r * 0.2},${r} q${-r * 0.8},${r * 0.5} ${-r * 1.6},0 Z" fill="${col}" stroke="${INK}" stroke-width="4"/></g>`;
  const wmShirt = (x, y, s, stain, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-60,-70 L-20,-80 Q0,-60 20,-80 L60,-70 L95,-30 L70,-10 L55,-25 L55,80 L-55,80 L-55,-25 L-70,-10 L-95,-30 Z" fill="#FFF" stroke="${INK}" stroke-width="6"/>${stain > 0 ? `<ellipse cx="10" cy="25" rx="${28 * stain}" ry="${18 * stain}" fill="#5E8C2E" opacity="${0.9 * stain}"/>` : ''}</g>`;
  const wmWasher = (x, y, s, t, open) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-180" width="300" height="360" rx="24" fill="${lg('#FFFFFF', '#D8DDE3')}" stroke="${INK}" stroke-width="7"/><rect x="-150" y="-180" width="300" height="60" rx="20" fill="#E6EBF0" stroke="${INK}" stroke-width="5"/><circle cx="90" cy="-150" r="16" fill="#5B6470" stroke="${INK}" stroke-width="3" transform="rotate(${t * 60} 90 -150)"/><circle cy="30" r="110" fill="#C9E4F6" stroke="${INK}" stroke-width="8"/><circle cy="30" r="80" fill="${WM_BLUE}" opacity="0.5"/>${open ? '' : `<g transform="rotate(${t * 140} 0 30)">${[0, 1, 2, 3].map(i => wmCloth(40 * Math.cos(i * 1.6), 30 + 40 * Math.sin(i * 1.6), 22, CLOTH[i], i * 40)).join('')}</g>`}</g>`;
  // library object for hook/outro heroes
  MK.NATIVE.washing_machine = { h: 360, w: 300, face: null, desc: 'front-loading washing machine (front view)', draw: t => wmWasher(0, 0, 1, t, false) };

  // ================================================================ wm_load
  T.wm_load = {
    custom: true,
    desc: 'Washer: a front-loading washer; a white shirt with a green grass stain flies in an arc into the open door. mode spin: the door is shut and the drum turns with clothes inside; clean: the shirt comes back out with no stain.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'toss';
      let s = wmDrift(t) + wmWasher(1150, 320, 1.1, t, m === 'toss');
      if (m === 'toss') { const q = (t * 0.5) % 1; s += wmShirt(lerp(360, 1150, q), 340 - 220 * Math.sin(q * Math.PI), 0.9 - 0.4 * q, 1, q * 360); }
      else if (m === 'clean') s += wmShirt(500 + 20 * Math.sin(t * 2), 300 + 16 * Math.sin(t * 3), 1.3, 0, 8 * Math.sin(t * 2));
      else s += wmShirt(500 + 20 * Math.sin(t * 2), 300 + 16 * Math.sin(t * 3), 1.3, 1, 8 * Math.sin(t * 2));
      s += lab(480, 505, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1150, 120, p.b || '', seg(tl, 1.1, 1.6), WM_DEEP);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wm_circle
  T.wm_circle = {
    custom: true,
    desc: 'Washer: a circle split into four slices (time, motion, temperature, chemistry) that turns slowly. mode even: equal slices; trade: the temperature slice shrinks while the time slice grows, and back, but the circle stays whole; focus: one slice (a) pops out and pulses.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'even', sw = m === 'trade' ? 0.55 * Math.sin(t * 1.6) : 0;
      const parts = [['time', '#3BB273', 1 + sw], ['motion', WM_DEEP, 1], ['temperature', WM_RED, 1 - sw], ['chemistry', '#F2A900', 1]];
      const tot = parts.reduce((a, b) => a + b[2], 0), cx = 880, cy = 300, R = 210;
      let s = wmDrift(t), a0 = t * 20 * Math.PI / 180;
      parts.forEach(([name, col, v], i) => {
        const a1 = a0 + v / tot * Math.PI * 2, pop = m === 'focus' && name === (p.a || 'motion') ? 30 + 12 * Math.sin(t * 5) : 0, mid = (a0 + a1) / 2;
        const ox = pop * Math.cos(mid), oy = pop * Math.sin(mid);
        s += `<path d="M${cx + ox},${cy + oy} L${cx + ox + R * Math.cos(a0)},${cy + oy + R * Math.sin(a0)} A${R},${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + ox + R * Math.cos(a1)},${cy + oy + R * Math.sin(a1)} Z" fill="${col}" stroke="${INK}" stroke-width="6"/>`;
        s += small(cx + ox + R * 0.62 * Math.cos(mid), cy + oy + R * 0.62 * Math.sin(mid) + 10, name, 26, '#FFF');
        a0 = a1;
      });
      s += `<circle cx="${cx}" cy="${cy}" r="${R + 14}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="14 12" transform="rotate(${-t * 40} ${cx} ${cy})"/>`;
      s += lab(300, 160, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1450, 505, p.b || '', seg(tl, 1.1, 1.6), WM_DEEP);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wm_dirt
  T.wm_dirt = {
    custom: true,
    desc: 'Washer: a zoom on woven fabric threads with brown dirt specks stuck between them. mode soak: water flows over and the specks swell and soften; rub: a second fabric rubs back and forth and specks break loose into the water; warm: red heat wavers rise and oily yellow specks loosen.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'rub';
      let s = wmDrift(t) + `<circle cx="880" cy="300" r="250" fill="#E8F4FB" stroke="${INK}" stroke-width="8"/>`;
      for (let i = 0; i < 7; i++) s += `<path d="M${650},${190 + i * 38} Q880,${170 + i * 38 + 14 * Math.sin(t * 2 + i)} 1110,${190 + i * 38}" stroke="#B9A88F" stroke-width="18" fill="none" stroke-linecap="round"/>`;
      for (let i = 0; i < 7; i++) s += `<path d="M${700 + i * 60},120 L${700 + i * 60},480" stroke="#CDBFA8" stroke-width="12" opacity="0.8"/>`;
      if (m !== 'warm') for (let i = 0; i < 16; i++) { const x = 700 + 360 * rnd(i), y = 200 + 220 * rnd(i + 30), q = ((t * 0.5 + rnd(i + 9)) % 1); const loose = m === 'rub' ? q : 0.25 * q; s += `<circle cx="${x + 90 * loose * (rnd(i + 2) - 0.3)}" cy="${y - 160 * loose}" r="${9 + (m === 'soak' ? 6 * Math.sin(t * 3 + i) + 6 : 0)}" fill="${WM_DIRT}" stroke="${INK}" stroke-width="2" opacity="${1 - loose * 0.7}"/>`; }
      if (m === 'soak') for (let i = 0; i < 8; i++) { const x = 640 + ((t * 200 + i * 60) % 480); s += `<path d="M${x},140 q20,-14 40,0 q20,14 40,0" stroke="${WM_DEEP}" stroke-width="6" fill="none"/>`; }
      if (m === 'rub') s += `<rect x="${760 + 110 * Math.sin(t * 4)}" y="110" width="240" height="70" rx="20" fill="${WM_BLUE}" stroke="${INK}" stroke-width="5" opacity="0.85"/>`;
      if (m === 'warm') {
        for (let i = 0; i < 14; i++) { const x = 700 + 360 * rnd(i), y = 200 + 220 * rnd(i + 30), q = (t * 0.5 + rnd(i + 9)) % 1; s += `<ellipse cx="${x}" cy="${y - 140 * q}" rx="${14 - 4 * q}" ry="9" fill="#E8C760" stroke="${INK}" stroke-width="2" opacity="${1 - 0.6 * q}"/>`; }
        for (let i = 0; i < 5; i++) { const q = (t * 0.8 + i / 5) % 1; s += `<path d="M${700 + i * 90},${470 - q * 300} q14,-20 0,-40 q-14,-20 0,-40" stroke="${WM_RED}" stroke-width="6" fill="none" opacity="${1 - q}"/>`; }
      }
      s += lab(360, 200, p.a || '', seg(tl, 0.6, 1.1), WM_DIRT) + lab(1400, 505, p.b || '', seg(tl, 1.1, 1.6), WM_DEEP);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ wm_top
  T.wm_top = {
    custom: true,
    desc: 'Washer: a top-loader cut open, tub full of water. mode agitator: a tall finned post twists back and forth in the middle and the clothes rub against it; impeller: a low disc at the bottom turns and the clothes rub against each other in a shallower pool.',
    fields: F,
    draw(p, tl, d, t, L) {
      const imp = p.mode === 'impeller', lvl = imp ? 300 : 160, tw = 30 * Math.sin(t * 4);
      let s = wmDrift(t) + `<rect x="560" y="100" width="640" height="440" rx="30" fill="${lg('#FFFFFF', '#D8DDE3')}" stroke="${INK}" stroke-width="8"/><rect x="600" y="${lvl}" width="560" height="${520 - lvl}" fill="${WM_BLUE}" opacity="0.45"/>`;
      s += `<path d="M600,${lvl} q35,${-10 + 8 * Math.sin(t * 5)} 70,0 t70,0 t70,0 t70,0 t70,0 t70,0 t70,0 t70,0" stroke="${WM_DEEP}" stroke-width="5" fill="none"/>`;
      if (!imp) {
        s += `<g transform="translate(880 340)"><rect x="-26" y="-210" width="52" height="380" rx="20" fill="#E6EBF0" stroke="${INK}" stroke-width="6"/>`;
        for (let i = 0; i < 4; i++) s += `<path d="M-26,${120 - i * 70} L${-80 * Math.cos(tw * Math.PI / 180)},${100 - i * 70} M26,${120 - i * 70} L${80 * Math.cos(tw * Math.PI / 180)},${100 - i * 70}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`;
        s += '</g>';
        for (let i = 0; i < 8; i++) { const a = t * 2 * (i % 2 ? 1 : -1) + i; s += wmCloth(880 + (150 + 40 * (i % 2)) * Math.cos(a), 280 + i * 28 + 14 * Math.sin(a), 30, CLOTH[i % 6], a * 50); }
      } else {
        s += `<g transform="translate(880 505) scale(1 0.3)"><circle r="150" fill="#E6EBF0" stroke="${INK}" stroke-width="12"/>${[0, 1, 2, 3, 4, 5].map(i => `<line x1="0" y1="0" x2="${140 * Math.cos(i + t * 3)}" y2="${140 * Math.sin(i + t * 3)}" stroke="${INK}" stroke-width="12"/>`).join('')}</g>`;
        for (let i = 0; i < 10; i++) { const a = t * 1.6 + i * 0.63, r = 110 + 90 * ((i * 37) % 3) / 2; s += wmCloth(880 + r * Math.cos(a), 400 + 50 * Math.sin(a) - (i % 3) * 30, 32, CLOTH[i % 6], a * 60); }
      }
      s += wmBubbles(620, lvl, 520, 520 - lvl, t, 8);
      s += lab(320, 300, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1440, 505, p.b || '', seg(tl, 1.1, 1.6), WM_DEEP);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wm_front
  T.wm_front = {
    custom: true,
    desc: 'Washer: a front-loader drum seen end-on, turning, with three paddles. Clothes ride up on the paddles and drop back into a small pool of water at the bottom. mode spray: jets of water spray onto the clothes from the top.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cx = 880, cy = 300, R = 230, rot = t * 1.4;
      let s = wmDrift(t) + `<circle cx="${cx}" cy="${cy}" r="${R + 30}" fill="#E6EBF0" stroke="${INK}" stroke-width="8"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#F4FAFE" stroke="${INK}" stroke-width="6"/>`;
      s += `<path d="M${cx - R * 0.8},${cy + R * 0.6} A${R},${R} 0 0 0 ${cx + R * 0.8},${cy + R * 0.6} Z" fill="${WM_BLUE}" opacity="0.6"/>`;
      for (let i = 0; i < 3; i++) { const a = rot + i * 2.094; s += `<path d="M${cx + R * Math.cos(a)},${cy + R * Math.sin(a)} L${cx + (R - 50) * Math.cos(a)},${cy + (R - 50) * Math.sin(a)}" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>`; }
      for (let i = 0; i < 6; i++) {
        const ph = (t * 0.45 + i / 6) % 1;
        let x, y;
        if (ph < 0.55) { const a = Math.PI / 2 + ph / 0.55 * Math.PI * 1.05; x = cx + (R - 50) * Math.cos(a); y = cy + (R - 50) * Math.sin(a); }
        else { const q = (ph - 0.55) / 0.45, a = Math.PI / 2 + Math.PI * 1.05; const x0 = cx + (R - 50) * Math.cos(a), y0 = cy + (R - 50) * Math.sin(a); x = lerp(x0, cx + 20, q); y = lerp(y0, cy + R - 60, q * q); }
        s += wmCloth(x, y, 34, CLOTH[i], t * 90 + i * 60);
      }
      if (p.mode === 'spray') for (let i = 0; i < 5; i++) { const q = (t * 2 + i / 5) % 1; s += `<path d="M${cx - 120 + i * 60},${cy - R + 10} l${(i - 2) * 20 * q},${200 * q}" stroke="${WM_DEEP}" stroke-width="8" stroke-linecap="round" opacity="${1 - q * 0.6}"/>`; }
      s += wmBubbles(cx - 160, cy + 120, 320, 100, t, 8);
      s += lab(300, 300, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1440, 505, p.b || '', seg(tl, 1.1, 1.6), WM_DEEP);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wm_bars
  T.wm_bars = {
    custom: true,
    desc: 'Washer: water tanks (items: label, val) fill to their values side by side with ripples on top; unit text from a.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', a: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3), n = Math.max(1, I.length), mx = Math.max(1, ...I.map(it => Number(it.val ?? 1)));
      let s = wmDrift(t) + `<line x1="300" y1="470" x2="1300" y2="470" stroke="${INK}" stroke-width="6"/>`;
      I.forEach((it, i) => {
        const x = 320 + (i + 0.5) * (960 / n), k = eo(seg(tl, 0.4 + i * 0.5, 1.4 + i * 0.5)), h = 320 * Number(it.val ?? 1) / mx * k;
        s += `<rect x="${x - 90}" y="130" width="180" height="340" rx="14" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="${x - 84}" y="${464 - h}" width="168" height="${h}" rx="8" fill="${i ? WM_BLUE : '#9AA3AE'}"/>`;
        s += `<path d="M${x - 84},${464 - h} q21,${-12 * Math.sin(t * 5 + i)} 42,0 t42,0 t42,0 t42,0" stroke="${WM_DEEP}" stroke-width="5" fill="none"/>`;
        for (let j = 0; j < 3; j++) { const q = (t * 1.5 + j / 3 + i * 0.2) % 1; s += `<circle cx="${x - 30 + j * 30}" cy="${lerp(100, 464 - h, q)}" r="9" fill="${WM_BLUE}" stroke="${INK}" stroke-width="2"/>`; }
        if (k > 0.6) s += small(x, 440 - h + (h > 60 ? 0 : -30), `${it.val}`, 40, INK);
        s += lab(x, 505, it.label, seg(tl, 0.7 + i * 0.5, 1.2 + i * 0.5), INK, 26);
      });
      s += lab(1500, 300, p.a || 'gallons', seg(tl, 1.2, 1.7), WM_DEEP);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wm_spin
  T.wm_spin = {
    custom: true,
    desc: 'Washer: a drum seen end-on spinning fast; clothes are pressed flat against the drum wall while water drops shoot straight out through the holes and away along straight lines. mode dry: a drying-time bar beside the drum shrinks.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cx = 760, cy = 300, R = 210, rot = t * 6;
      let s = wmDrift(t) + `<circle cx="${cx}" cy="${cy}" r="${R + 40}" fill="none" stroke="#C9CFD8" stroke-width="10" stroke-dasharray="6 18"/>`;
      s += `<g transform="rotate(${rot * 57.3} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#F4FAFE" stroke="${INK}" stroke-width="8"/>`;
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; s += `<circle cx="${cx + R * Math.cos(a)}" cy="${cy + R * Math.sin(a)}" r="7" fill="${INK}"/>`; }
      for (let i = 0; i < 6; i++) { const a = i * 1.047; s += `<path d="M${cx + (R - 30) * Math.cos(a - 0.35)},${cy + (R - 30) * Math.sin(a - 0.35)} A${R - 30},${R - 30} 0 0 1 ${cx + (R - 30) * Math.cos(a + 0.35)},${cy + (R - 30) * Math.sin(a + 0.35)}" stroke="${CLOTH[i]}" stroke-width="36" fill="none" stroke-linecap="round"/>`; }
      s += '</g>';
      for (let i = 0; i < 14; i++) { const q = (t * 1.2 + i / 14) % 1, a = i * 0.449 + t * 0.6, x0 = cx + R * Math.cos(a), y0 = cy + R * Math.sin(a), tx = -Math.sin(a), ty = Math.cos(a); s += `<circle cx="${x0 + tx * 420 * q}" cy="${y0 + ty * 420 * q}" r="${10 - 4 * q}" fill="${WM_BLUE}" stroke="${INK}" stroke-width="2" opacity="${1 - q}"/>`; if (i % 4 === 0) s += `<line x1="${x0}" y1="${y0}" x2="${x0 + tx * 420 * q}" y2="${y0 + ty * 420 * q}" stroke="${WM_BLUE}" stroke-width="3" stroke-dasharray="6 10" opacity="${0.8 * (1 - q)}"/>`; }
      if (p.mode === 'dry') { const k = 0.3 + 0.7 * (1 - (t * 0.3) % 1); s += `<rect x="1260" y="240" width="320" height="50" rx="12" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="1266" y="246" width="${308 * k}" height="38" rx="8" fill="#F2A900"/>` + small(1420, 220, 'drying time', 30); }
      s += lab(300, 120, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1420, 505, p.b || '', seg(tl, 1.1, 1.6), WM_DEEP);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wm_heat
  T.wm_heat = {
    custom: true,
    desc: 'Washer: where the energy goes. mode split: a big bar splits into a large red water-heating part and a thin grey motor part, with a heater coil glowing and a motor turning; eco: a thermometer sinks to cool while a clock hand sweeps a longer arc.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = wmDrift(t);
      if (p.mode === 'eco') {
        const lv = 0.6 - 0.3 * eio(seg(tl, 0.3, 1.5)) + 0.04 * Math.sin(t * 3);
        s += `<rect x="460" y="120" width="60" height="320" rx="30" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="470" y="${430 - 300 * lv}" width="40" height="${300 * lv}" rx="18" fill="${lerp(0, 1, lv) > 0.4 ? WM_RED : WM_DEEP}"/><circle cx="490" cy="460" r="44" fill="${WM_DEEP}" stroke="${INK}" stroke-width="6"/>`;
        const sweep = (t * 120) % 360;
        s += `<g transform="translate(1100 300)"><circle r="170" fill="#FFF" stroke="${INK}" stroke-width="8"/><path d="M0,0 L0,-150 A150,150 0 ${sweep > 180 ? 1 : 0} 1 ${150 * Math.sin(sweep * Math.PI / 180)},${-150 * Math.cos(sweep * Math.PI / 180)} Z" fill="#B9E3C6"/><line x1="0" y1="0" x2="0" y2="-150" stroke="${INK}" stroke-width="10" stroke-linecap="round" transform="rotate(${sweep})"/><circle r="12" fill="${INK}"/></g>`;
      } else {
        const k = eo(seg(tl, 0.3, 1.3));
        s += `<rect x="300" y="${250 - 10 * Math.sin(t * 4)}" width="${1000 * k}" height="${100 + 20 * Math.sin(t * 4)}" rx="16" fill="${WM_RED}" stroke="${INK}" stroke-width="6"/><rect x="${300 + 1000 * k}" y="250" width="${110 * k}" height="100" rx="16" fill="#9AA3AE" stroke="${INK}" stroke-width="6"/>`;
        s += `<path d="M420,190 ${[0, 1, 2, 3, 4, 5, 6].map(i => `q20,${i % 2 ? 30 : -30} 40,0`).join(' ')}" stroke="${Math.sin(t * 6) > 0 ? '#FF6A2A' : WM_RED}" stroke-width="12" fill="none"/>`;
        for (let i = 0; i < 10; i++) { const q = (t * 0.8 + i / 10) % 1; s += `<circle cx="${440 + i * 70 + 20 * Math.sin(t * 3 + i)}" cy="${180 - q * 110}" r="${16 + 20 * q}" fill="#F7A49A" opacity="${0.8 * (1 - q)}"/>`; }
        s += `<g transform="translate(1520 200) rotate(${t * 200})"><circle r="50" fill="#5B6470" stroke="${INK}" stroke-width="6"/>${[0, 1, 2, 3].map(i => `<rect x="-8" y="-62" width="16" height="24" fill="${INK}" transform="rotate(${i * 90})"/>`).join('')}</g>`;
      }
      s += lab(560, 505, p.a || '', seg(tl, 0.6, 1.1), WM_RED) + lab(1350, 505, p.b || '', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wm_full
  T.wm_full = {
    custom: true,
    desc: 'Washer: two drums side by side, end-on. Left: stuffed to the top, clothes barely shift and the water cannot spread. Right: filled to a dashed two-thirds line, clothes tumble freely through the water.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = wmDrift(t);
      [[520, 1], [1240, 0]].forEach(([cx, full]) => {
        const R = 190;
        s += `<circle cx="${cx}" cy="300" r="${R + 24}" fill="#E6EBF0" stroke="${INK}" stroke-width="8"/><circle cx="${cx}" cy="300" r="${R}" fill="#F4FAFE" stroke="${INK}" stroke-width="6"/>`;
        if (full) {
          for (let i = 0; i < 22; i++) { const a = i * 0.9, r = 40 + 130 * ((i * 7) % 11) / 11; s += wmCloth(cx + r * Math.cos(a) + 4 * Math.sin(t * 6 + i), 300 + r * Math.sin(a) + 3 * Math.cos(t * 6 + i), 34, CLOTH[i % 6], i * 30 + 4 * Math.sin(t * 6)); }
          s += `<g transform="translate(${cx} 300) scale(${1 + 0.05 * Math.sin(t * 8)})"><circle r="${R + 34}" fill="none" stroke="${WM_RED}" stroke-width="6" stroke-dasharray="20 14" transform="rotate(${t * 30})"/></g>`;
        } else {
          s += `<line x1="${cx - R}" y1="${300 - R / 3}" x2="${cx + R}" y2="${300 - R / 3}" stroke="${WM_DEEP}" stroke-width="5" stroke-dasharray="14 10"/>`;
          s += `<path d="M${cx - R * 0.8},${300 + R * 0.6} A${R},${R} 0 0 0 ${cx + R * 0.8},${300 + R * 0.6} Z" fill="${WM_BLUE}" opacity="0.6"/>`;
          for (let i = 0; i < 6; i++) { const a = t * 1.8 + i * 1.047, r = 70 + 50 * (i % 2); s += wmCloth(cx + r * Math.cos(a), 330 + r * 0.8 * Math.sin(a), 34, CLOTH[i], a * 60); }
          s += wmBubbles(cx - 120, 360, 240, 120, t, 6);
        }
      });
      s += lab(520, 70 + 30, p.a || 'stuffed', seg(tl, 0.6, 1.1), WM_RED) + lab(1240, 100, p.b || 'room to move', seg(tl, 1.1, 1.6), WM_DEEP);
      return out(p, s, tl, L);
    },
  };
})(MK);
