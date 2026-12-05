// ===== Aba de orçamento =====
(() => {
  const ZAP = '5598984944528';
  const aba = document.getElementById('orcamento'), form = document.getElementById('orcForm');
  const marca = form.elements.marca, modelo = form.elements.modelo;
  const $ = id => document.getElementById(id);
  const total = $('orcTotal'), linhas = $('orcLinhas'), erro = $('orcErro');
  const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  let escolhido = null; // celular escolhido na vitrine
  let oferta = null;    // { nome, preco } do aparelho que pode ser comprado
  const comprar = form.elements.comprar;
  const compra = () => oferta && comprar.checked ? oferta : null;

  // monta as opções a partir da tabela de preços
  Object.keys(PRECOS.marcas).forEach(m => marca.add(new Option(m, m)));
  const opcoes = (id, tipo, campo, lista) => $(id).innerHTML = lista.map((o, i) =>
    `<label class="orc-op"><input type="${tipo}" name="${campo}" value="${i}"><span>${o.nome}</span></label>`).join('');
  opcoes('orcServicos', 'checkbox', 'servico', PRECOS.servicos);
  opcoes('orcAcessorios', 'checkbox', 'acessorio', PRECOS.acessorios);
  opcoes('orcPagamento', 'radio', 'pagamento', PRECOS.pagamento);
  const marcados = (campo, lista) => [...form.querySelectorAll(`[name=${campo}]:checked`)].map(c => lista[c.value]);

  // ================= CALENDÁRIO =================
  const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const dois = n => String(n).padStart(2, '0');
  const chave = d => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  const br = d => `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()}`;
  let mes = null, dia = null, hora = null;

  // horários ainda livres em um dia (lista vazia = dia indisponível)
  function horariosDe(d) {
    const agora = new Date(), hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
    const limite = new Date(hoje); limite.setDate(limite.getDate() + AGENDA.diasAdiante);
    const k = chave(d);
    if (d < hoje || d > limite || AGENDA.feriadosFixos.includes(k.slice(5)) || AGENDA.datasFechadas.includes(k)) return [];
    const lista = AGENDA.horarios[d.getDay()] || [];
    if (k !== chave(hoje)) return lista;
    return lista.filter(h => {
      const [hh, mm] = h.split(':').map(Number);
      return hh * 60 + mm > agora.getHours() * 60 + agora.getMinutes() + AGENDA.antecedenciaMin;
    });
  }

  function desenharCalendario() {
    const ano = mes.getFullYear(), m = mes.getMonth(), agora = new Date();
    $('calMes').textContent = `${MESES[m]} ${ano}`;
    $('calAnt').disabled = ano === agora.getFullYear() && m === agora.getMonth();
    const limite = new Date(); limite.setDate(limite.getDate() + AGENDA.diasAdiante);
    $('calProx').disabled = new Date(ano, m + 1, 1) > limite;

    let html = '<i></i>'.repeat(new Date(ano, m, 1).getDay());
    const dias = new Date(ano, m + 1, 0).getDate();
    for (let n = 1; n <= dias; n++) {
      const d = new Date(ano, m, n), livre = horariosDe(d).length > 0, sel = !!dia && chave(d) === chave(dia);
      html += `<button type="button" data-dia="${n}" class="${sel ? 'sel' : ''}" ${livre ? '' : 'disabled'}
        aria-label="${br(d)}${livre ? '' : ' indisponível'}" aria-pressed="${sel}">${n}</button>`;
    }
    $('calDias').innerHTML = html;
  }

  function desenharHorarios() {
    const lista = dia ? horariosDe(dia) : [];
    if (!lista.includes(hora)) hora = null;
    $('calHoras').innerHTML = lista.map(h =>
      `<button type="button" data-hora="${h}" class="${h === hora ? 'sel' : ''}" aria-pressed="${h === hora}">${h}</button>`).join('');
    $('calEscolha').textContent = !dia ? 'Escolha um dia claro no calendário.'
      : `${SEMANA[dia.getDay()]}, ${br(dia)}${hora ? ' às ' + hora : ' · agora escolha o horário'}`;
  }

  $('calDias').onclick = e => {
    const b = e.target.closest('[data-dia]'); if (!b || b.disabled) return;
    dia = new Date(mes.getFullYear(), mes.getMonth(), +b.dataset.dia);
    erro.textContent = ''; desenharCalendario(); desenharHorarios(); resumos();
  };
  $('calHoras').onclick = e => {
    const b = e.target.closest('[data-hora]'); if (!b) return;
    hora = b.dataset.hora; erro.textContent = ''; desenharHorarios(); resumos();
  };
  $('calAnt').onclick = () => { mes = new Date(mes.getFullYear(), mes.getMonth() - 1, 1); desenharCalendario(); };
  $('calProx').onclick = () => { mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1); desenharCalendario(); };
  $('calFuncionamento').textContent = AGENDA.textoFuncionamento;

  // texto que aparece em cada aba fechada
  function resumos() {
    const nomes = l => l.length ? l.map(x => x.nome).join(', ') : 'Toque para escolher';
    $('resServicos').textContent = nomes(marcados('servico', PRECOS.servicos));
    $('resAcessorios').textContent = nomes(marcados('acessorio', PRECOS.acessorios));
    $('resAgenda').textContent = dia && hora ? `${br(dia)} às ${hora}` : 'Toque para escolher';
  }

  // ================= LINHA DE VALORES =================
  function calcular() {
    const servicos = marcados('servico', PRECOS.servicos), extras = marcados('acessorio', PRECOS.acessorios);
    const p = PRECOS.pagamento[form.elements.pagamento.value];
    const itens = [];
    let soma = 0, aCombinar = false, faltaMarca = false;
    const somar = (nome, valor) => { itens.push([nome, reais(valor)]); soma += valor; };

    const aparelho = compra();
    if (aparelho) somar(`Aparelho: ${aparelho.nome}`, aparelho.preco);
    servicos.forEach(s => {
      if (s.valor === null) { itens.push([s.nome, 'A combinar']); aCombinar = true; }
      else if (!marca.value) faltaMarca = true;
      else somar(s.nome, s.valor * PRECOS.marcas[marca.value]);
    });
    extras.forEach(x => somar(x.nome, x.valor));
    if (soma && p && p.ajuste) somar(`${p.nome} (${p.ajuste > 0 ? '+' : ''}${p.ajuste}%)`, soma * p.ajuste / 100);

    let texto = reais(soma);
    if (!aparelho && !servicos.length && !extras.length) texto = 'Escolha o serviço';
    else if (faltaMarca) texto = 'Escolha a marca';
    else if (aCombinar) texto = soma ? `${reais(soma)} + a combinar` : 'A combinar';

    linhas.innerHTML = itens.map(([n, v]) => `<li><span>${n}</span><b>${v}</b></li>`).join('');
    total.textContent = texto;
    total.classList.remove('pisca'); void total.offsetWidth; total.classList.add('pisca');
  }
  form.addEventListener('change', () => { erro.textContent = ''; resumos(); calcular(); });

  // ================= ABRIR / FECHAR =================
  function mostrarOferta() {
    $('orcCompra').hidden = !oferta;
    if (oferta) $('orcCompraPreco').textContent = reais(oferta.preco);
    else comprar.checked = false;
  }
  // se o cliente trocar a marca ou o modelo, o aparelho da vitrine deixa de valer
  const largarOferta = () => { if (oferta) { oferta = null; mostrarOferta(); calcular(); } };
  marca.addEventListener('change', largarOferta);
  modelo.addEventListener('input', largarOferta);
  function preencher(card) {
    const m = card.dataset.marca || '';
    marca.value = m in PRECOS.marcas ? m : (m ? 'Outra' : '');
    modelo.value = card.dataset.modelo || card.querySelector('h3')?.textContent || '';
    const preco = Number(card.dataset.preco);
    oferta = preco ? { nome: modelo.value, preco } : null;
    mostrarOferta();
  }
  function abrir(querComprar) {
    if (escolhido) preencher(escolhido);
    if (querComprar) comprar.checked = true;
    if (dia && !horariosDe(dia).length) dia = null;
    const base = dia || new Date();
    mes = new Date(base.getFullYear(), base.getMonth(), 1);
    erro.textContent = '';
    desenharCalendario(); desenharHorarios(); resumos(); calcular();
    if (!aba.open) { aba.showModal(); raiosNeon(aba); }
    document.documentElement.classList.add('orc-aberto');
  }
  aba.addEventListener('close', () => document.documentElement.classList.remove('orc-aberto'));
  $('orcFechar').onclick = () => aba.close();
  aba.addEventListener('click', e => { if (e.target === aba) aba.close(); }); // clique fora

  document.addEventListener('click', e => {
    const card = e.target.closest('.sc-card.produto');
    if (card) {
      // tocar no celular do centro marca como escolhido; "Quero este" já abre o orçamento
      if (!card.classList.contains('active')) return;
      document.querySelectorAll('.sc-card.escolhido').forEach(c => c.classList.remove('escolhido'));
      card.classList.add('escolhido'); escolhido = card;
    }
    const botao = e.target.closest('[data-orcamento], .sc-card.produto .btn');
    if (botao && !e.defaultPrevented) { e.preventDefault(); abrir(!!card); }
  });

  // ================= ENVIAR PELO WHATSAPP =================
  function cobrar(texto, abaId) {
    erro.textContent = texto;
    const d = $(abaId);
    d.open = true;
    d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const servicos = marcados('servico', PRECOS.servicos), extras = marcados('acessorio', PRECOS.acessorios);
    const p = PRECOS.pagamento[form.elements.pagamento.value];
    if (!compra() && !servicos.length && !extras.length) return cobrar('Escolha um serviço ou um acessório.', 'abaServicos');
    if (!dia || !hora || !horariosDe(dia).includes(hora)) { desenharHorarios(); return cobrar('Escolha o dia e o horário do agendamento.', 'abaAgenda'); }
    if (!p) return cobrar('Escolha o meio de pagamento.', 'orcPagamentoCampo');
    const msg = [
      'Olá! Quero agendar pelo site da Seven Cell.',
      `Aparelho: ${marca.value} ${modelo.value.trim()}`,
      `Comprar: ${compra() ? `${compra().nome} (${reais(compra().preco)})` : 'Não'}`,
      `Serviços: ${servicos.map(s => s.nome).join(', ') || 'Nenhum'}`,
      `Acessórios: ${extras.map(a => a.nome).join(', ') || 'Nenhum'}`,
      `Agendamento: ${SEMANA[dia.getDay()]}, ${br(dia)} às ${hora}`,
      `Pagamento: ${p.nome}`,
      `Valor estimado: ${total.textContent}`
    ].join('\n');
    window.open(`https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`, '_blank');
  });
})();
