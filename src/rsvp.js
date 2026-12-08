// The reply card: validate, save, then show the thanks. Each reply is written as a row
// of the guest Google Sheet (VITE_RSVP_SHEET_URL: the Apps Script web app in
// scripts/rsvp-sheet.gs) and, if it is set up, to Supabase (public.rsvps) as well.
// With neither, the card runs in preview mode: it validates and seals, but nothing
// is saved (and the card says so).

const SHEET = import.meta.env.VITE_RSVP_SHEET_URL;
const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const SUPA = !!(URL_ && KEY);
export const PREVIEW = !SHEET && !SUPA;

// a plain-text POST, so the browser sends it without a CORS preflight; Apps Script
// answers with JSON after a redirect, which fetch follows
async function toSheet(row) {
  const res = await fetch(SHEET, { method: 'POST', body: JSON.stringify(row), redirect: 'follow' });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.ok) throw new Error(`sheet: ${out.error || res.status}`);
}

let client;
async function db() {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js');
    client = createClient(URL_, KEY, { auth: { persistSession: false } });
  }
  return client;
}

export function initRsvp(form, { max = 10, onSealed = () => {} } = {}) {
  const $ = (s) => form.querySelector(s);
  const err = $('.reply__err'), btn = $('.sealbtn'), btnText = $('.sealbtn .caps');
  const body = $('.reply__body'), done = $('.reply__done');
  const label = btnText.textContent;
  if (PREVIEW) $('.reply__preview').hidden = false;

  const fail = (msg, field) => {
    err.textContent = msg;
    field?.focus({ preventScroll: true });
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    err.textContent = '';
    const f = form.elements;
    const name = f.name.value.trim();
    const guests = parseInt(f.guests.value, 10);
    const day1 = f.day1.checked, day2 = f.day2.checked;
    const food = f.food.value;
    const note = f.note.value.trim();

    if (!name) return fail('Please add your name (question 1).', f.name);
    if (name.length > 120) return fail('That name is a little long. 120 characters at most, please.', f.name);
    if (!day1 && !day2) return fail('Please tick at least one day (question 2).', f.day1);
    if (!(guests >= 1 && guests <= max)) return fail(`Please enter how many of you are coming, from 1 to ${max} (question 3).`, f.guests);
    if (!food) return fail('Please choose a food preference (question 4).', form.querySelector('[name=food]'));
    if (note.length > 1000) return fail('The note can be up to 1000 characters.', f.note);

    btn.disabled = true;
    btnText.textContent = 'Sealing…';
    try {
      if (!PREVIEW) {
        const row = { name, guests, day1, day2, food, note: note || null };
        await Promise.all([
          SHEET && toSheet(row),
          SUPA && (async () => { const { error } = await (await db()).from('rsvps').insert(row); if (error) throw error; })(),
        ]);
      } else {
        await new Promise((r) => setTimeout(r, 400));
      }
    } catch (x) {
      console.error(x);
      btn.disabled = false;
      btnText.textContent = label;
      return fail('That didn’t go through. Please check your connection and try again.');
    }

    btnText.textContent = 'Sealed';
    $('.reply__name').textContent = name;
    body.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
    onSealed();
  });
}
