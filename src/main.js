/* ============================================================================
   The Reel · "The Suite", by the sea
   Opens on the beach: a scroll-scrubbed film glides from above the palms down
   to an envelope sealed in peacock wax lying on the sand. At the last frame
   the real envelope takes over, the sand gives way to paper, the seal breaks
   and the invitation slides out. The rest is the suite laid on ivory paper
   with room to breathe: each celebration its own card, the RSVP a reply card.
   One crest throughout: R | N in a wreath of Goan palm fronds, antique gold.
   ?still or reduced motion = the first frame, then the suite laid out flat.
   ========================================================================== */
import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/bodoni-moda/opsz-italic.css';
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import './styles/site.css';

import W from './content.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createPlayer, cover } from './film.js';
import { initRsvp } from './rsvp.js';
import { jharokha, doorHead, doorFoot, toran } from './palace.js';
import { routeMap, deckle } from './map.js';
import { finishLoader } from './loader.js';
import { corners as hangings } from './corners.js';
import { roll } from './roll.js';

gsap.registerPlugin(ScrollTrigger);

/* ---------- the opening film ---------------------------------------------- */
// Frame sequences cut by scripts/beach.mjs from the 16:9 film. The phone set is
// a centred 9:16 crop, expressed here as a fraction of the full frame.
const FILM = {
  d: { dir: '/img/beach/d/', count: 91, w: 1600, h: 900, crop: { x: 0, w: 1 } },
  m: { dir: '/img/beach/m/', count: 85, w: 720, h: 1280, crop: { x: (1 - 81 / 256) / 2, w: 81 / 256 } },
};
const pickFilm = () => (matchMedia('(max-aspect-ratio: 1/1)').matches && innerWidth < 1024 ? 'm' : 'd');
// The envelope in the film's last frame, as fractions of the full 16:9 frame.
// Measured from both cuts' full-resolution last frames (they agree on the seal).
const ENV_SRC = { x0: 0.4495, x1: 0.5552, y0: 0.5329, y1: 0.6282, sx: 0.502, sy: 0.5888 }; // sx/sy: the seal's centre
// Where the envelope sits on screen at the last frame, for a given viewport.
function envOnScreen(key, W, H) {
  const s = FILM[key];
  const f = cover(s.w, s.h, W, H);
  const fx = (v) => ((v - s.crop.x) / s.crop.w) * s.w * f.s + f.dx;
  const fy = (v) => v * s.h * f.s + f.dy;
  const x0 = fx(ENV_SRC.x0), x1 = fx(ENV_SRC.x1), y0 = fy(ENV_SRC.y0), y1 = fy(ENV_SRC.y1);
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, sx: fx(ENV_SRC.sx), sy: fy(ENV_SRC.sy), w: x1 - x0, h: y1 - y0 };
}
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const STILL = new URLSearchParams(location.search).has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const EXPO = 'expo.out';
const f = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;

/* ---------- the crest: R | N in a wreath of palm fronds ------------------- */
function crest(cls = '') {
  const cx = 70, cy = 64, R = 50;
  let stems = '', leaves = '';
  const frond = (a0, a1) => {
    const rad = (a) => (a * Math.PI) / 180;
    let d = '';
    for (let k = 0; k <= 36; k++) { const a = rad(a0 + ((a1 - a0) * k) / 36); d += `${k ? 'L' : 'M'}${f([cx + R * Math.cos(a), cy + R * Math.sin(a)])}`; }
    stems += `<path class="crest__stem" d="${d}"/>`;
    const dir = Math.sign(a1 - a0);
    const n = 14;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const a = rad(a0 + (a1 - a0) * (0.05 + t * 0.92));
      const P = [cx + R * Math.cos(a), cy + R * Math.sin(a)];
      const T = [-Math.sin(a) * dir, Math.cos(a) * dir];
      const N = [Math.cos(a), Math.sin(a)];
      for (const [side, k] of [[1, 1], [-1, 0.7]]) {
        const ang = rad(46);
        const D = [T[0] * Math.cos(ang) + N[0] * side * Math.sin(ang), T[1] * Math.cos(ang) + N[1] * side * Math.sin(ang)];
        const len = (16 - t * 9) * k, w = len * 0.19;
        const tip = [P[0] + D[0] * len, P[1] + D[1] * len];
        const m = [P[0] + D[0] * len * 0.45, P[1] + D[1] * len * 0.45];
        const pp = [-D[1], D[0]];
        leaves += `<path class="crest__leaf" data-o="${f(P)}" d="M${f(P)}Q${f([m[0] + pp[0] * w, m[1] + pp[1] * w])} ${f(tip)}Q${f([m[0] - pp[0] * w, m[1] - pp[1] * w])} ${f(P)}Z"/>`;
      }
    }
  };
  frond(98, 258);
  frond(82, -78);
  return `<svg class="crest ${cls}" viewBox="0 0 140 128" aria-hidden="true">
    ${stems}${leaves}
    <path class="crest__knot" d="M70 109l5 5-5 5-5-5z"/>
    <text class="crest__l" x="57" y="77">R</text>
    <line class="crest__bar" x1="70" y1="47" x2="70" y2="83"/>
    <text class="crest__l" x="84" y="77">N</text>
  </svg>`;
}

/* ---------- wax seal, in two halves so it can break ----------------------- */
function seal(id) {
  const pts = [];
  for (let k = 0; k < 120; k++) {
    const a = (k / 120) * Math.PI * 2;
    const r = 44 * (1 + 0.03 * Math.sin(5 * a + 1.3) + 0.02 * Math.sin(9 * a + 0.4) + 0.012 * Math.sin(17 * a + 2.1));
    pts.push(f([50 + r * Math.cos(a), 50 + r * Math.sin(a)]));
  }
  const mono = (dx, dy, fill) => `<g transform="translate(${dx} ${dy})" fill="${fill}"><text x="41" y="59" class="seal__l">R</text><rect x="49.6" y="40" width="0.8" height="22"/><text x="58.5" y="59" class="seal__l">N</text></g>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <radialGradient id="${id}a" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#3A7884"/><stop offset=".5" stop-color="#1F4B52"/><stop offset="1" stop-color="#0E2427"/></radialGradient>
      <radialGradient id="${id}b" cx="60%" cy="64%" r="62%"><stop offset="0" stop-color="#245860"/><stop offset="1" stop-color="#143338"/></radialGradient>
    </defs>
    <path d="M${pts.join('L')}Z" fill="url(#${id}a)"/>
    <circle cx="50" cy="50" r="30" fill="url(#${id}b)"/>
    <circle cx="49.4" cy="49.4" r="30" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="1.3"/>
    <circle cx="50.6" cy="50.6" r="30" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="1.3"/>
    <g class="seal__mono">${mono(0.7, 0.8, 'rgba(0,0,0,.45)')}${mono(-0.5, -0.5, 'rgba(255,255,255,.18)')}${mono(0, 0, '#C9A877')}</g>
  </svg>`;
}

/* ---------- cards --------------------------------------------------------- */
const corners = '<i class="cc cc--tl"></i><i class="cc cc--tr"></i><i class="cc cc--bl"></i><i class="cc cc--br"></i>';
const rule = (cls = '') => `<div class="rule ${cls}" aria-hidden="true"><i></i><b></b><i></i></div>`;

// the invitation as a royal Indian card: a jharokha arch inside a border of pearls, a
// paisley in each spandrel, a small lamp hung from the arch, a faint mandala behind the names
function cardFrame() {
  const buta = '<path d="M50 98C22 98 6 76 12 52 18 30 44 26 52 10c3-6 8-8 14-6-6 2-8 8-4 16 18 16 32 42 22 62-6 11-20 16-34 16z"/>'
    + '<path d="M50 88c-17 0-27-13-23-28 4-13 19-16 25-28 11 11 20 27 14 41-3 9-9 15-16 15z" stroke-width=".8"/>'
    + '<circle cx="49" cy="67" r="4.5"/><path d="M49 55v-5M49 79v5M37 67h-5M61 67h5" stroke-width=".8"/>';
  const vine = '<path d="M150 36c34-22 72-6 100-20 24-12 40-2 50 6"/><path d="M300 22c6 8 2 18-8 16-6-2-4-10 2-9"/>'
    + '<path d="M196 30c-2-12 6-20 14-20-2 10-6 16-14 20zM236 22c2-10 10-14 18-12-4 8-10 12-18 12z"/>'
    + '<path d="M40 22c10 8 26 10 40 4"/><circle cx="30" cy="20" r="5"/><circle cx="18" cy="36" r="3"/><circle cx="40" cy="40" r="2.4"/>';
  const half = `<g transform="translate(44 22) rotate(28 50 50) scale(1.22)">${buta}</g>${vine}`;
  return `<span class="card__frame" aria-hidden="true">
      <svg class="card__arch" viewBox="0 0 1000 300" preserveAspectRatio="none">
        <path class="card__arc" d="M0 300C0 130 360 150 500 0 640 150 1000 130 1000 300"/>
        <g class="card__orn">${half}<g transform="translate(1000 0) scale(-1 1)">${half}</g>
          <path d="M500 0v26"/><path d="M500 26c9 9 9 20 0 26-9-6-9-17 0-26z"/><circle cx="500" cy="60" r="3.2"/></g>
      </svg><i class="card__win"></i>
    </span>`;
}
function mandala() {
  const petal = (n, r, len, w, rot = 0) => Array.from({ length: n }, (_, i) =>
    `<path d="M0 ${-r}C${w} ${-r - len * 0.35} ${w * 0.55} ${-r - len * 0.8} 0 ${-r - len}C${-w * 0.55} ${-r - len * 0.8} ${-w} ${-r - len * 0.35} 0 ${-r}z" transform="rotate(${((360 / n) * i + rot).toFixed(3)})"/>`).join('');
  const dots = (n, r) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return `<circle cx="${(r * Math.cos(a)).toFixed(2)}" cy="${(r * Math.sin(a)).toFixed(2)}" r="1.3"/>`; }).join('');
  return `<svg class="card__mandala" viewBox="-100 -100 200 200" aria-hidden="true">
      <circle r="6"/>${petal(8, 6, 14, 6)}<circle r="22"/>${petal(16, 22, 18, 5, 11.25)}<circle r="41"/>${dots(48, 46)}
      ${petal(24, 51, 22, 5)}<circle r="74"/>${petal(32, 74, 16, 4, 5.625)}<circle r="91"/>${dots(64, 96)}
    </svg>`;
}

function mainCard() {
  return `<article class="card card--main" aria-label="The invitation">
    ${corners}${cardFrame()}${mandala()}
    ${crest('crest--main')}
    <p class="caps card__fam">The ${esc(W.families.a)} &amp; ${esc(W.families.b)} families</p>
    <p class="card__req">request the pleasure of your company<br>at the wedding celebrations of</p>
    <h1 class="card__names"><span>${esc(W.couple.a)}</span><span class="card__amp">&amp;</span><span>${esc(W.couple.b)}</span></h1>
    ${rule()}
    <p class="card__when">Friday 26 &amp; Saturday 27 February<br>Two thousand and twenty-seven</p>
    <p class="caps card__where">Goa · India</p>
  </article>`;
}

function swatches(chips) {
  return `<ul class="sw" role="list">${chips.map((c) => `<li><b class="sw__r"><i class="${c.print ? 'sw--print' : ''} ${c.metal ? 'sw--metal' : ''}" style="--c:${c.hex}"></i></b><span>${esc(c.name)}</span></li>`).join('')}</ul>`;
}

// on wide screens, two balcony windows flank each doorway, so the wall reads as a façade
const sides = (id, scene) => ['l', 'r'].map((k) => `<div class="hall__side hall__side--${k}" aria-hidden="true">${jharokha(`s${k}-${id}`, scene)}</div>`).join('');

function replyCard() {
  const R = W.rsvp;
  return roll('rl', `
    <form class="reply" id="rsvp" novalidate>
    <div class="reply__body">
    <h3 class="reply__title">Will you join us?</h3>
    <p class="reply__how">Answer the questions below, then tap <b>Send my reply</b> at the bottom. It takes a minute.${R.deadline ? ` Please reply by ${esc(R.deadline)}.` : ''}</p>
    <label class="q" for="rs-name"><span class="q__n">1</span>Your name</label>
    <label class="line"><input id="rs-name" name="name" autocomplete="name" maxlength="120" placeholder="Your full name"></label>
    <fieldset class="reply__days"><legend class="q"><span class="q__n">2</span>Which days can you come? <em>Tick all that apply</em></legend>
      ${R.days.map((d) => `<label class="tick tick--day"><input type="checkbox" name="${d.key}"><i></i><span>${esc(d.day)}<small>${esc(d.what)}</small></span></label>`).join('')}
    </fieldset>
    <label class="q" for="rs-n"><span class="q__n">3</span>How many of you are coming?</label>
    <label class="line line--n"><input id="rs-n" name="guests" inputmode="numeric" pattern="[0-9]*" value="1" maxlength="2"><span>people, including you</span></label>
    <fieldset class="reply__food"><legend class="q"><span class="q__n">4</span>Food preference</legend>
      ${R.food.map((o) => `<label class="tick tick--round"><input type="radio" name="food" value="${esc(o.value)}"><i></i><span>${esc(o.label)}</span></label>`).join('')}
    </fieldset>
    <label class="q" for="rs-note"><span class="q__n">5</span>A note for the couple <em>Optional</em></label>
    <label class="line line--note"><input id="rs-note" name="note" maxlength="1000" placeholder="Write a message, if you like"></label>
    </div>
    <div class="reply__done" hidden tabindex="-1">
      <p class="caps">Received, with thanks</p>
      <p class="reply__thanks">Thank you, <span class="reply__name"></span>.</p>
      <p class="reply__sub">We look forward to celebrating with you by the sea.</p>
    </div>
    <p class="reply__err" role="alert" aria-live="assertive"></p>
    <button class="sealbtn" type="submit"><span class="sealbtn__wax">${seal('sb')}</span><span class="caps">Send my reply</span></button>
    <p class="reply__preview" hidden>Preview: replies are not saved yet.</p>
    </form>`);
}

/* ---------- page ---------------------------------------------------------- */
function bar() {
  return `<a class="bar__mark" href="#top" aria-label="Back to the start">R<i></i>N</a><a class="bar__rsvp caps" href="#rsvp">RSVP</a>`;
}

// sky lanterns that drift up behind the invitation once it is out of its envelope.
// One drawn lantern, used at many sizes: the small ones are softer, as if further off.
function lanterns() {
  const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const items = Array.from({ length: 18 }, (_, i) => {
    const z = rnd(i, 1), w = Math.round(26 + z * 70), d = (26 - z * 10 + rnd(i, 2) * 6).toFixed(1);
    const x = ((i * 0.618034 + rnd(i, 3) * 0.2) % 1) * 96 + 2;
    return `<i class="lantern${z < 0.35 ? ' lantern--far' : ''}" style="--x:${x.toFixed(1)}%;--w:${w}px;--d:${d}s;--dl:-${(rnd(i, 4) * d).toFixed(1)}s;--dx:${Math.round((rnd(i, 5) - 0.5) * 120)}px;--sw:${(4 + rnd(i, 6) * 3).toFixed(1)}s;--o:${(0.55 + z * 0.45).toFixed(2)}"><svg viewBox="0 0 60 84"><use href="#lantern"/></svg></i>`;
  }).join('');
  return `<div class="lanterns" aria-hidden="true">
    <svg width="0" height="0" style="position:absolute">
      <defs>
        <radialGradient id="ln-glow" cx="50%" cy="58%" r="50%"><stop offset="0" stop-color="#FFC66B" stop-opacity="0.55"/><stop offset="0.6" stop-color="#F3A43B" stop-opacity="0.16"/><stop offset="1" stop-color="#F3A43B" stop-opacity="0"/></radialGradient>
        <radialGradient id="ln-body" cx="50%" cy="78%" r="80%"><stop offset="0" stop-color="#FFF3CC"/><stop offset="0.3" stop-color="#FCC468"/><stop offset="0.66" stop-color="#E88A3A"/><stop offset="1" stop-color="#B4532A"/></radialGradient>
        <symbol id="lantern" viewBox="0 0 60 84">
          <ellipse cx="30" cy="50" rx="30" ry="34" fill="url(#ln-glow)"/>
          <path d="M11 12 Q30 1 49 12 L44.5 70 Q30 75 15.5 70 Z" fill="url(#ln-body)"/>
          <path d="M30 5 V73 M21 9 L23 72 M39 9 L37 72" stroke="#8A3E1E" stroke-opacity="0.16" stroke-width="0.8" fill="none"/>
          <ellipse cx="30" cy="70.5" rx="14.5" ry="2.4" fill="#8A3E1E" fill-opacity="0.55"/>
          <ellipse cx="30" cy="74.5" rx="2.6" ry="3.6" fill="#FFF6D6"/>
        </symbol>
      </defs>
    </svg>
    ${items}
  </div>`;
}

function intro() {
  return `<section class="intro" id="top" aria-label="The invitation">
    <div class="intro__stage">
      <div class="film">
        <div class="film__lens">
          <picture class="film__still">
            <source media="(max-aspect-ratio: 1/1) and (max-width: 1023px)" srcset="/img/beach/start-m.webp">
            <img src="/img/beach/start-d.webp" alt="Golden hour over a quiet cove in Goa, seen from above the palms, an envelope lying on the sand" fetchpriority="high">
          </picture>
          <canvas class="film__canvas" aria-hidden="true"></canvas>
          <picture class="film__hi" aria-hidden="true">
            <source media="(max-aspect-ratio: 1/1) and (max-width: 1023px)" srcset="/img/beach/end-hd-m.webp">
            <img src="/img/beach/end-hd-d.webp" alt="" loading="lazy" decoding="async">
          </picture>
          <picture class="film__plate" aria-hidden="true">
            <source media="(max-aspect-ratio: 1/1) and (max-width: 1023px)" srcset="/img/beach/plate-hd-m.webp">
            <img src="/img/beach/plate-hd-d.webp" alt="" loading="lazy" decoding="async">
          </picture>
        </div>
        <i class="film__scrim" aria-hidden="true"></i>
        <div class="film__title">
          <p class="caps">The Dhiris &amp; Jadhav families</p>
          <h1 class="film__names">${esc(W.couple.a)} <em>&amp;</em> ${esc(W.couple.b)}</h1>
          <p class="caps">Goa · 26 &amp; 27 February 2027</p>
        </div>
        <p class="caps film__cue">Scroll<i></i></p>
        <i class="film__paper" aria-hidden="true"></i>
        ${lanterns()}
        <div class="mist" aria-hidden="true">
          <i class="mist__l mist--veil"></i><i class="mist__l mist--high"></i><i class="mist__l mist--low"></i><i class="mist__l mist--left"></i><i class="mist__l mist--right"></i>
        </div>
      </div>
      <div class="opener">
        <i class="env__p env__shade" aria-hidden="true"></i>
        <i class="env__p env__back liner" aria-hidden="true"></i>
        <div class="opener__clip">
          <div class="intro__card">${mainCard()}</div>
          <div class="fold" aria-hidden="true">
            <div class="fold__face fold__front"></div>
            <div class="fold__face fold__back">${crest('crest--cover')}</div>
          </div>
        </div>
        <i class="env__p env__pocket" aria-hidden="true"><i class="env__warm"></i></i>
        <div class="env__p env__flap" aria-hidden="true">
          <i class="flap__out"><i class="env__warm"></i></i><i class="flap__in liner"></i>
          <span class="env__seal">${seal('es')}</span>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- the celebrations: one scene for each, the sky changing between ----
   Each day opens with its date. Each celebration is a scene of its own, the
   size of the screen, with its window and what to wear; the hours in between
   are a quiet line of times. Behind it all, the colour of the room changes as
   each scene comes in (cross-faded layers: opacity only). */
const EV = Object.fromEntries(W.events.map((e) => [e.id, e]));
const MOODS = ['shell', ...W.events.map((e) => e.id)];
const PAINT = (m) => EV[EV[m].paint || m]; // the painting a celebration shows

function scene(it, n, then = []) {
  const e = EV[it.event], w = e.wardrobe, art = PAINT(e.id);
  const alias = e.alias ? `<p class="sc__alias"><span class="caps">Theme of the night</span>${esc(e.alias)}</p>` : '';
  const forbid = w && w.forbid ? `<p class="sc__forbid"><i style="--c:${w.forbid.hex}"></i><span><b>Kindly, no ${esc(w.forbid.name.toLowerCase())}.</b> ${esc(w.forbid.reason)}</span></p>` : '';
  // the words come in turns, each set in the open sky of the painting
  const pages = [
    `<p class="sc__when">${it.time ? esc(it.time) + (it.until ? ` – ${esc(it.until)}` : '') : 'Time to follow'}<span class="sc__now" hidden> · happening now</span></p>
        <h3 class="sc__name">${esc(e.name)}</h3>
        <p class="sc__kick">${esc(e.kicker)}</p>
        ${alias}
        <p class="sc__venue">${e.venue ? esc(e.venue) : 'Venue to be confirmed'}</p>`,
  ];
  if (w) pages.push(`<p class="caps">Dress code</p>
        <p class="sc__line">${esc(w.line)}</p>
        ${swatches(w.chips)}
        <details class="sc__more"><summary>More on what to wear</summary><p>${esc(w.detail)}</p></details>`);
  if (forbid || then.length) pages.push(`${forbid}${then.length ? `<div class="sc__then"><p class="caps">After</p>${hourList(then)}</div>` : ''}`);
  return `<article class="sc sc--${e.id}" id="${e.id}" data-mood="${e.id}" data-tall="${+art.stage.tall}" data-wide="${+art.stage.wide}"${it.time ? ` data-t="${it.time}"` : ''} style="--pages:${pages.length}" aria-label="${esc(e.name)}">
      <p class="vh">${esc(art.art)}</p>
      <div class="sc__stage"><div class="sc__gap">${pages.map((p) => `<div class="sc__page">${p}</div>`).join('')}</div></div>
    </article>`;
}

// the hours between the celebrations: a quiet run of times
// the hours: a quiet run of times. Before a day's first celebration they stand on
// the paper; after one, they close that celebration's panel ("After").
const hourList = (run) => `<ol class="hrs__list">${run.map((it) => `<li class="hrs__it${it.key ? ' hrs__it--key' : ''}"${it.time ? ` data-t="${it.time}"` : ''}>
      <time>${it.time ? esc(it.time) : 'Time to follow'}</time><b>${esc(it.name)}</b>${it.note || it.until ? `<em>${esc(it.note || `Until ${it.until}`)}</em>` : ''}<span class="sc__now" hidden>Happening now</span>
    </li>`).join('')}</ol>`;

function sky(ev) {
  const m = EV[ev].paint || ev, st = EV[m].stage;
  const wide = st.wide ? `<source media="(min-aspect-ratio: 1/1)" srcset="/img/fest/${m}-wide-1280.webp 1280w, /img/fest/${m}-wide-1920.webp 1920w" sizes="100vw">` : '';
  const img = st.tall
    ? `<img src="/img/fest/${m}-tall-1080.webp" srcset="/img/fest/${m}-tall-720.webp 720w, /img/fest/${m}-tall-1080.webp 1080w" sizes="56lvh" width="1080" height="1920"`
    : `<img src="/img/fest/${m}-1600.webp" srcset="/img/fest/${m}-960.webp 960w, /img/fest/${m}-1600.webp 1600w" sizes="(max-aspect-ratio: 3/4) 75lvh, 100vw" width="1600" height="2143"`;
  return `<picture>${wide}${img} alt="" loading="lazy" decoding="async"></picture>${hangings(m)}`;
}

// a day's opening: its date, and any hours before its first celebration, in that
// celebration's painted sky; the first day also carries the section's title
function dayOpening(d, first, lead, mood) {
  const pages = [];
  if (first) pages.push(`${crest('crest--mark')}<p class="caps">The celebrations</p>${rule('rule--light')}<h2 class="thead__t">Two days <em>by the sea</em></h2>`);
  pages.push(`<p class="caps">${esc(d.n)}</p><h3 class="fday__date">${esc(d.date)}</h3><i class="fday__dot" aria-hidden="true"></i>`);
  if (lead.length) pages.push(`<div class="hrs">${hourList(lead)}</div>`);
  const e = PAINT(mood);
  return `<header class="sc sc--open sc--${mood}" id="day-${d.iso}" data-mood="${mood}" data-tall="${+e.stage.tall}" data-wide="${+e.stage.wide}" style="--pages:${pages.length}">
      <div class="sc__stage"><div class="sc__gap">${pages.map((p) => `<div class="sc__page">${p}</div>`).join('')}</div></div>
    </header>`;
}

function celebrations() {
  let n = 0, last = W.days[0].items.find((it) => it.event).event;
  const day = (d, i) => {
    // group the day: hours before the first celebration, then each celebration with the hours after it
    const lead = [], evs = [];
    d.items.forEach((it) => { if (it.event) evs.push({ it, then: [] }); else (evs.length ? evs[evs.length - 1].then : lead).push(it); });
    const mood = evs.length ? evs[0].it.event : last;
    if (evs.length) last = evs[evs.length - 1].it.event;
    return `<div class="fday" data-iso="${d.iso}">
        ${dayOpening(d, i === 0, lead, mood)}
        ${evs.map((x) => scene(x.it, n++, x.then)).join('')}
      </div>`;
  };
  return `<section class="hall hall--fest${STILL ? ' is-still' : ''}" id="celebrations" aria-label="The celebrations">
    <div class="sky" aria-hidden="true">${MOODS.map((m, i) => `<i class="sky__${m}${i === 0 ? ' on' : ''}">${i ? sky(m) : ''}</i>`).join('')}</div>
    ${W.days.map(day).join('')}
  </section>`;
}

// the weekend at a glance: a slim rail of icons down the left that opens into the whole
// weekend (on hover, or a tap on phones). Each hour points at the part of the page it is
// shown in (a day's opening, or the celebration it follows).
const RAIL_ICON = {
  haldi: '<path d="M4 12h16"/><path d="M5 12a7 7 0 0 0 14 0"/><path d="M10 9c0-1.6 2-1.6 2-3.2"/><path d="M14 9c0-1.2 1.5-1.2 1.5-2.4"/>',
  sangeet: '<path d="M6 5h12l-6 7z"/><path d="M12 12v7"/><path d="M8.5 19h7"/><path d="M14.5 3.5 13 7"/>',
  baarat: '<path d="M5 9c0-1.7 3.1-3 7-3s7 1.3 7 3v6c0 1.7-3.1 3-7 3s-7-1.3-7-3z"/><path d="M5 9c0 1.7 3.1 3 7 3s7-1.3 7-3"/><path d="m8 12.5 8 4"/><path d="m16 12.5-8 4"/>',
  wedding: '<circle cx="9" cy="14.5" r="4.5"/><circle cx="15" cy="14.5" r="4.5"/><path d="m10.5 6 1.5-2.5L13.5 6 12 8z"/>',
  hightea: '<path d="M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M4 21h14"/><path d="M9 3c0 1.4 1.4 1.4 1.4 2.8"/><path d="M12.5 3c0 1.4 1.4 1.4 1.4 2.8"/>',
  out: '<rect x="4" y="8" width="16" height="11" rx="2"/><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M4 13h16"/>',
};
const railIcon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${RAIL_ICON[k]}</svg>`;
function rail() {
  const rows = W.days.map((d) => {
    let sec = `day-${d.iso}`;
    const items = d.items.map((it) => {
      if (it.event) sec = it.event;
      const k = it.event && RAIL_ICON[it.event] ? it.event : /check-?out/i.test(it.name) ? 'out' : '';
      return `<li class="rail__it${k ? ' rail__it--key' : ''}" data-sec="${sec}"><a href="#${sec}"><span class="rail__ic">${k ? railIcon(k) : '<i class="rail__dot"></i>'}</span><span class="rail__lb">${esc(it.name)}</span><time>${it.time ? esc(it.time) : 'TBC'}</time></a></li>`;
    }).join('');
    const num = d.short.split(' ').pop();
    return `<li class="rail__day" data-sec="day-${d.iso}"><a href="#day-${d.iso}"><span class="rail__ic rail__num">${esc(num)}</span><span class="rail__lb">${esc(d.date)}</span></a></li>${items}`;
  }).join('');
  const keys = W.days.flatMap((d) => d.items.filter((it) => it.event && RAIL_ICON[it.event]))
    .map((it) => `<span class="rail__ic" data-key="${it.event}" title="${esc(it.name)}">${railIcon(it.event)}</span>`).join('');
  // a jharokha in gold: a finial on the arch, a lotus at the head, a diamond to close
  const finial = '<svg class="rail__finial" viewBox="0 0 16 20" aria-hidden="true"><circle cx="8" cy="2.6" r="1.7"/><path d="M8 4.3v2.4"/><path d="M8 6.7 11 10.2 8 13.7 5 10.2z"/><path d="M8 13.7v5"/></svg>';
  const lotus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c2.1 2.6 2.1 6.3 0 9.5-2.1-3.2-2.1-6.9 0-9.5z"/><path d="M12 13c-1.4-3-4.6-4.7-7.8-4.4.3 3.4 3.7 5.4 7.8 4.4z"/><path d="M12 13c1.4-3 4.6-4.7 7.8-4.4-.3 3.4-3.7 5.4-7.8 4.4z"/><path d="M5.5 16.5h13"/><path d="M8.5 19.5h7"/></svg>';
  return `<nav class="rail" aria-label="The weekend at a glance">
    <div class="rail__wrap">
      <button class="rail__pill" type="button" aria-expanded="false" aria-label="Show the whole weekend">${finial}<span class="rail__ic rail__mark" aria-hidden="true">${lotus}</span>${keys}<i class="rail__gem" aria-hidden="true"></i></button>
      <div class="rail__panel">
        ${finial}<i class="rail__gem rail__gem--l" aria-hidden="true"></i><i class="rail__gem rail__gem--r" aria-hidden="true"></i>
        <p class="rail__head"><span class="rail__mark" aria-hidden="true">${lotus}</span><span class="rail__lb">The Weekend</span><span class="rail__rule" aria-hidden="true"><i></i></span></p>
        <ol class="rail__list">${rows}</ol>
      </div>
    </div>
  </nav>`;
}

function venue() {
  const v = W.venue, A = W.airports;
  return `<section class="hall hall--map" id="venue" aria-label="Finding us">
    <header class="thead" data-up>
      <p class="caps">Finding us</p>
      ${rule('rule--light')}
      <h2 class="thead__t map__t">${esc(v.name)}</h2>
      <p class="map__area">${esc(v.area)}</p>
    </header>
    <div class="map deal" data-r="0">
      <div class="map__sheet" style="clip-path:${deckle()}">${routeMap(A)}</div>
      <div class="map__info">
        <p class="caps map__q">Flying in to</p>
        <div class="map__pick" role="group" aria-label="Choose your airport">
          ${A.map((a, i) => `<button type="button" class="map__btn" data-pick="${a.id}" aria-pressed="${i === 0}"><b>${esc(a.name)}</b><span class="caps">${a.code}</span></button>`).join('')}
        </div>
        ${A.map((a, i) => `<div class="map__leg" data-leg="${a.id}" ${i ? 'hidden' : ''}>
          <p class="map__km"><b>${a.km}</b> km</p>
          <p class="map__time">${esc(a.time)} by road</p>
          <p class="map__via">${esc(a.via)}</p>
          <a class="map__go" href="${a.directions}" target="_blank" rel="noopener">Directions from ${esc(a.name)} <span aria-hidden="true">→</span></a>
        </div>`).join('')}
        ${rule('rule--sm')}
        <a class="map__open" href="${v.mapsUrl}" target="_blank" rel="noopener">Open the venue in Google Maps</a>
        <p class="map__note">${esc(v.weather)}</p>
      </div>
    </div>
    <i class="nightfall" aria-hidden="true"></i>
  </section>`;
}

function reply() {
  return `<section class="hall hall--reply" aria-label="Reply">
    <header class="thead" data-up>
      <p class="caps">RSVP</p>
      ${rule('rule--light')}
    </header>
    ${sides('reply', 'reply')}
    ${replyCard()}
  </section>
  ${venue()}
  <section class="fin" id="fin" aria-label="With love">
    <picture class="fin__art">
      <source media="(min-aspect-ratio: 1/1)" srcset="/img/fest/venue-wide-1280.webp 1280w, /img/fest/venue-wide-1920.webp 1920w" sizes="100vw">
      <img src="/img/fest/venue-tall-720.webp" srcset="/img/fest/venue-tall-720.webp 720w, /img/fest/venue-tall-1080.webp 1080w" sizes="100vw" alt="" loading="lazy" decoding="async">
    </picture>
    <footer class="fin__in close" data-up>
      <p class="caps fin__k">The countdown begins</p>
      <div class="fin__cd" role="timer" aria-label="Time until the celebrations begin">
        ${[['d', 'Days'], ['h', 'Hours'], ['m', 'Minutes'], ['s', 'Seconds']].map(([k, l], i) => `${i ? '<i class="fin__sep" aria-hidden="true"></i>' : ''}<div class="fin__u"><b data-cd="${k}">00</b><span class="caps">${l}</span></div>`).join('')}
      </div>
      ${crest('crest--close')}
      <p class="fin__names"><span>${esc(W.couple.a)}</span><em>&amp;</em><span>${esc(W.couple.b)}</span></p>
      <p class="fin__line">${esc(W.venue.line)}</p>
      <p class="caps fin__fam">The ${esc(W.families.a)} &amp; ${esc(W.families.b)} families</p>
      <p class="caps fin__date">26 – 28 February 2027 · ${esc(W.venue.name)}, ${esc(W.venue.area)}</p>
    </footer>
  </section>`;
}

$('#bar').innerHTML = bar();
$('#p').innerHTML = intro() + celebrations() + reply();
$('#celebrations').insertAdjacentHTML('afterbegin', rail());

// the countdown in the finale, to the first celebration (Goa time is in the date itself)
(function countdown() {
  const end = new Date(W.take1).getTime(), cells = {};
  $$('[data-cd]').forEach((b) => { cells[b.dataset.cd] = b; });
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    const s = Math.floor(left / 1000);
    cells.d.textContent = pad(Math.floor(s / 86400));
    cells.h.textContent = pad(Math.floor(s / 3600) % 24);
    cells.m.textContent = pad(Math.floor(s / 60) % 60);
    cells.s.textContent = pad(s % 60);
    if (!left) { $('.fin__k').textContent = 'The celebrations have begun'; return; }
    setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  tick();
})();
document.documentElement.classList.add(STILL ? 'still' : 'm');
$('#bar').classList.add('bar--film'); // the page opens on the film
// the page's gold frame: a double rule around the screen, as on a royal document
document.body.insertAdjacentHTML('beforeend', '<div class="frame" aria-hidden="true"><i class="fc fc--tl"></i><i class="fc fc--tr"></i><i class="fc fc--bl"></i><i class="fc fc--br"></i></div>');

/* ---------- motion -------------------------------------------------------- */
// One scrubbed timeline, 0 → 1 over the whole opening:
//   0    – .40  the film: above the palms, down to the envelope on the sand
//   .40  – .55  the camera keeps pushing in on the film's last frame
//   .455        the page's envelope takes over from the filmed one, exactly on top
//               of it (tilted as the camera sees it), and the photo loses its own
//   .47  – .57  the camera cranes up until it looks straight down on the envelope,
//               while sea mist rolls in under it and the sand becomes paper
//   .62  – .67  the flap lifts, seal and all
//   .67  – .73  the invitation slides out, folded in half
//   .73  – .81  it rises, unfolds and settles; the envelope falls away
//   .81  – 1    a held beat, then the page scrolls on as normal
const FILM_END = 0.4;
// The push-in continues the film's own camera move: scale grows exponentially (a
// steady dolly) and starts at the speed the film was already moving.
const PUSH_EASE = (t) => 0.3 * t + 0.7 * t * t;
// each bank of mist arrives from, and leaves towards, its own side (in % of its size)
const MIST = {
  low: { from: { yPercent: 45 }, to: { yPercent: 40 } },
  high: { from: { yPercent: -45 }, to: { yPercent: -40 } },
  left: { from: { xPercent: -45 }, to: { xPercent: -45 } },
  right: { from: { xPercent: 45 }, to: { xPercent: 45 } },
};
// how the camera sees the envelope on the sand: tilted back about 40°, which is
// what turns a 3:2 envelope into the film's 2:1 shape
const TILT = 40;
const ENV_ASPECT = 1.5;
const FLAP = 0.59; // the flap's tip (and the seal) as a fraction of the envelope's height
const lerp = (a, b, t) => a + (b - a) * t;

function opening() {
  const stage = $('.intro__stage'), lens = $('.film__lens');
  const opener = $('.opener'), clip = $('.opener__clip'), card = $('.card--main'), fold = $('.fold');
  const parts = $$('.env__p'), flap = $('.env__flap'), back = $('.env__back'), sealEl = $('.env__seal');
  const canvas = $('.film__canvas');
  const key = pickFilm();
  const player = createPlayer(canvas, FILM[key]);
  player.resize();
  player.load((p, i) => { if (i === 0) canvas.classList.add('on'); });
  // the sharp last frame and its clean plate; fetched once the film has started loading
  setTimeout(() => $$('.film__hi img, .film__plate img').forEach((i) => (i.loading = 'eager')), 1500);

  // the folded half of the invitation shows the card's own top half on its inside
  const ghost = card.cloneNode(true);
  ghost.classList.add('card--ghost');
  ghost.removeAttribute('aria-label');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  $('.fold__front').append(ghost);

  // everything the opening does, as plain numbers the timeline moves
  const st = { f: 0, push: 0, glide: 0, on: 0, u: 0, warm: 1, drop: 0, flap: 0, slide: 0, lift: 0, unfold: 180, out: 0 };
  let G = {}; // geometry, from measure()

  const measure = () => {
    player.resize();
    const vw = stage.clientWidth, vh = stage.clientHeight;
    const r = envOnScreen(key, vw, vh);
    const We = Math.min(vw * 0.84, 520), He = We / ENV_ASPECT;
    opener.style.setProperty('--ew', `${We}px`);
    opener.style.setProperty('--eh', `${He}px`);
    flap.style.transformOrigin = `50% ${He / 2}px`;
    lens.style.transformOrigin = `${r.sx}px ${r.sy}px`;
    // the invitation where it finally rests
    card.style.transform = 'none';
    card.classList.remove('card--folded');
    const sr = stage.getBoundingClientRect(), cr = card.getBoundingClientRect();
    const L = { x: cr.left - sr.left, y: cr.top - sr.top, w: cr.width, h: cr.height };
    Object.assign(fold.style, { left: `${L.x}px`, top: `${L.y}px`, width: `${L.w}px`, height: `${L.h / 2}px` });
    const low = vh - He / 2 - Math.max(28, vh * 0.05);
    G = {
      vw, vh, r, We, He, L, low,
      zoom: Math.max(2, (1.6 * We) / r.w),
      glide: { x: vw / 2 - r.sx, y: vh / 2 - r.sy },
      // folded in half, the card has to fit inside the envelope
      s0: Math.min((0.84 * We) / L.w, (1.8 * He) / L.h),
    };
    G.clipH = low + He / 2;
    lastClip = lastFold = lastFlapZ = null;
    render();
  };

  let lastClip = null, lastFold = null, lastFlapZ = null;
  function render() {
    const { vw, vh, r, We, He, L, s0 } = G;
    if (!We) return;
    // the camera on the film's last frame
    const S = Math.pow(G.zoom, st.push), gx = G.glide.x * st.glide, gy = G.glide.y * st.glide;
    lens.style.transform = `translate(${gx}px, ${gy}px) scale(${S})`;
    // the envelope: from exactly where the film shows it, to flat and centred, then low
    const film = {
      x: r.sx + (r.cx - r.sx) * S + gx,
      y: r.sy + (r.cy - r.sy) * S + gy,
      s: (0.98 * r.w * S) / We, // its middle is a little narrower than its near edge
      t: TILT,
    };
    const ty = lerp(vh / 2, G.low, st.drop);
    const e = { x: lerp(film.x, vw / 2, st.u), y: lerp(film.y, ty, st.u), s: lerp(film.s, 1, st.u), t: lerp(film.t, 0, st.u) };
    const sink = st.out * vh * 0.6;
    // a long lens while the camera sees it low on the sand; closer once it's overhead, so the flap opens with depth
    const base = `translate(${e.x - We / 2}px, ${e.y - He / 2 + sink}px) scale(${e.s}) perspective(${He * lerp(6.8, 2.4, st.u)}px) rotateX(${e.t}deg)`;
    const op = st.on * (1 - st.out);
    for (const el of parts) {
      el.style.transform = el === flap ? `${base} translateY(${-He / 2}px) rotateX(${-st.flap}deg) translateY(${He / 2}px)` : base;
      // the lining only once the envelope is fully there, so it never shows through the fade
      el.style.opacity = el === back ? (st.on > 0.999 ? op : 0) : op;
    }
    sealEl.style.transform = `translate(-50%, -50%) rotateX(${-e.t}deg)`;
    const fz = st.flap > 90 ? 0 : 4;
    if (fz !== lastFlapZ) {
      flap.style.zIndex = lastFlapZ = fz;
      sealEl.style.visibility = fz ? 'visible' : 'hidden'; // past upright, the seal faces the sand
    }
    opener.style.setProperty('--warm', st.warm);

    // the invitation: tucked in the envelope, slid out, then lifted into place
    const top = G.low - He / 2;
    const yIn = top + He * 0.95 - (s0 * L.h) / 2, yOut = top + He * 0.05 - (s0 * L.h) / 2;
    const cy = lerp(lerp(yIn, yOut, st.slide), L.y + L.h / 2, st.lift);
    const cs = lerp(s0, 1, st.lift);
    const dx = (vw / 2 - (L.x + L.w / 2)) * (1 - st.lift);
    const move = `translate(${dx}px, ${cy - (L.y + L.h / 2)}px) scale(${cs})`;
    card.style.transform = move;
    fold.style.transform = `${move} perspective(${L.h * 3}px) rotateX(${-st.unfold}deg)`;
    const seen = st.flap > 0.5 ? 1 : 0;
    card.style.opacity = fold.style.opacity = seen;
    const folded = st.unfold > 0.5;
    if (folded !== lastFold) {
      card.classList.toggle('card--folded', folded);
      fold.style.visibility = folded ? 'visible' : 'hidden';
      lastFold = folded;
    }
    // inside the envelope the card is hidden below its edge; once out, it's free
    const free = st.lift > 0;
    if (free !== lastClip) {
      clip.style.height = free ? '100%' : `${G.clipH}px`;
      clip.style.zIndex = free ? 5 : 2;
      lastClip = free;
    }
  }

  measure();
  ScrollTrigger.addEventListener('refreshInit', measure);
  addEventListener('resize', () => player.resize());

  const bar = $('#bar');
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate: render,
    scrollTrigger: {
      trigger: '.intro', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true,
      onUpdate: (s) => bar.classList.toggle('bar--film', s.progress < 0.555),
    },
  });

  // the film, then the camera keeps moving in on its last frame
  tl.to(st, { f: FILM[key].count - 1, duration: FILM_END, onUpdate: () => player.draw(st.f) }, 0)
    .to('.film__title', { opacity: 0, y: -40, duration: 0.08 }, 0.02)
    .to('.film__cue', { opacity: 0, duration: 0.04 }, 0)
    .to('.film__scrim', { opacity: 0, duration: 0.1 }, 0.04)
    .fromTo('.film__hi', { opacity: 0 }, { opacity: 1, duration: 0.01 }, FILM_END - 0.01)
    .to(st, { push: 1, duration: 0.15, ease: PUSH_EASE }, FILM_END)
    .to(st, { glide: 1, duration: 0.11, ease: 'sine.inOut' }, FILM_END + 0.01)
    // the page's envelope takes over, then the photo's own is painted out beneath it
    .to(st, { on: 1, duration: 0.015 }, 0.455)
    .fromTo('.film__plate', { opacity: 0 }, { opacity: 1, duration: 0.002 }, 0.47)
    // the camera cranes up to look straight down; the sunset light leaves the paper
    .to(st, { u: 1, duration: 0.1, ease: 'power1.inOut' }, 0.47)
    .to(st, { warm: 0, duration: 0.09 }, 0.49)
    // under the mist, sand becomes paper
    .to('.film__paper', { opacity: 1, duration: 0.02 }, 0.555)
    // the envelope opens, and the invitation comes out
    .to(st, { drop: 1, duration: 0.035, ease: 'power1.inOut' }, 0.585)
    .to(st, { flap: 180, duration: 0.05, ease: 'power1.inOut' }, 0.615)
    .to(st, { slide: 1, duration: 0.06, ease: 'power1.inOut' }, 0.665)
    .to(st, { lift: 1, duration: 0.085, ease: 'power2.inOut' }, 0.725)
    .to(st, { unfold: 0, duration: 0.055, ease: 'power1.inOut' }, 0.745)
    .to(st, { out: 1, duration: 0.055, ease: 'power1.in' }, 0.735)
    .fromTo('.frame', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.79)
    // sky lanterns begin to rise behind the invitation
    .fromTo('.lanterns', { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.77)
    .to('.lanterns', { opacity: 0, duration: 0.035 }, 0.955);
  ScrollTrigger.create({ trigger: '.intro', start: 'top top', end: 'bottom top', onUpdate: (s) => $('.lanterns').classList.toggle('is-on', s.progress > 0.72 && s.progress < 0.999), onLeave: () => $('.lanterns').classList.remove('is-on') });
  // sea mist rolls in around the envelope, and parts again over the paper
  Object.entries(MIST).forEach(([k, m], i) => {
    tl.fromTo(`.mist--${k}`, { ...m.from, scale: 1.25, opacity: 0 }, { xPercent: 0, yPercent: 0, scale: 1, opacity: 1, duration: 0.07, ease: 'power2.out' }, 0.47 + i * 0.008)
      .to(`.mist--${k}`, { ...m.to, scale: 1.3, opacity: 0, duration: 0.07, ease: 'power1.in' }, 0.575 + i * 0.006);
  });
  tl.fromTo('.mist--veil', { scale: 1.15, opacity: 0 }, { scale: 1, opacity: 0.9, duration: 0.05 }, 0.5)
    .to('.mist--veil', { scale: 1.2, opacity: 0, duration: 0.06, ease: 'power1.in' }, 0.585);
  // once the invitation has settled, the crest's fronds grow in, leaf by leaf
  // faded in place: a scale from a computed origin landed the leaves off the card while it was still folded
  $$('.crest--main .crest__leaf').forEach((l, i) => tl.fromTo(l, { opacity: 0 }, { opacity: 1, duration: 0.04, ease: 'power2.out' }, 0.805 + (i % 28) * 0.004));
  tl.fromTo('.crest--main .crest__stem', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.8);
  tl.set({}, {}, 1); // keep the clock at exactly 0–1
  render();

  // a phone turned sideways (or a window resized across the breakpoint) needs the other cut
  matchMedia('(max-aspect-ratio: 1/1)').addEventListener('change', () => { if (pickFilm() !== key) location.reload(); });
}

function motion() {
  const lenis = new Lenis({ duration: 1.4, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), wheelMultiplier: 0.8 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  window.REEL = { lenis };

  gsap.from($$('.film__title > *'), { opacity: 0, y: 28, duration: 1.8, ease: EXPO, stagger: 0.14, delay: 0.3 });
  gsap.from('.film__cue', { opacity: 0, duration: 1.2, delay: 1.2 });
  opening();

  // cards are dealt onto the table
  $$('.deal').forEach((c) => {
    const r = +c.dataset.r || 0;
    gsap.fromTo(c, { y: 160, rotation: r * 5, opacity: 0 }, { y: 0, rotation: r, opacity: 1, duration: 1.5, ease: EXPO, scrollTrigger: { trigger: c, start: 'top 92%' } });
  });
  const scroll = $('.roll');
  if (scroll) {
    const sheet = $('.roll__sheet', scroll), paper = $('.roll__paper', scroll), bot = $('.roll__rod--bot', scroll);
    // the scroll unrolls as you scroll to it (and rolls back up if you go back): the
    // paper is uncovered from the top as the bottom roller travels down
    const utl = gsap.timeline({ scrollTrigger: { trigger: scroll, start: 'top 92%', end: 'top 12%', scrub: 0.6, invalidateOnRefresh: true } });
    utl.fromTo(scroll, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' })
      .fromTo(sheet, { yPercent: -100 }, { yPercent: 0, duration: 2, ease: 'none' }, 0.3)
      .fromTo(paper, { yPercent: 100 }, { yPercent: 0, duration: 2, ease: 'none' }, 0.3)
      .fromTo(bot, { y: () => -sheet.offsetHeight }, { y: 0, duration: 2, ease: 'none' }, 0.3);
  }
  // night falls over the map section as the finale rises, so they meet as one colour
  gsap.fromTo('.nightfall', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '#fin', start: 'top bottom', end: 'top 25%', scrub: true } });
  $$('[data-up]').forEach((el) => gsap.from(el, { opacity: 0, y: 26, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  $$('.rule').forEach((r) => gsap.from($$('i', r), { scaleX: 0, duration: 1.4, ease: EXPO, scrollTrigger: { trigger: r, start: 'top 92%' } }));
  const close = $('.crest--close');
  const ctl = gsap.timeline({ scrollTrigger: { trigger: close, start: 'top 85%' } });
  $$('.crest__leaf', close).forEach((l, i) => ctl.fromTo(l, { scale: 0 }, { scale: 1, svgOrigin: l.dataset.o, duration: 0.6, ease: EXPO }, (i % 28) * 0.03));

  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); lenis.scrollTo(a.getAttribute('href') === '#top' ? 0 : a.getAttribute('href'), { duration: 1.8 }); }));
}

// the timeline, on the wedding days: mark what is happening now (Goa time)
(function markNow() {
  const now = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000); // IST, whatever the guest's zone
  const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const day = $(`.fday[data-iso="${iso}"]`);
  if (!day) return;
  const mins = (t) => { const [, h, m, ap] = t.match(/(\d+):(\d+)\s*(AM|PM)/i); return ((+h % 12) + (/pm/i.test(ap) ? 12 : 0)) * 60 + +m; };
  const cur = now.getHours() * 60 + now.getMinutes();
  const timed = $$('[data-t]', day).filter((li) => mins(li.dataset.t) <= cur).pop();
  if (timed) { timed.classList.add('is-now'); $('.sc__now', timed).hidden = false; }
})();

// the map: pick an airport (a button, its road or its dot) to bring its road forward
const MAP = { on: 'gox', p: 0 };
function pick(id) {
  MAP.on = id; MAP.p = 0;
  $('.mp').dataset.on = id;
  $$('.map__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === id)));
  $$('.map__leg').forEach((l) => { l.hidden = l.dataset.leg !== id; });
}
pick('gox');
$$('.map__btn').forEach((b) => b.addEventListener('click', () => pick(b.dataset.pick)));
$$('.mp [data-route], .mp [data-at]').forEach((g) => {
  const id = g.dataset.route || g.dataset.at;
  if (id !== 'venue') g.addEventListener('click', () => pick(id));
});
function daysMotion() {
  // each scene holds still while its words come in turns: the name, then what
  // to wear, then the note and the hours after; each fades up into the sky
  $$('.sc').forEach((sc) => {
    const pages = $$('.sc__page', sc);
    gsap.set(pages, { opacity: 0, y: 26 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: sc, start: 'top 35%', end: 'bottom bottom', scrub: 0.8 } });
    pages.forEach((p, i) => {
      tl.to(p, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, i * 2);
      if (i < pages.length - 1) tl.to(p, { opacity: 0, y: -26, duration: 0.6, ease: 'power2.in' }, i * 2 + 1.5);
    });
    tl.to({}, { duration: 0.6 }); // the last words rest before the scene moves on
  });
  // the hangings in the corners drift up as you go, the near ones faster than the far, for depth;
  // each painting's run is every part that shows it (a day's opening and its celebration)
  MOODS.slice(1).forEach((m) => {
    const parts = $$(`#celebrations .sc[data-mood="${m}"]`);
    if (!parts.length) return;
    const run = { trigger: parts[0], start: 'top bottom', endTrigger: parts[parts.length - 1], end: 'bottom top', scrub: true };
    gsap.fromTo(`.sky__${m} .cx__l--far`, { y: 0 }, { y: -60, ease: 'none', scrollTrigger: run });
    gsap.fromTo(`.sky__${m} .cx__l--near`, { y: 0 }, { y: -170, ease: 'none', scrollTrigger: { ...run } });
  });
}

// the timeline: light the part you are on, dim what is past. On a touch screen the first
// tap opens the rail, a tap on a line goes there, and a tap anywhere else closes it.
const RAIL = $('.rail'), RAIL_ITEMS = $$('.rail__list [data-sec]'), RAIL_KEYS = $$('.rail__pill [data-key]');
let railOn = '';
function railMark(id) {
  if (!id || id === railOn) return;
  railOn = id;
  const first = RAIL_ITEMS.findIndex((li) => li.dataset.sec === id);
  RAIL_ITEMS.forEach((li, i) => {
    li.classList.toggle('is-on', li.dataset.sec === id);
    li.classList.toggle('is-past', i < first);
  });
  RAIL_KEYS.forEach((k) => {
    const at = RAIL_ITEMS.findIndex((li) => li.dataset.sec === k.dataset.key);
    k.classList.toggle('is-on', k.dataset.key === id);
    k.classList.toggle('is-past', at < first);
  });
}
const railPill = $('.rail__pill', RAIL);
const railOpen = (open) => { RAIL.classList.toggle('is-open', open); railPill.setAttribute('aria-expanded', String(open)); };
railPill.addEventListener('click', () => railOpen(!RAIL.classList.contains('is-open')));
$('.rail__list', RAIL).addEventListener('click', (e) => { if (e.target.closest('a')) railOpen(false); });
document.addEventListener('click', (e) => { if (RAIL.classList.contains('is-open') && !RAIL.contains(e.target)) railOpen(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') railOpen(false); });

// the painting behind follows whichever part has most recently crossed the middle
// of the screen (worked out from where things are, so a jump lands on the right one)
const MOODED = $$('#celebrations [data-mood]');
let mood = 'shell';
function setMood() {
  const mid = innerHeight * 0.55;
  // until the first day has crossed the middle, the room is still the invitation's paper
  let cur = null;
  for (const el of MOODED) { if (el.getBoundingClientRect().top <= mid) cur = el; else break; }
  railMark((cur || MOODED[0]).id);
  const m = cur ? cur.dataset.mood : 'shell';
  if (m === mood) return;
  mood = m;
  $$('.sky i').forEach((i) => i.classList.toggle('on', i.classList.contains(`sky__${m}`)));
  $('#bar').classList.toggle('bar--night', m === 'sangeet');
  RAIL.classList.toggle('rail--night', m === 'sangeet');
}
ScrollTrigger.create({
  trigger: '#celebrations', start: 'top bottom', end: 'bottom top', onUpdate: setMood, onRefresh: setMood,
  onLeave: () => $('#bar').classList.remove('bar--night'), onEnterBack: setMood,
});
// the rail bows out as the last day ends, so it never follows into the reply
ScrollTrigger.create({
  trigger: '#celebrations', start: 'bottom 85%',
  onEnter: () => { railOpen(false); RAIL.classList.add('rail--gone'); },
  onLeaveBack: () => RAIL.classList.remove('rail--gone'),
});
// the header goes to its night colours over the finale's evening sky
ScrollTrigger.create({ trigger: '#fin', start: 'top 55%', end: 'bottom top', toggleClass: { targets: '#bar', className: 'bar--night' } });

// a small car drives the chosen road, airport to venue, while the map is in view
function mapMotion() {
  const car = $('.mp-car');
  let live = false;
  ScrollTrigger.create({ trigger: '.map', start: 'top bottom', end: 'bottom top', onToggle: (st) => { live = st.isActive; car.style.opacity = live ? 1 : 0; } });
  gsap.ticker.add((t, dt) => {
    if (!live) return;
    const path = $(`#mp-${MAP.on}`), len = path.getTotalLength();
    MAP.p = (MAP.p + (dt / 1000) * (70 / len)) % 1.15; // a short rest at the venue before the next run
    const pt = path.getPointAtLength(Math.min(1, MAP.p) * len);
    car.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
  });
}

// the reply card: once it is saved, the seal is stamped and the card says thank you
initRsvp($('#rsvp'), {
  max: W.rsvp.maxGuests,
  onSealed: () => {
    if (!STILL) gsap.fromTo('.sealbtn__wax', { scale: 1.25, rotation: -8 }, { scale: 1, rotation: 0, duration: 0.7, ease: EXPO });
    ScrollTrigger.refresh();
  },
});

document.fonts.ready.then(() => {
  document.documentElement.classList.add('lit'); // late-needed images (the mist) may load now
  if (!STILL) { motion(); mapMotion(); daysMotion(); }
  // still: the film is a plain first frame; the bar turns to ink once it has passed
  else ScrollTrigger.create({ trigger: '.film', start: 'top top', end: 'bottom 64px', toggleClass: { targets: '#bar', className: 'bar--film' } });
  ScrollTrigger.refresh();
  window.REEL = Object.assign(window.REEL || {}, { ready: true });
});
// the clapperboard claps once the type is in and the film's first frame is ready
finishLoader(Promise.all([document.fonts.ready, $('.film img')?.decode?.().catch(() => {})]));
