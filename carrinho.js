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
    const card = [...document.querySelectorAll('.sc-card.produto')].find(c => modelo === c.dataset.modelo || modelo.startsWith(c.dataset.modelo + ' '));
    return card ? Number(card.dataset.preco) : PRODUTOS.find(p => p.nome === modelo)?.preco ?? null;
  };
  function detalhar(item) {
    if (item.tipo === 'celular') {
      const v = precoCelular(item.nome);
      // pela vitrine da página inicial o iPhone vai sem cor: a loja confirma
      const semCor = /^iPhone .+GB$/.test(item.nome);
      return v === null ? null : { titulo: item.nome, sub: semCor ? 'Aparelho · cor a confirmar' : 'Aparelho', valor: v };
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

  // entrega só existe quando o carrinho tem apenas produtos da loja
  const soProdutos = () => itens.length > 0 && itens.every(i => i.tipo !== 'servico');
  const querEntrega = () => soProdutos() && form.elements.entrega.value === 'entrega';

  function totais() {
    let soma = 0, aCombinar = false;
    itens.forEach(i => { const d = detalhar(i); soma += d.valor; aCombinar = aCombinar || d.aCombinar; });
    const p = PRECOS.pagamento[form.elements.pagamento?.value];
    const ajuste = p && p.ajuste ? soma * p.ajuste / 100 : 0;
    const taxa = querEntrega() ? PAGAMENTO.taxaEntrega : 0;
    const total = soma + ajuste + (taxa || 0);
    let texto = !itens.length ? reais(0) : aCombinar ? (total ? `${reais(total)} + a combinar` : 'A combinar') : reais(total);
    if (querEntrega() && taxa === null) texto += ' + entrega';
    return { p, ajuste, taxa, total, texto, aCombinar };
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
    if (querEntrega()) $('cartAjuste').innerHTML += `<li><span>Entrega</span><b>${t.taxa === null ? 'a combinar' : reais(t.taxa)}</b></li>`;
    $('cartEntregaCampo').hidden = !soProdutos();
    $('cartEndereco').hidden = !querEntrega();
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
    erro.textContent = ''; passo(1); desenhar();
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

  // ---- etapa 1 -> etapa 2 (pagamento) ----
  function passo(n) {
    $('cartPasso1').hidden = n !== 1;
    $('cartPasso2').hidden = n !== 2;
    $('cartTitulo').innerHTML = n === 1 ? 'Meu <b>carrinho</b>' : '<b>Pagamento</b>';
    $('cartTitulo').nextElementSibling.textContent = n === 1 ? 'Confira os itens e finalize' : 'Falta pouco para concluir seu pedido';
  }
  const campo = nome => form.elements[nome].value.trim();

  function mensagem(t, situacao) {
    const msg = ['Olá! Fiz um pedido pelo site da Seven Cell.', ''];
    itens.forEach(i => {
      const d = detalhar(i);
      const valor = d.aCombinar && !d.valor ? 'a combinar' : reais(d.valor) + (d.aCombinar ? ' + a combinar' : '');
      msg.push(`• ${i.qtd ? i.qtd + 'x ' : ''}${d.titulo} (${valor})`);
      if (i.tipo === 'servico') msg.push(`  ${d.sub}`);
      else if (d.sub.includes('cor a confirmar')) msg.push('  Cor a confirmar');
    });
    msg.push('');
    if (soProdutos()) msg.push(querEntrega()
      ? `Entrega: ${campo('rua')}, ${campo('numero')}, ${campo('bairro')}${campo('ref') ? ' (' + campo('ref') + ')' : ''}`
      : 'Vou retirar na loja');
    msg.push(`Pagamento: ${t.p.nome}`, `Total: ${t.texto}`, situacao);
    return msg.join('\n');
  }
  const mandar = texto => window.open(`https://wa.me/${ZAP}?text=${encodeURIComponent(texto)}`, '_blank');

  // ---- código Pix (padrão "copia e cola" do Banco Central) ----
  const bloco = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const semAcento = (t, max) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().slice(0, max).trim();
  function crc16(texto) {
    let crc = 0xFFFF;
    for (const letra of texto) {
      crc ^= letra.charCodeAt(0) << 8;
      for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }
  function codigoPix(valor) {
    const { chave, nome, cidade } = PAGAMENTO.pix;
    const dados = bloco('00', '01') + bloco('26', bloco('00', 'br.gov.bcb.pix') + bloco('01', chave.trim())) +
      bloco('52', '0000') + bloco('53', '986') + bloco('54', valor.toFixed(2)) + bloco('58', 'BR') +
      bloco('59', semAcento(nome, 25)) + bloco('60', semAcento(cidade, 15)) + bloco('62', bloco('05', '***')) + '6304';
    return dados + crc16(dados);
  }
  window.PixUtil = { codigoPix, crc16 };

  const CADEADO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z"/><rect x="8.5" y="11" width="7" height="5.5" rx="1"/><path d="M10 11V9.5a2 2 0 0 1 4 0V11"/></svg>';
  const selo = (titulo, texto) => `<div class="seguro">${CADEADO}<div><strong>${titulo}</strong><small>${texto}</small></div></div>`;

  function mostrarPagamento(t) {
    const tela = $('cartPagar'), botao = $('pagEnviar');
    $('pagTotal').textContent = t.texto;
    botao.hidden = false;

    if (t.aCombinar) { // há serviço sem preço definido: não dá para cobrar ainda
      tela.innerHTML = '<p class="pag-aviso">Seu pedido tem serviço <b>a combinar</b>. A loja avalia o aparelho, informa o valor e só depois você paga.</p>';
      botao.textContent = 'Enviar pedido pelo WhatsApp';
      botao.onclick = () => mandar(mensagem(t, 'Aguardo o valor para pagar.'));
    } else if (t.p.nome === 'Pix') {
      const pronto = PAGAMENTO.pix.chave.trim() && PAGAMENTO.pix.nome.trim();
      if (!pronto) {
        tela.innerHTML = '<p class="pag-aviso">O Pix pelo site ainda não está ativado. Envie o pedido e a loja manda a chave pelo WhatsApp.</p>';
        botao.textContent = 'Enviar pedido pelo WhatsApp';
        botao.onclick = () => mandar(mensagem(t, 'Aguardo a chave Pix.'));
        return;
      }
    } else { // cartão: os dados são digitados só na página da empresa de pagamento
      const { link, empresa } = PAGAMENTO.cartao;
      const pronto = /^https:\/\//.test(link);
      const onde = empresa ? limpo(empresa) : 'a empresa de pagamento';
      tela.innerHTML = selo('Seus dados de cartão ficam protegidos', 'Este site não pede nem guarda número, validade ou código do cartão.') +
        (pronto ? `<p class="pag-aviso">Você vai para a página segura de <b>${onde}</b>. Digite lá o valor de <b>${reais(t.total)}</b> se for solicitado.</p>
            <a class="pix-copiar" href="${limpo(link)}" target="_blank" rel="noopener">Pagar com cartão</a>`
          : '<p class="pag-aviso">Envie o pedido e a loja manda um <b>link de pagamento seguro</b> pelo WhatsApp.</p>');
      botao.textContent = pronto ? 'Enviar pedido pelo WhatsApp' : 'Pedir link de pagamento';
      botao.onclick = () => mandar(mensagem(t, pronto ? 'Vou pagar pelo link do cartão.' : 'Aguardo o link de pagamento do cartão.'));
    }
  }

  // ---- abinha do Pix (só o QR code) ----
  const pix = $('pix');
  const pixAtivo = () => !!(PAGAMENTO.pix.chave.trim() && PAGAMENTO.pix.nome.trim());
  function abrirPix(t) {
    const codigo = codigoPix(t.total), qr = qrcode(0, 'M');
    qr.addData(codigo); qr.make();
    $('pixQr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
    $('pixValor').textContent = reais(t.total);
    $('pixNome').textContent = PAGAMENTO.pix.nome;
    $('pixTaxa').hidden = t.taxa !== null;
    $('pixCodigo').value = codigo;
    $('pixCodigo').hidden = true;
    $('pixCopiar').textContent = 'Copiar código Pix';
    $('pixCopiar').onclick = async () => {
      try { await navigator.clipboard.writeText(codigo); $('pixCopiar').textContent = 'Código copiado!'; }
      catch { $('pixCodigo').hidden = false; $('pixCodigo').select(); $('pixCopiar').textContent = 'Copie o código abaixo'; }
    };
    $('pixPaguei').onclick = () => {
      mandar(mensagem(t, 'Fiz o Pix e vou anexar o comprovante.'));
      itens = []; form.reset(); desenhar(); // pedido enviado: esvazia para não pagar duas vezes
      pix.close(); aba.close();             // volta para a página normal
      avisar('Pedido enviado! Anexe o comprovante.');
    };
    pix.showModal();
  }
  $('pixFechar').onclick = () => pix.close();
  pix.addEventListener('click', e => { if (e.target === pix) pix.close(); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    desenhar();
    const t = totais();
    if (!itens.length) return erro.textContent = 'Adicione um item antes de finalizar.';
    if (itens.some(i => detalhar(i).vencido)) return erro.textContent = 'Há um agendamento com horário que já passou.';
    if (soProdutos() && !form.elements.entrega.value) return erro.textContent = 'Escolha entre retirar na loja ou receber em casa.';
    if (querEntrega() && !(campo('rua') && campo('numero') && campo('bairro'))) return erro.textContent = 'Preencha rua, número e bairro.';
    if (!t.p) return erro.textContent = 'Escolha o meio de pagamento.';
    if (t.p.nome === 'Pix' && pixAtivo() && !t.aCombinar) return abrirPix(t);
    passo(2);
    mostrarPagamento(t);
  });
  $('pagVoltar').onclick = () => passo(1);

  // outra aba do navegador mudou o carrinho
  addEventListener('storage', e => { if (e.key === GUARDAR) { itens = JSON.parse(e.newValue) || []; if (pix.open) pix.close(); passo(1); desenhar(); } });
  desenhar();
})();
