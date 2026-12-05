// ===== Loja e carrinho =====
(() => {
  const ZAP = '5598984944528', GUARDAR = 'sevencell-carrinho';
  const $ = id => document.getElementById(id);
  const aba = $('carrinho'), form = $('cartForm'), lista = $('cartLista'), erro = $('cartErro');
  const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const limpo = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const br = d => d.split('-').reverse().join('/');

  // o carrinho continua salvo se o cliente recarregar a página
  let itens = [];
  try { itens = JSON.parse(localStorage.getItem(GUARDAR)) || []; } catch {}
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
    <div class="icon">${ICONES[a.nome] || '🛍️'}</div><h3>${a.nome}</h3><p>${SOBRE[a.nome] || ''}</p><b>${reais(a.valor)}</b>
    <button type="button" class="btn btn-primary" data-acessorio="${i}">Adicionar</button></article>`).join('');

  // ---- preço de cada item, sempre pela tabela atual do site ----
  const precoCelular = modelo => {
    const card = [...document.querySelectorAll('.sc-card.produto')].find(c => c.dataset.modelo === modelo);
    return card ? Number(card.dataset.preco) : null;
  };
  function detalhar(item) {
    if (item.tipo === 'celular') {
      const v = precoCelular(item.nome);
      return v === null ? null : { titulo: item.nome, sub: 'Aparelho', valor: v };
    }
    if (item.tipo === 'acessorio') {
      const a = PRECOS.acessorios.find(x => x.nome === item.nome);
      return a ? { titulo: item.nome, sub: 'Acessório', valor: a.valor * item.qtd } : null;
    }
    let valor = 0, aCombinar = false;
    item.servicos.forEach(n => {
      const s = PRECOS.servicos.find(x => x.nome === n);
      if (!s || s.valor === null) aCombinar = true;
      else valor += s.valor * (PRECOS.marcas[item.marca] || 1);
    });
    const [a, m, d] = item.data.split('-').map(Number);
    const aparelho = item.modelo === 'Não sei o modelo' ? `${item.marca} (modelo não informado)` : `${item.marca} ${item.modelo}`;
    return { titulo: `Conserto: ${aparelho}`, valor, aCombinar,
      sub: `${item.servicos.join(', ')} · ${br(item.data)} às ${item.hora}`,
      vencido: !Agenda.horariosDe(new Date(a, m - 1, d)).includes(item.hora) };
  }

  function totais() {
    let soma = 0, aCombinar = false;
    itens.forEach(i => { const d = detalhar(i); soma += d.valor; aCombinar = aCombinar || d.aCombinar; });
    const p = PRECOS.pagamento[form.elements.pagamento?.value];
    const ajuste = p && p.ajuste ? soma * p.ajuste / 100 : 0;
    const total = soma + ajuste;
    const texto = !itens.length ? reais(0) : aCombinar ? (total ? `${reais(total)} + a combinar` : 'A combinar') : reais(total);
    return { p, ajuste, texto };
  }

  function desenhar() {
    itens = itens.filter(i => detalhar(i)); // descarta o que saiu da tabela
    lista.innerHTML = itens.length ? itens.map((item, i) => {
      const d = detalhar(item);
      const qtd = item.tipo === 'acessorio' ? `<span class="cart-qtd">
        <button type="button" data-menos="${i}" aria-label="Diminuir">−</button>${item.qtd}
        <button type="button" data-mais="${i}" aria-label="Aumentar">+</button></span>` : '';
      return `<li><div><strong>${limpo(d.titulo)}</strong><small>${limpo(d.sub)}</small>
        ${d.vencido ? '<em>Esse horário já passou: remova e agende de novo.</em>' : ''}${qtd}</div>
        <b>${d.aCombinar && !d.valor ? 'A combinar' : reais(d.valor) + (d.aCombinar ? ' +' : '')}</b>
        <button type="button" class="cart-tirar" data-tirar="${i}" aria-label="Remover">×</button></li>`;
    }).join('') : '<li class="cart-vazio">Seu carrinho está vazio.</li>';

    const t = totais();
    $('cartAjuste').innerHTML = t.ajuste ? `<li><span>${t.p.nome} (${t.p.ajuste > 0 ? '+' : ''}${t.p.ajuste}%)</span><b>${reais(t.ajuste)}</b></li>` : '';
    $('cartTotal').textContent = t.texto;
    const n = itens.reduce((s, i) => s + (i.qtd || 1), 0);
    $('cartQtd').textContent = n;
    $('cartQtd').hidden = !n;
    salvar();
  }

  let sumir;
  function avisar(texto) {
    const a = $('avisoCart');
    a.textContent = texto; a.classList.add('on');
    clearTimeout(sumir); sumir = setTimeout(() => a.classList.remove('on'), 2200);
    const botao = $('abrirCarrinho');
    botao.classList.remove('pula'); void botao.offsetWidth; botao.classList.add('pula');
  }

  function adicionar(item) {
    if (item.tipo === 'acessorio') {
      const ja = itens.find(i => i.tipo === 'acessorio' && i.nome === item.nome);
      if (ja) ja.qtd++; else itens.push({ ...item, qtd: 1 });
    } else itens.push(item);
    erro.textContent = '';
    desenhar();
    avisar(item.tipo === 'servico' ? 'Conserto agendado no carrinho!' : `${item.nome} no carrinho!`);
  }
  window.Carrinho = { adicionar };

  document.addEventListener('click', e => {
    const ac = e.target.closest('[data-acessorio]');
    if (ac) return adicionar({ tipo: 'acessorio', nome: PRECOS.acessorios[ac.dataset.acessorio].nome });
    const daLoja = e.target.closest('[data-celular]');
    if (daLoja) return adicionar({ tipo: 'celular', nome: daLoja.dataset.celular });
    const comprar = e.target.closest('.sc-card.produto .btn'); // "Quero este"
    if (comprar) {
      const bloqueado = e.defaultPrevented && !comprar.closest('.sc-card').classList.contains('active');
      e.preventDefault();
      if (!bloqueado) adicionar({ tipo: 'celular', nome: comprar.closest('.sc-card').dataset.modelo });
    }
  });

  // ---- abrir, mudar quantidade, remover ----
  const opcoes = PRECOS.pagamento.map((p, i) => `<label class="orc-op"><input type="radio" name="pagamento" value="${i}"><span>${p.nome}</span></label>`);
  $('cartPagamento').innerHTML = opcoes.join('');
  $('abrirCarrinho').onclick = () => {
    erro.textContent = ''; desenhar();
    aba.showModal(); document.documentElement.classList.add('orc-aberto');
  };
  $('cartFechar').onclick = () => aba.close();
  aba.addEventListener('click', e => { if (e.target === aba) aba.close(); });
  aba.addEventListener('close', () => document.documentElement.classList.remove('orc-aberto'));
  lista.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const { tirar, mais, menos } = b.dataset;
    if (tirar !== undefined) itens.splice(+tirar, 1);
    if (mais !== undefined) itens[+mais].qtd++;
    if (menos !== undefined && --itens[+menos].qtd < 1) itens.splice(+menos, 1);
    erro.textContent = ''; desenhar();
  });
  form.addEventListener('change', () => { erro.textContent = ''; desenhar(); });

  // ---- finalizar ----
  form.addEventListener('submit', e => {
    e.preventDefault();
    desenhar();
    const t = totais();
    if (!itens.length) return erro.textContent = 'Adicione um item antes de finalizar.';
    if (itens.some(i => detalhar(i).vencido)) return erro.textContent = 'Há um agendamento com horário que já passou.';
    if (!t.p) return erro.textContent = 'Escolha o meio de pagamento.';
    const msg = ['Olá! Quero finalizar meu pedido pelo site da Seven Cell.', ''];
    itens.forEach(i => {
      const d = detalhar(i);
      const valor = d.aCombinar && !d.valor ? 'a combinar' : reais(d.valor) + (d.aCombinar ? ' + a combinar' : '');
      msg.push(`• ${i.qtd ? i.qtd + 'x ' : ''}${d.titulo} (${valor})`);
      if (i.tipo === 'servico') msg.push(`  ${d.sub}`);
    });
    msg.push('', `Pagamento: ${t.p.nome}`, `Total estimado: ${t.texto}`);
    window.open(`https://wa.me/${ZAP}?text=${encodeURIComponent(msg.join('\n'))}`, '_blank');
  });

  // outra aba do navegador mudou o carrinho
  addEventListener('storage', e => { if (e.key === GUARDAR) { itens = JSON.parse(e.newValue) || []; desenhar(); } });
  desenhar();
})();
