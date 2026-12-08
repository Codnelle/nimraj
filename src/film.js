// The opening film: object-fit: cover maths and the scroll-scrubbed frame player.

// object-fit: cover math (focal x configurable, y centred)
export function cover(iw, ih, W, H, fx = 0.5) {
  const s = Math.max(W / iw, H / ih);
  const dw = iw * s, dh = ih * s;
  return { s, dx: (W - dw) * fx, dy: (H - dh) * 0.5, dw, dh };
}

/* ---------- frame player ---------------------------------------------- */
export function createPlayer(canvas, seq) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const frames = new Array(seq.count);
  let current = -1;
  let want = 0;
  let W = 0, H = 0, dpr = 1;

  const url = (i) => `${seq.dir}f${String(i).padStart(3, '0')}.webp`;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    current = -1;
    draw(want);
  }

  function nearestLoaded(i) {
    if (frames[i]?.complete && frames[i].naturalWidth) return frames[i];
    for (let d = 1; d < seq.count; d++) {
      const a = frames[i - d], b = frames[i + d];
      if (a?.complete && a.naturalWidth) return a;
      if (b?.complete && b.naturalWidth) return b;
    }
    return null;
  }

  function draw(i) {
    i = Math.max(0, Math.min(seq.count - 1, Math.round(i)));
    want = i;
    if (i === current) return;
    const img = nearestLoaded(i);
    if (!img) return;
    if (img === frames[i]) current = i;
    const f = cover(seq.w, seq.h, canvas.width, canvas.height);
    ctx.drawImage(img, f.dx, f.dy, f.dw, f.dh);
  }

  // Load: first + last first (opening + the card), then everything else
  // in a coarse-to-fine order so scrubbing is usable early.
  function load(onProgress) {
    const order = [0, seq.count - 1];
    for (let step = 16; step >= 1; step = step >> 1) {
      for (let i = 0; i < seq.count; i += step) if (!order.includes(i)) order.push(i);
    }
    let done = 0;
    return new Promise((resolve) => {
      let inflight = 0, k = 0;
      const next = () => {
        while (inflight < 6 && k < order.length) {
          const i = order[k++];
          const img = new Image();
          img.decoding = 'async';
          inflight++;
          img.onload = img.onerror = () => {
            inflight--; done++;
            if (current !== want) { current = -1; draw(want); }
            onProgress?.(done / order.length, i);
            if (done === order.length) resolve();
            else next();
          };
          img.src = url(i);
          frames[i] = img;
        }
      };
      next();
    });
  }

  return { resize, draw, load, seq, get size() { return { W, H }; } };
}
