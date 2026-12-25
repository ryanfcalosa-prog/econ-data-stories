// Topic pack: vacuum cleaners (how lower pressure inside lets outside air push dirt in). Wide scenes (1760 x 600):
// a straw in a drink, the motor and fan with the pressure gap, the bag as a filter, the brush roll, a cyclone bin,
// a narrow nozzle that speeds up the air, and the horse-drawn machine of the early 1900s.
//   templates: vc_straw, vc_fan, vc_bag, vc_brush, vc_cyclone, vc_nozzle, vc_history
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

  // --- shared drawings (vc prefix)
  const VC_B = '#4DABF7', VC_D = '#1C7ED6', VC_R = '#E03131', VC_G = '#2F9E44', VC_Y = '#FFD43B', VC_S = '#ADB5BD', VC_K = '#868E96', VC_DU = '#A47148', VC_P = '#E599F7';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const vcDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 80 + ((i * 157 + t * 60) % 1600), y = 100 + (i * 71) % 420 + 16 * Math.sin(t * 1.4 + i); g += `<circle cx="${x}" cy="${y}" r="${8 + 6 * rnd(i + 2)}" fill="#FFFFFF" opacity="0.5"/>`; } return g; };
  // air molecules in a box; dens 0..1 sets how many show; drift dx along x
  const air = (x0, y0, w, h, dens, t, seed, col = VC_B, dx = 0) => { let g = ''; const n = Math.round(40 * dens); for (let i = 0; i < n; i++) { const x = x0 + ((rnd(seed + i) * w + t * dx + 8 * Math.sin(t * 3 + i)) % w + w) % w, y = y0 + rnd(seed + i + 50) * h + 6 * Math.cos(t * 2.6 + i); g += `<circle cx="${x}" cy="${y}" r="7" fill="${col}" opacity="0.8"/>`; } return g; };
  const flow = (x1, y1, x2, y2, t, col = VC_D, n = 4, sp = 0.8) => { let g = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="4" stroke-dasharray="12 12" opacity="0.4"/>`; for (let i = 0; i < n; i++) { const k = (t * sp + i / n) % 1, x = lerp(x1, x2, k), y = lerp(y1, y2, k), a = Math.atan2(y2 - y1, x2 - x1) * 57.3; g += `<path d="M-14,-10 L10,0 L-14,10" transform="translate(${x} ${y}) rotate(${a})" fill="none" stroke="${col}" stroke-width="6"/>`; } return g; };
  const crumbs = (cx, cy, r, t, n, seed) => { let g = ''; for (let i = 0; i < n; i++) g += `<rect x="${cx + (rnd(seed + i) - 0.5) * r * 2}" y="${cy + (rnd(seed + i + 9) - 0.5) * r}" width="${8 + 8 * rnd(seed + i + 3)}" height="${6 + 6 * rnd(seed + i + 4)}" fill="${VC_DU}" transform="rotate(${t * 40 + i * 30} ${cx} ${cy})"/>`; return g; };

  // ================================================================ vc_straw
  T.vc_straw = {
    custom: true,
    desc: 'Vacuum cleaner: the straw idea. A glass of soda with a straw; when the air at the top of the straw is lowered, the blue air dots outside press down on the drink and push it up the straw. mode vac: the same idea with a vacuum hose over a carpet, where outside air pushes crumbs into the low-pressure hose.',
    fields: F,
    draw(p, tl, d, t, L) {
      const vac = p.mode === 'vac', k = (t * 0.4) % 1, up = eio(clamp(k * 1.8)); let s = vcDrift(t) + g0(t);
      if (!vac) { s += air(200, 120, 1360, 380, 0.9, t, 3) + `<path d="M680,260 L720,540 L1040,540 L1080,260 Z" fill="#FFFFFF" fill-opacity="0.6" stroke="${INK}" stroke-width="6"/><path d="M${692 + 6},${330} L728,532 L1032,532 L${1068 - 6},330 Z" fill="#C2410C" opacity="0.8"/><rect x="860" y="${110}" width="40" height="420" fill="#FFFFFF" fill-opacity="0.5" stroke="${INK}" stroke-width="5"/><rect x="866" y="${330 - 210 * up}" width="28" height="${200 + 210 * up}" fill="#C2410C" opacity="0.85"/>`; [[620, 300], [1140, 300], [760, 220], [1000, 220]].forEach(([x, y], i) => { s += `<path d="M${x},${y - 60 + 10 * Math.sin(t * 3 + i)} l0,50 m-14,-16 l14,16 l14,-16" stroke="${VC_D}" stroke-width="7" fill="none"/>`; }); }
      else { s += `<rect x="120" y="470" width="1520" height="60" fill="#B5838D" stroke="${INK}" stroke-width="5"/>` + air(200, 160, 1360, 280, 0.8, t, 7) + `<path d="M1500,80 Q1300,160 1000,240 L940,420 L820,420 L860,230" stroke="${VC_K}" stroke-width="70" fill="none" stroke-linecap="round"/><rect x="760" y="400" width="240" height="60" rx="16" fill="${VC_S}" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 8; i++) { const kk = (t * 0.6 + i / 8) % 1, sx = i % 2 ? 560 : 1200; s += `<rect x="${lerp(sx, 880, kk)}" y="${lerp(480, 430, kk)}" width="14" height="10" fill="${VC_DU}"/>`; } s += flow(520, 380, 780, 440, t) + flow(1240, 380, 980, 440, t); }
      s += '</g>' + lab(250, 112, p.a || (vac ? 'outside air pushes' : 'outside air pushes'), seg(tl, 0.6, 1.1), VC_D) + lab(1480, 112, p.b || (vac ? 'low pressure inside' : 'low pressure up top'), seg(tl, 1.1, 1.6), VC_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ vc_fan
  T.vc_fan = {
    custom: true,
    desc: 'Vacuum cleaner: a cutaway of the body. An electric motor spins a fan with angled blades; the fan shoves air out of the exhaust port on the right, so the space behind it has fewer air dots (lower pressure) than the crowded room outside, and air rushes in through the intake on the left to fill the gap. mode ports: the intake and exhaust openings glow and are labeled.',
    fields: F,
    draw(p, tl, d, t, L) {
      const ports = p.mode === 'ports'; let s = vcDrift(t) + g0(t);
      s += `<rect x="360" y="150" width="1040" height="300" rx="60" fill="#F1F3F5" stroke="${INK}" stroke-width="7"/>` + air(380, 170, 560, 260, 0.25, t, 11, VC_B, 160) + air(60, 120, 260, 380, 0.9, t, 21) + air(1440, 120, 260, 380, 1, t, 31, VC_B, 220);
      s += `<g transform="translate(1080 300)"><circle r="110" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="10 8"/>${[0, 1, 2, 3].map((i) => `<path d="M0,0 L${100 * Math.cos(t * 9 + i * 1.57)},${100 * Math.sin(t * 9 + i * 1.57)} L${80 * Math.cos(t * 9 + i * 1.57 + 0.5)},${80 * Math.sin(t * 9 + i * 1.57 + 0.5)} Z" fill="${VC_Y}" stroke="${INK}" stroke-width="4"/>`).join('')}<circle r="22" fill="${INK}"/></g><rect x="1160" y="250" width="160" height="100" rx="16" fill="${VC_K}" stroke="${INK}" stroke-width="5"/><line x1="1102" y1="300" x2="1160" y2="300" stroke="${INK}" stroke-width="10"/>`;
      s += flow(140, 300, 440, 300, t, VC_D, 4, 1.1) + flow(1340, 300, 1660, 300, t, VC_D, 4, 1.1);
      if (ports) s += `<rect x="330" y="240" width="60" height="120" rx="20" fill="${VC_Y}" opacity="${0.5 + 0.4 * Math.sin(t * 4)}"/><rect x="1370" y="240" width="60" height="120" rx="20" fill="${VC_Y}" opacity="${0.5 + 0.4 * Math.sin(t * 4)}"/>`;
      s += '</g>' + lab(250, ports ? 505 : 112, p.a || (ports ? 'intake port' : 'fewer air dots'), seg(tl, 0.6, 1.1), VC_D) + lab(1480, ports ? 505 : 112, p.b || (ports ? 'exhaust port' : 'fan pushes air out'), seg(tl, 1.1, 1.6), VC_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ vc_bag
  T.vc_bag = {
    custom: true,
    desc: 'Vacuum cleaner: the bag as a filter. Dirty air flows into a cloth bag; brown dirt specks stay inside while clean blue air dots pass through the woven wall and out. mode full: the bag is packed with dirt, the air arrows going in shrink and slow down, and the flow out becomes a trickle.',
    fields: F,
    draw(p, tl, d, t, L) {
      const full = p.mode === 'full'; let s = vcDrift(t) + g0(t);
      const bx = 680 + 30 * Math.sin(t * 1.5), bw = 400 + 30 * Math.sin(t * 2); for (let i = 0; i < 7; i++) { const kk = (t * (full ? 0.3 : 1) + i / 7) % 1; s += `<rect x="${lerp(160, 700, kk)}" y="${280 + 30 * Math.sin(t * 3 + i)}" width="14" height="10" fill="${VC_DU}"/>`; } s += `<rect x="${bx}" y="140" width="${bw}" height="320" rx="60" fill="#FFF3BF" stroke="${INK}" stroke-width="7" stroke-dasharray="${full ? '0' : '4 6'}"/>`;
      s += crumbs(880, full ? 330 : 400, full ? 180 : 110, full ? t * 0.2 : t, full ? 40 : 12, 5);
      const sp = full ? 0.25 : 1.1; s += flow(160, 300, 680, 300, t, VC_DU, full ? 2 : 4, sp);
      for (let i = 0; i < (full ? 2 : 6); i++) { const kk = (t * sp + i / 6) % 1; s += `<circle cx="${1100 + 500 * kk}" cy="${200 + i * 40}" r="8" fill="${VC_B}"/>`; }
      s += '</g>' + lab(250, 112, p.a || (full ? 'bag packed full' : 'dirt stays in'), seg(tl, 0.6, 1.1), VC_DU) + lab(1480, 112, p.b || (full ? 'airflow drops' : 'air passes through'), seg(tl, 1.1, 1.6), full ? VC_R : VC_D);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ vc_brush
  T.vc_brush = {
    custom: true,
    desc: 'Vacuum cleaner: the brush roll seen from the side. A belt from a small motor spins a roller with bristles over carpet fibers; the bristles flick dirt up out of the pile and the airflow carries it into the vacuum head.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = vcDrift(t) + g0(t);
      for (let i = 0; i < 40; i++) { const x = 140 + i * 38, sw = 8 * Math.sin(t * 3 + i * 0.6); s += `<path d="M${x},540 q${sw},-40 ${sw * 1.5},-80" stroke="#B5838D" stroke-width="10" fill="none" stroke-linecap="round"/>`; }
      s += `<path d="M560,200 L1200,200 L1240,380 L520,380 Z" fill="${VC_S}" stroke="${INK}" stroke-width="7"/><circle cx="1300" cy="180" r="40" fill="${VC_K}" stroke="${INK}" stroke-width="5"/><line x1="1300" y1="180" x2="880" y2="${400}" stroke="${INK}" stroke-width="6"/>`;
      s += `<g transform="translate(880 410) rotate(${t * 300})"><circle r="44" fill="#495057" stroke="${INK}" stroke-width="5"/>${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="0" y1="0" x2="${70 * Math.cos(i * 1.047)}" y2="${70 * Math.sin(i * 1.047)}" stroke="${VC_Y}" stroke-width="10"/>`).join('')}</g>`;
      for (let i = 0; i < 8; i++) { const kk = (t * 0.7 + i / 8) % 1, x = 700 + i * 50; s += `<rect x="${x + 20 * Math.sin(kk * 6)}" y="${500 - 200 * kk}" width="14" height="10" fill="${VC_DU}" opacity="${1 - kk * 0.6}"/>`; }
      s += flow(880, 360, 880, 220, t, VC_D, 3, 1.2);
      s += '</g>' + lab(250, 112, p.a || 'roller brush', seg(tl, 0.6, 1.1), INK) + lab(1480, 112, p.b || 'dirt knocked loose', seg(tl, 1.1, 1.6), VC_DU);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ vc_cyclone
  T.vc_cyclone = {
    custom: true,
    desc: 'Vacuum cleaner: a bagless cyclone bin, a clear cone. Dirty air enters at the top and whirls round in a spiral; the heavier dust is flung outward to the wall, slides down into the bin, and the cleaner air leaves through the middle at the top. mode multi: a row of several small cones spinning faster beside one big one.',
    fields: F,
    draw(p, tl, d, t, L) {
      const multi = p.mode === 'multi'; let s = vcDrift(t) + g0(t);
      const cone = (cx, top, w, h, sp, seed) => { let g = `<path d="M${cx - w},${top} L${cx + w},${top} L${cx + w * 0.3},${top + h} L${cx - w * 0.3},${top + h} Z" fill="#E7F5FF" fill-opacity="0.7" stroke="${INK}" stroke-width="6"/>`; for (let i = 0; i < 10; i++) { const kk = (t * sp + i / 10) % 1, y = top + 20 + kk * (h - 40), ww = lerp(w * 0.9, w * 0.3, kk), x = cx + ww * Math.cos(t * sp * 12 + i), big = i % 3 === 0; g += big ? `<rect x="${x - 6}" y="${y - 5}" width="12" height="10" fill="${VC_DU}"/>` : `<circle cx="${cx + 0.4 * ww * Math.cos(t * sp * 12 + i)}" cy="${y}" r="6" fill="${VC_B}"/>`; } for (let j = 0; j < 3; j++) { const ry = top + 40 + j * h * 0.28, rw = lerp(w * 0.9, w * 0.35, j / 3); g += `<path d="M${cx - rw},${ry} Q${cx},${ry + 30 * Math.sin(t * sp * 10 + j)} ${cx + rw},${ry}" stroke="${VC_D}" stroke-width="5" fill="none" opacity="0.6" transform="rotate(${10 * Math.sin(t * sp * 8 + j)} ${cx} ${ry})"/>`; } g += `<rect x="${cx - w * 0.3}" y="${top + h}" width="${w * 0.6}" height="${h * 0.18}" fill="${VC_DU}" opacity="0.7" stroke="${INK}" stroke-width="5"/>`; return g; };
      if (!multi) { s += cone(880, 120, 280, 330, 0.5, 1) + flow(300, 150, 620, 150, t, VC_DU, 3) + flow(880, 200, 880, 60, t, VC_D, 3); }
      else { s += cone(520, 140, 220, 300, 0.4, 1); [1000, 1180, 1360, 1540].forEach((x, i) => { s += cone(x, 180, 70, 240, 0.9 + i * 0.05, i + 3); }); }
      s += '</g>' + lab(250, 505, p.a || (multi ? 'one big cyclone' : 'dust flung outward'), seg(tl, 0.6, 1.1), VC_DU) + lab(1480, multi ? 112 : 505, p.b || (multi ? 'many small ones' : 'cleaner air leaves'), seg(tl, 1.1, 1.6), VC_D);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ vc_nozzle
  T.vc_nozzle = {
    custom: true,
    desc: 'Vacuum cleaner: why the narrow attachment pulls harder. On the left, a wide floor head with slow, spread-out air arrows; on the right, a thin crevice tool where the same air squeezes through a small gap, so the arrows bunch up and race, lifting crumbs out of a tight corner.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = vcDrift(t) + g0(t);
      s += `<rect x="200" y="300" width="460" height="80" rx="16" fill="${VC_S}" stroke="${INK}" stroke-width="6"/><rect x="390" y="120" width="80" height="180" fill="${VC_K}" stroke="${INK}" stroke-width="5"/>`;
      for (let i = 0; i < 5; i++) s += flow(220 + i * 100, 470, 260 + i * 80, 390, t, VC_D, 2, 0.4);
      s += `<path d="M1100,120 L1180,120 L1180,320 L1160,440 L1120,440 L1100,320 Z" fill="${VC_K}" stroke="${INK}" stroke-width="5"/><path d="M1000,520 L1000,380 M1000,520 L1600,520" stroke="${INK}" stroke-width="10"/>`;
      s += flow(1040, 500, 1130, 440, t, VC_R, 4, 2.2) + flow(1260, 500, 1150, 440, t, VC_R, 4, 2.2);
      for (let i = 0; i < 4; i++) { const kk = (t * 1.6 + i / 4) % 1; s += `<rect x="${lerp(1030 + i * 20, 1140, kk)}" y="${lerp(505, 300, kk)}" width="12" height="10" fill="${VC_DU}"/>`; }
      s += '</g>' + lab(250, 505, p.a || 'wide head: slow air', seg(tl, 0.6, 1.1), VC_D) + lab(1480, 112, p.b || 'narrow tool: fast air', seg(tl, 1.1, 1.6), VC_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ vc_history
  T.vc_history = {
    custom: true,
    desc: 'Vacuum cleaner: early machines. A big horse-drawn cleaning wagon parked outside a house with long hoses snaking in through a window, and a big year from field a beside it. mode bellows: an older hand-pumped cleaner, a person squeezing bellows up and down to make suction.',
    fields: F,
    draw(p, tl, d, t, L) {
      const bel = p.mode === 'bellows'; let s = vcDrift(t) + g0(t);
      if (!bel) { const bob = 6 * Math.sin(t * 4); s += `<rect x="1240" y="120" width="380" height="380" fill="#FFE8CC" stroke="${INK}" stroke-width="6"/><rect x="1300" y="200" width="120" height="120" fill="#A5D8FF" stroke="${INK}" stroke-width="5"/><rect x="560" y="${300 + bob}" width="420" height="180" rx="20" fill="#C92A2A" stroke="${INK}" stroke-width="6"/><circle cx="640" cy="500" r="40" fill="${VC_K}" stroke="${INK}" stroke-width="5"/><circle cx="900" cy="500" r="40" fill="${VC_K}" stroke="${INK}" stroke-width="5"/><path d="M980,${360 + bob} Q1150,${200 + 20 * Math.sin(t * 2)} 1320,260" stroke="${INK}" stroke-width="16" fill="none"/><path d="M980,${400 + bob} Q1150,${260 + 20 * Math.sin(t * 2 + 1)} 1340,300" stroke="${VC_K}" stroke-width="14" fill="none"/><g transform="translate(300 ${360 + bob})"><ellipse cx="0" cy="0" rx="140" ry="60" fill="#8B5E3C" stroke="${INK}" stroke-width="5"/><rect x="100" y="-120" width="40" height="120" fill="#8B5E3C" stroke="${INK}" stroke-width="5"/><rect x="-110" y="40" width="20" height="100" fill="#8B5E3C"/><rect x="80" y="40" width="20" height="100" fill="#8B5E3C"/></g>` + big(770, 250, p.a || '', 110, VC_D); }
      else { const sq = 0.5 + 0.5 * Math.sin(t * 3); s += `<path d="M700,${300 - 80 * sq} L1060,300 L700,${300 + 80 * sq} Z" fill="#8B5E3C" stroke="${INK}" stroke-width="6"/><rect x="1060" y="285" width="200" height="30" fill="${VC_K}" stroke="${INK}" stroke-width="4"/><path d="M1260,300 Q1400,300 1420,500" stroke="${INK}" stroke-width="14" fill="none"/>` + flow(1460, 520, 1420, 460, t, VC_D, 2, 0.8) + `<rect x="560" y="${220 - 80 * sq}" width="140" height="30" rx="10" fill="${VC_S}" stroke="${INK}" stroke-width="4"/>`; }
      s += '</g>' + lab(250, 112, p.b || (bel ? 'hand-pumped bellows' : 'horse-drawn cleaner'), seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L, 'living_room');
    },
  };
  // ================================================================ vc_rug  (opening: what the first sentence says)
  T.vc_rug = {
    custom: true,
    desc: 'Vacuum cleaner opening: an upright vacuum glides back and forth over a striped rug; crumbs in its path lift and vanish up the nozzle. mode push: big blue air arrows from the room point INTO the nozzle (the room air does the pushing), with a red "?" on a fake pulling hand-arrow crossed out.',
    fields: F,
    draw(p, tl, d, t, L) {
      const push = p.mode === 'push', vx = 880 + 330 * Math.sin(t * 0.55), tilt = 4 * Math.cos(t * 0.55);
      let s = vcDrift(t, 6);
      s += `<rect x="60" y="470" width="1640" height="90" rx="20" fill="#B5838D" stroke="${INK}" stroke-width="6"/>`;
      for (let i = 0; i < 16; i++) s += `<rect x="${90 + i * 102}" y="478" width="48" height="74" fill="#9D6B76" opacity="0.6"/>`;
      // crumbs: the ones the head has passed are gone; the others wait, the nearest lift toward the nozzle
      for (let i = 0; i < 26; i++) {
        const cx = 120 + i * 60 + 10 * rnd(i), dist = cx - vx, near = Math.abs(dist) < 140;
        const gone = ((Math.floor((t * 0.55 + Math.PI / 2) / Math.PI) + (i % 3)) % 2 === 0) && Math.abs(dist) > 140 && rnd(i + 40) > 0.4;
        if (gone) continue;
        const lift = near ? (1 - Math.abs(dist) / 140) : 0, x = cx - dist * lift * 0.8, y = 462 - 70 * lift;
        s += `<rect x="${x - 7}" y="${y - 6}" width="${12 + 6 * rnd(i + 3)}" height="${9 + 4 * rnd(i + 5)}" rx="3" fill="${VC_DU}" stroke="${INK}" stroke-width="2" opacity="${1 - 0.8 * lift}" transform="rotate(${t * 90 * lift + i * 20} ${x} ${y})"/>`;
      }
      // upright vacuum: head on the rug, body + handle
      s += `<g transform="translate(${vx} 0) rotate(${tilt} 0 460) translate(0 460) scale(1.3) translate(0 -460)"><rect x="-130" y="400" width="260" height="66" rx="22" fill="#E03131" stroke="${INK}" stroke-width="7"/><rect x="-110" y="452" width="220" height="16" rx="8" fill="#343A40"/>
        <rect x="-50" y="170" width="100" height="240" rx="40" fill="#FA5252" stroke="${INK}" stroke-width="7"/><rect x="-30" y="200" width="60" height="120" rx="24" fill="#FFE3E3" stroke="${INK}" stroke-width="4"/>
        <path d="M0,170 L30,110" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><rect x="0" y="84" width="70" height="34" rx="16" fill="#343A40" transform="rotate(-20 35 101)"/></g>`;
      if (push) {
        for (let i = 0; i < 5; i++) { const a = -0.5 - i * 0.5, kk = (t * 0.9 + i / 5) % 1, r = 360 - 220 * kk, x = vx + r * Math.cos(a) * 1.2, y = 430 + r * Math.sin(a) * 0.9; s += `<path d="M-30,-18 L18,0 L-30,18 Z" fill="${VC_B}" stroke="${INK}" stroke-width="4" transform="translate(${x} ${y}) rotate(${a * 57.3 + 180}) scale(1.6)"/>`; }
        s += `<g transform="translate(${vx} 120)" opacity="${eo(seg(tl, 0.8, 1.2))}"><text y="20" text-anchor="middle" font-weight="900" font-size="120" fill="${VC_R}" stroke="${INK}" stroke-width="10" paint-order="stroke">?</text></g>`;
      }
      s += lab(260, 112, p.a, seg(tl, 0.6, 1.1), VC_D) + lab(1500, 112, p.b, seg(tl, 1.1, 1.6), VC_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ vc_press  (air presses on everything)
  T.vc_press = {
    custom: true,
    desc: 'Vacuum cleaner: air pressure. A light paper scrap floats in the middle of a room full of jiggling blue air dots; equal arrows press on it from every side, so it stays put. mode break: the right side empties out (a red low-pressure zone), the arrows on the left grow, and the scrap and the nearby dots are shoved right into the gap.',
    fields: F,
    draw(p, tl, d, t, L) {
      const br = p.mode === 'break', k = br ? eo(seg(tl, 0.15, 0.9)) : 0, push = br ? ((t * 0.35) % 1) : 0;
      let s = '';
      if (br) s += `<rect x="1000" y="80" width="700" height="440" rx="60" fill="#FFE3E3" stroke="${VC_R}" stroke-width="6" stroke-dasharray="18 12" opacity="${0.4 + 0.6 * k}"/>`;
      s += air(80, 90, 900, 420, 1, t, 41, VC_B, br ? 160 * k : 0) + air(1000, 90, 700, 420, 1 - 0.8 * k, t, 61);
      const px = 880 + (br ? 520 * eio(push) : 12 * Math.sin(t * 2)), py = 300 + 10 * Math.sin(t * 1.7);
      s += `<g transform="translate(${px} ${py}) rotate(${br ? push * 200 : 6 * Math.sin(t * 1.3)})"><path d="M-70,-50 L60,-60 L75,45 L-60,58 Z" fill="#FFF9DB" stroke="${INK}" stroke-width="6"/><path d="M-40,-20 h70 M-40,5 h80 M-40,30 h50" stroke="#CED4DA" stroke-width="6"/></g>`;
      const arr = (ang, len, col) => `<g transform="translate(${px} ${py}) rotate(${ang})"><path d="M${-150 - len},0 L-120,0" stroke="${col}" stroke-width="18" stroke-linecap="round"/><path d="M-130,-26 L-96,0 L-130,26 Z" fill="${col}" stroke="${INK}" stroke-width="4"/></g>`;
      const pulse = 10 * Math.sin(t * 4);
      [0, 90, 180, 270].forEach(a => { const right = a === 180, left = a === 0; const len = br ? (left ? 80 + 60 * k : right ? 60 * (1 - k) : 40) : 50 + pulse; if (len > 4) s += arr(a, len, left && br ? VC_D : VC_B); });
      s += lab(300, 112, p.a || (br ? 'more push' : 'equal on all sides'), seg(tl, 0.6, 1.1), VC_D) + lab(1350, 112, p.b || (br ? 'low pressure' : ''), seg(tl, 1.1, 1.6), VC_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ vc_gauge  (lower, not zero)
  T.vc_gauge = {
    custom: true,
    desc: 'Vacuum cleaner: not a true vacuum. Three round dials without numbers: ROOM (needle high), INSIDE THE VACUUM (needle a little lower, trembling), and a grey TRUE VACUUM dial with the needle on empty, crossed out with a red X.',
    fields: F,
    draw(p, tl, d, t, L) {
      const dial = (x, lab0, frac, col, ghost) => { const a = -210 + 240 * frac, r = 150; let g = `<g transform="translate(${x} 310)" opacity="${ghost ? 0.55 : 1}"><circle r="${r}" fill="#FFF" stroke="${INK}" stroke-width="8"/>`;
        for (let i = 0; i <= 8; i++) { const aa = (-210 + i * 30) / 57.3; g += `<line x1="${(r - 14) * Math.cos(aa)}" y1="${(r - 14) * Math.sin(aa)}" x2="${(r - 36) * Math.cos(aa)}" y2="${(r - 36) * Math.sin(aa)}" stroke="${INK}" stroke-width="6"/>`; }
        g += `<path d="M0,0 L${(r - 30) * Math.cos(a / 57.3)},${(r - 30) * Math.sin(a / 57.3)}" stroke="${col}" stroke-width="12" stroke-linecap="round"/><circle r="16" fill="${INK}"/></g>`;
        return g + small(x, 520, lab0, 34, ghost ? VC_K : INK); };
      const k = eo(seg(tl, 0.2, 1.0));
      let s = dial(380, 'ROOM', 0.85 + 0.01 * Math.sin(t * 3), VC_B) + dial(880, 'INSIDE', 0.85 - 0.22 * k + 0.02 * Math.sin(t * 6), VC_R) + dial(1380, 'TRUE VACUUM', 0, VC_K, true);
      const x = eb(seg(tl, 0.9, 1.4)); if (x > 0) s += `<g transform="translate(1380 310) scale(${x})" stroke="${VC_R}" stroke-width="22" stroke-linecap="round"><path d="M-110,-110 L110,110 M110,-110 L-110,110"/></g>`;
      s += vcDrift(t, 6) + (MK.SHOT && !MK.HIDE_TITLE ? '' : lab(880, 70, p.a || 'lower, not empty', MK.SHOT ? 1 : seg(tl, 0.6, 1.1), VC_R));
      return out(p, s, tl, L, 'living_room');
    },
  };
})(MK);
