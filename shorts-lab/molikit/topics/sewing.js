// Topic pack: sewing machines (how two threads lock together under the cloth). Wide scenes (1760 x 600): the machine
// needle with its eye at the point, the loop it leaves below the cloth, the spinning hook that carries the loop around
// the bobbin, the locked stitch in cross-section, the feed dogs, the motor and crank, and the early machines.
//   templates: sm_needle, sm_loop, sm_hook, sm_lock, sm_feed, sm_drive, sm_history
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

  // --- shared drawings (sm prefix)
  const SM_R = '#E03131', SM_B = '#1C7ED6', SM_C = '#FFE8CC', SM_CD = '#F59F00', SM_S = '#ADB5BD', SM_K = '#868E96', SM_G = '#2F9E44', SM_O = '#F76707';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const smDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 80 + ((i * 151 + t * 50) % 1600), y = 100 + (i * 67) % 420 + 14 * Math.sin(t * 1.5 + i); g += `<circle cx="${x}" cy="${y}" r="${6 + 5 * rnd(i + 4)}" fill="#FFFFFF" opacity="0.5"/>`; } return g; };
  const cloth = (x0, x1, y, h, off = 0) => { let g = `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" fill="${SM_C}" stroke="${INK}" stroke-width="5"/>`; for (let x = x0 + 20 - (off % 40); x < x1; x += 40) if (x > x0) g += `<line x1="${x}" y1="${y + 4}" x2="${x}" y2="${y + h - 4}" stroke="${SM_CD}" stroke-width="3" opacity="0.5"/>`; return g; };
  const needle = (x, y, len = 260, eyeTop = false) => `<g transform="translate(${x} ${y})"><path d="M-10,${-len} L10,${-len} L6,-30 L0,0 L-6,-30 Z" fill="${SM_S}" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="${eyeTop ? -len + 30 : -40}" rx="4" ry="12" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/></g>`;
  const cyc = (t, sp = 0.35) => { const k = (t * sp) % 1; return { k, dn: k < 0.5 ? Math.sin(k * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5 : Math.sin(k * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5 }; };

  // ================================================================ sm_needle
  T.sm_needle = {
    custom: true,
    desc: 'Sewing machine: two needles side by side. On the left a hand-sewing needle with its eye at the blunt end, pulled all the way through the cloth and back; on the right a machine needle with its eye just behind the sharp point, dipping only partway in and out. mode groove: a close-up of the machine needle with a long groove down one side holding the red thread.',
    fields: F,
    draw(p, tl, d, t, L) {
      const gr = p.mode === 'groove', k = (t * 0.4) % 1, sw = Math.sin(k * 6.28); let s = smDrift(t) + g0(t);
      if (!gr) { s += cloth(160, 1600, 380, 50); const hy = 380 - 200 * sw; s += needle(520, hy + 120, 240, true) + `<path d="M520,${hy - 90} Q600,${hy - 200} 680,${hy - 120}" stroke="${SM_R}" stroke-width="5" fill="none"/>`; const my = 400 + 70 * (0.5 + 0.5 * sw); s += needle(1240, my, 260, false) + `<path d="M1240,${my - 40} L1240,${my - 300}" stroke="${SM_R}" stroke-width="5"/>`; }
      else { s += `<g transform="translate(${880 + 70 * Math.sin(t * 1.7)} ${330 + 50 * Math.sin(t * 2.2)}) scale(2.2)"><path d="M-14,-150 L14,-150 L9,-20 L0,10 L-9,-20 Z" fill="${SM_S}" stroke="${INK}" stroke-width="3"/><rect x="-3" y="-150" width="6" height="120" fill="#868E96"/><path d="M0,-150 L0,-30" stroke="${SM_R}" stroke-width="3" stroke-dasharray="${6 + 2 * Math.sin(t * 3)} 4"/><ellipse cx="0" cy="-28" rx="3" ry="9" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/></g>`; for (let i = 0; i < 8; i++) { const kk = (t * 0.6 + i / 8) % 1; s += `<circle cx="${960 + 60 * Math.sin(t * 2) + 10 * Math.sin(kk * 6)}" cy="${lerp(0, 330, kk)}" r="10" fill="${SM_R}"/>`; } }
      s += '</g>' + lab(330, 112, p.a || (gr ? 'groove guides thread' : 'eye at the end'), seg(tl, 0.6, 1.1), INK) + lab(1420, 112, p.b || (gr ? 'thread slips easily' : 'eye at the point'), seg(tl, 1.1, 1.6), SM_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ sm_loop
  T.sm_loop = {
    custom: true,
    desc: 'Sewing machine: the needle carries the red top thread down through the cloth; as it starts back up, the thread on one side catches against the cloth and puffs out into a small loop under the fabric.',
    fields: F,
    draw(p, tl, d, t, L) {
      const k = (t * 0.35) % 1, dn = k < 0.5 ? eio(k * 2) : eio(2 - k * 2), up = k > 0.45 && k < 0.85 ? Math.sin((k - 0.45) / 0.4 * Math.PI) : 0; let s = smDrift(t) + g0(t);
      s += cloth(160, 1600, 260, 60, t * 20); const ny = 180 + 260 * dn;
      s += `<path d="M880,80 L880,${ny - 40}" stroke="${SM_R}" stroke-width="6"/>` + needle(880, ny, 260) ;
      if (up > 0) s += `<path d="M880,330 C${880 + 120 * up},${360 + 60 * up} ${880 + 120 * up},${460 + 60 * up} 900,${420}" stroke="${SM_R}" stroke-width="6" fill="none"/>`;
      s += `<rect x="160" y="320" width="1440" height="4" fill="${INK}" opacity="0.3"/>`;
      s += '</g>' + lab(330, 112, p.a || 'needle goes down', seg(tl, 0.6, 1.1), INK) + lab(1420, 505, p.b || 'a loop forms below', seg(tl, 1.1, 1.6), SM_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ sm_hook
  T.sm_hook = {
    custom: true,
    desc: 'Sewing machine: seen from below the cloth. A round shuttle with a pointed hook spins beside the needle; the hook snags the red loop and carries it all the way around the blue bobbin thread in the middle, then lets it go. mode timing: the hook arrives a moment too early, misses the loop, and nothing is caught.',
    fields: F,
    draw(p, tl, d, t, L) {
      const late = p.mode === 'timing', a = t * 2.4, k = (a / 6.28) % 1; let s = smDrift(t) + g0(t);
      s += `<circle cx="880" cy="320" r="170" fill="#E9ECEF" stroke="${INK}" stroke-width="7"/><circle cx="880" cy="320" r="90" fill="#D0EBFF" stroke="${INK}" stroke-width="5"/><circle cx="880" cy="320" r="40" fill="${SM_B}" stroke="${INK}" stroke-width="4"/>`;
      for (let i = 0; i < 6; i++) { const b = a * 0.8 + i * 1.047; s += `<circle cx="${880 + 130 * Math.cos(b)}" cy="${320 + 130 * Math.sin(b)}" r="10" fill="${SM_S}" stroke="${INK}" stroke-width="3"/>`; }
      s += `<g transform="rotate(${a * 57.3} 880 320)"><path d="M880,150 q40,-10 60,20 l-40,-6 Z" fill="${SM_K}" stroke="${INK}" stroke-width="4"/></g>`;
      s += `<path d="M880,320 Q1060,330 1200,${360 + 10 * Math.sin(t)}" stroke="${SM_B}" stroke-width="6" fill="none"/>`;
      if (!late) { const r = 130 + 20 * Math.sin(k * 6.28); s += `<path d="M1040,120 L1040,${150 + 40 * Math.sin(a)}" stroke="${SM_R}" stroke-width="6"/><circle cx="880" cy="320" r="${r}" fill="none" stroke="${SM_R}" stroke-width="6" stroke-dasharray="${k * 6.28 * r} 2000" transform="rotate(-90 880 320)"/>`; }
      else { s += `<path d="M1040,120 L1040,190 Q1080,260 1040,280" stroke="${SM_R}" stroke-width="6" fill="none"/><text x="1160" y="200" font-size="80" font-weight="900" fill="${SM_R}" opacity="${0.5 + 0.5 * Math.sin(t * 4)}">X</text>`; }
      s += '</g>' + lab(330, 112, p.a || (late ? 'hook comes too early' : 'hook grabs the loop'), seg(tl, 0.6, 1.1), late ? SM_R : INK) + lab(1420, 505, p.b || (late ? 'skipped stitch' : 'around the bobbin'), seg(tl, 1.1, 1.6), SM_B);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ sm_lock
  T.sm_lock = {
    custom: true,
    desc: 'Sewing machine: the finished seam cut open to show its side. Red top thread and blue bobbin thread run along the top and bottom of the cloth and dip in to twist around each other in the middle of the fabric at every stitch. mode chain: a single red thread making a chain of loops along the underside. mode tension: the twists are pulled up to the top surface because one thread is too tight.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'lock', n = 7, sp = 180; let s = smDrift(t) + g0(t);
      s += cloth(160, 1600, 230, 160, t * 30);
      const grow = clamp((t * 0.3) % 1.2), shown = Math.ceil(grow * n);
      for (let i = 0; i < shown; i++) { const x = 260 + i * sp, mid = m === 'tension' ? 236 : 310;
        if (m === 'chain') { s += `<path d="M${x},230 L${x},390" stroke="${SM_R}" stroke-width="6"/><ellipse cx="${x + 70}" cy="420" rx="90" ry="26" fill="none" stroke="${SM_R}" stroke-width="6"/>`; continue; }
        s += `<path d="M${x},220 L${x + sp},220" stroke="${SM_R}" stroke-width="7"/><path d="M${x},400 L${x + sp},400" stroke="${SM_B}" stroke-width="7"/><path d="M${x},220 L${x},${mid}" stroke="${SM_R}" stroke-width="7"/><path d="M${x},400 L${x},${mid}" stroke="${SM_B}" stroke-width="7"/><circle cx="${x}" cy="${mid}" r="${12 + 3 * Math.sin(t * 3 + i)}" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`; }
      s += '</g>' + lab(330, 505, p.a || (m === 'chain' ? 'one thread only' : m === 'tension' ? 'pulled to the top' : 'two threads'), seg(tl, 0.6, 1.1), SM_R) + lab(1420, 112, p.b || (m === 'chain' ? 'chain stitch' : m === 'tension' ? 'tension off' : 'locked in the middle'), seg(tl, 1.1, 1.6), m === 'tension' ? SM_R : SM_B);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ sm_feed
  T.sm_feed = {
    custom: true,
    desc: 'Sewing machine: side view under the presser foot. Toothed metal feed dogs rise up through slots in the needle plate, grip the cloth against the foot, slide back to pull it along one stitch, drop down below the plate and return forward, over and over, so the cloth moves in even steps.',
    fields: F,
    draw(p, tl, d, t, L) {
      const k = (t * 0.45) % 1, ph = Math.floor(k * 4), u = (k * 4) % 1; let dx = 0, dy = 0;
      if (ph === 0) { dy = -30 * u; } else if (ph === 1) { dy = -30; dx = -120 * u; } else if (ph === 2) { dy = -30 + 30 * u; dx = -120; } else { dx = -120 + 120 * u; }
      const shift = Math.floor(t * 0.45) * 120 + (ph === 1 ? 120 * u : ph > 1 ? 120 : 0); let s = smDrift(t) + g0(t);
      s += cloth(100, 1660, 260, 40, shift);
      s += `<path d="M700,160 L1060,160 L1080,250 L680,250 Z" fill="${SM_S}" stroke="${INK}" stroke-width="6"/><rect x="860" y="40" width="40" height="120" fill="${SM_K}" stroke="${INK}" stroke-width="4"/>`;
      s += `<rect x="100" y="320" width="1560" height="30" fill="${SM_K}" stroke="${INK}" stroke-width="5"/>`;
      s += `<g transform="translate(${880 + dx} ${360 + dy})">${[-120, 0, 120].map((o) => `<path d="M${o - 50},0 L${o - 50},-40 l20,-14 l20,14 l20,-14 l20,14 l20,-14 L${o + 50},-40 L${o + 50},0 Z" fill="${SM_O}" stroke="${INK}" stroke-width="4"/>`).join('')}</g>`;
      s += `<rect x="100" y="350" width="1560" height="20" fill="${SM_K}"/>`;
      s += '</g>' + lab(330, 505, p.a || ['up', 'back', 'down', 'forward'][ph], seg(tl, 0.6, 1.1), SM_O) + lab(1420, 112, p.b || 'cloth moves a step', seg(tl, 1.1, 1.6), INK);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ sm_drive
  T.sm_drive = {
    custom: true,
    desc: 'Sewing machine: the inside of the arm. An electric motor turns a drive wheel through a belt; the wheel spins a long shaft across the top, and at its end a crank pushes the needle bar up and down while a thread arm bobs beside it. A foot pedal below sets the speed.',
    fields: F,
    draw(p, tl, d, t, L) {
      const a = t * 5; let s = smDrift(t) + g0(t);
      s += `<path d="M260,520 L260,160 Q260,110 320,110 L1460,110 Q1520,110 1520,170 L1520,260" fill="none" stroke="#DEE2E6" stroke-width="80" stroke-linejoin="round"/>`;
      s += `<rect x="200" y="400" width="140" height="100" rx="14" fill="${SM_K}" stroke="${INK}" stroke-width="5"/><circle cx="270" cy="450" r="24" fill="${INK}"/><circle cx="270" cy="170" r="60" fill="${SM_S}" stroke="${INK}" stroke-width="5"/><line x1="270" y1="170" x2="${270 + 55 * Math.cos(a)}" y2="${170 + 55 * Math.sin(a)}" stroke="${INK}" stroke-width="6"/><path d="M246,450 L210,170 M294,450 L330,170" stroke="${INK}" stroke-width="5"/>`;
      s += `<line x1="330" y1="110" x2="1460" y2="110" stroke="${INK}" stroke-width="12"/>`; for (let i = 0; i < 8; i++) { const x = 400 + ((i * 140 + t * 300) % 1060); s += `<line x1="${x}" y1="98" x2="${x + 20}" y2="122" stroke="${SM_O}" stroke-width="5"/>`; }
      const cy = 110 + 40 * Math.sin(a), ny = 260 + 80 * (0.5 + 0.5 * Math.sin(a));
      s += `<circle cx="1460" cy="110" r="40" fill="${SM_S}" stroke="${INK}" stroke-width="5"/><line x1="1460" y1="110" x2="${1460 + 40 * Math.cos(a)}" y2="${cy}" stroke="${INK}" stroke-width="6"/><line x1="${1460 + 40 * Math.cos(a)}" y1="${cy}" x2="1500" y2="${ny - 120}" stroke="${INK}" stroke-width="6"/><rect x="1490" y="${ny - 130}" width="20" height="140" fill="${SM_K}" stroke="${INK}" stroke-width="3"/>` + needle(1500, ny + 60, 70);
      s += `<line x1="1380" y1="220" x2="${1440}" y2="${220 + 40 * Math.sin(a + 1)}" stroke="${SM_R}" stroke-width="10" stroke-linecap="round"/>`;
      s += `<path d="M560,540 L700,540 L690,${520 - 10 * Math.sin(t * 2)} L570,${520 - 10 * Math.sin(t * 2)} Z" fill="${SM_K}" stroke="${INK}" stroke-width="4"/>`;
      s += '</g>' + lab(330, 505, p.a || 'motor and belt', seg(tl, 0.6, 1.1), INK) + lab(1200, 505, p.b || 'crank moves the needle', seg(tl, 1.1, 1.6), SM_R);
      return out(p, s, tl, L, 'living_room');
    },
  };

  // ================================================================ sm_history
  T.sm_history = {
    custom: true,
    desc: 'Sewing machine: an early hand-cranked machine on a wooden table, its wheel turning and the needle bobbing, with a big year from field a beside it. mode spread: a row of small sewing machines popping up one after another, as the machine spreads into homes and workshops.',
    fields: F,
    draw(p, tl, d, t, L) {
      const sp = p.mode === 'spread', a = t * 3; let s = smDrift(t) + g0(t);
      const mach = (x, y, sc, ph) => `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-120,0 L-120,-150 Q-120,-180 -90,-180 L90,-180 Q110,-180 110,-150 L110,-110" fill="none" stroke="#343A40" stroke-width="40"/><rect x="-160" y="0" width="320" height="30" fill="#8B5E3C" stroke="${INK}" stroke-width="4"/><circle cx="-150" cy="-90" r="50" fill="none" stroke="${INK}" stroke-width="8"/><line x1="-150" y1="-90" x2="${-150 + 45 * Math.cos(a + ph)}" y2="${-90 + 45 * Math.sin(a + ph)}" stroke="${INK}" stroke-width="6"/><line x1="110" y1="-110" x2="110" y2="${-40 + 20 * Math.sin(a + ph)}" stroke="${SM_S}" stroke-width="8"/></g>`;
      if (!sp) { s += `<rect x="400" y="420" width="720" height="30" fill="#8B5E3C" stroke="${INK}" stroke-width="5"/><rect x="440" y="450" width="30" height="110" fill="#8B5E3C"/><rect x="1050" y="450" width="30" height="110" fill="#8B5E3C"/>` + mach(760, 390, 1.4, 0) + big(1360, 330, p.a || '', 120, SM_B); }
      else { [260, 560, 860, 1160, 1460].forEach((x, i) => { const pop = eb(clamp((t * 0.5) % 2.5 - i * 0.3)); s += `<g opacity="${pop}">${mach(x, 420, 0.8 * pop + 0.01, i)}</g>`; }); }
      s += '</g>' + lab(330, 112, p.b || (sp ? 'into homes and shops' : 'an early machine'), seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L, 'living_room');
    },
  };
})(MK);
