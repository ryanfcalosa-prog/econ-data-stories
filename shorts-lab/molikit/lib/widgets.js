// Text and number widgets shared by all scenes. Every text element carries data-k so the layout
// checker can find it (title, pill, caption, source, label, widget).
(function (MK) {
  const { INK, clamp, seg, eo, eb, bob, esc, lerp, lg } = MK;
  MK.DEFS.titleG = `<linearGradient id="titleG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE45C"/><stop offset="1" stop-color="#FF9F1C"/></linearGradient>`;
  MK.DEFS.titleQ = `<linearGradient id="titleQ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D8ECFF"/></linearGradient>`;
  // Poppins Black average advance per character (em); used to fit text before rendering.
  const textW = (s, size, w = 900) => [...String(s)].reduce((a, c) => a + (c === ' ' ? 0.3 : /[A-Z0-9?!]/.test(c) ? (w >= 900 ? 0.72 : 0.66) : 0.6), 0) * size;

  function pill(L, n, label, k) {
    if (k <= 0 || !label) return '';
    const cx = L.W / 2, size = 34;
    const tw = textW(label, size, 800) * 0.98 + label.length * 1, pad = n ? 86 : 34;
    const w = pad + tw + 34, x = cx - w / 2, y = L.pillY;
    return `<g filter="url(#soft)" opacity="${clamp(k * 2)}" transform="translate(0 ${(1 - eo(k)) * -40})">
    <rect x="${x}" y="${y}" width="${w}" height="76" rx="38" fill="#FFF"/>
    ${n ? `<circle cx="${x + 45}" cy="${y + 38}" r="27" fill="#FF8A1F"/><text x="${x + 45}" y="${y + 50}" text-anchor="middle" font-weight="900" font-size="34" fill="#FFF">${n}</text>` : ''}
    <text x="${x + pad}" y="${y + 50}" text-anchor="start" font-weight="800" font-size="${size}" fill="${INK}" letter-spacing="1" data-k="pill">${esc(label)}</text></g>`;
  }
  // big outlined title; shrinks itself to fit the layout width
  function title(L, lines, k, o = {}) {
    if (k <= 0 || !lines || !lines.length || MK.HIDE_TITLE) return '';
    let size = o.size || L.titleSize;
    const maxW = L.titleMaxW;
    const widest = Math.max(...lines.map(l => textW(l, size)));
    if (widest > maxW) size = Math.floor(size * maxW / widest);
    // the first line's top must clear the chapter pill; two lines grow downwards
    const y = Math.max((o.y || L.titleY) - (lines.length > 1 ? size * 0.5 : 0), L.pillY + 96 + size * 0.75), cx = L.W / 2;
    const s = eb(clamp(k));
    let out = `<g filter="url(#soft)" transform="translate(${cx} ${y}) scale(${s}) translate(${-cx} ${-y})">`;
    lines.forEach((ln, i) => {
      out += `<text x="${cx}" y="${y + i * size * 1.02}" text-anchor="middle" font-weight="900" font-size="${size}" fill="url(#${o.grad || 'titleG'})" stroke="${INK}" stroke-width="${Math.round(size / 6.5)}" paint-order="stroke" stroke-linejoin="round" data-k="title">${esc(ln)}</text>`;
    });
    return out + '</g>';
  }
  // karaoke caption: 2 lines at a time, the spoken word in yellow
  function caption(L, words, tl) {
    if (!words || !words.length) return '';
    const C = L.caption;
    let cur = 0;
    for (let i = 0; i < words.length; i++) if (tl >= words[i][1]) cur = i;
    const lines = []; let line = [];
    words.forEach((w, i) => {
      const len = line.reduce((a, j) => a + words[j][0].length + 1, 0);
      const wpx = textW(line.map(j => words[j][0]).concat([w[0]]).join(' '), C.size, 800) * 1.06;
      if ((len + w[0].length > C.chars || wpx > C.w - 64) && line.length) { lines.push(line); line = []; }
      line.push(i);
    });
    if (line.length) lines.push(line);
    const li = lines.findIndex(l => l.includes(cur));
    const page = Math.floor(li / 2);
    const show = lines.slice(page * 2, page * 2 + 2);
    let out = `<rect x="${C.x}" y="${C.y}" width="${C.w}" height="${show.length > 1 ? C.size * 3.36 : C.size * 2.08}" rx="34" fill="#2A1C3A" opacity="0.84"/>`;
    show.forEach((l, j) => {
      const tsp = l.map(i => `<tspan fill="${i === cur ? '#FFD54A' : '#FFF'}">${esc(words[i][0])}</tspan>`).join(' ');
      out += `<text x="${C.x + C.w / 2}" y="${C.y + C.size * 1.4 + j * C.size * 1.28}" text-anchor="middle" font-weight="800" font-size="${C.size}" fill="#FFF" data-k="caption">${tsp}</text>`;
    });
    return out;
  }
  function source(L, txt, k) {
    if (!txt || k <= 0) return '';
    const C = L.caption;
    return `<text x="${C.x + C.w / 2}" y="${L.sourceY}" text-anchor="middle" font-weight="700" font-size="26" fill="#FFF" opacity="${0.92 * clamp(k * 3)}" paint-order="stroke" stroke="${INK}" stroke-width="6" stroke-opacity="0.85" data-k="source">Source: ${esc(txt)}</text>`;
  }
  function card(x, y, w, h, inner = '', fill = '#FFF') {
    return `<g filter="url(#shadow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="34" fill="${fill}" stroke="${INK}" stroke-width="6"/>${inner}</g>`;
  }
  function sparkle(x, y, s, t, ph) {
    const k = 0.6 + 0.4 * Math.sin(t * 5 + ph);
    return `<path transform="translate(${x} ${y}) scale(${s * k})" d="M0,-24 l7,17 17,7 -17,7 -7,17 -7,-17 -17,-7 17,-7z" fill="#FFF"/>`;
  }
  function qmarks(t, pts) {
    return pts.map(([x, y, s], i) => s <= 0 ? '' : `<text x="${x}" y="${y + bob(t, 10, 3, i)}" font-weight="900" font-size="${s}" fill="#FFC93C" stroke="${INK}" stroke-width="8" paint-order="stroke" transform="rotate(${10 * Math.sin(t * 2 + i)} ${x} ${y})">?</text>`).join('');
  }
  function arrow(x0, y0, x1, y1, k) {
    if (k <= 0) return '';
    const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
    return `<g transform="translate(${x0} ${y0}) rotate(${a})"><path d="M0,0 L${L - 10},0" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(L - 10) * eo(k)} 2000"/>${k > 0.9 ? `<path d="M${L},0 l-26,-17 v34z" fill="${INK}"/>` : ''}</g>`;
  }
  function stopwatch(x, y, r, sec, max = 60) {
    const a = (sec / max) * 360 - 90, R = Math.PI / 180;
    return `<g filter="url(#soft)" transform="translate(${x} ${y})">
    <rect x="-18" y="${-r - 34}" width="36" height="30" rx="8" fill="#FF8A1F" stroke="${INK}" stroke-width="6"/>
    <circle r="${r}" fill="#FFF" stroke="${INK}" stroke-width="10"/>
    <path d="M0,0 L0,${-r + 10} A${r - 10},${r - 10} 0 ${sec > max / 2 ? 1 : 0},1 ${Math.cos(a * R) * (r - 10)},${Math.sin(a * R) * (r - 10)} Z" fill="#C6EA63" opacity="0.8"/>
    <line x1="0" y1="0" x2="${Math.cos(a * R) * (r - 18)}" y2="${Math.sin(a * R) * (r - 18)}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle r="10" fill="${INK}"/></g>`;
  }
  // number counter card: value animates from `from` to `to`
  function counter(x, y, w, label, from, to, k, unit = '', color = '#2F4DA8') {
    if (k <= 0) return '';
    const dec = (String(to).split('.')[1] || '').length;
    const v = MK.num(lerp(Number(from), Number(to), eo(k)), dec);
    const vt = `${v}${MK.unitSep(unit)}${unit}`, fs = Math.min(54, Math.floor(54 * (w - 36) / Math.max(1, textW(vt, 54))));
    const ls = Math.min(28, Math.floor(28 * (w - 30) / Math.max(1, textW(label, 28))));
    return card(x - w / 2, y, w, 144, `<text x="${x}" y="${y + 44}" text-anchor="middle" font-weight="700" font-size="${ls}" fill="#7A6A60" data-k="widget">${esc(label)}</text>
      <text x="${x}" y="${y + 120}" text-anchor="middle" font-weight="900" font-size="${fs}" fill="${color}" data-k="widget">${esc(vt)}</text>`);
  }
  function badgeText(x, y, txt, k, fill = '#FF5F6D') {
    if (k <= 0) return '';
    const w = 60 + txt.length * 22;
    return `<g filter="url(#soft)" transform="translate(${x} ${y}) scale(${eb(clamp(k))})"><rect x="${-w / 2}" y="-30" width="${w}" height="60" rx="30" fill="${fill}"/><text y="12" text-anchor="middle" font-weight="900" font-size="32" fill="#FFF" data-k="widget">${esc(txt)}</text></g>`;
  }
  // Moli, the curious calico cat: head + one paw on the chin, the channel's question-asker.
  MK.DEFS.moliHead = `<clipPath id="moliHead"><ellipse cx="0" cy="0" rx="128" ry="110"/></clipPath>`;
  function moli(x, y, s, t, o = {}) {
    const k = o.k === undefined ? 1 : o.k;
    if (k <= 0) return '';
    const OL = '#5A3420', fur = MK.rg('#D9A574', '#B07A4A', '#875632', 0.42, 0.35), orange = MK.rg('#FFB45C', '#F29A3E', '#E67A1E', 0.4, 0.4), white = MK.rg('#FFFFFF', '#FAF3EC', '#F3E6D8', 0.45, 0.35);
    const rise = (1 - eb(k)) * 260;
    const tilt = (o.tilt || 0) + 5 * Math.sin(t * 1.7);
    const blink = (t % 3.7) < 0.12;
    const [lx, ly] = o.look || [0, -10];
    const ear = 6 * Math.max(0, Math.sin(t * 6)) * (Math.sin(t * 0.9) > 0.6 ? 1 : 0);
    const eye = cx => blink ? `<path d="M${cx - 30},4 Q${cx},20 ${cx + 30},4" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>`
      : `<ellipse cx="${cx}" cy="0" rx="31" ry="35" fill="${MK.rg('#FFF2A0', '#F2C230', '#C98F10', 0.45, 0.4)}" stroke="${OL}" stroke-width="6"/><ellipse cx="${cx + lx}" cy="${ly}" rx="11" ry="24" fill="#1E120E"/><circle cx="${cx + lx + 9}" cy="${ly - 12}" r="8" fill="#FFF"/>`;
    let h = `<g transform="translate(${x} ${y + rise}) scale(${s})"><g transform="rotate(${tilt} 0 60)">
    <g filter="url(#shadow)">
      <g transform="rotate(${-ear} -80 -70)"><path d="M-118,-40 L-112,-150 C-108,-160 -100,-160 -92,-154 L-30,-96 Z" fill="${fur}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><path d="M-100,-62 L-100,-130 L-58,-92 Z" fill="#F7A9B5"/></g>
      <g transform="rotate(${ear * 0.4} 80 -70)"><path d="M118,-40 L112,-150 C108,-160 100,-160 92,-154 L30,-96 Z" fill="${orange}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><path d="M100,-62 L100,-130 L58,-92 Z" fill="#F7A9B5"/></g>
      <ellipse cx="0" cy="0" rx="128" ry="110" fill="${fur}"/></g>
    <g clip-path="url(#moliHead)">
      <path d="M-140,-120 C-80,-110 -40,-60 -46,0 C-50,40 -90,70 -140,80 Z" fill="${orange}"/>
      <g stroke="#6B4426" stroke-width="9" stroke-linecap="round" fill="none" opacity="0.85"><path d="M-30,-104 L-22,-70"/><path d="M0,-110 L0,-74"/><path d="M30,-104 L22,-70"/><path d="M128,-10 L92,-4"/><path d="M128,22 L96,22"/><path d="M-128,30 L-100,28" opacity="0.6"/></g>
      <path d="M-12,-70 C-16,-30 -60,10 -70,60 C-60,110 60,110 70,60 C60,10 16,-30 12,-70 Z" fill="${white}"/></g>
    <ellipse cx="0" cy="0" rx="128" ry="110" fill="none" stroke="${OL}" stroke-width="7"/>
    <ellipse cx="-70" cy="-56" rx="26" ry="12" fill="#FFF" opacity="0.4" transform="rotate(-25 -70 -56)"/>
    <g transform="translate(0 -6)">${eye(-50)}${eye(50)}</g>
    <path d="M-80,-52 Q-56,-66 -30,-56" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round" transform="translate(0 ${o.brow || 0})"/>
    <path d="M30,-62 Q56,-76 80,-60" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round" transform="translate(0 ${-(o.brow || 0) - 4})"/>
    <ellipse cx="-78" cy="44" rx="22" ry="12" fill="#FF8FA3" opacity="0.55"/><ellipse cx="78" cy="44" rx="22" ry="12" fill="#FF8FA3" opacity="0.55"/>
    <path d="M-12,34 L12,34 Q12,44 0,50 Q-12,44 -12,34 Z" fill="#F48BA0" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
    ${o.mouth === 'smile' ? `<path d="M-22,58 Q-11,72 0,58 Q11,72 22,58" fill="none" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>` : `<path d="M-18,64 Q-9,58 0,64 Q9,70 18,62" fill="none" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`}
    <g stroke="${OL}" stroke-width="7" stroke-linecap="round" opacity="0.35"><path d="M-62,46 L-150,34"/><path d="M-62,58 L-148,64"/><path d="M62,46 L150,34"/><path d="M62,58 L148,64"/></g>
    <g stroke="#FFF" stroke-width="3.5" stroke-linecap="round"><path d="M-62,46 L-150,34"/><path d="M-62,58 L-148,64"/><path d="M62,46 L150,34"/><path d="M62,58 L148,64"/></g>
    <path d="M-70,98 Q0,124 70,98" fill="none" stroke="#FF7FB0" stroke-width="16" stroke-linecap="round"/>
    <g transform="translate(${-4 + 3 * Math.sin(t * 5)} 124)"><circle r="15" fill="#D92C8C" stroke="${OL}" stroke-width="5"/><path d="M-6,4 h12" stroke="${OL}" stroke-width="4" stroke-linecap="round"/></g></g>
    <g transform="translate(${o.paw === 'left' ? -60 : 70} ${112 + 4 * Math.sin(t * 2)})" filter="url(#soft)">
      <path d="M-42,30 C-46,-30 46,-30 42,30 C40,62 -40,62 -42,30 Z" fill="${white}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M-14,-24 v14 M14,-24 v14" stroke="${OL}" stroke-width="5" stroke-linecap="round"/></g>`;
    if ((o.hat || MK.MOLI_HAT) === 'santa') {
      // Santa hat sitting between the ears, tip flopping to Moli's left; the pompom swings gently
      const sw = 6 * Math.sin(t * 2.3);
      h += `<g transform="rotate(${tilt} 0 60)"><g filter="url(#soft)">
        <path d="M-96,-78 C-70,-170 40,-200 96,-150 C118,-130 128,-104 132,-86 L110,-74 C96,-120 60,-140 30,-136 C70,-120 88,-96 92,-70 Z" fill="#E03131" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M-96,-78 C-70,-170 40,-200 96,-150 C70,-150 30,-120 -10,-84 Z" fill="#FF6B6B" opacity="0.55"/>
        <rect x="-112" y="-96" width="216" height="40" rx="20" fill="#FFFFFF" stroke="${OL}" stroke-width="6" transform="rotate(4 0 -76)"/>
        <g transform="translate(${126 + sw} ${-78 + Math.abs(sw) * 0.4})"><circle r="24" fill="#FFFFFF" stroke="${OL}" stroke-width="6"/></g></g></g>`;
    }
    const bk = o.bubble || 0;
    if (bk > 0) {
      const bs = eb(clamp(bk)), bx = o.bubbleX || 150, by = o.bubbleY || -230;
      h += `<g opacity="${clamp(bk * 2)}" filter="url(#soft)"><circle cx="${bx * 0.45}" cy="${-118 + (by + 118) * 0.25}" r="${11 * bs}" fill="#FFF" stroke="${OL}" stroke-width="5"/><circle cx="${bx * 0.7}" cy="${-118 + (by + 118) * 0.55}" r="${18 * bs}" fill="#FFF" stroke="${OL}" stroke-width="5"/>
        <g transform="translate(${bx} ${by + bob(t, 6, 2.5)}) scale(${bs})"><path d="M-80,10 C-110,10 -110,-45 -72,-44 C-70,-84 -14,-92 0,-62 C20,-96 82,-84 76,-40 C114,-40 112,16 76,16 C70,50 -66,52 -80,10 Z" fill="#FFF" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
        <text x="0" y="22" text-anchor="middle" font-weight="900" font-size="92" fill="#FFC93C" stroke="${INK}" stroke-width="8" paint-order="stroke" transform="rotate(${10 * Math.sin(t * 3)} 0 -10)">?</text></g></g>`;
    }
    return h + '</g>';
  }
  // channel end card: name, tagline, SUBSCRIBE button pressed by a cursor, bell wobble (bell.wav at +1.4 s)
  function subscribeCard(L, u, t) {
    if (u <= 0) return '';
    const cx = L.W / 2, cy = L.H * (L.name === 'short' ? 0.45 : 0.5);
    let s = `<rect width="${L.W}" height="${L.H}" fill="#2A1C3A" opacity="${0.55 * clamp(u * 2)}"/>`;
    const sc = eb(clamp(u * 2)), clicked = u > 1.4, dt = u - 1.4;
    s += `<g transform="translate(${cx} ${cy}) scale(${sc})">${card(-370, -220, 740, 470)}
      <text x="0" y="-70" text-anchor="middle" font-weight="900" font-size="96" fill="url(#titleG)" stroke="${INK}" stroke-width="12" paint-order="stroke" stroke-linejoin="round">Molipedia</text>
      <text x="0" y="0" text-anchor="middle" font-weight="700" font-size="34" fill="#7A6A60">Weird little questions. Quick answers.</text>
      <g filter="url(#soft)" transform="translate(0 110) scale(${clicked ? 1 + 0.08 * Math.max(0, 1 - dt * 4) : 1})"><rect x="${clicked ? -230 : -210}" y="-48" width="${clicked ? 460 : 420}" height="96" rx="48" fill="${clicked ? '#E4E0E8' : '#FF0033'}"/>
      <g transform="translate(${clicked ? -170 : -155} 0) rotate(${clicked ? 28 * Math.sin(dt * 22) * Math.exp(-dt * 2.2) : 0} 0 -20)" fill="${clicked ? INK : '#FFF'}"><path d="M-16,10 C-16,-6 -12,-18 0,-20 C12,-18 16,-6 16,10 L21,16 L-21,16 Z"/><circle cy="21" r="6"/></g>
      <text x="25" y="16" text-anchor="middle" font-weight="900" font-size="44" fill="${clicked ? INK : '#FFF'}">${clicked ? 'SUBSCRIBED' : 'SUBSCRIBE'}</text></g></g>`;
    const ck = seg(u, 0.6, 1.3);
    if ((ck > 0 && ck < 1) || (u > 1.3 && u < 1.6)) {
      const x = lerp(cx + 280, cx + 100, eo(ck)), y = lerp(cy + 390, cy + 120, eo(ck));
      s += `<path transform="translate(${x} ${y}) scale(${u > 1.3 ? 0.9 : 1})" d="M0,0 L0,70 L18,54 L32,84 L44,78 L30,50 L54,50 Z" fill="#FFF" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    }
    return s;
  }
  Object.assign(MK, { textW, pill, title, caption, source, card, sparkle, qmarks, arrow, stopwatch, counter, badgeText, moli, subscribeCard });
})(MK);
