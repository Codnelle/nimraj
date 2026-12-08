/* ============================================================================
   The clapperboard loader (markup and countdown live inline in index.html so
   they paint first). Once the page is ready and the count has reached 1, the
   sticks clap shut, "Action!", and the board lifts away to the film.
   ========================================================================== */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function finishLoader(ready) {
  const ld = document.getElementById('ld');
  const html = document.documentElement;
  if (!ld) return;
  if (html.classList.contains('no-ld')) { ld.remove(); return; }
  // the count is a CSS animation; wait for its last number ("1") to land
  const last = document.getAnimations?.().find((a) => a.animationName === 'ld-last');
  await Promise.all([ready, last ? last.finished.catch(() => {}) : sleep(2100)]);
  const lenis = window.REEL?.lenis;
  lenis?.stop();
  ld.classList.add('clap');
  await sleep(760);
  ld.classList.add('out');
  html.classList.remove('ld-on');
  lenis?.start();
  try { sessionStorage.setItem('reel-ld', '1'); } catch { /* private mode */ }
  await sleep(800);
  ld.remove();
}
