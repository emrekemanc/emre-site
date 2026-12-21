// Piksel Emre ve yoldaşı. Hepsi elle çizilmiş ızgaralar ve dikdörtgenler.
// Tuval 30x60; CSS ile image-rendering: pixelated büyütülür.

export const PAL = {
  h: '#1b1513', H: '#3a2b23',                 // saç
  s: '#d9a079', S: '#b47c5c', l: '#e8b892',   // ten
  r: '#c48b68',                               // kulak
  b: '#2a1d17',                               // kaş
  f: '#8c7650', F: '#bfa77a', i: '#dea882', G: '#f6e2cc', // ince metal çerçeve, cam, parlama
  e: '#2a170f',                               // göz
  m: '#bf7365', n: '#ab7a5e',                 // dudak, sakal gölgesi
  k: '#141414', I: '#3b2b25',                 // siyah, ten üstü mürekkep
  j: '#3f7189', J: '#2b5165', K: '#6198b0', u: '#c9b48a', // kot ceket
  t: '#e1ebe4', T: '#b4c3bb',                 // tişört
  p: '#2b2c31', P: '#1b1c20',                 // pantolon
  q: '#efebe3', Q: '#a9a397',                 // ayakkabı
  w: '#fbfaf5', W: '#cfd3c9', g: '#5b6058', d: '#0c0d0b',
  a: '#cdf24f', A: '#7f9e1c',                 // asit yeşil
  c: '#4a2c18', C: '#8a5a34', z: '#d9eef2', Z: '#a9c9cf', // kahve, buz
  o: '#ff8a3d', y: '#ffd166', R: '#e0503a', v: '#9b7bff', V: '#d6c8ff',
  B: '#c0662b', N: '#8a4a1f', M: '#7d838a', D: '#454a50', x: '#6b4a2a',
  '1': '#26366e', '2': '#6b4fc4', '3': '#ff8a5c', '5': '#17221a',
};

// Kafa: 16x19, (7,0)'a oturur. Yuvarlak ince tel gözlük, kısa koyu saç, hafif sakal gölgesi.
const HEAD = [
  '.....hhhhhh.....',
  '...hhhhhHhhhh...',
  '..hhhHHHhhhhhh..',
  '.hhhhhhhhhhhHhh.',
  '.hhsssshhsssshh.',
  '.hssssssssssssh.',
  '.hsbbbssssbbbsh.',
  '.hssssssssssssh.',
  'rssfffssssfffssr',
  'rffGeifFFfGeiffr',
  'rsfieifssfieifsr',
  'rsfiiifsSfiiifsr',
  '.ssfffssSsfffss.',
  '.SsssssSSsssssS.',
  '..SsssmmmmsssS..',
  '..SnssssssssnS..',
  '...SnnssssnnS...',
  '....SSnnnnSS....',
  '......ssss......',
];

export const PROPS = {
  phone: [
    '.ddddddd.',
    'd1111111d',
    'd1w11w11d',
    'd2222222d',
    'd2222yy2d',
    'd3333yy3d',
    'd3333333d',
    'd5533555d',
    'd5555555d',
    'dWWWWWWWd',
    'dWaWWWWWd',
    'dWWWWWWWd',
    '.ddddddd.',
  ],
  laptop: [
    '.MMMMMMMMMMMM.',
    'MDDDDDDDDDDDDM',
    'MDDDDDDDDDDDDM',
    'MDDDDDaaDDDDDM',
    'MDDDDDaaDDDDDM',
    'MDDDDDDDDDDDDM',
    'MDDDDDDDDDDDDM',
    'MMMMMMMMMMMMMM',
    'WWWWWWWWWWWWWW',
  ],
  rocket: [
    '...R...',
    '..RwR..',
    '..www..',
    '.wwaww.',
    '.waaaw.',
    '.wwaww.',
    '.wwwww.',
    '.wwwww.',
    'RwwwwwR',
    'RR.w.RR',
    '..yoy..',
    '...o...',
  ],
  d20: [
    '....aa....',
    '..aaaaaa..',
    '.aaAAAAaa.',
    'aaaAaaAaaa',
    'aaAaaaaAaa',
    'aAaaaaaaAa',
    'aAAAAAAAAa',
    '.aaaaaaaa.',
    '..aaaaaa..',
    '....aa....',
  ],
};

function painter(ctx) {
  const r = (c, x, y, w = 1, h = 1) => { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, w, h); };
  const grid = (rows, ox, oy, map) => {
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        let ch = row[x];
        if (ch === '.') continue;
        if (map) ch = map(ch, x, y) ?? ch;
        if (ch === '.') continue;
        r(ch, ox + x, oy + y);
      }
    }
  };
  return { r, grid };
}

/**
 * Emre'yi çizer.
 * o.outfit: 'jacket' | 'tee'
 * o.pose:   'idle' | 'wave' | 'hold'
 * o.prop:   PROPS anahtarı (hold pozunda)
 * o.bob:    0/1 nefes
 * o.blink:  göz kırpma
 * o.wv:     el sallama fazı (-1, 0, 1)
 * o.jump:   piksel cinsinden zıplama
 */
export function drawEmre(ctx, o = {}) {
  const { outfit = 'jacket', pose = 'idle', prop = null, bob = 0, blink = false, wv = 0, jump = 0 } = o;
  ctx.clearRect(0, 0, 30, 60);
  ctx.save();
  ctx.translate(0, -Math.round(jump));
  const { r, grid } = painter(ctx);
  const d = bob;
  const tee = outfit === 'tee';

  // Bacaklar ve ayakkabılar (nefesle oynamaz)
  for (let y = 36; y < 57; y++) { r('p', 8, y, 6); r('p', 16, y, 6); r('P', 13, y); r('P', 16, y); }
  r('p', 8, 36, 14, 3); r('P', 8, 36, 14);
  r('q', 7, 57, 7); r('q', 16, 57, 7); r('Q', 7, 58, 7); r('Q', 16, 58, 7);

  // Gövde
  if (tee) {
    for (let y = 20; y < 36; y++) { r('t', 8, y + d, 14); r('T', 8, y + d); r('T', 21, y + d); }
    r('T', 8, 35 + d, 14);
  } else {
    r('j', 9, 19 + d, 12); r('t', 12, 19 + d, 6); r('K', 11, 19 + d); r('K', 18, 19 + d);
    for (let y = 20; y < 36; y++) {
      r('j', 7, y + d, 16); r('J', 7, y + d); r('J', 22, y + d);
      if (y < 34) { r('t', 11, y + d, 8); r('T', 11, y + d); r('T', 18, y + d); }
      if (y < 27) { r('K', 10, y + d); r('K', 19, y + d); }
    }
    r('J', 7, 34 + d, 16, 2); r('u', 9, 35 + d); r('u', 20, 35 + d);
    r('J', 8, 27 + d, 2); r('J', 20, 27 + d, 2); r('u', 9, 28 + d); r('u', 20, 28 + d);
  }

  const sleeve = tee ? 't' : 'j';
  const sleeveS = tee ? 'T' : 'J';

  // Sol kol (karakterin sağı, ekranda solda)
  if (pose === 'wave') {
    r(sleeve, 4, 19 + d, 4, 3);
    for (let y = 11; y < 19; y++) { r(tee ? 's' : 'j', 4 + wv, y + d, 2); if (!tee) r('J', 4 + wv, y + d); }
    r('s', 3 + wv, 7 + d, 3, 4); r('S', 3 + wv, 10 + d, 3);
  } else if (pose === 'hold') {
    armHoldLeft(r, tee, d);
  } else {
    armDown(r, 4, tee, d, false);
  }

  // Sağ kol (karakterin solu, ekranda sağda): dövmeler bu kolda
  if (pose === 'hold') armHoldRight(r, tee, d);
  else armDown(r, 23, tee, d, true);

  // Kafa
  grid(HEAD, 7, d, (ch, x, y) => {
    if (!blink) return ch;
    if (ch === 'e') return y === 9 ? 'i' : 'S';
    return ch;
  });

  // Elde tutulan nesne
  if (pose === 'hold' && prop && PROPS[prop]) {
    const g = PROPS[prop];
    const w = g[0].length, h = g.length;
    const px = Math.round(15 - w / 2), py = 31 - h + d;
    grid(g, px, py);
    // eller nesnenin önünde
    r('s', 9, 27 + d, 3, 3); r('S', 9, 29 + d, 3);
    r('s', 18, 27 + d, 3, 3); r('S', 18, 29 + d, 3);
  }
  ctx.restore();
}

function armDown(r, x, tee, d, tattoo) {
  if (tee) {
    r('t', x, 20 + d, 3, 4); r('T', x, 23 + d, 3);
    for (let y = 24; y < 35; y++) { r('s', x, y + d, 3); r('S', x + (tattoo ? 2 : 0), y + d); }
    r('s', x, 35 + d, 3, 2); r('S', x, 36 + d, 3);
    if (tattoo) tattoos(r, x, d);
  } else {
    for (let y = 20; y < 34; y++) { r('j', x, y + d, 3); r('J', x + (x > 15 ? 2 : 0), y + d); }
    r('K', x + (x > 15 ? 0 : 2), 20 + d, 1, 6);
    r('s', x, 34 + d, 3, 2); r('S', x, 35 + d, 3);
  }
}

// Pazıda 愛, bilekte yin-yang. Beyaz mürekkep yok: açık taraf ten.
function tattoos(r, x, d) {
  r('I', x + 1, 25 + d); r('I', x, 26 + d); r('I', x + 1, 26 + d); r('I', x + 1, 27 + d);
  r('I', x + 1, 31 + d); r('I', x, 32 + d); r('I', x + 1, 32 + d);
}

function armHoldLeft(r, tee, d) {
  if (tee) { r('t', 4, 20 + d, 4, 4); for (let y = 24; y < 28; y++) r('s', 4, y + d, 3); }
  else for (let y = 20; y < 29; y++) { r('j', 4, y + d, 3); r('J', 4, y + d); }
  r(tee ? 's' : 'j', 6, 26 + d, 4, 3); if (!tee) r('J', 6, 28 + d, 4);
}

function armHoldRight(r, tee, d) {
  if (tee) {
    r('t', 22, 20 + d, 4, 4);
    for (let y = 24; y < 28; y++) { r('s', 23, y + d, 3); r('S', 25, y + d); }
    r('I', 24, 25 + d); r('I', 23, 26 + d); r('I', 24, 26 + d);
  } else for (let y = 20; y < 29; y++) { r('j', 23, y + d, 3); r('J', 25, y + d); }
  r(tee ? 's' : 'j', 20, 26 + d, 4, 3); if (!tee) r('J', 20, 28 + d, 4);
}

// Navigasyondaki küçük yüz (16x16, kafanın üst kısmı)
export function drawFace(ctx) {
  const { grid } = painter(ctx);
  ctx.clearRect(0, 0, 16, 16);
  grid(HEAD.slice(1, 17), 0, 0);
}

// Sprite animasyon döngüsü: görünürken çalışır, görünmezken durur.
export function animateEmre(canvas, opts = {}, reduced = false) {
  const ctx = canvas.getContext('2d');
  const st = { t: 0, blink: 0, wave: opts.startWave || 0, jump: 0, vy: 0, visible: true, ...opts };
  // Durum saniyede 60 adım ilerler; 120 Hz ekranda animasyon iki kat hızlanmaz.
  // Çizim yalnız durum ilerlediğinde yapılır.
  const STEP = 1000 / 60;
  let raf = 0, last = 0, acc = 0;
  const tick = () => {
    st.t++;
    if (Math.random() < 0.007) st.blink = 7;
    if (st.blink > 0) st.blink--;
    if (st.wave > 0) st.wave--;
    if (st.jump > 0 || st.vy > 0) { st.jump += st.vy; st.vy -= 0.45; if (st.jump <= 0) { st.jump = 0; st.vy = 0; } }
  };
  const draw = () => {
    const waving = st.wave > 0 || st.pose === 'wave';
    drawEmre(ctx, {
      ...st,
      pose: waving ? 'wave' : st.pose || 'idle',
      bob: Math.floor(st.t / 38) % 2,
      blink: st.blink > 0,
      wv: Math.round(Math.sin(st.t * 0.33)),
    });
  };
  const frame = (now) => {
    if (!last) last = now;
    acc = Math.min(acc + now - last, 250);
    last = now;
    let stepped = false;
    while (acc >= STEP) { tick(); acc -= STEP; stepped = true; }
    if (stepped) draw();
    if (st.visible) raf = requestAnimationFrame(frame);
  };
  drawEmre(ctx, { ...st, pose: st.wave > 0 ? 'wave' : st.pose || 'idle' });
  if (reduced) return st;
  const io = new IntersectionObserver(([en]) => {
    st.visible = en.isIntersecting;
    cancelAnimationFrame(raf);
    last = 0; acc = 0;
    if (st.visible) raf = requestAnimationFrame(frame);
  });
  io.observe(canvas);
  st.hop = () => { st.vy = 2.6; st.jump = 0.01; st.wave = 110; };
  return st;
}
