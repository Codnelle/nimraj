// Opening film -> scroll-scrub frame sequences + stills.
//   node scripts/beach.mjs            (reads ~/Downloads/wd_beach/walk.mp4)
// Output: public/img/beach/{d,m}/fNNN.webp, public/img/beach/start-{d,m}.webp, end-{d,m}.webp,
//         end-hd-{d,m}.webp (the last frame at full resolution, for the push-in on the seal)
//
// The generated film is one continuous camera move down to the envelope until
// source frame 136; after that the model dissolves into a second, different shot.
// So the film is cut at LAST, and the page continues the camera's push-in itself
// on that same frame (end-hd), keeping it one envelope and one shot.
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const FILM = process.env.FILM || join(homedir(), 'Downloads', 'wd_beach', 'walk.mp4');
const LAST = Number(process.env.LAST || 135); // last clean source frame (24fps)
const OUT = new URL('../public/img/beach/', import.meta.url).pathname;
const TMP = new URL('../.tmp-beach/', import.meta.url).pathname;

// desktop: full 16:9 frame. phone: centred 9:16 crop (the envelope sits dead centre).
const SEQ = [
  { key: 'd', fit: 'scale=1600:-2:flags=lanczos', fps: 16, q: 68, hd: 'null' },
  { key: 'm', fit: 'crop=ih*9/16:ih,scale=720:-2:flags=lanczos', fps: 15, q: 64, hd: 'crop=ih*9/16:ih' },
];

rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
// the last clean frame, untouched
const lastPng = join(TMP, 'last.png');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', FILM, '-vf', `select=eq(n\\,${LAST})`, '-frames:v', '1', '-update', '1', lastPng]);

for (const s of SEQ) {
  const dir = join(OUT, s.key), tmp = join(TMP, s.key);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  mkdirSync(tmp, { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', FILM, '-vf', `trim=end_frame=${LAST + 1},setpts=PTS-STARTPTS,fps=${s.fps},${s.fit}`, join(tmp, 'f%03d.png')]);
  const pngs = readdirSync(tmp).filter((f) => f.endsWith('.png')).sort();
  // the sequence ends on exactly the frame the push-in starts from
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', lastPng, '-vf', s.fit, '-update', '1', join(tmp, pngs.at(-1))]);
  let i = 0;
  for (const f of pngs) {
    await sharp(join(tmp, f)).webp({ quality: s.q, effort: 5 }).toFile(join(dir, `f${String(i++).padStart(3, '0')}.webp`));
  }
  await sharp(join(tmp, pngs[0])).webp({ quality: 80 }).toFile(join(OUT, `start-${s.key}.webp`));
  await sharp(join(tmp, pngs.at(-1))).webp({ quality: 80 }).toFile(join(OUT, `end-${s.key}.webp`));
  const hd = join(tmp, 'hd.png');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', lastPng, '-vf', s.hd, '-update', '1', hd]);
  await sharp(hd).webp({ quality: 80, effort: 5 }).toFile(join(OUT, `end-hd-${s.key}.webp`));
  console.log(s.key, pngs.length, 'frames');
}
rmSync(TMP, { recursive: true, force: true });
