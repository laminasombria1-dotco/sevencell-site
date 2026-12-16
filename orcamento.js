// ===== Aba de assistência técnica (conserto + horário pretendido) =====
(() => {
  const aba = document.getElementById('orcamento'), form = document.getElementById('orcForm');
  const marca = form.elements.marca, modelo = form.elements.modelo;
  const $ = id => document.getElementById(id);
  const total = $('orcTotal'), linhas = $('orcLinhas'), erro = $('orcErro');
  const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  let escolhido = null; // celular escolhido na vitrine

  // monta as opções a partir da tabela de preços
  Object.keys(PRECOS.marcas).forEach(m => marca.add(new Option(m, m)));
  // a lista de modelos muda conforme a marca escolhida
  const NAO_SEI = 'Não sei o modelo';
  function montarModelos(escolha) {
    modelo.length = 0;
    if (!marca.value) {
      const vazio = new Option('Escolha a marca', '', true, true);
      vazio.disabled = true;
      modelo.add(vazio);
    } else {
      [NAO_SEI, ...(MODELOS[marca.value] || []), 'Outro modelo'].forEach(m => modelo.add(new Option(m, m)));
      modelo.value = [...modelo.options].some(o => o.value === escolha) ? escolha : NAO_SEI;
    }
    modelo.disabled = !marca.value;
  }
  marca.addEventListener('change', () => montarModelos());
  montarModelos();
  const opcoes = (id, tipo, campo, lista) => $(id).innerHTML = lista.map((o, i) =>
    `<label class="orc-op"><input type="${tipo}" name="${campo}" value="${i}"><span>${o.nome}</span></label>`).join('');
  opcoes('orcServicos', 'checkbox', 'servico', PRECOS.servicos);
  $('navServicos').innerHTML = PRECOS.servicos.map((s, i) =>
    `<a href="#" data-orcamento data-servico="${i}">${s.nome}</a>`).join('');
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
      : `${SEMANA[dia.getDay()]}, ${br(dia)}${hora ? ' às ' + hora + ' (a confirmar com a loja)' : ' · agora escolha o horário'}`;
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
    $('orcPronto').hidden = true; // mudou algo: a mensagem anterior não vale mais
    const nomes = l => l.length ? l.map(x => x.nome).join(', ') : 'Toque para escolher';
    $('resServicos').textContent = nomes(marcados('servico', PRECOS.servicos));
    $('resAgenda').textContent = dia && hora ? `${br(dia)} às ${hora}` : 'Toque para escolher';
  }

  // ================= LINHA DE VALORES =================
  function calcular() {
    const servicos = marcados('servico', PRECOS.servicos);
    const itens = [];
    let soma = 0, aCombinar = false, faltaMarca = false;
    servicos.forEach(s => {
      if (s.valor === null) { itens.push([s.nome, 'A combinar']); aCombinar = true; }
      else if (!marca.value) faltaMarca = true;
      else { const v = s.valor * PRECOS.marcas[marca.value]; itens.push([s.nome, reais(v)]); soma += v; }
    });
    let texto = reais(soma);
    if (!servicos.length) texto = 'Escolha o serviço';
    else if (faltaMarca) texto = 'Escolha a marca';
    else if (aCombinar) texto = soma ? `${reais(soma)} + a combinar` : 'A combinar';

    linhas.innerHTML = itens.map(([n, v]) => `<li><span>${n}</span><b>${v}</b></li>`).join('');
    total.textContent = texto;
    total.classList.remove('pisca'); void total.offsetWidth; total.classList.add('pisca');
  }
  form.addEventListener('change', () => { erro.textContent = ''; resumos(); calcular(); });

  // ================= ABRIR / FECHAR =================
  function preencher(card) {
    const m = card.dataset.marca || '';
    marca.value = m in PRECOS.marcas ? m : (m ? 'Outra' : '');
    montarModelos((card.dataset.modelo || '').replace(/ \d+GB$/, ''));
  }
  function abrir() {
    if (escolhido && !marca.value) preencher(escolhido);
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
    // tocar no celular do centro (fora do botão) só lembra o modelo
    const card = e.target.closest('.sc-card.produto');
    if (card && card.classList.contains('active') && !e.target.closest('.btn')) escolhido = card;
    const botao = e.target.closest('[data-orcamento]'); // só o botão Serviços Técnicos abre esta aba
    if (botao) {
      e.preventDefault();
      const i = botao.dataset.servico;
      if (i !== undefined) form.querySelector(`[name=servico][value="${i}"]`).checked = true;
      abrir();
    }
  });

  // ================= PEDIR ORÇAMENTO PELO WHATSAPP =================
  function cobrar(texto, abaId) {
    erro.textContent = texto;
    const d = $(abaId);
    d.open = true;
    d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const servicos = marcados('servico', PRECOS.servicos);
    if (!servicos.length) return cobrar('Escolha pelo menos um serviço.', 'abaServicos');
    if (!dia || !hora || !horariosDe(dia).includes(hora)) { desenharHorarios(); return cobrar('Escolha o dia e o horário pretendidos.', 'abaAgenda'); }
    const endereco = Whatsapp.link(COMERCIAL.whatsapp, Whatsapp.mensagemAssistencia({
      aparelho: modelo.value === NAO_SEI ? `${marca.value} (modelo não informado)` : `${marca.value} ${modelo.value}`,
      servicos: servicos.map(s => s.nome), estimativa: total.textContent.replace(/\u00a0/g, ' '), data: chave(dia), hora }, COMERCIAL.loja));
    if (!endereco) { erro.textContent = 'O WhatsApp da loja está sem número no momento. Tente mais tarde.'; return; }
    Whatsapp.abrir(endereco);
    $('orcLink').href = endereco; // as escolhas continuam na tela, para corrigir ou enviar de novo
    $('orcPronto').hidden = false;
  });
})();
