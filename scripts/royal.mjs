// Procedural textures for the opening hand-off and the page ground. No imagery,
// only noise.
//   node scripts/royal.mjs → public/img/royal/
//   cloud-<bank>.webp   warm sunset cloud banks with alpha, rolled over the film
//   paper.webp          tileable handmade (khadi) paper: mottling and fibres
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const OUT = new URL('../public/img/royal/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

/* ---------- noise ---------------------------------------------------------- */
const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// value noise on a lattice that wraps every `period` cells (so tiles repeat seamlessly)
function makeNoise(seed, period = 256) {
  const r = mulberry(seed);
  const v = new Float32Array(period * period).map(() => r());
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = s(x - xi), yf = s(y - yi);
    const X0 = ((xi % period) + period) % period, Y0 = ((yi % period) + period) % period;
    const X1 = (X0 + 1) % period, Y1 = (Y0 + 1) % period;
    const a = v[Y0 * period + X0], b = v[Y0 * period + X1], c = v[Y1 * period + X0], d = v[Y1 * period + X1];
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}
const fbm = (n, x, y, oct = 6, lac = 2, gain = 0.5) => { let s = 0, a = 0.5, f = 1, norm = 0; for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f); norm += a; a *= gain; f *= lac; } return s / norm; };
// billow fbm: |2n-1| per octave, inverted, gives rounded puffs instead of streaks
const billow = (n, x, y, oct = 6) => { let s = 0, a = 0.5, f = 1, norm = 0; for (let i = 0; i < oct; i++) { s += a * (1 - Math.abs(2 * n(x * f + i * 7.3, y * f - i * 3.1) - 1)); norm += a; a *= 0.48; f *= 2.03; } return s / norm; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/* ---------- cloud banks ------------------------------------------------------ */
// Billowing, domain-warped fbm, lit from the low sun at the upper left.
const LIGHT = hex('#FCF7EF'), SHADE = hex('#EBDCC8'), DEEP = hex('#D4BE9F'); // cream, shading into Sand and Dune
function cloud(name, seed, mask, W = 1400, H = 900) {
  const n = makeNoise(seed), w1 = makeNoise(seed + 11), w2 = makeNoise(seed + 23);
  const sc = 2.6 / W;
  const dens = (x, y) => {
    const u = x * sc, v = y * sc * 1.35; // a little flattened, like banked cloud
    const qx = fbm(w1, u * 0.7, v * 0.7, 3), qy = fbm(w2, u * 0.7 + 5.2, v * 0.7 + 1.3, 3);
    return 0.65 * billow(n, u + 0.45 * qx, v + 0.45 * qy, 6) + 0.35 * fbm(n, u * 0.5 + 9, v * 0.5, 3);
  };
  const buf = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const m = mask(x / W, y / H);
      const d = m <= 0 ? 0 : dens(x, y);
      const k = d * (0.55 + 0.75 * m);
      const a = smooth(0.5, 0.8, k);
      let c = LIGHT;
      if (a > 0) {
        // lit side vs far side: compare with the density one step towards the sun
        const toward = dens(x - 16, y - 12) * (0.55 + 0.75 * mask((x - 16) / W, (y - 12) / H));
        const lit = Math.min(1, Math.max(0, 0.6 + (toward - k) * 4));
        const core = smooth(0.6, 0.95, k);
        c = [0, 1, 2].map((i) => mix(mix(SHADE[i], LIGHT[i], lit), DEEP[i], core * (1 - lit) * 0.45));
      }
      const o = (y * W + x) * 4;
      buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2]; buf[o + 3] = Math.round(a * 255);
    }
  }
  return sharp(buf, { raw: { width: W, height: H, channels: 4 } }).blur(1.6).webp({ quality: 74, alphaQuality: 80, effort: 6 }).toFile(`${OUT}cloud-${name}.webp`).then(() => console.log('cloud', name));
}

await Promise.all([
  cloud('low', 7, (x, y) => smooth(0.3, 1.0, y) * (0.85 + 0.15 * Math.sin(x * 9))),
  cloud('left', 19, (x, y) => smooth(0.75, 0.0, x) * smooth(-0.1, 0.5, y) * smooth(1.15, 0.6, y)),
  cloud('right', 31, (x, y) => smooth(0.25, 1.0, x) * smooth(-0.1, 0.45, y) * smooth(1.1, 0.55, y)),
  cloud('high', 43, (x, y) => smooth(0.7, 0.0, y)),
  cloud('veil', 59, (x, y) => 0.72 - 0.25 * Math.hypot(x - 0.5, (y - 0.5) * 1.2)),
]);

/* ---------- handmade paper --------------------------------------------------- */
// Tileable: every noise lattice wraps exactly at the tile edge.
{
  const S = 768, P = 12; // tile size, lattice period in cells for the mottling
  const mott = makeNoise(101, P), fine = makeNoise(202, P * 16), r = mulberry(303);
  const base = hex('#E9DECD');
  const lum = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = (x / S) * P, v = (y / S) * P;
    lum[y * S + x] = (fbm(mott, u, v, 3) - 0.5) * 0.06 + (fine((x / S) * P * 16, (y / S) * P * 16) - 0.5) * 0.035;
  }
  // fibres: short, slightly curved strands, darker and lighter, wrapping at the edges
  for (let f = 0; f < 2200; f++) {
    let x = r() * S, y = r() * S, ang = r() * Math.PI * 2;
    const len = 6 + r() * 26, tone = (r() < 0.3 ? -1 : 1) * (0.012 + r() * 0.022);
    for (let t = 0; t < len; t++) {
      ang += (r() - 0.5) * 0.18; x += Math.cos(ang); y += Math.sin(ang);
      const xi = ((Math.round(x) % S) + S) % S, yi = ((Math.round(y) % S) + S) % S;
      lum[yi * S + xi] += tone * (1 - Math.abs(t / len - 0.5));
    }
  }
  // occasional inclusions, as in cotton rag paper
  for (let k = 0; k < 90; k++) { const x = Math.floor(r() * S), y = Math.floor(r() * S); lum[y * S + x] -= 0.05; lum[y * S + ((x + 1) % S)] -= 0.025; }
  const buf = Buffer.alloc(S * S * 3);
  for (let i = 0; i < S * S; i++) for (let c = 0; c < 3; c++) buf[i * 3 + c] = Math.max(0, Math.min(255, Math.round(base[c] * (1 + lum[i]))));
  await sharp(buf, { raw: { width: S, height: S, channels: 3 } }).webp({ quality: 80, effort: 6 }).toFile(`${OUT}paper.webp`);
  console.log('paper');
}
