// Topic pack: noise-cancelling headphones. Wide scenes (1760 x 600): sound as squeezed air, two waves adding up,
// an ear cup cut open, steady hum vs sudden voices, the cushion seal, the mic-to-speaker path, battery and
// aware mode, and an old telephone for the one history scene.
//   templates: nc_wave, nc_cancel, nc_cup, nc_mix, nc_seal, nc_path, nc_switch, nc_phone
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

  // --- shared drawings (nc prefix)
  const NC_N = '#E8590C', NC_A = '#4C6EF5', NC_S = '#2F9E44', NC_GR = '#ADB5BD', NC_P = '#7048E8', NC_Y = '#FAB005';
  const ncDrift = (t, n = 14) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 131 + t * 160) % 1560), y = 110 + (i * 47) % 380 + 30 * Math.sin(t * 1.8 + i); g += `<circle cx="${x}" cy="${y}" r="${40 + 18 * rnd(i) + 10 * Math.sin(t * 2.5 + i)}" fill="#FFFFFF" opacity="0.7"/>`; } return g; };
  // a horizontal wave from x0 to x1 around y; amp, wavelength wl, phase ph; kind 'sine' or 'spiky'
  const wv = (x0, x1, y, amp, wl, ph, col, sw = 8, kind = 'sine', op = 1) => { let d = ''; const n = Math.max(2, Math.round((x1 - x0) / 6)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; let v = Math.sin((x / wl) * 2 * Math.PI + ph); if (kind === 'spiky') { const b = Math.sin(x / 37 + ph * 1.7) * Math.sin(x / 13 - ph * 2.3); v = b * (Math.sin(x / 90 + ph) > 0.2 ? 1 : 0.15); } d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + (y - amp * v).toFixed(1); } return `<path d="${d}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`; };
  const ear = (x, y, k = 1, t = 0) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40,-90 C40,-110 80,-40 60,20 C45,60 10,60 0,95 C-10,120 -50,110 -45,80 C-40,50 -5,40 -10,0 C-15,-30 -60,-40 -40,-90 Z" fill="#FFD8A8" stroke="${INK}" stroke-width="6"/><path d="M-10,-50 C20,-60 35,-20 15,0" stroke="${INK}" stroke-width="5" fill="none"/></g>`;
  const mic = (x, y, k = 1, on = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-16" y="-26" width="32" height="44" rx="16" fill="${on ? NC_S : NC_GR}" stroke="${INK}" stroke-width="5"/><path d="M-24,0 Q-24,30 0,30 Q24,30 24,0 M0,30 L0,44" stroke="${INK}" stroke-width="5" fill="none"/></g>`;
  const spk = (x, y, k = 1, pulse = 0) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-20" y="-30" width="24" height="60" fill="#495057" stroke="${INK}" stroke-width="5"/><path d="M4,-30 L${40 + 6 * pulse},-60 L${40 + 6 * pulse},60 L4,30 Z" fill="#868E96" stroke="${INK}" stroke-width="5"/></g>`;
  const chip = (x, y, k = 1, t = 0) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-50" y="-40" width="100" height="80" rx="8" fill="#343A40" stroke="${INK}" stroke-width="5"/>${[-30, -10, 10, 30].map(o => `<line x1="${o}" y1="-40" x2="${o}" y2="-56" stroke="${INK}" stroke-width="5"/><line x1="${o}" y1="40" x2="${o}" y2="56" stroke="${INK}" stroke-width="5"/>`).join('')}<circle cx="0" cy="0" r="${12 + 4 * Math.sin(t * 6)}" fill="${NC_Y}"/></g>`;

  // ================================================================ nc_wave
  T.nc_wave = {
    custom: true,
    desc: 'Headphones: sound as squeezed air. A speaker cone on the left pushes back and forth; rows of air dots in front of it bunch together (squeezes) and spread apart, and those bands travel right toward an ear. A wavy line above the dots shows the same pattern. mode loud: the cone moves further, the bunches are tighter and the wave is taller.',
    fields: F,
    draw(p, tl, d, t, L) {
      const loud = p.mode === 'loud', A = loud ? 1 : 0.5, wl = 260, ph = -t * 5;
      let s = ncDrift(t) + spk(230, 330, 1.6, Math.sin(t * 5) * (loud ? 2 : 1));
      for (let r = 0; r < 7; r++) for (let c = 0; c < 30; c++) { const x0 = 330 + c * 36, dx = 26 * A * Math.sin((x0 / wl) * 2 * Math.PI + ph + Math.PI / 2); s += `<circle cx="${x0 + dx}" cy="${230 + r * 34}" r="7" fill="${NC_P}" opacity="0.8"/>`; }
      s += wv(330, 1400, 150, 50 * A, wl, ph, NC_N, 8) + ear(1520, 330, 1.2, t);
      s += lab(560, 505, p.a || 'squeezed air', seg(tl, 0.6, 1.1), NC_P) + lab(1180, 505, p.b || '', seg(tl, 1.1, 1.6), NC_N);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ nc_cancel
  T.nc_cancel = {
    custom: true,
    desc: 'Headphones: three stacked tracks. Top: the noise wave in orange, rolling right. Middle: the anti-noise wave in blue, its exact mirror image. Bottom: the two added together, which comes out flat and green. mode shift: the blue wave slides along until it lines up as the mirror image, and the bottom line shrinks from big wiggles to flat. mode off: no blue wave, and the bottom line is just the noise.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'add', wl = 300, ph = -t * 4;
      const off = m === 'off' ? Infinity : m === 'shift' ? Math.PI * clamp(((t * 0.25) % 1) * 1.4) : Math.PI;
      const amp = 55;
      let s = ncDrift(t) + [130, 300, 470].map(y => `<line x1="300" y1="${y}" x2="1500" y2="${y}" stroke="${NC_GR}" stroke-width="3" stroke-dasharray="10 10"/>`).join('');
      s += wv(300, 1500, 130, amp, wl, ph, NC_N, 8);
      if (m !== 'off') s += wv(300, 1500, 300, amp, wl, ph + off, NC_A, 8);
      const resAmp = m === 'off' ? amp : amp * Math.abs(2 * Math.cos(off / 2)) * (m === 'add' ? 0 : 1);
      s += wv(300, 1500, 470, resAmp, wl, ph + (m === 'off' ? 0 : off / 2), NC_S, 10);
      s += big(200, 145, '+', 60, NC_N) + big(200, 315, m === 'off' ? '' : '+', 60, NC_A) + big(200, 485, '=', 60, NC_S);
      s += lab(1620, 130, p.a || 'noise', seg(tl, 0.5, 1.0), NC_N, 26) + lab(1620, 300, m === 'off' ? '' : (p.b || 'anti-noise'), seg(tl, 0.8, 1.3), NC_A, 26) + lab(1620, 470, 'result', seg(tl, 1.1, 1.6), NC_S, 26);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ nc_cup
  T.nc_cup = {
    custom: true,
    desc: 'Headphones: one ear cup cut open over an ear, with an outside microphone, a chip and a speaker inside. An orange noise wave rolls in from the left. mode passive: the cushion squashes the noise a bit, but a smaller wave still reaches the ear. mode active: the microphone lights up, the chip pulses and the speaker sends out a blue mirror-image wave; where they meet inside the cup the line goes flat by the ear. mode feedback: a second microphone inside the cup lights up and a little loop arrow runs back to the chip.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'active', cx = 1060, ph = -t * 4, wl = 220;
      let s = ncDrift(t) + `<path d="M${cx - 260},120 Q${cx - 260},60 ${cx - 200},60 L${cx + 120},60 Q${cx + 180},60 ${cx + 180},120 L${cx + 180},480 Q${cx + 180},540 ${cx + 120},540 L${cx - 200},540 Q${cx - 260},540 ${cx - 260},480 Z" fill="#E9ECEF" stroke="${INK}" stroke-width="8"/>`;
      s += `<rect x="${cx + 150}" y="90" width="${60 + 4 * Math.sin(t * 2)}" height="420" rx="26" fill="#495057" stroke="${INK}" stroke-width="6"/>` + ear(cx + 60, 300, 1.25, t);
      s += wv(160, cx - 260, 300, 60, wl, ph, NC_N, 9);
      const inside = m === 'passive' ? 30 : m === 'off' ? 55 : 6 + 4 * Math.sin(t * 3);
      s += wv(cx - 250, cx - 30, 300, inside, wl, ph, NC_N, 7, 'sine', m === 'passive' ? 1 : 0.6);
      if (m !== 'passive') { s += wv(cx - 200, cx - 30, 300, 54, wl, ph + Math.PI, NC_A, 6, 'sine', 0.6) + wv(cx - 200, cx - 30, 410, inside, wl, ph, NC_S, 8); }
      s += mic(cx - 290, 150, 1, m !== 'passive') + chip(cx - 110, 150, 0.8, m === 'passive' ? 0 : t) + spk(cx - 120, 440, 1, m === 'passive' ? 0 : Math.sin(t * 8));
      if (m === 'feedback') { s += mic(cx - 20, 450, 0.9, 1); const q = (t * 0.8) % 1; s += `<path d="M${cx - 20},420 Q${cx - 20},${250} ${cx - 60},170" stroke="${NC_S}" stroke-width="6" fill="none" stroke-dasharray="14 10" stroke-dashoffset="${-q * 48}"/>`; }
      s += lab(380, 140, p.a || (m === 'passive' ? 'cushion only' : 'microphone'), seg(tl, 0.6, 1.1), m === 'passive' ? INK : NC_S) + lab(420, 470, p.b || 'outside noise', seg(tl, 1.1, 1.6), NC_N);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ nc_mix
  T.nc_mix = {
    custom: true,
    desc: 'Headphones: two noises heading for the same ear. Top: a smooth, steady engine hum (orange, even wave) coming from a jet engine. Bottom: a spiky, stop-start voice (purple, bursts) coming from a speech bubble. mode hum: a blue mirror wave meets the hum and it goes flat before the ear. mode voice: the blue wave tries to follow the spikes but lags, and the bursts still reach the ear.',
    fields: F,
    draw(p, tl, d, t, L) {
      const voice = p.mode === 'voice', ph = -t * 4;
      let s = ncDrift(t);
      s += `<g transform="translate(220 170) rotate(${3 * Math.sin(t * 20)})"><ellipse cx="0" cy="0" rx="90" ry="50" fill="#868E96" stroke="${INK}" stroke-width="6"/><circle cx="-60" cy="0" r="${34 + 2 * Math.sin(t * 30)}" fill="#495057" stroke="${INK}" stroke-width="5"/></g>`;
      s += `<g transform="translate(220 420)"><path d="M-90,-50 Q-90,-80 -60,-80 L60,-80 Q90,-80 90,-50 L90,10 Q90,40 60,40 L-20,40 L-50,${70 + 6 * Math.sin(t * 6)} L-40,40 L-60,40 Q-90,40 -90,10 Z" fill="#FFF" stroke="${NC_P}" stroke-width="6"/>${[-40, 0, 40].map((o, i) => `<circle cx="${o}" cy="-20" r="${8 + 4 * Math.abs(Math.sin(t * 5 + i))}" fill="${NC_P}"/>`).join('')}</g>`;
      const ex = 1500;
      s += wv(330, 1000, 170, 45, 200, ph, NC_N, 8);
      s += wv(1000, ex - 90, 170, voice ? 45 : 3, 200, ph, voice ? NC_N : NC_S, 8);
      s += wv(330, 1000, 420, 55, 200, ph, NC_P, 8, 'spiky');
      s += wv(1000, ex - 90, 420, voice ? 40 : 40, 200, ph, NC_P, 8, 'spiky', voice ? 1 : 0.9);
      s += wv(820, 1000, voice ? 420 : 170, voice ? 40 : 45, 200, ph + Math.PI + (voice ? 0.9 + 0.5 * Math.sin(t * 3) : 0), NC_A, 6, voice ? 'spiky' : 'sine', 0.8);
      s += ear(ex, 300, 1.2, t);
      s += lab(660, 95, p.a || 'steady hum', seg(tl, 0.6, 1.1), NC_N) + lab(660, 505, p.b || 'sudden voices', seg(tl, 1.1, 1.6), NC_P);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ nc_seal
  T.nc_seal = {
    custom: true,
    desc: 'Headphones: a side view of an ear cushion pressing on the head, with fast, tight high-pitched wiggles arriving from outside. mode gap: the cushion sits loose with a gap, and the wiggles slip through it to the ear. mode tight: the cushion squashes down to a tight seal and the wiggles bounce off and fade.',
    fields: F,
    draw(p, tl, d, t, L) {
      const tight = p.mode === 'tight', g = tight ? 0 : 36 + 6 * Math.sin(t * 2);
      let s = ncDrift(t) + `<rect x="900" y="80" width="560" height="440" rx="60" fill="#FFE8CC" stroke="${INK}" stroke-width="6"/>` + ear(1180, 300, 1.2, t);
      s += `<rect x="${840 - g}" y="${tight ? 110 : 130}" width="${70 + (tight ? 6 * Math.sin(t * 3) : 0)}" height="${tight ? 380 : 340}" rx="30" fill="#495057" stroke="${INK}" stroke-width="6"/><rect x="${720 - g}" y="90" width="${120}" height="420" rx="30" fill="#E9ECEF" stroke="${INK}" stroke-width="6"/>`;
      for (let i = 0; i < 5; i++) { const y = 140 + i * 80, q = (t * 0.6 + i / 5) % 1; const x1 = 200 + 640 * q; if (tight) { const back = q > 0.8; s += wv(back ? 700 - 300 * (q - 0.8) / 0.2 : 200, back ? 700 : Math.min(x1, 700), y, 14, 40, -t * 12 + i, NC_N, 5, 'sine', back ? 1 - (q - 0.8) / 0.2 : 1); } else { const x2 = 200 + 1000 * q; s += wv(200, Math.min(x2, 1100), y, 14, 40, -t * 12 + i, NC_N, 5, 'sine', x2 > 1000 ? 1 - (x2 - 1000) / 200 : 1); } }
      s += lab(780, 505, p.a || (tight ? 'tight seal' : 'small gap'), seg(tl, 0.6, 1.1), INK) + lab(380, 505, p.b || 'high-pitched noise', seg(tl, 1.1, 1.6), NC_N);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ nc_path
  T.nc_path = {
    custom: true,
    desc: 'Headphones: the path the noise takes inside the electronics, left to right: microphone, chip, speaker. An orange wave travels from the microphone along a wire into the chip, flips upside down inside it, and comes out blue toward the speaker, again and again. mode fast: little pulses race along the wires and a stopwatch hand spins.',
    fields: F,
    draw(p, tl, d, t, L) {
      const fast = p.mode === 'fast', q = (t * (fast ? 0.9 : 0.4)) % 1, ph = -t * 6;
      let s = ncDrift(t) + mic(330, 300, 1.8, 1) + chip(880, 300, 1.6, t) + spk(1420, 300, 1.6, Math.sin(t * 8));
      s += `<line x1="380" y1="300" x2="790" y2="300" stroke="${INK}" stroke-width="6"/><line x1="970" y1="300" x2="1380" y2="300" stroke="${INK}" stroke-width="6"/>`;
      s += wv(400, 400 + 380 * Math.min(1, q * 2), 220, 34, 120, ph, NC_N, 7) + (q > 0.5 ? wv(980, 980 + 400 * (q - 0.5) * 2, 220, 34, 120, ph + Math.PI, NC_A, 7) : '');
      const fl = Math.cos(clamp((q - 0.4) * 10) * Math.PI); s += `<g transform="translate(880 160) scale(1 ${fl})">${wv(-80, 80, 0, 22, 80, ph, fl > 0 ? NC_N : NC_A, 6)}</g>`;
      if (fast) { for (let i = 0; i < 6; i++) { const f = (t * 2 + i / 6) % 1; s += `<circle cx="${380 + 1000 * f}" cy="300" r="10" fill="${NC_Y}" stroke="${INK}" stroke-width="3"/>`; } const a = t * 8; s += `<g transform="translate(880 480)"><circle r="44" fill="#FFF" stroke="${INK}" stroke-width="5"/><line x1="0" y1="0" x2="${34 * Math.sin(a)}" y2="${-34 * Math.cos(a)}" stroke="${NC_N}" stroke-width="6" stroke-linecap="round"/></g>`; }
      s += lab(330, 470, p.a || 'microphone', seg(tl, 0.6, 1.1), NC_S) + lab(1420, 470, p.b || 'speaker', seg(tl, 1.1, 1.6), NC_A);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ nc_switch
  T.nc_switch = {
    custom: true,
    desc: 'Headphones: a pair of over-ear headphones with a battery gauge and a mode switch. mode battery: the switch reads ON, blue waves pulse inside the cups and the battery bar slowly drains, then refills on a loop. mode aware: the switch flips to AWARE, the microphones light up and some outside sounds (small orange wiggles) are let through into the cups.',
    fields: F,
    draw(p, tl, d, t, L) {
      const aware = p.mode === 'aware', q = (t * 0.2) % 1, lv = aware ? 0.8 : 1 - 0.85 * q;
      let s = ncDrift(t) + `<path d="M620,330 C620,90 1140,90 1140,330" stroke="${INK}" stroke-width="26" fill="none"/><path d="M620,330 C620,90 1140,90 1140,330" stroke="#495057" stroke-width="16" fill="none"/>`;
      [620, 1140].forEach((x, i) => { s += `<rect x="${x - 80}" y="${250 + 4 * Math.sin(t * 2 + i)}" width="160" height="220" rx="60" fill="#868E96" stroke="${INK}" stroke-width="7"/>`; s += aware ? wv(x - 60, x + 60, 360, 14, 40, -t * 10 + i, NC_N, 5) + mic(x + (i ? 70 : -70), 300, 0.7, 1) : wv(x - 60, x + 60, 360, 20, 80, -t * 6 + i, NC_A, 6); });
      s += `<rect x="1300" y="160" width="90" height="260" rx="14" fill="#FFF" stroke="${INK}" stroke-width="6"/><rect x="1330" y="140" width="30" height="20" fill="${INK}"/><rect x="1312" y="${410 - 240 * lv}" width="66" height="${240 * lv}" rx="8" fill="${lv < 0.3 ? '#FA5252' : NC_S}"/>`;
      s += `<rect x="300" y="250" width="200" height="80" rx="40" fill="#FFF" stroke="${INK}" stroke-width="6"/><circle cx="${aware ? 460 : 340}" cy="290" r="30" fill="${aware ? NC_N : NC_A}" stroke="${INK}" stroke-width="5"/>` + small(400, 380, aware ? 'AWARE' : 'ON', 34, aware ? NC_N : NC_A);
      s += lab(400, 470, p.a || '', seg(tl, 0.6, 1.1), INK) + lab(1345, 470, p.b || 'battery', seg(tl, 1.1, 1.6), NC_S);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ nc_phone
  T.nc_phone = {
    custom: true,
    desc: 'Headphones: an old candlestick telephone with a crackly orange wave coming out of its earpiece, beside a big year from field a; a modern pair of headphones fades in on the right, rocking gently.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = ncDrift(t) + `<g transform="translate(400 300) rotate(${3 * Math.sin(t * 2)})"><rect x="-20" y="-150" width="40" height="260" fill="#343A40" stroke="${INK}" stroke-width="6"/><ellipse cx="0" cy="120" rx="90" ry="26" fill="#495057" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="-160" r="44" fill="#495057" stroke="${INK}" stroke-width="6"/><path d="M20,-60 Q120,-60 120,0 L120,60" stroke="${INK}" stroke-width="8" fill="none"/><rect x="100" y="60" width="44" height="70" rx="12" fill="#343A40" stroke="${INK}" stroke-width="6"/></g>`;
      s += wv(560, 820, 420, 20, 60, -t * 8, NC_N, 6, 'spiky');
      s += big(880, 300 + 8 * Math.sin(t * 2), p.a || '', 110, NC_Y);
      const k = clamp(Math.sin(t * 1.2) * 0.5 + 0.7); s += `<g opacity="${k}" transform="translate(1360 320) rotate(${5 * Math.sin(t * 1.5)})"><path d="M-120,30 C-120,-170 120,-170 120,30" stroke="#495057" stroke-width="18" fill="none"/><rect x="-170" y="0" width="100" height="150" rx="40" fill="#868E96" stroke="${INK}" stroke-width="6"/><rect x="70" y="0" width="100" height="150" rx="40" fill="#868E96" stroke="${INK}" stroke-width="6"/></g>`;
      s += lab(400, 505, p.b || 'telephones', seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L);
    },
  };
})(MK);
