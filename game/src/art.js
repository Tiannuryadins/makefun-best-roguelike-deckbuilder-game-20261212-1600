// MOONPETAL art: every character is a hand-drawn inline SVG (no image files).
// Wren the gardener and the night-garden's creatures, in flat moonlit shapes.
const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1a1030"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .38}" fill="#fff"/>`;
export function heroSVG() {
  return `<svg viewBox="0 0 200 220">
  <ellipse cx="100" cy="208" rx="52" ry="10" fill="rgba(0,0,0,.35)"/>
  <path d="M62 208 Q58 130 78 96 L122 96 Q142 130 138 208 Z" fill="#2e7a5c"/>
  <path d="M62 208 Q58 130 78 96 L100 96 L100 208 Z" fill="#35916e"/>
  <path d="M78 150 Q100 162 122 150 L124 208 L76 208 Z" fill="#f4ead8" opacity=".92"/>
  <circle cx="100" cy="168" r="9" fill="#ff8fb3"/><circle cx="100" cy="168" r="4" fill="#f2c14e"/>
  <path d="M70 108 Q38 128 34 162" stroke="#f2c9a0" stroke-width="15" fill="none" stroke-linecap="round"/>
  <path d="M130 108 Q164 92 172 58" stroke="#f2c9a0" stroke-width="15" fill="none" stroke-linecap="round"/>
  <g transform="translate(174,44)"><rect x="-3" y="0" width="6" height="26" rx="3" fill="#8a5c2e"/>
    <path d="M0 -26 Q20 -14 14 4 Q0 12 -14 4 Q-20 -14 0 -26Z" fill="#ff8fb3"/>
    <circle cx="0" cy="-8" r="6" fill="#f2c14e"/></g>
  <circle cx="100" cy="66" r="34" fill="#f2c9a0"/>
  <path d="M64 66 Q60 22 100 20 Q140 22 136 66 Q128 38 100 36 Q72 38 64 66Z" fill="#5c3a6e"/>
  <path d="M50 44 Q100 8 150 44 Q100 30 50 44Z" fill="#f2c14e"/>
  <path d="M72 38 Q76 12 100 10 Q124 12 128 38 Q100 28 72 38Z" fill="#e8b23e"/>
  <circle cx="128" cy="24" r="8" fill="#ff8fb3"/><circle cx="128" cy="24" r="3.5" fill="#fff3cf"/>
  ${eye(88, 68, 4.5)}${eye(112, 68, 4.5)}
  <circle cx="78" cy="80" r="6" fill="#ff8fb3" opacity=".65"/><circle cx="122" cy="80" r="6" fill="#ff8fb3" opacity=".65"/>
  <path d="M92 82 Q100 89 108 82" stroke="#8a4a3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </svg>`;
}
const ART = {
  imp: `<path d="M100 210 Q52 200 50 140 Q48 84 100 78 Q152 84 150 140 Q148 200 100 210Z" fill="#3f6b2e"/>
    <path d="M62 92 Q40 60 22 66 Q36 96 58 106Z" fill="#2e5222"/><path d="M138 92 Q160 60 178 66 Q164 96 142 106Z" fill="#2e5222"/>
    <path d="M100 78 Q96 44 74 34 Q100 30 108 52 Q122 34 140 40 Q118 56 112 80Z" fill="#57a047"/>
    ${eye(82, 128, 7)}${eye(118, 128, 7)}
    <path d="M78 162 Q100 150 122 162 L114 176 L104 164 L96 178 L86 164Z" fill="#f4ead8"/>
    <path d="M52 150 Q26 160 22 186" stroke="#2e5222" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M148 150 Q174 140 180 114" stroke="#2e5222" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="188" r="5" fill="#ff8fb3"/><circle cx="132" cy="196" r="5" fill="#ff8fb3"/>`,
  moth: `<ellipse cx="46" cy="96" rx="46" ry="64" fill="#8b6fe8" opacity=".85" transform="rotate(-24 46 96)"/>
    <ellipse cx="154" cy="96" rx="46" ry="64" fill="#8b6fe8" opacity=".85" transform="rotate(24 154 96)"/>
    <circle cx="44" cy="82" r="13" fill="#f2c14e" opacity=".8"/><circle cx="156" cy="82" r="13" fill="#f2c14e" opacity=".8"/>
    <ellipse cx="100" cy="138" rx="34" ry="66" fill="#4d357e"/>
    <path d="M86 82 Q70 44 44 36" stroke="#d9ccff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M114 82 Q130 44 156 36" stroke="#d9ccff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="36" r="7" fill="#f2c14e"/><circle cx="156" cy="36" r="7" fill="#f2c14e"/>
    ${eye(88, 112, 6)}${eye(112, 112, 6)}
    <path d="M90 134 Q100 128 110 134" stroke="#d9ccff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M78 160 Q100 170 122 160 M80 182 Q100 192 120 182" stroke="#8b6fe8" stroke-width="5" fill="none"/>`,
  shroom: `<path d="M72 210 L76 130 L124 130 L128 210Z" fill="#e8dcc0"/>
    <path d="M28 134 Q30 58 100 52 Q170 58 172 134 Q100 112 28 134Z" fill="#c92f52"/>
    <circle cx="66" cy="92" r="13" fill="#f4ead8"/><circle cx="122" cy="78" r="16" fill="#f4ead8"/><circle cx="146" cy="108" r="9" fill="#f4ead8"/>
    ${eye(86, 156, 5.5)}${eye(114, 156, 5.5)}
    <path d="M76 146 L94 152 M124 146 L106 152" stroke="#5c3a2e" stroke-width="5" stroke-linecap="round"/>
    <path d="M88 184 Q100 176 112 184" stroke="#5c3a2e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M74 168 Q46 176 40 198" stroke="#d9c9a3" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M126 168 Q154 160 162 138" stroke="#d9c9a3" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  scare: `<rect x="95" y="96" width="10" height="112" fill="#8a5c2e"/>
    <path d="M34 128 L166 112" stroke="#8a5c2e" stroke-width="10" stroke-linecap="round"/>
    <path d="M62 208 L70 118 L130 114 L140 208 L112 196 L100 210 L86 194Z" fill="#6b5c8a"/>
    <path d="M70 118 L130 114 L134 160 L66 164Z" fill="#7d6ba3"/>
    <circle cx="100" cy="72" r="36" fill="#e8b23e"/>
    <path d="M48 58 Q100 30 152 58 Q100 44 48 58Z" fill="#5c3a2e"/>
    <path d="M74 48 Q78 18 100 16 Q122 18 126 48Z" fill="#6e4636"/>
    <path d="M78 68 L92 80 M92 68 L78 80 M108 68 L122 80 M122 68 L108 80" stroke="#3a2418" stroke-width="5" stroke-linecap="round"/>
    <path d="M76 94 Q100 106 124 92" stroke="#3a2418" stroke-width="4" fill="none"/>
    <path d="M84 96 L84 104 M100 100 L100 108 M116 95 L116 103" stroke="#3a2418" stroke-width="3"/>
    <path d="M40 126 l-8 26 M52 124 l-4 26 M160 114 l8 24 M148 116 l4 24" stroke="#e8b23e" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="140" r="7" fill="#c92f52"/>`,
  wolf: `<path d="M36 196 Q30 130 78 116 L140 108 Q176 118 172 156 Q170 196 140 202 L60 206Z" fill="#3a3a5c"/>
    <path d="M140 108 L186 84 L196 118 L168 140Z" fill="#46466e"/>
    <path d="M150 96 L146 62 L172 84Z" fill="#3a3a5c"/><path d="M172 92 L182 60 L196 92Z" fill="#3a3a5c"/>
    ${eye(172, 106, 5)}
    <path d="M186 118 L196 118 L190 132Z" fill="#f4ead8"/><circle cx="194" cy="112" r="5" fill="#14142b"/>
    <path d="M40 150 Q8 140 6 104 Q30 116 46 128Z" fill="#46466e"/>
    <rect x="58" y="196" width="15" height="20" rx="6" fill="#2e2e4a"/><rect x="128" y="196" width="15" height="20" rx="6" fill="#2e2e4a"/>
    <path d="M84 116 Q100 92 128 106 Q104 118 84 116Z" fill="#8b6fe8" opacity=".7"/>
    <circle cx="96" cy="150" r="4" fill="#43d9c3"/><circle cx="118" cy="168" r="3" fill="#43d9c3"/>`,
  golem: `<path d="M52 210 L46 120 Q48 78 100 74 Q152 78 154 120 L148 210Z" fill="#6e6e8a"/>
    <path d="M52 210 L46 120 Q48 78 100 74 L100 210Z" fill="#7d7d9c"/>
    <rect x="66" y="30" width="68" height="54" rx="14" fill="#7d7d9c"/>
    <path d="M66 44 Q100 22 134 44 L134 32 Q100 12 66 32Z" fill="#57a047"/>
    <circle cx="86" cy="58" r="6" fill="#43d9c3"/><circle cx="114" cy="58" r="6" fill="#43d9c3"/>
    <path d="M84 76 Q100 70 116 76" stroke="#3a3a52" stroke-width="4" fill="none"/>
    <path d="M50 110 Q16 130 20 176 Q34 190 52 176Z" fill="#5c5c78"/>
    <path d="M150 110 Q184 96 188 56 Q172 44 156 62Z" fill="#5c5c78"/>
    <circle cx="100" cy="140" r="17" fill="#43d9c3" opacity=".9"/><circle cx="100" cy="140" r="9" fill="#d2fff6"/>
    <path d="M60 190 Q84 178 100 192 M118 196 Q134 186 144 194" stroke="#57a047" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="104" r="6" fill="#ff8fb3"/><circle cx="138" cy="168" r="6" fill="#ff8fb3"/>`,
  sprite: `<ellipse cx="42" cy="88" rx="40" ry="20" fill="#43d9c3" opacity=".55" transform="rotate(-32 42 88)"/>
    <ellipse cx="158" cy="88" rx="40" ry="20" fill="#43d9c3" opacity=".55" transform="rotate(32 158 88)"/>
    <path d="M100 210 Q76 160 80 112 L120 112 Q124 160 100 210Z" fill="#bfe8ff"/>
    <circle cx="100" cy="78" r="34" fill="#dff4ff"/>
    <path d="M66 74 Q64 34 100 32 Q136 34 134 74 Q124 46 100 44 Q76 46 66 74Z" fill="#43d9c3"/>
    ${eye(88, 80, 5)}${eye(112, 80, 5)}
    <path d="M90 96 Q100 90 110 96" stroke="#2e6b7a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M82 122 Q52 130 44 156" stroke="#dff4ff" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M118 122 Q148 112 156 86" stroke="#dff4ff" stroke-width="12" fill="none" stroke-linecap="round"/>
    <g transform="translate(158,72)"><circle r="13" fill="none" stroke="#f2c14e" stroke-width="5"/>
    <path d="M0 -13 L0 13 M-13 0 L13 0" stroke="#f2c14e" stroke-width="3"/></g>
    <circle cx="70" cy="180" r="4" fill="#fff"/><circle cx="130" cy="196" r="4" fill="#fff"/>`,
  bee: `<ellipse cx="58" cy="66" rx="42" ry="20" fill="#dff4ff" opacity=".7" transform="rotate(-28 58 66)"/>
    <ellipse cx="142" cy="66" rx="42" ry="20" fill="#dff4ff" opacity=".7" transform="rotate(28 142 66)"/>
    <ellipse cx="100" cy="138" rx="52" ry="62" fill="#f2c14e"/>
    <path d="M52 118 Q100 136 148 118 L150 142 Q100 160 50 142Z" fill="#2b2118"/>
    <path d="M58 168 Q100 184 142 168 L136 192 Q100 204 64 192Z" fill="#2b2118"/>
    <path d="M100 200 L92 222 L108 222Z" fill="#2b2118"/>
    ${eye(84, 96, 6)}${eye(116, 96, 6)}
    <path d="M72 82 L94 90 M128 82 L106 90" stroke="#2b2118" stroke-width="5" stroke-linecap="round"/>
    <path d="M88 116 Q100 108 112 116" stroke="#2b2118" stroke-width="4" fill="none"/>`,
  knight: `<path d="M58 210 L64 116 L136 116 L142 210Z" fill="#4a4a6e"/>
    <path d="M64 116 L136 116 L132 168 L68 168Z" fill="#5c5c8a"/>
    <path d="M100 116 L100 210" stroke="#3a3a52" stroke-width="5"/>
    <circle cx="100" cy="140" r="11" fill="#c92f52"/><circle cx="100" cy="140" r="5" fill="#ff8fb3"/>
    <path d="M66 60 Q66 24 100 22 Q134 24 134 60 L134 96 Q100 110 66 96Z" fill="#8a8ab0"/>
    <path d="M100 22 Q92 -6 66 -2 Q92 8 94 26Z" fill="#c92f52"/>
    <rect x="76" y="64" width="48" height="9" rx="4" fill="#14142b"/>
    <circle cx="88" cy="68" r="3.5" fill="#ff6b6b"/><circle cx="112" cy="68" r="3.5" fill="#ff6b6b"/>
    <path d="M62 122 Q30 140 34 182 L62 182Z" fill="#6e6e96"/>
    <path d="M48 138 l0 30 M40 152 l16 0" stroke="#f2c14e" stroke-width="4"/>
    <g transform="translate(158,120) rotate(24)"><rect x="-4" y="-78" width="8" height="84" rx="3" fill="#d9d9ec"/>
    <path d="M-4 -78 L0 -96 L4 -78Z" fill="#d9d9ec"/><rect x="-16" y="2" width="32" height="7" rx="3" fill="#f2c14e"/>
    <rect x="-3" y="9" width="6" height="20" fill="#5c3a2e"/></g>
    <path d="M136 122 Q160 128 158 146" stroke="#4a4a6e" stroke-width="15" fill="none" stroke-linecap="round"/>`,
  matron: `<path d="M100 212 Q48 196 52 130 Q54 74 100 70 Q146 74 148 130 Q152 196 100 212Z" fill="#5c2e6e"/>
    <path d="M100 212 Q48 196 52 130 Q54 74 100 70 L100 212Z" fill="#6e3a82"/>
    <circle cx="100" cy="58" r="32" fill="#e8c9d9"/>
    <path d="M66 54 Q62 14 100 12 Q138 14 134 54 Q126 26 100 24 Q74 26 66 54Z" fill="#2b1238"/>
    <path d="M78 16 Q84 -8 100 -6 Q116 -8 122 16 Q100 6 78 16Z" fill="#f2c14e"/>
    ${eye(88, 60, 4.5)}${eye(112, 60, 4.5)}
    <path d="M90 76 Q100 70 110 76" stroke="#8a2b4d" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M60 120 Q28 132 26 168" stroke="#e8c9d9" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M140 120 Q172 108 176 72" stroke="#e8c9d9" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="178" cy="62" r="12" fill="#8b6fe8" opacity=".85"/><circle cx="178" cy="62" r="6" fill="#e6dcff"/>
    <circle cx="78" cy="160" r="6" fill="#ff8fb3"/><circle cx="122" cy="178" r="6" fill="#ff8fb3"/><circle cx="100" cy="196" r="6" fill="#f2c14e"/>`,
  boss: `<path d="M100 214 Q36 196 42 118 Q46 52 100 46 Q154 52 158 118 Q164 196 100 214Z" fill="#1d2b1a"/>
    <path d="M100 214 Q36 196 42 118 Q46 52 100 46 L100 214Z" fill="#26381f"/>
    <path d="M52 90 Q22 66 14 30 Q44 44 58 72Z" fill="#2e5222"/><path d="M148 90 Q178 66 186 30 Q156 44 142 72Z" fill="#2e5222"/>
    <circle cx="100" cy="74" r="36" fill="#d9e8c9"/>
    <path d="M62 66 Q58 18 100 14 Q142 18 138 66 Q128 34 100 32 Q72 34 62 66Z" fill="#14240f"/>
    <path d="M44 40 Q100 4 156 40 Q100 26 44 40Z" fill="#0e1a0c"/>
    <circle cx="86" cy="76" r="6" fill="#f2c14e"/><circle cx="114" cy="76" r="6" fill="#f2c14e"/>
    <circle cx="86" cy="76" r="2.6" fill="#14142b"/><circle cx="114" cy="76" r="2.6" fill="#14142b"/>
    <path d="M82 98 Q100 88 118 98" stroke="#2e4a24" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M56 138 Q18 152 16 192" stroke="#d9e8c9" stroke-width="15" fill="none" stroke-linecap="round"/>
    <g transform="translate(178,128) rotate(18)"><rect x="-3" y="-70" width="6" height="110" rx="3" fill="#8a5c2e"/>
    <path d="M0 -70 Q44 -84 52 -44 Q24 -58 0 -48Z" fill="#c9c9dc"/></g>
    <path d="M144 138 Q168 134 176 122" stroke="#d9e8c9" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="72" cy="168" r="7" fill="#c92f52"/><circle cx="128" cy="184" r="7" fill="#c92f52"/><circle cx="100" cy="152" r="6" fill="#f2c14e"/>
    <path d="M64 196 Q100 182 136 196" stroke="#57a047" stroke-width="6" fill="none" stroke-linecap="round"/>`,
};
export function enemySVG(kind) {
  return `<svg viewBox="0 0 200 224"><ellipse cx="100" cy="212" rx="54" ry="10" fill="rgba(0,0,0,.35)"/>${ART[kind] || ART.imp}</svg>`;
}
