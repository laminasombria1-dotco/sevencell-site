// ===== Página da loja =====
(() => {
  // Especificações de fábrica de cada modelo:
  //          tela,    atualização, chip,       câmeras traseiras,                         conexão
  const SPECS = {
    '16 Pro Max': ['6,9"', '120 Hz', 'A18 Pro', '48 MP + 48 MP ultra-angular + 12 MP zoom 5x', 'USB-C'],
    '16 Pro':     ['6,3"', '120 Hz', 'A18 Pro', '48 MP + 48 MP ultra-angular + 12 MP zoom 5x', 'USB-C'],
    '16':         ['6,1"', '60 Hz',  'A18',     '48 MP + 12 MP ultra-angular',               'USB-C'],
    '15 Pro Max': ['6,7"', '120 Hz', 'A17 Pro', '48 MP + 12 MP ultra-angular + 12 MP zoom 5x', 'USB-C'],
    '15 Pro':     ['6,1"', '120 Hz', 'A17 Pro', '48 MP + 12 MP ultra-angular + 12 MP zoom 3x', 'USB-C'],
    '15 Plus':    ['6,7"', '60 Hz',  'A16',     '48 MP + 12 MP ultra-angular',               'USB-C'],
    '15':         ['6,1"', '60 Hz',  'A16',     '48 MP + 12 MP ultra-angular',               'USB-C'],
    '14 Pro Max': ['6,7"', '120 Hz', 'A16',     '48 MP + 12 MP ultra-angular + 12 MP zoom 3x', 'Lightning'],
    '14 Pro':     ['6,1"', '120 Hz', 'A16',     '48 MP + 12 MP ultra-angular + 12 MP zoom 3x', 'Lightning'],
    '14':         ['6,1"', '60 Hz',  'A15',     '12 MP + 12 MP ultra-angular',               'Lightning'],
    '13 Pro Max': ['6,7"', '120 Hz', 'A15',     '12 MP + 12 MP ultra-angular + 12 MP zoom 3x', 'Lightning'],
    '13 Pro':     ['6,1"', '120 Hz', 'A15',     '12 MP + 12 MP ultra-angular + 12 MP zoom 3x', 'Lightning'],
    '13':         ['6,1"', '60 Hz',  'A15',     '12 MP + 12 MP ultra-angular',               'Lightning'],
    '12 Pro Max': ['6,7"', '60 Hz',  'A14',     '12 MP + 12 MP ultra-angular + 12 MP zoom 2,5x', 'Lightning'],
    '12 Pro':     ['6,1"', '60 Hz',  'A14',     '12 MP + 12 MP ultra-angular + 12 MP zoom 2x', 'Lightning'],
    '12':         ['6,1"', '60 Hz',  'A14',     '12 MP + 12 MP ultra-angular',               'Lightning']
  };
  const $ = id => document.getElementById(id);
  const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  // ---- iPhones: um card por cor. Preço e selo vêm da vitrine; cores e bateria, de produtos.js ----
  const arquivo = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ /g, '-');
  $('lojaCelulares').innerHTML = [...document.querySelectorAll('.sc-card.produto')].flatMap(c => {
    const modelo = c.dataset.modelo, [, serie, gb] = modelo.match(/^iPhone (.+) (\d+)GB$/) || [];
    const s = SPECS[serie], selo = c.querySelector('.selo'), foto = c.querySelector('img'), generica = foto.dataset.src || foto.getAttribute('src');
    const nome = serie ? `iPhone ${serie}` : modelo;
    const [bateria, cores] = IPHONES[serie] || [null, ['']];
    return cores.map(cor => `<article class="lj-card" data-marca="Apple" data-busca="Apple ${nome} ${gb}GB ${gb} ${cor}">
      <div class="foto poster"><img src="img/${arquivo(`${nome} ${cor}`)}.jpg" data-generica="${generica}" alt="${nome} ${cor}" loading="lazy"><em>Foto ilustrativa</em>${selo ? `<span class="selo">${selo.textContent}</span>` : ''}</div>
      <div class="lj-info">
        <h3>${nome}</h3>
        <b class="preco">${reais(Number(c.dataset.preco))}</b>
        <ul>
          <li><span>Memória</span>${gb} GB</li>
          ${cor ? `<li><span>Cor</span>${cor}</li>` : ''}
          ${bateria ? `<li><span>Bateria</span>${bateria}%</li>` : ''}
          <li><span>Condição</span>Vitrine</li>
        </ul>
        ${s ? `<details><summary>Ver todas as especificações</summary><ul>
          <li><span>Tela</span>${s[0]} OLED, ${s[1]}</li>
          <li><span>Chip</span>${s[2]}</li>
          <li><span>Câmeras traseiras</span>${s[3]}</li>
          <li><span>Câmera frontal</span>12 MP</li>
          <li><span>Rede</span>5G</li>
          <li><span>Desbloqueio</span>Face ID</li>
          <li><span>Entrada</span>${s[4]}</li>
        </ul></details>` : ''}
        <button type="button" class="btn btn-primary" data-celular="${modelo}${cor ? ' ' + cor : ''}">Adicionar ao carrinho</button>
      </div>
    </article>`);
  }).join('');
  // enquanto não houver a foto da cor, usa a foto do modelo com o aviso "ilustrativa"
  $('lojaCelulares').querySelectorAll('img[data-generica]').forEach(img => img.addEventListener('error', () => {
    img.parentElement.classList.add('ilustrativa');
    img.src = img.dataset.generica;
  }, { once: true }));

  // ---- Samsung e Motorola (lista em produtos.js) ----
  $('lojaCelulares').insertAdjacentHTML('beforeend', PRODUTOS.map(p => `<article class="lj-card" data-marca="${p.marca}"
      data-busca="${p.marca} ${p.modelo} ${p.ram ? p.ram + 'GB' : ''} ${p.gb}GB ${p.gb} ${p.cor}" hidden>
    <div class="foto sem-foto"><img src="${p.foto}" alt="${p.modelo}" loading="lazy"><span>Foto em breve</span></div>
    <div class="lj-info">
      <h3>${p.modelo}</h3>
      <b class="preco">${p.preco ? reais(p.preco) : 'Consultar preço'}</b>
      <ul>
        <li><span>Memória</span>${p.gb} GB</li>
        ${p.ram ? `<li><span>RAM</span>${p.ram} GB</li>` : ''}
        <li><span>Cor</span>${p.cor}</li>
        ${(FICHA[`${p.marca} ${p.modelo}`] || FICHA[p.marca] || []).map(([n, v]) => `<li><span>${n}</span>${v}</li>`).join('')}
      </ul>
      ${p.preco ? `<button type="button" class="btn btn-primary" data-celular="${p.nome}">Adicionar ao carrinho</button>`
        : `<a class="btn btn-primary" target="_blank" rel="noopener" href="${Whatsapp.link(COMERCIAL.whatsapp, 'Olá! Qual o preço do ' + p.nome + '?') || '#contato'}">Consultar no WhatsApp</a>`}
    </div>
  </article>`).join(''));
  // quando a foto existe na pasta img, ela aparece; se não, fica o aviso
  $('lojaCelulares').querySelectorAll('.sem-foto img').forEach(img => {
    // as fotos da loja são pôsteres 4:5, iguais aos dos iPhones
    const achou = () => { img.parentElement.classList.remove('sem-foto'); img.parentElement.classList.add('poster'); };
    if (img.complete && img.naturalWidth) achou(); else img.addEventListener('load', achou);
  });

  // ---- pesquisa (celulares e acessórios) e abas por marca ----
  const termo = $('lojaTermo');
  const simples = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const palavras = t => simples(t).split(/[^a-z0-9]+/).filter(Boolean);
  // número precisa bater inteiro ("12" não acha "128GB"); texto pode ser o começo da palavra
  const combina = (texto, buscadas) => {
    const alvo = palavras(texto);
    return buscadas.every(b => alvo.some(p => /^\d{2,}$/.test(b) ? p === b : p.startsWith(b)));
  };
  let marcaAtual = ''; // vazio = todos
  $('lojaAbas').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    marcaAtual = b.dataset.marca;
    termo.value = '';
    [...$('lojaAbas').children].forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    pesquisar();
  };
  function pesquisar() {
    const buscadas = palavras(termo.value);
    const filtrar = (cards, texto) => [...cards].filter(c => !(c.hidden = !combina(texto(c), buscadas))).length;
    // sem pesquisa vale a aba escolhida; pesquisando, procura em todas as marcas
    $('lojaAbas').classList.toggle('buscando', buscadas.length > 0);
    const celulares = [...$('lojaCelulares').children].filter(c => !(c.hidden =
      !(combina(c.dataset.busca, buscadas) && (buscadas.length || !marcaAtual || c.dataset.marca === marcaAtual)))).length;
    const acessorios = filtrar($('lojaAcessorios').children, c => c.querySelector('h3').textContent);
    $('lojaCelulares').hidden = $('lojaNota').hidden = !celulares;
    $('secAcessorios').hidden = !acessorios;
    $('lojaVazio').hidden = !!(celulares || acessorios);
  }
  termo.addEventListener('input', pesquisar);
  $('lojaBusca').addEventListener('submit', e => {
    e.preventDefault();
    pesquisar();
    termo.blur(); // esconde o teclado do celular
    const achado = document.querySelector('#lojaCelulares:not([hidden]) .lj-card:not([hidden]), #secAcessorios:not([hidden]) .ac-card:not([hidden])');
    achado?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // ---- troca entre página inicial e loja (endereço com #loja) ----
  const inicio = $('paginaInicio'), loja = $('paginaLoja'), tituloInicio = document.title;
  function mostrar() {
    const h = location.hash, naLoja = h.startsWith('#loja'), mudou = loja.hidden === naLoja;
    inicio.hidden = naLoja;
    loja.hidden = !naLoja;
    document.title = naLoja ? 'Loja | Seven Cell' : tituloInicio;
    if (mudou) dispatchEvent(new Event('resize')); // recalcula carrossel e constelação
    if (naLoja) {
      if (h === '#loja-acessorios') { termo.value = ''; pesquisar(); } // não deixa a pesquisa esconder a seção
      const alvo = h === '#loja-acessorios' ? $('secAcessorios') : loja;
      alvo.scrollIntoView({ behavior: 'instant' });
    } else if (h.length > 1) {
      document.getElementById(h.slice(1))?.scrollIntoView({ behavior: 'instant' });
    } else if (mudou) scrollTo({ top: 0, behavior: 'instant' });
  }
  addEventListener('hashchange', mostrar);
  // clicar de novo no mesmo link também leva até a seção
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#loja"]');
    if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); mostrar(); }
  });
  mostrar();
})();
