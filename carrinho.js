// ===== Acessórios da loja e carrinho em 4 etapas (itens > entrega > pagamento > resumo) =====
// Aqui fica só a TELA. Regras: pedido.js · mensagem: whatsapp.js · valores: config.js
(() => {
  const GUARDAR = 'sevencell-carrinho';
  const $ = id => document.getElementById(id);
  const aba = $('carrinho'), form = $('cartForm'), lista = $('cartLista'), erro = $('cartErro'), botao = $('cartAvancar');
  const { reais, centavos } = Pedido;
  const limpo = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ================= ITENS SALVOS =================
  // só produtos e quantidades ficam no navegador; nome, endereço e GPS nunca são gravados
  let itens = [], haviaConserto = false;
  function carregar(texto) {
    let lidos = []; try { lidos = JSON.parse(texto); } catch {}
    itens = [];
    (Array.isArray(lidos) ? lidos : []).forEach(i => {
      if (i?.tipo === 'servico') return haviaConserto = true; // versão antiga do site: hoje vai direto ao WhatsApp
      if (!i || typeof i.nome !== 'string' || !['celular', 'acessorio'].includes(i.tipo)) return;
      somar(i.tipo, i.nome, Math.max(1, Math.trunc(Number(i.qtd)) || 1));
    });
  }
  function somar(tipo, nome, qtd) {
    const ja = itens.find(i => i.tipo === tipo && i.nome === nome);
    if (!ja) { itens.push({ tipo, nome, qtd: Math.min(qtd, Pedido.MAX_QTD) }); return true; }
    if (ja.qtd >= Pedido.MAX_QTD) return false;
    ja.qtd = Math.min(ja.qtd + qtd, Pedido.MAX_QTD);
    return true;
  }
  const salvar = () => { try { localStorage.setItem(GUARDAR, JSON.stringify(itens)); } catch {} };

  // ---- acessórios à venda ----
  const ICONES = { 'Capinha': '📱', 'Película': '🛡️', 'Carregador': '🔌', 'Cabo USB': '➰', 'Fone de ouvido com fio': '🎧',
    'Fone Bluetooth': '🎵', 'Power bank': '🔋', 'Suporte veicular': '🚗' };
  // descrição de cada acessório (troque pelas especificações dos produtos da loja)
  const SOBRE = { 'Capinha': 'Proteção contra quedas e arranhões. Diga o modelo do aparelho.',
    'Película': 'Proteção para a tela. Diga o modelo do aparelho.', 'Carregador': 'Fonte para recarregar o aparelho.',
    'Cabo USB': 'Para carga e transferência. Confira a entrada do aparelho.', 'Fone de ouvido com fio': 'Áudio com fio, sem precisar de bateria.',
    'Fone Bluetooth': 'Áudio sem fio, com bateria recarregável.', 'Power bank': 'Bateria portátil para carregar na rua.',
    'Suporte veicular': 'Prende o celular no carro para usar o mapa.' };
  $('lojaAcessorios').innerHTML = PRECOS.acessorios.map((a, i) => `<article class="ac-card">
    <div class="icon">${ICONES[a.nome] || '🛍️'}</div><h3>${a.nome}</h3><p>${SOBRE[a.nome] || ''}</p><b>${reais(centavos(a.valor))}</b>
    <button type="button" class="btn btn-primary" data-acessorio="${i}">Adicionar</button></article>`).join('');

  // ---- nome, variantes e preço de cada item, sempre pela tabela atual do site ----
  function detalhar({ tipo, nome, qtd }) {
    const pronto = (titulo, variantes, valor) => ({ tipo, nome: titulo, variantes, quantidade: qtd, precoUnitCentavos: centavos(valor) });
    if (tipo === 'acessorio') {
      const a = PRECOS.acessorios.find(x => x.nome === nome);
      return a ? pronto(nome, ['modelo a confirmar'], a.valor) : null;
    }
    const p = PRODUTOS.find(x => x.nome === nome);
    if (p) return p.preco ? pronto(`${p.marca} ${p.modelo}`, [`${p.gb} GB`, p.ram && `${p.ram} GB de RAM`, p.cor].filter(Boolean), p.preco) : null;
    const card = [...document.querySelectorAll('.sc-card.produto')].find(c => nome === c.dataset.modelo || nome.startsWith(c.dataset.modelo + ' '));
    if (!card) return null;
    // pela vitrine da página inicial o iPhone vai sem cor: a loja confirma
    const [, modelo, gb] = card.dataset.modelo.match(/^(.+) (\d+)GB$/) || [null, card.dataset.modelo];
    const cor = nome.slice(card.dataset.modelo.length).trim();
    return pronto(modelo, [gb && `${gb} GB`, cor || 'cor a confirmar'].filter(Boolean), Number(card.dataset.preco));
  }

  // ================= DADOS DO FORMULÁRIO =================
  let local = null; // localização do GPS: só na memória, some ao recarregar
  const CAMPOS = ['nome', 'email', 'modalidade', 'bairro', 'rua', 'numero', 'complemento', 'ref', 'data', 'hora', 'forma', 'momento', 'parcelas', 'observacoes'];
  function dados() {
    const d = { localizacao: local };
    CAMPOS.forEach(c => d[c] = form.elements[c]?.value ?? '');
    const cidade = form.elements.cidade.value;
    d.cidade = cidade === 'outra' ? form.elements.cidadeOutra.value : cidade;
    return d;
  }

  const radio = (nome, o, marcado) => `<label class="orc-op"><input type="radio" name="${nome}" value="${o.id}" aria-describedby="erro-${nome}"${marcado ? ' checked' : ''}>
    <span><b>${limpo(o.nome)}</b>${o.dica ? `<small>${limpo(o.dica)}</small>` : ''}</span></label>`;
  // redesenha só quando as opções mudam, para não perder o foco do teclado
  function opcoes(alvo, nome, lista) {
    const chave = lista.map(o => o.id).join();
    if (alvo.dataset.chave === chave) return;
    const escolha = lista.length === 1 ? lista[0].id : form.elements[nome]?.value;
    alvo.dataset.chave = chave;
    alvo.innerHTML = lista.map(o => radio(nome, o, o.id === escolha)).join('');
  }
  // partes da tela que dependem do config.js
  function aplicarConfig() {
    opcoes($('cartModalidades'), 'modalidade', Pedido.modalidades(COMERCIAL));
    const cidade = form.elements.cidade, antes = cidade.value;
    cidade.innerHTML = '<option value="">Escolha a cidade</option>' + COMERCIAL.cidades.map(c => `<option>${limpo(c.nome)}</option>`).join('') +
      '<option value="outra">Outra cidade</option>';
    cidade.value = [...cidade.options].some(o => o.value === antes) ? antes : '';
    const horas = COMERCIAL.horariosEntrega, chave = JSON.stringify(horas);
    if ($('cartHora').dataset.chave !== chave) {
      $('cartHora').dataset.chave = chave;
      $('cartHora').innerHTML = horas?.length
        ? `<select name="hora" id="campo-hora" aria-describedby="erro-hora"><option value="">Escolha</option>${horas.map(h => `<option>${limpo(h)}</option>`).join('')}</select>`
        : '<input type="time" name="hora" id="campo-hora" aria-describedby="erro-hora">';
    }
    form.elements.data.min = Pedido.chaveData(new Date());
    $('cartDias').textContent = `Dias de entrega: ${Pedido.textoDias(COMERCIAL)}.${horas?.length ? '' : ` Horários: ${Pedido.A_CONFIRMAR}.`}`;
    const limite = Pedido.limiteParcelas(COMERCIAL), p = form.elements.parcelas, n = p.value;
    p.innerHTML = '<option value="">Escolha</option>' + Array.from({ length: (limite || 1) - 1 }, (_, i) => `<option value="${i + 2}">${i + 2}x</option>`).join('');
    p.value = limite && n <= limite ? n : '';
    $('cartParcelasCampo').hidden = !limite;
    $('cartJuros').textContent = limite ? `Até ${limite}x. Juros: ${Pedido.textoJuros(COMERCIAL)}.`
      : `Número de parcelas e juros: ${Pedido.A_CONFIRMAR}. O vendedor passa as condições antes de você pagar.`;
  }

  // ================= DESENHO =================
  let passo = 1, pedido = null, conteudoAnterior = '', mudouEm = 0;
  const PASSOS = [null,
    ['Meu <b>carrinho</b>', 'Confira os itens', 'Continuar'],
    ['Dados e <b>entrega</b>', 'Como quer receber?', 'Continuar'],
    ['Forma de <b>pagamento</b>', 'Nada é cobrado aqui no site', 'Ver resumo'],
    ['Resumo do <b>pedido</b>', 'Confira antes de enviar', 'Finalizar pelo WhatsApp']];

  function desenharLista() {
    const foco = lista.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
    lista.innerHTML = itens.length ? itens.map((item, i) => {
      const d = detalhar(item), nome = limpo([d.nome, ...d.variantes].join(' '));
      return `<li><div><strong>${limpo(d.nome)}</strong><small>${limpo(d.variantes.join(' · '))}</small>
        <small>${reais(d.precoUnitCentavos)} cada</small>
        <span class="cart-qtd"><button type="button" data-menos="${i}" aria-label="Diminuir quantidade de ${nome}"${item.qtd < 2 ? ' disabled' : ''}>−</button>
        <span>${item.qtd}</span>
        <button type="button" data-mais="${i}" aria-label="Aumentar quantidade de ${nome}"${item.qtd >= Pedido.MAX_QTD ? ' disabled' : ''}>+</button></span></div>
        <div class="cart-lado"><b>${reais(d.precoUnitCentavos * item.qtd)}</b>
        <button type="button" class="cart-tirar" data-tirar="${i}" aria-label="Remover ${nome}">Remover</button></div></li>`;
    }).join('') : '<li class="cart-vazio">Seu carrinho está vazio.</li>';
    if (foco) { // devolve o foco para quem usa teclado
      const [tipo, i] = Object.entries(foco)[0] || [];
      const alvo = tipo && lista.querySelector(`[data-${tipo}="${i}"]:not(:disabled)`);
      (alvo || lista.querySelector('button:not(:disabled)') || $('cartTitulo')).focus();
    }
  }

  function textoDaCobertura(d) {
    const situacao = d.cidade && d.bairro ? Pedido.cobertura(COMERCIAL, d.cidade, d.bairro) : 'a_confirmar';
    if (situacao === 'atendida') return 'Atendemos esse bairro.';
    if (situacao === 'fora') return 'Esse local não está na nossa lista. Você pode enviar o pedido e o vendedor confirma se entregamos aí.';
    return `Atendemos ${COMERCIAL.cidades.map(x => x.nome).join(', ')} e bairros próximos. O vendedor confirma a entrega no seu bairro.`;
  }

  function desenhar() {
    itens = itens.filter(detalhar); // descarta o que saiu da tabela
    if (!itens.length) passo = 1;
    desenharLista();
    const d = dados();

    // etapa 2
    $('cartEndereco').hidden = !Pedido.ehEntrega(d.modalidade);
    $('cartAgenda').hidden = d.modalidade !== 'agendada';
    $('cartOutraCampo').hidden = form.elements.cidade.value !== 'outra';
    $('cartBairros').innerHTML = (COMERCIAL.cidades.find(x => x.nome === d.cidade)?.bairros || []).map(b => `<option value="${limpo(b)}">`).join('');
    $('cartCobertura').textContent = textoDaCobertura(d);
    form.querySelectorAll('.cart-opc-gps').forEach(e => e.hidden = !local);

    // etapa 3
    opcoes($('cartFormas'), 'forma', Pedido.formasPossiveis(COMERCIAL, d.modalidade));
    const forma = form.elements.forma?.value || '', momentos = Pedido.momentosPossiveis(COMERCIAL, d.modalidade, forma);
    opcoes($('cartMomentos'), 'momento', momentos.map(id => ({ id, nome: Pedido.MOMENTOS[id] })));
    $('cartMomentoCampo').hidden = !momentos.length;
    $('cartParcelado').hidden = forma !== 'parcelado';

    // rodapé
    const p = Pedido.montar(itens.map(detalhar), dados(), COMERCIAL, null), v = p.valores;
    const soSubtotal = passo === 1 || !d.modalidade;
    $('cartLinhas').innerHTML = soSubtotal ? '' : [['Subtotal', reais(v.subtotalCentavos)], ['Frete', Pedido.textoFrete(p)]]
      .map(([n, t]) => `<li><span>${n}</span><b>${t}</b></li>`).join('');
    $('cartTotalNome').textContent = soSubtotal ? 'Subtotal' : 'Total estimado';
    $('cartTotal').textContent = soSubtotal ? reais(v.subtotalCentavos) : Pedido.textoTotal(p);
    $('cartTotal').classList.toggle('texto', !soSubtotal && v.totalCentavos === null);

    // etapas
    [...$('cartEtapas').children].forEach((li, i) => {
      const n = i + 1;
      $('cartPasso' + n).hidden = n !== passo;
      li.className = n === passo ? 'on' : n < passo ? 'feito' : '';
      if (n === passo) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    [$('cartTitulo').innerHTML, $('cartSub').textContent, botao.textContent] = PASSOS[passo];
    botao.disabled = !itens.length;
    $('cartVoltar').hidden = passo === 1;
    $('cartLimpar').hidden = !itens.length;
    $('cartAntigo').hidden = !haviaConserto;

    const n = itens.reduce((s, i) => s + i.qtd, 0);
    $('cartQtd').textContent = n;
    $('cartQtd').hidden = !n;
    salvar();
  }

  function irPara(n) {
    passo = n; mudouEm = performance.now();
    limparErros(); $('cartPronto').hidden = true;
    if (n === 4) desenharResumo();
    desenhar();
    $('cartPasso' + passo).scrollTop = 0;
    $('cartTitulo').focus();
  }

  // ---- resumo (etapa 4) ----
  function desenharResumo() {
    const d = dados(), conteudo = JSON.stringify([itens, d, COMERCIAL]);
    // o mesmo pedido reenviado mantém a referência; se algo mudou, ganha outra
    const ref = pedido && conteudo === conteudoAnterior ? pedido.referencia : Pedido.novaReferencia();
    conteudoAnterior = conteudo;
    const p = pedido = Pedido.montar(itens.map(detalhar), d, COMERCIAL, ref);
    const linha = ([n, v]) => `<div><dt>${n}</dt><dd>${limpo(v)}</dd></div>`;
    const aviso = t => t ? `<p class="cart-dica">${t}</p>` : '';
    const bloco = (titulo, etapa, dentro) => `<section class="res-bloco"><h3>${titulo}<button type="button" data-etapa="${etapa}" aria-label="Alterar ${titulo.toLowerCase()}">Alterar</button></h3>${dentro}</section>`;
    const entrega = [['Modalidade', p.entrega.nome], ...Pedido.linhasEndereco(p)];
    if (p.entrega.data) entrega.push(['Data pretendida', Pedido.dataBr(p.entrega.data)], ['Horário pretendido', p.entrega.hora]);
    const mapa = p.entrega.localizacao ? `<div><dt>Localização</dt><dd><a href="${p.entrega.localizacao.link}" target="_blank" rel="noopener">Ver no mapa</a></dd></div>` : '';
    $('cartResumo').innerHTML =
      bloco('Produtos', 1, p.itens.map(i => `<div class="res-item"><strong>${limpo(i.nome)}</strong><small>${limpo(i.variantes.join(' · '))}</small>
        <span>${i.quantidade} × ${reais(i.precoUnitCentavos)}<b>${reais(i.subtotalCentavos)}</b></span></div>`).join('')) +
      bloco('Seus dados', 2, `<dl>${[['Nome', p.cliente.nome], ['E-mail', p.cliente.email || 'Não informado']].map(linha).join('')}</dl>`) +
      bloco('Entrega', 2, `<dl>${entrega.map(linha).join('')}${mapa}</dl>` + aviso(Pedido.textoCobertura(p)) +
        aviso(p.entrega.data && 'O agendamento depende da confirmação do vendedor.')) +
      bloco('Pagamento', 3, `<dl>${Pedido.linhasPagamento(p).map(linha).join('')}</dl>`) +
      (p.observacoes ? bloco('Observações', 3, `<p class="res-obs">${limpo(p.observacoes)}</p>`) : '') +
      `<p class="res-ref">Referência: <b>${p.referencia}</b></p>`;
    $('cartCompartilhe').hidden = !Pedido.ehEntrega(p.entrega.modalidade);
  }

  // ================= ERROS =================
  function limparErros() {
    erro.textContent = '';
    form.querySelectorAll('.campo-erro').forEach(e => e.textContent = '');
    form.querySelectorAll('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
  }
  function alvoDo(campo) {
    if (campo === 'cidade' && form.elements.cidade.value === 'outra') return form.elements.cidadeOutra;
    const e = form.elements[campo];
    return e instanceof RadioNodeList ? e[0] : e;
  }
  function mostrarErros(erros) {
    limparErros();
    if (!erros.length) return false;
    erros.forEach(({ campo, texto }) => {
      $('erro-' + campo).textContent = texto;
      alvoDo(campo)?.setAttribute('aria-invalid', 'true');
    });
    erro.textContent = erros.length === 1 ? erros[0].texto : `Confira os ${erros.length} campos marcados.`;
    const alvo = alvoDo(erros[0].campo);
    alvo?.focus({ preventScroll: true });
    (alvo?.closest('.campo, fieldset') || alvo)?.scrollIntoView({ block: 'center' });
    return true;
  }

  // ================= AVANÇAR E FINALIZAR =================
  const errosDaEtapa = n => n === 2 ? Pedido.validarEntrega(dados(), COMERCIAL) : n === 3 ? Pedido.validarPagamento(dados(), COMERCIAL) : [];
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (passo < 4) {
      if (itens.length && !mostrarErros(errosDaEtapa(passo))) irPara(passo + 1);
    } else if (performance.now() - mudouEm > 600) finalizar(); // toque duplo em "Ver resumo" não abre o WhatsApp sem querer
  });
  function finalizar() {
    for (const n of [2, 3]) { // algo pode ter vencido com a tela aberta (ex.: horário)
      const erros = errosDaEtapa(n);
      if (erros.length) { irPara(n); mostrarErros(erros); return; }
    }
    desenharResumo();
    const endereco = Whatsapp.link(COMERCIAL.whatsapp, Whatsapp.mensagemPedido(pedido));
    if (!endereco) { erro.textContent = 'O WhatsApp da loja está sem número no momento. Tente mais tarde.'; return; }
    const abriu = Whatsapp.abrir(endereco);
    // abrir a conversa não é pedido recebido: o carrinho continua como está
    $('cartProntoTexto').textContent = abriu ? 'Seu pedido está preparado. Envie a mensagem pelo WhatsApp para continuar o atendimento.'
      : 'Seu pedido está preparado, mas o navegador não abriu o WhatsApp. Toque no link abaixo e envie a mensagem.';
    $('cartLink').href = endereco;
    $('cartPronto').hidden = false;
    $('cartPasso4').scrollTop = 0;
  }

  // ================= AÇÕES =================
  let sumir;
  function avisar(texto) {
    const a = $('avisoCart');
    a.textContent = texto; a.classList.add('on');
    clearTimeout(sumir); sumir = setTimeout(() => a.classList.remove('on'), 2200);
    const b = $('abrirCarrinho');
    b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula');
  }
  function adicionar(tipo, nome) {
    const coube = somar(tipo, nome, 1);
    desenhar();
    avisar(coube ? `${nome} no carrinho!` : `Máximo de ${Pedido.MAX_QTD} unidades por item.`);
  }
  document.addEventListener('click', e => {
    const ac = e.target.closest('[data-acessorio]');
    if (ac) return adicionar('acessorio', PRECOS.acessorios[ac.dataset.acessorio].nome);
    const daLoja = e.target.closest('[data-celular]');
    if (daLoja) return adicionar('celular', daLoja.dataset.celular);
    const comprar = e.target.closest('.sc-card.produto .btn'); // "Quero este"
    if (comprar) {
      const bloqueado = e.defaultPrevented && !comprar.closest('.sc-card').classList.contains('active');
      e.preventDefault();
      if (!bloqueado) adicionar('celular', comprar.closest('.sc-card').dataset.modelo);
    }
  });

  $('abrirCarrinho').onclick = () => {
    aplicarConfig(); aba.showModal(); irPara(1);
    document.documentElement.classList.add('orc-aberto');
  };
  $('cartFechar').onclick = () => aba.close();
  $('cartMais').onclick = () => { aba.close(); location.hash = '#loja'; };
  $('cartVoltar').onclick = () => irPara(passo - 1);
  aba.addEventListener('click', e => { if (e.target === aba) aba.close(); });
  aba.addEventListener('close', () => document.documentElement.classList.remove('orc-aberto'));
  $('cartResumo').addEventListener('click', e => { const b = e.target.closest('[data-etapa]'); if (b) irPara(+b.dataset.etapa); });
  $('cartLimpar').onclick = () => {
    if (!confirm('Tirar todos os produtos do carrinho?')) return;
    itens = []; irPara(1);
  };
  lista.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const { tirar, mais, menos } = b.dataset;
    if (tirar !== undefined) itens.splice(+tirar, 1);
    if (mais !== undefined) itens[+mais].qtd++;
    if (menos !== undefined) itens[+menos].qtd--;
    desenhar();
  });
  form.addEventListener('input', e => {
    const campo = e.target.name === 'cidadeOutra' ? 'cidade' : e.target.name, aviso = $('erro-' + campo);
    if (aviso) aviso.textContent = '';
    form.querySelectorAll(`[name="${e.target.name}"]`).forEach(x => x.removeAttribute('aria-invalid'));
    erro.textContent = '';
    desenhar();
  });

  // ---- localização: só depois do toque do cliente ----
  function mostrarLocal(texto) {
    $('cartGpsTexto').textContent = texto;
    $('cartGpsOk').hidden = !local;
    if (local) $('cartGpsMapa').href = local.link;
    desenhar();
  }
  $('cartGps').onclick = async () => {
    const b = $('cartGps'); b.disabled = true;
    $('cartGpsTexto').textContent = 'Procurando sua localização. Se o celular perguntar, toque em Permitir.';
    try {
      local = await Localizacao.obter();
      ['rua', 'numero'].forEach(c => { $('erro-' + c).textContent = ''; form.elements[c].removeAttribute('aria-invalid'); });
      mostrarLocal('Localização adicionada' + (local.precisaoMetros > 100
        ? `, mas com margem de ${local.precisaoMetros} m. Escreva também a rua e o número.` : '. Confira no mapa e complete o endereço se quiser.'));
    } catch (e) {
      mostrarLocal(local ? 'Não deu para atualizar. Continua valendo a localização anterior.'
        : e.message === 'negada' ? 'Sem problema: a localização não foi liberada. Escreva o endereço abaixo e siga normalmente.'
        : 'Não foi possível achar sua localização agora. Escreva o endereço abaixo e siga normalmente.');
    }
    b.disabled = false;
  };
  $('cartGpsTirar').onclick = () => { local = null; mostrarLocal('Localização removida.'); $('cartGps').focus(); };

  // outra aba do navegador mudou o carrinho
  addEventListener('storage', e => {
    if (e.key !== GUARDAR) return;
    const antes = JSON.stringify(itens);
    carregar(e.newValue);
    if (JSON.stringify(itens) === antes) return;
    if (aba.open) irPara(1); else desenhar();
  });

  try { carregar(localStorage.getItem(GUARDAR)); } catch {}
  aplicarConfig();
  Whatsapp.aplicarNumero(COMERCIAL);
  desenhar();
})();
