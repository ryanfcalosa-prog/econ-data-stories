// One face for every object, drawn exactly like the onion's face (Molipedia house style).
// Local coordinates: eyes at (-51,-8) and (51,-8), mouth around (0,70); about 230 px wide at scale 1.
(function (MK) {
  const { INK, bob } = MK;
  const MOODS = ['smile', 'happy', 'worried', 'cry', 'wow', 'sly', 'sleepy', 'angry', 'think', 'proud'];

  function face(mood, t, o = {}) {
    if (mood === 'none') return '';
    const [lx, ly] = o.look || (mood === 'think' ? [10, -14] : [0, 0]);
    const blink = (t % 3.3) < 0.12 && !['cry', 'sleepy', 'happy'].includes(mood);
    let f = `<ellipse cx="-71" cy="55" rx="34" ry="18" fill="#FF8FA3" opacity="${mood === 'angry' ? 0.8 : 0.55}"/><ellipse cx="71" cy="55" rx="34" ry="18" fill="#FF8FA3" opacity="${mood === 'angry' ? 0.8 : 0.55}"/>`;
    const arcEyes = (dy, w) => `<path d="M-83,${dy} Q-51,${dy + w} -19,${dy}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M19,${dy} Q51,${dy + w} 83,${dy}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`;
    if (mood === 'happy' || mood === 'proud') f += arcEyes(-2, -36);
    else if (blink) f += arcEyes(-8, 18);
    else if (mood === 'sleepy') {
      f += `<path d="M-85,-6 Q-51,14 -17,-6" fill="#FFF" stroke="${INK}" stroke-width="8"/><path d="M17,-6 Q51,14 85,-6" fill="#FFF" stroke="${INK}" stroke-width="8"/>
            <circle cx="-51" cy="2" r="9" fill="${INK}"/><circle cx="51" cy="2" r="9" fill="${INK}"/>
            <path d="M-88,-8 L-14,-8 M14,-8 L88,-8" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`;
    } else {
      const r = mood === 'wow' ? 0.8 : 1;
      f += `<ellipse cx="-51" cy="-8" rx="38" ry="44" fill="#FFF" stroke="${INK}" stroke-width="6"/><ellipse cx="51" cy="-8" rx="38" ry="44" fill="#FFF" stroke="${INK}" stroke-width="6"/>
      <ellipse cx="${-47 + lx}" cy="${-12 + ly}" rx="${22 * r}" ry="${27 * r}" fill="#2A1810"/><ellipse cx="${55 + lx}" cy="${-12 + ly}" rx="${22 * r}" ry="${27 * r}" fill="#2A1810"/>
      <circle cx="${-39 + lx}" cy="${-23 + ly}" r="9" fill="#FFF"/><circle cx="${63 + lx}" cy="${-23 + ly}" r="9" fill="#FFF"/>`;
      if (mood === 'sly') f += `<path d="M-92,-30 Q-51,-14 -10,-30 L-10,-56 L-92,-56 Z M10,-30 Q51,-14 92,-30 L92,-56 L10,-56 Z" fill="${o.skin || '#F2B254'}"/><path d="M-90,-30 Q-51,-14 -12,-30 M12,-30 Q51,-14 90,-30" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
    }
    // brows
    const br = {
      worried: ['M-88,-66 Q-62,-84 -28,-70', 'M28,-70 Q62,-84 88,-66', -10, 10],
      cry: ['M-88,-66 Q-62,-84 -28,-70', 'M28,-70 Q62,-84 88,-66', -10, 10],
      angry: ['M-88,-80 Q-60,-70 -26,-56', 'M26,-56 Q60,-70 88,-80', 0, 0],
      wow: ['M-86,-84 Q-56,-104 -24,-88', 'M24,-88 Q56,-104 86,-84', 0, 0],
      think: ['M-86,-70 Q-60,-86 -26,-76', 'M26,-84 Q60,-100 86,-86', 0, 0],
    }[mood] || ['M-88,-60 Q-60,-76 -28,-66', 'M28,-66 Q60,-76 88,-60', 0, 0];
    f += `<path d="${br[0]}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" transform="rotate(${br[2]} -58 -70)"/><path d="${br[1]}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" transform="rotate(${br[3]} 58 -70)"/>`;
    // mouths
    if (mood === 'cry') {
      f += `<path d="M-29,70 Q-15,52 0,66 Q15,52 29,70 Q19,110 0,108 Q-19,110 -29,70 Z" fill="#6E1F2E" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-15,96 Q0,84 15,96 Q7,106 0,106 Q-7,106 -15,96 Z" fill="#FF7A8E"/>`;
      const k = (t * 1.6) % 1;
      f += `<path d="M-93,10 C-109,40 -111,80 -97,110 C-89,90 -85,50 -93,10 Z" fill="url(#tearG)" stroke="#1F7CC4" stroke-width="4"/>
      <path d="M93,10 C109,40 111,80 97,110 C89,90 85,50 93,10 Z" fill="url(#tearG)" stroke="#1F7CC4" stroke-width="4"/>
      <g fill="url(#tearG)" stroke="#1F7CC4" stroke-width="4" opacity="${1 - k}"><path transform="translate(${-30 * k} ${70 * k})" d="M-101,110 c-10,14 -10,26 0,30 c10,-4 10,-16 0,-30 z"/><path transform="translate(${30 * k} ${70 * k})" d="M101,106 c-10,14 -10,26 0,30 c10,-4 10,-16 0,-30 z"/></g>`;
    } else if (mood === 'happy' || mood === 'smile' || mood === 'proud') {
      f += `<path d="M-29,62 Q0,${mood === 'smile' ? 100 : 112} 29,62 Q0,76 -29,62 Z" fill="#6E1F2E" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
    } else if (mood === 'wow') {
      f += `<ellipse cx="0" cy="82" rx="24" ry="30" fill="#6E1F2E" stroke="${INK}" stroke-width="6"/><ellipse cx="0" cy="96" rx="12" ry="8" fill="#FF7A8E"/>`;
    } else if (mood === 'sly') {
      f += `<path d="M-24,66 Q4,84 30,60" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
    } else if (mood === 'sleepy') {
      f += `<ellipse cx="0" cy="78" rx="${14 + 6 * Math.sin(t * 2)}" ry="${18 + 6 * Math.sin(t * 2)}" fill="#6E1F2E" stroke="${INK}" stroke-width="6"/>`;
    } else if (mood === 'angry') {
      f += `<path d="M-30,84 Q0,60 30,84" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`;
    } else if (mood === 'think') {
      f += `<path d="M-20,76 Q0,70 22,80" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
    } else {   // worried
      f += `<ellipse cx="0" cy="80" rx="20" ry="24" fill="#6E1F2E" stroke="${INK}" stroke-width="6"/>`;
    }
    if (mood === 'worried' || mood === 'angry') f += `<path transform="translate(118 ${-70 + bob(t, 4, 3)})" d="M0,-22 C-14,0 -14,14 0,18 C14,14 14,0 0,-22 Z" fill="#BFE8FF" stroke="#1F7CC4" stroke-width="4"/>`;
    return `<g>${f}</g>`;
  }
  MK.DEFS.tearG = `<linearGradient id="tearG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE8FF"/><stop offset="1" stop-color="#3FA8F0"/></linearGradient>`;
  Object.assign(MK, { face, MOODS });
})(MK);
