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
    const shots = (L.name === 'long' && Array.isArray(p.shots) && p.shots.length) ? p.shots : null;
    if (shots) {
      const nb = shots.length, b = Math.min(nb - 1, Math.floor((d > 0 ? tl / d : 0) * nb)), t0 = b * d / nb;
      MK.SHOT = { cur: shots[b], prev: shots[Math.max(0, b - 1)], k: b ? clamp((tl - t0) / 0.45) : 1, kb: clamp((tl - t0) / (d / nb)), b };
    } else MK.SHOT = null;
    MK.HIDE_TITLE = !!(spec.lean && MK.SHOT && MK.SHOT.b > 0);
    const tail = i === spec.scenes.length - 1 ? (TL.tail || 2.8) : 0;
    const r = tpl ? tpl.draw(p, tl, d, t, L, tail) : { stage: `<text x="540" y="400" font-size="60" text-anchor="middle" fill="red">unknown template ${p.template}</text>`, over: '' };
    const bgName = p.bg || r.bg || 'kitchen';
    const bg = (MK.BG[bgName] || MK.BG.kitchen).draw(L, t, p);
    const st = L.stage;
    let s = bg + `<g transform="translate(${st.x} ${st.y}) scale(${st.s})">${r.stage}</g>`;
    s += (MK.HIDE_TITLE ? '' : MK.pill(L, S.chapters[i], p.chapter, seg(tl, 0, 0.3))) + (r.over || '');
    return { s, noText: r.noText };
  }
  // slow camera for the wide stage in long videos: a gentle push-in plus a sideways sway, so no scene is a still frame
  MK.wideCam = (inner) => {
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
