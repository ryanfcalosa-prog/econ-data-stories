// Topic pack: ballpoint pens (how a tiny ball puts ink on paper). Wide scenes (1760 x 600): the pen tip cut open
// with its ball, socket and ink, a roll-on bottle as a big model, the whole pen with its air hole, the pen upside
// down and a pressurized pen, balls of different sizes, thick and runny inks, an old nib pen and a pen counter.
//   templates: bp_tip, bp_rollon, bp_pen, bp_width, bp_ink, bp_old, bp_count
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

  // --- shared drawings (bp prefix)
  const BP_I = '#364FC7', BP_IL = '#748FFC', BP_S = '#ADB5BD', BP_SD = '#495057', BP_BR = '#E8B04A', BP_P = '#FFFDF7', BP_G = '#2F9E44', BP_R = '#E03131', BP_BAR = '#F1F3F5';
  const g0 = (t) => `<g transform="translate(${14 * Math.sin(t * 1.3)} ${10 * Math.sin(t * 1.9)}) rotate(${1.2 * Math.sin(t * 1.1)} 880 300)">`;
  const bpDrift = (t, n = 10) => { let g = ''; for (let i = 0; i < n; i++) { const x = 100 + ((i * 149 + t * 100) % 1560), y = 120 + (i * 59) % 360 + 22 * Math.sin(t * 1.6 + i); g += `<circle cx="${x}" cy="${y}" r="${30 + 14 * rnd(i + 11) + 6 * Math.sin(t * 2.2 + i)}" fill="#FFFFFF" opacity="0.6"/>`; } return g; };
  // a ball with spin marks; ang in degrees
  const ball = (x, y, r, ang, inked = 1) => `<g transform="rotate(${ang} ${x} ${y})"><circle cx="${x}" cy="${y}" r="${r}" fill="#DEE2E6" stroke="${INK}" stroke-width="5"/><path d="M${x - r * 0.7},${y} A${r * 0.7},${r * 0.7} 0 0 1 ${x + r * 0.7},${y}" stroke="${BP_SD}" stroke-width="4" fill="none"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.18}" fill="#FFFFFF"/></g><path d="M${x - r * 0.95},${y - r * 0.3} A${r},${r} 0 0 1 ${x + r * 0.95},${y - r * 0.3}" stroke="${BP_I}" stroke-width="${8 * inked}" fill="none" opacity="${inked}"/>`;

  // ================================================================ bp_tip
  T.bp_tip = {
    custom: true,
    desc: 'Ballpoint pens: the tip of a pen cut open and drawn very large. A metal ball sits in a socket at the end of a tube of blue ink; the back of the ball touches the ink and its front touches the paper. As the paper slides past, the ball spins, picks up a coat of ink at the back and lays a blue line on the paper. mode gravity: a big arrow shows gravity pulling the ink down the tube onto the ball. mode seal: the pen is still; small specks of air drift toward the tip and bounce off the ball, which plugs the opening so the ink inside stays wet.',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'write', cx = 880, by = 410, r = 80, mov = m !== 'seal', ang = mov ? -t * 160 : 0, sh = mov ? (t * 140) % 80 : 0;
      let s = bpDrift(t) + g0(t);
      s += `<rect x="200" y="${by + r - 2}" width="1400" height="90" fill="${BP_P}" stroke="${INK}" stroke-width="4"/>`;
      for (let i = 0; i < 18; i++) s += `<line x1="${200 + ((i * 80 - sh + 1440) % 1400)}" y1="${by + r + 10}" x2="${200 + ((i * 80 - sh + 1440) % 1400)}" y2="${by + r + 80}" stroke="#DEE2E6" stroke-width="3"/>`;
      if (mov) s += `<rect x="200" y="${by + r - 4}" width="${cx - 200}" height="10" rx="5" fill="${BP_I}"/>`;
      s += `<rect x="${cx - 70}" y="60" width="140" height="${by - 120}" fill="${BP_IL}" opacity="0.9" stroke="${INK}" stroke-width="5"/><rect x="${cx - 70}" y="60" width="140" height="40" fill="${BP_BAR}"/>`;
      s += `<path d="M${cx - 110},${by - 140} L${cx + 110},${by - 140} L${cx + 100},${by - 20} L${cx + r * 0.75},${by + r * 0.55} L${cx - r * 0.75},${by + r * 0.55} L${cx - 100},${by - 20} Z" fill="${BP_BR}" stroke="${INK}" stroke-width="6"/>`;
      s += `<path d="M${cx - 50},${by - 140} L${cx + 50},${by - 140} L${cx + 60},${by - 60} L${cx - 60},${by - 60} Z" fill="${BP_IL}"/>`;
      s += ball(cx, by, r, ang, 1);
      if (mov) for (let i = 0; i < 6; i++) { const k = ((t * 0.8 + i / 6) % 1); s += `<circle cx="${cx + (r + 6) * Math.cos(Math.PI * (1.1 + 0.8 * k))}" cy="${by + (r + 6) * Math.sin(Math.PI * (1.1 + 0.8 * k))}" r="7" fill="${BP_I}"/>`; }
      if (m === 'gravity') { const k = (t * 0.8) % 1; s += `<path d="M${cx},${120 + 100 * k} l0,90 m-22,-26 l22,26 l22,-26" stroke="${BP_R}" stroke-width="12" fill="none" stroke-linecap="round"/>`; }
      if (m === 'seal') for (let i = 0; i < 8; i++) { const k = ((t * 0.5 + i / 8) % 1), a = Math.PI * (0.15 + 0.7 * (i / 8)), d0 = r + 220 - 200 * Math.sin(k * Math.PI); s += `<circle cx="${cx + d0 * Math.cos(a) * (i % 2 ? 1 : -1)}" cy="${by - 40 + d0 * Math.sin(a) * 0.3 - 30}" r="10" fill="#A5D8FF" stroke="${INK}" stroke-width="2"/>`; }
      s += '</g>' + lab(380, 140, p.a || (m === 'seal' ? 'ball plugs the tip' : m === 'gravity' ? 'gravity pulls ink' : 'ball spins'), seg(tl, 0.6, 1.1), m === 'gravity' ? BP_R : INK) + lab(1400, 140, p.b || (m === 'seal' ? 'ink stays wet' : 'ink on paper'), seg(tl, 1.1, 1.6), BP_I);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bp_rollon
  T.bp_rollon = {
    custom: true,
    desc: 'Ballpoint pens: a roll-on bottle drawn large as a giant model of a pen tip: a big ball held in the neck of the bottle, its back dipping into the liquid inside and its front rolling along a surface, spreading a wet stripe. A tiny pen tip floats beside it, the same shape at a much smaller size.',
    fields: F,
    draw(p, tl, d, t, L) {
      const cx = 760, by = 380, r = 110, ang = -t * 120, sh = (t * 90) % 60;
      let s = bpDrift(t) + g0(t);
      s += `<rect x="150" y="${by + r - 4}" width="1100" height="70" fill="${BP_P}" stroke="${INK}" stroke-width="4"/><rect x="150" y="${by + r - 6}" width="${cx - 150}" height="14" rx="7" fill="#A5D8FF"/>`;
      for (let i = 0; i < 14; i++) s += `<line x1="${150 + ((i * 80 - sh + 1160) % 1100)}" y1="${by + r + 14}" x2="${150 + ((i * 80 - sh + 1160) % 1100)}" y2="${by + r + 60}" stroke="#DEE2E6" stroke-width="3"/>`;
      s += `<path d="M${cx - 150},60 L${cx + 150},60 L${cx + 150},${by - 90} Q${cx + 150},${by - 20} ${cx + r * 0.8},${by + r * 0.4} L${cx - r * 0.8},${by + r * 0.4} Q${cx - 150},${by - 20} ${cx - 150},${by - 90} Z" fill="#E7F5FF" stroke="${INK}" stroke-width="6"/><rect x="${cx - 140}" y="${160 + 6 * Math.sin(t * 2)}" width="280" height="${by - 260}" fill="#A5D8FF" opacity="0.8"/>`;
      s += ball(cx, by, r, ang, 0);
      const px = 1430, py = 300; s += `<g transform="translate(${px} ${py}) rotate(${-20 + 4 * Math.sin(t * 2)}) scale(0.9)"><rect x="-26" y="-200" width="52" height="170" fill="${BP_BAR}" stroke="${INK}" stroke-width="4"/><path d="M-26,-30 L26,-30 L10,30 L-10,30 Z" fill="${BP_BR}" stroke="${INK}" stroke-width="4"/><circle cx="0" cy="34" r="10" fill="#DEE2E6" stroke="${INK}" stroke-width="3"/></g>`;
      s += '</g>' + lab(330, 112, p.a || 'roll-on bottle', seg(tl, 0.6, 1.1), INK) + lab(1430, 505, p.b || 'same idea', seg(tl, 1.1, 1.6), BP_G);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bp_pen
  T.bp_pen = {
    custom: true,
    desc: 'Ballpoint pens: a whole pen drawn large on its side, its clear barrel showing the ink tube. The pen writes, the ink level in the tube slowly drops, and air flows in through a small opening at the top of the tube to take its place. mode upside: the pen points up at a wall; the ink slides back away from the ball, and the line on the wall fades out (red). mode space: a sealed tube with pressure arrows pushing the ink toward the ball, so the pen keeps writing upside down (green).',
    fields: F,
    draw(p, tl, d, t, L) {
      const m = p.mode || 'write', up = m !== 'write', q = (t * 0.15) % 1;
      let s = bpDrift(t) + g0(t);
      const rot = up ? -90 : -12, cx = up ? 880 : 860, cy = up ? 330 : 300, level = up && m === 'upside' ? 0.5 : 1 - 0.4 * q;
      s += `<g transform="translate(${cx} ${cy}) rotate(${rot})">`;
      s += `<rect x="-520" y="-50" width="900" height="100" rx="40" fill="${BP_BAR}" opacity="0.7" stroke="${INK}" stroke-width="6"/><rect x="-480" y="-18" width="820" height="36" rx="18" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`;
      const inkLen = 780 * level, x0 = m === 'upside' ? -460 : 330 - inkLen; s += `<rect x="${x0}" y="-14" width="${inkLen}" height="28" rx="14" fill="${BP_I}" opacity="0.85"/>`;
      s += `<path d="M380,-50 L520,-14 L520,14 L380,50 Z" fill="${BP_BR}" stroke="${INK}" stroke-width="5"/><circle cx="530" cy="0" r="14" fill="#DEE2E6" stroke="${INK}" stroke-width="4"/>`;
      if (m === 'write') for (let i = 0; i < 4; i++) { const k = ((t * 0.7 + i / 4) % 1); s += `<circle cx="${-560 + 80 * k}" cy="${-6 + 12 * Math.sin(i)}" r="9" fill="#A5D8FF" stroke="${INK}" stroke-width="2" opacity="${1 - k}"/>`; }
      if (m === 'write') s += `<rect x="-492" y="-10" width="16" height="20" fill="${BP_SD}"/>`;
      if (m === 'space') { s += `<rect x="-492" y="-18" width="16" height="36" fill="${BP_SD}"/>`; for (let i = 0; i < 3; i++) { const k = ((t * 0.9 + i / 3) % 1); s += `<path d="M${-440 + 120 * k},0 l60,0 m-18,-16 l18,16 l-18,16" stroke="${BP_G}" stroke-width="8" fill="none" opacity="${1 - k}"/>`; } }
      s += '</g>';
      if (!up) { s += `<rect x="900" y="470" width="760" height="60" fill="${BP_P}" stroke="${INK}" stroke-width="4"/>`; let d2 = 'M920,500'; for (let x = 940; x < 920 + 700 * clamp(q * 3); x += 20) d2 += ` Q${x - 10},${490 + 14 * Math.sin(x / 13)} ${x},500`; s += `<path d="${d2}" stroke="${BP_I}" stroke-width="5" fill="none"/>`; }
      else { s += `<rect x="760" y="60" width="240" height="40" fill="${BP_P}" stroke="${INK}" stroke-width="4"/>`; const good = m === 'space', w = 200 * ((t * 0.5) % 1); s += `<line x1="780" y1="80" x2="${780 + w}" y2="80" stroke="${good ? BP_I : BP_R}" stroke-width="5" stroke-dasharray="${good ? '0' : '14 10'}" opacity="${good ? 1 : 1 - w / 200}"/>`; }
      s += '</g>' + lab(330, 112, p.a || (m === 'upside' ? 'upside down' : m === 'space' ? 'pressurized' : 'air comes in'), seg(tl, 0.6, 1.1), m === 'upside' ? BP_R : INK) + lab(1420, m === 'write' ? 140 : 470, p.b || (m === 'upside' ? 'ink slides back' : m === 'space' ? 'still writes' : 'ink goes down'), seg(tl, 1.1, 1.6), m === 'upside' ? BP_R : BP_G);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bp_width
  T.bp_width = {
    custom: true,
    desc: 'Ballpoint pens: three pen tips side by side with balls of different sizes, each drawing its own line underneath: a tiny ball makes a hairline, a middle-sized ball a medium line and a large ball a thick line. Each is labeled with its ball width; the one in field a glows.',
    fields: F,
    draw(p, tl, d, t, L) {
      const pick = String(p.a || ''); let s = bpDrift(t) + g0(t);
      [['0.1 mm', 6], ['0.5 mm', 16], ['1.0 mm', 30]].forEach(([nm, r], i) => {
        const x = 420 + i * 460, on = pick.includes(nm.split(' ')[0]), k = ((t * 0.4 + i * 0.2) % 1);
        s += `<g transform="translate(0 ${on ? -8 * Math.abs(Math.sin(t * 3)) : 0})"><path d="M${x - 50},90 L${x + 50},90 L${x + 50},230 L${x + r + 8},${330 - r} L${x - r - 8},${330 - r} L${x - 50},230 Z" fill="${BP_BR}" stroke="${on ? BP_G : INK}" stroke-width="${on ? 9 : 5}"/>` + ball(x, 330, r * 1.6 + 6, -t * 200, 0.8) + '</g>';
        s += `<line x1="${x - 160}" y1="420" x2="${x - 160 + 320 * k}" y2="420" stroke="${BP_I}" stroke-width="${r * 0.7}" stroke-linecap="round"/>` + small(x, 490, nm, 32, on ? BP_G : INK);
      });
      s += '</g>';
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bp_ink
  T.bp_ink = {
    custom: true,
    desc: 'Ballpoint pens: two ink tubes side by side, each with a ball at the bottom. On the left, thick ballpoint paste stays put and only moves onto the ball as it turns (green). On the right, thin watery ink seeps around a loose ball and drips into a growing blot (red). mode dye: a single drop of ink seen up close, with colored dye specks drifting through a clear oily liquid.',
    fields: F,
    draw(p, tl, d, t, L) {
      const dye = p.mode === 'dye'; let s = bpDrift(t) + g0(t);
      if (dye) {
        s += `<path d="M880,80 C1060,260 1080,360 1080,400 A200,200 0 0 1 680,400 C680,360 700,260 880,80 Z" fill="#E7F5FF" stroke="${INK}" stroke-width="7"/>`;
        for (let i = 0; i < 40; i++) { const a = rnd(i) * 6.28, rr = 40 + 140 * rnd(i + 50), x = 880 + rr * Math.cos(a + t * 0.4) * 0.9, y = 390 + rr * 0.55 * Math.sin(a + t * 0.4) - 40 * rnd(i + 90); s += `<circle cx="${x}" cy="${y}" r="${7 + 5 * rnd(i + 3)}" fill="${i % 3 ? BP_I : '#7048E8'}" opacity="0.8"/>`; }
      } else {
        [[560, 1], [1200, 0]].forEach(([x, thick]) => {
          s += `<rect x="${x - 70}" y="80" width="140" height="300" fill="${BP_BAR}" stroke="${INK}" stroke-width="5"/><rect x="${x - 66}" y="${thick ? 120 : 160 + 30 * ((t * 0.3) % 1)}" width="132" height="${thick ? 256 : 216 - 30 * ((t * 0.3) % 1)}" fill="${thick ? BP_I : BP_IL}" opacity="${thick ? 0.95 : 0.6}"/>`;
          s += `<path d="M${x - 70},380 L${x + 70},380 L${x + 40},430 L${x - 40},430 Z" fill="${BP_BR}" stroke="${INK}" stroke-width="5"/>` + ball(x, 440, 30, thick ? -t * 150 : 0, thick ? 1 : 0.4);
          if (!thick) { for (let i = 0; i < 3; i++) { const k = ((t * 0.8 + i / 3) % 1); s += `<ellipse cx="${x + 10 * Math.sin(i)}" cy="${470 + 40 * k}" rx="8" ry="12" fill="${BP_IL}"/>`; } s += `<ellipse cx="${x}" cy="520" rx="${50 + 30 * ((t * 0.3) % 1)}" ry="14" fill="${BP_IL}" opacity="0.8"/>`; }
        });
      }
      s += '</g>' + lab(dye ? 330 : 560, dye ? 140 : 112, p.a || (dye ? 'dye' : 'thick paste'), seg(tl, 0.6, 1.1), dye ? INK : BP_G) + lab(dye ? 1420 : 1200, dye ? 470 : 112, p.b || (dye ? 'solvents and fatty acids' : 'too thin, leaks'), seg(tl, 1.1, 1.6), dye ? BP_I : BP_R);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bp_old
  T.bp_old = {
    custom: true,
    desc: 'Ballpoint pens: an old dip-style nib pen writing with thin, watery ink; the line is uneven, a drop of ink blots the page, and the wet line takes a while to dry (it stays glossy). mode first: a rough early ballpoint with a large ball scrawling a thick line across a piece of leather, beside a big year from field a.',
    fields: F,
    draw(p, tl, d, t, L) {
      const first = p.mode === 'first', q = (t * 0.25) % 1; let s = bpDrift(t) + g0(t);
      if (!first) {
        s += `<rect x="200" y="380" width="1100" height="140" fill="${BP_P}" stroke="${INK}" stroke-width="4"/>`;
        let d2 = 'M240,450'; const end = 240 + 900 * clamp(q * 1.4); for (let x = 260; x < end; x += 20) d2 += ` Q${x - 10},${440 + 12 * Math.sin(x / 11)} ${x},450`; s += `<path d="${d2}" stroke="#212529" stroke-width="${6 + 3 * Math.sin(t * 5)}" fill="none" opacity="0.9"/><path d="${d2}" stroke="#FFFFFF" stroke-width="2" fill="none" opacity="0.5"/>`;
        s += `<ellipse cx="620" cy="470" rx="${30 + 20 * clamp(q * 3)}" ry="${14 + 8 * clamp(q * 3)}" fill="#212529" opacity="0.85"/>`;
        s += `<g transform="translate(${end} 440) rotate(-35)"><path d="M0,0 L-30,-80 L30,-80 Z" fill="#ADB5BD" stroke="${INK}" stroke-width="4"/><rect x="-24" y="-330" width="48" height="250" rx="10" fill="#5C3D2E" stroke="${INK}" stroke-width="4"/></g>`;
      } else {
        s += `<path d="M200,380 Q500,350 800,390 Q1000,420 1150,380 L1150,520 L200,520 Z" fill="#A47551" stroke="${INK}" stroke-width="5"/>`;
        const end = 260 + 760 * clamp(q * 1.4); s += `<path d="M260,450 L${end},${450 + 10 * Math.sin(end / 60)}" stroke="#212529" stroke-width="18" stroke-linecap="round"/>`;
        s += `<g transform="translate(${end} 440) rotate(-30)"><rect x="-40" y="-300" width="80" height="250" rx="16" fill="#868E96" stroke="${INK}" stroke-width="5"/><path d="M-40,-50 L40,-50 L20,-10 L-20,-10 Z" fill="#495057" stroke="${INK}" stroke-width="4"/><circle cx="0" cy="0" r="20" fill="#DEE2E6" stroke="${INK}" stroke-width="4"/></g>`;
        s += big(1430, 300 + 8 * Math.sin(t * 2), p.a || '', 100, '#FAB005');
      }
      s += '</g>' + lab(1430, first ? 470 : 200, p.b || (first ? 'on leather' : 'watery ink'), seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L);
    },
  };

  // ================================================================ bp_count
  T.bp_count = {
    custom: true,
    desc: 'Ballpoint pens: plain, unbranded pens drop one after another from a chute into a growing pile, while a big counter beside them ticks upward; field a holds the number shown.',
    fields: F,
    draw(p, tl, d, t, L) {
      let s = bpDrift(t) + g0(t) + `<path d="M300,60 L560,60 L500,200 L360,200 Z" fill="#DEE2E6" stroke="${INK}" stroke-width="6"/>`;
      for (let i = 0; i < 10; i++) { const k = ((t * 1.2 + i / 10) % 1), x = 430 + 60 * Math.sin(i * 1.7) * k, y = 200 + 260 * k * k; s += `<g transform="translate(${x} ${y}) rotate(${40 * i + 300 * k})"><rect x="-70" y="-10" width="140" height="20" rx="8" fill="${i % 3 ? BP_BAR : '#A5D8FF'}" stroke="${INK}" stroke-width="3"/><rect x="-74" y="-8" width="14" height="16" fill="${BP_I}"/></g>`; }
      for (let i = 0; i < 14; i++) s += `<g transform="translate(${300 + (i % 7) * 40} ${500 - Math.floor(i / 7) * 22}) rotate(${(i * 37) % 60 - 30})"><rect x="-70" y="-9" width="140" height="18" rx="8" fill="${BP_BAR}" stroke="${INK}" stroke-width="3"/></g>`;
      s += '</g>' + big(1180, 320 + 6 * Math.sin(t * 3), p.a || '', 150, BP_IL) + lab(1180, 470, p.b || 'every second', seg(tl, 0.6, 1.1), INK);
      return out(p, s, tl, L);
    },
  };
})(MK);
