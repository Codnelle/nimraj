// What hangs in the top corners of each celebration, in two depths: a far
// layer, small and sharp, and a near one, larger and a touch soft, as if
// close to the eye. Each strand sways on its own; the layers drift at
// different speeds as the scene scrolls (main.js), which gives the depth.
//   Haldi: marigold strings with mango leaves
//   Sangeet: brass lanterns on long cords, and fairy lights
//   Wedding: jasmine strings with blush roses
//   Sundowner: festoon bulbs on a drooping wire
import { lantern } from './palace.js';

const f = (v) => +v.toFixed(1);
// a small seeded random, so each strand looks hand-tied but never changes
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

function marigold(x, y, r, tone) {
  const c = tone ? '#F0B53A' : '#E58A2B', d = tone ? '#D9962A' : '#C86F1E';
  let p = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${d}"/>`;
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    p += `<circle cx="${f(x + Math.cos(a) * r * 0.55)}" cy="${f(y + Math.sin(a) * r * 0.55)}" r="${f(r * 0.5)}" fill="${c}"/>`;
  }
  return p + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.32)}" fill="${d}"/>`;
}
const leaf = (x, y, s) => `<path d="M${x} ${y}q${f(s * 0.45)} ${f(s * 0.5)} 0 ${s}q${f(-s * 0.45)} ${f(-s * 0.5)} 0 ${-s}Z" fill="#5E7D46"/><path d="M${x} ${f(y + 2)}v${f(s - 4)}" stroke="#86A36A" stroke-width="0.8"/>`;

function jasmine(x, y, r) {
  let p = '';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
    p += `<ellipse cx="${f(x + Math.cos(a) * r * 0.6)}" cy="${f(y + Math.sin(a) * r * 0.6)}" rx="${f(r * 0.55)}" ry="${f(r * 0.32)}" transform="rotate(${f((a * 180) / Math.PI)} ${f(x + Math.cos(a) * r * 0.6)} ${f(y + Math.sin(a) * r * 0.6)})" fill="#FFFDF6" stroke="#E7DCC8" stroke-width="0.5"/>`;
  }
  return p + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.22)}" fill="#E9D58A"/>`;
}
function rose(x, y, r) {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#E3A6AC"/><path d="M${f(x - r * 0.6)} ${f(y)}a${f(r * 0.6)} ${f(r * 0.6)} 0 1 1 ${f(r * 1.2)} 0a${f(r * 0.4)} ${f(r * 0.4)} 0 1 1 ${f(-r * 0.8)} 0" fill="none" stroke="#C9828A" stroke-width="1"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.25)}" fill="#C9828A"/>`;
}
function bulb(x, y, r) {
  return `<circle cx="${f(x)}" cy="${f(y + r)}" r="${f(r * 3.4)}" fill="url(#cx-glow)"/><path d="M${f(x - r * 0.35)} ${f(y - r * 0.3)}h${f(r * 0.7)}v${f(r * 0.5)}h${f(-r * 0.7)}Z" fill="#8A6A3E"/><ellipse cx="${f(x)}" cy="${f(y + r)}" rx="${f(r * 0.75)}" ry="${f(r)}" fill="#FFE6A8"/>`;
}

// one hanging strand, its top at (x, 0), `len` long
function strand(kind, x, len, size, seed) {
  const R = rnd(seed);
  let s = `<path d="M${x} 0V${len}" stroke="${kind === 'bulbs' ? '#4A3A28' : '#B08A55'}" stroke-width="${kind === 'bulbs' ? 1.2 : 1}"/>`;
  if (kind === 'marigold') {
    for (let y = size; y < len; y += size * 1.55) s += marigold(x + (R() - 0.5) * 1.5, y, size, Math.round(y / size) % 2);
    s += leaf(x, len + size * 0.2, size * 2.6);
  } else if (kind === 'jasmine') {
    let k = 0;
    for (let y = size; y < len; y += size * 1.35, k++) s += k % 6 === 5 ? rose(x, y, size * 1.15) : jasmine(x + (R() - 0.5) * 1.2, y, size);
    s += rose(x, len + size * 0.6, size * 1.5);
  } else if (kind === 'bulbs') {
    s += bulb(x, len, size);
  }
  return s;
}

// a corner: strands of varied lengths, for the left; the right is its mirror
const SETS = {
  haldi: { kind: 'marigold', far: [[18, 150], [52, 230], [86, 120], [120, 190]], near: [[30, 300], [84, 410], [140, 250]], size: [9, 16] },
  wedding: { kind: 'jasmine', far: [[20, 170], [56, 250], [92, 130], [128, 210]], near: [[34, 320], [92, 420], [150, 260]], size: [6.5, 11] },
  baarat: { kind: 'marigold', far: [[18, 150], [52, 230], [86, 120], [120, 190]], near: [[30, 300], [84, 410], [140, 250]], size: [9, 16] },
  hightea: { kind: 'jasmine', far: [[20, 170], [56, 250], [92, 130], [128, 210]], near: [[34, 320], [92, 420], [150, 260]], size: [6.5, 11] },
  sundowner: { kind: 'bulbs', far: [[30, 90], [80, 150], [130, 110], [180, 170]], near: [[40, 160], [120, 250], [200, 190]], size: [6, 11] },
};

function corner(ev, depth, k) {
  if (ev === 'sangeet') {
    // lanterns on long cords, and a string of fairy lights across the corner
    const lamps = depth === 'far' ? [[30, 70, 26], [96, 150, 30], [160, 40, 24]] : [[44, 130, 52], [150, 240, 60]];
    const lights = depth === 'far' ? Array.from({ length: 14 }, (_, i) => {
      const t = i / 13, x = t * 260, y = 30 + Math.sin(t * Math.PI) * 70;
      return `<circle cx="${f(x)}" cy="${f(y)}" r="7" fill="url(#cx-glow)"/><circle cx="${f(x)}" cy="${f(y)}" r="1.8" fill="#FFE9B0"/>`;
    }).join('') + `<path d="M0 30Q130 170 260 30" fill="none" stroke="#3A2E22" stroke-width="0.8"/>` : '';
    return `${lights}${lamps.map(([x, drop, w], n) => `<g class="cx__sway" style="--d:${n * 0.7}s"><path d="M${x} 0V${drop}" stroke="#B08A55" stroke-width="1"/><svg x="${x - w / 2}" y="${drop - w * 0.85}" width="${w}" height="${w * 2.5}" viewBox="0 0 60 150">${lantern(`cx-${ev}-${k}-${depth}-${n}`).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`).join('')}`;
  }
  const S = SETS[ev], sz = S.size[depth === 'far' ? 0 : 1];
  let wire = '';
  if (S.kind === 'bulbs') {
    // festoon: a drooping wire from the corner, bulbs hanging from it
    const pts = S[depth];
    wire = `<path d="M0 8Q${depth === 'far' ? 110 : 140} ${depth === 'far' ? 120 : 190} ${depth === 'far' ? 240 : 280} 8" fill="none" stroke="#3A2E22" stroke-width="1.2"/>`;
    return wire + pts.map(([x, y], n) => {
      const t = x / (depth === 'far' ? 240 : 280), wy = 8 + 2 * (1 - t) * t * (depth === 'far' ? 112 : 182);
      return `<g class="cx__sway" style="--d:${n * 0.5}s;transform-origin:${x}px ${f(wy)}px"><path d="M${x} ${f(wy)}V${f(wy + 18)}" stroke="#3A2E22" stroke-width="1"/>${bulb(x, wy + 18, sz)}</g>`;
    }).join('');
  }
  return S[depth].map(([x, len], n) => `<g class="cx__sway" style="--d:${(n * 0.6) % 2}s;transform-origin:${x}px 0">${strand(S.kind, x, len, sz, (x + len) * (depth === 'far' ? 7 : 13))}</g>`).join('');
}

export function corners(ev) {
  const defs = '<defs><radialGradient id="cx-glow"><stop offset="0" stop-color="#FFE2A0" stop-opacity=".75"/><stop offset="1" stop-color="#FFE2A0" stop-opacity="0"/></radialGradient></defs>';
  const side = (depth, k) => `<svg class="cx__c" viewBox="0 0 300 480" preserveAspectRatio="xMinYMin meet">${defs}${corner(ev, depth, k)}</svg>`;
  return `<div class="cx cx--${ev}" aria-hidden="true">${['far', 'near'].map((d) => `<div class="cx__l cx__l--${d}"><div class="cx__side cx__side--l">${side(d, 'l')}</div><div class="cx__side cx__side--r">${side(d, 'r')}</div></div>`).join('')}</div>`;
}
