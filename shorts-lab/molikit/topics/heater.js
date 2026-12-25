// Topic pack: tank water heaters (how a tank keeps hot water ready). Wide scenes (1760 x 600): the tank cut open with
// its dip tube, heat-out pipe, burner and anode rod, the heat source close up (gas or electric), the thermostat dial,
// the sacrificial anode rod, sediment on the tank floor, a tankless heater for contrast, and the tank's size.
//   templates: wh_tank, wh_heat, wh_thermo, wh_anode, wh_sediment, wh_tankless, wh_size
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

  // --- shared drawings (wh prefix)
  const WH_C = '#74C0FC', WH_CD = '#1C7ED6', WH_H = '#FF8787', WH_HD = '#E03131', WH_W = '#FFC078', WH_ST = '#CED4DA', WH_SD = '#495057', WH_F = '#FFE8CC', WH_G = '#2F9E44', WH_FL = '#4DABF7';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const whDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 149 + t * 100) % 1560), y = 120 + (i * 59) % 360 + 22 * Math.sin(t * 1.6 + i); g += `<circle cx="${x}" cy="${y}" r="${30 + 14 * rnd(i + 11) + 6 * Math.sin(t * 2.2 + i)}" fill="#FFFFFF" opacity="0.6"/>`; } return g; };
  const flame = (x, y, s, t, col = WH_FL) => { let g = ''; for (let i = 0; i < 5; i++) { const h = s * (0.7 + 0.3 * Math.sin(t * 9 + i * 2)), xx = x + (i - 2) * s * 0.45; g += `<path d="M${xx - s * 0.18},${y} Q${xx},${y - h * 1.3} ${xx + s * 0.18},${y} Z" fill="${col}" stroke="${INK}" stroke-width="2"/>`; } return g; };
  // water column from y0 to y1 with a hot/cold boundary at b
  const water = (x0, x1, y0, y1, b) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${Math.max(0, b - y0)}" fill="${WH_H}" opacity="0.85"/><rect x="${x0}" y="${b}" width="${x1 - x0}" height="${Math.max(0, y1 - b)}" fill="${WH_C}" opacity="0.85"/><rect x="${x0}" y="${b - 14}" width="${x1 - x0}" height="28" fill="${WH_W}" opacity="0.7"/>`;

  // library object for the hero/question slots: a small tank water heater with a flickering burner
  MK.NATIVE.water_heater = { h: 400, w: 240, face: null, desc: 'tank water heater (tall white tank, pipes on top, burner glow below)', draw: t => `<g transform="translate(-110 -400)"><rect x="0" y="40" width="220" height="320" rx="40" fill="#F8F9FA" stroke="${INK}" stroke-width="8"/><rect x="20" y="60" width="180" height="${120 + 6 * Math.sin(t * 2)}" rx="24" fill="${WH_H}" opacity="0.55"/><path d="M60,40 L60,6 M160,40 L160,6" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M60,6 L60,18" stroke="${WH_CD}" stroke-width="10"/><path d="M160,6 L160,18" stroke="${WH_HD}" stroke-width="10"/><rect x="150" y="210" width="44" height="30" rx="8" fill="#FFD43B" stroke="${INK}" stroke-width="5"/>${flame(110, 380, 26, t)}<rect x="30" y="360" width="160" height="30" rx="8" fill="${WH_SD}" stroke="${INK}" stroke-width="5"/></g>` };

  // ================================================================ wh_tank
  T.wh_tank = {
    custom: true,
    desc: 'Water heaters: a tank water heater cut open and drawn large. A foam-lined steel tank holds water: hot (red) on top, cold (blue) at the bottom. A dip tube carries cold water from the top inlet down to the floor of the tank, a short heat-out pipe takes water from the very top, a gas burner glows under the tank with a flue up the middle, and an anode rod hangs in the water. Default: the burner heats the bottom and warm blobs rise to the top. mode draw: a tap is open; hot water leaves from the top toward a shower head while cold water pours in at the bottom, so the blue layer climbs until the shower turns blue. mode standby: nothing flows; heat leaks out through the tank wall as faint wisps and the burner flicks back on. mode parts: small tags name the dip tube, heat-out pipe, anode rod and relief valve.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'heat', q = (t * 0.12) % 1, bnd = m === 'draw' ? 450 - 340 * eio(clamp(q * 1.3)) : 400 + 8 * Math.sin(t * 2);
      const fire = m === 'standby' ? Math.sin(t * 1.4) > 0.2 : true;
      let s = whDrift(t) + g0(t);
      s += `<rect x="680" y="70" width="400" height="430" rx="60" fill="${WH_F}" stroke="${INK}" stroke-width="7"/>`;
      s += `<clipPath id="whc"><rect x="712" y="100" width="336" height="370" rx="36"/></clipPath><g clip-path="url(#whc)">` + water(712, 1048, 100, 470, bnd);
      if (m !== 'draw') for (let i = 0; i < 7; i++) { const k = ((t * 0.35 + i / 7) % 1); s += `<circle cx="${760 + i * 45 + 10 * Math.sin(t * 2 + i)}" cy="${460 - 330 * k}" r="${10 + 6 * k}" fill="${WH_W}" opacity="${0.9 - 0.6 * k}"/>`; }
      if (m === 'draw') for (let i = 0; i < 6; i++) { const k = ((t * 1.1 + i / 6) % 1); s += `<circle cx="770" cy="${130 + 320 * k}" r="7" fill="${WH_CD}"/>`; }
      s += '</g>';
      s += `<rect x="752" y="40" width="36" height="420" fill="none" stroke="${INK}" stroke-width="5"/><rect x="852" y="40" width="56" height="440" fill="${WH_SD}" stroke="${INK}" stroke-width="5"/>`;
      for (let i = 0; i < 3; i++) { const k = ((t * 0.6 + i / 3) % 1); s += `<circle cx="${880 + 6 * Math.sin(t * 3 + i)}" cy="${460 - 420 * k}" r="${10 + 8 * k}" fill="#DEE2E6" opacity="${fire ? 0.8 - 0.6 * k : 0.15}"/>`; }
      s += `<rect x="950" y="40" width="20" height="330" rx="8" fill="#ADB5BD" stroke="${INK}" stroke-width="4"/><rect x="1000" y="40" width="34" height="90" fill="none" stroke="${INK}" stroke-width="5"/>`;
      s += `<path d="M770,40 L770,20 L560,20" stroke="${WH_CD}" stroke-width="22" fill="none"/><path d="M1017,40 L1017,20 L1300,20 L1300,90" stroke="${WH_HD}" stroke-width="22" fill="none"/><rect x="1260" y="90" width="80" height="26" rx="10" fill="${WH_SD}"/>`;
      if (m === 'draw') { const late = bnd < 140; for (let i = 0; i < 8; i++) { const k = ((t * 1.4 + i / 8) % 1); s += `<line x1="${1270 + i * 9}" y1="${120 + 260 * k}" x2="${1270 + i * 9}" y2="${140 + 260 * k}" stroke="${late ? WH_CD : WH_HD}" stroke-width="6" stroke-linecap="round"/>`; } }
      if (fire) s += flame(880, 500, 50, t); s += `<rect x="760" y="500" width="240" height="20" fill="${WH_SD}" stroke="${INK}" stroke-width="4"/>`;
      if (m === 'standby') for (let i = 0; i < 10; i++) { const k = ((t * 0.7 + i / 10) % 1), side = i % 2 ? 1 : -1, y = 120 + (i * 41) % 330 - 40 * k; s += `<path d="M${880 + side * (210 + 200 * k)},${y} q${side * 25},-20 ${side * 50},0 t${side * 50},0" stroke="${WH_HD}" stroke-width="7" fill="none" opacity="${0.9 - 0.8 * k}"/>`; }
      if (m === 'parts') { s += `<path d="M1150,60 l30,-20 l20,20" stroke="${INK}" stroke-width="5" fill="#FFD43B"/>` + small(560, 250, 'dip tube', 28) + `<line x1="610" y1="240" x2="752" y2="240" stroke="${INK}" stroke-width="3"/>` + small(1230, 190, 'heat-out pipe', 28) + `<line x1="1140" y1="180" x2="1034" y2="110" stroke="${INK}" stroke-width="3"/>` + small(1230, 330, 'anode rod', 28) + `<line x1="1160" y1="320" x2="970" y2="300" stroke="${INK}" stroke-width="3"/>`; }
      s += '</g>' + lab(330, 112, p.a || (m === 'draw' ? 'cold in at the bottom' : m === 'standby' ? 'heat leaks out' : m === 'parts' ? 'inside the tank' : 'hot water rises'), seg(tl, 0.6, 1.1), m === 'draw' || m === 'parts' ? WH_CD : WH_HD) + lab(1420, 470, p.b || (m === 'draw' ? 'hot out the top' : m === 'standby' ? 'burner kicks on' : 'burner below'), seg(tl, 1.1, 1.6), WH_HD);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wh_heat
  T.wh_heat = {
    custom: true,
    desc: 'Water heaters: the heat source drawn close up. Default (gas): blue burner flames under the curved floor of the tank, heat arrows rising into the water, and exhaust puffs climbing a flue pipe up the middle of the tank. mode elec: no flame; two electric heating elements poke in from the side of the tank at different heights, each glowing red in turn, with warm halos around them.',
    fields: F,
    draw(p, tl, d, t, L) {
      const el = p.mode === 'elec'; let s = whDrift(t) + g0(t);
      s += `<rect x="420" y="60" width="920" height="${el ? 450 : 330}" rx="40" fill="${WH_C}" opacity="0.6" stroke="${INK}" stroke-width="7"/>`;
      if (!el) {
        s += `<path d="M420,390 Q880,330 1340,390" fill="none" stroke="${WH_SD}" stroke-width="16"/>` + flame(700, 470, 60, t) + flame(1060, 470, 60, t + 1) + `<rect x="560" y="470" width="640" height="26" rx="10" fill="${WH_SD}" stroke="${INK}" stroke-width="4"/>`;
        for (let i = 0; i < 6; i++) { const k = ((t * 0.7 + i / 6) % 1), x = 520 + i * 120; s += `<path d="M${x},${340 - 200 * k} l0,-40 m-14,14 l14,-14 l14,14" stroke="${WH_HD}" stroke-width="8" fill="none" opacity="${1 - k}"/>`; }
        s += `<rect x="845" y="60" width="70" height="330" fill="${WH_SD}" stroke="${INK}" stroke-width="5"/>`;
        for (let i = 0; i < 4; i++) { const k = ((t * 0.8 + i / 4) % 1); s += `<circle cx="${880 + 8 * Math.sin(t * 4 + i)}" cy="${370 - 300 * k}" r="${12 + 10 * k}" fill="#DEE2E6" opacity="${0.9 - 0.7 * k}"/>`; }
      } else {
        [[180, 0], [400, 1]].forEach(([y, i]) => {
          const on = Math.sin(t * 1.5 + i * Math.PI) > 0; let z = `M420,${y}`; for (let x = 460; x <= 900; x += 40) z += ` L${x},${y + (x / 40 % 2 ? -22 : 22)}`;
          s += `<rect x="350" y="${y - 30}" width="80" height="60" fill="${WH_SD}" stroke="${INK}" stroke-width="4"/>` + (on ? `<ellipse cx="660" cy="${y}" rx="${280 + 20 * Math.sin(t * 4)}" ry="70" fill="${WH_W}" opacity="0.6"/>` : '') + `<path d="${z}" stroke="${on ? WH_HD : WH_SD}" stroke-width="12" fill="none" stroke-linejoin="round"/>`;
        });
      }
      s += '</g>' + lab(330, el ? 505 : 112, p.a || (el ? 'heating elements' : 'gas burner'), seg(tl, 0.6, 1.1), WH_HD) + lab(1500, el ? 290 : 112, p.b || (el ? 'two heights' : 'flue up the middle'), seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wh_thermo
  T.wh_thermo = {
    custom: true,
    desc: 'Water heaters: a big thermostat dial on the side of the tank. The dial runs from low to high with the setting from field a (in °F) shown as a big number; the needle wobbles toward the setting. A small burner icon beside it glows while the water is below the setting and goes dark once it gets there, then lights again as the water cools.',
    fields: F,
    draw(p, tl, d, t, L) {
      const set = parseFloat(p.a) || 120, w = 0.5 + 0.5 * Math.sin(t * 0.9), cur = set - 18 + 22 * w, on = cur < set, ang = -150 + 120 * clamp((cur - 100) / 100);
      let s = whDrift(t) + g0(t) + `<rect x="200" y="70" width="260" height="440" rx="40" fill="${WH_F}" stroke="${INK}" stroke-width="6"/>`;
      s += `<circle cx="880" cy="330" r="200" fill="#FFFFFF" stroke="${INK}" stroke-width="8"/>`;
      for (let i = 0; i <= 10; i++) { const a = (-150 + 12 * i) * Math.PI / 180; s += `<line x1="${880 + 160 * Math.cos(a)}" y1="${330 + 160 * Math.sin(a)}" x2="${880 + 185 * Math.cos(a)}" y2="${330 + 185 * Math.sin(a)}" stroke="${i > 6 ? WH_HD : INK}" stroke-width="6"/>`; }
      s += `<g transform="rotate(${ang} 880 330)"><line x1="880" y1="330" x2="1040" y2="330" stroke="${WH_HD}" stroke-width="12" stroke-linecap="round"/></g><circle cx="880" cy="330" r="22" fill="${INK}"/>`;
      s += big(880, 470, (p.a || '') + (p.a ? ' °F' : ''), 70, WH_HD) + `<line x1="460" y1="330" x2="680" y2="330" stroke="${INK}" stroke-width="6" stroke-dasharray="14 10"/>`;
      s += `<rect x="1320" y="300" width="200" height="30" rx="10" fill="${WH_SD}"/>` + (on ? flame(1420, 300, 46, t) : '');
      s += '</g>' + lab(330, 112, p.b || 'thermostat', seg(tl, 0.6, 1.1), INK) + lab(1420, 470, on ? 'heating' : 'off', seg(tl, 1.1, 1.6), on ? WH_HD : WH_SD);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wh_anode
  T.wh_anode = {
    custom: true,
    desc: 'Water heaters: inside the tank, drawn close. A long anode rod (magnesium or aluminum around a steel core wire) hangs in the water beside the steel tank wall. Small rust-red specks drift through the water and go for the rod, not the wall: the rod gets pitted and thinner while the wall stays clean. mode worn: the rod is eaten down to its bare core wire, so the specks start landing on the tank wall instead and rust spots grow there.',
    fields: F,
    draw(p, tl, d, t, L) {
      const worn = p.mode === 'worn'; let s = whDrift(t) + g0(t);
      s += `<rect x="300" y="60" width="1160" height="460" fill="${WH_C}" opacity="0.45"/><rect x="1380" y="60" width="80" height="460" fill="${WH_ST}" stroke="${INK}" stroke-width="6"/>`;
      const rw = worn ? 12 : 60; s += `<rect x="${830 - rw / 2}" y="60" width="${rw}" height="400" rx="${rw / 2}" fill="${worn ? '#868E96' : '#ADB5BD'}" stroke="${INK}" stroke-width="5"/><line x1="830" y1="60" x2="830" y2="460" stroke="${WH_SD}" stroke-width="6"/>`;
      if (!worn) for (let i = 0; i < 9; i++) s += `<circle cx="${830 + (i % 2 ? 22 : -22)}" cy="${100 + i * 40}" r="${5 + 3 * rnd(i)}" fill="${WH_SD}"/>`;
      for (let i = 0; i < 12; i++) { const k = ((t * 0.45 + i / 12) % 1), x0 = 360 + (i * 97) % 960, y0 = 90 + (i * 61) % 380, tx = worn ? 1375 : 830 + (x0 < 830 ? -rw / 2 : rw / 2), x = lerp(x0, tx, k), y = lerp(y0, 100 + (i * 37) % 360, k); s += `<circle cx="${x}" cy="${y}" r="9" fill="#C2410C" opacity="${0.9 - 0.3 * k}"/>`; }
      if (worn) for (let i = 0; i < 6; i++) s += `<ellipse cx="1384" cy="${110 + i * 70}" rx="${8 + 10 * ((t * 0.2 + i / 6) % 1)}" ry="18" fill="#C2410C" opacity="0.85"/>`;
      s += '</g>' + lab(560, 505, p.a || (worn ? 'rod used up' : 'anode rod'), seg(tl, 0.6, 1.1), worn ? WH_HD : INK) + lab(1200, 112, p.b || (worn ? 'tank starts to rust' : 'tank wall stays clean'), seg(tl, 1.1, 1.6), worn ? WH_HD : WH_G);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wh_sediment
  T.wh_sediment = {
    custom: true,
    desc: 'Water heaters: the floor of the tank drawn close, with the burner flame underneath. Grains of sediment settle out of the water and pile up on the tank floor. Heat arrows from the flame climb through the floor; above a thin layer most reach the water, while mode thick shows a deep layer that blocks many of them, like a blanket between the flame and the water.',
    fields: F,
    draw(p, tl, d, t, L) {
      const thick = p.mode === 'thick', hgt = thick ? 90 : 24; let s = whDrift(t) + g0(t);
      s += `<rect x="300" y="60" width="1160" height="300" fill="${WH_C}" opacity="0.55"/><rect x="300" y="${360 + hgt}" width="1160" height="18" fill="${WH_SD}" stroke="${INK}" stroke-width="4"/>`;
      s += `<rect x="300" y="360" width="1160" height="${hgt}" fill="#D9B38C"/>`; for (let i = 0; i < 60; i++) s += `<circle cx="${310 + rnd(i) * 1140}" cy="${364 + rnd(i + 70) * (hgt - 8)}" r="${3 + 4 * rnd(i + 5)}" fill="#A47551"/>`;
      for (let i = 0; i < 8; i++) { const k = ((t * 0.3 + i / 8) % 1); s += `<circle cx="${340 + (i * 151) % 1080}" cy="${80 + 270 * k}" r="7" fill="#A47551"/>`; }
      s += flame(880, 470 + hgt * 0.3, 60, t);
      for (let i = 0; i < 7; i++) { const k = ((t * 0.8 + i / 7) % 1), x = 420 + i * 150, stop = thick && i % 3 !== 0, y = 450 + hgt * 0.3 - (stop ? 70 + hgt : 320) * k; s += `<path d="M${x},${y} l0,-40 m-14,14 l14,-14 l14,14" stroke="${WH_HD}" stroke-width="8" fill="none" opacity="${stop ? 1 - k * 1.4 : 1 - k}"/>`; }
      s += '</g>' + lab(330, 112, p.a || 'sediment', seg(tl, 0.6, 1.1), '#A47551') + lab(1420, 112, p.b || (thick ? 'heat held back' : 'thin layer'), seg(tl, 1.1, 1.6), thick ? WH_HD : INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wh_tankless
  T.wh_tankless = {
    custom: true,
    desc: 'Water heaters: a tankless heater for contrast: a slim box on a wall with a pipe that zigzags through a glowing heater. Blue water enters at the bottom, turns red as it passes the heater and leaves at the top in a steady stream; there is no stored tank of water.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = whDrift(t) + g0(t) + `<rect x="720" y="70" width="320" height="440" rx="30" fill="#F1F3F5" stroke="${INK}" stroke-width="7"/>`;
      let z = 'M560,470 L800,470'; for (let i = 0; i < 6; i++) { const y = 440 - i * 60; z += ` L${i % 2 ? 800 : 960},${y}`; } z += ' L960,100 L1200,100';
      s += `<path d="${z}" stroke="#868E96" stroke-width="30" fill="none" stroke-linejoin="round"/><rect x="760" y="200" width="240" height="160" rx="20" fill="${WH_HD}" opacity="${0.35 + 0.2 * Math.sin(t * 6)}"/>`;
      for (let i = 0; i < 14; i++) { const k = ((t * 0.5 + i / 14) % 1); const pts = [[560, 470], [800, 470], [960, 410], [800, 350], [960, 290], [800, 230], [960, 170], [800, 110], [960, 100], [1200, 100]]; const f = k * (pts.length - 1), j = Math.floor(f), u = f - j, a = pts[j], b = pts[Math.min(j + 1, pts.length - 1)]; s += `<circle cx="${lerp(a[0], b[0], u)}" cy="${lerp(a[1], b[1], u)}" r="10" fill="${k < 0.3 ? WH_CD : k < 0.6 ? WH_W : WH_HD}"/>`; }
      s += '</g>' + lab(400, 470, p.a || 'cold in', seg(tl, 0.6, 1.1), WH_CD) + lab(1380, 112, p.b || 'hot out', seg(tl, 1.1, 1.6), WH_HD);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ wh_size
  T.wh_size = {
    custom: true,
    desc: 'Water heaters: a tank in outline filling up, layer by layer, with plain one-gallon jugs, beside a big number from field a (the size in gallons).',
    fields: F,
    draw(p, tl, d, t, L) {
      const q = (t * 0.2) % 1, n = Math.floor(24 * clamp(q * 1.3)); let s = whDrift(t) + g0(t) + `<rect x="500" y="70" width="380" height="450" rx="60" fill="#FFFFFF" stroke="${INK}" stroke-width="7"/>`;
      for (let i = 0; i < n; i++) { const x = 540 + (i % 4) * 80, y = 450 - Math.floor(i / 4) * 64; s += `<path d="M${x},${y} l60,0 l0,-46 l-14,-12 l-32,0 l-14,12 Z" fill="${WH_C}" stroke="${INK}" stroke-width="3"/>`; }
      s += '</g>' + big(1250, 330 + 6 * Math.sin(t * 2), p.a || '', 140, WH_CD) + lab(1250, 470, p.b || 'gallons', seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L);
    },
  };
})(MK);
