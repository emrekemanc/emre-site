// Çekiçli genç cüce: ekranın altında yürür, imleci takip eder, yaklaşınca vurur,
// arada çalıya saklanıp pusu kurar. Yerinden kıpırdamayan fareye üç kez vurur, sonra
// örste kendi imlecini döver. Fare yokken kamp ateşi yakıp kahve içer.
// Hızlı kaydırma onu havalandırır ya da yere yapıştırır.
// Tuval tıklamaları hiç yakalamaz; cüceye tıklama belge üzerinden hesaplanır.
const W = 84, H = 60, GROUND = 58, CX = 38;
const X0 = CX - 9;                              // gövdenin sol kenarı
const PIVOT = [X0 + 14, GROUND - 11];           // çekici salladığı omuz
const REACH = 23;                               // çekicin yetiştiği uzaklık

const PAL = {
  g: '#9aa3a8', G: '#666f75', l: '#d5dbdd',  // miğfer
  a: '#cdf24f', A: '#8fae26',                // asit yeşili
  s: '#e0a37e', S: '#b97a58', k: '#14110f',  // ten, göz
  h: '#4a2f20', o: '#6e452b', O: '#573520', y: '#87583a',  // saç, kısa sakal
  t: '#4b7a92', T: '#33586b', w: '#efeee6',  // kot ceket, tişört
  b: '#7a4f2c', B: '#4b2f1a', p: '#c9a55a',  // kemer, çizme, gözlük
  r: '#a63d2f', R: '#7c2b21', c: '#efe3cb',  // battaniye
  v: '#5d7a22', V: '#3f5517', e: '#8fae26',  // çalı
  f: '#ff8a3d', F: '#ffd166',                // ateş
};

// Sağa bakan gövde, 20x23; yüz, bacaklar ve çekiç ayrı çizilir
const BODY = [
  '.......llgg.........',
  '.....lgggggGG.......',
  '....lggggggggG......',
  '...lgggggggggGG.....',
  '...ggggggggggGG.....',
  '...AaaaaaaaaaaaA....',
  '...hhssssssssss.....',
  '...hhssssssssss.....',
  '...hhSssssssssss....',
  '...hhSsssssssssS....',
  '...oosssssssss......',
  '...oooossssssoo.....',
  '....ooooSSSSoo......',
  '..TtoooooyyyooT.....',
  '.TttTooooooooTtT....',
  '.TtttTooooowwTtT....',
  '.TttttTowwwwwTtT....',
  '.TttttTwwwwwwTtT....',
  '.TttttTwwwwwwTtT....',
  '..BbbbbbbbaabbbB....',
  '..TttttTTTTTTtT.....',
  '..TTTttttttttTT.....',
  '...TTTTTTTTTTT......',
];
const BUSH = [
  '......e......ee.....e.......',
  '...e.evv..e.evve...eve..e...',
  '..evvvvvveevvvvveevvvvvev...',
  '.evvVvvvvvvvVvvvvvvvVvvvve..',
  'evvvvvevvVvvvvvevvvvvvevvve.',
  'vvVvvvvvvvvvVvvvvvVvvvvvVvve',
  'vvvvVvvevvvvvvvVvvvvevvvvvvv',
  'VvvvvvvvvVvvvevvvvvvvvVvvvvV',
  '.VvvVvvvvvvVvvvvVvvvvvvvVvV.',
  '.VVvvvVVvvvvvVVvvvVVvvvvVVV.',
  '..VVVVVVVVVVVVVVVVVVVVVVVV..',
];
const ANVIL = [
  '.GgggggggggggggG',
  'GgllllllllllllgG',
  '.GGggggggggggGG.',
  '....GgggggGG....',
  '.....GgggGG.....',
  '.....GgggGG.....',
  '....GgggggGG....',
  '..GGggggggggGG..',
  '..BbbbbbbbbbbB..',
  '..BbbbBbbbbBbB..',
  '..BbbbbbbbbbbB..',
];
const ARROW = ['a.......', 'aa......', 'aaa.....', 'aaaa....', 'aaaaa...', 'aaaaaa..', 'aaaaaaa.', 'aaaaa...', 'aa.aaa..', 'a...aa..'];
// Demir, vuruldukça imlece benzer ve soğur
const IRON = [
  ['FFFFFFFFFF', 'FFFFFFFFFF', 'ffffffffff'],
  ['..FFFFFFFF', 'FFFFFFFFFF', 'ffffffffff'],
  ['....fFFff.', '.ffFFFFFff', 'ffffffffff'],
  ['....rfff..', '..rfffffrr', 'rrffffffrr'],
];
const FLAME = [
  ['...f....', '...ff...', '..fff.f.', '.fffff..', '.ffFfff.', 'ffFFFff.', 'ffFFFFff', '.fFFFFf.'],
  ['....f...', '..f.ff..', '..ffff..', '.fffff..', '.fffFff.', '.ffFFfff', 'ffFFFFff', '.fFFFFf.'],
  ['.....f..', '...ff...', '.f.fff..', '..fffff.', '.ffFfff.', 'fffFFff.', 'ffFFFFff', '.fFFFFf.'],
];

export function drawPet(ctx, { mode = 'stand', step = 0, walking = false, bob = 0, blink = false, swing = null, tick = 0, fire = 1, sip = false, iron = 0, proud = false } = {}) {
  ctx.clearRect(0, 0, W, H);
  const px = (c, x, j, w = 1, h = 1) => { ctx.fillStyle = PAL[c]; ctx.fillRect(Math.round(x), Math.round(j), w, h); };
  const grid = (rows, x, j) => rows.forEach((row, b) => [...row].forEach((ch, a) => { if (ch !== '.') px(ch, x + a, j + b); }));
  const camp = mode === 'camp', hide = mode === 'ambush';
  const top = GROUND - 26 + bob + (camp ? 5 : hide ? 4 : 0);

  // Çekiç: elden açı kadar dönen sap ve baş
  const hammer = (hx, hy, deg) => {
    const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a);
    for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) {
      const u = i * dx + j * dy, v = -i * dy + j * dx;
      let c = null;
      if (u >= 10 && u < 16 && Math.abs(v) <= 5) c = Math.abs(v) > 4 ? 'l' : u > 14 ? 'l' : u < 11.2 ? 'G' : Math.abs(v) < 1 ? 'a' : 'g';
      else if (u >= -4 && u < 10 && Math.abs(v) < 1) c = u < -2 ? 'B' : 'b';
      if (c) px(c, hx + i, hy + j);
    }
  };
  const face = () => {
    for (const gx of [8, 12]) { // ince yuvarlak gözlük
      px('p', X0 + gx, top + 7, 3, 1); px('p', X0 + gx, top + 9, 3, 1); px('p', X0 + gx, top + 8); px('p', X0 + gx + 2, top + 8);
      px(blink ? 'S' : 'k', X0 + gx + 1, top + 8);
    }
    px('p', X0 + 11, top + 8);
    // Azimli kaşlar: içe doğru çatık
    px('h', X0 + 7, top + 6, 3, 1); px('h', X0 + 10, top + 7); px('h', X0 + 13, top + 6, 2, 1); px('h', X0 + 12, top + 7);
  };

  if (camp) {
    // Ateşin ışığı
    const fx = X0 + 35, big = fire > 0.6;
    if (fire > 0.2) [[17, 0.06], [12, 0.08], [7, 0.1]].forEach(([r, al]) => {
      ctx.globalAlpha = al * fire; r += tick % 2;
      for (let j = -r; j <= 0; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); px('f', fx - w, GROUND - 4 + j, w * 2, 1); }
      ctx.globalAlpha = 1;
    });
    hammer(X0 + 2, top + 15, -14);
    grid(BODY.slice(0, 13), X0, top); face();
    // Battaniye: omuzdan yere açılır
    for (let j = 0; j <= GROUND - top - 13; j++) {
      const l = X0 + 2 - Math.min(5, Math.round(j * 0.7)), w = 13 + Math.min(12, Math.round(j * 1.5));
      px(j === 3 ? 'c' : j === 4 ? 'a' : j === 8 ? 'c' : 'r', l, top + 13 + j, w, 1); px('R', l, top + 13 + j, 2, 1); px('R', l + w - 1, top + 13 + j);
    }
    px('R', X0 + 10, top + 14, 1, GROUND - top - 14);
    px('s', X0, top + 14, 3, 3); // çekice sarılan el
    // Kahve
    const my = sip ? top + 10 : top + 15, mx = sip ? X0 + 14 : X0 + 16;
    px('w', mx, my, 5, 5); px('a', mx, my + 2, 5, 1); px('w', mx + 5, my + 1); px('w', mx + 5, my + 3); px('B', mx + 1, my, 3, 1);
    px('s', mx - 2, my + 2, 3, 3);
    if (!sip) { ctx.globalAlpha = 0.55; for (let i = 0; i < 3; i++) px('w', mx + 2 + ((tick + i) % 4 < 2 ? 0 : 1), my - 2 - i * 2); ctx.globalAlpha = 1; }
    // Ateş ve odunlar
    if (fire > 0.15) { const fl = FLAME[tick % 3], cut = big ? 0 : 4; grid(fl.slice(cut), fx - 4, GROUND - 11 + cut); }
    px('b', fx - 7, GROUND - 3, 14, 2); px('B', fx - 5, GROUND - 1, 11, 1); px('y', fx - 7, GROUND - 3, 2, 2); px('B', fx + 5, GROUND - 3, 2, 2);
    if (big) for (let i = 0; i < 3; i++) { const q = (tick * 0.09 + i / 3) % 1; px(i % 2 ? 'F' : 'f', fx - 3 + i * 3 + Math.sin(tick * 0.5 + i) * 2, GROUND - 12 - q * 16); }
    return;
  }

  const deg = swing === null ? -38 : swing, rad = deg * Math.PI / 180;
  const hand = [PIVOT[0] + Math.sin(rad) * 3, top + 15 - Math.cos(rad) * 3];
  if (swing === null && !hide) hammer(X0 + 4, top + 14, deg); // omuzda taşır
  if (mode === 'forge') {
    grid(ANVIL, X0 + 22, GROUND - 11);
    if (!proud) grid(IRON[iron], X0 + 25, GROUND - 14);
  }

  if (!hide) {
    const f = walking ? Math.sin(step) : 0, g = walking ? Math.cos(step) : 0;
    const leg = (lx, s, up, c) => { const q = GROUND - 4 - Math.max(0, up) * 2; px(c, lx + s * 3, q - 1, 5, 3); px('B', lx + s * 3, q + 2, 6, 2); };
    leg(X0 + 9, -f, -g, 'B'); leg(X0 + 3, f, g, 'b');
  }
  grid(BODY.slice(0, hide ? 20 : 23), X0, top); face();
  if (hide) {
    grid(['..e...', '.eve.e', '..vve.'], X0 + 5, top - 2); // miğferdeki yaprak
    grid(BUSH, X0 - 4, GROUND - 11 + (walking ? Math.round(step) % 2 : 0));
    return;
  }
  if (swing !== null) {
    hammer(...hand, deg);
    px('T', X0 + 8, top + 14, 4, 4); px('t', (X0 + 9 + hand[0]) / 2, (top + 14 + hand[1]) / 2, 4, 4);
    px('s', hand[0] - 1, hand[1] - 1, 3, 3);
  } else { px('T', X0 + 3, top + 15, 4, 5); px('s', X0 + 4, top + 13, 3, 3); }
  if (proud) { // bitirdiği imleci havaya kaldırır
    px('T', X0 + 14, top + 13, 4, 4); px('t', X0 + 17, top + 9, 4, 5); px('s', X0 + 18, top + 6, 3, 3);
    grid(ARROW, X0 + 17, top - 5);
    if (tick % 4 < 2) { px('w', X0 + 27, top - 6); px('w', X0 + 14, top - 3); } else { px('w', X0 + 26, top + 3); px('w', X0 + 15, top - 7); }
  }
}

export function mountPet({ reduced }) {
  const cv = document.createElement('canvas');
  cv.className = 'pet'; cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const ctx = cv.getContext('2d');
  if (reduced) { drawPet(ctx, {}); return; } // köşede sakince durur

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const S = () => cv.clientWidth / W;
  // x: gövdenin ortası (ekran pikseli)
  let x = 60, target = 60, v = 0, dir = 1, y = 0, vy = 0, step = 0, duck = 0, fire = 0;
  let last = performance.now(), active = last, fy = scrollY, sig = '', camping = false, forging = 0, blows = 0;
  // Kaydırma hızı, ezilme (yay) ve öne-arkaya yatma (yay)
  let sv = 0, floating = false, q = 0, qv = 0, pressed = 0, lean = 0, lv = 0;
  // Farenin beklediği yer ve orada kaç vuruş yediği
  let ax = -99, ay = -99, tries = 0;
  let swingAt = -1e9, wind = 0.1, hit = true;
  let mx = -1, my = -1, moved = -1e9, left = last, nextHit = 0, nextHop = 0;
  let ambush = 0, nextAmbush = last + 9000;
  const sparks = [];
  const clampX = (n) => { const m = 16 * S(); return Math.max(m, Math.min(innerWidth - m, n)); };
  const wake = () => { active = performance.now(); };
  const dust = (n, now, at = CX) => { for (let i = 0; i < n; i++) sparks.push({ x: at + rnd(-10, 10), y: GROUND - 2, vx: rnd(-50, 50), vy: rnd(-45, -12), t: now, c: i % 2 ? PAL.G : PAL.g }); };
  const strike = (now, w) => { swingAt = now; wind = w; hit = false; nextHit = now + rnd(1000, 1600); };

  // Uzaktaki imlecin tam altına değil, yanına gelir
  const follow = () => { const d = mx - x; if (Math.abs(d) > 45 * S()) target = clampX(mx - Math.sign(d) * 34 * S()); };
  if (fine) {
    addEventListener('pointermove', (e) => {
      if (mx >= 0 && Math.hypot(e.clientX - mx, e.clientY - my) < 3) return; // titreme ya da sahte olay
      mx = e.clientX; my = e.clientY;
      if (Math.hypot(mx - ax, my - ay) > 24) { ax = mx; ay = my; tries = 0; } else if (tries >= 3) return;
      wake(); moved = performance.now();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { mx = -1; left = performance.now(); });
  }
  addEventListener('scroll', () => {
    wake();
    if (!fine) { const max = document.documentElement.scrollHeight - innerHeight; target = clampX((max > 0 ? scrollY / max : 0) * innerWidth); }
  }, { passive: true });
  addEventListener('resize', () => { target = clampX(target); x = clampX(x); });
  addEventListener('pointerdown', (e) => {
    wake();
    const s = S();
    if (Math.abs(e.clientX - x) < 13 * s && innerHeight - e.clientY < 30 * s && !e.target.closest('a, button')) { ambush = 0; target = x; strike(performance.now(), 0.2); }
  }, { passive: true });

  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000), s = S(); last = now;
    const len = wind + 0.5; let sw = (now - swingAt) / 1000, swinging = sw < len;

    // Araba gibi: sayfa hızla aşağı akınca ağırlıksız kalıp havada asılır,
    // hızla yukarı çıkınca yere yapışır; durunca düşer ya da yaylanır
    const raw = Math.max(-6000, Math.min(6000, (scrollY - fy) / Math.max(dt, 0.008))); fy = scrollY;
    sv += (raw - sv) * Math.min(1, dt * 14);
    if (!floating && sv > 1100) { floating = true; ambush = 0; swingAt = -1e9; sw = 1e9; swinging = false; }
    if (floating && sv < 450) { floating = false; vy = Math.min(vy, 0); }
    const press = sv < -900 && y < 1 ? Math.min(0.5, 0.2 + (-sv - 900) / 7000) : 0;
    if (pressed > 0.2 && !press && y === 0 && !floating) vy = 40 + pressed * 70; // baskı kalkınca seker
    pressed = press;

    const here = fine && mx >= 0, bored = here && tries >= 3;
    const fresh = here && !bored && !floating && !press && (now - moved < 2500 || tries > 0);
    const dx = mx - x, far = Math.abs(dx) / s, high = (innerHeight - my) / s; // cüce pikseli
    const level = high <= 30, hoppable = high <= 46;                          // boyu yeter / zıplarsa yeter

    // Pusu: çalıya girer, sinsice yaklaşır, fare menzile girince fırlar
    if (!ambush && fresh && !swinging && y === 0 && now > nextAmbush && !hoppable && far < 200) ambush = now;
    if (ambush && (now - ambush > 9000 || !here || (hoppable && far > 60))) { ambush = 0; nextAmbush = now + rnd(16000, 30000); }

    if (fresh && !swinging && y === 0) {
      if (hoppable && far <= (ambush ? 46 : 24)) {
        if (Math.abs(dx) > 3 * s) dir = Math.sign(dx);
        target = ambush ? clampX(mx - dir * 14 * s) : x;
        const before = swingAt;
        // Aynı hizadaysa hemen vurur, biraz yukarıdaysa zıplayıp vurur
        if (ambush) { ambush = 0; nextAmbush = now + rnd(16000, 30000); vy = 95; strike(now, 0.14); nextHop = now + rnd(2600, 4200); }
        else if (level && now > nextHit) strike(now, 0.08);
        else if (!level && now > nextHop) { vy = 112; strike(now, 0.17); nextHop = now + rnd(2600, 4200); }
        if (swingAt !== before) tries++;
      } else if (hoppable && far < 220 && !ambush) target = clampX(mx - Math.sign(dx) * 14 * s);
      else if (ambush) { if (far > 44) target = clampX(mx - Math.sign(dx) * 40 * s); else target = x; }
      else follow();
      sw = (now - swingAt) / 1000; swinging = sw < wind + 0.5;
    }

    // Fare yoksa kamp kurar; dokunmatikte yalnızca sayfanın sonunda
    const atEnd = innerHeight + scrollY > document.documentElement.scrollHeight - 40;
    const steady = y === 0 && !press && !floating;
    const quiet = steady && !(fresh && tries > 0) && (bored ? now - swingAt > 1100 : fine ? now - active > 6000 || (mx < 0 && now - left > 2500 && now - active > 2500) : atEnd && now - active > 1500);
    const d = target - x, free = !swinging || y > 0;
    const settle = quiet && !swinging && Math.abs(v) < 5 && (bored || Math.abs(d) < 4 || !fine);
    camping = settle && !bored;
    if (settle && bored) { if (!forging) { forging = now; blows = 0; } } else if (forging) { forging = 0; dust(6, now, X0 + 30); }
    if (settle) { ambush = 0; target = x; dir = x > innerWidth - 60 * s ? -1 : 1; }
    fire = Math.max(0, Math.min(1, fire + (camping ? dt : -dt * 4)));

    const top = ambush ? 55 : hoppable && fresh ? 430 : 260;
    const want = !free || camping || Math.abs(d) < 3 ? 0 : Math.sign(d) * Math.min(top, 40 + Math.abs(d) * 2.4);
    v += (want - v) * Math.min(1, dt * 10);
    if (Math.abs(v) < 4 && !want) v = 0;
    x = clampX(x + v * dt);
    const walking = Math.abs(v) > 12;
    if (walking) { if (!swinging) dir = v > 0 ? 1 : -1; step += Math.abs(v) * dt * 0.13 / (s / 2.5); }
    if (floating) {
      const goal = Math.min(20, 9 + (sv - 450) / 220) + Math.sin(now / 90) * 0.8;
      vy = (goal - y) * 7; y += vy * dt;
    } else if (vy || y > 0) {
      y += vy * dt; vy -= 420 * dt;
      if (y <= 0) { qv += Math.min(150, -vy) * 0.045; if (vy < -85) dust(8, now); y = 0; vy = 0; }
    }
    // Yaylar: ezilme ve yatma
    qv += ((press - q) * 320 - qv * 15) * dt; q = Math.max(-0.22, Math.min(0.55, q + qv * dt));
    lv += ((Math.max(-0.22, Math.min(0.22, (v - want) * 0.0011)) - lean) * 260 - lv * 13) * dt; lean += lv * dt;

    let swing = null;
    if (swinging) {
      const a = sw - wind;
      swing = a < 0 ? -38 - (sw / wind) * 40 : a < 0.1 ? -78 + (a / 0.1) * 183 : a < 0.3 ? 105 : 105 - ((a - 0.3) / 0.2) * 143;
      // Çekiç fareye değerse kıvılcım orada, değmezse yerde çıkar; havada boşa sallar
      const hx = CX + dir * (mx - x) / s, hy = GROUND - (innerHeight - my) / s + y;
      const caught = here && Math.hypot(hx - PIVOT[0], hy - PIVOT[1]) < REACH;
      if (a > (caught ? 0.05 : 0.09) && !hit) {
        hit = true;
        if (caught || y === 0) for (let i = 0; i < 9; i++) sparks.push({ x: caught ? hx : PIVOT[0] + 18, y: caught ? hy : GROUND - 2, vx: rnd(-36, 24), vy: rnd(-90, -30), t: now });
      }
    }
    // Demir dövme: sekiz vuruş, sonra bitirdiği imleci gösterir
    let iron = 0, proud = false;
    if (forging) {
      const f = ((now - forging) / 1000) % 9.2, n = Math.floor(f / 0.8), k = f - n * 0.8;
      if (n < 8) {
        swing = k < 0.4 ? 66 - (k / 0.4) * 130 : k < 0.52 ? -64 : k < 0.6 ? -64 + ((k - 0.52) / 0.08) * 130 : 66;
        const id = Math.floor((now - forging) / 9200) * 8 + n + 1;
        if (k > 0.6 && blows < id) { blows = id; for (let i = 0; i < 7; i++) sparks.push({ x: X0 + 30, y: GROUND - 14, vx: rnd(-40, 45), vy: rnd(-80, -25), t: now, c: i % 2 ? PAL.F : PAL.f }); }
        iron = Math.min(3, Math.floor((n + (k > 0.6 ? 1 : 0)) / 2));
      } else proud = true;
    }
    if (floating) swing = 8; // çekice tutunup asılır
    const tick = camping || proud ? Math.floor(now / 130) : 0;
    const o = {
      mode: camping ? 'camp' : forging ? 'forge' : ambush ? 'ambush' : 'stand', iron, proud, walking: walking || floating, swing: swing === null ? null : Math.round(swing),
      step: floating ? Math.round(now / 70) / 2 : walking ? Math.round(step * 3) / 3 : 0, tick, fire: Math.round(fire * 5) / 5, sip: camping && now % 6500 < 1500,
      bob: walking ? -Math.round(Math.abs(Math.sin(step))) : Math.round((Math.sin(now / (camping ? 900 : 500)) + 1) / 2),
      blink: now % 3700 < 130 || q > 0.14 || (proud && tick % 8 < 5),
    };
    const next = JSON.stringify(o);
    if (next !== sig || sparks.length) {
      sig = next; drawPet(ctx, o);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]; p.vy += 240 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (now - p.t > 500 || p.y > H) { sparks.splice(i, 1); if (!sparks.length) sig = ''; continue; }
        ctx.fillStyle = p.c || (i % 3 ? PAL.a : PAL.w); ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
    }
    // Dokunmatikte okurken yazıyı kapatmasın: durunca aşağı iner, miğferi görünür
    const low = !fine && !walking && !swinging && !camping && y === 0 && now - active > 900 ? 18 * s : 0;
    duck += (low - duck) * Math.min(1, dt * 10);
    cv.style.transform = `translate3d(${Math.round(x - CX * s)}px,${Math.round(duck - y * s)}px,0) skewX(${(-lean).toFixed(3)}rad) scale(${(dir * (1 + q * 0.6)).toFixed(3)},${(1 - q).toFixed(3)})`;
    cv.dataset.mode = floating ? 'float' : press ? 'press' : o.mode;
  };
  requestAnimationFrame(frame);
}
