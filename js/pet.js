// Çekiçli cüce: ekranın altında yürür, imleci (dokunmatikte kaydırmayı) takip eder.
// Tuval tıklamaları hiç yakalamaz; cüceye tıklama belge üzerinden hesaplanır.
const W = 44, H = 40, GROUND = 38, CX = 22;

const PAL = {
  g: '#9aa3a8', G: '#666f75', l: '#d5dbdd',  // miğfer
  a: '#cdf24f', A: '#8fae26',                // asit yeşili
  s: '#e0a37e', S: '#b97a58', k: '#14110f',  // ten, göz
  o: '#d9692b', O: '#a8481a', y: '#f0914a',  // sakal
  t: '#3f6b7d', T: '#2b4c5a',                // gömlek
  b: '#7a4f2c', B: '#4b2f1a', w: '#efeee6',  // kemer, çizme
};

// Sağa bakan gövde, 20x25; bacaklar ve çekiç ayrı çizilir
const BODY = [
  '.......llgg.........',
  '.....lgggggGG.......',
  '....lggggggggG......',
  '...lgggggggggGG.....',
  '...ggggggggggGG.....',
  '...AaaaaaaaaaaaA....',
  '...GSssssssssss.....',
  '...ossssskssksss....',
  '...osssssksskssss...',
  '...oossssssssssss...',
  '...oooyyyyyyysss....',
  '...oooooyyyyyyyo....',
  '..TOoooooSSSooyo....',
  '.TtOoooooooooyyo....',
  '.TttOooooooooyoo....',
  '.TttOoooooooooyo....',
  '.TtttOooooooooo.....',
  '.TttttOoooooooo.....',
  '..TttttOoooooot.....',
  '..BbbbbbOoaaobb.....',
  '..TttttttOoooTt.....',
  '..TtttttttOottt.....',
  '...TTttttttttT......',
];

export function drawPet(ctx, { step = 0, walking = false, bob = 0, blink = false, sleep = false, swing = null, y = 0 } = {}) {
  ctx.clearRect(0, 0, W, H);
  const px = (c, x, j, w = 1, h = 1) => { ctx.fillStyle = PAL[c]; ctx.fillRect(Math.round(x), Math.round(j), w, h); };
  const x0 = CX - 9, sit = sleep ? 3 : 0, top = GROUND - 26 + bob + sit - y;

  // Çekiç: elden (0,0) açı kadar dönen sap ve baş
  const hammer = (hx, hy, deg) => {
    const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a);
    for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) {
      const u = i * dx + j * dy, v = -i * dy + j * dx; // u: sap boyunca
      let c = null;
      if (u >= 10 && u < 16 && Math.abs(v) <= 5) c = Math.abs(v) > 4 ? 'l' : u > 14 ? 'l' : u < 11.2 ? 'G' : Math.abs(v) < 1 ? 'a' : 'g';
      else if (u >= -4 && u < 10 && Math.abs(v) < 1) c = u < -2 ? 'B' : 'b';
      if (c) px(c, hx + i, hy + j);
    }
  };
  const deg = swing === null ? (sleep ? 0 : -38) : swing;
  const hand = sleep ? [x0 + 18, GROUND - 13] : swing === null ? [x0 + 13, top + 18] : [x0 + 14 + Math.sin(deg * Math.PI / 180) * 3, top + 15 - Math.cos(deg * Math.PI / 180) * 3];
  // Omuzda taşırken çekiç gövdenin arkasında kalır
  if (swing === null && !sleep) hammer(x0 + 4, top + 14, deg);

  // Bacaklar
  const f = walking ? Math.sin(step) : 0, g = walking ? Math.cos(step) : 0;
  const leg = (lx, s, up, c) => { const q = GROUND - 4 - Math.max(0, up) * 2 - y; px(c, lx + s * 3, q - 1, 5, 3); px('B', lx + s * 3, q + 2, 6, 2); };
  if (sleep) { px('b', x0 + 5, GROUND - 3, 6, 3); px('b', x0 + 11, GROUND - 3, 6, 3); px('B', x0 + 15, GROUND - 5, 3, 5); }
  else { leg(x0 + 9, -f, -g, 'B'); leg(x0 + 3, f, g, 'b'); }

  BODY.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') px(ch, x0 + i, top + j); }));
  if (blink || sleep) { px('s', x0 + 9, top + 7, 1, 2); px('s', x0 + 12, top + 7, 1, 2); px('S', x0 + 9, top + 8); px('S', x0 + 12, top + 8); }

  if (swing !== null || sleep) hammer(...hand, deg);
  // Kol ve el
  if (swing !== null) { px('t', x0 + 8, top + 14, 4, 4); px('t', (x0 + 9 + hand[0]) / 2, (top + 14 + hand[1]) / 2, 4, 4); }
  if (sleep) px('t', x0 + 13, GROUND - 13, 4, 4);
  if (swing !== null || sleep) px('s', hand[0] - 1, hand[1] - 1, 3, 3);
  else { px('t', x0 + 3, top + 15, 4, 5); px('s', x0 + 4, top + 13, 3, 3); }
}

export function mountPet({ reduced }) {
  const cv = document.createElement('canvas');
  cv.className = 'pet'; cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const ctx = cv.getContext('2d');
  if (reduced) { drawPet(ctx, {}); return; } // köşede sakince durur

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const scale = () => cv.clientWidth / W;
  let x = 24, target = 24, v = 0, dir = 1, y = 0, vy = 0, step = 0;
  let duck = 0, last = performance.now(), active = last, swingAt = -1e9, hit = false, sy = scrollY, sig = '';
  const sparks = [];
  const clampX = (n) => Math.max(4, Math.min(innerWidth - cv.clientWidth - 4, n));
  const wake = () => { active = performance.now(); };

  // İmlecin tam altına değil, yanına gelir
  const follow = (cx) => { const w = cv.clientWidth, mid = x + w / 2; if (Math.abs(cx - mid) > w * 0.9) target = clampX(cx - w / 2 - Math.sign(cx - mid) * w * 0.7); };
  if (fine) addEventListener('pointermove', (e) => { wake(); follow(e.clientX); }, { passive: true });
  addEventListener('scroll', () => {
    const d = scrollY - sy; sy = scrollY; wake();
    if (!fine) { const max = document.documentElement.scrollHeight - innerHeight; target = clampX((max > 0 ? scrollY / max : 0) * innerWidth); }
    if (Math.abs(d) > 60 && y === 0) vy = 95; // hızlı kaydırınca zıplar
  }, { passive: true });
  addEventListener('resize', () => { target = clampX(target); x = clampX(x); });
  addEventListener('pointerdown', (e) => {
    wake();
    const r = cv.getBoundingClientRect(), p = r.width * 0.18;
    if (e.clientX > r.left + p && e.clientX < r.right - p && e.clientY > r.top + p && !e.target.closest('a, button, [role="slider"]')) { swingAt = performance.now(); hit = false; target = x; }
  }, { passive: true });

  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const sw = (now - swingAt) / 1000, swinging = sw < 0.75;
    // Hedefe yumuşak hızlanıp yavaşlayarak yürür
    const d = target - x, want = swinging || Math.abs(d) < 3 ? 0 : Math.sign(d) * Math.min(260, 40 + Math.abs(d) * 1.8);
    v += (want - v) * Math.min(1, dt * 9);
    if (Math.abs(v) < 4 && !want) v = 0;
    x = clampX(x + v * dt);
    const walking = Math.abs(v) > 12;
    if (walking) { dir = v > 0 ? 1 : -1; step += Math.abs(v) * dt * 0.13 / (scale() / 2.5); }
    if (vy || y > 0) { y += vy * dt; vy -= 420 * dt; if (y <= 0) { y = 0; vy = 0; } }
    const sleep = !walking && !swinging && y === 0 && now - active > 14000;

    let swing = null;
    if (swinging) {
      swing = sw < 0.22 ? -38 - (sw / 0.22) * 40 : sw < 0.32 ? -78 + ((sw - 0.22) / 0.1) * 183 : sw < 0.55 ? 105 : 105 - ((sw - 0.55) / 0.2) * 143;
      if (sw > 0.31 && !hit) { hit = true; for (let i = 0; i < 9; i++) sparks.push({ x: CX + 17, y: GROUND - 2, vx: (Math.random() - 0.6) * 60, vy: -30 - Math.random() * 60, t: now }); }
    }
    const lift = Math.min(8, Math.round(y));
    const o = {
      walking, step: Math.round(step * 3) / 3, y: lift, sleep, swing: swing === null ? null : Math.round(swing),
      bob: walking ? Math.round(Math.abs(Math.sin(step))) * -1 : sleep ? Math.round((Math.sin(now / 900) + 1) / 2) : Math.round((Math.sin(now / 500) + 1) / 2),
      blink: now % 3700 < 130,
    };
    const next = JSON.stringify(o);
    if (next !== sig || sparks.length) {
      sig = next; drawPet(ctx, o);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]; p.vy += 240 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (now - p.t > 500 || p.y > H) { sparks.splice(i, 1); if (!sparks.length) sig = ''; continue; }
        ctx.fillStyle = i % 3 ? PAL.a : PAL.w; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
    }
    // Dokunmatikte okurken yazıyı kapatmasın: durunca aşağı iner, miğferi görünür
    const hide = !fine && !walking && !swinging && y === 0 && now - active > 900 ? cv.clientHeight * 0.6 : 0;
    duck += (hide - duck) * Math.min(1, dt * 10);
    cv.style.transform = `translate3d(${Math.round(x)}px,${Math.round(duck)}px,0) scaleX(${dir})`;
  };
  requestAnimationFrame(frame);
}
