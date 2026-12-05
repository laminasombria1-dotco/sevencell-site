// =====================================================================
//  CONFIGURAÇÃO DE PAGAMENTO E ENTREGA  (só o dono da loja mexe aqui)
// =====================================================================
const PAGAMENTO = {
  pix: {
    chave: '5be9e257-f854-4c08-8f45-1ea0e3184fff',   // sua chave Pix. De preferência a chave ALEATÓRIA. Celular: +5598999999999 · CPF: só números
    nome: 'Danilo de Ribamar do Carmo',    // nome do titular da conta (até 25 letras)
    cidade: 'SAO LUIS'
  },
  cartao: {
    link: '',    // link de pagamento da sua conta (Mercado Pago, PagSeguro, InfinitePay...). Começa com https://
    empresa: ''  // nome da empresa do link, ex.: 'Mercado Pago'
  },
  taxaEntrega: null  // valor em reais, ex.: 15. Deixe null para "a combinar"
};
