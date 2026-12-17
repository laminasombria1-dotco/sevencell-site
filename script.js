// Ano no rodapé
document.getElementById('year').textContent = new Date().getFullYear();

// Menu mobile
const toggle = document.getElementById('menuToggle'), nav = document.getElementById('nav');
toggle.onclick = () => { nav.classList.toggle('open'); toggle.classList.toggle('active'); };
const fecharMenu = () => { nav.classList.remove('open'); toggle.classList.remove('active'); };
document.addEventListener('click', e => {
  if (!nav.classList.contains('open') || toggle.contains(e.target)) return;
  if (!nav.contains(e.target) || e.target.closest('a, .nav-fechar')) fecharMenu();
});
addEventListener('keydown', e => { if (e.key === 'Escape') fecharMenu(); });

// Revelar ao rolar: só esconde o que está abaixo da tela (o que já aparece nunca some)
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => {
  if (el.offsetParent && el.getBoundingClientRect().top < innerHeight) el.classList.add('show'); else io.observe(el);
});
document.documentElement.classList.add('anima');

// =====================================================================
//  EFEITOS: quando podem rodar e com quanta qualidade.
//  Nada se mexe fora da tela, com janela aberta por cima, durante a
//  rolagem, em segundo plano ou se o aparelho pede menos movimento.
// =====================================================================
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
const Efeitos = (() => {
  // estrelas: parte do total · pontos: da constelação · qps: quadros por segundo dos canvas
  const PERFIS = { baixa: { estrelas: .6, pontos: 24, qps: 12 }, media: { estrelas: 1, pontos: 40, qps: 20 }, alta: { estrelas: 1, pontos: 60, qps: 30 } };
  const raiz = document.documentElement, avisar = [], trocas = [], ouvintes = [];
  let nivel = navigator.connection?.saveData || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 4 ? 'baixa'
    : matchMedia('(pointer: coarse)').matches ? 'media' : 'alta';
  raiz.dataset.qualidade = nivel;

  // ---- a ficha do aparelho engana: se os quadros atrasam de verdade, desce um nível (nunca sobe) ----
  let medicoes = 0, medindo = false;
  function medir() {
    if (medindo || nivel === 'baixa' || medicoes >= 4 || document.hidden) return;
    medindo = true; medicoes++;
    let n = 0, lentos = 0, antes = 0;
    requestAnimationFrame(function quadro(t) {
      if (antes && t - antes > 34) lentos++; // abaixo de 30 por segundo
      antes = t;
      if (++n < 45) return requestAnimationFrame(quadro);
      medindo = false;
      if (document.hidden || lentos < 15) return;
      raiz.dataset.qualidade = nivel = nivel === 'alta' ? 'media' : 'baixa';
      trocas.forEach(f => f());
    });
  }
  addEventListener('load', () => setTimeout(medir, 2500));

  // ---- um único ouvinte de rolagem para a página toda; avisa só quando o estado muda ----
  let y = scrollY, estado = 'parou', relogio;
  function mudar(novo) { if (novo !== estado) { estado = novo; ouvintes.forEach(f => f(novo)); } }
  addEventListener('scroll', () => {
    const agora = Math.max(0, scrollY), d = agora - y;
    clearTimeout(relogio);
    relogio = setTimeout(() => { mudar('parou'); conferir(); }, 150);
    if (Math.abs(d) < 4) return;
    y = agora;
    if (estado === 'parou') medir();
    mudar(d > 0 ? 'desce' : 'sobe');
  }, { passive: true });

  // ---- janelas abertas e segundo plano ----
  const janelas = [...document.querySelectorAll('dialog')];
  const janelaAberta = () => janelas.some(d => d.open);
  const pode = () => !document.hidden && !semMovimento.matches && !raiz.classList.contains('parado');
  const conferir = () => avisar.forEach(f => f());
  const vigia = new MutationObserver(() => { raiz.classList.toggle('parado', janelaAberta()); conferir(); });
  janelas.forEach(d => vigia.observe(d, { attributes: true, attributeFilter: ['open'] }));
  document.addEventListener('visibilitychange', conferir);
  semMovimento.addEventListener('change', conferir);

  // chama aoMudar(true/false) conforme o elemento pode ou não se mexer
  function quandoVisivel(alvo, aoMudar) {
    let visivel = false, ultimo = null;
    const ver = () => { const v = visivel && pode(); if (v !== ultimo) aoMudar(ultimo = v); };
    new IntersectionObserver(es => { visivel = es.at(-1).isIntersecting; ver(); }).observe(alvo);
    avisar.push(ver);
  }
  // laço de canvas no ritmo do perfil; desenhar(passo) recebe o tempo em "quadros de 60 por segundo"
  function laco(alvo, desenhar) {
    let ligado = false, espera = 0, quadro = 0, antes = 0;
    function passo(t) {
      quadro = 0;
      if (!ligado || estado !== 'parou') return;
      desenhar(Math.min(6, Math.max(0, (t - antes) / 16.7))); antes = t;
      espera = setTimeout(() => { espera = 0; quadro = requestAnimationFrame(passo); }, 1000 / PERFIS[nivel].qps - 10);
    }
    const ver = () => { if (ligado && estado === 'parou' && !espera && !quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
    quandoVisivel(alvo, v => { ligado = v; ver(); });
    avisar.push(ver);
  }
  return { get perfil() { return PERFIS[nivel]; }, get nivel() { return nivel; }, laco, quandoVisivel, janelaAberta,
    aoRolar: f => ouvintes.push(f), aoTrocarNivel: f => trocas.push(f) };
})();
// animações em CSS do topo param quando ele sai da tela
const topo = document.querySelector('.topo');
Efeitos.quandoVisivel(topo, v => topo.classList.toggle('fora', !v));

// Partículas rosa de fundo
const sc = document.getElementById('stars'), sx = sc.getContext('2d');
let stars = [];
function initStars() {
  sc.width = sc.offsetWidth; sc.height = sc.offsetHeight;
  stars = Array.from({ length: Math.floor(sc.width / 12 * Efeitos.perfil.estrelas) }, () => ({
    x: Math.random() * sc.width, y: Math.random() * sc.height,
    r: Math.random() * 1.6, a: Math.random() * 3, s: Math.random() * .02 + .005
  }));
  drawStars(0);
}
function drawStars(passo) {
  sx.clearRect(0, 0, sc.width, sc.height);
  stars.forEach(s => {
    s.a += s.s * passo; const o = Math.abs(Math.sin(s.a));
    sx.fillStyle = `rgba(255,${80 + o * 100},180,${o})`;
    sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 7); sx.fill();
  });
}

// Constelação interativa (liga pontos próximos ao cursor)
const cc = document.getElementById('constellation'), cx = cc.getContext('2d');
let pts = [], mouse = { x: -999, y: -999 };
// o brilho de cada ponto é desenhado uma vez só e depois carimbado (sombra por quadro pesa muito)
const ponto = document.createElement('canvas'); ponto.width = ponto.height = 32;
{ const p = ponto.getContext('2d'); p.fillStyle = '#ff4fb0'; p.shadowBlur = 10; p.shadowColor = '#ff1f8f'; p.beginPath(); p.arc(16, 16, 2.2, 0, 7); p.fill(); }
function initConst() {
  cc.width = cc.offsetWidth; cc.height = cc.offsetHeight;
  pts = Array.from({ length: Efeitos.perfil.pontos }, () => ({
    x: Math.random() * cc.width, y: Math.random() * cc.height,
    vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4
  }));
  drawConst(0);
}
cc.addEventListener('mousemove', e => { const r = cc.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
cc.addEventListener('mouseleave', () => mouse = { x: -999, y: -999 });
function drawConst(passo) {
  cx.clearRect(0, 0, cc.width, cc.height);
  pts.forEach((p, i) => {
    p.x += p.vx * passo; p.y += p.vy * passo;
    if (p.x < 0 || p.x > cc.width) { p.vx *= -1; p.x = Math.max(0, Math.min(cc.width, p.x)); }
    if (p.y < 0 || p.y > cc.height) { p.vy *= -1; p.y = Math.max(0, Math.min(cc.height, p.y)); }
    cx.lineWidth = .6;
    for (let j = i + 1; j < pts.length; j++) {
      const q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
      if (d2 < 16900) { cx.strokeStyle = `rgba(255,31,143,${1 - Math.sqrt(d2) / 130})`;
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); }
    }
    const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
    if (dm < 180) { cx.strokeStyle = `rgba(255,255,255,${1 - dm / 180})`;
      cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(mouse.x, mouse.y); cx.stroke(); }
    cx.drawImage(ponto, p.x - 16, p.y - 16);
  });
}

// refaz só quando o tamanho muda de verdade (a barra do navegador que some ao rolar não conta)
new ResizeObserver(() => { if (sc.offsetWidth !== sc.width || sc.offsetHeight !== sc.height) initStars(); }).observe(sc);
new ResizeObserver(() => { if (cc.offsetWidth && (cc.offsetWidth !== cc.width || cc.offsetHeight !== cc.height)) initConst(); }).observe(cc);
Efeitos.aoTrocarNivel(() => { initStars(); if (cc.offsetWidth) initConst(); });
Efeitos.laco(sc, drawStars);
Efeitos.laco(cc, drawConst);
// ===== Carrossel 3D da vitrine (arrastável) =====
const show = document.getElementById('vitrine'), stage = document.getElementById('scStage');
const cards = [...stage.querySelectorAll('.sc-card')], dots = document.getElementById('scDots'), bar = document.getElementById('scBar');
const n = cards.length, DELAY = 4000;
let pos = 0, timer, hover = false, vitrineAtiva = false;
bar.style.setProperty('--t', DELAY + 'ms');
cards.forEach((c, i) => {
  const d = document.createElement('span'); d.onclick = () => go(i); dots.appendChild(d);
  c.querySelectorAll('img').forEach(im => im.draggable = false);
});

let passoCard = 0; // distância entre cards, medida só quando a tela muda
const gap = () => passoCard ||= cards[0].offsetWidth * (innerWidth < 700 ? .72 : .86);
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
    // card que não aparece não ocupa memória de vídeo, e a foto só é baixada quando vai aparecer
    const limite = innerWidth < 480 ? 2 : 2.7;
    c.style.visibility = abs >= limite ? 'hidden' : '';
    if (abs <= limite + .5) { const f = c.querySelector('img[data-src]:not([src])'); if (f) f.src = f.dataset.src; }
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
  if (hover || drag || !vitrineAtiva) return;
  bar.classList.add('run');
  timer = setTimeout(() => next(1), DELAY);
}

document.getElementById('scPrev').onclick = () => next(-1);
document.getElementById('scNext').onclick = () => next(1);
addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight') next(1); if (e.key === 'ArrowLeft') next(-1); });
stage.addEventListener('mouseenter', () => { hover = true; restart(); });
stage.addEventListener('mouseleave', () => { hover = false; restart(); });

// ---- Arrastar com mouse ou dedo ----
let drag = null, justDragged = false, quadroArraste = 0;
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
  quadroArraste ||= requestAnimationFrame(() => { quadroArraste = 0; render(); }); // no máximo um desenho por quadro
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

addEventListener('resize', () => { passoCard = 0; if (cards[0].offsetWidth) render(); });
render();
// fora da tela, com janela aberta ou em segundo plano a vitrine espera parada
Efeitos.quandoVisivel(stage, v => { vitrineAtiva = v; restart(); });
