// =====================================================================
//  TABELA DE VALORES DA ABA DE ORÇAMENTO
//  ATENÇÃO: os valores abaixo são EXEMPLOS. Troque pelos preços da loja.
//  Mude só os números e salve. Use ponto para centavos (ex.: 89.90).
// =====================================================================
const PRECOS = {
  // Preço base de cada serviço. null = "a combinar após avaliar o aparelho"
  servicos: [
    { nome: 'Troca de tela (display)',            valor: 250 },
    { nome: 'Troca somente do vidro',             valor: 180 },
    { nome: 'Troca de bateria',                   valor: 130 },
    { nome: 'Conector de carga',                  valor: 90 },
    { nome: 'Troca de câmera',                    valor: 160 },
    { nome: 'Alto-falante ou microfone',          valor: 90 },
    { nome: 'Botões (volume ou liga/desliga)',    valor: 80 },
    { nome: 'Troca da tampa traseira',            valor: 120 },
    { nome: 'Aparelho molhado (desoxidação)',     valor: 150 },
    { nome: 'Reparo em placa',                    valor: 250 },
    { nome: 'Software, travamento ou formatação', valor: 80 },
    { nome: 'Backup ou transferência de dados',   valor: 60 },
    { nome: 'Aplicação de película',              valor: 30 },
    { nome: 'Limpeza interna',                    valor: 60 },
    { nome: 'Outro / não sei o defeito',          valor: null }
  ],

  // Acessórios (o cliente pode marcar vários)
  acessorios: [
    { nome: 'Capinha',                  valor: 30 },
    { nome: 'Película',                 valor: 25 },
    { nome: 'Carregador',               valor: 50 },
    { nome: 'Cabo USB',                 valor: 25 },
    { nome: 'Fone de ouvido com fio',   valor: 30 },
    { nome: 'Fone Bluetooth',           valor: 90 },
    { nome: 'Power bank',               valor: 110 },
    { nome: 'Suporte veicular',         valor: 40 }
  ],

  // Multiplica o preço do serviço conforme a marca (1 = preço base)
  marcas: {
    'Apple': 1.8, 'Samsung': 1.2, 'Motorola': 1, 'Xiaomi': 1,
    'Realme': 1, 'LG': 1, 'Asus': 1.1, 'Outra': 1
  },

  // ajuste em %: negativo = desconto, positivo = acréscimo
  pagamento: [
    { nome: 'Pix',                ajuste: 0 },
    { nome: 'Dinheiro',           ajuste: 0 },
    { nome: 'Cartão de débito',   ajuste: 0 },
    { nome: 'Cartão de crédito',  ajuste: 0 }
  ]
};

// =====================================================================
//  AGENDA: dias e horários de atendimento
//  ATENÇÃO: os horários abaixo são EXEMPLOS. Troque pelos da loja.
// =====================================================================
const SEMANA_UTIL = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];
const AGENDA = {
  textoFuncionamento: 'Segunda a sexta, 8h às 18h · Sábado, 8h às 12h · Domingo fechado',

  // horários que o cliente pode escolher (0 = domingo ... 6 = sábado). [] = fechado
  horarios: {
    0: [],
    1: SEMANA_UTIL, 2: SEMANA_UTIL, 3: SEMANA_UTIL, 4: SEMANA_UTIL, 5: SEMANA_UTIL,
    6: ['08:00', '09:00', '10:00', '11:00']
  },

  // feriados que se repetem todo ano, no formato 'mês-dia'
  feriadosFixos: ['01-01', '04-21', '05-01', '07-28', '09-07', '09-08', '10-12', '11-02', '11-15', '11-20', '12-25'],

  // outros dias fechados (feriados móveis, folgas), no formato 'ano-mês-dia'
  datasFechadas: ['2027-02-08', '2027-02-09', '2027-03-26', '2027-05-27'],

  diasAdiante: 60,      // até quantos dias à frente dá para agendar
  antecedenciaMin: 60   // no mesmo dia, mínimo de minutos de antecedência
};
