// A lace doily behind each celebration's words: an oval of fine fabric with a
// scalloped, embroidered border (corded scallops, little three-dot flowers,
// a beaded edge). Drawn to the panel's own size, so it never stretches, and
// redrawn when the panel changes size.
const NS = 'http://www.w3.org/2000/svg';
const f = (v) => v.toFixed(1);

// a softened oval (a superellipse just past an ellipse): more room for the words
function oval(W, H, inset, n = 2.35) {
  const cx = W / 2, cy = H / 2, rx = W / 2 - inset, ry = H / 2 - inset, pts = [];
  for (let i = 0; i < 720; i++) {
    const t = (i / 720) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    pts.push([cx + rx * Math.sign(c) * Math.abs(c) ** (2 / n), cy + ry * Math.sign(s) * Math.abs(s) ** (2 / n)]);
  }
  // resample by length, with the outward normal at each point
  const L = [0];
  for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const total = L[L.length - 1];
  const at = (u) => { // u in [0,1)
    const d = ((u % 1) + 1) % 1 * total;
    let i = 1; while (L[i] < d) i++;
    const a = pts[i - 1], b = pts[i % pts.length], k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
    const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
    const tx = b[0] - a[0], ty = b[1] - a[1], m = Math.hypot(tx, ty) || 1;
    return { x, y, nx: ty / m, ny: -tx / m };
  };
  return { at, total };
}

function draw(W, H) {
  const M = 14, band = Math.min(30, W * 0.07), bump = 9;
  const base = oval(W, H, M + bump);
  const N = Math.max(18, Math.round(base.total / 54));
  const P = (u, off) => { const p = base.at(u); return [p.x + p.nx * off, p.y + p.ny * off]; };
  const line = (fn, steps) => { let d = ''; for (let i = 0; i <= steps; i++) { const [x, y] = fn(i / steps); d += `${i ? 'L' : 'M'}${f(x)} ${f(y)}`; } return d + 'Z'; };

  // the scalloped outer edge, the fabric's edge, and the cord that runs round inside
  const shape = (u) => Math.abs(Math.sin(Math.PI * ((u * N) % 1))) ** 0.6;
  const outer = line((u) => P(u, bump * shape(u)), N * 16);
  const inner = line((u) => P(u, -band), 360);
  const cord = line((u) => P(u, -band + 3), 360);

  // per scallop: a corded arch, a flower in its heart, a curl where two meet
  let arches = '', flowers = '', curls = '';
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N, um = (i + 0.5) / N;
    let d = '';
    for (let k = 0; k <= 14; k++) { const u = u0 + (u1 - u0) * (k / 14); const [x, y] = P(u, -band * 0.55 + (band * 0.55 + bump * 0.35) * Math.sin(Math.PI * k / 14)); d += `${k ? 'L' : 'M'}${f(x)} ${f(y)}`; }
    arches += d;
    const [fx, fy] = P(um, -band * 0.28);
    const q = base.at(um);
    for (const a of [-1, 0, 1]) {
      const ang = Math.atan2(q.ny, q.nx) + a * 1.1;
      flowers += `<circle cx="${f(fx + Math.cos(ang) * 2.6)}" cy="${f(fy + Math.sin(ang) * 2.6)}" r="2.1"/>`;
    }
    const [cx0, cy0] = P(u0, -band * 0.62), [cx1, cy1] = P(u0 + 0.12 / N, -band * 0.85), [cx2, cy2] = P(u0 - 0.12 / N, -band * 0.85);
    curls += `M${f(cx2)} ${f(cy2)}Q${f(cx0)} ${f(cy0)} ${f(cx1)} ${f(cy1)}`;
  }

  return `<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
    <defs><pattern id="lace-mesh" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3H6M3 0V6" stroke="#E4DACB" stroke-width="0.5"/></pattern></defs>
    <path class="lace__net" d="${outer}"/>
    <path class="lace__net lace__net--mesh" d="${outer}" fill="url(#lace-mesh)"/>
    <path class="lace__fab" d="${inner}"/>
    <path class="lace__beads" d="${outer}"/>
    <path class="lace__sh" d="${arches}${cord}"/>
    <path class="lace__cord" d="${arches}${cord}"/>
    <path class="lace__curl" d="${curls}"/>
    <g class="lace__fl">${flowers}</g>
  </svg>`;
}

export function laceUp(els) {
  const paint = (el) => {
    const W = Math.round(el.offsetWidth), H = Math.round(el.offsetHeight);
    if (!W || !H || (el._lw === W && el._lh === H)) return;
    el._lw = W; el._lh = H;
    let box = el.querySelector(':scope > .lace');
    if (!box) { box = document.createElement('div'); box.className = 'lace'; el.prepend(box); }
    box.innerHTML = draw(W, H);
  };
  const ro = new ResizeObserver((es) => es.forEach((e) => paint(e.target)));
  els.forEach((el) => { paint(el); ro.observe(el); });
}
