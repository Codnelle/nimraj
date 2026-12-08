/* ============================================================================
   The way to the sea: a hand-drawn route map, after an engraved wedding map.
   One ink line per road, from each airport to the venue, traced from the real
   routes (src/routes.js); little tags for the highways, the three rivers the
   Dabolim road crosses, and an ink vignette at each place.
   viewBox 0 0 600 820. Nothing here moves; main.js animates it.
   ========================================================================== */
import { ROUTES, PLACES, RIVERS, TOWNS } from './routes.js';

const r1 = (v) => Math.round(v * 10) / 10;

/* ---------- ink vignettes (stand-ins until the painted ones are approved) ---- */
// the resort by the sea: a tiled-roof cottage between two leaning palms, waves below
function vResort(x, y) {
  const palm = (bx, by, lean, h) => {
    const tx = bx + lean, ty = by - h;
    let s = `<path d="M${bx} ${by}Q${bx + lean * 0.2} ${by - h * 0.55} ${tx} ${ty}" class="mp-ink mp-ink--b"/>`;
    for (const [a, l] of [[-150, 24], [-118, 22], [-70, 22], [-35, 24], [-8, 18], [-170, 17]]) {
      const ra = (a * Math.PI) / 180, ex = tx + Math.cos(ra) * l, ey = ty + Math.sin(ra) * l * 0.75 + 7;
      const mx = tx + Math.cos(ra) * l * 0.5, my = ty + Math.sin(ra) * l * 0.5 - 5;
      s += `<path d="M${tx} ${ty}Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}" class="mp-ink mp-leaf"/>`;
    }
    return s;
  };
  return `<g class="mp-vig" transform="translate(${x} ${y})">
    <path class="mp-wash mp-wash--sea" d="M-78 34Q-40 26 0 32T78 30L80 46Q40 52 0 46T-80 48Z"/>
    <path class="mp-wash mp-wash--sand" d="M-70 22Q-20 14 30 20T74 18L76 32Q30 38 -20 34T-72 34Z"/>
    ${palm(-46, 24, -14, 62)}${palm(50, 24, 12, 54)}
    <path class="mp-fill" d="M-24 22V-2H26V22Z"/>
    <path class="mp-roof" d="M-32 0L0 -22L34 0Z"/>
    <path class="mp-ink" d="M-24 22V-2H26V22M-32 0L0 -22L34 0M-6 22V8H6V22M14 6H22V13H14ZM-20 6H-12V13H-20Z"/>
    <path class="mp-ink mp-ink--t" d="M-72 40Q-62 36 -52 40T-32 40M-14 42Q-4 38 6 42T26 42M40 40Q50 36 60 40T80 40"/>
  </g>`;
}
// an airport: a control tower, a low terminal and a plane climbing away
function vAirport(x, y, flip = 1) {
  return `<g class="mp-vig" transform="translate(${x} ${y}) scale(${flip} 1)">
    <path class="mp-wash mp-wash--sand" d="M-58 20Q-10 14 40 18T62 18L60 28Q10 32 -40 29T-60 28Z"/>
    <path class="mp-fill" d="M-40 20V6H24V20Z"/>
    <path class="mp-ink" d="M-40 20V6H24V20M-40 10H24M-30 12V20M-18 12V20M-6 12V20M6 12V20M16 12V20"/>
    <path class="mp-fill" d="M33 20V-18H43V20Z"/>
    <path class="mp-roof" d="M29 -18H47L44 -28H32Z"/>
    <path class="mp-ink" d="M33 20V-18H43V20M29 -18H47L44 -28H32ZM38 -28V-34"/>
    <g transform="translate(-30 -26) rotate(-16)">
      <path class="mp-fill" d="M-16 0Q-14 -3 0 -3H14Q20 -3 22 0Q20 3 14 3H0Q-14 3 -16 0Z"/>
      <path class="mp-ink" d="M-16 0Q-14 -3 0 -3H14Q20 -3 22 0Q20 3 14 3H0Q-14 3 -16 0ZM4 -3L-4 -14H1L12 -3M4 3L-4 14H1L12 3M-14 -1L-18 -8H-14L-9 -2"/>
    </g>
  </g>`;
}

/* ---------- pieces ---------------------------------------------------------- */
const tag = (t) => {
  const w = t.ref.length * 6.4 + 16;
  return `<g class="mp-tag" transform="translate(${t.x} ${t.y})"><rect x="${r1(-w / 2)}" y="-9" width="${r1(w)}" height="18" rx="9"/><text y="3.6">${t.ref}</text></g>`;
};
const river = (rv) => `<g class="mp-river" transform="translate(${rv.x} ${rv.y})">
  <path d="M-22 6Q-17 1 -11 6T0 6T11 6T22 6M-16 12Q-11 7 -5 12T6 12T17 12"/>
  <text x="${rv.name === 'Zuari' ? -30 : 28}" y="${rv.name === 'Chapora' ? 20 : 11}" text-anchor="${rv.name === 'Zuari' ? 'end' : 'start'}">${rv.name}</text></g>`;
const town = (t) => `<g class="mp-town" transform="translate(${t.x} ${t.y})"><circle r="2.6"/><text x="${t.name === 'Panjim' ? -9 : 9}" y="4" text-anchor="${t.name === 'Panjim' ? 'end' : 'start'}">${t.name}</text></g>`;

function place(id, label, sub, lx, ly, anchor = 'middle') {
  const [x, y] = PLACES[id];
  return `<g class="mp-place mp-place--${id}" data-at="${id}">
    <circle class="mp-place__ring" cx="${x}" cy="${y}" r="10"/><circle class="mp-place__dot" cx="${x}" cy="${y}" r="4.6"/>
    <text class="mp-name" x="${lx}" y="${ly}" text-anchor="${anchor}">${label}</text>
    <text class="mp-sub" x="${lx}" y="${ly + 17}" text-anchor="${anchor}">${sub}</text>
  </g>`;
}

export function routeMap(airports) {
  const A = Object.fromEntries(airports.map((a) => [a.id, a]));
  const leg = (id, x, y, anchor) => `<g class="mp-leg mp-leg--${id}" transform="translate(${x} ${y})">
    <text class="mp-km" text-anchor="${anchor}">${A[id].km} km</text><text class="mp-time" y="19" text-anchor="${anchor}">${A[id].time}</text></g>`;
  const route = (id) => `<g class="mp-route mp-route--${id}" data-route="${id}">
    <path class="mp-line mp-line--ghost" d="${ROUTES[id].d}" transform="translate(.8 .6)"/>
    <path class="mp-line" id="mp-${id}" d="${ROUTES[id].d}"/>
    <path class="mp-hit" d="${ROUTES[id].d}"/>
    ${ROUTES[id].tags.filter((t) => t.ref !== 'MDR 5').map(tag).join('')}
  </g>`;
  return `<svg class="mp" viewBox="0 0 600 820" role="img" aria-label="Map: the roads from Mopa and Dabolim airports to Dallas Beach Resort, Ashvem">
    <g class="mp-sea" aria-hidden="true">
      <path d="M40 520Q52 514 64 520T88 520M58 538Q70 532 82 538T106 538M30 556Q42 550 54 556T78 556"/>
      <text x="64" y="596" text-anchor="middle">Arabian</text><text x="64" y="614" text-anchor="middle">Sea</text>
    </g>
    <g class="mp-compass" transform="translate(528 420)" aria-hidden="true">
      <path d="M0 -26L5 0L0 26L-5 0Z"/><path class="mp-compass__n" d="M0 -26L5 0H-5Z"/><circle r="13"/><text y="-33" text-anchor="middle">N</text>
    </g>
    ${TOWNS.map(town).join('')}
    ${route('goi')}${route('gox')}
    ${RIVERS.map(river).join('')}
    ${leg('gox', 214, 120, 'middle')}${leg('goi', 150, 448, 'middle')}
    ${vResort(116, 222)}${vAirport(430, 96)}${vAirport(268, 760, -1)}
    ${place('venue', 'Dallas Beach Resort', 'ASHVEM · THE VENUE', 124, 366)}
    ${place('gox', 'Mopa', 'GOX', 486, 152, 'start')}
    ${place('goi', 'Dabolim', 'GOI', 372, 756, 'start')}
    <circle class="mp-car" r="5" cx="0" cy="0" aria-hidden="true"/>
  </svg>`;
}

/* ---------- the deckled edge of a handmade sheet, as a clip-path ------------- */
export function deckle(seed = 7) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const n = 46, pts = [];
  const j = () => (rnd() * 3.4).toFixed(1);
  for (let i = 0; i <= n; i++) pts.push(`${((i / n) * 100).toFixed(2)}% ${j()}px`);
  for (let i = 0; i <= n; i++) pts.push(`calc(100% - ${j()}px) ${((i / n) * 100).toFixed(2)}%`);
  for (let i = n; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% calc(100% - ${j()}px)`);
  for (let i = n; i >= 0; i--) pts.push(`${j()}px ${((i / n) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(',')})`;
}
