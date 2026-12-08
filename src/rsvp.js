// The reply card: validate, save to Supabase (public.rsvps), then show the thanks.
// Without VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY the card runs in preview
// mode: it validates and seals, but nothing is saved (and the card says so).

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const PREVIEW = !URL_ || !KEY;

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

    if (!name) return fail('Please add your name, as it appears on the invitation.', f.name);
    if (name.length > 120) return fail('That name is a little long. 120 characters at most, please.', f.name);
    if (!day1 && !day2) return fail('Please choose at least one day, so we know when to expect you.', f.day1);
    if (!(guests >= 1 && guests <= max)) return fail(`The number attending should be between 1 and ${max}.`, f.guests);
    if (!food) return fail('Please choose a dining preference.', form.querySelector('[name=food]'));
    if (note.length > 1000) return fail('The note can be up to 1000 characters.', f.note);

    btn.disabled = true;
    btnText.textContent = 'Sealing…';
    try {
      if (!PREVIEW) {
        const { error } = await (await db()).from('rsvps').insert({ name, guests, day1, day2, food, note: note || null });
        if (error) throw error;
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
