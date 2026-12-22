// Backgrounds: full-frame sets drawn for any layout (L.W x L.H). The floor/counter line sits at
// stage y = 700, so objects placed on the stage stand on it in every format.
(function (MK) {
  const { lg, rg, bob, rnd, toScreen } = MK;
  const floorY = L => toScreen(L, 0, 700)[1];

  function room(L, wallA, wallB, topA, topB, frontA, frontB, tiles = true) {
    const { W, H } = L, cy = floorY(L);
    return `<rect width="${W}" height="${H}" fill="${lg(wallA, wallB)}"/>
    ${tiles ? `<rect width="${W}" height="${cy + 20}" fill="url(#tiles)"/>` : ''}
    <rect width="${W}" height="${cy}" fill="url(#glow)"/>
    <g opacity="0.3"><polygon points="${W * 0.04},0 ${W * 0.24},0 ${W * 0.48},${cy} ${W * 0.21},${cy}" fill="#FFF"/></g>
    <rect x="0" y="${cy}" width="${W}" height="56" fill="${lg(topA, topB)}"/>
    <rect x="0" y="${cy}" width="${W}" height="8" fill="#FFF" opacity="0.35"/>
    <rect x="0" y="${cy + 56}" width="${W}" height="${H}" fill="${lg(frontA, frontB)}"/>`;
  }
  function floaters(L, t, n, col, op = 0.5, speed = 30) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = rnd(i) * L.W, y = ((rnd(i + 50) * L.H + t * speed * (0.5 + rnd(i + 9))) % L.H);
      s += `<circle cx="${x}" cy="${L.H - y}" r="${4 + (i % 4) * 3}" fill="${col}" opacity="${op}"/>`;
    }
    return s;
  }
  const BG = {
    kitchen: { desc: 'warm kitchen wall + wooden counter (food, cooking)', draw: (L, t) => room(L, '#FFF1E2', '#FFD8BC', '#D99C68', '#B9784A', '#9A6240', '#6E412A') },
    bathroom: { desc: 'blue tiled bathroom + white counter (soap, teeth, water, hygiene)', draw: (L, t) => room(L, '#EAF6FF', '#BFE3FA', '#FFFFFF', '#DDE7EE', '#9EC7E0', '#6E9EBD') },
    bedroom: { desc: 'cosy night bedroom, purple wall (sleep, dreams, night)', draw: (L, t) => room(L, '#3B2F6B', '#5B4A8F', '#C9A27A', '#A47E5A', '#6B4F3A', '#4A3526', false) + floaters(L, t, 24, '#FFF6B0', 0.6, 4) },
    lab: { desc: 'bright science lab, mint wall + white bench (experiments, chemistry)', draw: (L, t) => room(L, '#E9FFF8', '#BDF0E0', '#FFFFFF', '#E3ECEA', '#8FCDBB', '#5FA38F') },
    living_room: { desc: 'living room, peach wall + wooden floor (home objects, phone, TV, pets)', draw: (L, t) => room(L, '#FFEFE8', '#FFD2C2', '#E0A877', '#C48A5A', '#B07A50', '#875A38', false) },
    outdoors: {
      desc: 'sunny park: sky, hills, grass (nature, weather, animals, plants)', draw: (L, t) => {
        const { W, H } = L, cy = floorY(L);
        let s = `<rect width="${W}" height="${H}" fill="${lg('#8FD8FF', '#D9F3FF')}"/>`;
        for (let i = 0; i < 4; i++) { const x = ((i * 0.33 * W + t * 12 * (1 + i % 2)) % (W + 400)) - 200, y = 120 + i * 90; s += `<g opacity="0.85" transform="translate(${x} ${y}) scale(${0.8 + (i % 2) * 0.4})"><ellipse rx="110" ry="42" fill="#FFF"/><ellipse cx="-50" cy="-24" rx="60" ry="44" fill="#FFF"/><ellipse cx="40" cy="-30" rx="70" ry="52" fill="#FFF"/></g>`; }
        s += `<ellipse cx="${W * 0.2}" cy="${cy + 30}" rx="${W * 0.55}" ry="190" fill="#9BD86B"/><ellipse cx="${W * 0.85}" cy="${cy + 50}" rx="${W * 0.5}" ry="170" fill="#86C957"/>
        <rect y="${cy + 40}" width="${W}" height="${H}" fill="${lg('#7CC44E', '#4E9A32')}"/>`;
        for (let i = 0; i < 30; i++) s += `<path d="M${rnd(i) * W},${cy + 80 + rnd(i + 3) * (H - cy)} l-8,-26 l8,10 l8,-14 l-2,30 z" fill="#3F8A2A" opacity="0.6"/>`;
        return s;
      }
    },
    sky: { desc: 'open blue sky with light dots (questions, big ideas, flying, air)', draw: (L, t) => `<rect width="${L.W}" height="${L.H}" fill="${lg('#7FD3FF', '#3D8BFF')}"/>` + floaters(L, t, 14, '#FFF', 0.4, 60) },
    space: {
      desc: 'night sky / outer space with stars (planets, moon, sun, light, time)', draw: (L, t) => {
        let s = `<rect width="${L.W}" height="${L.H}" fill="${lg('#0E1440', '#2A1C5A')}"/>`;
        for (let i = 0; i < 70; i++) s += `<circle cx="${rnd(i) * L.W}" cy="${rnd(i + 99) * L.H}" r="${1.5 + rnd(i + 7) * 3}" fill="#FFF" opacity="${0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))}"/>`;
        return s;
      }
    },
    underwater: {
      desc: 'sea underwater, blue with bubbles (ocean, fish, water, salt, swimming)', draw: (L, t) => {
        let s = `<rect width="${L.W}" height="${L.H}" fill="${lg('#5FD0F0', '#1C5FA8')}"/>`;
        for (let i = 0; i < 5; i++) s += `<polygon points="${i * L.W / 5},0 ${(i + 0.4) * L.W / 5},0 ${(i + 0.9) * L.W / 5},${L.H * 0.7} ${(i + 0.5) * L.W / 5},${L.H * 0.7}" fill="#FFF" opacity="0.07"/>`;
        s += floaters(L, t, 26, '#E8FBFF', 0.5, 80);
        const cy = floorY(L);
        return s + `<rect y="${cy + 40}" width="${L.W}" height="${L.H}" fill="${lg('#F2D7A0', '#D9B377')}"/>`;
      }
    },
    micro: {
      desc: 'zoomed-in microscope view, warm cells (inside food, inside the body, molecules)', draw: (L, t, o = {}) => {
        const c = o.tint || ['#FFF6DC', '#F6D98B', '#E7B95A'];
        let s = `<rect width="${L.W}" height="${L.H}" fill="${rg(c[0], c[0], c[1], 0.5, 0.4)}"/>`;
        for (let i = 0; i < 9; i++) {
          const x = rnd(i + 3) * L.W - 120, y = rnd(i + 30) * L.H - 80;
          s += `<rect x="${x}" y="${y + bob(t, 6, 1.2, i)}" width="${240 + rnd(i) * 120}" height="${180 + rnd(i + 1) * 90}" rx="60" fill="#FFF8E4" stroke="${c[2]}" stroke-width="10" opacity="0.7"/>`;
        }
        return s + floaters(L, t, 18, '#FFF', 0.55, 30);
      }
    },
    body: { desc: 'soft skin-pink close-up (inside the body: eyes, nose, tongue, brain, stomach)', draw: (L, t) => `<rect width="${L.W}" height="${L.H}" fill="${rg('#FFE3CF', '#FFD0B5', '#F6B996', 0.5, 0.4)}"/>` + floaters(L, t, 16, '#FFF', 0.35, 20) },
    city: {
      desc: 'city street skyline (cars, traffic, buildings, money, work)', draw: (L, t) => {
        const { W, H } = L, cy = floorY(L);
        let s = `<rect width="${W}" height="${H}" fill="${lg('#FFD9A8', '#FFB3A0')}"/>`;
        for (let i = 0; i < 9; i++) { const w = 130 + rnd(i) * 90, h = 260 + rnd(i + 4) * 420, x = i * W / 8 - 40; s += `<rect x="${x}" y="${cy - h}" width="${w}" height="${h + 10}" rx="10" fill="${['#8C7AB8', '#7466A8', '#A08CC8'][i % 3]}" opacity="0.85"/>`; for (let r = 0; r < h / 70 - 1; r++) s += `<rect x="${x + 22}" y="${cy - h + 30 + r * 70}" width="${w - 44}" height="26" rx="6" fill="#FFE9A8" opacity="0.55"/>`; }
        return s + `<rect y="${cy}" width="${W}" height="${H}" fill="${lg('#6E6A80', '#4A465C')}"/><rect y="${cy + 120}" width="${W}" height="14" fill="#FFF" opacity="0.5" stroke-dasharray="60 40"/>`;
      }
    },
  };
  Object.assign(MK, { BG, floorY });
})(MK);
