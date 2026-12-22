import { animateEmre, drawFace } from './sprite.js';
import { mountIcons, mountDither, invSVG } from './pixel.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

/* ---------- Dil (TR / EN) ---------- */
// Sayfa metinleri HTML'de iki dilde durur; burada yalnız başlık, etiket ve
// JS'in yazdığı kısa metinler var.
const T = {
  tr: {
    title: 'Muhammet Emre Kemancı · Yazılım geliştirici',
    desc: "Muhammet Emre Kemancı, İstanbul'da yazılım geliştirici: entegrasyon, deploy ve canlı ortam desteği. Projeler, deneyim, eğitim ve CV.",
    home: 'Başa dön',
    language: 'Dil',
    menu: 'Site menüsü',
    menuOpen: 'Menüyü aç',
    menuClose: 'Menüyü kapat',
    badge: 'Yeni fırsatlara açığım, iletişime geç',
    statement: 'Neye önem veririm',
    sprite: 'Piksel Emre el sallıyor',
    copy: 'Kopyala',
    copied: 'Kopyalandı',
    copyFail: 'Seçip kopyala',
    copiedSr: 'E-posta adresi kopyalandı',
    doableLight: 'Doable ana ekranı, açık tema',
    doableDark: 'Doable ana ekranı, koyu tema',
    diceborn: 'Diceborn: masada farklı zar setleri',
  },
  en: {
    title: 'Muhammet Emre Kemancı · Software developer',
    desc: 'Muhammet Emre Kemancı, a software developer in Istanbul: integration, deployment and production support. Projects, experience, education and CV.',
    home: 'Back to top',
    language: 'Language',
    menu: 'Site menu',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    badge: 'Open to new opportunities, get in touch',
    statement: 'What I care about',
    sprite: 'Pixel Emre waving',
    copy: 'Copy',
    copied: 'Copied',
    copyFail: 'Select to copy',
    copiedSr: 'Email address copied',
    doableLight: 'Doable home screen, light theme',
    doableDark: 'Doable home screen, dark theme',
    diceborn: 'Diceborn: dice from different sets on a table',
  },
};
const lang = () => (root.lang === 'en' ? 'en' : 'tr');

function applyLang(l) {
  root.lang = l;
  try { localStorage.setItem('lang', l); } catch { /* özel sekme: tercih kaydedilmez */ }
  const t = T[l];
  document.title = t.title;
  $('meta[name="description"]').setAttribute('content', t.desc);
  $$('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === l)));
  $$('[data-t]').forEach((el) => { el.textContent = t[el.dataset.t]; });
  $$('[data-t-aria]').forEach((el) => el.setAttribute('aria-label', t[el.dataset.tAria]));
  $$('[data-t-alt]').forEach((el) => { el.alt = t[el.dataset.tAlt]; });
  if (menuOpen) burger.setAttribute('aria-label', t.menuClose);
  onScroll();
}

/* ---------- Piksel geçiş ---------- */
const wipe = $('#wipe');
const wctx = wipe.getContext('2d');
// 'in': ekran karelerle dolar, 'out': kareler dağılır
function pixelWipe(dir = 'out', ms = 600) {
  return new Promise((done) => {
    if (reduced) { wipe.style.display = 'none'; done(); return; }
    const cell = Math.max(28, Math.round(innerWidth / 26));
    const cols = Math.ceil(innerWidth / cell), rows = Math.ceil(innerHeight / cell);
    wipe.width = cols; wipe.height = rows;
    wipe.style.display = 'block';
    const order = Array.from({ length: cols * rows }, (_, i) => [i, Math.random() * 0.75 + ((i % cols) / cols) * 0.25]);
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      wctx.clearRect(0, 0, cols, rows);
      for (const [i, th] of order) {
        if (dir === 'in' ? p <= th : p >= th) continue;
        wctx.fillStyle = (i * 7) % 11 === 0 ? '#cdf24f' : '#0b0c0a';
        wctx.fillRect(i % cols, Math.floor(i / cols), 1, 1);
      }
      if (p < 1) requestAnimationFrame(step);
      else { if (dir === 'out') wipe.style.display = 'none'; done(); }
    };
    requestAnimationFrame(step);
  });
}

/* ---------- Piksel imleç (yalnız fareli cihazlarda) ---------- */
if (matchMedia('(pointer: fine)').matches) {
  const ARROW = ['1..........', '11.........', '121........', '1221.......', '12221......', '122221.....', '1222221....', '12222221...', '122222221..', '1222222221.', '12222211111', '1221221....', '121.1221...', '11..1221...', '1....1221..', '.....111...'];
  const cur = (fill) => {
    let r = '';
    ARROW.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') r += `<rect x='${x}' y='${y}' width='1' height='1' fill='${c === '1' ? '#0b0c0a' : fill}'/>`; }));
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='22' height='32' viewBox='0 0 11 16' shape-rendering='crispEdges'>${r}</svg>`)}") 1 1`;
  };
  root.style.setProperty('--cur', `${cur('#eceee6')}, auto`);
  root.style.setProperty('--cur-h', `${cur('#cdf24f')}, pointer`);
}

/* ---------- Menü ---------- */
const menu = $('#menu'), burger = $('#burger');
// Menü açıkken klavye ve ekran okuyucu arkadaki sayfaya gitmesin
const behind = [$('.site'), $('.skip')];
let menuOpen = false;
async function openMenu() {
  menuOpen = true;
  burger.setAttribute('aria-expanded', 'true');
  burger.setAttribute('aria-label', T[lang()].menuClose);
  await pixelWipe('in', 360);
  menu.hidden = false;
  document.body.classList.add('menu-on');
  behind.forEach((el) => { el.inert = true; });
  await pixelWipe('out', 420);
  $('a', menu).focus({ preventScroll: true });
}
async function closeMenu() {
  menuOpen = false;
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', T[lang()].menuOpen);
  await pixelWipe('in', 300);
  menu.hidden = true;
  document.body.classList.remove('menu-on');
  behind.forEach((el) => { el.inert = false; });
  await pixelWipe('out', 380);
}
burger.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuOpen) { closeMenu(); burger.focus(); }
});
// Menüden bir bölüme: önce menü kapanır, sonra o bölüme gidilir
menu.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  const target = $(a.getAttribute('href'));
  closeMenu().then(() => target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }));
});

const clock = $('#clock');
const tickClock = () => {
  clock.textContent = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }).format(new Date());
};
tickClock();
setInterval(tickClock, 20000);

/* ---------- İkonlar ve piksel Emre ---------- */
mountIcons();
drawFace($('.brand-face').getContext('2d'));

const hero = animateEmre($('#hero-emre'), { outfit: 'jacket', startWave: 150 }, reduced);
// Basıldığı an zıplar (bırakmayı beklemez)
$('.stage').addEventListener('pointerdown', (e) => { if (!e.target.closest('a')) hero.hop?.(); });

animateEmre($('#about-emre'), { outfit: 'tee' }, reduced);
const contact = animateEmre($('#contact-emre'), { outfit: 'jacket' }, reduced);
$$('.card-emre').forEach((cv) => animateEmre(cv, { outfit: 'jacket', pose: 'hold', prop: cv.dataset.prop }, reduced));

// İletişim bölümüne gelince Emre bir kez el sallar
new IntersectionObserver(([en], io) => {
  if (!en.isIntersecting) return;
  contact.hop?.();
  io.disconnect();
}, { threshold: 0.6 }).observe($('#contact-emre'));

/* ---------- Proje görselleri ve hobi ikonları ---------- */
$$('canvas.dither').forEach((c) => mountDither(c, reduced));
$$('[data-inv]').forEach((el) => { el.innerHTML = invSVG(el.dataset.inv); });

/* ---------- Kaydırınca beliren ---------- */
const revIO = new IntersectionObserver((ents) => ents.forEach((en) => {
  if (!en.isIntersecting) return;
  en.target.classList.add('in');
  revIO.unobserve(en.target);
}), { threshold: 0.15 });
$$('.reveal').forEach((el) => revIO.observe(el));

/* ---------- Kaydırdıkça yanan cümle ---------- */
// Her iki dildeki cümle kelimelere bölünür; yalnız görünen hesaplanır.
$$('.st').forEach((st) => {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w.trim()) { frag.append(w); return; }
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = w;
          frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName === 'EM') walk(n);
      else if (n.nodeType === 1 && n.classList.contains('pi')) n.classList.add('w');
    });
  };
  walk(st);
});

const cards = $$('.card');
// Kısa ekranlarda kartlar üst üste binmez (CSS ile aynı koşul)
const stackOn = matchMedia('(min-width: 761px) and (min-height: 701px)');
let ticking = false;
function onScroll() {
  ticking = false;
  // Görünen dildeki cümle
  const st = $$('.st').find((p) => p.offsetParent !== null);
  if (st) {
    const words = $$('.w', st);
    const r = st.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const n = reduced ? words.length : Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  }
  // Üst üste binen kartlar: altta kalan küçülür ve kararır
  cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (!next || reduced || !stackOn.matches) { c.style.removeProperty('--k'); return; }
    const nr = next.getBoundingClientRect(), cr = c.getBoundingClientRect();
    const cover = Math.max(0, Math.min(1, (cr.bottom - nr.top) / cr.height));
    c.style.setProperty('--k', cover.toFixed(3));
  });
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);

/* ---------- Mülakat ---------- */
const asks = $$('.ask-i');
asks.forEach((li) => $('.ask-q', li).addEventListener('click', () => {
  if (li.classList.contains('on')) return;
  const q = $('.ask-q', li), y = q.getBoundingClientRect().top;
  asks.forEach((o) => { const on = o === li; o.classList.toggle('on', on); $('.ask-q', o).setAttribute('aria-expanded', String(on)); });
  // Üstteki cevap kapanınca tıklanan soru yerinden kaymasın
  scrollBy({ top: q.getBoundingClientRect().top - y, behavior: 'instant' });
}));

/* ---------- Çekiçli cüce ---------- */
import('./pet.js').then((m) => m.mountPet({ reduced }));

/* ---------- E-postayı kopyala ---------- */
const copyStatus = $('#copy-status');
$$('.copy').forEach((b) => b.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(b.dataset.copy);
    b.textContent = T[lang()].copied;
    copyStatus.textContent = T[lang()].copiedSr;
  } catch {
    b.textContent = T[lang()].copyFail;
    copyStatus.textContent = T[lang()].copyFail;
  }
  clearTimeout(b.resetT);
  b.resetT = setTimeout(() => { b.textContent = T[lang()].copy; copyStatus.textContent = ''; }, 1800);
}));

/* ---------- Başlat ---------- */
$$('[data-set-lang]').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.setLang)));
applyLang(lang());

// Oturumdaki ilk açılışta ekran piksel piksel açılır
try {
  if (!sessionStorage.getItem('wiped')) {
    sessionStorage.setItem('wiped', '1');
    if (!reduced) {
      wipe.style.display = 'block';
      requestAnimationFrame(() => pixelWipe('out', 700));
    }
  }
} catch { /* depolama kapalı: geçiş atlanır */ }
