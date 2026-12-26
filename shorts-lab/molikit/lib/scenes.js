// Scene templates. Each one is filled from JSON (see SCHEMA) and works for any topic:
// every picture comes from MK.obj (native drawings + Fluent Emoji stickers) and MK.BG.
// A template returns {bg, stage, over}: bg fills the frame, stage is drawn on the 1080x860 stage
// (floor at y=700) and placed by the layout, over is in screen coordinates (titles, Moli).
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, bob, obj, rnd, esc } = MK;
  const mood2 = (p, tl, d, def = ['smile', 'wow']) => { const m = p.mood || def; return Array.isArray(m) ? (tl < d * 0.5 ? m[0] : m[m.length - 1]) : m; };
  const floorShadow = (x, w) => `<ellipse cx="${x}" cy="692" rx="${w}" ry="${w * 0.12}" fill="#3A1F14" opacity="0.18"/>`;
  const stand = (p, x, w) => p.bg === 'kitchen' ? board(x, w) : floorShadow(x, w * 0.42);
  function board(cx, w = 780) {
    const x = cx - w / 2, y = 610;
    return `<g filter="url(#shadow)"><rect x="${x}" y="${y + 20}" width="${w}" height="110" rx="55" fill="#B97A47"/><rect x="${x}" y="${y}" width="${w}" height="104" rx="52" fill="${MK.lg('#F3CE9F', '#DDA972')}" stroke="#9A5F33" stroke-width="6"/><ellipse cx="${x + 150}" cy="${y + 40}" rx="70" ry="10" fill="#FFF" opacity="0.35"/></g>`;
  }
  const moliAt = (L, t, o) => MK.moli(L.moli.x, L.moli.y, L.moli.s, t, o);

  const T = {};
  // ---------------------------------------------------------------- hook
  T.hook = {
    desc: 'Opening. The topic object (hero) reacts, the big question appears, Moli wonders.',
    fields: { bg: 'bg', hero: 'object', mood: 'moods', title: 'lines' },
    draw(p, tl, d, t, L) {
      if (L.name === 'short') {   // first second matters: everything already on screen at t=0, dark, big moving hero, no mascot
        const sw = 6 * Math.sin(t * 2.2), sc = 1 + 0.06 * Math.sin(t * 3.1);
        const st = `<ellipse cx="540" cy="${700 + 8 * Math.sin(t * 3.1)}" rx="${250 * sc}" ry="34" fill="#000" opacity="0.35"/><g transform="translate(540 ${430 + 14 * Math.sin(t * 2.6)}) rotate(${sw}) scale(${sc}) translate(-540 -430)">` + obj(p.hero, 540, 430, 700, { t, mood: 'wow', look: [0, -6] }) + '</g>';
        return { stage: st, over: MK.title(L, p.title, 1) };
      }
      let st = stand(p, 540, 640) + obj(p.hero, 540, 410, 470, { t, mood: mood2(p, tl, d, ['smile', 'wow']), look: [0, -6] });
      st += MK.qmarks(t, [[880, 200, 100], [900, 460, 80], [140, 150, 70]].map(([x, y, z], i) => [x, y, z * eb(seg(tl, 0.4 + i * 0.15, 0.8 + i * 0.15))]));
      const over = moliAt(L, t, { k: seg(tl, 0.15, 0.7), look: [10, -14], tilt: -6, bubble: seg(tl, 0.9, 1.3), bubbleX: 70, bubbleY: -290 })
        + MK.title(L, p.title, seg(tl, 0, 0.35));
      return { stage: st, over };
    },
  };
  // ---------------------------------------------------------------- inside
  T.inside = {
    desc: 'Zoom inside something: one or two groups of particles (molecules, cells, germs) inside a container. apart=true shows a wall that keeps them apart.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', groups: 'groups', apart: 'bool' },
    draw(p, tl, d, t, L) {
      let st = `<g filter="url(#shadow)"><rect x="110" y="40" width="860" height="610" rx="110" fill="${MK.rg('#FFFDF5', '#FFF8E8', '#FBEFCB', 0.45, 0.4)}" stroke="#E0A93A" stroke-width="14"/></g>`;
      const G = (p.groups || []).slice(0, 2);
      const two = G.length > 1;
      if (two && p.apart) st += `<rect x="532" y="60" width="16" height="570" rx="8" fill="#E0A93A" opacity="0.85"/>
        <g transform="translate(540 ${330 + bob(t, 4, 2)})" filter="url(#soft)"><rect x="-30" y="-18" width="60" height="48" rx="10" fill="#FFC93C" stroke="${INK}" stroke-width="6"/><path d="M-18,-18 v-14 a18,18 0 0 1 36,0 v14" fill="none" stroke="${INK}" stroke-width="7"/></g>`;
      G.forEach((g, gi) => {
        const n = clamp(g.count || 4, 1, 8), x0 = two ? (gi ? 590 : 160) : 200, w = two ? 330 : 680;
        const start = two ? (gi ? d * 0.5 : 0.3) : 0.3;
        for (let i = 0; i < n; i++) {
          const k = eb(seg(tl, start + i * 0.15, start + 0.4 + i * 0.15));
          if (k <= 0) continue;
          const cols = two ? 2 : 4, rows = Math.ceil(n / cols), cw = (w - 40) / cols, rh = 380 / Math.max(rows, 2);
          const x = x0 + 20 + cw * (i % cols + 0.5) + (rnd(i + gi * 9) - 0.5) * cw * 0.35, y = 150 + rh * (Math.floor(i / cols) + 0.5) + (rnd(i * 3 + gi) - 0.5) * rh * 0.3;
          // particles wander and jostle (molecules are never still), within their own cell of the grid
          const wx = 0.32 * cw * Math.sin(t * (1.1 + 0.13 * i) + i * 1.7 + gi), wy = 0.3 * rh * Math.cos(t * (0.9 + 0.11 * i) + i * 2.3);
          st += `<g transform="translate(${x + wx} ${y + wy}) rotate(${10 * Math.sin(t * 1.5 + i)}) scale(${k})">${obj(g.object, 0, 0, n > 5 ? 95 : 120, { t, ph: i, mood: g.mood || 'smile' })}</g>`;
        }
        const lk = seg(tl, start + 0.3, start + 0.7);
        if (lk > 0 && g.label) { const w2 = 60 + g.label.length * 17; st += `<g filter="url(#soft)" opacity="${lk}"><rect x="${x0 + w / 2 - w2 / 2}" y="560" width="${w2}" height="58" rx="29" fill="#FFF" stroke="${INK}" stroke-width="5"/><text x="${x0 + w / 2}" y="600" text-anchor="middle" font-weight="800" font-size="30" fill="${INK}" data-k="label">${esc(g.label)}</text></g>`; }
      });
      return { bg: 'micro', stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };
  // ---------------------------------------------------------------- action
  const MOVES = {
    chop: (tl, t) => { const k = tl > 0.25 ? Math.abs(Math.sin(tl * 2.4 * Math.PI)) : 0; return { x: lerp(820, 800, k), y: lerp(250, 470, k), r: -28 + 12 * k, hit: k > 0.8 }; },
    pour: (tl, t) => ({ x: 640, y: 90 + bob(t, 6, 2), r: -35 + 10 * Math.sin(t * 2), drops: true }),
    heat: (tl, t) => ({ x: 540, y: 690, r: 0, under: true, flicker: true }),
    tap: (tl, t) => { const k = Math.max(0, Math.sin(tl * 5)); return { x: 760, y: lerp(260, 330, k), r: -20, hit: k > 0.9 }; },
    orbit: (tl, t) => ({ x: 540 + 330 * Math.cos(t * 1.6), y: 380 + 150 * Math.sin(t * 1.6), r: 0 }),
    shake: (tl, t) => ({ x: 820, y: 300 + bob(t, 20, 9), r: 18 * Math.sin(t * 9) }),
  };
  T.action = {
    desc: 'Something happens to the hero: a tool (any object) moves (chop, pour, heat, tap, orbit, shake) and the effect object bursts out.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', hero: 'object', mood: 'moods', tool: 'object', move: 'move', effect: 'object', effect_label: 'text' },
    draw(p, tl, d, t, L) {
      const m = (MOVES[p.move] || MOVES.chop)(tl, t);
      const shake = p.move === 'shake' ? 8 * Math.sin(t * 30) : 0;
      let st = stand(p, 470, 600) + obj(p.hero, 470 + shake, 430, 420, { t, mood: mood2(p, tl, d, ['worried', 'wow']), look: [12, -10] });
      const toolSize = MK.NATIVE[p.tool] && MK.NATIVE[p.tool].w ? 480 : 220;
      const tool = obj(p.tool, m.x, m.y, toolSize, { t, rot: m.r, face: false, wobble: false });
      st = m.under ? tool + st : st + tool;
      if (m.flicker) st += `<g opacity="${0.5 + 0.5 * Math.abs(Math.sin(t * 9))}">${[0, 1, 2].map(i => `<path d="M${430 + i * 90},${600 - 20 * Math.sin(t * 6 + i)} q-20,-60 0,-120" fill="none" stroke="#FF8A1F" stroke-width="10" stroke-linecap="round" opacity="0.6"/>`).join('')}</g>`;
      if (m.drops) for (let i = 0; i < 6; i++) { const k = (tl * 1.3 + i / 6) % 1; st += `<path transform="translate(${560 + (i % 3) * 30} ${170 + 300 * k})" d="M0,-22 c-12,16 -12,30 0,34 c12,-4 12,-18 0,-34z" fill="#8FD3FF" stroke="#1F7CC4" stroke-width="4" opacity="${1 - k}"/>`; }
      if (m.hit) st += `<g fill="none" stroke="#FFF" stroke-width="10" stroke-linecap="round" opacity="0.9"><path d="M960,200 C990,280 980,380 940,460"/></g>`;
      for (let i = 0; i < 8; i++) {
        const k = seg(tl, 0.5 + i * 0.12, 1.6 + i * 0.12);
        if (k > 0 && k < 1) st += `<circle cx="${640 + Math.cos(i * 2.3) * 220 * k}" cy="${420 - 260 * k + 300 * k * k}" r="${10 - 5 * k}" fill="#FFF" stroke="${INK}" stroke-width="3" opacity="${1 - k}"/>`;
      }
      if (p.effect) {
        const gk = seg(tl, 0.9, 2.0);
        if (gk > 0) {
          st += obj(p.effect, 790, 130 - 60 * gk, 200 * eb(gk), { t, ph: 1, mood: 'sly', label: tl > 1.4 ? p.effect_label : '' });
          st += obj(p.effect, 950, 40 - 30 * gk, 130 * eb(seg(tl, 1.3, 2.3)), { t, ph: 2, mood: 'sly' });
        }
      }
      st += MK.sparkle(150, 160, 1, t, 0) + MK.sparkle(110, 420, 0.7, t, 2);
      return { stage: st, over: MK.title(L, p.title, seg(tl, 0.15, 0.5)) };
    },
  };
  // ---------------------------------------------------------------- process
  T.process = {
    desc: 'A chain of change: step objects turn into each other (2-3 steps), optional helper objects (enzymes, heat...) cause each change, optional number/year counter.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', steps: 'items', helpers: 'items', counter: 'counter' },
    draw(p, tl, d, t, L) {
      const S = (p.steps || []).slice(0, 3), H = p.helpers || [];
      const n = S.length, xs = n === 3 ? [180, 540, 900] : [270, 810];
      let st = `<g filter="url(#shadow)"><rect x="40" y="40" width="1000" height="580" rx="110" fill="${MK.rg('#FFFDF5', '#FFF8E8', '#FBEFCB', 0.45, 0.4)}" stroke="#E0A93A" stroke-width="14"/></g>`;
      const step = i => (d - 0.6) * (i / Math.max(1, n - 1)) * 0.75 + 0.3;
      S.forEach((s, i) => {
        const k = eb(seg(tl, step(i), step(i) + 0.5));
        if (k <= 0) return;
        st += `<g transform="translate(${xs[i]} ${280 + bob(t, 6, 2, i)}) scale(${k})">${obj(s.object, 0, 0, 170, { t, ph: i, mood: s.mood || (i === n - 1 ? 'sly' : 'smile'), label: s.label })}</g>`;
        if (i > 0) {
          st += MK.arrow(xs[i - 1] + 105, 280, xs[i] - 110, 280, seg(tl, step(i) - 0.5, step(i)));
          const h = H[i - 1];
          if (h) { const lunge = Math.sin(Math.PI * seg(tl, step(i) - 0.6, step(i) + 0.2)) * 80; st += obj(h.object, (xs[i - 1] + xs[i]) / 2, 470 - lunge, 120, { t, ph: i + 3, mood: 'happy', label: h.label }); }
          const pop = seg(tl, step(i), step(i) + 0.6);
          if (pop > 0 && pop < 1) for (let j = 0; j < 6; j++) st += MK.sparkle(xs[i] + Math.cos(j) * 120 * eo(pop), 280 + Math.sin(j) * 120 * eo(pop), 1.1 * (1 - pop), t, j);
        }
      });
      if (n) for (let j = 0; j < 3; j++) {   // the last product keeps coming out
        const k = seg(tl, step(n - 1) + 0.6 + j * 0.5, step(n - 1) + 2.6 + j * 0.5);
        if (k > 0 && k < 1) st += `<g opacity="${1 - k}">${obj(S[n - 1].object, xs[n - 1] + (j - 1) * 60, 200 - 220 * k, 80, { t, ph: j + 5, mood: 'sly' })}</g>`;
      }
      let over = MK.title(L, p.title, seg(tl, 0.1, 0.45));
      if (p.counter) { const c = p.counter, [x, y] = MK.toScreen(L, 540, 690); st += MK.counter(540, 660, 480, c.label, c.from, c.to, seg(tl, d * 0.35, d * 0.35 + 1.4), c.unit || ''); }
      return { bg: p.bg || 'micro', stage: st, over };
    },
  };
  // ---------------------------------------------------------------- question
  T.question = {
    desc: 'Mid-video second question that opens the next half. Big object, Moli asks.',
    fields: { bg: 'bg', title: 'lines', object: 'object' },
    draw(p, tl, d, t, L) {
      let st = `<circle cx="540" cy="360" r="${300 + 20 * Math.sin(t * 3)}" fill="url(#burst)"/>` + `<g transform="rotate(${7 * Math.sin(t * 2.1)} 540 360) translate(${20 * Math.sin(t * 2.9 + 1)} ${16 * Math.sin(t * 1.7)})">` + obj(p.object, 540, 360, 380 * eb(seg(tl, 0, 0.35)), { t, mood: 'sly' }) + '</g>';
      st += MK.qmarks(t, [[110, 230, 130], [900, 180, 110]]);
      const over = moliAt(L, t, { k: seg(tl, 0.05, 0.6), look: [0, -16], tilt: 8, brow: 6, bubble: seg(tl, 0.5, 0.9), bubbleX: 70, bubbleY: -290 })
        + MK.title(L, p.title, seg(tl, 0, 0.3), { grad: 'titleQ' });
      return { bg: p.bg || 'sky', stage: st, over };
    },
  };
  // ---------------------------------------------------------------- journey
  T.journey = {
    desc: 'Travel / spread: copies of the traveler move from the source object to the target object while a timer or counter runs.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', from: 'object', traveler: 'object', to: 'object', timer: 'timer' },
    draw(p, tl, d, t, L) {
      let st = stand(p, 300, 420) + obj(p.from, 300, 520, 300, { t, mood: 'worried', look: [14, -18] });
      if (p.to) st += obj(p.to, 860, 140, 220, { t, ph: 2, mood: tl > d * 0.6 ? 'cry' : 'worried', look: [-14, 10] });
      for (let i = 0; i < 6; i++) {
        const k = ((tl / d) * 1.2 + i / 6) % 1;
        const x = lerp(380, 820, k) + Math.sin(k * 6 + i) * 50, y = lerp(470, 160, k) + Math.cos(k * 5 + i) * 30;
        st += `<g opacity="${clamp(k * 5) * clamp((1 - k) * 4)}">${obj(p.traveler, x, y, 110 + 30 * (i % 3) * 0.5, { t, ph: i, mood: 'sly' })}</g>`;
      }
      const tm = p.timer || {};
      if (tm.type === 'stopwatch') {
        const sec = Math.min(tm.to, tm.to * eo(seg(tl, 0.3, d * 0.7)));
        st += MK.card(40, 30, 260, 250) + MK.stopwatch(170, 140, 76, sec, tm.max || 60) + `<text x="170" y="262" text-anchor="middle" font-weight="900" font-size="38" fill="${INK}" data-k="widget">${Math.round(sec)} ${esc(tm.unit || 'sec')}</text>`;
      } else if (tm.to !== undefined) st += MK.counter(200, 40, 330, tm.label || '', tm.from || 0, tm.to, seg(tl, 0.3, d * 0.7), tm.unit || '');
      if (tm.badge) st += MK.badgeText(200, tm.type === 'stopwatch' ? 20 : 230, tm.badge, seg(tl, d * 0.7, d * 0.7 + 0.4));
      return { stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };
  // ---------------------------------------------------------------- reaction (the body or a thing reacts)
  T.reaction = {
    desc: 'A big body part or object reacts to what arrives: reaction tears, zap (nerves), sweat, glow, shiver, sparkle.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', part: 'object', incoming: 'object', reaction: 'reaction', mood: 'moods' },
    draw(p, tl, d, t, L) {
      const r = p.reaction || 'zap', wash = seg(tl, d * 0.5, d * 0.95);
      const shiver = r === 'shiver' ? 6 * Math.sin(t * 40) : 0;
      let st = `<circle cx="540" cy="370" r="${330 + 10 * Math.sin(t * 2)}" fill="url(#burst)"/>` + obj(p.part, 540 + shiver, 370, 520, { t, mood: mood2(p, tl, d, { tears: ['worried', 'cry'], zap: ['worried', 'wow'], sweat: ['smile', 'worried'], glow: ['smile', 'happy'], sparkle: ['wow', 'happy'], shiver: ['worried', 'worried'] }[r] || ['worried', 'wow']) });
      for (let i = 0; i < 3; i++) {
        const k = seg(tl, i * 0.25, 1.0 + i * 0.25);
        st += `<g opacity="${1 - wash}">${obj(p.incoming, lerp(1150, 820 - i * 40, eo(k)), 130 + i * 150 + eio(wash) * 400, 120, { t, ph: i, mood: 'sly' })}</g>`;
      }
      const z = seg(tl, 0.3, 1.0);
      if (r === 'zap' && z > 0) for (let i = 0; i < 4; i++) st += `<path d="M${200 + i * 230},${80 + (i % 2) * 40} l30,-50 l-25,0 l35,-60" fill="none" stroke="#FFC93C" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="${(Math.sin(t * 20 + i) > 0 ? 1 : 0.4) * z}"/>`;
      if (r === 'tears' || r === 'sweat') for (let j = 0; j < 5; j++) {
        const k = (tl * 0.9 + j * 0.21) % 1;
        if (tl > d * 0.35) st += `<path transform="translate(${360 + j * 90} ${430 + 260 * k * k})" d="M0,-30 c-17,24 -17,42 0,46 c17,-4 17,-22 0,-46z" fill="${MK.lg('#BFE8FF', '#3FA8F0')}" stroke="#1F7CC4" stroke-width="4" opacity="${1 - k}"/>`;
      }
      if (r === 'glow' || r === 'sparkle') for (let j = 0; j < 7; j++) st += MK.sparkle(540 + 300 * Math.cos(j + t * 0.6), 370 + 260 * Math.sin(j + t * 0.6), 1.4, t, j);
      return { bg: p.bg || 'body', stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };
  // ---------------------------------------------------------------- compare
  T.compare = {
    desc: 'Two options side by side with numbers that count up; good one gets a check, bad one a cross. Optional note card below for a myth or twist.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', left: 'side', right: 'side', note: 'note' },
    draw(p, tl, d, t, L) {
      let st = '';
      [p.left, p.right].forEach((s, i) => {
        if (!s) return;
        const x = i ? 570 : 110, cx = x + 200;
        st += MK.card(x, 0, 400, 470);
        st += `<text x="${cx}" y="70" text-anchor="middle" font-weight="800" font-size="34" fill="${INK}" data-k="label">${esc(s.label || '')}</text>`;
        st += obj(s.object, cx, 220 + bob(t, 10, 2.6, i * 2), 240, { t, ph: i, mood: s.good ? 'happy' : 'worried' });
        // a swarm that grows with the value (droplets, germs...), so the bigger number is also visible
        const vals = [p.left, p.right].map(q => Math.abs(Number(q && q.value) || 0)), vmax = Math.max(1, ...vals);
        const cnt = vals[0] + vals[1] > 0 ? Math.round(2 + 14 * (vals[i] / vmax) * eo(seg(tl, d * 0.2, d * 0.6))) : 0;
        for (let j = 0; j < cnt; j++) {
          const px = x + 40 + rnd(j * 7 + i) * 320, py = 300 + rnd(j * 3 + i * 5) * 60 + bob(t, 12, 3 + rnd(j) * 2, j);
          st += s.particle ? obj(s.particle, px, py, 46, { t, ph: j, face: false })
            : `<circle cx="${px}" cy="${py}" r="${8 + (j % 3) * 3}" fill="${MK.lg('#BFE8FF', '#3FA8F0')}" stroke="#1F7CC4" stroke-width="3"/>`;
        }
        const k = seg(tl, d * (0.2 + 0.1 * i), d * 0.6);
        if (s.value !== undefined && s.value !== '') {
          const dec = (String(s.value).split('.')[1] || '').length;
          const v = isNaN(Number(s.value)) ? s.value : MK.num(lerp(Math.min(1, Number(s.value)), Number(s.value), eo(k)), dec);
          const vt = `${v}${MK.unitSep(s.unit)}${s.unit || ''}`, vfs = Math.min(64, Math.floor(64 * 360 / Math.max(1, MK.textW(vt, 64))));
          st += `<text x="${cx}" y="420" text-anchor="middle" font-weight="900" font-size="${vfs}" fill="${s.good ? '#2FA36B' : '#E0464E'}" data-k="widget">${esc(vt)}</text>`;
        }
        if (tl > d * (0.2 + 0.05 * i)) st += `<g transform="translate(${x + 360} 40) scale(${eb(seg(tl, d * (0.2 + 0.05 * i), d * (0.2 + 0.05 * i) + 0.4))})"><circle r="34" fill="${s.good ? '#2FA36B' : '#E0464E'}"/>${s.good ? `<path d="M-14,0 l9,10 l18,-20" fill="none" stroke="#FFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M-12,-12 l24,24 M12,-12 l-24,24" stroke="#FFF" stroke-width="8" stroke-linecap="round"/>`}</g>`;
      });
      const n = p.note, ck = eb(seg(tl, d * 0.65, d * 0.65 + 0.5));
      if (n && ck > 0) st += `<g transform="translate(540 600) scale(${ck})">${MK.card(-320, -80, 640, 150)}${obj(n.object, -235, -5, 100, { t, mood: 'worried' })}
        <text x="60" y="-10" text-anchor="middle" font-weight="900" font-size="34" fill="${INK}" data-k="widget">${esc(n.text || '')}</text>
        <text x="60" y="34" text-anchor="middle" font-weight="800" font-size="27" fill="#E0464E" data-k="widget">${esc(n.sub || '')}</text></g>`;
      return { stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };
  // ---------------------------------------------------------------- number
  T.number = {
    desc: 'One big number that counts up next to the hero (amounts, distances, speeds, years).',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', hero: 'object', from: 'num', value: 'num', unit: 'text', label: 'text', mood: 'moods' },
    draw(p, tl, d, t, L) {
      const k = seg(tl, 0.4, d * 0.6);
      const dec = (String(p.value).split('.')[1] || '').length;
      const v = MK.num(lerp(Number(p.from || 0), Number(p.value), eo(k)), dec);
      let st = stand(p, 300, 380) + obj(p.hero, 300 + 14 * Math.sin(t * 1.5), 450 - Math.abs(22 * Math.sin(t * 2.4)), 360, { t, rot: 5 * Math.sin(t * 1.8), mood: mood2(p, tl, d, ['smile', 'wow']) });
      st += `<circle cx="790" cy="350" r="${250 + 14 * Math.sin(t * 3)}" fill="url(#burst)" opacity="0.7"/>`;
      st += MK.card(560, 170, 460, 360) + `<text x="790" y="250" text-anchor="middle" font-weight="800" font-size="32" fill="#7A6A60" data-k="widget">${esc(p.label || '')}</text>
        <text x="790" y="390" text-anchor="middle" font-weight="900" font-size="${MK.textW(v, 120) > 400 ? Math.floor(120 * 400 / MK.textW(v, 120)) : 120}" fill="#FF8A1F" stroke="${INK}" stroke-width="10" paint-order="stroke" data-k="widget">${esc(v)}</text>
        <text x="790" y="490" text-anchor="middle" font-weight="900" font-size="42" fill="${INK}" data-k="widget">${esc(p.unit || '')}</text>`;
      if (k >= 1) st += MK.sparkle(1000, 170, 1.3, t, 0) + MK.sparkle(580, 520, 1, t, 2);
      return { stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };
  // ---------------------------------------------------------------- outro
  T.outro = {
    desc: 'Ending: hero is happy, closing question to the viewer, Moli smiles, then the Molipedia SUBSCRIBE card with the bell.',
    fields: { bg: 'bg', hero: 'object', title: 'lines' },
    draw(p, tl, d, t, L, tail) {
      const voice = d - tail;
      let st = stand(p, 540, 640) + obj(p.hero, 540, 410, 470, { t, mood: 'happy' });
      st += MK.sparkle(160, 100, 1.2, t, 0) + MK.sparkle(900, 200, 1, t, 1) + MK.sparkle(880, 20, 0.8, t, 2);
      let over = MK.title(L, p.title, seg(tl, voice * 0.45, voice * 0.45 + 0.35))
        + moliAt(L, t, { k: seg(tl, voice * 0.3, voice * 0.3 + 0.6), look: [16, -4], tilt: -8, mouth: 'smile', bubble: seg(tl, voice * 0.5, voice * 0.5 + 0.4), bubbleX: 70, bubbleY: -290 });
      over += MK.subscribeCard(L, tl - voice, t);
      return { stage: st, over, noText: tl > voice - 0.2 };
    },
  };

  // ---------------------------------------------------------------- myth
  T.myth = {
    desc: 'Myth-buster: the hero shows a popular belief, it gets a red MYTH stamp, then the FACT card replaces it.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', hero: 'object', myth: 'text', fact: 'text' },
    draw(p, tl, d, t, L) {
      const flip = seg(tl, d * 0.45, d * 0.55);
      let st = stand(p, 270, 360) + obj(p.hero, 270 + 34 * Math.sin(t * 1.9), 470 + bob(t, 22, 2.2), 330, { t, rot: 9 * Math.sin(t * 2.4), mood: flip < 1 ? 'sly' : 'wow' });
      const cw = 560, cx = 740;
      const card1 = MK.card(cx - cw / 2, 140, cw, 260, `<text x="${cx}" y="205" text-anchor="middle" font-weight="900" font-size="34" fill="#E0464E" data-k="widget">PEOPLE SAY</text>
        <text x="${cx}" y="315" text-anchor="middle" font-weight="900" font-size="${MK.textW(p.myth || '', 52) > cw - 50 ? Math.floor(52 * (cw - 50) / MK.textW(p.myth || '', 52)) : 52}" fill="${INK}" data-k="widget">${esc(p.myth || '')}</text>`);
      const card2 = MK.card(cx - cw / 2, 140, cw, 260, `<text x="${cx}" y="205" text-anchor="middle" font-weight="900" font-size="34" fill="#2FA36B" data-k="widget">ACTUALLY</text>
        <text x="${cx}" y="315" text-anchor="middle" font-weight="900" font-size="${MK.textW(p.fact || '', 52) > cw - 50 ? Math.floor(52 * (cw - 50) / MK.textW(p.fact || '', 52)) : 52}" fill="${INK}" data-k="widget">${esc(p.fact || '')}</text>`, '#F2FFF6');
      const sx = 1 - flip * 2;   // card flips over its vertical axis
      st += `<g transform="translate(0 ${bob(t, 14, 2.1, 3)}) rotate(${3.5 * Math.sin(t * 1.8)} ${cx} 270) translate(${cx} 0) scale(${Math.abs(sx) < 0.02 ? 0.02 : Math.abs(sx)} 1) translate(${-cx} 0)">${sx > 0 ? card1 : card2}</g>`;
      const sk = eb(seg(tl, d * 0.22, d * 0.32));
      if (sk > 0 && flip < 0.5) st += `<g transform="translate(${cx + 120} 450) rotate(${-10 + 4 * Math.sin(t * 3)}) scale(${(2 - sk) * (1 + 0.06 * Math.sin(t * 5))})" opacity="${clamp(sk)}"><rect x="-110" y="-40" width="220" height="80" rx="14" fill="none" stroke="#E0464E" stroke-width="10"/><text y="22" text-anchor="middle" font-weight="900" font-size="58" fill="#E0464E">MYTH</text></g>`;
      if (flip >= 1) st += MK.sparkle(cx - 250, 140, 1.2, t, 0) + MK.sparkle(cx + 260, 420, 1, t, 2);
      for (let i = 0; i < 3; i++) st += MK.qmarks(t, [[100 + i * 90, 160 - 20 * i, flip < 1 ? 60 : 0]]);
      return { stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };
  // ---------------------------------------------------------------- scale
  T.scale = {
    desc: 'Size or amount comparison: 2-3 objects drawn at relative sizes on a ruler, each with a value.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 3), n = I.length || 1;
      const vals = I.map(it => Math.max(0.0001, Number(it.value) || 1)), vmax = Math.max(...vals);
      let st = `<rect x="80" y="640" width="800" height="16" rx="8" fill="#FFF" stroke="${INK}" stroke-width="5"/>`;
      for (let k = 0; k <= 10; k++) st += `<rect x="${90 + k * 78}" y="${k % 5 ? 620 : 604}" width="6" height="${k % 5 ? 20 : 36}" fill="#FFF" stroke="${INK}" stroke-width="3"/>`;
      I.forEach((it, i) => {
        const x = 110 + 760 * (i + 0.5) / n, k = eb(seg(tl, 0.3 + i * d * 0.2, 0.8 + i * d * 0.2));   // keep clear of the Shorts buttons (x > 900)
        const size = Math.max(70, Math.min(420, 0.9 * 760 / n) * Math.sqrt(vals[i] / vmax)) * k;
        if (k <= 0) return;
        st += obj(it.object, x + 8 * Math.sin(t * 1.4 + i), 630 - size / 2 - 10 - Math.abs(18 * Math.sin(t * 2.2 + i * 1.3)), size, { t, ph: i, squash: 1 + 0.04 * Math.sin(t * 4.4 + i * 2.6), mood: vals[i] === vmax ? 'proud' : 'wow' });
        const vt = MK.num(it.value, (String(it.value).split('.')[1] || '').length) + MK.unitSep(it.unit) + (it.unit || ''), room = 760 / n - 20;
        const fs = Math.min(44, Math.floor(44 * room / Math.max(1, MK.textW(vt, 44))));
        st += `<text x="${x}" y="${720}" text-anchor="middle" font-weight="900" font-size="${fs}" fill="#FF8A1F" stroke="${INK}" stroke-width="8" paint-order="stroke" data-k="widget">${esc(vt)}</text>`;
        if (it.label) st += `<text x="${x}" y="772" text-anchor="middle" font-weight="900" font-size="36" fill="#FFF" stroke="${INK}" stroke-width="8" paint-order="stroke" data-k="label">${esc(it.label)}</text>`;
      });
      return { stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };
  // ---------------------------------------------------------------- timeline
  T.timeline = {
    desc: 'History: 2-4 dated moments pop up along a line, each with an object and a short label (year in "value").',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', items: 'items' },
    draw(p, tl, d, t, L) {
      const I = (p.items || []).slice(0, 4), n = I.length || 1;
      const prog = eo(seg(tl, 0.2, 0.8 + d * 0.65 * (n - 1) / n));
      let st = `<rect x="80" y="420" width="800" height="14" rx="7" fill="#FFF" stroke="${INK}" stroke-width="5"/><rect x="80" y="420" width="${800 * prog}" height="14" rx="7" fill="#FF8A1F"/>`;
      for (let j = 0; j < 3; j++) { const q = (t * 0.35 + j / 3) % 1; st += `<circle cx="${80 + 800 * q * prog}" cy="427" r="${12 + 6 * Math.sin(t * 6 + j)}" fill="#FFD23F" stroke="${INK}" stroke-width="4" opacity="${prog > 0.05 ? 0.9 : 0}"/>`; }
      I.forEach((it, i) => {
        const x = 80 + 800 * (i + 0.5) / n, k = eb(seg(tl, 0.3 + (d * 0.65) * i / n, 0.8 + (d * 0.65) * i / n));
        if (k <= 0) return;
        const up = i % 2 === 0;
        st += `<circle cx="${x}" cy="427" r="${18 * k}" fill="#FF8A1F" stroke="${INK}" stroke-width="5"/>`;
        st += `<g transform="translate(${x} ${(up ? 250 : 600) + bob(t, 14, 1.6, i)}) rotate(${6 * Math.sin(t * 1.7 + i)}) scale(${k})">${obj(it.object, 0, 0, 190, { t, ph: i, mood: 'happy' })}</g>`;
        st += `<text x="${x}" y="${up ? 400 : 485}" text-anchor="middle" font-weight="900" font-size="40" fill="#FFD23F" stroke="${INK}" stroke-width="8" paint-order="stroke" data-k="widget" opacity="${clamp(k)}">${esc(String(it.value ?? ''))}</text>`;
        if (it.label) st += `<text x="${x}" y="${up ? 120 : 735}" text-anchor="middle" font-weight="900" font-size="34" fill="#FFF" stroke="${INK}" stroke-width="8" paint-order="stroke" data-k="label" opacity="${clamp(k)}">${esc(it.label)}</text>`;
      });
      return { stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };
  // field types the checker understands
  const FIELD_TYPES = {
    bg: 'background name', object: 'object name from the catalog', moods: 'mood or [from, to]', lines: '1-2 short UPPERCASE lines',
    text: 'short text', bool: 'true/false', groups: '[{object, label, count 1-8}] 1-2 groups', items: '[{object, label, value, unit}] (value/unit used by scale and timeline)',
    counter: '{label, from, to, unit}', timer: '{type: stopwatch|count, from, to, unit, label, badge}', move: Object.keys(MOVES).join('|'),
    reaction: 'tears|zap|sweat|glow|shiver|sparkle', side: '{object, label, value, unit, good, particle (optional object shown as a swarm that grows with value)}', note: '{object, text, sub}', num: 'number',
  };
  Object.assign(MK, { TEMPLATES: T, MOVES, FIELD_TYPES });
})(MK);
