// =====================================================================
//  CONFIGURAÇÃO COMERCIAL DA SEVEN CELL  (só o dono da loja mexe aqui)
//
//  null = "ainda não definido": o site mostra "A confirmar pelo WhatsApp".
//  Não use 0 no lugar de null: frete 0 quer dizer FRETE GRÁTIS de verdade.
//
//  Este arquivo só tem dados (nada de tela). No futuro, o painel pode
//  entregar este mesmo objeto pronto, sem mudar o resto do site.
// =====================================================================
const COMERCIAL = {
  loja: 'Seven Cell',

  // só números: 55 + DDD + número
  whatsapp: '5598984944528',

  // valor fixo em reais, ex.: 15 ou 12.50
  freteFixo: null,

  // cidades atendidas. "bairros": null = lista ainda não cadastrada;
  // depois, preencha assim: bairros: ['Cohab', 'Turu']
  cidades: [
    { nome: 'São Luís',            bairros: null },
    { nome: 'São José de Ribamar', bairros: null }
  ],

  // entrega agendada
  diasEntrega: null,      // 0 = domingo ... 6 = sábado. Ex.: [1, 2, 3, 4, 5, 6]
  horariosEntrega: null,  // ex.: ['09:00', '14:00', '17:00']

  // parcelamento no cartão
  limiteParcelas: null,   // ex.: 12
  juros: null,            // ex.: { semJurosAte: 3, percentualMes: 2.5 }

  // ativa: false esconde a opção. "momentos" = quando dá para pagar
  modalidades: [
    { id: 'retirada', nome: 'Retirada na loja',    dica: 'Sem frete',                  ativa: true, momentos: ['antecipado', 'retirada'] },
    { id: 'entrega',  nome: 'Entrega no endereço', dica: 'Levamos até você',           ativa: true, momentos: ['antecipado', 'entrega'] },
    { id: 'agendada', nome: 'Entrega agendada',    dica: 'Você sugere o dia e a hora', ativa: true, momentos: ['antecipado', 'entrega'] }
  ],
  formasPagamento: [
    { id: 'pix',       nome: 'Pix',                          ativa: true, momentos: ['antecipado', 'entrega', 'retirada'] },
    { id: 'cartao',    nome: 'Cartão de crédito',            ativa: true, momentos: ['antecipado', 'entrega', 'retirada'] },
    { id: 'dinheiro',  nome: 'Dinheiro',                     ativa: true, momentos: ['entrega', 'retirada'] },
    { id: 'parcelado', nome: 'Cartão de crédito parcelado',  ativa: true, momentos: ['antecipado', 'entrega', 'retirada'] }
  ]
};
