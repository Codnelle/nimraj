// The film's last frame with the envelope (and its shadow) painted out of the sand,
// so the page's own envelope can take over without a twin left in the photo.
//   node scripts/plate.mjs      (after scripts/beach.mjs)
// Output: public/img/beach/plate-hd-{d,m}.webp, same framing as end-hd-{d,m}.webp
//
// Light and texture are filled separately: the light inside the hole is
// interpolated from the sand all around it (the envelope sits in the sun's
// reflection, so no single neighbour matches), and the grain is borrowed from
// the sand either side of it.
import sharp from 'sharp';

const DIR = new URL('../public/img/beach/', import.meta.url).pathname;
const FILE = `${DIR}end-hd-d.webp`;
const { width: W, height: H } = await sharp(FILE).metadata();

// the envelope and its shadow, in px of the 3840×2160 frame
const hole = { x0: 1700, x1: 2185, y0: 1130, y1: 1515 };
const M = 280; // working margin around it
const R = { left: hole.x0 - M, top: hole.y0 - M, width: hole.x1 - hole.x0 + 2 * M, height: hole.y1 - hole.y0 + 2 * M };
const N = R.width * R.height;
const raw = (img) => img.removeAlpha().raw().toBuffer();
const blur = async (buf, ch, s) => {
  let img = sharp(buf, { raw: { width: R.width, height: R.height, channels: ch } }).blur(s);
  if (ch === 1) img = img.extractChannel(0);
  const out = await img.raw().toBuffer();
  if (out.length !== N * ch) throw new Error(`blur: got ${out.length / N} channels, wanted ${ch}`);
  return out;
};

const I = await raw(sharp(FILE).extract(R));
// 1 outside the hole, 0 inside
const m = Buffer.alloc(N);
for (let y = 0; y < R.height; y++) for (let x = 0; x < R.width; x++) {
  const inside = x >= M && x < R.width - M && y >= M && y < R.height - M;
  m[y * R.width + x] = inside ? 0 : 255;
}
// the light: a smooth membrane stretched across the hole from the sand around it
// (solved on a coarse grid, in floating point, then upsampled)
const S = 8, gw = Math.ceil(R.width / S), gh = Math.ceil(R.height / S);
const Lg = new Float32Array(gw * gh * 3), known = new Uint8Array(gw * gh);
for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
  let n = 0; const acc = [0, 0, 0];
  for (let y = gy * S; y < Math.min(R.height, gy * S + S); y++) for (let x = gx * S; x < Math.min(R.width, gx * S + S); x++) {
    const p = y * R.width + x; n++;
    for (let c = 0; c < 3; c++) acc[c] += I[p * 3 + c];
  }
  const g = gy * gw + gx, cx = gx * S + S / 2, cy = gy * S + S / 2;
  known[g] = cx < M - S || cx > R.width - M + S || cy < M - S || cy > R.height - M + S ? 1 : 0;
  for (let c = 0; c < 3; c++) Lg[g * 3 + c] = acc[c] / n;
}
for (let it = 0; it < 3000; it++) for (let gy = 1; gy < gh - 1; gy++) for (let gx = 1; gx < gw - 1; gx++) {
  const g = gy * gw + gx; if (known[g]) continue;
  for (let c = 0; c < 3; c++) Lg[g * 3 + c] = (Lg[(g - 1) * 3 + c] + Lg[(g + 1) * 3 + c] + Lg[(g - gw) * 3 + c] + Lg[(g + gw) * 3 + c]) / 4;
}
const light = (x, y, c) => {
  const fx = Math.min(gw - 1.001, Math.max(0, x / S - 0.5)), fy = Math.min(gh - 1.001, Math.max(0, y / S - 0.5));
  const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
  const v = (xx, yy) => Lg[(yy * gw + xx) * 3 + c];
  return (v(x0, y0) * (1 - tx) + v(x0 + 1, y0) * tx) * (1 - ty) + (v(x0, y0 + 1) * (1 - tx) + v(x0 + 1, y0 + 1) * tx) * ty;
};
// the grain: sand from either side, less its own light
const shift = hole.x1 - hole.x0 + 60;
const [Pl, Pr] = await Promise.all([raw(sharp(FILE).extract({ ...R, left: R.left - shift })), raw(sharp(FILE).extract({ ...R, left: R.left + shift }))]);
const P = Buffer.alloc(N * 3);
for (let i = 0; i < P.length; i++) P[i] = (Pl[i] + Pr[i]) >> 1;
const Pb = await blur(P, 3, 70);
// a soft edge so the fill melts into the sand
const E = 40; // reach a little past the hole, so its edge is fully covered
const g = Buffer.alloc(N);
for (let y = 0; y < R.height; y++) for (let x = 0; x < R.width; x++) g[y * R.width + x] = x >= M - E && x < R.width - M + E && y >= M - E && y < R.height - M + E ? 255 : 0;
const f = await blur(g, 1, 20);

const out = Buffer.alloc(N * 3);
for (let p = 0; p < N; p++) {
  const k = f[p] / 255, x = p % R.width, y = (p / R.width) | 0;
  for (let c = 0; c < 3; c++) {
    const i = p * 3 + c;
    const fill = light(x, y, c) + (P[i] - Pb[i]);
    out[i] = Math.max(0, Math.min(255, Math.round(I[i] * (1 - k) + fill * k)));
  }
}
const patched = await sharp(FILE).removeAlpha()
  .composite([{ input: out, raw: { width: R.width, height: R.height, channels: 3 }, left: R.left, top: R.top }])
  .png().toBuffer();

await sharp(patched).webp({ quality: 80, effort: 5 }).toFile(`${DIR}plate-hd-d.webp`);
const cw = Math.round((H * 9) / 16);
await sharp(patched).extract({ left: Math.round((W - cw) / 2), top: 0, width: cw, height: H }).webp({ quality: 80, effort: 5 }).toFile(`${DIR}plate-hd-m.webp`);
console.log('plates', W, H);
