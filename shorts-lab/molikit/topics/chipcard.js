// Topic pack: the chip in a credit card (what it does at checkout). Wide scenes (1760 x 600), drawn large for phones,
// one label at most: the card and its gold contacts, the tiny computer inside, the old magnetic stripe, the terminal,
// the chip talking to the reader, the one-time code, the bank check, tapping, and a little history.
//   templates: cc_card, cc_chip, cc_stripe, cc_term, cc_talk, cc_code, cc_bank, cc_tap, cc_shield, cc_history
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

  // --- shared drawings (cc prefix)
  const CC_B = '#1971C2', CC_G = '#E8B931', CC_GD = '#B08900', CC_R = '#E03131', CC_GR = '#2F9E44', CC_K = '#495057', CC_P = '#7048E8', CC_O = '#F08C00';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const ccDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 80 + ((i * 151 + t * 50) % 1600), y = 100 + (i * 67) % 420 + 14 * Math.sin(t * 1.5 + i); g += `<circle cx="${x}" cy="${y}" r="${6 + 5 * rnd(i + 4)}" fill="#FFFFFF" opacity="0.5"/>`; } return g; };
  const L1 = (x, y, text, k, col = INK) => lab(x, y, text, k, col, 42);
  const chip = (x, y, s = 1, glow = 0) => { let g = `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-60" y="-46" width="120" height="92" rx="16" fill="${CC_G}" stroke="${CC_GD}" stroke-width="5"/>`; g += `<path d="M-60,-15 L-20,-15 L-20,-46 M-60,15 L-20,15 L-20,46 M60,-15 L20,-15 L20,-46 M60,15 L20,15 L20,46 M-20,-15 L20,-15 M-20,15 L20,15" fill="none" stroke="${CC_GD}" stroke-width="5"/>`; if (glow) g += `<rect x="-60" y="-46" width="120" height="92" rx="16" fill="#FFF3BF" opacity="${glow}"/>`; return g + '</g>'; };
  const card = (x, y, s = 1, rot = 0, opt = {}) => { let g = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-270" y="-170" width="540" height="340" rx="30" fill="${opt.back ? '#343A40' : CC_B}" stroke="${INK}" stroke-width="7"/>`; if (opt.back) g += `<rect x="-270" y="-110" width="540" height="70" fill="#111"/><rect x="-220" y="10" width="300" height="50" rx="6" fill="#F1F3F5"/>`; else { g += chip(-150, -30, 1, opt.glow || 0) + `<rect x="-200" y="70" width="360" height="22" rx="8" fill="#FFF" opacity="0.6"/><rect x="-200" y="110" width="200" height="18" rx="8" fill="#FFF" opacity="0.45"/><circle cx="190" cy="110" r="34" fill="${CC_R}" opacity="0.8"/><circle cx="220" cy="110" r="34" fill="${CC_O}" opacity="0.8"/>`; } return g + '</g>'; };
  const terminal = (x, y, s = 1, screen = '#D3F9D8') => { let g = `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-230" width="300" height="440" rx="36" fill="#343A40" stroke="${INK}" stroke-width="7"/><rect x="-120" y="-200" width="240" height="140" rx="12" fill="${screen}"/>`; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g += `<rect x="${-105 + c * 75}" y="${-40 + r * 50}" width="60" height="38" rx="8" fill="#868E96"/>`; g += `<rect x="-110" y="190" width="220" height="14" rx="6" fill="#111"/>`; return g + '</g>'; };
  const bubble = (x, y, col, k) => `<g transform="translate(${x} ${y}) scale(${0.6 + 0.4 * k})"><rect x="-60" y="-36" width="120" height="72" rx="20" fill="${col}" stroke="${INK}" stroke-width="5"/><circle cx="-26" cy="0" r="9" fill="#FFF"/><circle cx="0" cy="0" r="9" fill="#FFF"/><circle cx="26" cy="0" r="9" fill="#FFF"/></g>`;
  const glyphs = (x, y, seed, n = 6, size = 70) => { let g = ''; const shapes = ['circle', 'tri', 'sq', 'star', 'dia']; for (let i = 0; i < n; i++) { const sh = shapes[Math.floor(rnd(seed * 7 + i) * 5)], cx = x + i * (size + 20), col = ['#E03131', '#1971C2', '#2F9E44', '#F08C00', '#7048E8'][Math.floor(rnd(seed * 3 + i) * 5)], r = size / 2; g += `<rect x="${cx - r - 6}" y="${y - r - 6}" width="${size + 12}" height="${size + 12}" rx="12" fill="#FFF" stroke="${INK}" stroke-width="4"/>`; if (sh === 'circle') g += `<circle cx="${cx}" cy="${y}" r="${r * 0.7}" fill="${col}"/>`; else if (sh === 'tri') g += `<path d="M${cx},${y - r * 0.7} L${cx + r * 0.7},${y + r * 0.6} L${cx - r * 0.7},${y + r * 0.6} Z" fill="${col}"/>`; else if (sh === 'sq') g += `<rect x="${cx - r * 0.6}" y="${y - r * 0.6}" width="${r * 1.2}" height="${r * 1.2}" fill="${col}"/>`; else if (sh === 'dia') g += `<path d="M${cx},${y - r * 0.75} L${cx + r * 0.75},${y} L${cx},${y + r * 0.75} L${cx - r * 0.75},${y} Z" fill="${col}"/>`; else g += `<path d="M${cx},${y - r * 0.75} L${cx + r * 0.22},${y - r * 0.2} L${cx + r * 0.75},${y - r * 0.2} L${cx + r * 0.3},${y + r * 0.15} L${cx + r * 0.45},${y + r * 0.7} L${cx},${y + r * 0.38} L${cx - r * 0.45},${y + r * 0.7} L${cx - r * 0.3},${y + r * 0.15} L${cx - r * 0.75},${y - r * 0.2} L${cx - r * 0.22},${y - r * 0.2} Z" fill="${col}"/>`; } return g; };
  const padlock = (x, y, s = 1, col = CC_GR) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30,-10 L-30,-40 Q-30,-70 0,-70 Q30,-70 30,-40 L30,-10" fill="none" stroke="${INK}" stroke-width="12"/><rect x="-46" y="-12" width="92" height="76" rx="12" fill="${col}" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="24" r="10" fill="${INK}"/></g>`;

  // ================================================================ cc_card
  T.cc_card = {
    custom: true,
    desc: 'Chip card: a big blue payment card. mode front (default): the card tilts gently, its gold chip glinting. mode zoom: a huge close-up of the gold chip with its contact pads, a shine sweeping across. mode back: the card flips to show the black magnetic stripe on the back. mode insert: the card slides chip-first into a slot at the bottom of a terminal and stays there.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'front'; let s = ccDrift(t) + g0(t);
      if (m === 'zoom') { s += `<g transform="translate(${40 * Math.sin(t * 1.3)} ${20 * Math.sin(t * 1.7)}) rotate(${4 * Math.sin(t)} 880 320)">` + chip(880, 320, 3.6 + 0.2 * Math.sin(t * 2), 0) + '</g>'; for (let i = 0; i < 6; i++) { const k = (t * 0.7 + i / 6) % 1; s += `<circle cx="${560 + 640 * k}" cy="${150 + 340 * rnd(i + 2)}" r="10" fill="#FFF3BF" opacity="${1 - k}"/>`; } const sx = ((t * 0.4) % 1) * 600 - 300; s += `<rect x="${880 + sx - 30}" y="155" width="40" height="330" fill="#FFF" opacity="0.35" transform="rotate(20 880 320)"/>`; }
      else if (m === 'back') { const fl = Math.cos(t * 1.2); s += card(880, 320, 1.05, 0, { back: fl < 0 }).replace('scale(1.05)', `scale(${1.05 * Math.max(0.05, Math.abs(fl))} 1.05)`); }
      else if (m === 'insert') { const k = clamp(((t * 0.35) % 1.4) / 0.9); s += terminal(1240, 300, 1.05) + card(1240, 760 - 260 * eio(k), 0.55, 90, { glow: k >= 1 ? 0.5 + 0.5 * Math.sin(t * 5) : 0 }); }
      else { s += card(880, 320, 1.05, 6 * Math.sin(t * 0.9), { glow: 0.3 + 0.3 * Math.sin(t * 3) }); }
      const def = { front: 'a gold chip', zoom: 'gold contact pads', back: 'the magnetic stripe', insert: 'chip end first' }[m];
      s += '</g>' + L1(m === 'insert' ? 520 : 330, 112, p.a || def, seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ cc_chip
  T.cc_chip = {
    custom: true,
    desc: 'Chip card: inside the chip, drawn as a big circuit board. mode cpu (default): a processor block in the middle wired to memory blocks, bright bits racing along the wires. mode memory: a simpler chip shown as a small storage box with a few slots, a little lock beside it, nothing computing. mode edit: rows of data tiles in memory, one tile sliding in, another sliding out.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'cpu'; let s = ccDrift(t) + g0(t);
      s += `<rect x="440" y="90" width="880" height="440" rx="40" fill="#1B4332" stroke="${INK}" stroke-width="8"/>`;
      if (m === 'cpu') { s += `<rect x="760" y="230" width="240" height="160" rx="16" fill="#212529" stroke="${CC_G}" stroke-width="6"/><rect x="520" y="140" width="160" height="110" rx="12" fill="#343A40" stroke="${CC_G}" stroke-width="5"/><rect x="520" y="370" width="160" height="110" rx="12" fill="#343A40" stroke="${CC_G}" stroke-width="5"/><rect x="1080" y="250" width="180" height="120" rx="12" fill="#343A40" stroke="${CC_G}" stroke-width="5"/>`; s += `<path d="M680,195 L760,270 M680,425 L760,350 M1000,310 L1080,310" stroke="${CC_G}" stroke-width="8"/>`; for (let i = 0; i < 6; i++) { const k = (t * 0.8 + i / 6) % 1, path = i % 3; const [x1, y1, x2, y2] = path === 0 ? [680, 195, 760, 270] : path === 1 ? [760, 350, 680, 425] : [1000, 310, 1080, 310]; s += `<circle cx="${x1 + (x2 - x1) * k}" cy="${y1 + (y2 - y1) * k}" r="12" fill="#FFE066"/>`; } s += `<circle cx="880" cy="310" r="${30 + 8 * Math.sin(t * 4)}" fill="#FFE066" opacity="0.5"/>`; }
      else if (m === 'memory') { s += `<rect x="640" y="200" width="420" height="220" rx="18" fill="#343A40" stroke="${CC_G}" stroke-width="6"/>`; for (let i = 0; i < 4; i++) s += `<rect x="${670 + i * 95}" y="250" width="75" height="120" rx="8" fill="#ADB5BD"/>`; s += `<rect x="${670 + 285 * (0.5 + 0.5 * Math.sin(t * 1.5))}" y="250" width="75" height="120" rx="8" fill="#74C0FC"/>`; for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; s += `<rect x="${480 + 140 * k}" y="${300}" width="26" height="26" rx="4" fill="#FFE066" opacity="${1 - k}"/>`; } s += padlock(1160, 320, 1.1 + 0.05 * Math.sin(t * 3), CC_K); }
      else { for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) s += `<rect x="${540 + c * 140}" y="${160 + r * 120}" width="110" height="90" rx="10" fill="${['#74C0FC', '#B2F2BB', '#FFD8A8'][(r + c) % 3]}" stroke="${INK}" stroke-width="4"/>`; const k = (t * 0.5) % 1; s += `<rect x="${1340 - 160 * eio(clamp(k * 2))}" y="160" width="110" height="90" rx="10" fill="#FFE066" stroke="${INK}" stroke-width="5"/><rect x="${540 - 300 * eio(clamp(k * 2 - 1))}" y="400" width="110" height="90" rx="10" fill="#FFC9C9" stroke="${INK}" stroke-width="5" opacity="${1 - clamp(k * 2 - 1)}"/>`; }
      const def = { cpu: 'a tiny computer', memory: 'memory only', edit: 'changes its own data' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), CC_GR);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ cc_stripe
  T.cc_stripe = {
    custom: true,
    desc: 'Chip card: the old magnetic stripe. mode plain (default): the back of a card with the black stripe; the stripe turns see-through and shows the card number as a row of bold blocks written out in plain view. mode same: the card swipes through a reader three times and the exact same row of blocks comes out every time.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'plain'; let s = ccDrift(t) + g0(t);
      if (m === 'same') { const k = (t * 0.6) % 1, n = Math.floor(t * 0.6) % 3; s += `<rect x="300" y="380" width="1160" height="60" rx="14" fill="#343A40" stroke="${INK}" stroke-width="5"/>` + card(300 + 1160 * k, 300, 0.4, 0, { back: true }); for (let r = 0; r <= n; r++) s += glyphs(560, 230 + (r === n ? 30 * (1 - clamp(k * 3)) : 0), 7, 6, 60).replace(/<rect /g, `<rect opacity="${r === n ? clamp(k * 3) : 1}" `); for (let r = 0; r < 3; r++) s += `<circle cx="${1320 + r * 50}" cy="120" r="16" fill="${r <= n ? CC_R : '#DEE2E6'}" stroke="${INK}" stroke-width="3"/>`; }
      else { s += card(880, 330, 1.2, 0, { back: true }); const k = 0.5 + 0.5 * Math.sin(t * 1.5); s += `<g opacity="${k}">${glyphs(600, 220, 7, 6, 64)}</g>`; }
      s += '</g>' + L1(330, 112, p.a || (m === 'same' ? 'same data every time' : 'stored in plain view'), seg(tl, 0.6, 1.1), CC_R);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ cc_term
  T.cc_term = {
    custom: true,
    desc: 'Chip card: a checkout terminal with the card in its slot. mode dip (default): the card sits in the slot while a progress ring spins on the screen. mode wait: the card stays in while a big hourglass on the screen flips; a hand hovers but does not pull the card. mode pin: the keypad lights up key by key and four dots fill in on the screen. mode sign: a signature line on the screen with a squiggle drawing itself.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'dip'; let s = ccDrift(t) + g0(t);
      s += terminal(880, 290, 1.2, m === 'pin' ? '#E7F5FF' : '#D3F9D8') + card(880, 610, 0.5, 90);
      const sx = 880, sy = 290 - 156;
      if (m === 'dip') { const a = t * 4; s += `<circle cx="${sx}" cy="${sy}" r="50" fill="none" stroke="#ADB5BD" stroke-width="12"/><path d="M${sx + 50 * Math.cos(a)},${sy + 50 * Math.sin(a)} A50,50 0 0 1 ${sx + 50 * Math.cos(a + 2)},${sy + 50 * Math.sin(a + 2)}" fill="none" stroke="${CC_GR}" stroke-width="12"/>`; }
      else if (m === 'wait') { const r = (t * 90) % 180; s += `<g transform="rotate(${r} ${sx} ${sy})"><path d="M${sx - 34},${sy - 52} L${sx + 34},${sy - 52} L${sx},${sy} Z M${sx - 34},${sy + 52} L${sx + 34},${sy + 52} L${sx},${sy} Z" fill="${CC_O}" stroke="${INK}" stroke-width="4"/></g>`; const hx = 1200 + 30 * Math.sin(t * 2); s += `<path d="M${hx},520 q40,-30 80,0 l0,60 l-80,0 Z" fill="#FFC9A0" stroke="${INK}" stroke-width="4"/>`; }
      else if (m === 'pin') { const n = Math.floor((t * 1.5) % 5); for (let i = 0; i < 4; i++) s += `<circle cx="${sx - 75 + i * 50}" cy="${sy}" r="16" fill="${i < n ? INK : '#FFF'}" stroke="${INK}" stroke-width="4"/>`; const key = Math.floor(t * 3) % 12; s += `<rect x="${880 + (-105 + (key % 3) * 75) * 1.2}" y="${290 + (-40 + Math.floor(key / 3) * 50) * 1.2}" width="72" height="46" rx="8" fill="#FFE066" opacity="0.9"/>`; }
      else { const k = (t * 0.4) % 1; s += `<line x1="${sx - 120}" y1="${sy + 40}" x2="${sx + 120}" y2="${sy + 40}" stroke="${INK}" stroke-width="4"/><path d="M${sx - 110},${sy + 20} c20,-50 40,40 60,-10 s30,-40 50,0 s30,30 60,-20" fill="none" stroke="${CC_B}" stroke-width="7" stroke-dasharray="${400 * k} 400"/>`; }
      const def = { dip: 'chip at work', wait: 'leave it in', pin: 'enter your PIN', sign: 'or sign' }[m];
      s += '</g>' + L1(330, 112, p.a || def, seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ cc_talk
  T.cc_talk = {
    custom: true,
    desc: 'Chip card: the chip and the reader talking. mode chat (default): a giant chip on the left and a reader on the right trade speech bubbles back and forth. mode lock: the same bubbles, each wrapped with a small padlock as it travels. mode power: lightning bolts run from the reader into the chip through its gold contacts and the chip lights up from dark.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'chat'; let s = ccDrift(t) + g0(t);
      const on = m === 'power' ? clamp((t * 0.4) % 1.2) : 1;
      s += chip(430, 320, 2.4, m === 'power' ? on * 0.8 : 0.2) + terminal(1360, 300, 0.95);
      if (m === 'power') { for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; const x = 1180 - 600 * k; s += `<path d="M${x},${280 + i * 30} l-30,20 l20,6 l-30,24" fill="none" stroke="${CC_O}" stroke-width="8"/>`; } }
      else { for (let i = 0; i < 4; i++) { const k = (t * 0.45 + i / 4) % 1, right = i % 2 === 0; const x = right ? 620 + 520 * k : 1140 - 520 * k, y = right ? 230 : 410; s += bubble(x, y, right ? '#FFE066' : '#74C0FC', 1 - Math.abs(0.5 - k)); if (m === 'lock') s += padlock(x + 70, y - 40, 0.45); } }
      const def = { chat: 'chip and reader talk', lock: 'messages locked', power: 'power from the reader' }[m];
      s += '</g>' + L1(880, 112, p.a || def, seg(tl, 0.6, 1.1), m === 'lock' ? CC_GR : CC_P);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ cc_code
  T.cc_code = {
    custom: true,
    desc: 'Chip card: the one-time code, drawn as a row of colored symbol tiles (not real numbers). mode new (default): three purchases in a row, each one shows a brand new row of tiles coming out of the chip. mode used: an old row of tiles is sent again and bounces off a big red stop ring.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'new'; let s = ccDrift(t) + g0(t); const n = Math.floor(t * 0.5);
      s += chip(260, 320, 1.8, 0.3 + 0.3 * Math.sin(t * 3));
      if (m === 'used') { const k = (t * 0.5) % 1, x = k < 0.6 ? 420 + 700 * (k / 0.6) : 1120 - 500 * ((k - 0.6) / 0.4); s += `<circle cx="1420" cy="320" r="150" fill="none" stroke="${CC_R}" stroke-width="22"/><line x1="1320" y1="420" x2="1520" y2="220" stroke="${CC_R}" stroke-width="22"/>` + `<g opacity="0.85">${glyphs(x, 320, 3, 4, 70)}</g>`; }
      else { const k = (t * 0.5) % 1; s += `<g opacity="${clamp(k * 3)}" transform="translate(${-60 + 60 * eio(clamp(k * 2))} 0)">${glyphs(520, 320, n + 11, 6, 90)}</g>`; for (let i = 1; i <= 2; i++) s += `<g opacity="0.25">${glyphs(520, 320 - i * 130, n + 11 - i, 6, 60)}</g>`; }
      s += '</g>' + L1(1300, 505, p.a || (m === 'used' ? 'used once only' : 'a new code each time'), seg(tl, 0.6, 1.1), m === 'used' ? CC_R : CC_P);
      return out(p, s, tl, L, 'micro');
    },
  };

  // ================================================================ cc_bank
  T.cc_bank = {
    custom: true,
    desc: 'Chip card: the terminal and the bank. mode online (default): a signal travels along a long line from the terminal to a bank building, and a green check comes back. mode offline: the line to the bank is cut, but the terminal and card finish on their own and a green check appears anyway.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'online'; let s = ccDrift(t) + g0(t);
      s += terminal(340, 300, 0.85) + `<g transform="translate(1380 300)"><path d="M-200,-80 L0,-190 L200,-80 Z" fill="#DEE2E6" stroke="${INK}" stroke-width="7"/>${[-150, -75, 0, 75, 150].map((x) => `<rect x="${x - 18}" y="-70" width="36" height="200" fill="#F1F3F5" stroke="${INK}" stroke-width="5"/>`).join('')}<rect x="-210" y="130" width="420" height="40" fill="#ADB5BD" stroke="${INK}" stroke-width="6"/></g>`;
      const k = (t * 0.5) % 1;
      if (m === 'online') { s += `<path d="M480,300 L1170,300" stroke="${CC_K}" stroke-width="8" stroke-dasharray="24 16"/>`; if (k < 0.5) s += `<circle cx="${480 + 690 * k * 2}" cy="300" r="22" fill="#FFE066" stroke="${INK}" stroke-width="4"/>`; else s += `<g transform="translate(${1170 - 690 * (k - 0.5) * 2} 300)"><circle r="34" fill="${CC_GR}" stroke="${INK}" stroke-width="4"/><path d="M-16,0 l10,12 l20,-24" fill="none" stroke="#FFF" stroke-width="8"/></g>`; }
      else { s += `<path d="M480,300 L760,300 M900,300 L1170,300" stroke="#ADB5BD" stroke-width="8" stroke-dasharray="24 16"/><path d="M800,270 l60,60 M860,270 l-60,60" stroke="${CC_R}" stroke-width="10"/>`; s += `<g transform="translate(340 ${120 - 20 * Math.sin(t * 2)}) scale(${0.8 + 0.2 * clamp(k * 2)})"><circle r="44" fill="${CC_GR}" stroke="${INK}" stroke-width="5"/><path d="M-20,0 l14,16 l26,-30" fill="none" stroke="#FFF" stroke-width="10"/></g>`; }
      s += '</g>' + L1(880, 505, p.a || (m === 'online' ? 'checked with the bank' : 'no line needed'), seg(tl, 0.6, 1.1), CC_GR);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ cc_tap
  T.cc_tap = {
    custom: true,
    desc: 'Chip card: tapping to pay. mode tap (default): the card swings toward the top of a terminal and back, purple radio waves pulsing between them. mode antenna: an x-ray view of the card showing a thin wire loop antenna running around its edge, joined to the chip, with waves arriving from the side.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'tap'; let s = ccDrift(t) + g0(t);
      if (m === 'antenna') { s += `<g opacity="0.35">${card(880, 320, 1.15)}</g><rect x="610" y="150" width="540" height="340" rx="26" fill="none" stroke="${CC_O}" stroke-width="6"/><rect x="630" y="170" width="500" height="300" rx="20" fill="none" stroke="${CC_O}" stroke-width="6"/>` + chip(707, 286, 1.15, 0.6); for (let i = 0; i < 3; i++) { const r = (t * 0.8 + i / 3) % 1; s += `<path d="M${1500 - 200 * r},${220} Q${1440 - 200 * r},320 ${1500 - 200 * r},420" fill="none" stroke="${CC_P}" stroke-width="8" opacity="${1 - r}"/>`; } }
      else { s += terminal(1180, 330, 0.95); const k = 0.5 + 0.5 * Math.sin(t * 1.6); s += card(520 + 380 * k, 140, 0.5, -20 + 10 * k); for (let i = 0; i < 3; i++) { const r = (t + i / 3) % 1; s += `<path d="M${1060 - 30 * r},${120 - 40 * r} Q${1180},${60 - 60 * r} ${1300 + 30 * r},${120 - 40 * r}" fill="none" stroke="${CC_P}" stroke-width="8" opacity="${(1 - r) * k}"/>`; } }
      s += '</g>' + L1(330, 505, p.a || (m === 'antenna' ? 'a hidden antenna' : 'tap to pay'), seg(tl, 0.6, 1.1), CC_P);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ cc_shield
  T.cc_shield = {
    custom: true,
    desc: 'Chip card: what stays protected. mode hidden (default): the real card number, drawn as gray blocks, stays locked inside the chip behind a shield while only a colored one-time tile row flies out to the store. mode fake: a plain card with no working chip is pushed into a terminal and bounces back with a red X.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'hidden'; let s = ccDrift(t) + g0(t);
      if (m === 'fake') { const k = (t * 0.5) % 1, y = k < 0.5 ? 760 - 300 * (k * 2) : 460 + 300 * ((k - 0.5) * 2); s += terminal(880, 280, 1.05) + `<g transform="translate(880 ${y}) rotate(90) scale(0.5)"><rect x="-270" y="-170" width="540" height="340" rx="30" fill="#ADB5BD" stroke="${INK}" stroke-width="7"/><rect x="-210" y="-76" width="120" height="92" rx="16" fill="#E9ECEF" stroke="${INK}" stroke-width="5" stroke-dasharray="12 8"/></g>`; if (k > 0.45) s += `<text x="1180" y="200" font-size="130" font-weight="900" fill="${CC_R}">X</text>`; }
      else { s += chip(480, 320, 2.6, 0.2) + `<path d="M480,120 L640,170 L640,320 Q640,450 480,520 Q320,450 320,320 L320,170 Z" fill="${CC_B}" opacity="0.25" stroke="${CC_B}" stroke-width="8"/>`; for (let i = 0; i < 4; i++) s += `<rect x="${390 + i * 48}" y="300" width="36" height="40" rx="6" fill="#868E96"/>`; const k = (t * 0.5) % 1; s += `<g transform="translate(${700 + 600 * k} ${320 - 40 * Math.sin(k * 3.14)})" opacity="${1 - k * 0.3}">${glyphs(0, 0, Math.floor(t * 0.5) + 21, 4, 60)}</g>`; s += `<rect x="1420" y="220" width="220" height="200" rx="16" fill="#FFF3BF" stroke="${INK}" stroke-width="6"/><path d="M1420,220 L1530,160 L1640,220" fill="${CC_R}" stroke="${INK}" stroke-width="6"/>`; }
      s += '</g>' + L1(m === 'fake' ? 330 : 1300, m === 'fake' ? 112 : 505, p.a || (m === 'fake' ? 'a fake is harder' : 'real number stays home'), seg(tl, 0.6, 1.1), m === 'fake' ? CC_R : CC_B);
      return out(p, s, tl, L, 'city');
    },
  };

  // ================================================================ cc_history
  T.cc_history = {
    custom: true,
    desc: 'Chip card: history. mode test (default): an old-fashioned bank counter with a prototype chip card glowing on it and a big year from field a. mode switch: a long row of checkout terminals lighting up green one after another, with a big year from field a.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'test'; let s = ccDrift(t) + g0(t);
      if (m === 'switch') { for (let i = 0; i < 5; i++) { const on = (t * 0.6) % 6 > i; s += terminal(300 + i * 230, 360, 0.5, on ? '#B2F2BB' : '#ADB5BD'); } }
      else { s += `<rect x="260" y="400" width="900" height="60" fill="#8B5E3C" stroke="${INK}" stroke-width="6"/><rect x="300" y="460" width="820" height="100" fill="#A47148" stroke="${INK}" stroke-width="6"/>` + card(710, 330, 0.55, -8 + 4 * Math.sin(t), { glow: 0.4 + 0.4 * Math.sin(t * 3) }); }
      if (p.a) s += big(1440, m === 'switch' ? 220 : 300, p.a, 120, CC_B);
      s += '</g>' + (p.a ? '' : L1(330, 112, p.b || (m === 'switch' ? 'the big switch' : 'early tests'), seg(tl, 0.6, 1.1), INK));
      return out(p, s, tl, L, 'city');
    },
  };
})(MK);
