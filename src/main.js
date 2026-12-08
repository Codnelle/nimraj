/* ============================================================================
   Rajat & Nimisha · Take One
   The site plays like a short film shot in Goa (Sosh Media, Visual Direction
   Draft 2). A slate claps (the loader, in index.html). Scrolling walks the
   camera down to the beach, where the invitation is waiting in the sand; it
   comes out of its envelope and becomes the page. Then the film, scene by
   scene: the invitation (04), the cast (05), the call sheets (06), Goa (07),
   the FAQ, the RSVP (08) and the end credits (09).
   Three ingredients only: golden light, cotton paper, the film set. Seven
   colours, three typefaces, no gold and nothing glossy.
   ?still or reduced motion = the first frame, then everything laid out flat.
   ========================================================================== */
import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/bodoni-moda/opsz-italic.css';
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import './styles/site.css';

import W from './content.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { createPlayer, cover } from './film.js';
import { initRsvp } from './rsvp.js';
import { finishLoader } from './loader.js';
// where the site lives (/ in dev, /nimraj/ on GitHub Pages); public files are under it
const BASE = import.meta.env.BASE_URL;

gsap.registerPlugin(ScrollTrigger, CustomEase);
// the one easing curve in the brief: slow in, slower out, no bounce
const REEL = CustomEase.create('reel', '0.22,1,0.36,1');

/* ---------- the opening film ---------------------------------------------- */
// Frame sequences cut by scripts/beach.mjs from the 16:9 film. The phone set is
// a centred 9:16 crop, expressed here as a fraction of the full frame.
const FILM = {
  d: { dir: `${BASE}img/beach/d/`, count: 91, w: 1600, h: 900, crop: { x: 0, w: 1 } },
  m: { dir: `${BASE}img/beach/m/`, count: 85, w: 720, h: 1280, crop: { x: (1 - 81 / 256) / 2, w: 81 / 256 } },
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
// *word* in the copy = the italic half of a heading
const em = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const STILL = new URLSearchParams(location.search).has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const f = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
const two = (n) => String(n).padStart(2, '0');

/* ---------- small pieces -------------------------------------------------- */
// the RN monogram: the letters in sea-glass teal over two loose washes, teal and blush,
// with bled edges like watercolour on cotton paper, and a blush heart between
function monogram(id, cls = '') {
  return `<svg class="mono ${cls}" viewBox="0 0 160 124" aria-hidden="true">
    <defs><filter id="${id}" x="-25%" y="-25%" width="150%" height="150%">
      <feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="3" seed="11"/>
      <feDisplacementMap in="SourceGraphic" scale="16"/><feGaussianBlur stdDeviation="1.4"/>
    </filter></defs>
    <g class="mono__wash" filter="url(#${id})">
      <ellipse cx="64" cy="60" rx="42" ry="38" fill="#7FA3A3" opacity=".26"/>
      <ellipse cx="100" cy="68" rx="34" ry="31" fill="#D9A1A6" opacity=".26"/>
    </g>
    <text class="mono__l" x="62" y="83">R</text>
    <text class="mono__l" x="101" y="83">N</text>
    <path class="mono__heart" transform="translate(81.5 99)" d="M0 4.2C-7.2-1-4.6-6.8 0-3.1 4.6-6.8 7.2-1 0 4.2Z"/>
  </svg>`;
}
// a hairline either side of a small blush heart
const heart = (cls = '') => `<div class="hr ${cls}" aria-hidden="true"><i></i><svg viewBox="-7 -7 14 14"><path d="M0 4.2C-7.2-1-4.6-6.8 0-3.1 4.6-6.8 7.2-1 0 4.2Z"/></svg><i></i></div>`;
// the boxed scene tag: SC. 04 | THE INVITATION | TAKE 1
const tag = (no, name, take = true) => `<p class="tag"><b>${no}</b><span>${esc(name)}</span>${take ? '<span>Take 1</span>' : ''}</p>`;

// a palm frond, drawn once; its blurred shadow drifts over the light sections
function frond() {
  const P = (t) => [(1 - t) ** 2 * 620 + 2 * (1 - t) * t * 330 + t * t * 30, 2 * (1 - t) * t * 30 + t * t * 300];
  const T = (t) => [2 * (1 - t) * (330 - 620) + 2 * t * (30 - 330), 2 * (1 - t) * 30 + 2 * t * (300 - 30)];
  let d = '';
  for (let k = 0; k < 30; k++) {
    const t = 0.03 + k * 0.032, p = P(t), tg = T(t), l = Math.hypot(...tg);
    const u = [tg[0] / l, tg[1] / l], n = [-u[1], u[0]];
    for (const s of [1, -1]) {
      const v = [u[0] * 0.45 + n[0] * s + 0, u[1] * 0.45 + n[1] * s + 0.55];
      const vl = Math.hypot(...v), dir = [v[0] / vl, v[1] / vl], pp = [-dir[1], dir[0]];
      const L = 175 * (1 - t * 0.55), w = 8 * (1 - t * 0.4);
      const m = [p[0] + dir[0] * L * 0.45, p[1] + dir[1] * L * 0.45], tip = [p[0] + dir[0] * L, p[1] + dir[1] * L];
      d += `M${f(p)}L${f([m[0] + pp[0] * w, m[1] + pp[1] * w])}L${f(tip)}L${f([m[0] - pp[0] * w, m[1] - pp[1] * w])}Z`;
    }
  }
  let rib = '';
  for (let k = 0; k <= 24; k++) rib += `${k ? 'L' : 'M'}${f(P(k / 24))}`;
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="frond" viewBox="0 0 700 520"><path d="${d}"/><path d="${rib}" fill="none" stroke="currentColor" stroke-width="5"/></symbol></svg>`;
}
const shade = (side = 'r') => `<svg class="palmshade palmshade--${side}" aria-hidden="true"><use href="#frond"/></svg>`;

/* ---------- wax seal, in two halves so it can break ----------------------- */
function seal(id) {
  const pts = [];
  for (let k = 0; k < 120; k++) {
    const a = (k / 120) * Math.PI * 2;
    const r = 44 * (1 + 0.03 * Math.sin(5 * a + 1.3) + 0.02 * Math.sin(9 * a + 0.4) + 0.012 * Math.sin(17 * a + 2.1));
    pts.push(f([50 + r * Math.cos(a), 50 + r * Math.sin(a)]));
  }
  const mono = (dx, dy, fill) => `<g transform="translate(${dx} ${dy})" fill="${fill}"><text x="41" y="59" class="seal__l">R</text><rect x="49.6" y="40" width="0.8" height="22"/><text x="58.5" y="59" class="seal__l">N</text></g>`;
  // Tide wax, matte, pressed with the monogram in Shell
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <radialGradient id="${id}a" cx="40%" cy="34%" r="72%"><stop offset="0" stop-color="#2E7A8C"/><stop offset=".6" stop-color="#23697C"/><stop offset="1" stop-color="#1A5262"/></radialGradient>
    </defs>
    <path d="M${pts.join('L')}Z" fill="url(#${id}a)"/>
    <circle cx="50" cy="50" r="30" fill="#215F70"/>
    <circle cx="49.4" cy="49.4" r="30" fill="none" stroke="rgba(246,241,234,.14)" stroke-width="1.3"/>
    <circle cx="50.6" cy="50.6" r="30" fill="none" stroke="rgba(30,34,24,.3)" stroke-width="1.3"/>
    <g class="seal__mono">${mono(0.6, 0.7, 'rgba(30,34,24,.35)')}${mono(0, 0, '#F6F1EA')}</g>
  </svg>`;
}

/* ---------- the invitation card (scene 04: close on the card) ------------- */
function mainCard() {
  return `<article class="card card--main" aria-label="The invitation">
    ${monogram('mw-main', 'mono--main')}
    <p class="caps card__fam">The ${esc(W.families.a)} &amp; ${esc(W.families.b)} families</p>
    <p class="card__req">request the pleasure of your company<br>at the wedding of</p>
    <h1 class="card__names"><span>${esc(W.couple.a)}</span><span class="card__amp">&amp;</span><span>${esc(W.couple.b)}</span></h1>
    ${heart()}
    <p class="card__when">Friday 26 &amp; Saturday 27 February 2027</p>
    <p class="label card__where">Goa · India</p>
  </article>`;
}

/* ---------- the top bar ---------------------------------------------------- */
const NAV = [['cast', 'The Cast'], ['callsheets', 'Call Sheets'], ['goa', 'Goa'], ['faq', 'FAQ']];
function bar() {
  return `<a class="bar__mark" href="#top" aria-label="Back to the start">R <i>&amp;</i> N</a>
    <nav class="bar__nav" aria-label="Scenes">${NAV.map(([id, l]) => `<a href="#${id}">${l}</a>`).join('')}</nav>
    <span class="bar__tc" aria-hidden="true"><i></i><span data-tc>00:00:00</span></span>
    <a class="bar__rsvp" href="#rsvp">RSVP</a>`;
}

/* ---------- scenes 01–03: the walk to the beach ---------------------------- */
function intro() {
  return `<section class="intro" id="top" aria-label="The opening">
    <div class="intro__stage">
      <div class="film">
        <div class="film__lens">
          <picture class="film__still">
            <source media="(max-aspect-ratio: 1/1) and (max-width: 1023px)" srcset="${BASE}img/beach/start-m.webp">
            <img src="${BASE}img/beach/start-d.webp" alt="Golden hour over a quiet cove in Goa, seen from above the palms, an envelope lying on the sand" fetchpriority="high">
          </picture>
          <canvas class="film__canvas" aria-hidden="true"></canvas>
          <picture class="film__hi" aria-hidden="true">
            <source media="(max-aspect-ratio: 1/1) and (max-width: 1023px)" srcset="${BASE}img/beach/end-hd-m.webp">
            <img src="${BASE}img/beach/end-hd-d.webp" alt="" loading="lazy" decoding="async">
          </picture>
          <picture class="film__plate" aria-hidden="true">
            <source media="(max-aspect-ratio: 1/1) and (max-width: 1023px)" srcset="${BASE}img/beach/plate-hd-m.webp">
            <img src="${BASE}img/beach/plate-hd-d.webp" alt="" loading="lazy" decoding="async">
          </picture>
        </div>
        <i class="film__scrim" aria-hidden="true"></i>
        <div class="film__title">
          <p class="label film__date">26 &amp; 27 February 2027 · Goa</p>
          <p class="film__names">${esc(W.couple.a)} <em>&amp;</em> ${esc(W.couple.b)}</p>
          ${heart('hr--film')}
        </div>
        <p class="label film__cue">Scroll<i></i></p>
        <i class="film__paper" aria-hidden="true"></i>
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
            <div class="fold__face fold__back">${monogram('mw-cover', 'mono--cover')}</div>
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

/* ---------- scene 04: the invitation, with a countdown to Take 1 ----------- */
function invitation() {
  const I = W.invitation;
  return `<section class="scn scn--invite" id="invite" aria-labelledby="invite-t">
    ${shade('r')}
    <div class="inv wrap">
      <figure class="inv__art" data-up="self">
        <picture>
          <source media="(max-aspect-ratio: 1/1) and (max-width: 1023px)" srcset="${BASE}img/beach/end-hd-m.webp">
          <img src="${BASE}img/beach/end-hd-d.webp" alt="The invitation in its envelope, lying on the sand at golden hour" loading="lazy" decoding="async">
        </picture>
      </figure>
      <div class="inv__txt" data-up>
        ${tag('SC. 04', 'The Invitation')}
        <p class="caps">${esc(I.eyebrow)}</p>
        <h2 class="h1" id="invite-t">${em(I.title)}</h2>
        ${I.note.map((p) => `<p class="body inv__note">${esc(p)}</p>`).join('')}
        <p class="inv__sig">${esc(W.couple.a)} &amp; ${esc(W.couple.b)}</p>
        <div class="cd" role="timer" aria-label="Time until the first event">
          ${[['d', 'Days'], ['h', 'Hours'], ['m', 'Minutes']].map(([k, l]) => `<p class="cd__u"><b data-cd="${k}">00</b><span>${l}</span></p>`).join('')}
          <p class="cd__l">${esc(I.countdownLabel)}</p>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- scene 05: the cast -------------------------------------------- */
function cast() {
  const S = W.story;
  return `<section class="scn scn--sand" id="cast" aria-labelledby="cast-t">
    <div class="cast wrap">
      <div class="cast__txt" data-up>
        ${tag('SC. 05', 'The Cast')}
        <h2 class="h1" id="cast-t">${em(S.title)}</h2>
        <p class="body">${esc(S.intro)}</p>
      </div>
      <ol class="strip" data-up>
        ${S.frames.map((fr, i) => `<li class="frame">
          <div class="frame__film"><div class="frame__pic">${fr.img ? `<img src="${BASE}img/story/${fr.img}.webp" alt="${esc(fr.caption || '')}" loading="lazy">` : '<span>Photo<br>to come</span>'}</div></div>
          <p class="label">Frame ${two(i + 1)}${fr.year ? ` · ${esc(fr.year)}` : ''}</p>
          ${fr.caption ? `<p class="small">${esc(fr.caption)}</p>` : ''}
        </li>`).join('')}
      </ol>
    </div>
  </section>`;
}

/* ---------- scene 06: each day as a call sheet ----------------------------- */
const EV = Object.fromEntries(W.events.map((e) => [e.id, e]));
const sheetDate = (d) => { const [w, n, m] = d.date.split(' '); return `${w.slice(0, 3)} ${n} ${m.slice(0, 3)}<span class="sheet__yr"> 2027</span>`; };
const span = (it) => (it.time ? `${it.time}${it.until ? ` – ${it.until}` : ''}` : 'To be confirmed');

function call(it) {
  const e = EV[it.event], w = e.wardrobe;
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  const chips = w ? `<ul class="chips-sw" aria-label="Colours to wear">${w.chips.map((c) => `<li><i style="--c:${c.hex}"></i>${esc(c.name)}</li>`).join('')}</ul>` : '';
  const forbid = w && w.forbid ? `<p class="call__no"><i style="--c:${w.forbid.hex}"></i><span><b>No ${esc(w.forbid.name.toLowerCase())}, please.</b> ${esc(w.forbid.reason)}</span></p>` : '';
  return `<section class="call" id="${e.id}" data-t="${it.time || ''}">
      <h3 class="h2 call__name">${esc(e.name)}</h3>
      <p class="small call__kick">${esc(e.kicker)}</p>
      <dl class="rows">
        ${row('Call time', `${esc(span(it))}<span class="now" hidden> · Rolling now</span>`)}
        ${row('Location', e.venue ? `${esc(e.venue)}, ${esc(W.venue.name)}` : 'To be confirmed')}
        ${e.alias ? row('Theme', esc(e.alias)) : ''}
        ${row('Wardrobe', w ? esc(w.line) : 'To follow')}
      </dl>
      ${w ? `${chips}${forbid}<details class="call__more"><summary>Wardrobe notes</summary><p class="small">${esc(w.detail)}</p></details>` : ''}
    </section>`;
}

function sheet(d, i) {
  const wrapDay = !d.items.some((it) => it.event);
  // the day in order: each event a block of its own; the smaller hours between, as short lines
  let html = '', run = [];
  const flush = () => {
    if (run.length) html += `<ul class="also">${run.map((it) => `<li data-t="${it.time || ''}"><time>${esc(it.time || 'TBC')}</time><span>${esc(it.name)}${it.note ? ` · ${esc(it.note)}` : ''}<span class="now" hidden> · Rolling now</span></span></li>`).join('')}</ul>`;
    run = [];
  };
  d.items.forEach((it) => { if (it.event) { flush(); html += call(it); } else run.push(it); });
  flush();
  return `<article class="sheet${wrapDay ? ' sheet--wrap' : ''}" id="day-${d.iso}" data-iso="${d.iso}" data-up="self">
      <header class="sheet__bar"><b>${wrapDay ? 'Wrap' : 'Call sheet'}</b><span>Day ${two(i + 1)}</span><time datetime="${d.iso}">${sheetDate(d)}</time></header>
      <div class="sheet__body">${html}
        <a class="link" href="${W.venue.mapsUrl}" target="_blank" rel="noopener">Directions <span aria-hidden="true">→</span></a>
      </div>
    </article>`;
}

function callSheets() {
  return `<section class="scn" id="callsheets" aria-labelledby="cs-t">
    ${shade('l')}
    <div class="wrap">
      <header class="shead" data-up>
        ${tag('SC. 06', 'Call Sheets')}
        <h2 class="h1" id="cs-t">Two days <em>in Goa</em></h2>
      </header>
      <div class="sheets">${W.days.map(sheet).join('')}</div>
    </div>
  </section>`;
}

/* ---------- scene 07: location -------------------------------------------- */
function goa() {
  const v = W.venue;
  const row = (k, val) => `<div><dt>${k}</dt><dd>${val}</dd></div>`;
  const air = W.airports.map((a) => `<span class="air"><b>${esc(a.name)} (${a.code})</b> ${a.km} km, ${esc(a.time)} by car · <a href="${a.directions}" target="_blank" rel="noopener">Directions&nbsp;→</a></span>`).join('');
  return `<section class="scn scn--goa" id="goa" aria-labelledby="goa-t">
    <div class="loc">
      <figure class="loc__art" data-up="self">
        <picture>
          <source media="(min-aspect-ratio: 1/1)" srcset="${BASE}img/fest/venue-wide-1280.webp 1280w, ${BASE}img/fest/venue-wide-1920.webp 1920w" sizes="58vw">
          <img src="${BASE}img/fest/venue-tall-720.webp" srcset="${BASE}img/fest/venue-tall-720.webp 720w, ${BASE}img/fest/venue-tall-1080.webp 1080w" sizes="100vw" alt="${esc(v.name)} at dusk: the pool running down to the sea between palms and lanterns" loading="lazy" decoding="async">
        </picture>
      </figure>
      <div class="loc__txt" data-up>
        ${tag('SC. 07', 'Location', false)}
        <h2 class="h1" id="goa-t">${esc(v.name)}, <em>Goa</em></h2>
        <dl class="rows">
          ${row('Address', esc(v.area))}
          ${row('From airport', air)}
          ${row('Stay', v.stay ? esc(v.stay) : 'Details to follow')}
          ${row('Pack', 'A light layer for the evening breeze, and sunscreen')}
        </dl>
        <a class="link" href="${v.mapsUrl}" target="_blank" rel="noopener">Open in maps</a>
      </div>
    </div>
  </section>`;
}

/* ---------- FAQ ------------------------------------------------------------ */
function faq() {
  return `<section class="scn" id="faq" aria-labelledby="faq-t">
    ${shade('r')}
    <div class="wrap faq">
      <header class="shead" data-up>
        <p class="tag"><b>FAQ</b><span>Notes for the cast</span></p>
        <h2 class="h1" id="faq-t">Good to <em>know</em></h2>
      </header>
      <div class="faq__list" data-up>
        ${W.faq.map((q) => `<details class="qa"><summary><span>${esc(q.q)}</span><i aria-hidden="true"></i></summary><p class="body">${esc(q.a)}</p></details>`).join('')}
      </div>
    </div>
  </section>`;
}

/* ---------- scene 08: confirm your call time -------------------------------- */
function rsvp() {
  const R = W.rsvp;
  return `<section class="scn scn--sand" id="rsvp" aria-labelledby="rsvp-t">
    <div class="wrap rs">
      <form class="slate" id="rsvp-form" novalidate data-up="self">
        <i class="slate__sticks" aria-hidden="true"></i>
        <div class="slate__in">
          <header class="slate__head"><h2 class="h1" id="rsvp-t">${em(R.title)}</h2><p class="slate__sc" aria-hidden="true">SC.<br>08</p></header>
          <p class="small slate__by">Kindly reply by ${esc(R.deadline)}. It takes a minute.</p>
          <div class="reply__body">
            <div class="slate__two">
              <label class="fld"><span class="label">Your name</span><input name="name" autocomplete="name" maxlength="120" placeholder="Your full name"></label>
              <label class="fld fld--n"><span class="label">How many of you</span><input name="guests" inputmode="numeric" pattern="[0-9]*" value="1" maxlength="2"></label>
            </div>
            <fieldset class="fld"><legend class="label">Which days</legend>
              <div class="chips">${R.days.map((d) => `<label class="chip"><input type="checkbox" name="${d.key}"><span><i></i>${esc(d.label)} <b>${esc(d.date)}</b></span></label>`).join('')}</div>
              <p class="small fld__hint">${R.days.map((d) => `${esc(d.label)}: ${esc(d.what)}`).join(' · ')}</p>
            </fieldset>
            <fieldset class="fld"><legend class="label">Food</legend>
              <div class="chips">${R.food.map((o) => `<label class="chip chip--round"><input type="radio" name="food" value="${esc(o.value)}"><span><i></i>${esc(o.label)}</span></label>`).join('')}</div>
            </fieldset>
            <label class="fld"><span class="label">A note for the couple <em>(optional)</em></span><input name="note" maxlength="1000" placeholder="Write a message, if you like"></label>
          </div>
          <div class="reply__done" hidden tabindex="-1">
            <p class="label">Call time confirmed</p>
            <p class="h2 reply__thanks">${esc(R.wrap)} Thank you, <span class="reply__name"></span>.</p>
            <p class="body">${esc(R.wrapSub)}</p>
          </div>
          <p class="reply__err" role="alert" aria-live="assertive"></p>
          <button class="btn" type="submit"><span>${esc(R.submit)}</span></button>
          <p class="small reply__preview" hidden>Preview: replies are not saved yet.</p>
        </div>
      </form>
    </div>
  </section>`;
}

/* ---------- scene 09: end credits ------------------------------------------ */
function credits() {
  const [lead, ...rest] = W.credits;
  const cr = (c) => `<div class="cr"><p class="cr__role">${esc(c.role)}</p><p class="cr__name">${c.em ? `<em>${esc(c.name)}</em>` : esc(c.name)}</p></div>`;
  return `<footer class="credits" id="credits" aria-label="End credits">
    <div class="credits__roll">
      <div class="cr cr--lead"><p class="cr__role">${esc(lead.role)}</p><p class="cr__name">${esc(lead.name)}</p></div>
      <div class="credits__row">${rest.map(cr).join('')}</div>
      <p class="cr__fade">Fade out.</p>
      <p class="cr__date">26–28 February 2027 · ${esc(W.venue.name)}, ${esc(W.venue.area)}</p>
    </div>
  </footer>`;
}

$('#bar').innerHTML = bar();
$('#p').innerHTML = frond() + intro() + invitation() + cast() + callSheets() + goa() + faq() + rsvp() + credits();

// the countdown to Take 1 (Goa time is in the date itself)
(function countdown() {
  const end = new Date(W.take1).getTime(), cells = {};
  $$('[data-cd]').forEach((b) => { cells[b.dataset.cd] = b; });
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    const m = Math.floor(left / 60000);
    cells.d.textContent = two(Math.floor(m / 1440));
    cells.h.textContent = two(Math.floor(m / 60) % 24);
    cells.m.textContent = two(m % 60);
    if (!left) { $('.cd__l').textContent = 'Rolling'; return; }
    setTimeout(tick, 60000 - (Date.now() % 60000));
  };
  tick();
})();
// the timecode in the bar: how long the guest has been on set
(function timecode() {
  const el = $('[data-tc]'), t0 = Date.now();
  const tick = () => {
    const s = Math.floor((Date.now() - t0) / 1000);
    el.textContent = `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
    setTimeout(tick, 1000 - ((Date.now() - t0) % 1000));
  };
  tick();
})();
document.documentElement.classList.add(STILL ? 'still' : 'm');
$('#bar').classList.add('bar--film'); // the page opens on the film

/* ---------- motion -------------------------------------------------------- */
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
    .to(st, { out: 1, duration: 0.055, ease: 'power1.in' }, 0.735);
  // sea mist rolls in around the envelope, and parts again over the paper
  Object.entries(MIST).forEach(([k, m], i) => {
    tl.fromTo(`.mist--${k}`, { ...m.from, scale: 1.25, opacity: 0 }, { xPercent: 0, yPercent: 0, scale: 1, opacity: 1, duration: 0.07, ease: 'power2.out' }, 0.47 + i * 0.008)
      .to(`.mist--${k}`, { ...m.to, scale: 1.3, opacity: 0, duration: 0.07, ease: 'power1.in' }, 0.575 + i * 0.006);
  });
  tl.fromTo('.mist--veil', { scale: 1.15, opacity: 0 }, { scale: 1, opacity: 0.9, duration: 0.05 }, 0.5)
    .to('.mist--veil', { scale: 1.2, opacity: 0, duration: 0.06, ease: 'power1.in' }, 0.585);
  // once the invitation has settled, the monogram's watercolour wash blooms in behind the letters
  tl.fromTo('.card--main:not(.card--ghost) .mono__wash', { opacity: 0 }, { opacity: 1, duration: 0.06, ease: 'power2.out' }, 0.8);
  tl.set({}, {}, 1); // keep the clock at exactly 0–1
  render();

  // a phone turned sideways (or a window resized across the breakpoint) needs the other cut
  matchMedia('(max-aspect-ratio: 1/1)').addEventListener('change', () => { if (pickFilm() !== key) location.reload(); });
}

function motion() {
  // Lenis, lerp about 0.08: the page glides and settles
  const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  window.REEL = { lenis };

  // rise and settle: each line fades in, rises 24px and sharpens from a soft blur
  const rise = (els, trigger, delay = 0) => gsap.from(els, {
    opacity: 0, y: 24, filter: 'blur(6px)', duration: 1.2, ease: REEL, stagger: 0.08, delay, clearProps: 'filter',
    ...(trigger ? { scrollTrigger: { trigger, start: 'top 86%' } } : {}),
  });
  rise($$('.film__title > *'), null, 0.3);
  gsap.from('.film__cue', { opacity: 0, duration: 1.2, delay: 1.2 });
  opening();

  $$('[data-up]').forEach((el) => rise(el.dataset.up === 'self' ? [el] : [...el.children], el));

  // the credits roll slowly up the night as the page ends
  gsap.fromTo('.credits__roll', { y: () => innerHeight * 0.3 }, {
    y: 0, ease: 'none', scrollTrigger: { trigger: '.credits', start: 'top bottom', end: 'bottom bottom', scrub: 1.2, invalidateOnRefresh: true },
  });
  gsap.from('.credits .cr, .cr__fade, .cr__date', { opacity: 0, y: 24, filter: 'blur(6px)', duration: 1.4, ease: REEL, stagger: 0.18, clearProps: 'filter', scrollTrigger: { trigger: '.credits', start: 'top 70%' } });

  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const to = a.getAttribute('href');
    lenis.scrollTo(to === '#top' ? 0 : to, { duration: 1.8, offset: to === '#top' ? 0 : -64, easing: (t) => 1 - Math.pow(1 - t, 3) });
  }));
}

// on the wedding days: mark what is rolling now on the call sheet (Goa time)
(function markNow() {
  const now = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000); // IST, whatever the guest's zone
  const iso = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  const day = $(`.sheet[data-iso="${iso}"]`);
  if (!day) return;
  const mins = (t) => { const [, h, m, ap] = t.match(/(\d+):(\d+)\s*(AM|PM)/i); return ((+h % 12) + (/pm/i.test(ap) ? 12 : 0)) * 60 + +m; };
  const cur = now.getHours() * 60 + now.getMinutes();
  const timed = $$('[data-t]', day).filter((el) => el.dataset.t && mins(el.dataset.t) <= cur).pop();
  if (timed) { timed.classList.add('is-now'); $('.now', timed).hidden = false; }
})();

// the bar: over the film it is clear; on paper it is Shell; over the credits, night
ScrollTrigger.create({ trigger: '#credits', start: 'top 64px', end: 'bottom top', toggleClass: { targets: '#bar', className: 'bar--night' } });
// the nav marks the scene you are in
NAV.forEach(([id]) => {
  const a = $(`.bar__nav a[href="#${id}"]`);
  ScrollTrigger.create({ trigger: `#${id}`, start: 'top 50%', end: 'bottom 50%', toggleClass: { targets: a, className: 'is-on' } });
});

initRsvp($('#rsvp-form'), { max: W.rsvp.maxGuests, onSealed: () => ScrollTrigger.refresh() });

document.fonts.ready.then(() => {
  document.documentElement.classList.add('lit'); // late-needed images (the mist) may load now
  if (!STILL) motion();
  // still: the film is a plain first frame; the bar turns to ink once it has passed
  else ScrollTrigger.create({ trigger: '.film', start: 'top top', end: 'bottom 64px', toggleClass: { targets: '#bar', className: 'bar--film' } });
  ScrollTrigger.refresh();
  window.REEL = Object.assign(window.REEL || {}, { ready: true });
});
// the loader leaves once the type is in and the film's first frame is ready
finishLoader(Promise.all([document.fonts.ready, $('.film img')?.decode?.().catch(() => {})]));
