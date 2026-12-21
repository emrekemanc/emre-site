// Piksel ikonlar (SVG) ve dither sahneleri (düşük çözünürlüklü canvas).

const ICONS = {
  ring: ['#######', '#.....#', '#.###.#', '#.#.#.#', '#.###.#', '#.....#', '#######'],
  burst: ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#'],
  plus: ['..###..', '..###..', '#######', '#######', '#######', '..###..', '..###..'],
  spark: ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'],
  grid: ['##.##.#', '##.##.#', '.......', '##.##.#', '##.##.#', '.......', '##.##.#'],
  arrow: ['..#####', '....###', '...#.##', '..#...#', '.#.....', '#......', '.......'],
};

export function iconSVG(name, color = 'currentColor') {
  const g = ICONS[name];
  if (!g) return '';
  let rects = '';
  g.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`; }));
  return `<svg viewBox="0 0 7 7" shape-rendering="crispEdges" fill="${color}" aria-hidden="true">${rects}</svg>`;
}

export function mountIcons(root = document) {
  root.querySelectorAll('i.pi[data-i]').forEach((el) => { el.innerHTML = iconSVG(el.dataset.i); });
}

// Envanter ikonları: 12x12 renkli ızgaralar
const IP = {
  a: '#cdf24f', A: '#7f9e1c', w: '#f3f1ea', W: '#b9bcb2', g: '#6b7066', d: '#0c0d0b',
  r: '#e0503a', R: '#9e3020', b: '#4d7cc9', B: '#2f4f86', y: '#ffd166', o: '#ff8a3d',
  c: '#4a2c18', C: '#8a5a34', z: '#d9eef2', k: '#1a1a1a', p: '#9b7bff', t: '#d9b98a', T: '#a8875c',
};
export const INV_ICONS = {
  books: ['............', '..rrrrrrr...', '..rwwwwwr...', '..RRRRRRR...', '.bbbbbbbbb..', '.bwwwwwwwb..', '.BBBBBBBBB..', '..aaaaaaaa..', '..awwwwwwa..', '..AAAAAAAA..', '............', '............'],
  map: ['............', '.tttttttttt.', '.tTtttttTtt.', '.ttAAtttttt.', '.tAAAAtttrt.', '.ttAAAtttTt.', '.tttAttttTt.', '.ttttttAAtt.', '.tTttttAAAt.', '.tttttttttt.', '..T......T..', '............'],
  metal: ['............', '....kkkk....', '..kkkkkkkk..', '.kkkgggkkkk.', '.kkgkkkgkkk.', '.kkgkrrgkkk.', '.kkgkrrgkkk.', '.kkgkkkgkkk.', '.kkkgggkkkk.', '..kkkkkkkk..', '....kkkk....', '............'],
  d20: ['.....aa.....', '...aaaaaa...', '..aaAAAAaa..', '.aaaAaaAaaa.', '.aaAaaaaAaa.', '.aAaaaaaaAa.', '.aAAAAAAAAa.', '.aaaaaaaaaa.', '..aaaaaaaa..', '...aaaaaa...', '.....aa.....', '............'],
  lego: ['............', '..yy....yy..', '.yyyy..yyyy.', '.oooooooooo.', '.oyyyyyyyyo.', '.oyyyyyyyyo.', '.oyyyyyyyyo.', '.oyyyyyyyyo.', '.oooooooooo.', '............', '............', '............'],
  run: ['............', '............', '..rrrr......', '..rwwr......', '..rrrrr.....', '..rrwrwr....', '..rrrrwrr...', '..rrrrrrrrr.', '.rrrrrrrrrrr', '.wwwwwwwwwww', '..WWWWWWWWW.', '............'],
  coffee: ['.......a....', '......a.....', '..wwwwawww..', '..zwwzazzz..', '..zwCCaCCz..', '...CwwaCC...', '...cwwacc...', '...ccacccc..', '...cccccc...', '...cccccc...', '....zzzz....', '............'],
  video: ['............', '............', '.WWWWWWW....', '.WwwwwwW..W.', '.WwaaawW.WW.', '.WwaAawWWWW.', '.WwaaawW.WW.', '.WwwwwwW..W.', '.WWWWWWW....', '..W...W.....', '............', '............'],
};
export function invSVG(name) {
  const g = INV_ICONS[name];
  let rects = '';
  g.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${IP[c]}"/>`; }));
  return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

/* ---------- Dither sahneleri ---------- */

const BAYER = (() => {
  const m = [[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22], [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]];
  return m.map((r) => r.map((v) => (v + 0.5) / 64));
})();

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const PALS = {
  mono: ['#0f110e', '#2a2e27', '#8b9184', '#e9eae2'].map(hex),
  acid: ['#0f110e', '#2c3a10', '#7f9e1c', '#cdf24f'].map(hex),
};
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const sdBox = (px, py, bx, by, r) => { const qx = Math.abs(px) - bx + r, qy = Math.abs(py) - by + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };

// Her sahne: (x, y, t, W, H) -> 0..1 parlaklık. x,y piksel; t saniye.
const SCENES = {
  // Doable: saate göre gökyüzü. t = saat (0..24)
  doable(x, y, hour, W, H) {
    const u = x / W, v = y / H;
    const dayA = sm(6.5, 9, hour) * (1 - sm(16, 18.5, hour)); // gündüz
    const dusk = Math.exp(-((hour - 17.4) ** 2) / 1.2) + Math.exp(-((hour - 7.6) ** 2) / 1.2);
    const ang = ((hour - 7.5) / 10) * Math.PI;                  // güneş yayı
    const sx = 0.5 - Math.cos(ang) * 0.42, sy = 0.78 - Math.sin(ang) * 0.62;
    const mx = 0.5 - Math.cos(ang + Math.PI) * 0.42, my = 0.78 - Math.sin(ang + Math.PI) * 0.62;
    const ridge = 0.68 + 0.06 * Math.sin(u * 9 + 1) + 0.035 * Math.sin(u * 23) + 0.02 * Math.sin(u * 51);
    const ridge2 = 0.8 + 0.04 * Math.sin(u * 6 + 3) + 0.02 * Math.sin(u * 17);
    if (v > ridge2) return 0.06 + 0.04 * (1 - v);
    if (v > ridge) return 0.16 + 0.1 * dayA;
    let b = 0.06 + dayA * (0.32 + 0.3 * v) + dusk * 0.42 * sm(0.15, 0.7, v);
    const ds = Math.hypot((u - sx) * W / H, v - sy);
    if (sy < 0.9) b += 1.1 * Math.exp(-(ds * ds) / 0.004) + 0.3 * Math.exp(-(ds * ds) / 0.05) * (dayA + dusk);
    const dm = Math.hypot((u - mx) * W / H, v - my);
    const night = 1 - dayA;
    if (my < 0.85 && night > 0.3) {
      const off = Math.hypot((u - mx - 0.02) * W / H, v - my + 0.015);
      if (dm < 0.055 && off > 0.045) b = 0.95;
    }
    if (night > 0.5 && hash(x, y) > 0.985 && v < ridge - 0.08) b = 0.9 + 0.1 * Math.sin(x + y);
    return clamp(b);
  },

  // Diceborn: dönen d20, düz gölgeli

  // Sirius: üç telefon, ekranlarda üç uygulama simgesi
  sirius(x, y, t, W, H) {
    const cx = [W * 0.22, W * 0.5, W * 0.78], cy = H * 0.54;
    let b = 0.06 + 0.06 * (y / H);
    for (let k = 0; k < 3; k++) {
      const py = cy + (k === 1 ? -H * 0.06 : 0) + Math.sin(t * 1.2 + k * 2) * 2;
      const px = x - cx[k], qy = y - py;
      const dB = sdBox(px, qy, W * 0.115, H * 0.36, 6);
      if (dB > 0) { b += 0.15 * Math.exp(-dB / 6) * 0.6; continue; }
      if (dB > -2) return 0.9;
      const dS = sdBox(px, qy, W * 0.1, H * 0.32, 4);
      if (dS > 0) return 0.1;
      // ekran: üstten akan ışık
      let s = 0.28 + 0.22 * (1 - (qy / (H * 0.32) + 1) / 2) + 0.18 * Math.exp(-(((qy - Math.sin(t * 0.8 + k) * H * 0.25) / 10) ** 2));
      const ix = px, iy = qy + H * 0.04;
      if (k === 0) { // Loopy: konum iğnesi
        const dc = Math.hypot(ix, iy + 6) - 7;
        const tri = Math.abs(ix) < (iy + 2) * -0.0 + (8 - Math.max(0, iy + 2) * 0.75) && iy > -4 && iy < 9;
        if (Math.hypot(ix, iy + 6) < 3) s = 0.15; else if (dc < 0 || tri) s = 0.95;
      } else if (k === 1) { // Naraa: yapay zekâ yıldızı
        const a = Math.abs(ix), c = Math.abs(iy);
        if (a * c < 10 && a + c < 13) s = 0.97;
      } else { // Twins Aquaristic: balık
        const e = (ix / 9) ** 2 + (iy / 5.5) ** 2;
        if (e < 1 || (ix > 6 && ix < 13 && Math.abs(iy) < (ix - 6) * 0.9)) s = 0.95;
        if (Math.hypot(ix + 4, iy + 1) < 1.3) s = 0.15;
        if (Math.hypot(ix - 2, iy - 14 + ((t * 8) % 30)) < 1.6) s = 0.8;
      }
      return clamp(s);
    }
    return clamp(b);
  },

  // UrlShortener: uzun link kısalır, zincir halkaları
  url(x, y, t, W, H) {
    const u = x - W / 2, v = y - H / 2;
    const ph = (Math.sin(t * 0.9) + 1) / 2;
    const gap = 8 + ph * 10;
    const rot = (px, py) => [(px + py) * 0.7071, (py - px) * 0.7071];
    const [ax, ay] = rot(u + gap, v);
    const [bx, by] = rot(u - gap, v);
    const ring = (px, py) => Math.abs(sdBox(px, py, 22, 11, 11)) - 3.2;
    const d1 = ring(ax, ay), d2 = ring(bx, by);
    const d = Math.min(d1, d2);
    let b = 0.05 + 0.05 * Math.sin(x * 0.05 + t);
    // arka planda akan uzun URL çizgileri
    const row = Math.floor(y / 6);
    if (y % 6 < 2) { const len = 0.3 + 0.6 * hash(row, 3); const xs = ((x / W + t * 0.08 * (1 + hash(row, 7))) % 1); if (xs < len * (1 - ph * 0.7)) b = 0.22; }
    if (d < 0) { const lx = d1 < d2 ? ax : bx; b = 0.55 + 0.4 * sm(-3.2, 0, -Math.abs(d + 1.6)) * (lx > 0 ? 1 : 0.8); }
    else if (d < 3) b = Math.max(b, 0.12 * (1 - d / 3));
    return clamp(b);
  },
};

/**
 * Bir canvas'ı dither sahnesine bağlar. Görünürken ve üzerine gelinince canlanır.
 */
export function mountDither(canvas, reduced) {
  const scene = canvas.dataset.scene;
  const W = 168, H = scene === 'doable' ? 120 : 104;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, H);
  const buf = new Float32Array(W * H);
  const host = canvas.closest('.work') || canvas;
  let hot = false, visible = false, raf = 0, t0 = performance.now(), last = 0;
  const clock = scene === 'doable' ? document.getElementById('doable-clock') : null;

  const render = (t) => {
    const pal = hot ? PALS.acid : PALS.mono;
    {
      let arg = t;
      if (scene === 'doable') {
        const now = new Date();
        const real = now.getHours() + now.getMinutes() / 60;
        arg = hot ? (real + t * 1.6) % 24 : real;
        if (clock) {
          const hh = Math.floor(arg), mm = Math.floor((arg - hh) * 60);
          clock.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
        }
      }
      const f = SCENES[scene];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) buf[y * W + x] = f(x, y, arg, W, H);
    }
    const d = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = buf[y * W + x] * 3;
      const lo = Math.min(2, Math.floor(v));
      const c = v - lo > BAYER[y & 7][x & 7] ? lo + 1 : lo;
      const p = pal[c], k = (y * W + x) * 4;
      d[k] = p[0]; d[k + 1] = p[1]; d[k + 2] = p[2]; d[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  };

  const loop = (now) => {
    if (!visible) return;
    if (now - last > 1000 / 24) { last = now; render((now - t0) / 1000); }
    if (hot || scene !== 'doable') raf = requestAnimationFrame(loop);
  };
  const kick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };

  render(0);
  if (reduced) return;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }, { rootMargin: '80px' }).observe(canvas);
  host.addEventListener('pointerenter', () => { hot = true; t0 = performance.now(); kick(); });
  host.addEventListener('pointerleave', () => { hot = false; last = 0; kick(); render((performance.now() - t0) / 1000); });
  if (scene === 'doable') setInterval(() => { if (visible && !hot) render(0); }, 30000);
}
