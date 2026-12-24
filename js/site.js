(() => {
'use strict';
const $ = (s) => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- heroes ----------
const HEROES = [
  { id: 'juno', n: 'Juno Vale', c: 'Stormline', col: '#e08a30', a: 'Chain Bolt', d: 'Lightning leaps between up to four foes. Fast, agile, and she flies.', s: [.6, .8, .7] },
  { id: 'imre', n: 'Imre Tolliver', c: 'Gantry', col: '#e07a28', a: 'Ground Slam', d: 'Smash the ground. Everything around you is hurt and flung back.', s: [.8, .5, .4] },
  { id: 'ana', n: 'Ana Sorrel', c: 'Tailwind', col: '#d4503a', a: 'Sky Volley', d: 'A fan of five fast shots. The quickest flier on the field.', s: [.5, 1, .7] },
  { id: 'brannoch', n: 'Brannoch Teague', c: 'Firebreak', col: '#e0b020', a: 'Iron Wall', d: 'Raise a shield and take no damage for three seconds. Built to hold the line.', s: [1, .4, .3] },
  { id: 'sable', n: 'Iwa Nakagawa', c: 'Latchkey', col: '#9a5aef', a: 'Shadow Step', d: 'Vanish and reappear ahead. Foes where you land are struck.', s: [.45, .9, .9] },
  { id: 'echo', n: 'Tomas Adeyemi-Lind', c: 'Hourless', col: '#8ad0ff', a: 'Time Snare', d: 'Pull foes in and freeze their attacks for 3 seconds.', s: [.55, .7, .6] },
];
const cards = $('#cards'), det = $('#detail');
function pick(h) {
  [...cards.children].forEach(c => c.setAttribute('aria-selected', String(c.dataset.id === h.id)));
  det.querySelector('.code').textContent = h.c;
  det.querySelector('h3').textContent = h.n;
  det.querySelector('h4').textContent = h.a;
  det.querySelector('.desc').textContent = h.d;
  det.querySelector('.bars').innerHTML = ['Health', 'Speed', 'Agility'].map((l, i) => `<div class="bar">${l}<i><b style="width:${h.s[i] * 100}%"></b></i></div>`).join('');
}
HEROES.forEach(h => {
  const el = document.createElement('button');
  el.type = 'button'; el.className = 'card'; el.dataset.id = h.id; el.setAttribute('role', 'tab');
  const img = document.createElement('img'); img.src = 'img/hero-' + h.id + '.webp'; img.alt = h.n; img.loading = 'lazy';
  const name = document.createElement('span'); name.textContent = h.c;
  el.append(img, name);
  el.addEventListener('click', () => pick(h));
  el.addEventListener('pointerenter', () => pick(h));
  cards.appendChild(el);
});
pick(HEROES[0]);

// ---------- reveal, nav, sticky button ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(e => io.observe(e));
const nav = $('#nav'), sticky = $('#sticky'), dl = $('#download');
function onScroll() {
  nav.classList.toggle('solid', scrollY > 60);
  const past = scrollY > innerHeight * .8;
  const atDl = dl.getBoundingClientRect().top < innerHeight * .6;
  sticky.classList.toggle('show', past && !atDl);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// ---------- lightbox ----------
const lb = $('#lb');
document.querySelectorAll('.shot').forEach(b => b.addEventListener('click', () => {
  lb.querySelector('img').src = b.querySelector('img').src;
  lb.querySelector('p').textContent = b.dataset.cap;
  lb.hidden = false;
}));
const closeLb = () => { lb.hidden = true; };
lb.addEventListener('click', closeLb);
addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

// ---------- particles: embers rise, mouse leaves sparks, click bursts ----------
const cv = $('#fx'), g = cv.getContext('2d');
let W, H, DPR, P = [];
const rnd = (a, b) => a + Math.random() * (b - a);
function size() { DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0); }
function ember(init) { return { t: 'e', x: rnd(0, W), y: init ? rnd(0, H) : H + 10, vx: rnd(-10, 10), vy: -rnd(25, 75), r: rnd(.6, 1.8), ph: rnd(0, 6.28), l: 1 }; }
function spark(x, y, power, hot) { const a = rnd(0, 6.28), s = rnd(30, power); P.push({ t: 's', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, r: rnd(1, 3.2), l: rnd(.5, 1.3), hot }); }
size();
const N = reduce ? 0 : Math.min(60, Math.floor(W / 22));
for (let i = 0; i < N; i++) P.push(ember(true));
let mx = -99, my = -99, lx = -99, ly = -99;
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
addEventListener('pointerdown', e => { if (reduce) return; for (let i = 0; i < 24; i++) spark(e.clientX, e.clientY, 260, true); });
addEventListener('resize', size);
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
  g.clearRect(0, 0, W, H);
  if (!reduce && mx > 0 && Math.hypot(mx - lx, my - ly) > 6) { for (let i = 0; i < 1; i++) spark(mx, my, 70, false); lx = mx; ly = my; }
  g.globalCompositeOperation = 'lighter';
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    if (p.t === 'e') {
      p.y += p.vy * dt; p.x += (p.vx + Math.sin(t + p.ph) * 18) * dt;
      // scatter away from the cursor
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 14000) { const d = Math.sqrt(d2) || 1; p.x += dx / d * 160 * dt; p.y += dy / d * 160 * dt; }
      if (p.y < -10) P[i] = ember(false);
      const a = .35 + .45 * Math.sin(t * 3 + p.ph) ** 2;
      g.fillStyle = `rgba(226,205,156,${a * .7})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.28); g.fill();
      g.fillStyle = `rgba(205,189,146,${a * .08})`; g.beginPath(); g.arc(p.x, p.y, p.r * 4, 0, 6.28); g.fill();
    } else {
      p.l -= dt; if (p.l <= 0) { P.splice(i, 1); continue; }
      p.vy += 300 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.fillStyle = `rgba(232,215,170,${Math.min(p.hot ? 1 : .6, p.l)})`; g.fillRect(p.x, p.y, p.r, p.r);
    }
  }
  g.globalCompositeOperation = 'source-over';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
