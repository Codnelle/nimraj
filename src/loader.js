/* ============================================================================
   The loader (markup and drawing live inline in index.html so they paint
   first): a gold jharokha draws itself round the monogram. Once the page is
   ready and the drawing has finished, the diamond fills and it all fades away.
   ========================================================================== */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function finishLoader(ready) {
  const ld = document.getElementById('ld');
  const html = document.documentElement;
  if (!ld) return;
  if (html.classList.contains('no-ld')) { ld.remove(); return; }
  // let the arch finish drawing and the monogram settle before leaving
  const drawn = document.getAnimations?.().find((a) => a.animationName === 'ld-settle');
  await Promise.all([ready, drawn ? drawn.finished.catch(() => {}) : sleep(2500)]);
  const lenis = window.REEL?.lenis;
  lenis?.stop();
  ld.classList.add('done');
  await sleep(450);
  ld.classList.add('out');
  html.classList.remove('ld-on');
  lenis?.start();
  try { sessionStorage.setItem('reel-ld', '1'); } catch { /* private mode */ }
  await sleep(950);
  ld.remove();
}
