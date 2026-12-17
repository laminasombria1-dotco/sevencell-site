// ===== Efeito: raios neon constroem a aba de orçamento =====
// Tempos em milissegundos (mude aqui para deixar mais rápido ou mais lento)
const RAIO = { desenhar: 550, clarao: 750, fim: 1150 };

function raiosNeon(aba) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Tela transparente por cima de tudo (popover fica acima da aba aberta)
  const tela = document.createElement('canvas');
  tela.className = 'orc-raios';
  tela.popover = 'manual';
  aba.classList.remove('acende');
  aba.classList.add('montando');        // aba fica invisível enquanto os raios desenham
  document.body.appendChild(tela);
  tela.showPopover?.();

  const dpr = Math.min(devicePixelRatio || 1, Efeitos.nivel === 'alta' ? 2 : 1), L = innerWidth, A = innerHeight;
  tela.width = L * dpr; tela.height = A * dpr;
  const g = tela.getContext('2d');
  g.scale(dpr, dpr);

  // linha quebrada entre dois pontos (formato de raio)
  function quebrar(a, b, forca) {
    if (forca < 4) return [a, b];
    const m = [(a[0] + b[0]) / 2 + (Math.random() - .5) * forca, (a[1] + b[1]) / 2 + (Math.random() - .5) * forca];
    return quebrar(a, m, forca / 2).concat(quebrar(m, b, forca / 2).slice(1));
  }
  // pinta o raio em três camadas: brilho, cor e miolo branco
  function pintar(pontos, alfa, grossura = 1) {
    for (const [cor, larg, brilho] of [['#ff0a84', 7, 25], ['#ff6cbb', 3, 12], ['#ffffff', 1.2, 6]]) {
      g.strokeStyle = cor; g.lineWidth = larg * grossura; g.shadowColor = '#ff0a84'; g.shadowBlur = brilho * dpr / 2;
      g.globalAlpha = alfa;
      g.beginPath(); pontos.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    }
  }
  const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  const inicio = performance.now();
  function terminar() {
    tela.remove();
    aba.classList.remove('montando', 'acende');
    aba.removeEventListener('close', terminar);
  }
  aba.addEventListener('close', terminar);

  function quadroRaio(agora) {
    if (!tela.isConnected) return;
    const t = agora - inicio;
    if (t >= RAIO.fim) return terminar();
    // mede a aba a cada quadro, para o contorno encaixar mesmo se o tamanho mudar
    const r = aba.getBoundingClientRect();
    const cantos = [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]];
    const origens = [[0, r.top - 80], [L, r.top + 40], [L, r.bottom + 60], [0, r.bottom - 40]];
    g.clearRect(0, 0, L, A);
    g.globalCompositeOperation = 'lighter';
    const p = Math.min(1, t / RAIO.desenhar);
    const some = t < RAIO.clarao ? 1 : 1 - (t - RAIO.clarao) / (RAIO.fim - RAIO.clarao);

    // 1) raios saltam das laterais da tela até os cantos
    if (t < RAIO.clarao) origens.forEach((o, i) => {
      const ponta = entre(o, cantos[i], Math.min(1, p * 2));
      pintar(quebrar(o, ponta, 90), p < .6 ? 1 : .45);
    });

    // 2) a partir de cada canto, o raio corre e desenha o contorno
    const corre = Math.max(0, (p - .35) / .65);
    cantos.forEach((c, i) => {
      if (!corre) return;
      const ponta = entre(c, cantos[(i + 1) % 4], corre);
      pintar(quebrar(c, ponta, 26), some, 1.1);
      // faísca na ponta
      pintar(quebrar(ponta, [ponta[0] + (Math.random() - .5) * 90, ponta[1] + (Math.random() - .5) * 90], 30), some * .8, .6);
    });

    // 3) arcos cruzando por dentro e clarão, então a aba acende
    if (p > .75 && t < RAIO.clarao) {
      const y1 = r.top + Math.random() * r.height, y2 = r.top + Math.random() * r.height;
      pintar(quebrar([r.left, y1], [r.right, y2], 120), .8, .7);
    }
    if (t >= RAIO.desenhar) {
      if (!aba.classList.contains('acende')) aba.classList.add('acende');
      if (t < RAIO.clarao) {
        g.shadowBlur = 40; g.fillStyle = '#ff3fa6';
        g.globalAlpha = .55 * (1 - (t - RAIO.desenhar) / (RAIO.clarao - RAIO.desenhar));
        g.fillRect(r.left, r.top, r.width, r.height);
      }
    }
    requestAnimationFrame(quadroRaio);
  }
  requestAnimationFrame(quadroRaio);
}
