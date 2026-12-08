/* ============================================================================
   Palace drawings, in code: a jharokha window (cusped arch, pillars, jali
   balcony, lotus corbel) framing a small scene for each celebration, and a
   string of temple bells. Pure functions that return SVG markup; the colours
   live in site.css (.pz*) so the peacock card can re-ink them.
   ========================================================================== */

const r1 = (n) => Math.round(n * 10) / 10;
const pt = (p) => `${r1(p[0])} ${r1(p[1])}`;
const bez = (a, b, c, d, t) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]);
};
const mirror = (p, cx) => [2 * cx - p[0], p[1]];

// one side of a pointed arch, springing (x, ys) to apex (cx, ya), as a cubic
const side = (x, ys, cx, ya) => [[x, ys], [x, ys - (ys - ya) * 0.56], [cx - (cx - x) * 0.42, ya + (ys - ya) * 0.16], [cx, ya]];
const onSide = (s, t) => bez(...s, t);

// the opening: lobed (each lobe bulging outward, cusps pointing in), straight jambs below
function lobed(xl, xr, ys, ya, yb, n = 4) {
  const cx = (xl + xr) / 2, s = side(xl, ys, cx, ya);
  const L = []; for (let i = 0; i <= n; i++) L.push(onSide(s, i / n));
  const R = L.slice().reverse().map((p) => mirror(p, cx));
  const arc = (a, b) => { const ch = Math.hypot(b[0] - a[0], b[1] - a[1]); return `A${r1(ch * 0.6)} ${r1(ch * 0.6)} 0 0 1 ${pt(b)}`; };
  let d = `M${pt([xl, yb])}L${pt(L[0])}`;
  for (let i = 1; i < L.length; i++) d += arc(L[i - 1], L[i]);
  for (let i = 1; i < R.length; i++) d += arc(R[i - 1], R[i]);
  return `${d}L${pt([xr, yb])}Z`;
}
// the hood: the smooth pointed arch above the opening
function hood(xl, xr, ys, ya) {
  const cx = (xl + xr) / 2, s = side(xl, ys, cx, ya), m = s.map((p) => mirror(p, cx));
  return `M${pt(s[0])}C${pt(s[1])} ${pt(s[2])} ${pt(s[3])}C${pt(m[2])} ${pt(m[1])} ${pt(m[0])}`;
}

const flower = (x, y, r, cls = 'pz-fl') => {
  let p = '';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * 360 - 90;
    p += `<ellipse cx="${r1(x)}" cy="${r1(y - r * 0.55)}" rx="${r1(r * 0.42)}" ry="${r1(r * 0.62)}" transform="rotate(${r1(a + 90)} ${r1(x)} ${r1(y)})"/>`;
  }
  return `<g class="${cls}">${p}</g><circle class="pz-eye" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.26)}"/>`;
};
const leaf = (x, y, len, ang) =>
  `<path class="pz-lf" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)})" d="M0 0Q${r1(len * 0.5)} ${r1(-len * 0.32)} ${r1(len)} 0Q${r1(len * 0.5)} ${r1(len * 0.32)} 0 0Z"/>`;

/* ---------- the window -------------------------------------------------- */
// viewBox 240 × 262. Opening: x 50–190, springing 118, apex 34, sill 200.
const G = { xl: 50, xr: 190, ys: 118, ya: 34, sill: 200, cx: 120 };

export function jharokha(id, scene = '') {
  const { xl, xr, ys, ya, sill, cx } = G;
  const H = { xl: xl - 16, xr: xr + 16, ya: ya - 22 };
  const open = lobed(xl, xr, ys, ya, sill);
  const hd = hood(H.xl, H.xr, ys, H.ya);
  const hs = side(H.xl, ys, cx, H.ya), os = side(xl, ys, cx, ya);

  // a garland of small flowers along the band between hood and opening
  let band = '';
  const N = 6;
  for (let i = 0; i < N; i++) {
    const t = 0.1 + (i / (N - 1)) * 0.74;
    const a = onSide(hs, t), b = onSide(os, t);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const q = onSide(hs, t + 0.06), r = onSide(os, t + 0.06);
    const ang = (Math.atan2(q[1] - a[1], q[0] - a[0]) * 180) / Math.PI;
    for (const p of [m, mirror(m, cx)]) band += flower(p[0], p[1], 3.6);
    const lm = [((q[0] + r[0]) / 2 + m[0]) / 2, ((q[1] + r[1]) / 2 + m[1]) / 2];
    band += leaf(lm[0], lm[1], 6.5, ang - 10) + leaf(2 * cx - lm[0], lm[1], 6.5, 180 - ang + 10);
  }
  // the apex: a lotus, and the finial above the hood
  const lotusTop = `<g class="pz-fl">${[-50, -25, 0, 25, 50].map((a) => `<ellipse cx="${cx}" cy="${r1(H.ya + 12)}" rx="2.6" ry="7" transform="rotate(${a} ${cx} ${r1(H.ya + 18)})"/>`).join('')}</g>`;
  const finial = `<path class="pz-face" d="M${cx - 6} ${H.ya + 1}Q${cx} ${H.ya - 14} ${cx + 6} ${H.ya + 1}Z"/><circle class="pz-gold" cx="${cx}" cy="${H.ya - 8}" r="2.2"/><path class="pz-ln" d="M${cx} ${H.ya - 10}V${H.ya - 18}"/>`;

  // pillars, each with a capital and a base
  const pillar = (x0, x1) => {
    const w = x1 - x0;
    return `<rect class="pz-face" x="${x0}" y="${ys}" width="${w}" height="${sill - ys}"/>
      <path class="pz-ln" d="M${x0 + 3.5} ${ys + 10}V${sill - 10}M${x1 - 3.5} ${ys + 10}V${sill - 10}"/>
      <rect class="pz-face" x="${x0 - 3}" y="${ys - 3}" width="${w + 6}" height="9"/>
      <rect class="pz-face" x="${x0 - 2}" y="${sill - 9}" width="${w + 4}" height="9"/>
      <ellipse class="pz-face" cx="${(x0 + x1) / 2}" cy="${(ys + sill) / 2}" rx="${w / 2 + 1.5}" ry="3.2"/>`;
  };

  // the balcony: moldings, a row of little arched jali niches
  const rail = { x0: 22, x1: 218, y0: sill, y1: sill + 26 };
  let niches = '';
  const nN = 9, nw = (rail.x1 - rail.x0 - 12) / nN;
  for (let i = 0; i < nN; i++) {
    const x = rail.x0 + 6 + i * nw;
    niches += `<path class="pz-niche" d="${lobed(x + 2.2, x + nw - 2.2, rail.y0 + 13, rail.y0 + 7.5, rail.y1 - 4.5, 2)}"/>`;
  }
  const corbel = `<path class="pz-face" d="M${rail.x0 + 8} ${rail.y1}H${rail.x1 - 8}L${rail.x1 - 30} ${rail.y1 + 9}H${rail.x0 + 30}Z"/>
    <path class="pz-face" d="M${rail.x0 + 30} ${rail.y1 + 9}H${rail.x1 - 30}Q${cx + 40} ${rail.y1 + 24} ${cx} ${rail.y1 + 26}Q${cx - 40} ${rail.y1 + 24} ${rail.x0 + 30} ${rail.y1 + 9}Z"/>
    <g class="pz-fl">${[-3, -2, -1, 0, 1, 2, 3].map((k) => { const x = cx + k * 14, y = rail.y1 + 10 + (3 - Math.abs(k)) * 0.8; return `<path d="M${x - 4.5} ${y}Q${x - 4} ${y + 6} ${x} ${y + 8}Q${x + 4} ${y + 6} ${x + 4.5} ${y}Z"/>`; }).join('')}</g>
    <path class="pz-ln" d="M${cx} ${rail.y1 + 26}V${rail.y1 + 31}"/><circle class="pz-gold" cx="${cx}" cy="${rail.y1 + 34}" r="2.6"/>`;

  return `<svg class="pz pz--win" viewBox="0 0 240 262" aria-hidden="true">
    <defs><clipPath id="${id}-o"><path d="${open}"/></clipPath>${SCENES[scene]?.defs?.(id) || ''}</defs>
    <path class="pz-face" d="${hd}Z"/>
    <g clip-path="url(#${id}-o)">${SCENES[scene]?.draw?.(id) || '<rect class="pz-sky" x="0" y="0" width="240" height="262"/>'}</g>
    <path class="pz-ln pz-ln--in" d="${open}"/>
    <path class="pz-ln" d="${hd}"/>
    <path class="pz-ln pz-ln--thin" d="${hood(H.xl + 4, H.xr - 4, ys, H.ya + 5)}"/>
    ${band}${lotusTop}${finial}
    ${pillar(H.xl + 2, xl)}${pillar(xr, H.xr - 2)}
    <rect class="pz-face" x="${rail.x0}" y="${rail.y0}" width="${rail.x1 - rail.x0}" height="${rail.y1 - rail.y0}"/>
    <path class="pz-ln pz-ln--thin" d="M${rail.x0} ${rail.y0 + 4}H${rail.x1}M${rail.x0} ${rail.y1 - 3}H${rail.x1}"/>
    ${niches}${corbel}
  </svg>`;
}

/* ---------- the scenes, each seen through the window --------------------- */
const lin = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const ripples = (rows, color, op = 0.7) =>
  rows.map(([y, x, w]) => `<path d="M${x} ${y}h${w}" stroke="${color}" stroke-width="1.1" stroke-linecap="round" opacity="${op}"/>`).join('');

function lotus(x, y, s = 1) {
  const pet = (a, len, w, cls) => `<path class="${cls}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C${-w} ${-len * 0.45} ${-w * 0.4} ${-len * 0.9} 0 ${-len}C${w * 0.4} ${-len * 0.9} ${w} ${-len * 0.45} 0 0Z"/>`;
  return [-62, 62].map((a) => pet(a, 13, 5.5, 'pz-lotus2')).join('')
    + [-32, 32].map((a) => pet(a, 15, 6, 'pz-lotus')).join('')
    + pet(0, 17, 6.5, 'pz-lotus')
    + `<ellipse class="pz-lf" cx="${x}" cy="${y + 1.5}" rx="${11 * s}" ry="${2.2 * s}"/>`;
}
const pad = (x, y, rx) => {
  const ry = rx * 0.34, a = (d) => [x + rx * Math.cos((d * Math.PI) / 180), y + ry * Math.sin((d * Math.PI) / 180)];
  return `<path class="pz-pad" d="M${x} ${y}L${pt(a(-14))}A${r1(rx)} ${r1(ry)} 0 1 0 ${pt(a(14))}Z"/>`;
};

const SCENES = {
  // Haldi: marigold strings and a brass urli of floating flowers
  haldi: {
    defs: (id) => lin(`${id}-s`, [[0, '#F7EEDC'], [1, '#EEDCBD']]),
    draw: (id) => {
      let s = `<rect width="240" height="262" fill="url(#${id}-s)"/>`;
      const strings = [[64, 88], [82, 126], [101, 104], [120, 142], [139, 104], [158, 126], [176, 88]];
      for (const [x, end] of strings) {
        for (let y = 30, k = 0; y < end; y += 7.4, k++) s += `<circle cx="${x}" cy="${r1(y)}" r="3.9" fill="${k % 2 ? '#E2B57A' : '#EBC992'}"/><circle cx="${x - 1}" cy="${r1(y - 1.2)}" r="1.2" fill="#F6E3C1"/>`;
        s += leaf(x, end + 1, 9, 90);
      }
      s += `<path d="M70 180Q120 206 170 180Z" fill="#D9B68E" stroke="#A9865F" stroke-width=".9"/><path d="M84 190Q120 202 156 190" stroke="#F1DDBE" stroke-width="1.2" fill="none" opacity=".7"/><ellipse cx="120" cy="180" rx="50" ry="5" fill="#E8D2B2" stroke="#A9865F" stroke-width=".9"/>`;
      for (const [x, y] of [[92, 178], [107, 181], [122, 178], [137, 181], [151, 178]]) s += flower(x, y, 4.6, 'pz-mari');
      return s;
    },
  },
  // Sangeet: night, a crescent moon and three lanterns on chains
  sangeet: {
    defs: (id) => `<radialGradient id="${id}-s" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#2C5056"/><stop offset="1" stop-color="#142A2E"/></radialGradient>
      <radialGradient id="${id}-g" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#F6E2B8"/><stop offset="1" stop-color="#C99B62"/></radialGradient>`,
    draw: (id) => {
      let s = `<rect width="240" height="262" fill="url(#${id}-s)"/>`;
      for (const [x, y] of [[70, 62], [98, 48], [146, 52], [170, 88], [84, 100], [178, 130], [62, 140], [110, 74]]) s += `<circle cx="${x}" cy="${y}" r=".9" fill="#F6F1EA" opacity=".65"/>`;
      s += `<path d="M150 80a14 14 0 1 0 12 22a11 11 0 1 1 -12 -22Z" fill="#EAD7B4"/>`;
      for (const [x, y] of [[80, 112], [120, 140], [160, 100]]) {
        s += `<path d="M${x} 20V${y - 14}" stroke="#D9B68E" stroke-width=".8" stroke-dasharray="1.6 1.6"/>
          <circle cx="${x}" cy="${y}" r="17" fill="#F3D9A6" opacity=".14"/>
          <path d="M${x - 6} ${y - 9}Q${x} ${y - 17} ${x + 6} ${y - 9}Z" fill="#D9B68E"/>
          <path d="M${x - 7} ${y - 9}H${x + 7}L${x + 6} ${y + 7}Q${x} ${y + 12} ${x - 6} ${y + 7}Z" fill="url(#${id}-g)" stroke="#D9B68E" stroke-width=".8"/>
          <path d="M${x} ${y - 7}V${y + 8}M${x - 4} ${y - 5}Q${x - 6} ${y} ${x - 3.5} ${y + 7}M${x + 4} ${y - 5}Q${x + 6} ${y} ${x + 3.5} ${y + 7}" stroke="#A9865F" stroke-width=".5" fill="none" opacity=".7"/>
          <path d="M${x} ${y + 10}V${y + 15}" stroke="#D9B68E" stroke-width=".8"/><circle cx="${x}" cy="${y + 16.5}" r="1.6" fill="#D9B68E"/>`;
      }
      return s;
    },
  },
  // Sundowner: the sun on the sea, a palm frond leaning in
  sundowner: {
    defs: (id) => lin(`${id}-s`, [[0, '#E9C6C2'], [0.55, '#EFD3B6'], [1, '#F4E2C6']]) + lin(`${id}-w`, [[0, '#A9C2BE'], [1, '#7FA3A3']]),
    draw: (id) => {
      let s = `<rect width="240" height="262" fill="url(#${id}-s)"/>
        <circle cx="120" cy="150" r="34" fill="#F7E6CB" opacity=".45"/><circle cx="120" cy="150" r="20" fill="#F8E7CC"/>
        <rect x="0" y="150" width="240" height="112" fill="url(#${id}-w)"/>`;
      s += ripples([[156, 104, 32], [162, 92, 56], [170, 110, 20], [176, 80, 26], [176, 134, 30], [186, 98, 44], [194, 66, 30], [194, 146, 34]], '#F6F1EA');
      s += ripples([[159, 112, 16], [166, 114, 12], [173, 116, 8]], '#F8E7CC', 0.9);
      // the frond: a curved rib with leaflets
      const rib = [[40, 54], [78, 52], [102, 70], [116, 98]];
      let fr = `<path d="M${pt(rib[0])}C${pt(rib[1])} ${pt(rib[2])} ${pt(rib[3])}" stroke="#4E6A62" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
      const blade = (x, y, len, ang, w) => `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)})" d="M0 0Q${r1(len * 0.45)} ${r1(-w)} ${r1(len)} ${r1(w * 0.6)}Q${r1(len * 0.45)} ${r1(w * 0.5)} 0 0Z" fill="#4E6A62"/>`;
      for (let i = 1; i < 14; i++) {
        const t = i / 14, p = bez(...rib, t), q = bez(...rib, Math.min(1, t + 0.02));
        const a = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI, len = 26 - t * 14;
        fr += blade(p[0], p[1], len, a + 58, 2.4) + blade(p[0], p[1], len * 0.8, a - 28, 2.0);
      }
      s += `<g opacity=".88">${fr}</g>`;
      s += `<path d="M150 78q3 -3 6 0q3 -3 6 0M164 92q2 -2 4 0q2 -2 4 0" stroke="#7A5A3D" stroke-width=".8" fill="none" opacity=".6"/>`;
      return s;
    },
  },
  // the Wedding: a lotus pool, a pavilion far off across the water
  wedding: {
    defs: (id) => lin(`${id}-s`, [[0, '#E9EEEA'], [1, '#F6F1EA']]) + lin(`${id}-w`, [[0, '#BDD1CE'], [1, '#93B3B1']]),
    draw: (id) => {
      let s = `<rect width="240" height="262" fill="url(#${id}-s)"/>`;
      s += `<g fill="#C9D8D5"><rect x="140" y="128" width="30" height="22"/><path d="M137 128H173L168 122H142Z"/><path d="M143 122Q155 98 167 122Z"/><path d="M155 104V96" stroke="#C9D8D5" stroke-width="1.2"/></g>
        <g fill="#E9EEEA"><path d="M144 150V136Q147 130 150 136V150ZM153 150V136Q156 130 159 136V150ZM162 150V136Q165 130 168 136V150Z"/></g>
        <rect x="0" y="150" width="240" height="112" fill="url(#${id}-w)"/>`;
      s += ripples([[158, 70, 40], [164, 124, 50], [172, 60, 30], [180, 150, 30], [190, 96, 40]], '#F6F1EA', 0.6);
      s += pad(74, 190, 12) + pad(170, 176, 10) + pad(110, 196, 9);
      s += lotus(88, 178, 1) + lotus(146, 186, 0.9) + lotus(176, 166, 0.75);
      for (const x of [62, 178]) for (let y = 30, k = 0; y < 96 - Math.abs(x - 120) * 0.3; y += 6, k++) s += `<circle cx="${x}" cy="${y}" r="2.2" fill="#FBF8F2" stroke="#D9C9B4" stroke-width=".4"/>`;
      return s;
    },
  },
};

/* ---------- temple bells, hung from a cusped bracket --------------------- */
const bellAt = (gid, x, y, s) => `<path fill="url(#${gid})" stroke="#8C6A48" stroke-width=".6" d="M${x - 7 * s} ${y + 18 * s}C${x - 6 * s} ${y + 8 * s} ${x - 5 * s} ${y + 3 * s} ${x} ${y + 3 * s}C${x + 5 * s} ${y + 3 * s} ${x + 6 * s} ${y + 8 * s} ${x + 7 * s} ${y + 18 * s}Q${x + 9 * s} ${y + 20 * s} ${x + 9.5 * s} ${y + 21 * s}H${x - 9.5 * s}Q${x - 9 * s} ${y + 20 * s} ${x - 7 * s} ${y + 18 * s}Z"/>
  <circle cx="${x}" cy="${y + 1}" r="${1.8 * s}" fill="#A9865F"/><circle cx="${x}" cy="${y + 24 * s}" r="${2 * s}" fill="#A9865F"/>`;
SCENES.reply = {
  defs: (id) => lin(`${id}-s`, [[0, '#F3EDE3'], [1, '#F8F4EC']]) + lin(`${id}-b`, [[0, '#B48B5E'], [0.45, '#E6CBA2'], [1, '#9C7650']], 1, 0),
  draw: (id) => {
    let s = `<rect width="240" height="262" fill="url(#${id}-s)"/>`;
    for (const [x, y, k] of [[86, 132, 0.95], [120, 158, 1.25], [154, 132, 0.95]]) s += `<path d="M${x} 20V${y}" stroke="#A9865F" stroke-width=".8"/>` + bellAt(`${id}-b`, x, y, k);
    for (const x of [62, 178]) for (let y = 40, k = 0; y < 150; y += 6.5, k++) s += `<circle cx="${x}" cy="${y}" r="2.3" fill="#FBF8F2" stroke="#D9C9B4" stroke-width=".4"/>`;
    for (const x of [62, 178]) s += flower(x, 154, 4.6);
    return s;
  },
};
export function bells(id) {
  const bell = (x, len, s) => {
    const y = 8 + len;
    return `<path class="pz-ln" d="M${x} 8V${y}"/>
      <circle class="pz-gold" cx="${x}" cy="${y + 1}" r="${1.8 * s}"/>
      <path fill="url(#${id}-b)" stroke="#8C6A48" stroke-width=".6" d="M${x - 7 * s} ${y + 18 * s}C${x - 6 * s} ${y + 8 * s} ${x - 5 * s} ${y + 3 * s} ${x} ${y + 3 * s}C${x + 5 * s} ${y + 3 * s} ${x + 6 * s} ${y + 8 * s} ${x + 7 * s} ${y + 18 * s}Q${x + 9 * s} ${y + 20 * s} ${x + 9.5 * s} ${y + 21 * s}H${x - 9.5 * s}Q${x - 9 * s} ${y + 20 * s} ${x - 7 * s} ${y + 18 * s}Z"/>
      <path d="M${x - 9.5 * s} ${y + 21 * s}H${x + 9.5 * s}" stroke="#8C6A48" stroke-width=".8"/>
      <circle class="pz-gold" cx="${x}" cy="${y + 24 * s}" r="${2 * s}"/>`;
  };
  return `<svg class="pz pz--bells" viewBox="0 0 160 76" aria-hidden="true">
    <defs>${lin(`${id}-b`, [[0, '#B48B5E'], [0.45, '#E6CBA2'], [1, '#9C7650']], 1, 0)}</defs>
    <path class="pz-ln" d="M20 8H140"/><path class="pz-ln pz-ln--thin" d="M24 4H136"/>
    <circle class="pz-gold" cx="20" cy="8" r="2.2"/><circle class="pz-gold" cx="140" cy="8" r="2.2"/>
    ${bell(48, 14, 0.9)}${bell(80, 26, 1.1)}${bell(112, 14, 0.9)}
  </svg>`;
}

/* ---------- the doorway: a wide cusped arch over two pillars --------------
   doorHead: the arch, its painted scene and the lintel. The pillars carry on
   below in CSS (.door__body) and doorFoot closes it with a jali balcony.
   Proportions shared with CSS: pillars 6–10% and 90–94%, opening 10–90%. */
export function doorHead(id, scene = '') {
  const xl = 30, xr = 270, ys = 196, ya = 34, cx = 150, bot = 212;
  const H = { xl: 12, xr: 288, ya: 10 };
  const open = lobed(xl, xr, ys, ya, bot, 5);
  const hd = hood(H.xl, H.xr, ys, H.ya);
  const hs = side(H.xl, ys, cx, H.ya), os = side(xl, ys, cx, ya);
  let band = '';
  const N = 7;
  for (let i = 0; i < N; i++) {
    const t = 0.08 + (i / (N - 1)) * 0.78;
    const a = onSide(hs, t), b = onSide(os, t);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const q = onSide(hs, t + 0.05), r = onSide(os, t + 0.05);
    const ang = (Math.atan2(q[1] - a[1], q[0] - a[0]) * 180) / Math.PI;
    for (const pp of [m, mirror(m, cx)]) band += flower(pp[0], pp[1], 4.4);
    const lm = [((q[0] + r[0]) / 2 + m[0]) / 2, ((q[1] + r[1]) / 2 + m[1]) / 2];
    band += leaf(lm[0], lm[1], 7.5, ang - 10) + leaf(2 * cx - lm[0], lm[1], 7.5, 180 - ang + 10);
  }
  const lotusTop = `<g class="pz-fl">${[-50, -25, 0, 25, 50].map((a) => `<ellipse cx="${cx}" cy="${H.ya + 13}" rx="3" ry="8" transform="rotate(${a} ${cx} ${H.ya + 20})"/>`).join('')}</g>`;
  const finial = `<path class="pz-face" d="M${cx - 7} ${H.ya + 1}Q${cx} ${H.ya - 15} ${cx + 7} ${H.ya + 1}Z"/><circle class="pz-gold" cx="${cx}" cy="${H.ya - 9}" r="2.4"/><path class="pz-ln" d="M${cx} ${H.ya - 11}V${H.ya - 19}"/>`;
  const cap = (x0) => `<rect class="pz-face" x="${x0 - 3}" y="${ys - 4}" width="18" height="10"/><path class="pz-ln pz-ln--thin" d="M${x0 - 3} ${ys - 1}h18"/>
    <rect class="pz-face" x="${x0}" y="${ys + 6}" width="12" height="${bot - ys - 6 + 1}"/><path class="pz-ln" d="M${x0 + 3} ${ys + 6}V${bot + 1}M${x0 + 9} ${ys + 6}V${bot + 1}"/>`;
  const sceneT = `translate(-6 -54) scale(1.3)`; // the 240-wide window scenes, widened to fill the doorway
  return `<svg class="pz door__head" viewBox="0 0 300 ${bot}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs><clipPath id="${id}-o"><path d="${open}"/></clipPath>${SCENES[scene]?.defs?.(id) || ''}</defs>
    <path class="pz-face" d="${hd}L${H.xr} ${bot}H${H.xl}Z"/>
    <g clip-path="url(#${id}-o)"><g transform="${sceneT}">${SCENES[scene]?.draw?.(id) || '<rect class="pz-sky" width="240" height="262"/>'}</g></g>
    <rect class="pz-face" x="${xl}" y="${bot - 7}" width="${xr - xl}" height="7"/>
    <path class="pz-ln pz-ln--thin" d="M${xl} ${bot - 4}H${xr}"/>
    <path class="pz-ln pz-ln--in" d="${open}"/>
    <path class="pz-ln" d="${hd}"/>
    <path class="pz-ln pz-ln--thin" d="${hood(H.xl + 5, H.xr - 5, ys, H.ya + 6)}"/>
    ${band}${lotusTop}${finial}${cap(18)}${cap(270)}
  </svg>`;
}

export function doorFoot() {
  const x0 = 12, x1 = 288, y0 = 0, y1 = 28, cx = 150;
  let niches = '';
  const n = 11, w = (x1 - x0 - 12) / n;
  for (let i = 0; i < n; i++) { const x = x0 + 6 + i * w; niches += `<path class="pz-niche" d="${lobed(x + 2.4, x + w - 2.4, y0 + 14, y0 + 8, y1 - 5, 2)}"/>`; }
  return `<svg class="pz door__foot" viewBox="0 0 300 66" aria-hidden="true">
    <rect class="pz-face" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>
    <path class="pz-ln pz-ln--thin" d="M${x0} ${y0 + 4}H${x1}M${x0} ${y1 - 3}H${x1}"/>
    ${niches}
    <path class="pz-face" d="M${x0 + 8} ${y1}H${x1 - 8}L${x1 - 36} ${y1 + 10}H${x0 + 36}Z"/>
    <path class="pz-face" d="M${x0 + 36} ${y1 + 10}H${x1 - 36}Q${cx + 52} ${y1 + 27} ${cx} ${y1 + 29}Q${cx - 52} ${y1 + 27} ${x0 + 36} ${y1 + 10}Z"/>
    <g class="pz-fl">${[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => { const x = cx + k * 15, y = y1 + 11 + (4 - Math.abs(k)) * 0.6; return `<path d="M${x - 5} ${y}Q${x - 4.5} ${y + 6.5} ${x} ${y + 9}Q${x + 4.5} ${y + 6.5} ${x + 5} ${y}Z"/>`; }).join('')}</g>
    <path class="pz-ln" d="M${cx} ${y1 + 29}V${y1 + 34}"/><circle class="pz-gold" cx="${cx}" cy="${y1 + 37}" r="2.8"/>
  </svg>`;
}

/* ---------- a marigold toran: swags of marigolds hung from a rope, with a
   string of flowers and a mango leaf dropping from each knot. viewBox 1600 × 130,
   sliced to the width of the screen, so the flowers keep their size. -------- */
const mari = (x, y, r, k) => `<g class="tr-m${k}"><circle cx="${r1(x)}" cy="${r1(y)}" r="${r}"/><circle class="tr-in" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.62)}"/><circle class="tr-eye" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.22)}"/></g>`;
export function toran() {
  const P = 128, sag = 46, top = 8;
  let s = `<path class="tr-rope" d="M0 ${top}H1600"/>`;
  for (let x0 = -P / 2; x0 < 1600; x0 += P) {
    const x1 = x0 + P, cx = x0 + P / 2;
    for (let t = 0.04; t < 0.97; t += 0.072) {
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) ** 2 * top + 2 * (1 - t) * t * (top + sag * 2) + t * t * top;
      s += mari(x, y, 6.2, Math.round(t * 14) % 2);
    }
    // the knot: a string of four marigolds and a mango leaf
    for (let k = 0; k < 4; k++) s += mari(x1, top + 12 + k * 12.5, 5.6, (k + 1) % 2);
    s += `<path class="tr-leaf" d="M${x1} ${top + 60}Q${x1 + 7} ${top + 74} ${x1} ${top + 92}Q${x1 - 7} ${top + 74} ${x1} ${top + 60}Z"/><path class="tr-vein" d="M${x1} ${top + 62}V${top + 88}"/>`;
    s += `<circle class="tr-knot" cx="${x1}" cy="${top}" r="3.2"/>`;
  }
  return `<svg class="toran" viewBox="0 0 1600 130" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${s}</svg>`;
}

/* ---------- a hanging lantern, glowing ------------------------------------- */
export function lantern(id) {
  return `<svg class="lant" viewBox="0 0 60 150" aria-hidden="true">
    <defs><radialGradient id="${id}-g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F6E2B8" stop-opacity=".9"/><stop offset="1" stop-color="#F6E2B8" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}-b" x1="0" x2="1"><stop offset="0" stop-color="#E6B472"/><stop offset=".5" stop-color="#F6E2B8"/><stop offset="1" stop-color="#D99A5E"/></linearGradient></defs>
    <path class="lant__cord" d="M30 0V52"/>
    <circle cx="30" cy="84" r="30" fill="url(#${id}-g)"/>
    <path class="lant__cap" d="M21 60Q30 50 39 60Z"/>
    <path d="M18 60H42L44 70Q46 86 40 102H20Q14 86 16 70Z" fill="url(#${id}-b)" class="lant__body"/>
    <path class="lant__rib" d="M30 60V102M23 60Q19 82 24 102M37 60Q41 82 36 102"/>
    <path class="lant__cap" d="M20 102H40L37 108H23Z"/>
    <path class="lant__cord" d="M30 108V122"/><path class="lant__tassel" d="M27 122H33L34 138H26Z"/>
  </svg>`;
}

/* ---------- a lotus rosette, the node for each celebration on the line ------ */
export function rosette() {
  let p = '';
  for (let k = 0; k < 8; k++) p += `<ellipse cx="20" cy="9.5" rx="3.6" ry="7.5" transform="rotate(${k * 45} 20 20)"/>`;
  let q = '';
  for (let k = 0; k < 8; k++) q += `<ellipse cx="20" cy="12.5" rx="2.4" ry="5" transform="rotate(${k * 45 + 22.5} 20 20)"/>`;
  return `<svg class="ros" viewBox="0 0 40 40" aria-hidden="true"><circle class="ros__bg" cx="20" cy="20" r="19"/><g class="ros__p">${p}</g><g class="ros__q">${q}</g><circle class="ros__eye" cx="20" cy="20" r="3.6"/></svg>`;
}
