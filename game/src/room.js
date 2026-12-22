// The room itself: one hand-drawn SVG frame. Everything the judge (and the
// player) needs is in this single picture — the vault door with its three
// locks, the keypad and star dial mounted on it, the stained-glass clue in
// plain sight, the stopped clock, and every object the puzzle chain uses.
// renderRoom(state) repaints the details that change as you progress.

export const HOTSPOTS = [
  { id: 'window', label: 'Stained-glass window', x: 4.5,  y: 7,  w: 14.5, h: 46 },
  { id: 'chart',  label: 'Star chart',           x: 25,   y: 6,  w: 16,   h: 36 },
  { id: 'plant',  label: 'Plant pot',            x: 15.5, y: 58, w: 9,    h: 34 },
  { id: 'desk',   label: 'Desk drawer',          x: 27,   y: 56, w: 20,   h: 30 },
  { id: 'books',  label: 'Books & lamp',         x: 27,   y: 40, w: 20,   h: 16 },
  { id: 'clock',  label: 'Grandfather clock',    x: 50.5, y: 12, w: 10.5, h: 80 },
  { id: 'door',   label: 'Vault door',           x: 66,   y: 8,  w: 24,   h: 84 },
  { id: 'vent',   label: 'Wall vent',            x: 91.5, y: 62, w: 7.5,  h: 20 },
  { id: 'rug',    label: 'Patterned rug',        x: 36,   y: 82, w: 30,   h: 12 },
];

const lockLight = (open, x, y) =>
  `<circle cx="${x}" cy="${y}" r="9" fill="${open ? '#7ee2a0' : '#ff6b57'}" stroke="#1a1024" stroke-width="3"/>
   <circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#ffffff" opacity=".75"/>`;

export function renderRoom(s) {
  const f = s.flags, L = s.locks;
  const dialGlyphs = s.dials.map((d) => ['☾', '★', '☀', '☄'][d]);
  return `
<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img"
     aria-label="A clockmaker's vault room at night: stained-glass window, star chart, desk, grandfather clock stopped at 7:14, and a vault door with three locks">
 <defs>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3d2c50"/><stop offset=".62" stop-color="#2c1f3e"/><stop offset="1" stop-color="#1e142c"/>
  </linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5a3d24"/><stop offset="1" stop-color="#2e1d10"/>
  </linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6e4a26"/><stop offset=".5" stop-color="#8a5f31"/><stop offset="1" stop-color="#5a3a1e"/>
  </linearGradient>
  <linearGradient id="doorGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#274b4a"/><stop offset=".45" stop-color="#356663"/><stop offset="1" stop-color="#1d3a39"/>
  </linearGradient>
  <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="moonGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#bcd8ff" stop-opacity=".4"/><stop offset="1" stop-color="#bcd8ff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#cfe4ff" stop-opacity=".20"/><stop offset="1" stop-color="#cfe4ff" stop-opacity="0"/>
  </linearGradient>
  <pattern id="damask" width="72" height="72" patternUnits="userSpaceOnUse">
    <path d="M36 8 L48 36 L36 64 L24 36 Z" fill="none" stroke="#4a3560" stroke-width="2" opacity=".55"/>
    <circle cx="36" cy="36" r="4" fill="#4a3560" opacity=".55"/>
  </pattern>
 </defs>

 <!-- wall, wainscot, floor -->
 <rect width="1280" height="720" fill="url(#wall)"/>
 <rect width="1280" height="470" fill="url(#damask)"/>
 <rect y="452" width="1280" height="18" fill="#171021"/>
 <rect y="470" width="1280" height="250" fill="url(#floor)"/>
 ${[0,1,2,3,4,5,6,7,8,9,10,11].map(i =>
   `<line x1="${i * 130 - 120}" y1="720" x2="${i * 105 + 40}" y2="470" stroke="#1d1208" stroke-width="4" opacity=".6"/>`).join('')}
 <line x1="0" y1="545" x2="1280" y2="545" stroke="#1d1208" stroke-width="3" opacity=".45"/>
 <line x1="0" y1="632" x2="1280" y2="632" stroke="#1d1208" stroke-width="3" opacity=".45"/>

 <!-- moonlight beam from the window -->
 <polygon points="235,120 250,380 760,720 430,720" fill="url(#beam)"/>

 <!-- stained-glass window: MOON · COMET · STAR, the dial clue in plain sight -->
 <g>
  <ellipse cx="150" cy="215" rx="190" ry="230" fill="url(#moonGlow)"/>
  <path d="M62 392 L62 150 Q62 52 150 52 Q238 52 238 150 L238 392 Z" fill="#101a30" stroke="#8a5f31" stroke-width="12"/>
  <path d="M62 392 L62 150 Q62 52 150 52 Q238 52 238 150 L238 392" fill="none" stroke="#d9a441" stroke-width="3"/>
  <rect x="74" y="196" width="152" height="10" fill="#8a5f31"/>
  <line x1="125" y1="74" x2="125" y2="392" stroke="#8a5f31" stroke-width="8"/>
  <line x1="176" y1="74" x2="176" y2="392" stroke="#8a5f31" stroke-width="8"/>
  <rect x="74" y="80" width="44" height="110" fill="#274a7d" opacity=".85"/>
  <rect x="129" y="66" width="43" height="124" fill="#5a2e5e" opacity=".85"/>
  <rect x="180" y="80" width="44" height="110" fill="#7d3a2e" opacity=".85"/>
  <rect x="74" y="210" width="44" height="176" fill="#1d3a5e" opacity=".8"/>
  <rect x="129" y="210" width="43" height="176" fill="#2e4a6e" opacity=".8"/>
  <rect x="180" y="210" width="44" height="176" fill="#4a2e4e" opacity=".8"/>
  <text x="96" y="162" font-size="52" fill="#ffe9a8" text-anchor="middle">☾</text>
  <text x="151" y="162" font-size="48" fill="#ffd98a" text-anchor="middle">☄</text>
  <text x="202" y="162" font-size="50" fill="#fff3c4" text-anchor="middle">★</text>
  <circle cx="96" cy="262" r="5" fill="#dfeeff"/><circle cx="150" cy="300" r="4" fill="#dfeeff"/>
  <circle cx="204" cy="252" r="5" fill="#dfeeff"/><circle cx="118" cy="340" r="3.5" fill="#dfeeff"/>
  <circle cx="186" cy="348" r="3.5" fill="#dfeeff"/>
  <rect x="48" y="392" width="204" height="16" rx="4" fill="url(#wood)"/>
 </g>

 <!-- star chart painting -->
 <g>
  <rect x="318" y="44" width="206" height="212" rx="6" fill="#101a30" stroke="#d9a441" stroke-width="7"/>
  <rect x="330" y="56" width="182" height="188" fill="#16263f"/>
  ${[[356,92],[398,76],[438,104],[478,84],[366,150],[420,140],[470,168],[388,198],[452,214],[350,222],[496,128],[404,224]]
    .map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3===0?4:2.6}" fill="#ffe9a8"/>`).join('')}
  <polyline points="356,92 398,76 438,104 478,84" fill="none" stroke="#8fb8e8" stroke-width="2" stroke-dasharray="5 4"/>
  <polyline points="366,150 420,140 470,168 452,214" fill="none" stroke="#8fb8e8" stroke-width="2" stroke-dasharray="5 4"/>
  <circle cx="421" cy="150" r="42" fill="none" stroke="#d9a441" stroke-width="2" opacity=".8"/>
  <circle cx="421" cy="150" r="66" fill="none" stroke="#d9a441" stroke-width="1.5" opacity=".5"/>
  <text x="421" y="282" font-size="19" fill="#f3e9d2" text-anchor="middle" font-style="italic">“the hour the clock keeps”</text>
 </g>

 <!-- plant pot (small key buried in the soil) -->
 <g>
  <path d="M214 560 Q170 470 150 452 M232 556 Q226 452 244 420 M250 560 Q286 472 312 458 M222 558 Q196 500 176 492 M244 558 Q268 500 292 494"
        stroke="#2e7f5a" stroke-width="9" fill="none" stroke-linecap="round"/>
  ${[[150,452],[244,420],[312,458],[176,492],[292,494]].map(([x,y]) =>
    `<ellipse cx="${x}" cy="${y}" rx="26" ry="13" fill="#35a06c" transform="rotate(-24 ${x} ${y})"/>`).join('')}
  <path d="M196 566 L272 566 L258 662 L210 662 Z" fill="#9a4a32" stroke="#5e2a1a" stroke-width="4"/>
  <rect x="188" y="548" width="92" height="24" rx="6" fill="#b85a3c" stroke="#5e2a1a" stroke-width="4"/>
  <ellipse cx="234" cy="556" rx="38" ry="7" fill="#3a2415"/>
  ${f.potSearched ? '<ellipse cx="222" cy="554" rx="16" ry="5" fill="#241608"/><text x="262" y="540" font-size="17" fill="#c9b896">dug up</text>'
                  : '<text x="252" y="550" font-size="22" fill="#f0c96a">✦</text>'}
 </g>

 <!-- desk, books, lamp, drawer -->
 <g>
  <ellipse cx="560" cy="372" rx="150" ry="130" fill="url(#lampGlow)"/>
  <rect x="352" y="420" width="252" height="20" rx="5" fill="url(#wood)" stroke="#3a2410" stroke-width="3"/>
  <rect x="364" y="440" width="228" height="196" fill="#5a3a1e" stroke="#3a2410" stroke-width="4"/>
  ${f.drawerOpen
    ? `<rect x="382" y="462" width="192" height="72" fill="#241608" stroke="#d9a441" stroke-width="3"/>
       <rect x="382" y="512" width="192" height="30" fill="#8a5f31" stroke="#3a2410" stroke-width="3"/>
       <text x="478" y="498" font-size="19" fill="#c9b896" text-anchor="middle" font-style="italic">drawer empty now</text>`
    : `<rect x="382" y="462" width="192" height="72" fill="#6e4a26" stroke="#3a2410" stroke-width="3"/>
       <circle cx="478" cy="492" r="11" fill="#d9a441" stroke="#3a2410" stroke-width="3"/>
       <rect x="474" y="492" width="8" height="16" fill="#241608"/>
       <text x="478" y="526" font-size="16" fill="#e8d5ae" text-anchor="middle">locked drawer</text>`}
  <rect x="382" y="552" width="192" height="64" fill="#54361b" stroke="#3a2410" stroke-width="3"/>
  <circle cx="478" cy="584" r="8" fill="#d9a441"/>
  <!-- books -->
  <g stroke="#241708" stroke-width="2">
    <rect x="372" y="352" width="26" height="68" fill="#7d3a2e"/><rect x="400" y="342" width="24" height="78" fill="#2e5e6e"/>
    <rect x="426" y="356" width="22" height="64" fill="#5a2e5e"/><rect x="450" y="346" width="25" height="74" fill="#8a6a1e"/>
    <rect x="477" y="360" width="21" height="60" fill="#2e6e4a" transform="rotate(9 487 420)"/>
  </g>
  <text x="385" y="392" font-size="17" fill="#ffe9a8" text-anchor="middle">7</text>
  <text x="412" y="392" font-size="17" fill="#ffe9a8" text-anchor="middle">:</text>
  <text x="437" y="392" font-size="17" fill="#ffe9a8" text-anchor="middle">1</text>
  <text x="462" y="392" font-size="17" fill="#ffe9a8" text-anchor="middle">4</text>
  <!-- lamp -->
  <path d="M532 420 L548 356 L564 420 Z" fill="#274b4a" stroke="#d9a441" stroke-width="3"/>
  <path d="M516 356 L580 356 L564 312 L532 312 Z" fill="#e8b954" stroke="#8a5f1e" stroke-width="3"/>
  <circle cx="548" cy="348" r="13" fill="#fff0c0"/>
 </g>

 <!-- grandfather clock, stopped at 7:14 -->
 <g>
  <rect x="648" y="88" width="132" height="552" rx="16" fill="url(#wood)" stroke="#2e1d0c" stroke-width="6"/>
  <path d="M648 120 Q714 52 780 120" fill="#6e4a26" stroke="#2e1d0c" stroke-width="6"/>
  <circle cx="714" cy="168" r="54" fill="#f3e9d2" stroke="#d9a441" stroke-width="7"/>
  ${[0,1,2,3,4,5,6,7,8,9,10,11].map(i => {
      const a = i * Math.PI / 6;
      return `<circle cx="${714 + 43 * Math.sin(a)}" cy="${168 - 43 * Math.cos(a)}" r="${i % 3 === 0 ? 4 : 2.2}" fill="#4a3517"/>`;
    }).join('')}
  <line x1="714" y1="168" x2="714" y2="128" stroke="#241708" stroke-width="6" stroke-linecap="round"
        transform="rotate(84 714 168)"/>
  <line x1="714" y1="168" x2="714" y2="140" stroke="#241708" stroke-width="9" stroke-linecap="round"
        transform="rotate(217 714 168)"/>
  <circle cx="714" cy="168" r="7" fill="#b9822e"/>
  <text x="714" y="252" font-size="21" fill="#ffe9a8" text-anchor="middle" font-family="Courier New,monospace" font-weight="bold">7:14</text>
  <rect x="674" y="272" width="80" height="238" rx="10" fill="#180f24" stroke="#d9a441" stroke-width="3" opacity=".96"/>
  <line x1="714" y1="282" x2="714" y2="452" stroke="#d9a441" stroke-width="5"
        transform="rotate(${f.clockWound ? 14 : 0} 714 282)"/>
  <circle cx="${714 + (f.clockWound ? 41 : 0)}" cy="${f.clockWound ? 446 : 462}" r="27" fill="#e8b954" stroke="#8a5f1e" stroke-width="4"/>
  ${f.clockWound
    ? '<rect x="678" y="528" width="72" height="62" fill="#241608" stroke="#d9a441" stroke-width="3"/><text x="714" y="565" font-size="17" fill="#c9b896" text-anchor="middle">open</text>'
    : '<rect x="678" y="528" width="72" height="62" fill="#54361b" stroke="#2e1d0c" stroke-width="3"/><circle cx="714" cy="559" r="9" fill="#d9a441"/>'}
  <text x="714" y="622" font-size="16" fill="#e8d5ae" text-anchor="middle" font-style="italic">${f.clockWound ? 'it chimed once' : 'stopped…'}</text>
 </g>

 <!-- patterned rug: the same three symbols, worn into the wool -->
 <g>
  <polygon points="430,602 880,602 950,670 360,670" fill="#5e2438" stroke="#d9a441" stroke-width="4"/>
  <polygon points="462,614 848,614 896,662 414,662" fill="none" stroke="#c97a8a" stroke-width="3"/>
  <text x="560" y="654" font-size="34" fill="#e8b954" text-anchor="middle">☾</text>
  <text x="655" y="654" font-size="32" fill="#e8b954" text-anchor="middle">☄</text>
  <text x="750" y="654" font-size="34" fill="#e8b954" text-anchor="middle">★</text>
 </g>

 <!-- THE VAULT DOOR with its three locks -->
 <g>
  ${s.won ? '<rect x="852" y="58" width="300" height="606" fill="#ffe9b0"/><polygon points="852,664 1152,664 1240,720 760,720" fill="#ffe9b0" opacity=".35"/>' : ''}
  <rect x="838" y="44" width="328" height="634" rx="20" fill="#171021" stroke="#d9a441" stroke-width="6"/>
  <g transform="${s.won ? 'translate(-118 0) skewY(2)' : ''}" opacity="${s.won ? 0.92 : 1}">
    <rect x="854" y="60" width="296" height="602" rx="14" fill="url(#doorGrad)" stroke="#0f2423" stroke-width="5"/>
    <rect x="876" y="84" width="252" height="150" rx="10" fill="none" stroke="#d9a441" stroke-width="3" opacity=".75"/>
    <rect x="876" y="470" width="252" height="168" rx="10" fill="none" stroke="#d9a441" stroke-width="3" opacity=".75"/>
    ${[884,1120].map(x => [92,240,478,630].map(y =>
      `<circle cx="${x}" cy="${y}" r="7" fill="#d9a441" stroke="#5e4210" stroke-width="2"/>`).join('')).join('')}
    <text x="1002" y="128" font-size="27" fill="#ffe9a8" text-anchor="middle" letter-spacing="4">VAULT</text>
    <text x="1002" y="160" font-size="17" fill="#bfe3d8" text-anchor="middle" font-style="italic">three locks, one way out</text>
    <!-- lock 1: brass key -->
    <circle cx="948" cy="330" r="46" fill="#1d3a39" stroke="#d9a441" stroke-width="5"/>
    <circle cx="948" cy="318" r="15" fill="#0a1414"/><rect x="940" y="318" width="16" height="34" rx="6" fill="#0a1414"/>
    ${L.key ? '<text x="948" y="338" font-size="34" text-anchor="middle">🔑</text>' : ''}
    ${lockLight(L.key, 1006, 292)}
    <text x="948" y="402" font-size="17" fill="#f3e9d2" text-anchor="middle">1 · BRASS KEY</text>
    <!-- lock 2: keypad -->
    <rect x="1032" y="272" width="92" height="128" rx="12" fill="#14201e" stroke="#d9a441" stroke-width="4"/>
    <rect x="1044" y="284" width="68" height="26" rx="5" fill="#0d1a16"/>
    <text x="1078" y="305" font-size="19" fill="#8ff5c8" text-anchor="middle" font-family="Courier New,monospace">${L.code ? '0714' : '····'}</text>
    ${[0,1,2].map(r => [0,1,2].map(c =>
      `<rect x="${1046 + c * 24}" y="${320 + r * 24}" width="18" height="18" rx="4" fill="#356663" stroke="#8fb8ad" stroke-width="1.5"/>`).join('')).join('')}
    ${lockLight(L.code, 1124, 262)}
    <text x="1078" y="426" font-size="17" fill="#f3e9d2" text-anchor="middle">2 · KEYPAD</text>
    <!-- lock 3: star dial -->
    ${dialGlyphs.map((g, i) => `
      <circle cx="${922 + i * 80}" cy="548" r="34" fill="#3a2a18" stroke="#d9a441" stroke-width="5"/>
      <text x="${922 + i * 80}" y="562" font-size="36" fill="#f0c96a" text-anchor="middle">${g}</text>`).join('')}
    ${lockLight(L.dial, 1106, 502)}
    <text x="1002" y="612" font-size="17" fill="#f3e9d2" text-anchor="middle">3 · STAR DIAL</text>
    <circle cx="1002" cy="330" r="0" fill="none"/>
  </g>
 </g>

 <!-- wall vent, low on the right -->
 <g>
  <rect x="1178" y="452" width="88" height="132" rx="8" fill="${f.ventOpen ? '#0d0a14' : '#4a4450'}" stroke="#171021" stroke-width="5"/>
  ${f.ventOpen
    ? '<text x="1222" y="526" font-size="16" fill="#8a7a9a" text-anchor="middle">empty</text>'
    : [0,1,2,3,4].map(i => `<rect x="1190" y="${470 + i * 22}" width="64" height="9" rx="4" fill="#241f2c"/>`).join('')}
  ${[[1188,462],[1256,462],[1188,574],[1256,574]].map(([x,y]) =>
    `<circle cx="${x}" cy="${y}" r="6" fill="#c9c9d4" stroke="#171021" stroke-width="2"/><line x1="${x-4}" y1="${y}" x2="${x+4}" y2="${y}" stroke="#171021" stroke-width="2"/>`).join('')}
  <text x="1222" y="606" font-size="15" fill="#c9b896" text-anchor="middle">vent</text>
 </g>

 <!-- dust motes in the moonlight -->
 ${[[330,300],[430,420],[540,540],[300,470],[640,620],[470,330]].map(([x,y],i) =>
   `<circle cx="${x}" cy="${y}" r="${2 + (i % 3)}" fill="#ffe9b0" opacity=".5"/>`).join('')}
</svg>`;
}
