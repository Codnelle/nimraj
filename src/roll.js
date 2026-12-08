/* ---------- the reply scroll ------------------------------------------------
   A paper scroll on two painted rollers, drawn here so it stays sharp at any
   size. The rollers are lagoon blue with driftwood-and-dune caps and a gilt
   crest at the middle; the top crest stands up, the bottom one hangs down.
   ------------------------------------------------------------------------- */

// one half of the gilt crest (the other is its mirror), centred on x = 320
const crestHalf = `
  <path d="M316 30 C 300 8, 276 6, 266 18 C 258 28, 270 36, 278 30 C 284 25, 279 18, 273 21"/>
  <path d="M300 30 C 292 22, 282 22, 276 28"/>
  <path d="M266 18 C 254 10, 242 14, 238 22"/>`;

function crest(id) {
  return `<g class="roll__crest">
    <g fill="none" stroke-linecap="round" stroke="#7A5A3D" stroke-width="5">${crestHalf}<g transform="matrix(-1 0 0 1 640 0)">${crestHalf}</g></g>
    <g fill="none" stroke-linecap="round" stroke="url(#${id}g)" stroke-width="2.8">${crestHalf}<g transform="matrix(-1 0 0 1 640 0)">${crestHalf}</g></g>
    <path d="M320 0 C 332 10, 332 24, 320 34 C 308 24, 308 10, 320 0Z" fill="url(#${id}g)" stroke="#7A5A3D" stroke-width="1.6"/>
    <path d="M320 9 C 325 14, 325 21, 320 26 C 315 21, 315 14, 320 9Z" fill="#D9A1A6" stroke="#7A5A3D" stroke-width="1"/>
    <circle cx="300" cy="33" r="3" fill="url(#${id}g)" stroke="#7A5A3D" stroke-width="1"/>
    <circle cx="340" cy="33" r="3" fill="url(#${id}g)" stroke="#7A5A3D" stroke-width="1"/>
  </g>`;
}

// a cap at the end of the roller: a turned wooden end with banding
function cap(x, id) {
  return `<g transform="translate(${x} 0)">
    <rect x="0" y="16" width="44" height="50" rx="7" fill="url(#${id}c)" stroke="#7A5A3D" stroke-width="1.2"/>
    <rect x="7" y="16" width="3" height="50" fill="#7A5A3D" opacity=".75"/>
    <rect x="34" y="16" width="3" height="50" fill="#7A5A3D" opacity=".75"/>
    <g fill="#7A5A3D" opacity=".8">${[24, 32, 41, 50, 58].map((y) => `<circle cx="22" cy="${y}" r="1.6"/>`).join('')}</g>
    <g fill="none" stroke="#7A5A3D" stroke-width=".9" opacity=".7"><path d="M14 22 L 22 28 L 30 22"/><path d="M14 60 L 22 54 L 30 60"/></g>
  </g>`;
}

// a roller. `down` flips it for the bottom of the scroll: the paper leaves it from
// above, and its crest hangs below. Drawn on a 640 × 82 grid.
function rod(id, down) {
  const flip = down ? ' transform="matrix(1 0 0 -1 0 82)"' : '';
  return `<svg class="roll__rod roll__rod--${down ? 'bot' : 'top'}" viewBox="0 0 640 82" aria-hidden="true">
    <defs>
      <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3F6A70"/><stop offset=".22" stop-color="#9FBDBB"/><stop offset=".42" stop-color="#C9DAD7"/>
        <stop offset=".62" stop-color="#7FA3A3"/><stop offset="1" stop-color="#335A60"/>
      </linearGradient>
      <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#B08A63"/><stop offset=".35" stop-color="#F6F1EA"/><stop offset=".6" stop-color="#ECE4D7"/><stop offset="1" stop-color="#9C7A55"/>
      </linearGradient>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#F6F1EA"/><stop offset=".45" stop-color="#D9B68E"/><stop offset="1" stop-color="#A9825A"/>
      </linearGradient>
      <linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ECE4D7"/><stop offset="1" stop-color="#FBF8F2"/>
      </linearGradient>
    </defs>
    <g${flip}>
      <rect x="46" y="44" width="548" height="38" fill="url(#${id}p)"/>
      <rect x="40" y="22" width="560" height="40" rx="6" fill="url(#${id}r)" stroke="#2E4F54" stroke-width="1"/>
      <path d="M48 30 H592" stroke="#F6F1EA" stroke-width="1.4" opacity=".55"/>
      <g fill="none" stroke="#335A60" stroke-width=".8" opacity=".35">${Array.from({ length: 13 }, (_, k) => `<path d="M${70 + k * 40} 24 q 10 18 0 36"/>`).join('')}</g>
      ${cap(4, id)}${cap(592, id)}
      <g transform="translate(0 -2)">${crest(id)}</g>
    </g>
  </svg>`;
}

// the whole scroll; `inner` is what is written on it
export function roll(id, inner) {
  return `<div class="roll">
    ${rod(`${id}t`, false)}
    <div class="roll__sheet"><div class="roll__paper">${inner}</div></div>
    ${rod(`${id}b`, true)}
  </div>`;
}
