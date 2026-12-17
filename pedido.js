// =====================================================================
//  PEDIDO: regras e dados, sem tela e sem WhatsApp.
//  Tudo aqui recebe a configuração comercial como parâmetro (ver config.js).
//  Dinheiro sempre em CENTAVOS (inteiro), igual à estrutura do Supabase.
// =====================================================================
const Pedido = (() => {
  const A_CONFIRMAR = 'A confirmar pelo WhatsApp';
  const MOMENTOS = { antecipado: 'Pagamento antecipado', entrega: 'Pagamento na entrega', retirada: 'Pagamento na retirada' };
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const MAX_QTD = 20;

  const numero = v => typeof v === 'number' && Number.isFinite(v) && v >= 0;
  const centavos = v => Math.round(v * 100);
  const reais = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/ /g, ' ');
  const simples = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const dataBr = d => d.split('-').reverse().join('/');
  const dois = n => String(n).padStart(2, '0');
  const chaveData = d => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  // tira caracteres de controle e emoji cortado ao meio (quebraria o link do WhatsApp)
  const limpar = (t, max, linhas = false) => String(t ?? '').slice(0, max)
    .replace(/\r\n?/g, '\n').replace(linhas ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\p{Surrogate}/gu, '').trim();

  // ---------- consultas à configuração ----------
  const modalidades = cfg => (cfg.modalidades || []).filter(m => m.ativa);
  const modalidade = (cfg, id) => modalidades(cfg).find(m => m.id === id) || null;
  const ehEntrega = id => id === 'entrega' || id === 'agendada';
  // só as combinações que funcionam com a modalidade escolhida
  const momentosPossiveis = (cfg, modalidadeId, formaId) => {
    const m = modalidade(cfg, modalidadeId), f = (cfg.formasPagamento || []).find(x => x.ativa && x.id === formaId);
    return m && f ? m.momentos.filter(x => f.momentos.includes(x)) : [];
  };
  const formasPossiveis = (cfg, modalidadeId) =>
    (cfg.formasPagamento || []).filter(f => f.ativa && momentosPossiveis(cfg, modalidadeId, f.id).length);

  const limiteParcelas = cfg => Number.isInteger(cfg.limiteParcelas) && cfg.limiteParcelas >= 2 ? cfg.limiteParcelas : null;
  function textoJuros(cfg) {
    const j = cfg.juros;
    if (!j) return A_CONFIRMAR;
    const partes = [];
    if (j.semJurosAte >= 2) partes.push(`até ${j.semJurosAte}x sem juros`);
    if (numero(j.percentualMes) && j.percentualMes > 0) partes.push(`${String(j.percentualMes).replace('.', ',')}% ao mês ${partes.length ? 'acima disso' : ''}`.trim());
    return partes.join(', ') || A_CONFIRMAR;
  }

  // 'atendida' = está na lista · 'a_confirmar' = lista não cadastrada · 'fora' = não está na lista
  function cobertura(cfg, cidade, bairro) {
    const c = (cfg.cidades || []).find(x => simples(x.nome) === simples(cidade));
    if (!c) return 'fora';
    if (!Array.isArray(c.bairros) || !c.bairros.length) return 'a_confirmar';
    return c.bairros.some(b => simples(b) === simples(bairro)) ? 'atendida' : 'fora';
  }

  // null = frete desconhecido (nunca vira zero)
  function frete(cfg, modalidadeId, situacao) {
    if (modalidadeId === 'retirada') return 0;
    if (!ehEntrega(modalidadeId) || !numero(cfg.freteFixo) || situacao === 'fora') return null;
    return centavos(cfg.freteFixo);
  }

  // ---------- validação: devolve [{ campo, texto }] ----------
  function validarEntrega(d, cfg, agora = new Date()) {
    const erros = [], falta = (campo, texto) => erros.push({ campo, texto });
    if (limpar(d.nome, 80).length < 2) falta('nome', 'Escreva o seu nome.');
    const email = limpar(d.email, 100);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email)) falta('email', 'E-mail incompleto. Confira (ex.: nome@gmail.com) ou deixe em branco.');
    if (!modalidade(cfg, d.modalidade)) falta('modalidade', 'Escolha como quer receber o pedido.');
    if (ehEntrega(d.modalidade)) {
      if (!limpar(d.cidade, 50)) falta('cidade', 'Escolha a cidade.');
      if (!limpar(d.bairro, 50)) falta('bairro', 'Escreva o bairro.');
      // com a localização do GPS, rua e número viram complemento
      if (!d.localizacao) {
        if (!limpar(d.rua, 80)) falta('rua', 'Escreva o endereço (rua ou avenida).');
        if (!limpar(d.numero, 12)) falta('numero', 'Escreva o número. Se não tiver, escreva S/N.');
      }
    }
    if (d.modalidade === 'agendada') {
      const [, a, m, dia] = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d.data || '') || [];
      const data = a && new Date(+a, m - 1, +dia), hoje = chaveData(agora);
      if (!data || chaveData(data) !== d.data) falta('data', 'Escolha a data.');
      else if (d.data < hoje) falta('data', 'Essa data já passou. Escolha outra.');
      else if (cfg.diasEntrega?.length && !cfg.diasEntrega.includes(data.getDay())) falta('data', `Não entregamos nesse dia. Dias de entrega: ${textoDias(cfg)}.`);
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(d.hora || '')) falta('hora', 'Escolha o horário.');
      else if (cfg.horariosEntrega?.length && !cfg.horariosEntrega.includes(d.hora)) falta('hora', 'Escolha um dos horários da lista.');
      else if (d.data === hoje && d.hora <= `${dois(agora.getHours())}:${dois(agora.getMinutes())}`) falta('hora', 'Esse horário já passou. Escolha outro.');
    }
    return erros;
  }
  function validarPagamento(d, cfg) {
    const erros = [];
    if (!formasPossiveis(cfg, d.modalidade).some(f => f.id === d.forma)) erros.push({ campo: 'forma', texto: 'Escolha a forma de pagamento.' });
    else if (!momentosPossiveis(cfg, d.modalidade, d.forma).includes(d.momento)) erros.push({ campo: 'momento', texto: 'Escolha quando quer pagar.' });
    const limite = limiteParcelas(cfg), n = Number(d.parcelas);
    if (d.forma === 'parcelado' && limite && !(Number.isInteger(n) && n >= 2 && n <= limite))
      erros.push({ campo: 'parcelas', texto: 'Escolha em quantas vezes quer pagar.' });
    return erros;
  }
  const textoDias = cfg => cfg.diasEntrega?.length ? cfg.diasEntrega.map(n => DIAS[n]).join(', ') : A_CONFIRMAR;

  // código só para cliente e vendedor acharem a conversa; não é número de pedido registrado
  function novaReferencia(agora = new Date()) {
    const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const sorteio = crypto.getRandomValues(new Uint8Array(4));
    return `SC-${chaveData(agora).slice(2).replace(/-/g, '')}-${[...sorteio].map(n => letras[n % letras.length]).join('')}`;
  }

  // ---------- monta o pedido (objeto simples, pronto para virar JSON) ----------
  // itens: [{ tipo, nome, variantes: [], quantidade, precoUnitCentavos }]
  function montar(itens, d, cfg, referencia) {
    const linhas = itens.map(i => ({ ...i, subtotalCentavos: i.precoUnitCentavos * i.quantidade }));
    const subtotal = linhas.reduce((s, i) => s + i.subtotalCentavos, 0);
    const mod = modalidade(cfg, d.modalidade), levar = ehEntrega(d.modalidade);
    const situacao = levar ? cobertura(cfg, d.cidade, d.bairro) : null;
    const valorFrete = frete(cfg, d.modalidade, situacao);
    const forma = (cfg.formasPagamento || []).find(f => f.id === d.forma);

    const pendencias = [];
    if (valorFrete === null) pendencias.push('frete');
    let parcelamento = null;
    if (d.forma === 'parcelado') {
      const limite = limiteParcelas(cfg), parcelas = limite ? Number(d.parcelas) || null : null;
      parcelamento = { parcelas, limite, juros: textoJuros(cfg) };
      // o site não calcula juros: só há total se a escolha for comprovadamente sem juros
      if (!parcelas || !(cfg.juros?.semJurosAte >= parcelas)) pendencias.push('parcelamento');
    }

    return {
      referencia, loja: cfg.loja,
      cliente: { nome: limpar(d.nome, 80), email: limpar(d.email, 100) || null },
      itens: linhas,
      entrega: {
        modalidade: d.modalidade, nome: mod ? mod.nome : '', cobertura: situacao,
        endereco: levar ? { cidade: limpar(d.cidade, 50), bairro: limpar(d.bairro, 50), rua: limpar(d.rua, 80), numero: limpar(d.numero, 12),
          complemento: limpar(d.complemento, 60), pontoReferencia: limpar(d.ref, 80) } : null,
        localizacao: levar && d.localizacao ? { ...d.localizacao } : null,
        data: d.modalidade === 'agendada' ? d.data : null,
        hora: d.modalidade === 'agendada' ? d.hora : null
      },
      pagamento: { forma: d.forma, formaNome: forma ? forma.nome : '', momento: d.momento, momentoNome: MOMENTOS[d.momento] || '', parcelamento },
      observacoes: limpar(d.observacoes, 300, true) || null,
      valores: { subtotalCentavos: subtotal, freteCentavos: valorFrete,
        totalCentavos: pendencias.length ? null : subtotal + valorFrete, pendencias }
    };
  }

  // ---------- textos usados na tela E na mensagem, para nunca divergirem ----------
  const textoFrete = p => p.entrega.modalidade === 'retirada' ? 'Sem frete (retirada na loja)'
    : p.valores.freteCentavos === null ? A_CONFIRMAR : p.valores.freteCentavos === 0 ? 'Grátis' : reais(p.valores.freteCentavos);
  const textoTotal = p => p.valores.totalCentavos === null ? A_CONFIRMAR : reais(p.valores.totalCentavos);
  const textoCobertura = p => ({ a_confirmar: 'Atendimento no bairro sujeito à confirmação do vendedor',
    fora: 'Fora da lista de locais atendidos: sujeito à confirmação do vendedor' }[p.entrega.cobertura] || '');
  function linhasEndereco(p) {
    const e = p.entrega.endereco; if (!e) return [];
    return [['Endereço', [e.rua, e.numero].filter(Boolean).join(', ')], ['Bairro', e.bairro], ['Cidade', e.cidade],
      ['Complemento', e.complemento], ['Ponto de referência', e.pontoReferencia]].filter(([, v]) => v);
  }
  function linhasPagamento(p) {
    const g = p.pagamento, l = [['Forma', g.formaNome], ['Momento', g.momentoNome]];
    if (g.parcelamento) l.push(['Parcelas', g.parcelamento.parcelas ? `Prefiro em ${g.parcelamento.parcelas}x` : `Quero parcelar. ${A_CONFIRMAR}`],
      ['Juros', g.parcelamento.juros]);
    return l;
  }

  return { A_CONFIRMAR, MOMENTOS, MAX_QTD, reais, centavos, dataBr, chaveData, simples, limpar, modalidades, modalidade, ehEntrega, formasPossiveis, momentosPossiveis,
    limiteParcelas, textoJuros, textoDias, cobertura, frete, validarEntrega, validarPagamento, novaReferencia, montar,
    textoFrete, textoTotal, textoCobertura, linhasEndereco, linhasPagamento };
})();
