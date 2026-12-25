// Topic pack: smoke detectors. Wide scenes (1760 x 600): the ceiling alarm, the two sensor types,
// the ionization chamber, the dose comparison, the light chamber, flaming vs smoldering fires,
// the kitchen, the 1930s lab, modern furniture, bars and the new cooking test.
//   templates: sd_ceiling, sd_two, sd_ion, sd_dose, sd_photo, sd_fires, sd_kitchen, sd_lab, sd_foam,
//              sd_bars, sd_test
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
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'living_room', stage: '', over: wide(L, s) + MK.title(L, p.title, seg(tl, 0.1, 0.45)) });
  const F = { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' };

  // --- shared drawings (sd prefix)
  const SD_RED = '#E0464E', SD_SMOKE = '#9AA0A8', SD_ION = '#2F6FD9';
  const sdDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 171 + t * 110) % 1560), y = 120 + (i * 59) % 360 + 22 * Math.sin(t * 1.4 + i); g += `<circle cx="${x}" cy="${y}" r="${40 + 18 * rnd(i) + 8 * Math.sin(t * 2 + i)}" fill="#FFFFFF" opacity="0.7"/>`; } return g; };
  // round ceiling alarm seen from the side; on = ringing
  const sdAlarm = (x, y, s, t, on) => {
    let g = `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-120" y="-16" width="240" height="16" fill="#D9CDBB"/><path d="M-100,0 L100,0 Q96,56 0,64 Q-96,56 -100,0 Z" fill="${lg('#FFFFFF', '#D8DDE3')}" stroke="${INK}" stroke-width="6"/>`;
    for (let i = -3; i <= 3; i++) g += `<line x1="${i * 22}" y1="14" x2="${i * 22}" y2="44" stroke="#AEB5BE" stroke-width="5"/>`;
    g += `<circle cx="60" cy="30" r="9" fill="${on && Math.sin(t * 12) > 0 ? SD_RED : '#7A2020'}"/>`;
    if (on) for (let j = 0; j < 3; j++) { const q = (t * 1.6 + j / 3) % 1; g += `<path d="M${-60 - 80 * q},${40 + 30 * q} a${40 + 80 * q},${40 + 80 * q} 0 0 1 ${120 + 160 * q},0" fill="none" stroke="${SD_RED}" stroke-width="7" opacity="${1 - q}"/>`; }
    return g + '</g>';
  };
  // library object for hook/outro heroes (the ceiling alarm, beeping)
  MK.NATIVE.smoke_alarm = { h: 90, w: 260, face: null, desc: 'ceiling smoke alarm (side view, beeping)', draw: t => `<g transform="translate(0 -24)">${sdAlarm(0, 0, 1, t, true)}</g>` };
  const sdPuffs = (x, y, w, t, n = 8, col = SD_SMOKE, rise = 260) => { let g = ''; for (let i = 0; i < n; i++) { const q = (t * 0.5 + i / n) % 1; g += `<circle cx="${x + (rnd(i) - 0.5) * w + 30 * Math.sin(t * 2 + i)}" cy="${y - q * rise}" r="${18 + 34 * q}" fill="${col}" opacity="${0.75 * (1 - q)}"/>`; } return g; };
  const sdIonDot = (x, y, plus) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="13" fill="${plus ? SD_RED : SD_ION}" stroke="${INK}" stroke-width="3"/><path d="M-6,0 L6,0${plus ? ' M0,-6 L0,6' : ''}" stroke="#FFF" stroke-width="3"/></g>`;
  const sdMeter = (x, y, v, t) => { const a = -60 + 120 * clamp(v) + 3 * Math.sin(t * 9); return `<g transform="translate(${x} ${y})"><rect x="-90" y="-80" width="180" height="110" rx="16" fill="#FFF" stroke="${INK}" stroke-width="6"/><path d="M-60,10 A70,70 0 0 1 60,10" fill="none" stroke="#C9CFD8" stroke-width="8"/><line x1="0" y1="14" x2="${62 * Math.sin(a * Math.PI / 180)}" y2="${14 - 62 * Math.cos(a * Math.PI / 180)}" stroke="${SD_RED}" stroke-width="7" stroke-linecap="round"/><circle cy="14" r="8" fill="${INK}"/></g>`; };

  // ================================================================ sd_ceiling
  T.sd_ceiling = {
    custom: true,
    desc: 'Smoke detector: a ceiling with a round alarm. mode calm: nothing happens but dust drifts; smoke: grey smoke rises and the alarm rings; toast: a toaster below puffs light smoke and the alarm rings.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'smoke', on = m !== 'calm' && seg(tl, 0.8, 1.2) > 0.5;
      let s = sdDrift(t) + `<rect x="60" y="60" width="1640" height="40" fill="#E9DFCF" stroke="${INK}" stroke-width="5"/>`;
      s += sdAlarm(880, 100, 1.3, t, on);
      if (m === 'smoke') s += sdPuffs(880, 560, 600, t, 12);
      if (m === 'toast') {
        s += `<g transform="translate(880 470)"><rect x="-140" y="-60" width="280" height="110" rx="30" fill="${lg('#E6EBF0', '#8C96A3')}" stroke="${INK}" stroke-width="7"/><rect x="-90" y="-72" width="60" height="16" rx="6" fill="${INK}"/><rect x="30" y="-72" width="60" height="16" rx="6" fill="${INK}"/><rect x="-80" y="${-100 - 10 * Math.abs(Math.sin(t * 2))}" width="40" height="40" rx="8" fill="#D9A15B"/><rect x="40" y="${-100 - 10 * Math.abs(Math.sin(t * 2 + 1))}" width="40" height="40" rx="8" fill="#D9A15B"/></g>`;
        s += sdPuffs(880, 380, 200, t, 8, '#C9CED6', 200);
      }
      if (m === 'calm') for (let i = 0; i < 12; i++) { const q = (t * 0.3 + i / 12) % 1; s += `<circle cx="${300 + i * 100 + 40 * Math.sin(t * 2 + i)}" cy="${540 - q * 380}" r="14" fill="#C9B79A" stroke="${INK}" stroke-width="2"/>`; }
      s += lab(420, 330, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1340, 330, p.b || '', seg(tl, 1.1, 1.6), SD_RED);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ sd_two
  T.sd_two = {
    custom: true,
    desc: 'Smoke detector: two alarms opened up side by side. Left: an ionization chamber with a tiny radioactive source and two plates. Right: a light chamber with an LED and a light sensor.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = sdDrift(t);
      [[480, 0], [1280, 1]].forEach(([x, kind], i) => {
        const k = eb(seg(tl, 0.2 + i * 0.4, 0.8 + i * 0.4)), r = 12 * Math.sin(t * 1.8 + i);
        let g = `<circle r="200" fill="${lg('#FFFFFF', '#DDE2E8')}" stroke="${INK}" stroke-width="8"/><circle r="120" fill="#F4F1EA" stroke="${INK}" stroke-width="6"/>`;
        if (!kind) {
          g += `<rect x="-70" y="-80" width="16" height="160" fill="#8C96A3" stroke="${INK}" stroke-width="3"/><rect x="54" y="-80" width="16" height="160" fill="#8C96A3" stroke="${INK}" stroke-width="3"/><circle cy="60" r="16" fill="#F2A900" stroke="${INK}" stroke-width="4"/>`;
          for (let j = 0; j < 5; j++) { const q = (t * 1.2 + j / 5) % 1, a = -90 + (j - 2) * 25; g += `<circle cx="${100 * q * Math.cos(a * Math.PI / 180)}" cy="${60 + 130 * q * Math.sin(a * Math.PI / 180)}" r="12" fill="${SD_RED}" stroke="${INK}" stroke-width="2" opacity="${1 - q * 0.5}"/>`; }
        } else {
          g += `<rect x="-90" y="-20" width="40" height="40" rx="8" fill="#5B6470"/><path d="M-50,0 L110,0" stroke="#FFE97A" stroke-width="${10 + 4 * Math.sin(t * 6)}" opacity="0.9"/>${[0, 1, 2, 3].map(j => `<circle cx="${-50 + ((t * 160 + j * 40) % 160)}" cy="0" r="12" fill="#FFF7C0" stroke="${INK}" stroke-width="2"/>`).join('')}<rect x="20" y="50" width="40" height="40" rx="8" fill="#2E343C"/><circle cx="40" cy="70" r="10" fill="#555"/>`;
        }
        s += `<g transform="translate(${x} 300) rotate(${r}) scale(${clamp(k)})">${g}</g>`;
      });
      s += lab(480, 540 - 35, p.a || 'ionization', seg(tl, 0.7, 1.2), SD_ION) + lab(1280, 505, p.b || 'photoelectric', seg(tl, 1.1, 1.6), '#B07A00');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ sd_ion
  T.sd_ion = {
    custom: true,
    desc: 'Smoke detector: the ionization chamber between two plates, with a current meter. mode alpha: a speck of americium fires alpha particles that knock air into ions; current: the ions drift to the plates and the meter holds steady; smoke: grey smoke particles grab the ions, the meter drops and the alarm light flashes.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'current';
      let s = sdDrift(t) + `<rect x="420" y="90" width="40" height="420" rx="8" fill="${lg('#E6EBF0', '#8C96A3')}" stroke="${INK}" stroke-width="6"/><rect x="1060" y="90" width="40" height="420" rx="8" fill="${lg('#E6EBF0', '#8C96A3')}" stroke="${INK}" stroke-width="6"/>`;
      s += small(380, 150, '+', 44, SD_RED) + small(1140, 150, '−', 44, SD_ION);
      s += `<circle cx="760" cy="500" r="${20 + 3 * Math.sin(t * 8)}" fill="${rg('#FFE27A', '#F2A900', '#B07A00')}" stroke="${INK}" stroke-width="5"/>`;
      for (let j = 0; j < 7; j++) { const q = (t * 1.4 + j / 7) % 1, a = -90 + (j - 3) * 22; s += `<circle cx="${760 + 300 * q * Math.cos(a * Math.PI / 180)}" cy="${500 + 380 * q * Math.sin(a * Math.PI / 180)}" r="8" fill="#F2A900" stroke="${INK}" stroke-width="2" opacity="${1 - q}"/>`; }
      const smoke = m === 'smoke' ? eio(seg(tl, 0.4, 2.2)) : 0;
      if (m !== 'alpha') for (let i = 0; i < 16; i++) {
        const q = (t * 0.45 + rnd(i)) % 1, y = 140 + (i % 8) * 46, stuck = smoke > rnd(i + 20);
        const pos = stuck ? lerp(760 - 80 + 160 * rnd(i + 3), 760, 0.2) + 10 * Math.sin(t * 2 + i) : 0;
        if (stuck) s += sdIonDot(pos, y, i % 2 === 0) + `<circle cx="${pos + 16}" cy="${y - 12}" r="16" fill="${SD_SMOKE}" opacity="0.9"/>`;
        else s += i % 2 === 0 ? sdIonDot(lerp(760, 480, q), y, false) : sdIonDot(lerp(760, 1040, q), y, true);
      }
      if (m === 'alpha') for (let i = 0; i < 10; i++) { const q = (t * 0.6 + i / 10) % 1, x = 520 + i * 52, y = 160 + (i * 37) % 280; s += sdIonDot(x - 20 * q, y, true) + sdIonDot(x + 20 * q, y + 10, false); }
      if (m === 'smoke') s += sdPuffs(760, 140, 500, t, 10, SD_SMOKE, -1);
      s += sdMeter(1360, 220, m === 'alpha' ? 0.5 : 0.8 - 0.65 * smoke, t);
      if (m === 'smoke' && smoke > 0.6 && Math.sin(t * 10) > 0) s += `<circle cx="1360" cy="380" r="40" fill="${SD_RED}" opacity="0.85"/>`;
      s += lab(240, 300, p.a || 'americium', seg(tl, 0.6, 1.1), '#B07A00') + lab(1440, 505, p.b || 'steady current', seg(tl, 1.1, 1.6), SD_ION);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ sd_dose
  T.sd_dose = {
    custom: true,
    desc: 'Smoke detector: two cups fill to the same small level. Left: two alarms on a ceiling while calendar pages flip through a year. Right: a clock spins through 12 hours.',
    fields: F,
    draw(p, tl, d, t, L) {
      const k = 0.15 + 0.85 * ((t * 0.6) % 1);
      let s = sdDrift(t);
      s += sdAlarm(330, 100, 0.8, t, false) + sdAlarm(560, 100, 0.8, t, false);
      const pg = Math.floor(t * 3) % 12;
      s += `<g transform="translate(440 330) rotate(${6 * Math.sin(t * 2.5)})"><rect x="-110" y="-90" width="220" height="200" rx="14" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="-110" y="-90" width="220" height="50" rx="14" fill="${SD_RED}"/>${small(0, 60, ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][pg], 54)}<path d="M-110,-40 L${-110 + 220 * ((t * 3) % 1)},-40" stroke="#FFF" stroke-width="6"/></g>`;
      s += `<g transform="translate(1300 300)"><circle r="150" fill="#FFF" stroke="${INK}" stroke-width="8"/><line x1="0" y1="0" x2="0" y2="-110" stroke="${SD_RED}" stroke-width="8" stroke-linecap="round" transform="rotate(${t * 360})"/><line x1="0" y1="0" x2="0" y2="-70" stroke="${INK}" stroke-width="12" stroke-linecap="round" transform="rotate(${t * 30})"/><circle r="10" fill="${INK}"/></g>`;
      [[760, 0], [960, 1]].forEach(([x]) => { s += `<rect x="${x - 50}" y="300" width="100" height="180" rx="12" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="${x - 44}" y="${474 - 60 * k}" width="88" height="${60 * k}" rx="6" fill="#F2A900"/>`; for (let j = 0; j < 3; j++) { const q = (t * 1.5 + j / 3) % 1; s += `<circle cx="${x + 20 * Math.sin(j * 2)}" cy="${lerp(230, 470, q)}" r="10" fill="#F2A900" stroke="${INK}" stroke-width="2"/>`; } });
      s += small(860, 270, '=', 70);
      s += lab(440, 505, p.a || 'two alarms, a year', seg(tl, 0.6, 1.1), INK) + lab(1300, 505, p.b || 'about 12 hours', seg(tl, 1.1, 1.6), SD_ION);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ sd_photo
  T.sd_photo = {
    custom: true,
    desc: 'Smoke detector: a dark light chamber. An LED fires a beam straight across, past a light sensor set off to the side. mode clear: no smoke, the sensor stays dark; smoke: smoke particles drift through the beam and scatter light into the sensor, which lights up and the alarm flashes.',
    fields: F,
    draw(p, tl, d, t, L) {
      const sm = p.mode === 'smoke' ? eio(seg(tl, 0.4, 1.8)) : 0;
      let s = sdDrift(t) + `<rect x="200" y="100" width="1360" height="420" rx="30" fill="#2E343C" stroke="${INK}" stroke-width="8"/>`;
      s += `<rect x="240" y="270" width="90" height="70" rx="12" fill="#5B6470" stroke="${INK}" stroke-width="5"/><circle cx="330" cy="305" r="18" fill="#FFE97A"/>`;
      s += `<path d="M340,305 L1520,305" stroke="#FFE97A" stroke-width="${30 + 20 * Math.sin(t * 4)}" opacity="0.85"/>`;
      for (let i = 0; i < 14; i++) { const x = 360 + ((t * 420 + i * 84) % 1160); s += `<circle cx="${x}" cy="${305 + 18 * Math.sin(t * 5 + i)}" r="22" fill="#FFF" stroke="#B07A00" stroke-width="3" opacity="0.9"/>`; }
      s += `<circle cx="940" cy="470" r="${70 + 30 * Math.sin(t * 3)}" fill="none" stroke="#8C96A3" stroke-width="4" stroke-dasharray="10 12" transform="rotate(${t * 60} 940 470)"/>`;
      const lit = sm > 0.4 ? 0.5 + 0.5 * Math.sin(t * 8) : 0;
      s += `<rect x="880" y="440" width="120" height="60" rx="12" fill="${lit ? '#FFE97A' : '#1C2026'}" stroke="#8C96A3" stroke-width="5" opacity="${0.5 + 0.5 * (lit || 0.5)}"/>`;
      for (let i = 0; i < 14; i++) {
        const q = (t * 0.4 + i / 14) % 1, x = 420 + i * 80 + 40 * Math.sin(t + i), y = lerp(120, 500, q);
        if (rnd(i) < sm) {
          s += `<circle cx="${x}" cy="${y}" r="${12 + 6 * rnd(i + 4)}" fill="${SD_SMOKE}" opacity="0.9"/>`;
          if (Math.abs(y - 305) < 40) s += `<path d="M${x},${y} L940,450" stroke="#FFE97A" stroke-width="5" opacity="0.9"/>`;
        }
      }
      s += lab(560, 160, p.a || 'LED beam', seg(tl, 0.6, 1.1), '#B07A00') + lab(1300, 460, p.b || 'light sensor', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ sd_fires
  T.sd_fires = {
    custom: true,
    desc: 'Smoke detector: two fires. Left: a flaming fire throwing up tiny black soot specks. Right: a smoldering cushion leaking big pale puffs. mode flame or smolder makes that side\'s alarm ring first.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'flame';
      let s = sdDrift(t) + `<rect x="60" y="500" width="1640" height="22" fill="#C9B79A"/>`;
      for (let i = 0; i < 5; i++) { const x = 360 + i * 60; s += `<path transform="translate(${x} 500) scale(${1.4 + 0.25 * Math.sin(t * 9 + i)} ${1.6 + 0.3 * Math.sin(t * 7 + i)})" d="M0,0 C-30,-30 -14,-70 0,-100 C14,-70 30,-30 0,0 Z" fill="${rg('#FFE27A', '#FF8A1F', '#D7301E', 0.5, 0.7)}" stroke="#8C2A10" stroke-width="3"/>`; }
      for (let i = 0; i < 26; i++) { const q = (t * 0.7 + i / 26) % 1; s += `<circle cx="${480 + (rnd(i) - 0.5) * 300 + 40 * Math.sin(t * 2 + i)}" cy="${340 - q * 220}" r="5" fill="#1C1C1C" opacity="${1 - q}"/>`; }
      s += `<g transform="translate(1280 470)"><rect x="-200" y="-40" width="400" height="70" rx="30" fill="#7C6BA8" stroke="${INK}" stroke-width="6"/><circle cx="${40 + 6 * Math.sin(t * 3)}" cy="-40" r="${12 + 4 * Math.sin(t * 5)}" fill="#FF6A2A"/></g>`;
      s += sdPuffs(1300, 420, 160, t, 8, '#E3E5E8', 300);
      s += sdAlarm(480, 70, 0.7, t, m === 'flame') + sdAlarm(1280, 70, 0.7, t, m === 'smolder');
      s += lab(480, 505 - 0, p.a || 'flaming: tiny soot', seg(tl, 0.6, 1.1), INK) + lab(1280, 300, p.b || 'smoldering: big puffs', seg(tl, 1.1, 1.6), '#7C6BA8');
      return out(p, s, tl, L);
    },
  };

  // ================================================================ sd_kitchen
  T.sd_kitchen = {
    custom: true,
    desc: 'Smoke detector: a stove with a pan of food giving off fine particles (no flames) that drift up to a ceiling alarm. mode ring: the alarm rings; off: the alarm hangs open with its battery pulled out.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'ring';
      let s = sdDrift(t) + `<rect x="60" y="60" width="1640" height="40" fill="#E9DFCF" stroke="${INK}" stroke-width="5"/>`;
      s += `<rect x="340" y="400" width="560" height="140" rx="14" fill="${lg('#E6EBF0', '#8C96A3')}" stroke="${INK}" stroke-width="7"/><rect x="420" y="380" width="180" height="20" rx="8" fill="#3E4650"/>`;
      s += `<g transform="translate(560 ${372 + 4 * Math.sin(t * 6)}) rotate(${4 * Math.sin(t * 3)})"><path d="M-150,0 L150,0 L130,-40 L-130,-40 Z" fill="#2E343C" stroke="${INK}" stroke-width="6"/><rect x="150" y="-34" width="140" height="18" rx="9" fill="#2E343C"/><ellipse cx="-50" cy="-44" rx="44" ry="14" fill="#B5652B"/><ellipse cx="50" cy="-44" rx="44" ry="14" fill="#B5652B"/></g>`;
      for (let i = 0; i < 30; i++) { const q = (t * 0.5 + i / 30) % 1; s += `<circle cx="${lerp(560 + (rnd(i) - 0.5) * 240, 1200, q * q)}" cy="${lerp(320, 130, q)}" r="${4 + 4 * rnd(i + 2)}" fill="#AEB5BE" opacity="${0.9 * (1 - q * 0.5)}"/>`; }
      if (m === 'off') {
        s += `<g transform="translate(1200 100) rotate(${20 + 6 * Math.sin(t * 2)} 100 0)">${sdAlarm(0, 0, 1, t, false)}</g>`;
        s += `<g transform="translate(${1330 + 10 * Math.sin(t * 2)} ${380 + 20 * Math.sin(t * 3)}) rotate(${15 * Math.sin(t * 2)})"><rect x="-60" y="-30" width="120" height="60" rx="10" fill="#2F6FD9" stroke="${INK}" stroke-width="5"/><rect x="60" y="-12" width="14" height="24" fill="#8C96A3"/></g>`;
      } else s += sdAlarm(1200, 100, 1.1, t, true);
      s += lab(560, 505, p.a || 'cooking particles', seg(tl, 0.6, 1.1), '#B5652B') + lab(1450, 300, p.b || '', seg(tl, 1.1, 1.6), SD_RED);
      return out(p, s, tl, L, 'kitchen');
    },
  };

  // ================================================================ sd_lab
  T.sd_lab = {
    custom: true,
    desc: 'Smoke detector: history. mode gas: a 1930s lab bench with a sensor box, a drifting gas cloud and a twitching meter needle; license: a document gets stamped with the year (year).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', year: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      let s = sdDrift(t);
      if (p.mode === 'license') {
        const k = seg(tl, 0.8, 1.2);
        s += `<g transform="translate(700 300) rotate(${-4 + 2 * Math.sin(t * 1.5)})"><rect x="-200" y="-220" width="400" height="440" rx="12" fill="#FFF8E6" stroke="${INK}" stroke-width="6"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="-150" y1="${-140 + i * 45}" x2="${130 - (i % 3) * 40}" y2="${-140 + i * 45}" stroke="#C9B79A" stroke-width="8"/>`).join('')}</g>`;
        if (k > 0) s += `<g transform="translate(760 380) rotate(-14) scale(${lerp(2, 1, eo(k))})" opacity="${k}"><circle r="90" fill="none" stroke="${SD_RED}" stroke-width="10"/><circle r="70" fill="none" stroke="${SD_RED}" stroke-width="4"/></g>`;
        const sx = 1100 + 60 * Math.sin(t * 2.4);
        s += `<g transform="translate(${sx} ${200 + 40 * Math.abs(Math.sin(t * 2.4))})"><rect x="-30" y="-120" width="60" height="100" rx="12" fill="#8C5A30"/><rect x="-60" y="-24" width="120" height="30" rx="8" fill="${SD_RED}"/></g>`;
        if (p.year) s += big(1420, 260, p.year, 96, SD_ION);
      } else {
        s += `<rect x="200" y="440" width="1100" height="40" fill="#8C5A30" stroke="${INK}" stroke-width="6"/>`;
        s += `<g transform="translate(${12 * Math.sin(t * 9)} 0)"><rect x="560" y="260" width="300" height="180" rx="16" fill="#5B6470" stroke="${INK}" stroke-width="6"/>` + sdMeter(710, 360, 0.5 + 0.5 * Math.sin(t * 3.5), t) + '</g>';
        s += sdPuffs(400, 440, 300, t, 12, '#B8E08A', 340) + sdPuffs(1080, 300, 200, t + 1, 6, '#D5D8DC', 220);
        for (let i = 0; i < 3; i++) s += `<path d="M${1000 + i * 70},440 l0,-${120 + 30 * Math.sin(t * 2 + i)}" stroke="#C9CFD8" stroke-width="22" stroke-linecap="round"/>`;
      }
      s += lab(1420, 400, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1420, 505, p.b || '', seg(tl, 1.1, 1.6), SD_ION);
      return out(p, s, tl, L, 'lab');
    },
  };

  // ================================================================ sd_foam
  T.sd_foam = {
    custom: true,
    desc: 'Smoke detector: a sofa with foam padding showing through a tear; mode burn: flames lick the sofa and dark smoke rolls toward the ceiling.',
    fields: F,
    draw(p, tl, d, t, L) {
      const burn = p.mode === 'burn';
      let s = sdDrift(t) + `<rect x="60" y="500" width="1640" height="22" fill="#C9B79A"/>`;
      s += `<g transform="translate(700 ${400 + 16 * Math.sin(t * 2.4)}) rotate(${3 * Math.sin(t * 1.7)})"><rect x="-330" y="-120" width="660" height="140" rx="40" fill="#C4733B" stroke="${INK}" stroke-width="7"/><rect x="-360" y="-10" width="720" height="110" rx="30" fill="#B5652B" stroke="${INK}" stroke-width="7"/><path d="M-40,10 q40,-40 90,0 q-40,40 -90,0 Z" fill="#FFE38A" stroke="${INK}" stroke-width="4"/></g>`;
      for (let i = 0; i < 14; i++) { const q = (t * 0.7 + i / 14) % 1; s += `<circle cx="${560 + 280 * rnd(i) + 30 * Math.sin(t * 3 + i)}" cy="${400 - q * 220}" r="${8 + 6 * q}" fill="#E8C760" stroke="${INK}" stroke-width="2" opacity="${1 - q}"/>`; }
      if (burn) {
        for (let i = 0; i < 6; i++) { const x = 420 + i * 110; s += `<path transform="translate(${x} 300) scale(${1.2 + 0.25 * Math.sin(t * 9 + i)} ${1.5 + 0.3 * Math.sin(t * 7 + i)})" d="M0,0 C-30,-30 -14,-70 0,-100 C14,-70 30,-30 0,0 Z" fill="${rg('#FFE27A', '#FF8A1F', '#D7301E', 0.5, 0.7)}" stroke="#8C2A10" stroke-width="3"/>`; }
        s += sdPuffs(700, 200, 600, t, 12, '#4A4F57', 160);
      }
      s += lab(1400, 300, p.a || 'foam padding', seg(tl, 0.6, 1.1), '#B07A00') + lab(1400, 450, p.b || '', seg(tl, 1.1, 1.6), SD_RED);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ sd_bars
  T.sd_bars = {
    custom: true,
    desc: 'Smoke detector: horizontal bars (items: label, val) shrink or grow to their values with a ticking stopwatch beside them; unit text from a.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items', a: 'text' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3), mx = Math.max(1, ...I.map(it => Number(it.val ?? 1)));
      let s = sdDrift(t);
      I.forEach((it, i) => {
        const y = 170 + i * 150, k = eo(seg(tl, 0.4 + i * 0.5, 1.4 + i * 0.5)), w = 900 * Number(it.val ?? 1) / mx * k + 6 * Math.sin(t * 3 + i);
        s += `<rect x="420" y="${y - 40}" width="${Math.max(10, w)}" height="80" rx="14" fill="${i ? SD_RED : '#9AA3AE'}" stroke="${INK}" stroke-width="5"/>`;
        s += lab(240, y, it.label, seg(tl, 0.6 + i * 0.5, 1.1 + i * 0.5), INK, 26);
        if (k > 0.6) s += small(420 + Math.max(10, w) + 70, y + 12, `${it.val}`, 40);
      });
      s += `<g transform="translate(1530 ${300 + 20 * Math.sin(t * 3)}) scale(${1 + 0.08 * Math.sin(t * 6)})"><circle r="110" fill="#FFF" stroke="${INK}" stroke-width="8"/><rect x="-16" y="-140" width="32" height="30" rx="6" fill="${INK}"/><path d="M0,0 L0,-90 A90,90 0 ${((t * 240) % 360) > 180 ? 1 : 0} 1 ${90 * Math.sin((t * 240 % 360) * Math.PI / 180)},${-90 * Math.cos((t * 240 % 360) * Math.PI / 180)} Z" fill="#F7A49A"/><line x1="0" y1="0" x2="0" y2="-90" stroke="${SD_RED}" stroke-width="8" stroke-linecap="round" transform="rotate(${t * 240})"/><circle r="9" fill="${INK}"/></g>`;
      s += lab(1530, 505, p.a || 'minutes', seg(tl, 1.0, 1.5), INK, 26);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ sd_test
  T.sd_test = {
    custom: true,
    desc: 'Smoke detector: a test room. mode burger: a broiler cooks two frozen hamburger patties under a ceiling alarm that stays quiet with a green check; fire: foam smoke rolls in and the same alarm rings.',
    fields: F,
    draw(p, tl, d, t, L) {
      const fire = p.mode === 'fire';
      let s = sdDrift(t) + `<rect x="160" y="60" width="1440" height="470" rx="20" fill="#F4EFE6" stroke="${INK}" stroke-width="7"/><rect x="160" y="60" width="1440" height="40" fill="#E9DFCF" stroke="${INK}" stroke-width="5"/>`;
      s += sdAlarm(880, 100, 1.1, t, fire);
      if (!fire) {
        s += `<g transform="translate(${600 + 25 * Math.sin(t * 2.2)} ${430 + 8 * Math.sin(t * 7)})"><rect x="-200" y="-70" width="400" height="140" rx="16" fill="${lg('#5B6470', '#2E343C')}" stroke="${INK}" stroke-width="7"/><rect x="-170" y="-50" width="340" height="16" rx="6" fill="#FF6A2A" opacity="${0.6 + 0.4 * Math.sin(t * 6)}"/><ellipse cx="-70" cy="${-5 - 40 * Math.abs(Math.sin(t * 3))}" rx="60" ry="${20 * Math.abs(Math.cos(t * 3)) + 4}" fill="#8A4B2A" stroke="${INK}" stroke-width="3"/><ellipse cx="70" cy="${-5 - 40 * Math.abs(Math.sin(t * 3 + 1.5))}" rx="60" ry="${20 * Math.abs(Math.cos(t * 3 + 1.5)) + 4}" fill="#8A4B2A" stroke="${INK}" stroke-width="3"/></g>`;
        s += sdPuffs(600, 350, 320, t, 12, '#D5D8DC', 220); for (let i = 0; i < 10; i++) { const q = (t * 2 + i / 10) % 1; s += `<circle cx="${450 + i * 32}" cy="${410 - 50 * Math.sin(q * Math.PI)}" r="7" fill="#FF8A1F" opacity="${1 - q}"/>`; }
        s += `<g transform="translate(${1100 + 30 * Math.sin(t * 2)} 190) scale(${0.8 + 0.25 * Math.sin(t * 3)})"><circle r="38" fill="#3BB273" stroke="${INK}" stroke-width="5"/><path d="M-16,0 l10,12 l20,-24" stroke="#FFF" stroke-width="9" fill="none" stroke-linecap="round"/></g>`;
      } else s += sdPuffs(700, 520, 900, t, 14, '#4A4F57', 380);
      s += lab(600, 260, p.a || 'two frozen patties', seg(tl, 0.6, 1.1), '#8A4B2A') + lab(1380, 420, p.b || 'alarm stays quiet', seg(tl, 1.1, 1.6), fire ? SD_RED : '#3BB273');
      return out(p, s, tl, L);
    },
  };
})(MK);
