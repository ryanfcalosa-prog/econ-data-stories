// Topic pack: the physics of Santa's one-night delivery + reindeer eyes (Christmas special). Wide scenes (1760 x 600).
//   templates: sa_globe (homes / miles counter over a spinning Earth), sa_speed (sleigh vs a beam of light),
//              sa_zones (the night sweeping round the planet), sa_fleet (many sleighs + speedometer),
//              sa_eye (reindeer eye: mirror behind the retina, summer gold vs winter blue, pressure),
//              sa_radar (radar scope + ringing red phone)
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, rnd, esc } = MK;
  const WS = { w: 1760, h: 600 };
  function wide(L, inner) {
    if (L.name === 'long') return MK.wideCam ? MK.wideCam(inner) : `<g transform="translate(80 262)">${inner}</g>`;
    const s = 0.86, view = L.W / s, pan = (WS.w - view) * eio(clamp((MK.SCENE_K || 0) * 1.25 - 0.1));
    return `<g data-pan="1" transform="translate(0 520) scale(${s}) translate(${-pan} 0)">${inner}</g>`;
  }
  const lab = (x, y, text, k = 1, col = INK, size = 30) => {
    if (k <= 0 || !text || !String(text).trim()) return '';
    const w = 44 + MK.textW(text, size, 800) * 0.92;
    return `<g transform="translate(${x} ${y}) scale(${eb(clamp(k))})" filter="url(#soft)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 2}" rx="${size}" fill="#FFF" stroke="${col}" stroke-width="5"/><text y="${size * 0.36}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  };
  const big = (x, y, text, size = 84, col = '#FFD43B') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" stroke="${INK}" stroke-width="${size / 9}" paint-order="stroke" data-k="widget">${esc(text)}</text>`;
  const T = MK.TEMPLATES;
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'space', stage: '', over: wide(L, s) + MK.title(L, p.title, seg(tl, 0.1, 0.45)) });
  const F = { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text', value: 'num', value2: 'num', unit: 'text' };
  const RED = '#E03131', REDL = '#FF6B6B', GOLD = '#FFC93C', SEA = '#4DABF7', LAND = '#69DB7C';
  const fmt = v => Math.round(v).toLocaleString('en-US');

  // small sleigh with one reindeer in front, facing right; x,y = sleigh centre
  const sleigh = (x, y, s, t, trail = true) => {
    const b = 4 * Math.sin(t * 6);
    let g = `<g transform="translate(${x} ${y + b}) scale(${s})">`;
    if (trail) for (let i = 1; i < 7; i++) g += `<circle cx="${-60 - i * 26}" cy="${10 + 4 * Math.sin(t * 5 + i)}" r="${9 - i}" fill="#FFF3BF" opacity="${0.9 - i * 0.12}"/>`;
    g += `<path d="M-50,-10 Q-48,-42 -20,-40 L30,-40 Q44,-40 44,-26 L44,6 L-40,6 Q-52,6 -50,-10 Z" fill="${RED}" stroke="${INK}" stroke-width="5"/>`;
    g += `<path d="M-56,18 L46,18 Q66,18 64,2" fill="none" stroke="#FFD43B" stroke-width="6" stroke-linecap="round"/><path d="M-30,6 v12 M20,6 v12" stroke="${INK}" stroke-width="4"/>`;
    g += `<rect x="-28" y="-62" width="34" height="26" rx="5" fill="#69DB7C" stroke="${INK}" stroke-width="4"/><rect x="-14" y="-62" width="6" height="26" fill="${RED}"/>`;
    g += `<path d="M44,-20 L96,-26" stroke="#8D5524" stroke-width="3"/>`;
    // reindeer
    const leg = 10 * Math.sin(t * 12);
    g += `<g transform="translate(118 -22)"><ellipse cx="0" cy="0" rx="28" ry="14" fill="#A0522D" stroke="${INK}" stroke-width="4"/>
      <path d="M-18,10 l${-6 + leg},18 M-6,10 l${4 - leg},18 M12,10 l${-4 + leg},18 M22,8 l${6 - leg},18" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="32" cy="-14" r="12" fill="#A0522D" stroke="${INK}" stroke-width="4"/><circle cx="43" cy="-12" r="5" fill="${RED}"/>
      <path d="M28,-24 l-6,-16 m3,8 l-8,-2 M36,-24 l6,-16 m-3,8 l8,-2" stroke="#6B3A1E" stroke-width="4" stroke-linecap="round" fill="none"/></g>`;
    return g + '</g>';
  };
  const earth = (cx, cy, r, t, night = true) => {
    const id = 'saE' + Math.round(cx) + Math.round(cy);
    let g = `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r}" fill="${SEA}" stroke="${INK}" stroke-width="7"/><g clip-path="url(#${id})">`;
    const sh = (t * 40) % (r * 4);
    for (let k = -1; k < 2; k++) {
      const ox = cx - r * 2 + sh + k * r * 4;
      g += `<path d="M${ox},${cy - r * 0.5} q${r * 0.4},${-r * 0.3} ${r * 0.8},0 q${r * 0.2},${r * 0.4} -${r * 0.1},${r * 0.8} q-${r * 0.5},${r * 0.1} -${r * 0.7},-${r * 0.3} z" fill="${LAND}" stroke="${INK}" stroke-width="4"/>`;
      g += `<path d="M${ox + r * 1.5},${cy - r * 0.2} q${r * 0.5},-${r * 0.4} ${r * 0.9},${r * 0.1} q-${r * 0.1},${r * 0.6} -${r * 0.6},${r * 0.8} q-${r * 0.4},-${r * 0.3} -${r * 0.3},-${r * 0.9} z" fill="${LAND}" stroke="${INK}" stroke-width="4"/>`;
    }
    if (night) g += `<rect x="${cx}" y="${cy - r}" width="${r}" height="${2 * r}" fill="#0B1E3F" opacity="0.55"/>`;
    return g + `</g><ellipse cx="${cx - r * 0.4}" cy="${cy - r * 0.5}" rx="${r * 0.25}" ry="${r * 0.12}" fill="#FFF" opacity="0.35" transform="rotate(-30 ${cx - r * 0.4} ${cy - r * 0.5})"/>`;
  };
  const snow = (t, n = 18) => { let g = ''; for (let i = 0; i < n; i++) { const x = (i * 97 + 20 * Math.sin(t + i)) % 1760, y = ((i * 53 + t * 60) % 640) - 20; g += `<circle cx="${x}" cy="${y}" r="${4 + (i % 3) * 2}" fill="#FFF" opacity="0.7"/>`; } return g; };

  // ================================================================ sa_globe
  T.sa_globe = {
    custom: true,
    desc: 'Santa physics: a spinning Earth with its night side shaded; house lights switch on one after another along a curving route while a small sleigh pulled by a reindeer loops around the planet. A big counter beside it counts up to value with unit (homes, children, miles, km). a/b: label pills.',
    fields: F,
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.3, 1.4), v = (p.value || 0) * eo(k);
      let s = snow(t) + earth(560, 300, 230, t);
      for (let i = 0; i < 26; i++) {
        const ang = -2.6 + i * 0.2, rr = 160 + 40 * Math.sin(i * 1.7), x = 560 + rr * Math.cos(ang), y = 300 + rr * Math.sin(ang) * 0.8;
        const on = (t * 4 + i) % 26 < 12;
        s += `<rect x="${x - 9}" y="${y - 8}" width="18" height="16" fill="${on ? '#FFE066' : '#495057'}" stroke="${INK}" stroke-width="3"/><path d="M${x - 12},${y - 8} L${x},${y - 18} L${x + 12},${y - 8} Z" fill="${RED}" stroke="${INK}" stroke-width="3"/>`;
      }
      const a = t * 0.9, sx = 560 + 300 * Math.cos(a), sy = 300 + 150 * Math.sin(a);
      s += sleigh(sx, sy, Math.sin(a) > 0 ? 0.9 : 0.7, t);
      s += big(1280, 300, fmt(v), 96) + big(1280, 390, p.unit || '', 52, '#FFFFFF');
      s += lab(1280, 130, p.a, seg(tl, 0.6, 1.0), RED) + lab(1280, 500, p.b, seg(tl, 1.1, 1.6), '#1971C2');
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ sa_speed
  T.sa_speed = {
    custom: true,
    desc: 'Santa physics: a race. A beam of light zips across the whole stage again and again while the sleigh streaks after it with speed lines. Two bars below compare speeds: light (full length) and the sleigh (value2 = how many times slower; the sleigh bar is drawn at least a sliver). value: sleigh speed counter with unit. a: light label, b: sleigh label.',
    fields: F,
    draw(p, tl, d, t, L) {
      const ph = (t * 1.6) % 1;
      let s = snow(t, 12);
      s += `<rect x="60" y="80" width="1640" height="12" rx="6" fill="#FFF3BF" opacity="0.25"/>`;
      s += `<rect x="${60 + 1500 * ph}" y="70" width="160" height="32" rx="16" fill="#FFE066" stroke="${INK}" stroke-width="4"/><rect x="${60 + 1500 * ph - 200}" y="80" width="200" height="12" rx="6" fill="#FFE066" opacity="0.6"/>`;
      const sxp = 200 + 1100 * eio((t * 0.25) % 1);
      for (let i = 0; i < 5; i++) s += `<line x1="${sxp - 130 - i * 30}" y1="${200 + i * 14}" x2="${sxp - 210 - i * 30}" y2="${200 + i * 14}" stroke="#FFF" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
      s += sleigh(sxp, 220, 1.2, t, false);
      const k = seg(tl, 0.5, 1.3), slow = Math.max(p.value2 || 130, 1), sl = Math.max(14, 1400 / slow);
      s += `<rect x="200" y="380" width="${1400 * eo(k)}" height="44" rx="22" fill="#FFE066" stroke="${INK}" stroke-width="5"/>`;
      s += `<rect x="200" y="470" width="${sl * eo(k)}" height="44" rx="22" fill="${RED}" stroke="${INK}" stroke-width="5"/>`;
      s += lab(130, 402, p.a || 'LIGHT', seg(tl, 0.4, 0.8), '#E67700', 26) + lab(130, 492, p.b || 'SLEIGH', seg(tl, 0.6, 1.0), RED, 26);
      if (p.value) s += big(1180, 520, fmt((p.value || 0) * eo(seg(tl, 0.6, 1.5))) + ' ' + (p.unit || ''), 60, '#FFFFFF');
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ sa_zones
  T.sa_zones = {
    custom: true,
    desc: 'Santa physics: Earth seen from above the North Pole, split into time-zone wedges, turning slowly; a dark night half stays put while the planet turns under it, and the sleigh rides along the edge of the night, heading west with it. A clock counter beside it counts hours up to value (unit). a/b: label pills.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cx = 560, cy = 300, r = 250, rot = t * 18;
      let s = snow(t, 10) + `<g transform="rotate(${rot} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${SEA}" stroke="${INK}" stroke-width="7"/>`;
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; s += `<line x1="${cx}" y1="${cy}" x2="${cx + r * Math.cos(a)}" y2="${cy + r * Math.sin(a)}" stroke="#1C7ED6" stroke-width="3"/>`; }
      s += `<path d="M${cx - 120},${cy - 60} q60,-80 150,-30 q40,60 -30,110 q-90,20 -120,-80z M${cx + 40},${cy + 90} q90,-30 140,30 q-20,70 -100,60 q-60,-30 -40,-90z" fill="${LAND}" stroke="${INK}" stroke-width="4"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="22" fill="#FFF" stroke="${INK}" stroke-width="4"/></g>`;
      s += `<path d="M${cx},${cy - r} A${r},${r} 0 0 1 ${cx},${cy + r} Z" fill="#0B1E3F" opacity="0.6"/>`;
      const a = -Math.PI / 2 + 0.35 * Math.sin(t * 0.8);
      s += sleigh(cx + (r + 40) * Math.cos(a) + 10, cy + (r + 40) * Math.sin(a) + 60, 0.8, t);
      const v = (p.value || 0) * eo(seg(tl, 0.3, 1.4));
      s += `<g transform="translate(1290 270)"><circle r="120" fill="#FFF" stroke="${INK}" stroke-width="8"/><line x1="0" y1="0" x2="${70 * Math.sin(t * 2)}" y2="${-70 * Math.cos(t * 2)}" stroke="${RED}" stroke-width="10" stroke-linecap="round"/><line x1="0" y1="0" x2="${50 * Math.sin(t * 0.3)}" y2="${-50 * Math.cos(t * 0.3)}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><circle r="10" fill="${INK}"/></g>`;
      s += big(1290, 480, fmt(v) + ' ' + (p.unit || 'HOURS'), 64, '#FFD43B');
      s += lab(1290, 90, p.a, seg(tl, 0.6, 1.0), '#1971C2') + lab(560, 585, p.b, seg(tl, 1.0, 1.5), RED);
      return out(p, s, tl, L, 'space');
    },
  };

  // ================================================================ sa_fleet
  T.sa_fleet = {
    custom: true,
    desc: 'Santa physics: one sleigh splits into a whole fleet; rows of little sleighs pop in and cruise slowly across the sky while a counter counts them up to value (unit). A speedometer on the right settles at value2 (mph). a/b: label pills.',
    fields: F,
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.2, 1.3);
      let s = snow(t, 12);
      const n = Math.round(24 * eo(k));
      for (let i = 0; i < n; i++) { const row = Math.floor(i / 6), col = i % 6; s += sleigh(140 + col * 150 + ((t * 30 + row * 40) % 150), 120 + row * 120 + 6 * Math.sin(t * 2 + i), 0.55, t + i, false); }
      s += big(560, 590, fmt((p.value || 0) * eo(k)) + ' ' + (p.unit || 'SLEIGHS'), 56, '#FFD43B');
      const sp = (p.value2 || 0) * eo(seg(tl, 0.5, 1.4)), max = Math.max(1, (p.value2 || 1) * 1.5), ang = -120 + 240 * (sp / max) + 2 * Math.sin(t * 7);
      s += `<g transform="translate(1340 330)"><path d="M-170,90 A190,190 0 1 1 170,90" fill="#FFF" stroke="${INK}" stroke-width="8"/>`;
      for (let i = 0; i <= 8; i++) { const a = (-120 + i * 30) * Math.PI / 180; s += `<line x1="${150 * Math.sin(a)}" y1="${-150 * Math.cos(a)}" x2="${172 * Math.sin(a)}" y2="${-172 * Math.cos(a)}" stroke="${INK}" stroke-width="6"/>`; }
      s += `<line x1="0" y1="0" x2="${140 * Math.sin(ang * Math.PI / 180)}" y2="${-140 * Math.cos(ang * Math.PI / 180)}" stroke="${RED}" stroke-width="12" stroke-linecap="round"/><circle r="16" fill="${INK}"/></g>`;
      s += big(1340, 520, fmt(sp) + ' MPH', 56, '#FFFFFF');
      s += lab(1340, 80, p.a, seg(tl, 0.6, 1.0), RED) + lab(560, 40, p.b, seg(tl, 1.0, 1.5), '#1971C2');
      return out(p, s, tl, L, 'sky');
    },
  };

  // ================================================================ sa_eye
  T.sa_eye = {
    custom: true,
    desc: 'Reindeer eyes: a huge cut-away eyeball. Light rays come in through the pupil, cross the retina and hit a mirror layer behind it (the tapetum). mode summer: the mirror is gold, the pupil is small, and rays bounce straight back out. mode winter: the mirror is deep blue, the pupil is wide open, and rays scatter sideways through the retina. mode pressure: the pupil stays wide, the eyeball swells with arrows pushing in, and the striped fibres in the mirror squeeze closer together. A small reindeer head on the right shows the eye colour. a/b: label pills.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'summer', winter = m !== 'summer', cx = 640, cy = 300;
      const sw = m === 'pressure' ? 1 + 0.03 * eo(seg(tl, 0.3, 1.2)) + 0.01 * Math.sin(t * 3) : 1;
      const mir = winter ? '#1C7ED6' : '#FAB005', mirL = winter ? '#74C0FC' : '#FFE066';
      let s = snow(t, 8) + `<g transform="translate(${cx} ${cy}) scale(${sw}) translate(${-cx} ${-cy})">`;
      s += `<circle cx="${cx}" cy="${cy}" r="250" fill="#FFF5F5" stroke="${INK}" stroke-width="8"/>`;
      s += `<path d="M${cx + 120},${cy - 220} A250,250 0 0 1 ${cx + 120},${cy + 220}" fill="none" stroke="${mir}" stroke-width="44"/>`;
      const gap = m === 'pressure' ? lerp(22, 12, eo(seg(tl, 0.4, 1.3))) : winter ? 12 : 22;
      for (let i = -8; i <= 8; i++) { const a = i * gap / 250; s += `<line x1="${cx + 228 * Math.cos(a)}" y1="${cy + 228 * Math.sin(a)}" x2="${cx + 272 * Math.cos(a)}" y2="${cy + 272 * Math.sin(a)}" stroke="${mirL}" stroke-width="4"/>`; }
      s += `<path d="M${cx + 90},${cy - 230} A250,250 0 0 1 ${cx + 90},${cy + 230}" fill="none" stroke="#FFA8A8" stroke-width="18"/>`;
      const pup = winter ? 96 : 44 + 4 * Math.sin(t * 2);
      s += `<ellipse cx="${cx - 250}" cy="${cy}" rx="34" ry="150" fill="#A5D8FF" opacity="0.7" stroke="${INK}" stroke-width="5"/>`;
      s += `<rect x="${cx - 238}" y="${cy - 150}" width="22" height="${150 - pup}" fill="#8D5524"/><rect x="${cx - 238}" y="${cy + pup}" width="22" height="${150 - pup}" fill="#8D5524"/>`;
      for (let i = 0; i < 4; i++) {
        const y0 = cy - pup * 0.7 + i * pup * 0.47, ph = (t * 0.8 + i * 0.25) % 1, xin = lerp(cx - 560, cx + 220, Math.min(1, ph * 1.6));
        s += `<line x1="${cx - 560}" y1="${y0}" x2="${xin}" y2="${y0}" stroke="#FFE066" stroke-width="8" stroke-linecap="round" opacity="0.9"/>`;
        if (ph > 0.62) {
          const q = (ph - 0.62) / 0.38;
          if (!winter) s += `<line x1="${cx + 220}" y1="${y0}" x2="${lerp(cx + 220, cx - 200, q)}" y2="${y0 + 6}" stroke="#FAB005" stroke-width="7" stroke-linecap="round"/>`;
          else s += `<line x1="${cx + 220}" y1="${y0}" x2="${cx + 220 - 140 * q}" y2="${y0 + (i - 1.5) * 90 * q}" stroke="#4DABF7" stroke-width="7" stroke-linecap="round"/>`;
        }
      }
      if (m === 'pressure') for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4, rr = 300 + 10 * Math.sin(t * 4 + i); s += `<path d="M${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)} l${-30 * Math.cos(a)},${-30 * Math.sin(a)}" stroke="${RED}" stroke-width="10" stroke-linecap="round"/><circle cx="${cx + (rr - 34) * Math.cos(a)}" cy="${cy + (rr - 34) * Math.sin(a)}" r="9" fill="${RED}"/>`; }
      s += '</g>';
      // reindeer head with glowing eye
      s += `<g transform="translate(1380 ${330 + 6 * Math.sin(t * 1.5)})"><path d="M-40,-150 l-30,-70 m15,35 l-40,-10 M40,-150 l30,-70 m-15,35 l40,-10" stroke="#6B3A1E" stroke-width="12" stroke-linecap="round" fill="none"/>
        <ellipse cx="0" cy="-60" rx="110" ry="120" fill="#A0522D" stroke="${INK}" stroke-width="7"/><ellipse cx="0" cy="40" rx="70" ry="60" fill="#D9A574" stroke="${INK}" stroke-width="6"/><ellipse cx="0" cy="20" rx="26" ry="18" fill="#343A40"/>
        <circle cx="-48" cy="-80" r="26" fill="${mir}" stroke="${INK}" stroke-width="5"/><circle cx="48" cy="-80" r="26" fill="${mir}" stroke="${INK}" stroke-width="5"/>
        <circle cx="-48" cy="-80" r="${winter ? 16 : 8}" fill="#111"/><circle cx="48" cy="-80" r="${winter ? 16 : 8}" fill="#111"/><circle cx="-40" cy="-88" r="5" fill="#FFF"/><circle cx="56" cy="-88" r="5" fill="#FFF"/></g>`;
      s += lab(360, 70, p.a || (winter ? 'WINTER: BLUE' : 'SUMMER: GOLD'), seg(tl, 0.5, 0.9), winter ? '#1971C2' : '#E67700') + lab(1380, 560, p.b, seg(tl, 1.0, 1.5), INK);
      return out(p, s, tl, L, 'outdoors');
    },
  };

  // ================================================================ sa_radar
  T.sa_radar = {
    custom: true,
    desc: 'Santa tracking: a green radar scope with a sweeping beam; a blip (the sleigh) brightens each time the beam passes and creeps across the screen. Beside it a red desk phone rings and shakes. a: label on the phone side (a year or a word), b: label under the scope.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cx = 520, cy = 300, r = 250, sw = (t * 2) % (2 * Math.PI);
      let s = `<circle cx="${cx}" cy="${cy}" r="${r + 20}" fill="#343A40" stroke="${INK}" stroke-width="8"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#0B3D2E"/>`;
      for (let i = 1; i < 4; i++) s += `<circle cx="${cx}" cy="${cy}" r="${r * i / 4}" fill="none" stroke="#2F9E44" stroke-width="3"/>`;
      s += `<line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#2F9E44" stroke-width="3"/><line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke="#2F9E44" stroke-width="3"/>`;
      s += `<path d="M${cx},${cy} L${cx + r * Math.cos(sw)},${cy + r * Math.sin(sw)} A${r},${r} 0 0 0 ${cx + r * Math.cos(sw - 0.6)},${cy + r * Math.sin(sw - 0.6)} Z" fill="#69DB7C" opacity="0.35"/>`;
      s += `<line x1="${cx}" y1="${cy}" x2="${cx + r * Math.cos(sw)}" y2="${cy + r * Math.sin(sw)}" stroke="#B2F2BB" stroke-width="6"/>`;
      const bx = cx - 150 + (t * 20) % 300, by = cy - 80 + 30 * Math.sin(t * 0.7), ba = Math.atan2(by - cy, bx - cx), diff = ((sw - ba) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
      s += `<circle cx="${bx}" cy="${by}" r="${14 + 10 * Math.exp(-diff * 2)}" fill="#D3F9D8" opacity="${0.5 + 0.5 * Math.exp(-diff)}"/>`;
      const sh = 8 * Math.sin(t * 40) * (Math.sin(t * 3) > 0 ? 1 : 0);
      s += `<g transform="translate(${1250 + sh} 360)"><path d="M-170,80 L-130,-40 H130 L170,80 Z" fill="${RED}" stroke="${INK}" stroke-width="8"/><circle cx="0" cy="20" r="54" fill="#FFF" stroke="${INK}" stroke-width="6"/>
        <g transform="translate(0 ${-60 - Math.abs(sh)})"><path d="M-160,0 Q-160,-50 -110,-50 H110 Q160,-50 160,0 L130,10 Q120,-20 100,-20 H-100 Q-120,-20 -130,10 Z" fill="${RED}" stroke="${INK}" stroke-width="8"/></g></g>`;
      if (sh) s += `<g stroke="#FFD43B" stroke-width="8" stroke-linecap="round"><path d="M1040,220 l-30,-20 M1040,260 h-40 M1460,220 l30,-20 M1460,260 h40"/></g>`;
      s += lab(1250, 110, p.a, seg(tl, 0.5, 0.9), RED) + lab(cx, 590, p.b, seg(tl, 1.0, 1.5), '#2F9E44');
      return out(p, s, tl, L, 'city');
    },
  };
})(MK);
