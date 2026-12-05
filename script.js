// Ano no rodapé
document.getElementById('year').textContent = new Date().getFullYear();

// Header ao rolar
const header = document.getElementById('header');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 50));

// Menu mobile
const toggle = document.getElementById('menuToggle'), nav = document.getElementById('nav');
toggle.onclick = () => { nav.classList.toggle('open'); toggle.classList.toggle('active'); };
const fecharMenu = () => { nav.classList.remove('open'); toggle.classList.remove('active'); };
document.addEventListener('click', e => {
  if (!nav.classList.contains('open') || toggle.contains(e.target)) return;
  if (!nav.contains(e.target) || e.target.closest('a, .nav-fechar')) fecharMenu();
});
addEventListener('keydown', e => { if (e.key === 'Escape') fecharMenu(); });

// Revelar ao rolar
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('show')), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Partículas rosa de fundo
const sc = document.getElementById('stars'), sx = sc.getContext('2d');
let stars = [];
function initStars() {
  sc.width = innerWidth; sc.height = innerHeight;
  stars = Array.from({ length: Math.floor(innerWidth / 12) }, () => ({
    x: Math.random() * sc.width, y: Math.random() * sc.height,
    r: Math.random() * 1.6, a: Math.random(), s: Math.random() * .02 + .005
  }));
}
function drawStars() {
  sx.clearRect(0, 0, sc.width, sc.height);
  stars.forEach(s => {
    s.a += s.s; const o = Math.abs(Math.sin(s.a));
    sx.fillStyle = `rgba(255,${80 + o * 100},180,${o})`;
    sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 7); sx.fill();
  });
  requestAnimationFrame(drawStars);
}

// Constelação interativa (liga pontos próximos ao cursor)
const cc = document.getElementById('constellation'), cx = cc.getContext('2d');
let pts = [], mouse = { x: -999, y: -999 };
function initConst() {
  cc.width = cc.offsetWidth; cc.height = cc.offsetHeight;
  pts = Array.from({ length: 60 }, () => ({
    x: Math.random() * cc.width, y: Math.random() * cc.height,
    vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4
  }));
}
cc.addEventListener('mousemove', e => { const r = cc.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
cc.addEventListener('mouseleave', () => mouse = { x: -999, y: -999 });
function drawConst() {
  cx.clearRect(0, 0, cc.width, cc.height);
  pts.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > cc.width) p.vx *= -1;
    if (p.y < 0 || p.y > cc.height) p.vy *= -1;
    for (let j = i + 1; j < pts.length; j++) {
      const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 130) { cx.strokeStyle = `rgba(255,31,143,${1 - d / 130})`; cx.lineWidth = .6;
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); }
    }
    const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
    if (dm < 180) { cx.strokeStyle = `rgba(255,255,255,${1 - dm / 180})`;
      cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(mouse.x, mouse.y); cx.stroke(); }
    cx.fillStyle = '#ff4fb0'; cx.shadowBlur = 10; cx.shadowColor = '#ff1f8f';
    cx.beginPath(); cx.arc(p.x, p.y, 2.2, 0, 7); cx.fill(); cx.shadowBlur = 0;
  });
  requestAnimationFrame(drawConst);
}

addEventListener('resize', () => { initStars(); initConst(); });
initStars(); initConst(); drawStars(); drawConst();
// ===== Carrossel 3D da vitrine (arrastável) =====
const show = document.getElementById('vitrine'), stage = document.getElementById('scStage');
const cards = [...stage.querySelectorAll('.sc-card')], dots = document.getElementById('scDots'), bar = document.getElementById('scBar');
const n = cards.length, DELAY = 4000;
let pos = 0, timer, hover = false;
bar.style.setProperty('--t', DELAY + 'ms');
cards.forEach((c, i) => {
  const d = document.createElement('span'); d.onclick = () => go(i); dots.appendChild(d);
  c.querySelectorAll('img').forEach(im => im.draggable = false);
});

const gap = () => cards[0].offsetWidth * (innerWidth < 700 ? .72 : .86);
const idx = () => ((Math.round(pos) % n) + n) % n;

function render() {
  const g = gap();
  cards.forEach((c, i) => {
    let off = ((i - pos) % n + n) % n;
    if (off > n / 2) off -= n;
    const abs = Math.abs(off);
    c.style.transform = `translateX(${off * g}px) translateZ(${-abs * 220}px) rotateY(${-off * 32}deg) scale(${1 - Math.min(abs, 3) * .06})`;
    c.style.opacity = Math.max(0, Math.min(1, 2.7 - abs));
    c.style.zIndex = 100 - Math.round(abs * 10);
    c.style.pointerEvents = abs > 2.5 ? 'none' : '';
  });
  const a = idx();
  cards.forEach((c, i) => c.classList.toggle('active', i === a));
  [...dots.children].forEach((d, i) => d.classList.toggle('on', i === a));
}
// vai até o card i pelo caminho mais curto
function go(i) {
  let d = ((i - pos) % n + n) % n; if (d > n / 2) d -= n;
  pos = Math.round(pos + d); render(); restart();
}
function next(step) { pos = Math.round(pos) + step; render(); restart(); }
function restart() {
  clearTimeout(timer);
  bar.classList.remove('run'); void bar.offsetWidth;
  if (hover || drag) return;
  bar.classList.add('run');
  timer = setTimeout(() => next(1), DELAY);
}

document.getElementById('scPrev').onclick = () => next(-1);
document.getElementById('scNext').onclick = () => next(1);
addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight') next(1); if (e.key === 'ArrowLeft') next(-1); });
stage.addEventListener('mouseenter', () => { hover = true; restart(); });
stage.addEventListener('mouseleave', () => { hover = false; restart(); });

// ---- Arrastar com mouse ou dedo ----
let drag = null, justDragged = false;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  drag = { x: e.clientX, y: e.clientY, pos, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0, id: e.pointerId };
  clearTimeout(timer); bar.classList.remove('run');
});
stage.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x;
  if (!drag.moved) {
    if (Math.abs(dx) < 6) return;
    if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag = null; return; } // rolagem vertical
    drag.moved = true; stage.setPointerCapture(e.pointerId); show.classList.add('dragging');
  }
  const now = performance.now(), dt = now - drag.lastT || 16;
  drag.v = (e.clientX - drag.lastX) / dt; drag.lastX = e.clientX; drag.lastT = now;
  pos = drag.pos - dx / gap();
  render();
});
function endDrag(e) {
  if (!drag) return;
  const d = drag; drag = null; show.classList.remove('dragging');
  if (!d.moved) { // foi um clique: vai para o card clicado
    const card = e.target.closest('.sc-card');
    if (card) go(cards.indexOf(card)); else restart();
    return;
  }
  // inércia: arremesso rápido avança mais cards
  const fling = Math.max(-3, Math.min(3, -d.v * 220 / gap()));
  justDragged = true; setTimeout(() => justDragged = false, 50);
  pos = Math.round(pos + fling);
  render(); restart();
}
stage.addEventListener('pointerup', endDrag);
stage.addEventListener('pointercancel', endDrag);
// impede que o clique depois de arrastar abra links dentro do card
stage.addEventListener('click', e => {
  const card = e.target.closest('.sc-card');
  if (justDragged || (card && !card.classList.contains('active'))) e.preventDefault();
}, true);

addEventListener('resize', render);
render(); restart();
