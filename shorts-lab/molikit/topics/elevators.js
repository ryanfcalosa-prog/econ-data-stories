// Topic pack: elevators. Wide scenes (1760 x 600): shaft cutaway, traction sheave, balance,
//   ropes, governor, rail safeties, spring brake, Otis demo, safety layers, doors.
//   templates: el_shaft, el_sheave, el_balance, el_ropes, el_governor, el_safety, el_brake,
//   el_demo, el_layers, el_doors
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, bob, rnd, esc, rg, lg } = MK;
  const WS = { w: 1760, h: 600 };
  function wide(L, inner) {
    if (L.name === 'long') return MK.wideCam ? MK.wideCam(inner) : `<g transform="translate(80 262)">${inner}</g>`;
    const s = 0.86, view = L.W / s, pan = (WS.w - view) * eio(clamp((MK.SCENE_K || 0) * 1.25 - 0.1));
    return `<g data-pan="1" transform="translate(0 520) scale(${s}) translate(${-pan} 0)">${inner}</g>`;
  }
  const lab = (x, y, text, k = 1, col = INK, size = 34) => {
    if (k <= 0 || !text || !String(text).trim()) return '';
    const w = 44 + MK.textW(text, size, 800) * 0.92;
    return `<g transform="translate(${x} ${y}) scale(${eb(clamp(k))})" filter="url(#soft)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 2}" rx="${size}" fill="#FFF" stroke="${col}" stroke-width="5"/><text y="${size * 0.36}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  };
  const lead = (x0, y0, x1, y1, k) => k <= 0 || MK.CLEAN ? '' : `<path d="M${x0},${y0} L${lerp(x0, x1, clamp(k))},${lerp(y0, y1, clamp(k))}" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11"/><circle cx="${x1}" cy="${y1}" r="${9 * clamp(k * 2 - 1)}" fill="#FFF" stroke="${INK}" stroke-width="4"/>`;
  const big = (x, y, text, size = 96, col = '#FF8A1F') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${col}" stroke="${INK}" stroke-width="${size / 9}" paint-order="stroke" data-k="widget">${esc(text)}</text>`;
  const small = (x, y, text, size = 32, col = '#5B4A40') => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${size}" fill="${col}" data-k="widget">${esc(text)}</text>`;
  const T = MK.TEMPLATES;
  const titleOver = (p, tl, L) => MK.title(L, p.title, seg(tl, 0.1, 0.45));
  const out = (p, s, tl, L, bg) => ({ bg: p.bg || bg || 'kitchen', stage: '', over: wide(L, s) + titleOver(p, tl, L) });

  // --- helpers (all el_ prefixed so they never collide with other packs) ---
  // The passenger car: a warm box with two door panels, no faces anywhere.
  const elCar = (x, y, w, h) => `<g filter="url(#shadow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${lg('#FFD9A0', '#F2A65A')}" stroke="${INK}" stroke-width="7"/><line x1="${x + w / 2}" y1="${y + 12}" x2="${x + w / 2}" y2="${y + h - 12}" stroke="${INK}" stroke-width="5"/><rect x="${x + 14}" y="${y + 16}" width="${w / 2 - 26}" height="${h - 32}" rx="8" fill="#FFF3DC" stroke="${INK}" stroke-width="4"/><rect x="${x + w / 2 + 12}" y="${y + 16}" width="${w / 2 - 26}" height="${h - 32}" rx="8" fill="#FFF3DC" stroke="${INK}" stroke-width="4"/></g>`;
  // The counterweight: a frame of stacked iron blocks.
  const elWeight = (x, y, w, h) => {
    let s = `<rect x="${x - 8}" y="${y - 10}" width="${w + 16}" height="${h + 20}" rx="8" fill="none" stroke="${INK}" stroke-width="6"/>`;
    const n = 5;
    for (let i = 0; i < n; i++) s += `<rect x="${x}" y="${y + i * (h / n)}" width="${w}" height="${h / n - 5}" rx="4" fill="${lg('#9AA3AE', '#5B6470')}" stroke="${INK}" stroke-width="4"/>`;
    return s;
  };
  // A vertical guide rail; hot=true highlights it red.
  const elRail = (x, y0, y1, hot) => `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="${hot ? '#E0464E' : '#7A828C'}" stroke-width="${hot ? 12 : 8}" stroke-linecap="round"/>`;
  // The traction sheave: a wheel with six rotating spokes.
  const elSheave = (x, y, r, ang) => {
    let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="7"/><circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="#5B6470" stroke="${INK}" stroke-width="5"/>`;
    for (let i = 0; i < 6; i++) {
      const a = ang + i * Math.PI / 3;
      s += `<line x1="${x + r * 0.2 * Math.cos(a)}" y1="${y + r * 0.2 * Math.sin(a)}" x2="${x + r * 0.86 * Math.cos(a)}" y2="${y + r * 0.86 * Math.sin(a)}" stroke="${INK}" stroke-width="6"/>`;
    }
    return s;
  };
  // A hoist rope drawn as a moving dashed line so travel is always visible.
  const elRope = (x0, y0, x1, y1, off, col) => `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${col || '#6B5B4A'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="16 12" stroke-dashoffset="${off}"/>`;
  // A simple person silhouette (head + shoulders), deliberately faceless.
  const elPerson = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-34" r="16" fill="${col}" stroke="${INK}" stroke-width="5"/><path d="M-20,-14 Q0,-24 20,-14 L16,34 L-16,34 Z" fill="${col}" stroke="${INK}" stroke-width="5"/></g>`;
  // A coil spring drawn as a zigzag between two points.
  const elSpring = (x0, y0, x1, y1, n) => {
    let d = `M${x0},${y0}`;
    for (let i = 1; i <= n; i++) {
      const x = lerp(x0, x1, i / (n + 1));
      d += ` L${x},${y0 + (i % 2 ? -16 : 16)}`;
    }
    d += ` L${x1},${y1}`;
    return `<path d="${d}" fill="none" stroke="#E0464E" stroke-width="7" stroke-linecap="round"/>`;
  };
  // A shield badge for the safety-layers checklist.
  const elShield = (x, y, s, col) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,-40 L34,-26 L34,10 Q34,40 0,52 Q-34,40 -34,10 L-34,-26 Z" fill="${col}" stroke="${INK}" stroke-width="6"/>`;

  // --- your templates ---
  // Building cutaway: car and counterweight trade height over a turning sheave.
  T.el_shaft = {
    custom: true,
    desc: 'Elevator: building cutaway with car and counterweight trading height over a sheave; modes ride/top/rails.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'ride';
      const carY = m === 'top' ? 300 + 8 * Math.sin(t * 0.7) : 280 + 70 * Math.sin(t * 0.5);
      const wY = 570 - carY, off = -t * 60;
      let s = `<rect x="300" y="90" width="1160" height="440" rx="16" fill="#EFE7DA" stroke="${INK}" stroke-width="8"/>`;
      s += elRail(545, 100, 525, m === 'rails') + elRail(825, 100, 525, m === 'rails');
      s += elRail(1165, 100, 525, false) + elRail(1275, 100, 525, false);
      s += elRope(685, carY, 832, 130, off) + elRope(928, 130, 1220, wY, off);
      s += elSheave(880, 130, 48, t * 1.2);
      s += elCar(560, carY, 250, 190) + elWeight(1180, wY, 80, 150);
      if (m === 'rails') {
        for (let i = 0; i < 4; i++) {
          const rx = i % 2 ? 825 : 545, ry = carY + 30 + (i > 1 ? 130 : 0);
          s += `<circle cx="${rx}" cy="${ry}" r="${12 + 3 * Math.sin(t * 3 + i)}" fill="#4C9BFF" stroke="${INK}" stroke-width="4"/>`;
        }
      }
      if (m === 'top') s += `<circle cx="880" cy="130" r="${60 + 8 * Math.sin(t * 2)}" fill="none" stroke="#FF8A1F" stroke-width="6" opacity="0.7"/>`;
      const ax = m === 'top' ? 685 : 600, ay = m === 'top' ? carY - 40 : carY + 95;
      const bx = m === 'top' ? 928 : 1240, by = m === 'top' ? 140 : wY + 60;
      s += lead(430, 470, ax, ay, seg(tl, 1, 1.5)) + lab(430, 470, p.a || 'the car', seg(tl, 1, 1.5));
      s += lead(1400, 190, bx, by, seg(tl, 1.2, 1.7)) + lab(1400, 190, p.b || 'counterweight', seg(tl, 1.2, 1.7));
      return out(p, s, tl, L, 'city');
    },
  };
  // Motor-driven traction sheave with traveling ropes; grip mode adds a groove inset.
  T.el_sheave = {
    custom: true,
    desc: 'Elevator: motor-driven traction sheave with moving ropes; mode grip shows a groove pinch inset.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'spin', off = -t * 70;
      let s = elRope(540, 140, 540, 530, off) + elRope(860, 140, 860, 530, off);
      s += `<path d="M540,300 A160,160 0 0 1 860,300" fill="none" stroke="#6B5B4A" stroke-width="8" stroke-dasharray="16 12" stroke-dashoffset="${off}"/>`;
      s += elSheave(700, 300, 160, t * (m === 'spin' ? 1.4 : 0.5));
      s += `<rect x="1120" y="240" width="240" height="120" rx="14" fill="${lg('#8FD3FF', '#2F6FD9')}" stroke="${INK}" stroke-width="7"/><line x1="860" y1="300" x2="1120" y2="300" stroke="${INK}" stroke-width="10"/>`;
      s += `<g transform="translate(1240 300) rotate(${t * 200})"><line x1="-30" y1="0" x2="30" y2="0" stroke="#FFF" stroke-width="8"/><line x1="0" y1="-30" x2="0" y2="30" stroke="#FFF" stroke-width="8"/></g>`;
      if (m === 'grip') {
        const pr = 1 + 0.12 * Math.sin(t * 3);
        s += `<circle cx="1300" cy="300" r="110" fill="#FFF" stroke="${INK}" stroke-width="6"/>`;
        s += `<path d="M1240,250 L1300,330 L1360,250" fill="none" stroke="#7A828C" stroke-width="14"/>`;
        s += `<circle cx="1300" cy="${290 - 8 * Math.sin(t * 3)}" r="26" fill="#6B5B4A" stroke="${INK}" stroke-width="5"/>`;
        s += `<line x1="1300" y1="200" x2="1300" y2="${200 + 30 * pr}" stroke="#E0464E" stroke-width="8"/>`;
      }
      s += lab(400, 140, p.a || 'electric motor', seg(tl, 1, 1.5)) + lab(1300, 480, p.b || 'grooved wheel', seg(tl, 1.2, 1.7));
      return out(p, s, tl, L, 'lab');
    },
  };
  // Seesaw balance of car and counterweight; the mode sets the resting tilt.
  T.el_balance = {
    custom: true,
    desc: 'Elevator: seesaw balance of car and counterweight; modes meet/weight/match/effort/heavy/light tilt the beam.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'match';
      const tilt = m === 'heavy' ? 7 + 1.5 * Math.sin(t * 1.1) : m === 'light' ? -7 + 1.5 * Math.sin(t * 1.1) : m === 'effort' ? 4 * Math.sin(t) : 2.5 * Math.sin(t * 0.8);
      const rad = tilt * Math.PI / 180, px = 880, py = 330, half = 450;
      const lx = px - half * Math.cos(rad), ly = py - half * Math.sin(rad);
      const rx = px + half * Math.cos(rad), ry = py + half * Math.sin(rad);
      let s = `<path d="M${px - 60},530 L${px + 60},530 L${px},${py} Z" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="7"/>`;
      s += `<line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>`;
      s += elRope(lx, ly, lx, ly + 50, 0) + elRope(rx, ry, rx, ry + 50, 0);
      s += elCar(lx - 90, ly + 50, 180, 140);
      for (let i = 0; i < 3; i++) s += elPerson(lx - 45 + i * 45, ly + 120 + 4 * Math.sin(t * 2 + i), 0.7, ['#4C9BFF', '#FF8A1F', '#5FBF6B'][i]);
      s += elWeight(rx - 60, ry + 50, 120, 150);
      s += `<circle cx="${px}" cy="${py}" r="16" fill="#FF8A1F" stroke="${INK}" stroke-width="6"/>`;
      s += lab(480, 120, p.a || 'the car', seg(tl, 1, 1.5)) + lab(1280, 120, p.b || 'counterweight', seg(tl, 1.2, 1.7));
      return out(p, s, tl, L, 'lab');
    },
  };
  // Several hoist ropes sharing the load; build mode shows a strand cross-section.
  T.el_ropes = {
    custom: true,
    desc: 'Elevator: several hoist ropes sharing the load; mode build shows a strand cross-section inset.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'share', bobY = 6 * Math.sin(t * 0.8), act = Math.floor(t * 1.5) % 5;
      let s = `<rect x="480" y="100" width="800" height="26" rx="8" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="6"/>`;
      for (let i = 0; i < 5; i++) {
        const x = 560 + i * 160, hot = m === 'share' && i === act;
        s += elRope(x, 126, x, 380 + bobY, -t * 50, hot ? '#FF8A1F' : '#6B5B4A');
      }
      s += `<rect x="500" y="${380 + bobY}" width="760" height="60" rx="10" fill="${lg('#FFD9A0', '#F2A65A')}" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="520" y="${440 + bobY}" width="720" height="90" rx="10" fill="#FFF3DC" stroke="${INK}" stroke-width="6"/>`;
      if (m === 'build') {
        s += `<circle cx="1350" cy="300" r="105" fill="#FFF" stroke="${INK}" stroke-width="6"/><circle cx="1350" cy="300" r="24" fill="#6B5B4A" stroke="${INK}" stroke-width="4"/>`;
        for (let i = 0; i < 6; i++) {
          const a = t * 0.6 + i * Math.PI / 3;
          s += `<circle cx="${1350 + 58 * Math.cos(a)}" cy="${300 + 58 * Math.sin(a)}" r="20" fill="#9AA3AE" stroke="${INK}" stroke-width="4"/>`;
        }
      }
      s += lab(350, 200, p.a || 'steel ropes', seg(tl, 1, 1.5)) + lab(1400, 470, p.b || 'shared load', seg(tl, 1.2, 1.7));
      return out(p, s, tl, L, 'lab');
    },
  };
  // Spinning flyweight speed governor; trip mode swings the weights wide and clamps.
  T.el_governor = {
    custom: true,
    desc: 'Elevator: spinning flyweight speed governor; mode trip swings weights wide and clamps the governor rope.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'spin';
      const swing = m === 'trip' ? 0.95 + 0.08 * Math.sin(t * 3) : 0.5 + 0.12 * Math.sin(t * 2);
      const depth = 0.6 + 0.4 * Math.abs(Math.cos(t * 4));
      let s = `<line x1="620" y1="120" x2="620" y2="480" stroke="${INK}" stroke-width="10"/><circle cx="620" cy="150" r="14" fill="#FF8A1F" stroke="${INK}" stroke-width="5"/>`;
      for (const sg of [-1, 1]) {
        const bx = 620 + sg * 110 * Math.sin(swing), by = 150 + 120 * Math.cos(swing);
        s += `<line x1="620" y1="150" x2="${bx}" y2="${by}" stroke="${INK}" stroke-width="7"/><circle cx="${bx}" cy="${by}" r="${26 * depth}" fill="${lg('#8FD3FF', '#2F6FD9')}" stroke="${INK}" stroke-width="5"/>`;
      }
      s += `<rect x="596" y="${200 + 70 * swing}" width="48" height="34" rx="8" fill="#5B6470" stroke="${INK}" stroke-width="5"/>`;
      s += elRope(1050, 120, 1050, 500, -t * (m === 'trip' ? 160 : 80));
      const ph = (t * 0.8) % 1, jaw = m === 'trip' && ph > 0.5 ? 1 : 0;
      s += `<rect x="${1000 - 20 * jaw}" y="280" width="34" height="44" rx="6" fill="#E0464E" stroke="${INK}" stroke-width="5"/><rect x="${1066 + 20 * jaw}" y="280" width="34" height="44" rx="6" fill="#E0464E" stroke="${INK}" stroke-width="5"/>`;
      if (jaw) s += `<circle cx="1050" cy="302" r="${30 + 20 * ((t * 2) % 1)}" fill="none" stroke="#E0464E" stroke-width="5" opacity="${1 - ((t * 2) % 1)}"/>`;
      s += `<path d="M270,300 A90,90 0 0 1 430,300" fill="none" stroke="#7A828C" stroke-width="10"/>`;
      s += `<line x1="350" y1="300" x2="${350 + 70 * Math.cos(Math.PI + swing)}" y2="${300 + 70 * Math.sin(Math.PI + swing)}" stroke="#E0464E" stroke-width="8"/>`;
      s += lab(350, 140, p.a || 'spinning weights', seg(tl, 1, 1.5)) + lab(1350, 480, p.b || 'governor rope', seg(tl, 1.2, 1.7));
      return out(p, s, tl, L, 'lab');
    },
  };
  // Rail-gripping safety jaws: ride rolls freely, grab clamps the guide rail.
  T.el_safety = {
    custom: true,
    desc: 'Elevator: rail-gripping safety jaws; mode ride rolls freely, mode grab clamps the guide rail.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'ride', k = m === 'grab' ? eb(seg(tl, 0.7, 1.3)) : 0;
      const carY = m === 'ride' ? 260 + 50 * Math.sin(t * 0.5) : 280;
      const shake = m === 'grab' ? 3 * Math.sin(t * 25) * (1 - k) : 0;
      const gap = 30 - 26 * k + (k > 0.9 ? 1.5 * Math.sin(t * 18) : 0);
      let s = `<rect x="${870 + shake}" y="100" width="20" height="430" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="5"/>`;
      s += `<rect x="${820 + shake}" y="100" width="120" height="18" fill="#7A828C" stroke="${INK}" stroke-width="5"/>`;
      s += `<rect x="700" y="${carY}" width="360" height="150" rx="12" fill="none" stroke="${INK}" stroke-width="8"/>`;
      s += `<path d="M${860 - gap},${carY + 40} l-34,16 l0,40 l34,16 Z" fill="#E0464E" stroke="${INK}" stroke-width="6"/>`;
      s += `<path d="M${900 + gap},${carY + 40} l34,16 l0,40 l-34,16 Z" fill="#E0464E" stroke="${INK}" stroke-width="6"/>`;
      if (k > 0.9) s += `<circle cx="880" cy="${carY + 75}" r="${40 + 24 * ((t * 1.5) % 1)}" fill="none" stroke="#FF8A1F" stroke-width="6" opacity="${1 - ((t * 1.5) % 1)}"/>`;
      s += lab(420, 150, p.a || 'steel jaws', seg(tl, 1, 1.5)) + lab(1350, 470, p.b || 'guide rail', seg(tl, 1.2, 1.7));
      return out(p, s, tl, L, 'lab');
    },
  };
  // Fail-safe spring brake: on holds pads open with magnets, off clamps them shut.
  T.el_brake = {
    custom: true,
    desc: 'Elevator: fail-safe spring brake on the motor shaft; mode on holds pads open with magnets, mode off clamps shut.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'on', on = m === 'on';
      const gap = on ? 26 + 4 * Math.sin(t * 2) : 2 * Math.abs(Math.sin(t * 3));
      let s = `<line x1="880" y1="300" x2="1120" y2="300" stroke="${INK}" stroke-width="10"/><rect x="1120" y="240" width="200" height="120" rx="12" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="6"/>`;
      s += `<g transform="translate(760 300) rotate(${on ? t * 70 : 0})"><circle r="120" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="7"/>`;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        s += `<line x1="${30 * Math.cos(a)}" y1="${30 * Math.sin(a)}" x2="${105 * Math.cos(a)}" y2="${105 * Math.sin(a)}" stroke="${INK}" stroke-width="6"/>`;
      }
      s += `</g>`;
      s += `<rect x="${610 - gap}" y="240" width="30" height="120" rx="6" fill="#E0464E" stroke="${INK}" stroke-width="6"/><rect x="${880 + gap}" y="240" width="30" height="120" rx="6" fill="#E0464E" stroke="${INK}" stroke-width="6"/>`;
      s += elSpring(400, 300, 610 - gap, 300, 6) + elSpring(1110, 300, 910 + gap, 300, 6);
      const glow = on ? 0.5 + 0.5 * Math.sin(t * 3) : 0.12;
      s += `<rect x="700" y="120" width="120" height="46" rx="10" fill="#2F6FD9" stroke="${INK}" stroke-width="5" opacity="${glow}"/><rect x="700" y="434" width="120" height="46" rx="10" fill="#2F6FD9" stroke="${INK}" stroke-width="5" opacity="${glow}"/>`;
      if (!on) s += `<circle cx="760" cy="300" r="${130 + 16 * ((t * 1.5) % 1)}" fill="none" stroke="#E0464E" stroke-width="5" opacity="${0.8 * (1 - ((t * 1.5) % 1))}"/>`;
      s += lab(380, 130, p.a || 'springs push', seg(tl, 1, 1.5)) + lab(1180, 480, p.b || 'brake pads', seg(tl, 1.2, 1.7));
      return out(p, s, tl, L, 'lab');
    },
  };
  // Otis safety demo: cut cycles the rope-cut and catch, bow tips the hat, catch zooms in.
  T.el_demo = {
    custom: true,
    desc: 'Elevator: Otis safety demo; mode cut cycles rope-cut and catch, bow tips the hat, catch zooms the spring and pawl.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'cut', ph = (t * 0.3) % 1;
      const cut = m === 'cut' && ph > 0.5;
      const drop = m === 'cut' ? (ph > 0.5 ? Math.min(60, (ph - 0.5) * 600) : 0) : 60;
      const platY = 300 + drop, caught = m !== 'cut' || ph > 0.62;
      let s = `<rect x="640" y="100" width="26" height="430" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="5"/><rect x="1094" y="100" width="26" height="430" fill="${lg('#C9CFD8', '#7A828C')}" stroke="${INK}" stroke-width="5"/>`;
      for (let i = 0; i < 12; i++) {
        const y = 140 + i * 32;
        s += `<path d="M666,${y} l16,8 l-16,8 Z" fill="#5B6470"/><path d="M1094,${y} l-16,8 l16,8 Z" fill="#5B6470"/>`;
      }
      if (!cut) s += elRope(880, 90, 880, platY, -t * 40);
      else s += elRope(880, 90, 880, 200, 0) + `<path d="M872,200 l16,14 M888,200 l-16,14" stroke="#E0464E" stroke-width="6"/>`;
      s += `<rect x="680" y="${platY}" width="400" height="30" rx="8" fill="${lg('#FFD9A0', '#F2A65A')}" stroke="${INK}" stroke-width="7"/>`;
      if (caught) s += `<path d="M680,${platY + 6} l-20,10 l20,10 Z" fill="#E0464E" stroke="${INK}" stroke-width="4"/><path d="M1080,${platY + 6} l20,10 l-20,10 Z" fill="#E0464E" stroke="${INK}" stroke-width="4"/>`;
      const hat = m === 'bow' ? 18 * Math.sin(t * 2) : 0;
      s += elPerson(880, platY - 6, 1.1, '#5B6470');
      s += `<g transform="translate(880 ${platY - 62}) rotate(${hat})"><rect x="-26" y="-10" width="52" height="12" rx="4" fill="${INK}"/><rect x="-16" y="-30" width="32" height="22" fill="${INK}"/></g>`;
      const axe = m === 'cut' ? (ph < 0.4 ? -0.5 + ph : ph < 0.5 ? 0.9 : 0.2) : 0.2;
      s += `<g transform="translate(1120 210) rotate(${axe * 60})"><line x1="0" y1="0" x2="90" y2="0" stroke="#8A5A2B" stroke-width="9"/><path d="M90,-16 l26,16 l-26,16 Z" fill="#9AA3AE" stroke="${INK}" stroke-width="4"/></g>`;
      for (let i = 0; i < 9; i++) s += `<circle cx="${700 + i * 45}" cy="${512 + 3 * Math.sin(t * 2 + i)}" r="13" fill="#B9A99A" stroke="${INK}" stroke-width="4"/>`;
      if (m === 'catch') {
        const e = 0.5 + 0.5 * Math.sin(t * 2);
        s += `<circle cx="1350" cy="300" r="110" fill="#FFF" stroke="${INK}" stroke-width="6"/>`;
        s += `<path d="M1290,320 Q1350,${280 - 30 * e} 1410,320" fill="none" stroke="#E0464E" stroke-width="9"/>`;
        s += `<path d="M1350,${330 - 20 * e} l-18,26 l36,0 Z" fill="#5B6470" stroke="${INK}" stroke-width="4"/>`;
      }
      const bk = m === 'cut' ? seg(ph, 0.62, 0.78) : seg(tl, 0.8, 1.3);
      s += lab(880, 140, p.a || 'all safe', bk, '#2F8F4E') + lab(1350, 480, p.b || 'pawls catch', seg(tl, 1.2, 1.7));
      return out(p, s, tl, L, 'city');
    },
  };
  // Stacked safety layers with a scanning highlight that cycles through the rows.
  T.el_layers = {
    custom: true,
    desc: 'Elevator: stacked safety layers with a scanning highlight that cycles through the rows.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', text_list: 'text_list' },
    draw(p, tl, d, t, L) {
      const items = (p.text_list && p.text_list.length ? p.text_list : ['ROPES', 'BRAKE', 'GOVERNOR', 'SAFETIES']).slice(0, 4);
      const act = Math.floor(t * 1.1) % items.length;
      let s = '';
      for (let i = 0; i < items.length; i++) {
        const y = 120 + i * 120, on = i === act, sc = on ? 1 + 0.08 * Math.sin(t * 4) : 1;
        s += `<rect x="400" y="${y - 46}" width="980" height="92" rx="18" fill="${on ? '#FFF3DC' : '#FFFFFF'}" stroke="${on ? '#FF8A1F' : '#C9CFD8'}" stroke-width="${on ? 6 : 4}" opacity="${on ? 0.95 : 0.7}"/>`;
        s += elShield(520, y, sc, on ? '#5FBF6B' : '#9AA3AE');
        s += `<path d="M508,${y} l10,12 l20,-24" fill="none" stroke="#FFF" stroke-width="6" opacity="${seg(tl, 0.3 + i * 0.25, 0.6 + i * 0.25)}"/>`;
        s += lab(950, y, items[i], seg(tl, 0.3 + i * 0.2, 0.7 + i * 0.2), INK, 32);
      }
      return out(p, s, tl, L, 'lab');
    },
  };
  // Car at a floor: call pulses the button, open slides the doors apart and shut.
  T.el_doors = {
    custom: true,
    desc: 'Elevator: car at a floor; mode call pulses the button, mode open slides the doors apart and shut.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', mode: 'text', a: 'text', b: 'text' },
    draw(p, tl, d, t, L) {
      const m = p.mode || 'open', cyc = (t * 0.4) % 1;
      const open = m === 'open' ? (cyc < 0.5 ? eio(cyc * 2) : eio((1 - cyc) * 2)) : 0;
      let s = `<line x1="300" y1="470" x2="1460" y2="470" stroke="${INK}" stroke-width="8"/><rect x="640" y="160" width="480" height="310" rx="12" fill="#FFF3DC" stroke="${INK}" stroke-width="8"/>`;
      s += `<rect x="660" y="180" width="440" height="270" fill="#FFE9C4"/>`;
      s += `<rect x="${640 - 200 * open}" y="180" width="240" height="270" fill="${lg('#C9CFD8', '#9AA3AE')}" stroke="${INK}" stroke-width="6"/>`;
      s += `<rect x="${880 + 200 * open}" y="180" width="240" height="270" fill="${lg('#C9CFD8', '#9AA3AE')}" stroke="${INK}" stroke-width="6"/>`;
      s += `<rect x="1250" y="240" width="70" height="120" rx="12" fill="#5B6470" stroke="${INK}" stroke-width="6"/><circle cx="1285" cy="280" r="${14 + 4 * Math.sin(t * 3)}" fill="#FF8A1F" stroke="${INK}" stroke-width="4"/>`;
      const up = Math.sin(t * 1.5) > 0;
      s += `<path d="M880,130 ${up ? 'l-20,24 l40,0' : 'l-20,-24 l40,0'} Z" fill="#2F6FD9" stroke="${INK}" stroke-width="4"/>`;
      s += lab(420, 140, p.a || 'your floor', seg(tl, 1, 1.5)) + lab(1350, 480, p.b || 'controller', seg(tl, 1.2, 1.7));
      return out(p, s, tl, L, 'city');
    },
  };
})(MK);
