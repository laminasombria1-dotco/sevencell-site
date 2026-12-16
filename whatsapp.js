// =====================================================================
//  WHATSAPP: transforma dados em mensagem e abre a conversa.
//  São etapas separadas: mensagemPedido() -> link() -> abrir().
//  Para usar a API oficial no futuro, troque só link()/abrir().
// =====================================================================
const Whatsapp = (() => {
  // ---------- 1. mensagem ----------
  function mensagemPedido(p) {
    const { reais } = Pedido, campo = ([n, v]) => `${n}: ${v}`, m = [];
    m.push(`*${p.loja.toUpperCase()} - Pedido pelo site*`, `Referência: ${p.referencia}`);
    m.push('', '*Cliente*', `Nome: ${p.cliente.nome}`);
    if (p.cliente.email) m.push(`E-mail: ${p.cliente.email}`);
    m.push('', '*Produtos*');
    p.itens.forEach((i, n) => {
      m.push(`${n + 1}. ${i.nome}`);
      if (i.variantes.length) m.push(`   Variante: ${i.variantes.join(', ')}`);
      m.push(`   Quantidade: ${i.quantidade}`, `   Valor unitário: ${reais(i.precoUnitCentavos)}`);
      if (i.quantidade > 1) m.push(`   Valor dos ${i.quantidade}: ${reais(i.subtotalCentavos)}`);
    });
    m.push('', '*Valores*', `Subtotal: ${reais(p.valores.subtotalCentavos)}`, `Frete: ${Pedido.textoFrete(p)}`, `Total estimado: ${Pedido.textoTotal(p)}`);
    m.push('', '*Entrega*', `Modalidade: ${p.entrega.nome}`, ...Pedido.linhasEndereco(p).map(campo));
    if (p.entrega.localizacao) m.push(`Localização (GPS): ${p.entrega.localizacao.link}`);
    if (Pedido.textoCobertura(p)) m.push(Pedido.textoCobertura(p));
    if (p.entrega.data) m.push(`Data pretendida: ${Pedido.dataBr(p.entrega.data)}`, `Horário pretendido: ${p.entrega.hora}`, 'Agendamento sujeito à confirmação do vendedor');
    m.push('', '*Pagamento*', ...Pedido.linhasPagamento(p).map(campo));
    if (p.observacoes) m.push('', '*Observações*', p.observacoes);
    m.push('', 'Aguardo a confirmação de estoque, entrega e pagamento.');
    return m.join('\n');
  }

  // s: { aparelho, servicos: [], estimativa, data, hora }
  function mensagemAssistencia(s, loja) {
    return [`*${loja.toUpperCase()} - Orçamento de assistência técnica*`, '', `Aparelho: ${s.aparelho}`, 'Serviços:', ...s.servicos.map(n => `- ${n}`), '',
      `Valor estimado no site: ${s.estimativa}`, `Dia pretendido: ${Pedido.dataBr(s.data)}`, `Horário pretendido: ${s.hora}`, '',
      'Sei que o valor depende da avaliação do aparelho e que o horário só vale depois da confirmação da loja.'].join('\n');
  }

  // ---------- 2. endereço da conversa ----------
  const valido = numero => /^\d{12,13}$/.test(numero || '');
  const link = (numero, texto) => valido(numero) ? `https://wa.me/${numero}${texto ? '?text=' + encodeURIComponent(texto) : ''}` : null;

  // ---------- 3. abertura: quem envia é sempre o cliente, dentro do WhatsApp ----------
  function abrir(endereco) {
    if (!endereco) return false;
    const janela = window.open(endereco, '_blank');
    if (!janela) return false; // navegador bloqueou: a tela mostra o link para tocar
    janela.opener = null;
    return true;
  }

  // links fixos da página seguem o número do config.js
  function aplicarNumero(cfg) {
    if (!valido(cfg.whatsapp)) return;
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a => a.href = a.href.replace(/(wa\.me\/)\d+/, `$1${cfg.whatsapp}`));
    const n = cfg.whatsapp.slice(2);
    document.querySelectorAll('[data-zap-numero]').forEach(e => e.textContent = `(${n.slice(0, 2)}) ${n.slice(2, -4)}-${n.slice(-4)}`);
  }
  return { mensagemPedido, mensagemAssistencia, link, abrir, aplicarNumero };
})();
