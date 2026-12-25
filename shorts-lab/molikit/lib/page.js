// Frame composer: background + stage (placed by the layout) + chapter pill + overlay + source + caption.
(function (MK) {
  const { seg, eio, clamp } = MK;
  const NO_CHAPTER = new Set(['hook', 'question', 'outro']);
  function setup(spec, tl, format) {
    const L = MK.LAYOUTS[format || 'short'];
    const svg = document.getElementById('s');
    svg.setAttribute('width', L.W); svg.setAttribute('height', L.H); svg.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`);
    MK.MOLI_HAT = spec.moli_hat || '';   // e.g. 'santa' for a seasonal video only
    MK.NOFACE = spec.faces === false;   // grown-up style: objects without faces (Moli keeps hers)
    let n = 0;
    const chapters = spec.scenes.map(s => (!NO_CHAPTER.has(s.template) && s.chapter) ? ++n : 0);
    return { L, spec, tl, chapters, defsN: -1 };
  }
  function sceneFrame(S, i, tl, t) {
    const { L, spec, tl: TL } = S, p = spec.scenes[i], d = TL.durs[i];
    const tpl = MK.TEMPLATES[p.template];
    MK.SCENE_K = d > 0 ? Math.min(1, Math.max(0, tl / d)) : 0;
    MK.SCENE_TL = tl;   // scene progress, for camera moves
    // shots: a list of [x, y, zoom] framings of the wide stage, cut through evenly over the scene, so a new picture
    // shows every few seconds without new drawing. spec.lean: title and chapter pill only on the first framing.
    let shots = (L.name === 'long' && Array.isArray(p.shots) && p.shots.length) ? p.shots : null;
    if (!shots && L.name === 'long' && spec.autoshots && tpl && tpl.custom) shots = autoShots(S, i, d);
    if (shots) {
      const nb = shots.length, b = Math.min(nb - 1, Math.floor((d > 0 ? tl / d : 0) * nb)), t0 = b * d / nb;
      MK.SHOT = { cur: shots[b], prev: shots[Math.max(0, b - 1)], k: b ? clamp((tl - t0) / 0.45) : 1, kb: clamp((tl - t0) / (d / nb)), b };
    } else MK.SHOT = null;
    MK.HIDE_TITLE = !!(spec.lean && MK.SHOT && (MK.SHOT.b > 0 || (MK.SHOT.cur[2] || 1) > 1.05));
    const tail = i === spec.scenes.length - 1 ? (TL.tail || 2.8) : 0;
    const r = tpl ? tpl.draw(p, tl, d, t, L, tail) : { stage: `<text x="540" y="400" font-size="60" text-anchor="middle" fill="red">unknown template ${p.template}</text>`, over: '' };
    const bgName = p.bg || r.bg || 'kitchen';
    const bg = (MK.BG[bgName] || MK.BG.kitchen).draw(L, t, p);
    const st = L.stage;
    let s = bg + `<g transform="translate(${st.x} ${st.y}) scale(${st.s})">${r.stage}</g>`;
    s += (MK.HIDE_TITLE ? '' : MK.pill(L, S.chapters[i], p.chapter, seg(tl, 0, 0.3))) + (r.over || '');
    return { s, noText: r.noText };
  }
  // auto shots: measure what a wide scene draws (at its midpoint, so every render worker gets the same answer),
  // split it into a left and a right group, and frame each one large. Beats ~4 s; a scene that repeats the previous
  // scene's template starts on a close-up, so back-to-back scenes never open on the same picture.
  const AUTO = {};
  function probeBoxes(svgStr) {
    let pr = document.getElementById('probe');
    if (!pr) { pr = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); pr.id = 'probe'; pr.setAttribute('width', 1760); pr.setAttribute('height', 600); pr.setAttribute('viewBox', '0 0 1760 600'); pr.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden'; document.body.appendChild(pr); }
    pr.innerHTML = svgStr;
    const root = pr.querySelector('[data-probe]'); if (!root) return [];
    const o = pr.getBoundingClientRect(), boxes = [];
    root.querySelectorAll('path,rect,circle,ellipse,polygon,line,use,image,text').forEach(e => {
      if (e.closest('[data-k="label"]') || (e.getAttribute('data-k') || '').match(/label|widget|title|pill/)) return;
      if (e.parentNode && e.parentNode.querySelector && e.parentNode.querySelector(':scope > [data-k="label"], :scope > [data-k="widget"]')) return;   // the pill box of a label
      for (let a = e; a && a !== root; a = a.parentNode) { const op = a.getAttribute && a.getAttribute('opacity'); if (op !== null && op !== undefined && op !== '' && +op < 0.15) return; }
      if ((e.getAttribute('fill') === 'none' || e.getAttribute('fill') === 'transparent') && !e.getAttribute('stroke')) return;
      const r = e.getBoundingClientRect(), x = r.left - o.left, y = r.top - o.top, w = r.width, h = r.height;
      if (w * h < 150 || w > 1500 || (w > 1200 && h < 120) || x > 1760 || y > 600 || x + w < 0 || y + h < 0) return;   // dots, rugs/floors, off-stage
      boxes.push([Math.max(0, x), Math.max(0, y), Math.min(1760, x + w), Math.min(600, y + h)]);
    });
    pr.innerHTML = '';
    return boxes;
  }
  function frameOf(bs) {
    if (!bs.length) return null;
    const x0 = Math.min(...bs.map(b => b[0])), y0 = Math.min(...bs.map(b => b[1])), x1 = Math.max(...bs.map(b => b[2])), y1 = Math.max(...bs.map(b => b[3]));
    const z = Math.min(1.8, 1700 / (x1 - x0 + 140), 720 / (y1 - y0 + 100));
    return z < 1.25 ? null : [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), Math.round(z * 100) / 100];
  }
  function autoShots(S, i, d) {
    if (AUTO[i]) return AUTO[i];
    const { L, spec } = S, p = spec.scenes[i], tpl = MK.TEMPLATES[p.template];
    const keep = [MK.SCENE_K, MK.SCENE_TL, MK.SHOT, MK.HIDE_TITLE];
    MK.PROBE = true; MK.SHOT = null; MK.SCENE_K = 0.5; MK.SCENE_TL = d * 0.5;
    let boxes = [];
    try { const r = tpl.draw(p, d * 0.5, d, 0, L, 0); boxes = probeBoxes((r.stage || '') + (r.over || '')); } catch (e) { boxes = []; }
    MK.PROBE = false; [MK.SCENE_K, MK.SCENE_TL, MK.SHOT, MK.HIDE_TITLE] = keep;
    const big = boxes;
    // group touching/near boxes into objects, then frame the two biggest objects
    const G = big.map(b => [b.slice(), (b[2] - b[0]) * (b[3] - b[1])]);
    for (let merged = true; merged;) {
      merged = false;
      for (let a = 0; a < G.length && !merged; a++) for (let c = a + 1; c < G.length; c++) {
        const A = G[a][0], C = G[c][0], gap = 40;
        if (A[0] - gap < C[2] && C[0] - gap < A[2] && A[1] - gap < C[3] && C[1] - gap < A[3]) {
          G[a] = [[Math.min(A[0], C[0]), Math.min(A[1], C[1]), Math.max(A[2], C[2]), Math.max(A[3], C[3])], G[a][1] + G[c][1]]; G.splice(c, 1); merged = true; break;
        }
      }
    }
    G.sort((u, v) => v[1] - u[1]);
    const top = G.slice(0, 2).filter(g => g[1] > 0.15 * (G[0] ? G[0][1] : 1)).sort((u, v) => u[0][0] - v[0][0]);
    const wide = [880, 200, 1.0], close = top.map(g => frameOf([g[0]])).filter(Boolean);
    const all = frameOf(big);
    if (!close.length && all) close.push(all);
    const n = Math.max(1, Math.min(3, Math.round(d / 4)));
    const same = i > 0 && spec.scenes[i - 1].template === p.template && (spec.scenes[i - 1].mode || '') === (p.mode || '');
    let seq = same ? [...close, wide] : [wide, ...close];
    if (same && i % 2) seq = [...close.slice().reverse(), wide];
    seq = seq.slice(0, n);
    return (AUTO[i] = seq.length ? seq : [wide]);
  }
  // slow camera for the wide stage in long videos: a gentle push-in plus a sideways sway, so no scene is a still frame
  MK.wideCam = (inner) => {
    if (MK.PROBE) return `<g data-probe="1">${inner}</g>`;
    if (MK.SHOT) {
      const { cur, prev, k, kb } = MK.SHOT, e = eio(k), tl = MK.SCENE_TL || 0;
      const fx = prev[0] + (cur[0] - prev[0]) * e, fy = prev[1] + (cur[1] - prev[1]) * e, z0 = prev[2] || 1, z1 = cur[2] || 1;
      const z = (z0 + (z1 - z0) * e) * (1 + 0.04 * kb), dx = 14 * Math.sin(tl * 0.9), dy = 5 * Math.sin(tl * 0.6 + 1);
      return `<g transform="translate(${960 + dx} ${462 + dy}) scale(${z}) translate(${-fx} ${-fy})">${inner}</g>`;
    }
    const tl = MK.SCENE_TL || 0, z = 1 + 0.025 * (MK.SCENE_K || 0), dx = 22 * Math.sin(tl * 0.9), dy = -6 + 6 * Math.sin(tl * 0.6 + 1);
    return `<g transform="translate(${960 + dx} ${462 + dy}) scale(${z}) translate(-880 -200)">${inner}</g>`;
  };
  function render(S, t) {
    const durs = S.tl.durs;
    let acc = 0, i = 0;
    while (i < durs.length - 1 && t >= acc + durs[i]) { acc += durs[i]; i++; }
    const tl = t - acc;
    const cur = sceneFrame(S, i, tl, t);
    let s = cur.s;
    const IR = 0.4, L = S.L;
    if (i > 0 && tl < IR) {
      const prev = sceneFrame(S, i - 1, durs[i - 1], t).s;
      const r = Math.hypot(L.W, L.H) * 0.62 * eio(tl / IR);
      s = `${prev}<clipPath id="iris"><circle cx="${L.W / 2}" cy="${L.irisY}" r="${r}"/></clipPath><g clip-path="url(#iris)">${s}</g><circle cx="${L.W / 2}" cy="${L.irisY}" r="${r}" fill="none" stroke="#FFF" stroke-width="16"/>`;
    }
    if (!cur.noText && !MK.CLEAN) {
      s += MK.source(L, S.spec.scenes[i].source, seg(tl, 0.3, 0.6));
      s += MK.caption(L, (S.tl.words || [])[i], tl);
    }
    const total = durs.reduce((a, b) => a + b, 0);
    if (!MK.CLEAN) s += `<rect x="0" y="0" width="${L.W}" height="10" fill="#FFF" opacity="0.6"/><rect x="0" y="0" width="${L.W * clamp(t / total)}" height="10" fill="#FF8A1F"/>`;
    document.getElementById('dyn').innerHTML = s;
    if (MK.SHOT) document.querySelectorAll('#dyn [data-k="label"], #dyn [data-k="widget"]').forEach(e => { const el = e.dataset.k === 'label' ? e.parentNode : e, r = el.getBoundingClientRect(); if (r.left < 40 || r.right > L.W - 40 || r.top < 20 || r.bottom > L.caption.y - 70) el.remove(); });
    // clean mode (thumbnails): drop the scene title and chapter pill too
    if (MK.CLEAN) document.querySelectorAll('#dyn [data-k="title"], #dyn [data-k="pill"], #dyn [data-k="label"]').forEach(e => (e.dataset.k === 'title' ? e : e.parentNode).remove());
    const n = Object.keys(MK.DEFS).length;
    if (n !== S.defsN) { document.getElementById('defs').innerHTML = MK.STATIC_DEFS + Object.values(MK.DEFS).join('') + (window.SYMBOLS || ''); S.defsN = n; }
    return i;
  }
  // boxes of every text element + the scene index, for the layout checker
  function measure() {
    return [...document.querySelectorAll('[data-k]')].map(e => { const b = e.getBoundingClientRect(); return { k: e.dataset.k, text: e.textContent, x: b.x, y: b.y, w: b.width, h: b.height, pan: !!e.closest('[data-pan]') }; })
      .filter(b => b.w > 0 && b.h > 0);
  }
  Object.assign(MK, { setup, render, measure });
})(MK);
