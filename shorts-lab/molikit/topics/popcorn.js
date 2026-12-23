// Topic pack: popcorn. Hand-drawn objects and scenes made for one topic, so the key moments
// show the real thing changing (kernel cut open, water turning to steam, the hull bursting)
// instead of a generic template. Scenes here are marked custom: Muse does not pick them.
//   objects: corn_kernel, corn_kernel_dry, popcorn_puff
//   templates: kernel_cutaway, kernel_heat, kernel_pop
(function (MK) {
  const { INK, clamp, seg, eo, eio, eb, lerp, bob, obj, rnd, esc, rg, lg } = MK;

  // ---------------------------------------------------------------- objects (local box ~500 tall)
  const KERNEL = 'M0,-226 C124,-230 204,-172 202,-84 C200,18 124,150 46,232 L-46,232 C-124,150 -200,18 -202,-84 C-204,-172 -124,-230 0,-226 Z';
  function kernelSkin(o = {}) {
    const dry = o.dry;
    const fill = dry ? rg('#F6D79A', '#D9A657', '#A8722E') : rg('#FFE27A', '#F7A928', '#C9620E', 0.36, 0.28);
    let s = `<path d="${KERNEL}" fill="${fill}" stroke="#6E3410" stroke-width="12" stroke-linejoin="round"/>`;
    // pale germ patch and the darker tip cap where it grew on the cob
    s += `<path d="M-56,110 C-50,40 50,40 56,110 C46,170 -46,170 -56,110 Z" fill="#FFF1C2" opacity="${dry ? 0.35 : 0.55}"/>`;
    s += `<path d="M-34,232 C-24,214 24,214 34,232 C24,250 -24,250 -34,232 Z" fill="#B9762E" stroke="#6E3410" stroke-width="7"/>`;
    s += `<ellipse cx="-92" cy="-120" rx="44" ry="86" fill="#FFF" opacity="0.42" transform="rotate(22 -92 -120)"/><ellipse cx="96" cy="-160" rx="16" ry="26" fill="#FFF" opacity="0.35"/>`;
    if (dry) s += `<g fill="none" stroke="#7A4A1C" stroke-width="6" stroke-linecap="round" opacity="0.7"><path d="M-130,-40 q30,20 10,60"/><path d="M110,-90 q-20,30 6,70"/><path d="M40,40 q-26,12 -10,40"/></g>`;
    return s;
  }
  function puff() {   // a popped flake: lumpy white foam with bits of orange hull
    const lumps = [[-120, -40, 120], [40, -110, 130], [140, 10, 115], [-20, 60, 135], [-150, 90, 95], [110, 130, 100], [-60, -150, 95]];
    let s = lumps.map(([x, y, r]) => `<circle cx="${x}" cy="${y + 10}" r="${r}" fill="#C9A066" opacity="0.5"/>`).join('');
    s += `<g stroke="#9C7136" stroke-width="12">` + lumps.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${rg('#FFFFFF', '#FFF6DE', '#F0D9A6')}"/>`).join('') + '</g>';
    s += lumps.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 6}" fill="${rg('#FFFFFF', '#FFF8E6', '#F4E0B4')}"/>`).join('');
    s += `<path d="M150,150 l60,-10 l-10,55 z" fill="#F29A1F" stroke="#6E3410" stroke-width="8" stroke-linejoin="round"/><path d="M-190,130 l50,30 l-45,30 z" fill="#E88A16" stroke="#6E3410" stroke-width="8" stroke-linejoin="round"/>`;
    s += `<ellipse cx="0" cy="-150" rx="50" ry="22" fill="#FFF" opacity="0.9"/><ellipse cx="-150" cy="-70" rx="34" ry="16" fill="#FFF" opacity="0.9"/>`;
    return s;
  }
  Object.assign(MK.NATIVE, {
    corn_kernel: { h: 500, face: [0, -40, 0.85], desc: 'raw popcorn kernel (unpopped corn seed)', draw: () => kernelSkin(), skin: '#F7A928' },
    corn_kernel_dry: { h: 500, face: [0, -40, 0.85], desc: 'dried-out, wrinkled corn kernel', draw: () => kernelSkin({ dry: true }), skin: '#D9A657' },
    popcorn_puff: { h: 520, face: [0, -10, 0.95], desc: 'one popped popcorn flake', draw: () => puff(), skin: '#FFF6DE' },
  });

  // ---------------------------------------------------------------- shared pieces
  // the kernel seen cut open: hull ring, hard starch with grains, germ, water drops (k = how much water is steam)
  function crossSection(t, o = {}) {
    const steam = o.steam || 0, soft = o.soft || 0, strain = o.strain || 0, shiver = o.shiver || 0;
    const hull = strain > 0 ? `rgb(${Math.round(lerp(247, 230, strain))},${Math.round(lerp(169, 90, strain))},${Math.round(lerp(40, 20, strain))})` : '#F7A928';
    let s = `<path d="${KERNEL}" fill="${hull}" stroke="#6E3410" stroke-width="12" stroke-linejoin="round"/>`;
    const starch = soft > 0.5 ? rg('#FFFFFF', '#FFF7D6', '#F6E3A0') : rg('#FFF6CF', '#F8E08A', '#E8C25A');
    s += `<path d="${KERNEL}" transform="translate(0 -14) scale(0.8)" fill="${starch}" stroke="#C98A2A" stroke-width="6"/>`;
    // starch grains (hard: tight angular dots; soft: they swell and blur into gel)
    for (let i = 0; i < 46; i++) {
      const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 50)) * 0.92;
      const x = Math.cos(a) * 140 * r, y = Math.sin(a) * 160 * r - 10;
      if (y > 130) continue;
      s += `<circle cx="${x}" cy="${y}" r="${lerp(7, 13, soft)}" fill="#E2B64C" opacity="${lerp(0.55, 0.12, soft)}"/>`;
    }
    s += `<path d="M-52,128 C-44,72 44,72 52,128 C44,170 -44,170 -52,128 Z" fill="#FFF3CC" stroke="#D9A64A" stroke-width="5"/>`;
    // water drops: wobble faster as it gets hotter, then swell into steam bubbles
    const drops = [[-80, -110], [60, -140], [100, -30], [-110, 10], [10, -40], [-30, 70], [80, 60]];
    drops.forEach(([x, y], i) => {
      const hot = o.heat || 0, f = 2 + 10 * hot;
      const jx = x + Math.sin(t * f + i * 2) * (3 + 10 * hot + shiver), jy = y + Math.cos(t * f * 1.1 + i) * (3 + 10 * hot + shiver);
      const st = clamp(steam * 1.6 - i * 0.09);
      if (st < 1) s += `<g transform="translate(${jx} ${jy}) scale(${1 - st})">${dropMini(t + i)}</g>`;
      if (st > 0) {
        const r = 14 + 30 * eo(st);
        s += `<g transform="translate(${jx} ${jy})"><circle r="${r}" fill="#FFFFFF" fill-opacity="0.92" stroke="#9FB3C8" stroke-width="5"/><ellipse cx="${-r * 0.35}" cy="${-r * 0.4}" rx="${r * 0.3}" ry="${r * 0.18}" fill="#FFF"/>${st > 0.6 ? `<circle cx="${-r * 0.3}" cy="${-r * 0.05}" r="4" fill="${INK}"/><circle cx="${r * 0.3}" cy="${-r * 0.05}" r="4" fill="${INK}"/><path d="M${-r * 0.22},${r * 0.25} q${r * 0.22},${r * 0.2} ${r * 0.44},0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>` : ''}</g>`;
      }
    });
    return s;
  }
  function dropMini(t) {
    const blink = (t % 2.7) < 0.12;
    return `<path d="M0,-30 C-14,-10 -22,4 -22,14 C-22,28 -12,36 0,36 C12,36 22,28 22,14 C22,4 14,-10 0,-30 Z" fill="${lg('#BFE8FF', '#3FA8F0')}" stroke="#1F6FB0" stroke-width="5"/>
      <ellipse cx="-8" cy="6" rx="5" ry="8" fill="#FFF" opacity="0.8"/>${blink ? `<path d="M-9,16 h6 M5,16 h6" stroke="${INK}" stroke-width="3"/>` : `<circle cx="-6" cy="16" r="3.5" fill="${INK}"/><circle cx="8" cy="16" r="3.5" fill="${INK}"/>`}`;
  }
  // label with a leader line pointing at (px, py)
  function callout(x, y, px, py, text, k, col = INK) {
    if (k <= 0) return '';
    const w = 50 + MK.textW(text, 34, 800) * 0.92, s = eb(clamp(k));
    return `<path d="M${x},${y} L${lerp(x, px, clamp(k * 1.5))},${lerp(y, py, clamp(k * 1.5))}" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 12"/>
      <circle cx="${px}" cy="${py}" r="${10 * clamp(k * 2 - 1)}" fill="#FFF" stroke="${INK}" stroke-width="5"/>
      <g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="${-w / 2}" y="-34" width="${w}" height="68" rx="34" fill="#FFF" stroke="${col}" stroke-width="6"/>
      <text y="12" text-anchor="middle" font-weight="900" font-size="34" fill="${col}" data-k="label">${esc(text)}</text></g>`;
  }
  function flames(cx, y, w, t, k = 1) {
    let s = '';
    for (let i = 0; i < 7; i++) {
      const x = cx - w / 2 + (i + 0.5) * w / 7, h = (70 + 30 * Math.sin(t * 11 + i * 1.7)) * k;
      s += `<path d="M${x - 26},${y} C${x - 30},${y - h * 0.5} ${x - 6},${y - h * 0.7} ${x},${y - h} C${x + 6},${y - h * 0.7} ${x + 30},${y - h * 0.5} ${x + 26},${y} Z" fill="${lg('#FFE45C', '#FF5F1F')}" stroke="#C2410C" stroke-width="5" stroke-linejoin="round"/>`;
      s += `<path d="M${x - 10},${y} C${x - 12},${y - h * 0.3} ${x - 2},${y - h * 0.45} ${x},${y - h * 0.55} C${x + 2},${y - h * 0.45} ${x + 12},${y - h * 0.3} ${x + 10},${y} Z" fill="#FFF6B0"/>`;
    }
    return s;
  }
  function pan(cx, y, w) {
    return `<g filter="url(#shadow)"><rect x="${cx + w / 2 - 20}" y="${y - 22}" width="300" height="40" rx="20" fill="#3B3F47" stroke="#1E2126" stroke-width="6" transform="rotate(-8 ${cx + w / 2} ${y})"/>
      <path d="M${cx - w / 2},${y - 30} L${cx + w / 2},${y - 30} L${cx + w / 2 - 40},${y + 40} L${cx - w / 2 + 40},${y + 40} Z" fill="${lg('#5A606B', '#2C3037')}" stroke="#1E2126" stroke-width="7" stroke-linejoin="round"/>
      <ellipse cx="${cx}" cy="${y - 30}" rx="${w / 2}" ry="26" fill="#2A2E35" stroke="#1E2126" stroke-width="6"/><path d="M${cx - w / 2 + 40},${y - 18} h${w * 0.3}" stroke="#FFF" stroke-width="6" stroke-linecap="round" opacity="0.25"/></g>`;
  }
  function thermometer(x, y, h, v, vmax, label) {
    const k = clamp(v / vmax), top = y + 30, bot = y + h - 60, lvl = lerp(bot, top, k);
    return MK.card(x - 80, y - 70, 160, h + 120) + `<rect x="${x - 22}" y="${top - 10}" width="44" height="${bot - top + 30}" rx="22" fill="#FFF" stroke="${INK}" stroke-width="6"/>
      <rect x="${x - 11}" y="${lvl}" width="22" height="${bot - lvl + 20}" rx="11" fill="#FF4B3E"/><circle cx="${x}" cy="${bot + 34}" r="36" fill="#FF4B3E" stroke="${INK}" stroke-width="6"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${x + 24}" y="${lerp(bot, top, i / 4) - 2}" width="18" height="5" fill="${INK}"/>`).join('')}
      <text x="${x}" y="${y - 22}" text-anchor="middle" font-weight="900" font-size="40" fill="#FF4B3E" stroke="${INK}" stroke-width="7" paint-order="stroke" data-k="widget">${Math.round(v)}°C</text>
      <text x="${x}" y="${y + h + 34}" text-anchor="middle" font-weight="800" font-size="24" fill="#7A6A60" data-k="widget">${esc(label)}</text>`;
  }
  function gauge(x, y, r, k, text, label) {
    const a = lerp(-120, 120, clamp(k)) * Math.PI / 180;
    let s = MK.card(x - r - 30, y - r - 30, 2 * r + 60, 2 * r + 120) + `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF" stroke="${INK}" stroke-width="7"/>`;
    s += `<path d="M${x + r * 0.78 * Math.sin(Math.PI / 3)},${y - r * 0.78 * Math.cos(Math.PI / 3)} A${r * 0.78},${r * 0.78} 0 0 1 ${x + r * 0.78 * Math.sin(2 * Math.PI / 3)},${y - r * 0.78 * Math.cos(2 * Math.PI / 3)}" fill="none" stroke="#FF4B3E" stroke-width="14"/>`;
    for (let i = 0; i <= 8; i++) { const b = lerp(-120, 120, i / 8) * Math.PI / 180; s += `<line x1="${x + Math.sin(b) * r * 0.86}" y1="${y - Math.cos(b) * r * 0.86}" x2="${x + Math.sin(b) * r * 0.97}" y2="${y - Math.cos(b) * r * 0.97}" stroke="${INK}" stroke-width="5"/>`; }
    s += `<line x1="${x}" y1="${y}" x2="${x + Math.sin(a) * r * 0.8}" y2="${y - Math.cos(a) * r * 0.8}" stroke="#E0464E" stroke-width="9" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="13" fill="${INK}"/>`;
    s += `<text x="${x}" y="${y + r + 50}" text-anchor="middle" font-weight="900" font-size="38" fill="#E0464E" stroke="${INK}" stroke-width="2" data-k="widget">${esc(text)}</text>`;
    s += `<text x="${x}" y="${y - r - 2}" text-anchor="middle" font-weight="800" font-size="24" fill="#7A6A60" data-k="widget" transform="translate(0 ${-6})">${esc(label)}</text>`;
    return s;
  }
  const kernelAt = (x, y, size, inner, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${size / 500})"><g filter="url(#shadow)">${inner}</g></g>`;

  // ---------------------------------------------------------------- kernel_cutaway
  // The kernel slides in, splits into two halves, and the cut face shows what is inside.
  MK.TEMPLATES.kernel_cutaway = {
    custom: true,
    desc: 'Popcorn: a kernel splits open; labels point at the hard hull, the starch and the water drops.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', labels: 'text_list' },
    draw(p, tl, d, t, L) {
      const lab = p.labels || ['hard hull', 'starch', 'water'];
      const inK = eb(seg(tl, 0, 0.5)), cut = eio(seg(tl, 0.75, 1.25));
      const X = 470, Y = 360 + bob(t, 6, 1.8), S = 540;
      let st = `<circle cx="${X}" cy="${Y}" r="${320 + 12 * Math.sin(t * 2.4)}" fill="url(#burst)" opacity="0.8"/>`;
      // slash across the kernel just before it opens
      const sl = seg(tl, 0.55, 0.8);
      if (sl > 0 && sl < 1) st += `<path d="M${X},${Y - 330} L${X},${lerp(Y - 330, Y + 330, sl)}" stroke="#FFF" stroke-width="16" stroke-linecap="round" opacity="${1 - sl * 0.3}"/>`;
      if (cut <= 0) {
        st += `<g transform="translate(0 ${(1 - inK) * 500})">${kernelAt(X, Y, S, kernelSkin(), 4 * Math.sin(t * 2))}</g>`;
      } else {
        // two halves: each shows its share of the cut face; the back half keeps its skin edge
        const gap = 70 * cut, cs = crossSection(t);
        st += `<clipPath id="kcL"><rect x="-300" y="-300" width="300" height="620"/></clipPath><clipPath id="kcR"><rect x="0" y="-300" width="300" height="620"/></clipPath>`;
        st += `<g transform="translate(${X - gap} ${Y}) rotate(${-6 * cut}) scale(${S / 500})"><g filter="url(#shadow)"><g clip-path="url(#kcL)">${cs}</g></g></g>`;
        st += `<g transform="translate(${X + gap} ${Y}) rotate(${6 * cut}) scale(${S / 500})"><g filter="url(#shadow)"><g clip-path="url(#kcR)">${cs}</g></g></g>`;
        if (cut < 1) st += `<circle cx="${X}" cy="${Y}" r="${200 * cut}" fill="#FFF" opacity="${0.8 * (1 - cut)}"/>`;
        const s = S / 500, at = (lx, ly, side) => [X + side * gap + lx * s, Y + ly * s];
        const [hx, hy] = at(-185, -40, -1), [sx, sy] = at(-60, -60, -1), [wx, wy] = at(100, -30, 1);
        const k0 = 1.4, step = Math.max(0.7, (d - 2.2) / 3);
        st += callout(170, 120, hx, hy, lab[0], seg(tl, k0, k0 + 0.5), '#C2410C');
        st += callout(190, 640, sx, sy + 120, lab[1], seg(tl, k0 + step, k0 + step + 0.5), '#9A6A10');
        st += callout(830, 140, wx, wy, lab[2], seg(tl, k0 + 2 * step, k0 + 2 * step + 0.5), '#1F6FB0');
      }
      return { bg: p.bg || 'micro', stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };

  // ---------------------------------------------------------------- kernel_heat
  // The cut-open kernel sits in a hot pan: temperature climbs, drops turn to steam, pressure needle rises,
  // the starch goes soft and the hull strains.
  MK.TEMPLATES.kernel_heat = {
    custom: true,
    desc: 'Popcorn: a cut-open kernel in a hot pan; thermometer climbs, water turns to steam, pressure gauge rises.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', temp: 'num', pressure_text: 'text', soft_label: 'text' },
    draw(p, tl, d, t, L) {
      const heat = eio(seg(tl, 0.3, d * 0.85)), temp = lerp(20, p.temp || 180, heat);
      const steam = seg(heat, 0.35, 0.9), soft = seg(heat, 0.55, 0.95), press = eo(seg(heat, 0.4, 1));
      const swell = 1 + 0.07 * press, shiver = 7 * press;
      const sx = Math.sin(t * 38) * shiver * 0.6;
      let st = flames(510, 700, 420, t, 0.4 + 0.6 * heat) + pan(510, 650, 520);
      st += `<g transform="translate(${510 + sx} ${360}) scale(${swell})">${kernelAt(0, 0, 480, crossSection(t, { heat, steam, soft, strain: press, shiver: 4 * press }), 2 * Math.sin(t * 3))}</g>`;
      // heat waves rising from the pan
      for (let i = 0; i < 4; i++) { const q = (t * 0.6 + i / 4) % 1; st += `<path d="M${330 + i * 120},${600 - q * 120} q-18,-30 0,-60 q18,-30 0,-60" fill="none" stroke="#FF8A1F" stroke-width="8" stroke-linecap="round" opacity="${heat * 0.7 * (1 - q)}"/>`; }
      st += thermometer(135, 150, 380, temp, p.temp || 180, 'temperature');
      st += gauge(890, 210, 95, press, p.pressure_text || '9× air', 'steam pressure');
      if (soft > 0.3 && p.soft_label) st += `<g transform="translate(510 ${52 + bob(t, 6, 3)}) scale(${eb(seg(soft, 0.3, 0.7))})" filter="url(#soft)"><rect x="-150" y="-36" width="300" height="72" rx="36" fill="#FFF8E6" stroke="#C98A2A" stroke-width="6"/><text y="13" text-anchor="middle" font-weight="900" font-size="36" fill="#9A6A10" data-k="label">${esc(p.soft_label)}</text></g>`;
      return { bg: p.bg || 'kitchen', stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };

  // ---------------------------------------------------------------- kernel_pop
  // Slow motion: the kernel trembles, the hull cracks, steam blasts out, the starch foams out
  // and the flake jumps on its starch "leg". Other kernels pop after it.
  MK.TEMPLATES.kernel_pop = {
    custom: true,
    desc: 'Popcorn: slow-motion burst; hull cracks, steam rushes out, the starch foams into a popped flake that jumps.',
    fields: { bg: 'bg', chapter: 'text', title: 'lines', badge: 'text', size_text: 'text' },
    draw(p, tl, d, t, L) {
      const tb = Math.min(1.6, d * 0.3);                  // burst moment
      const pre = seg(tl, 0, tb), crack = seg(tl, tb - 0.5, tb), b = seg(tl, tb, tb + 0.9);
      const X = 500;
      let st = flames(500, 700, 420, t, 0.9) + pan(500, 650, 520);
      // jump: the flake leaves the pan on its starch leg, arcs up, lands
      const jt = seg(tl, tb + 0.1, tb + 1.6), jy = -300 * 4 * jt * (1 - jt), rot = 200 * eo(jt);
      const Y = 470 + jy;
      if (b <= 0) {
        const sh = 10 * pre * pre * Math.sin(t * 50);
        let k = kernelSkin();
        if (crack > 0) k += `<path d="M-30,236 L-10,160 L-40,90 L0,20 L-20,-60" fill="none" stroke="#5A2A0C" stroke-width="${10 * crack}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${500 * crack} 600"/>`;
        st += kernelAt(X + sh, 470 + Math.abs(sh) * 0.5, 300 * (1 + 0.08 * pre), k + `<g transform="translate(0 -40) scale(0.85)">${MK.face(pre > 0.6 ? 'worried' : 'smile', t, { skin: '#F7A928' })}</g>`);
        for (let i = 0; i < 6; i++) if (crack > 0) { const q = (t * 2 + i / 6) % 1; st += `<circle cx="${X - 10 + 60 * Math.sin(i * 2)}" cy="${560 - q * 80}" r="${6 + 8 * q}" fill="#FFF" opacity="${crack * (1 - q)}"/>`; }
      } else {
        // shock ring + steam blast
        st += `<circle cx="${X}" cy="470" r="${80 + 520 * eo(b)}" fill="none" stroke="#FFF" stroke-width="${26 * (1 - b)}" opacity="${1 - b}"/>`;
        for (let i = 0; i < 10; i++) {
          const a = i * 0.63 + 0.3, q = seg(tl, tb, tb + 1.2 + 0.05 * i);
          if (q > 0 && q < 1) st += `<g opacity="${1 - q}">${obj('steam', X + Math.cos(a) * 360 * eo(q), 470 + Math.sin(a) * 300 * eo(q) - 80 * q, 70 + 60 * q, { t, ph: i, face: false })}</g>`;
        }
        // hull shards fly off
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + 0.4, q = seg(tl, tb, tb + 1.1);
          if (q < 1) st += `<path transform="translate(${X + Math.cos(a) * 420 * eo(q)} ${470 + Math.sin(a) * 260 * eo(q) + 300 * q * q}) rotate(${i * 60 + 400 * q})" d="M-20,-12 L22,-8 L8,18 Z" fill="#F29A1F" stroke="#6E3410" stroke-width="5" stroke-linejoin="round" opacity="${1 - q * q}"/>`;
        }
        // the foam grows out (elastic), with the starch "leg" pushing on the pan at take-off
        const grow = eb(seg(tl, tb, tb + 0.55));
        if (jt < 0.25) st += `<path d="M${X - 26},${560} C${X - 20},${520} ${X + 20},${520} ${X + 26},${560} L${X + 14},${Y + 40} L${X - 14},${Y + 40} Z" fill="#FFF8E6" stroke="#9C7136" stroke-width="7" opacity="${1 - jt * 4}"/>`;
        st += `<g transform="translate(${X} ${Y}) rotate(${rot}) scale(${lerp(0.3, 1, grow)})">${obj('popcorn_puff', 0, 0, 380, { t, mood: tl < tb + 1.2 ? 'wow' : 'happy', squash: false, wobble: false })}</g>`;
        // POP! comic burst
        const pk = eb(seg(tl, tb, tb + 0.35)), pf = seg(tl, tb + 1.0, tb + 1.5);
        if (pf < 1) st += `<g transform="translate(830 170) rotate(-12) scale(${pk})" opacity="${1 - pf}"><path d="${starPath(0, 0, 150, 100, 12)}" fill="#FFE45C" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><text y="26" text-anchor="middle" font-weight="900" font-size="84" fill="#FF4B3E" stroke="${INK}" stroke-width="6" paint-order="stroke">POP!</text></g>`;
        // more kernels in the pan follow
        [[250, 0.7], [760, 1.1], [380, 1.5], [660, 1.9]].forEach(([x, dt], i) => {
          const q = seg(tl, tb + dt, tb + dt + 0.4), jj = seg(tl, tb + dt, tb + dt + 1.2);
          const yy = 600 - 160 * 4 * jj * (1 - jj);
          st += q <= 0 ? kernelAt(x + 3 * Math.sin(t * 40 + i), 600, 90, kernelSkin(), 20 * i)
            : `<g transform="translate(${x} ${yy}) rotate(${150 * jj}) scale(${eb(q)})">${obj('popcorn_puff', 0, 0, 120, { t, ph: i, face: false, wobble: false })}</g>`;
        });
        // the pan keeps popping: a small flake jumps out every so often until the scene ends
        for (let i = 0; i < 8; i++) {
          const t0 = tb + 2.3 + i * 0.75, q = seg(tl, t0, t0 + 1.1);
          if (q <= 0 || q >= 1) continue;
          const x0 = 260 + rnd(i + 3) * 480, dx = (rnd(i + 9) - 0.5) * 300;
          st += `<circle cx="${x0}" cy="600" r="${60 * eo(seg(q, 0, 0.3))}" fill="none" stroke="#FFF" stroke-width="${8 * (1 - q)}" opacity="${1 - q}"/>`;
          st += `<g transform="translate(${x0 + dx * q} ${600 - 380 * 4 * q * (1 - q)}) rotate(${300 * q}) scale(${eb(seg(q, 0, 0.25))})">${obj('popcorn_puff', 0, 0, 100, { t, ph: i, face: false, wobble: false })}</g>`;
        }
        if (p.size_text) {
          const sk = eb(seg(tl, tb + 1.4, tb + 1.9));
          if (sk > 0) st += `<g transform="translate(205 ${150 + bob(t, 6, 2.5)}) scale(${sk})" filter="url(#soft)"><rect x="-150" y="-46" width="300" height="92" rx="30" fill="#FFF" stroke="${INK}" stroke-width="6"/><text y="15" text-anchor="middle" font-weight="900" font-size="40" fill="#FF8A1F" stroke="${INK}" stroke-width="6" paint-order="stroke" data-k="widget">${esc(p.size_text)}</text></g>`;
        }
      }
      if (p.badge) st += `<g transform="translate(150 70)" opacity="${0.6 + 0.4 * Math.sin(t * 5)}"><rect x="-120" y="-30" width="240" height="60" rx="30" fill="#E0464E"/><circle cx="-88" cy="0" r="10" fill="#FFF"/><text x="12" y="12" text-anchor="middle" font-weight="900" font-size="30" fill="#FFF" data-k="label">${esc(p.badge)}</text></g>`;
      return { bg: p.bg || 'kitchen', stage: st, over: MK.title(L, p.title, seg(tl, 0.1, 0.45)) };
    },
  };
  function starPath(cx, cy, R, r, n) {
    let s = '';
    for (let i = 0; i < 2 * n; i++) { const a = Math.PI * i / n, q = i % 2 ? r : R; s += (i ? 'L' : 'M') + (cx + Math.cos(a) * q * 1.25).toFixed(1) + ',' + (cy + Math.sin(a) * q * 0.8).toFixed(1); }
    return s + 'Z';
  }
  MK.FIELD_TYPES.text_list = 'list of short texts';
})(MK);
