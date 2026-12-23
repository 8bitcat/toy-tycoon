// Pixelhjälp (omritningen 23 dec): allt som ritas i spelet har samma pixelstorlek. En leksak eller ikon i annan storlek
// ritas om bildpunkt för bildpunkt i stället för att sträckas, och leksakerna får samma färgade kontur och formljus
// som resten av grafiken (tools/pix/finish.py) när de har målats i spelarens färger.
const DEEP = [42, 28, 30];
const duk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mix = (a, b, k) => [a[0] * (1 - k) + b[0] * k, a[1] * (1 - k) + b[1] * k, a[2] * (1 - k) + b[2] * k];
const data = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height);

const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = [...N4, [1, 1], [-1, 1], [1, -1], [-1, -1]];
export function finish(c) {
  const W = c.width, H = c.height, im = data(c), s = im.data, o = new Uint8ClampedArray(s);
  const has = (x, y) => x >= 0 && y >= 0 && x < W && y < H && s[(y * W + x) * 4 + 3] > 0;
  const ink = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) if (s[i * 4 + 3] && s[i * 4] === 0x2b && s[i * 4 + 1] === 0x1d && s[i * 4 + 2] === 0x2e) ink[i] = 1;
  const isInk = (x, y) => has(x, y) && ink[y * W + x] > 0;
  // ögon och munnar: fristående prickar behåller den mörka tonen (2)
  const seen = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    if (!ink[i] || seen[i]) continue;
    const comp = [i]; let edge = false; seen[i] = 1;
    for (let q = 0; q < comp.length; q++) {
      const x = comp[q] % W, y = (comp[q] / W) | 0;
      for (const [dx, dy] of N4) {
        const n = (y + dy) * W + x + dx;
        if (!has(x + dx, y + dy)) edge = true;
        else if (ink[n] && !seen[n]) { seen[n] = 1; comp.push(n); }
      }
    }
    if (!edge && comp.length <= 14) for (const n of comp) ink[n] = 2;
  }
  const wall = (x, y) => !has(x, y) || isInk(x, y);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, p = i * 4;
    if (!s[p + 3]) continue;
    let c1;
    if (ink[i] === 2) c1 = DEEP;
    else if (ink[i]) {
      const a = [0, 0, 0]; let w = 0;
      N8.forEach(([dx, dy], k) => { if (has(x + dx, y + dy) && !isInk(x + dx, y + dy)) { const n = ((y + dy) * W + x + dx) * 4, g = k < 4 ? 3 : 1; w += g; a[0] += s[n] * g; a[1] += s[n + 1] * g; a[2] += s[n + 2] * g; } });
      const bot = !has(x, y + 1), top = !has(x, y - 1) || !has(x - 1, y);
      const f = bot ? 0.4 : top ? 0.52 : 0.42, m = bot ? 0.46 : top ? 0.3 : 0.42;
      c1 = w ? mix(a.map((v) => v / w * f), DEEP, m) : DEEP;
    } else {
      const u = wall(x, y - 1), d = wall(x, y + 1), l = wall(x - 1, y), r = wall(x + 1, y), q = [s[p], s[p + 1], s[p + 2]];
      if ((d && !u) || (r && !l && !u)) c1 = mix(q, [70, 30, 62], d ? 0.2 : 0.13);
      else if ((u && !d) || (l && !r && !d)) c1 = mix(q, [255, 244, 196], u ? 0.26 : 0.14);
      else continue;
    }
    o[p] = c1[0]; o[p + 1] = c1[1]; o[p + 2] = c1[2];
  }
  im.data.set(o); c.getContext('2d').putImageData(im, 0, 0);
  return c;
}

// dubbel storlek med rundade trappsteg (Scale2x): fler bildpunkter, inte större
export function epx2(c) {
  const W = c.width, H = c.height, s = new Uint32Array(data(c).data.buffer), out = duk(W * 2, H * 2);
  const im = out.getContext('2d').createImageData(W * 2, H * 2), o = new Uint32Array(im.data.buffer);
  const g = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : s[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = g(x, y), a = g(x, y - 1), b = g(x + 1, y), l = g(x - 1, y), d = g(x, y + 1), i = (y * 2) * W * 2 + x * 2;
    o[i] = l === a && l !== d && a !== b ? a : p;
    o[i + 1] = a === b && a !== l && b !== d ? b : p;
    o[i + W * 2] = d === l && d !== b && l !== a ? l : p;
    o[i + W * 2 + 1] = b === d && b !== a && d !== l ? d : p;
  }
  out.getContext('2d').putImageData(im, 0, 0);
  return out;
}

// mindre bild med hela bildpunkter: varje ny punkt tar den av källans punkter som ligger närmast rutans medelton,
// och ytterkanten ritas om så att konturen aldrig försvinner
export function shrink(src, w, h, hur = 'narmast') {
  let c = src;
  if (!(c instanceof HTMLCanvasElement)) { c = duk(src.width, src.height); c.getContext('2d').drawImage(src, 0, 0); }
  const W = c.width, H = c.height, s = data(c).data, out = duk(w, h), im = out.getContext('2d').createImageData(w, h), o = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.floor(x * W / w), x1 = Math.max(x0 + 1, Math.ceil((x + 1) * W / w)), y0 = Math.floor(y * H / h), y1 = Math.max(y0 + 1, Math.ceil((y + 1) * H / h));
    let n = 0, all = 0, r = 0, g = 0, b = 0;
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const p = (yy * W + xx) * 4; all++; if (s[p + 3] > 127) { n++; r += s[p]; g += s[p + 1]; b += s[p + 2]; } }
    const cx = Math.min(W - 1, Math.floor((x + 0.5) * W / w)), cy = Math.min(H - 1, Math.floor((y + 0.5) * H / h)), mitt = (cy * W + cx) * 4;
    if (hur !== 'medel' && s[mitt + 3] > 127) { const q = (y * w + x) * 4; o[q] = s[mitt]; o[q + 1] = s[mitt + 1]; o[q + 2] = s[mitt + 2]; o[q + 3] = 255; continue; }
    if (n * 2 < all) continue;
    r /= n; g /= n; b /= n;
    let best = -1, bd = 1e9;
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const p = (yy * W + xx) * 4; if (s[p + 3] < 128) continue; const e = (s[p] - r) ** 2 + (s[p + 1] - g) ** 2 + (s[p + 2] - b) ** 2; if (e < bd) { bd = e; best = p; } }
    const q = (y * w + x) * 4; o[q] = s[best]; o[q + 1] = s[best + 1]; o[q + 2] = s[best + 2]; o[q + 3] = 255;
  }
  if (hur === 'narmast') { out.getContext('2d').putImageData(im, 0, 0); return out; }
  const a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && o[(y * w + x) * 4 + 3] > 0;
  const kant = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a(x, y) && !(a(x - 1, y) && a(x + 1, y) && a(x, y - 1) && a(x, y + 1))) kant.push((y * w + x) * 4);
  for (const q of kant) { const lum = o[q] * 0.3 + o[q + 1] * 0.6 + o[q + 2] * 0.1; if (lum > 80) { const k = mix([o[q], o[q + 1], o[q + 2]], DEEP, 0.4); o[q] = k[0]; o[q + 1] = k[1]; o[q + 2] = k[2]; } }
  out.getContext('2d').putImageData(im, 0, 0);
  return out;
}

// en rund skiva av hela bildpunkter (arc() ger utsmetade kanter)
export function disc(ctx, cx, cy, r, style) {
  ctx.fillStyle = style;
  for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); ctx.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2, 1); }
}
// platt markskugga under en figur
export function skugga(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(46,28,34,0.26)';
  ctx.fillRect(x + 2, y, w - 4, 1); ctx.fillRect(x, y + 1, w, 2); ctx.fillRect(x + 2, y + 3, w - 4, 1);
}
// hur brett ett föremål står på golvet: vänster- och högerkant i bildens fyra nedersta rader
const fotter = new WeakMap();
export function fot(im) {
  let f = fotter.get(im);
  if (f) return f;
  const c = duk(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0);
  const d = data(c).data; let a = im.width, b = 0;
  for (let y = im.height - 4; y < im.height; y++) for (let x = 0; x < im.width; x++) if (d[(y * im.width + x) * 4 + 3]) { a = Math.min(a, x); b = Math.max(b, x + 1); }
  f = b > a ? [a, b] : [0, im.width];
  fotter.set(im, f);
  return f;
}
