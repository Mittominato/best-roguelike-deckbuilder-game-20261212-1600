// Hand-drawn inline SVG fighters for Ember & Tide: the lantern-keeper hero
// and every creature of the drowned archipelago. Pure vector shapes with
// gradients — no image files — each with glowing eyes and a readable
// silhouette at screenshot size.

function svgWrap(inner, viewBox = '0 0 200 220') {
  return `<svg viewBox="${viewBox}" width="200" height="220" role="img" aria-hidden="true">${inner}</svg>`;
}
const eyes = (x1, y, x2, colour = '#ffd166', r = 4.5) =>
  `<circle cx="${x1}" cy="${y}" r="${r}" fill="${colour}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${colour}"/>`;

export function heroArt() {
  return svgWrap(`
    <defs><linearGradient id="coat" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b7a8c"/><stop offset="1" stop-color="#0d3a4a"/></linearGradient>
    <radialGradient id="lamp" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#ffb35c"/><stop offset="1" stop-color="#ff7b54" stop-opacity=".15"/>
    </radialGradient></defs>
    <ellipse cx="100" cy="208" rx="52" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M62 206 L74 96 Q100 82 126 96 L140 206 Q100 194 62 206Z" fill="url(#coat)"/>
    <path d="M74 96 L100 206 L126 96 Q100 86 74 96Z" fill="#124a5e" opacity=".65"/>
    <rect x="70" y="150" width="62" height="10" rx="4" fill="#7a3a10"/>
    <rect x="94" y="148" width="14" height="14" rx="3" fill="#ffd166"/>
    <circle cx="100" cy="66" r="27" fill="#f0c297"/>
    <path d="M66 58 Q100 26 134 58 L140 66 Q100 52 60 66Z" fill="#5c3a17"/>
    <rect x="80" y="30" width="40" height="26" rx="7" fill="#7a4a1d"/>
    <path d="M84 88 Q100 100 116 88 L112 112 Q100 120 88 112Z" fill="#e8e2d4"/>
    ${eyes(90, 66, 110, '#263238', 3.6)}
    <path d="M126 104 Q152 118 158 142" stroke="#f0c297" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="160" cy="158" r="34" fill="url(#lamp)"/>
    <rect x="146" y="136" width="28" height="38" rx="7" fill="#3a2a12" stroke="#ffd166" stroke-width="3"/>
    <circle cx="160" cy="155" r="10" fill="#fff3c4"/>
    <path d="M74 104 Q52 128 56 156" stroke="#1d5a6e" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M56 156 L40 196" stroke="#c99b3f" stroke-width="6" stroke-linecap="round"/>
    <path d="M40 196 l-7 12 M40 196 l8 11" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/>`);
}

const ART = {
  crab: () => svgWrap(`
    <ellipse cx="100" cy="204" rx="66" ry="10" fill="rgba(0,0,0,.4)"/>
    ${[0,1,2].map(i => `<path d="M46 ${150+i*16} Q16 ${156+i*16} 8 ${186+i*8}" stroke="#a83a1d" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M154 ${150+i*16} Q184 ${156+i*16} 192 ${186+i*8}" stroke="#a83a1d" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M34 128 Q30 72 100 66 Q170 72 166 128 Q166 168 100 170 Q34 168 34 128Z" fill="#c64a24"/>
    <path d="M48 112 Q100 84 152 112 Q140 150 100 152 Q60 150 48 112Z" fill="#e06a35"/>
    <path d="M40 92 l-24 -34 q26 -12 40 8 q8 18 -16 26Z" fill="#e06a35"/>
    <path d="M160 92 l24 -34 q-26 -12 -40 8 q-8 18 16 26Z" fill="#e06a35"/>
    <path d="M70 70 Q66 44 78 34 M130 70 Q134 44 122 34" stroke="#a83a1d" stroke-width="7" fill="none"/>
    <circle cx="78" cy="32" r="10" fill="#f7ead0"/><circle cx="122" cy="32" r="10" fill="#f7ead0"/>
    <circle cx="78" cy="32" r="5" fill="#263238"/><circle cx="122" cy="32" r="5" fill="#263238"/>
    <path d="M78 140 q22 12 44 0" stroke="#7a2410" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${[64,86,108,130].map(x => `<circle cx="${x}" cy="96" r="6" fill="#8a2d10" opacity=".55"/>`).join('')}`),
  eel: () => svgWrap(`
    <ellipse cx="100" cy="206" rx="58" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M40 204 Q30 130 74 118 Q122 106 108 62 Q100 34 128 24" stroke="#1d7a6e" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M40 204 Q30 130 74 118 Q122 106 108 62" stroke="#2fae9c" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="132" cy="26" r="17" fill="#2fae9c"/>
    <path d="M146 20 l26 7 -25 10Z" fill="#1d7a6e"/>
    <circle cx="128" cy="22" r="5" fill="#ffd166"/>
    <circle cx="160" cy="6" r="13" fill="#ffe9b0" opacity=".9"/>
    <path d="M160 19 Q150 26 140 28" stroke="#0f6a63" stroke-width="4" fill="none"/>
    ${[70,96,122,150].map((y,i) => `<path d="M${58-i*4} ${y+34} q-24 4 -30 22 q20 4 34 -8Z" fill="#ffd166" opacity=".8"/>`).join('')}`),
  sailor: () => svgWrap(`
    <ellipse cx="100" cy="208" rx="50" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M60 208 L70 98 Q100 84 130 98 L142 208 L122 192 L104 208 L86 192 L70 206Z" fill="#3d5a73" opacity=".94"/>
    <path d="M70 98 L100 208 L130 98 Q100 88 70 98Z" fill="#2b4257" opacity=".8"/>
    <circle cx="100" cy="64" r="27" fill="#b9d6d2"/>
    <path d="M64 56 Q100 30 136 56 L142 64 Q100 50 58 64Z" fill="#22384c"/>
    ${eyes(90, 64, 110, '#7ef0e2', 4)}
    <path d="M88 84 q12 8 24 0" stroke="#3d5a73" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${[0,1,2].map(i => `<path d="M${72+i*24} 128 q4 26 -2 44" stroke="#7ef0e2" stroke-width="4" fill="none" opacity=".5"/>`).join('')}
    <path d="M130 108 Q158 96 168 70" stroke="#b9d6d2" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M168 70 L186 30" stroke="#cfd8dc" stroke-width="7" stroke-linecap="round"/>
    <path d="M186 30 l8 -12 -2 16Z" fill="#eceff1"/>`),
  wraith: () => svgWrap(`
    <ellipse cx="100" cy="208" rx="54" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M100 22 Q150 40 146 110 Q144 168 158 206 L128 186 L108 208 L90 184 L68 206 L54 182 Q52 120 58 76 Q66 32 100 22Z" fill="#14532d"/>
    <path d="M100 34 Q134 50 132 108 Q130 156 140 188 L116 170 L100 192 L82 168 L64 188 Q60 120 68 80 Q76 42 100 34Z" fill="#1d7a45" opacity=".85"/>
    <ellipse cx="100" cy="74" rx="27" ry="32" fill="#06281a"/>
    ${eyes(89, 70, 111, '#a7f36a', 5)}
    <ellipse cx="100" cy="94" rx="8" ry="12" fill="#a7f36a" opacity=".8"/>
    ${[0,1,2,3].map(i => `<path d="M${62+i*24} 150 q-8 30 4 52" stroke="#2fae5c" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}
    <path d="M56 108 Q26 122 18 152 M144 108 Q174 122 182 152" stroke="#1d7a45" stroke-width="12" fill="none" stroke-linecap="round"/>`),
  gull: () => svgWrap(`
    <ellipse cx="100" cy="206" rx="46" ry="8" fill="rgba(0,0,0,.4)"/>
    <path d="M96 108 Q40 60 8 74 Q44 128 92 132Z" fill="#90a4ae"/>
    <path d="M108 108 Q164 52 194 70 Q156 128 112 132Z" fill="#b0bec5"/>
    <ellipse cx="102" cy="132" rx="38" ry="52" fill="#eceff1"/>
    <ellipse cx="102" cy="148" rx="26" ry="36" fill="#cfd8dc"/>
    <circle cx="102" cy="72" r="26" fill="#eceff1"/>
    <path d="M124 72 l42 10 -40 14Z" fill="#f2a03d"/>
    <circle cx="108" cy="66" r="5" fill="#263238"/>
    <path d="M84 52 q18 -14 34 -2" stroke="#607d8b" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M88 184 l-4 20 M116 184 l4 20" stroke="#f2a03d" stroke-width="6" stroke-linecap="round"/>
    <path d="M70 118 q-14 10 -12 26 M134 118 q14 10 12 26" stroke="#78909c" stroke-width="6" fill="none"/>`),
  jelly: () => svgWrap(`
    <ellipse cx="100" cy="208" rx="52" ry="9" fill="rgba(0,0,0,.4)"/>
    ${[0,1,2,3,4].map(i => `<path d="M${56+i*22} 118 q${i%2?14:-14} 34 0 62 q${i%2?-10:10} 18 0 30" stroke="#b79ced" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}
    <path d="M34 118 Q34 40 100 36 Q166 40 166 118 Q132 100 100 116 Q68 100 34 118Z" fill="#8e6fd8" opacity=".92"/>
    <path d="M52 104 Q56 56 100 52 Q144 56 148 104 Q124 90 100 102 Q76 90 52 104Z" fill="#c3aef2" opacity=".9"/>
    <circle cx="100" cy="80" r="17" fill="#ffd166" opacity=".9"/>
    ${eyes(84, 76, 116, '#2a1a4a', 4.5)}
    ${[64,100,136].map(x => `<circle cx="${x}" cy="58" r="5" fill="#ece4ff" opacity=".8"/>`).join('')}`),
  brute: () => svgWrap(`
    <ellipse cx="100" cy="208" rx="64" ry="10" fill="rgba(0,0,0,.4)"/>
    <path d="M44 206 L54 92 Q100 70 146 92 L158 206Z" fill="#5d4a33"/>
    <path d="M54 92 Q100 70 146 92 L150 140 Q100 122 50 140Z" fill="#77603f"/>
    ${[66,92,118,138].map((x,i) => `<circle cx="${x}" cy="${104+(i%2)*22}" r="${10+(i%3)*3}" fill="#cfc4a8"/><circle cx="${x}" cy="${104+(i%2)*22}" r="4" fill="#8a7a55"/>`).join('')}
    <circle cx="100" cy="62" r="26" fill="#77603f"/>
    <path d="M72 52 Q100 30 128 52 L124 38 Q100 26 76 38Z" fill="#cfc4a8"/>
    ${eyes(90, 62, 110, '#ffb35c', 4.5)}
    <path d="M84 80 h32" stroke="#33240f" stroke-width="6" stroke-linecap="round"/>
    <path d="M52 108 Q18 128 16 168" stroke="#5d4a33" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path d="M148 108 Q182 128 184 168" stroke="#5d4a33" stroke-width="22" fill="none" stroke-linecap="round"/>
    <circle cx="16" cy="176" r="17" fill="#77603f"/><circle cx="184" cy="176" r="17" fill="#77603f"/>`),
  acolyte: () => svgWrap(`
    <ellipse cx="100" cy="208" rx="50" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M58 208 L72 92 Q100 78 128 92 L144 208 Q100 196 58 208Z" fill="#274b63"/>
    <path d="M72 92 L100 208 L128 92 Q100 82 72 92Z" fill="#17344a"/>
    <path d="M100 36 Q132 44 130 84 Q128 108 100 114 Q72 108 70 84 Q68 44 100 36Z" fill="#1d3d55"/>
    <ellipse cx="100" cy="78" rx="21" ry="26" fill="#0a2233"/>
    ${eyes(91, 76, 109, '#4cc9c0', 4)}
    <path d="M128 104 Q156 92 162 62" stroke="#274b63" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="164" cy="50" r="15" fill="#4cc9c0"/>
    <circle cx="164" cy="50" r="26" fill="#4cc9c0" opacity=".22"/>
    <path d="M84 140 q16 10 32 0 M84 162 q16 10 32 0" stroke="#4cc9c0" stroke-width="4" fill="none" opacity=".7"/>`),
  golem: () => svgWrap(`
    <ellipse cx="100" cy="208" rx="68" ry="10" fill="rgba(0,0,0,.45)"/>
    <path d="M40 208 L48 84 L152 84 L162 208Z" fill="#4a3826"/>
    ${[0,1,2].map(i => `<rect x="48" y="${108+i*32}" width="106" height="7" fill="#2e2114"/>`).join('')}
    <rect x="84" y="30" width="34" height="58" rx="6" fill="#5d4630"/>
    <path d="M84 44 h34 M84 62 h34" stroke="#2e2114" stroke-width="5"/>
    ${eyes(93, 54, 110, '#ffb35c', 4)}
    <path d="M48 96 Q12 110 10 152" stroke="#4a3826" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M152 96 Q188 110 190 152" stroke="#4a3826" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M10 152 l-4 34 M190 152 l4 34" stroke="#8a97a3" stroke-width="9" stroke-linecap="round"/>
    <path d="M70 128 q30 14 60 0" stroke="#c99b3f" stroke-width="6" fill="none"/>
    <circle cx="100" cy="146" r="11" fill="#ffb35c"/>`),
  witch: () => svgWrap(`
    <ellipse cx="100" cy="208" rx="54" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M52 208 L76 96 Q100 84 124 96 L150 208 L126 190 L104 208 L84 188 L64 206Z" fill="#3d2a63"/>
    <path d="M76 96 L100 208 L124 96 Q100 88 76 96Z" fill="#2a1c47"/>
    <circle cx="100" cy="66" r="25" fill="#c9b8e8"/>
    <path d="M58 58 Q100 40 142 58 L136 46 Q112 14 128 4 Q96 22 72 44Z" fill="#271a42"/>
    ${eyes(91, 66, 109, '#ff7b9c', 4)}
    <path d="M90 84 q10 7 20 0" stroke="#5b3a9e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M124 106 Q154 96 160 66" stroke="#c9b8e8" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="162" cy="52" r="14" fill="#ff7b9c"/>
    <circle cx="162" cy="52" r="25" fill="#ff7b9c" opacity=".22"/>
    ${[74,100,126].map(x => `<circle cx="${x}" cy="150" r="5" fill="#b79ced"/>`).join('')}`),
  captain: () => svgWrap(`
    <ellipse cx="100" cy="208" rx="56" ry="9" fill="rgba(0,0,0,.45)"/>
    <path d="M54 208 L66 94 Q100 78 134 94 L148 208Z" fill="#5c1f1f"/>
    <path d="M66 94 L100 208 L134 94 Q100 84 66 94Z" fill="#3d1414"/>
    <rect x="64" y="148" width="74" height="11" fill="#2a1404"/>
    <rect x="93" y="145" width="16" height="16" fill="#ffd166"/>
    <circle cx="100" cy="62" r="27" fill="#e8e2d4"/>
    <path d="M58 54 Q100 26 142 54 L148 66 Q100 48 52 66Z" fill="#263238"/>
    <circle cx="100" cy="42" r="9" fill="#ffd166"/>
    ${eyes(90, 62, 110, '#ff7b54', 4.5)}
    <path d="M86 82 h28 M92 82 v8 M100 82 v8 M108 82 v8" stroke="#8a7a55" stroke-width="4"/>
    <path d="M134 104 Q164 92 172 62" stroke="#e8e2d4" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M172 62 L192 18" stroke="#cfd8dc" stroke-width="7" stroke-linecap="round"/>
    <path d="M66 104 Q40 124 44 154" stroke="#5c1f1f" stroke-width="16" fill="none" stroke-linecap="round"/>
    ${[80,100,120].map(x => `<circle cx="${x}" cy="118" r="5" fill="#ffd166"/>`).join('')}`),
  leviathan: () => svgWrap(`
    <ellipse cx="100" cy="208" rx="78" ry="11" fill="rgba(0,0,0,.5)"/>
    ${[0,1,2].map(i => `<path d="M${36+i*10} 206 Q${8+i*6} ${150-i*22} ${30+i*16} ${112-i*18}" stroke="#274b73" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M${164-i*10} 206 Q${192-i*6} ${150-i*22} ${170-i*16} ${112-i*18}" stroke="#274b73" stroke-width="15" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M44 208 Q34 96 100 78 Q166 96 156 208 Q100 192 44 208Z" fill="#1d3d63"/>
    <path d="M60 196 Q56 116 100 102 Q144 116 140 196 Q100 184 60 196Z" fill="#2b5a8c"/>
    <path d="M100 78 Q84 30 52 18 Q88 12 100 44 Q112 12 148 18 Q116 30 100 78Z" fill="#ff7b9c" opacity=".9"/>
    <circle cx="100" cy="66" r="34" fill="#2b5a8c"/>
    <circle cx="100" cy="66" r="21" fill="#f7ead0"/>
    <circle cx="100" cy="66" r="11" fill="#1a0b26"/>
    <circle cx="104" cy="60" r="4" fill="#fff"/>
    <path d="M58 150 Q100 176 142 150 L136 178 Q100 196 64 178Z" fill="#122a47"/>
    ${[70,88,106,124].map(x => `<path d="M${x} 162 l6 18 6 -18Z" fill="#f7ead0"/>`).join('')}
    ${[64,100,136].map(x => `<circle cx="${x}" cy="122" r="6" fill="#4cc9c0" opacity=".85"/>`).join('')}`),
};

export function enemyArt(artKind) {
  return (ART[artKind] || ART.crab)();
}
