// =====================================================================
//  CELULARES SAMSUNG E MOTOROLA DA LOJA  (tabela de dezembro)
//  Para mudar preço, troque o número. Para tirar do site, apague a linha.
//  FOTO: salve na pasta img com o nome indicado em "foto" que ela aparece sozinha.
// =====================================================================
const PRODUTOS = [
  //  marca       modelo                RAM  memória  cor             preço     foto
  ['Samsung',  'Galaxy S25 FE',      8, 256, 'Preto',        3490,    'galaxy-s25-fe-8-256'],
  ['Samsung',  'Galaxy A08',         4, 128, 'Verde',        1070,    'galaxy-a08-4-128'],
  ['Samsung',  'Galaxy A07',         4, 128, 'Preto',        1000,    'galaxy-a07-4-128'],
  ['Samsung',  'Galaxy A07 5G',      4, 128, 'Grafite',      1100,    'galaxy-a07-5g-4-128'],
  ['Samsung',  'Galaxy A17 5G',      8, 256, 'Preto',        1750,    'galaxy-a17-5g-8-256'],
  ['Samsung',  'Galaxy A27 5G',      6, 128, 'Rosa',         1800,    'galaxy-a27-5g-6-128'],
  ['Samsung',  'Galaxy A27',         8, 256, 'Rosa',         1910,    'galaxy-a27-8-256'],
  ['Samsung',  'Galaxy A36 5G',      6, 128, 'Branco',       1800,    'galaxy-a36-5g-6-128'],
  ['Samsung',  'Galaxy A37 5G',      6, 128, 'Branco',       1900,    'galaxy-a37-5g-6-128'],
  ['Samsung',  'Galaxy A37 5G',      8, 256, 'Lilás',        1900,    'galaxy-a37-5g-8-256'],
  ['Samsung',  'Galaxy A57 5G',      8, 256, 'Grafite',      2553,    'galaxy-a57-5g-8-256'],
  ['Samsung',  'Galaxy A55 5G',      8, 256, 'Preto',        1799.99, 'galaxy-a55-5g-8-256'],
  ['Motorola', 'Moto G06',           4, 128, 'Azul marinho',  900,    'moto-g06-4-128'],
  ['Motorola', 'Moto G17',           8, 256, 'Grafite',      1510,    'moto-g17-8-256'],
  ['Uranyx',   'A17 Pro Max',        4, 128, 'Laranja',      1500,    'uranyx-a17-pro-max-128-laranja'],
  ['Uranyx',   'A17 Pro Max',        4, 128, 'Preto',        1500,    'uranyx-a17-pro-max-128-preto'],
  ['Uranyx',   'A17 Pro Max',        4, 256, 'Preto',        1490,    'uranyx-a17-pro-max-256-preto'],
  ['Uranyx',   'A17 Pro Max',        4, 256, 'Branco',       1490,    'uranyx-a17-pro-max-256-branco'],
  ['Uranyx',   'A18 Pro Max',        6, 128, 'Grafite',      1699.99, 'uranyx-a18-pro-max-grafite'],
  ['Uranyx',   'A18 Pro Max',        6, 128, 'Bordô',        1690,    'uranyx-a18-pro-max-bordo'],
  ['Uranyx',   'A18 Pro Max',        6, 128, 'Azul',         1690,    'uranyx-a18-pro-max-azul'],
  ['Uranyx',   'A18 Pro Max',        6, 128, 'Prata',        1690,    'uranyx-a18-pro-max-prata'],
  ['Uranyx',   'A18 Pro Max',        4, 128, 'Laranja',      1680,    'uranyx-a18-pro-max-laranja'],
  ['Uranyx',   'A18 Pro Max',        4, 128, 'Prata',        1680,    'uranyx-a18-pro-max-prata']
].map(([marca, modelo, ram, gb, cor, preco, foto]) =>
  ({ marca, modelo, ram, gb, cor, preco, foto: `img/${foto}.jpg`,
     nome: `${marca === 'Uranyx' ? 'Uranyx ' : ''}${modelo} ${ram ? ram + '/' : ''}${gb}GB ${cor}` }));

// linhas extras na ficha, por marca ou por "marca modelo" (o que não estiver aqui não aparece)
const FICHA = {
  'Samsung':  [['Condição', 'Lacrado']],
  'Motorola': [['Condição', 'Lacrado']],
  // A18: só o que as fontes confirmam. Câmera ficou de fora (anúncios se contradizem).
  'Uranyx A18 Pro Max': [['Tela', '6,65" 120 Hz'], ['Bateria', '5160 mAh'], ['Rede', '4G'], ['NFC', 'Sim'], ['Sistema', 'Android 16']],
  'Uranyx A17 Pro Max': [['Tela', '6,75" 120 Hz'], ['Câmera', '13 MP'], ['Bateria', '5160 mAh'], ['Rede', '4G']]
};

// =====================================================================
//  IPHONES DE VITRINE: cores disponíveis e saúde da bateria (dezembro)
//  O PREÇO continua nos cards da vitrine, no index.html.
//  FOTO de cada cor: salve em img como iphone-<modelo>-<cor>.jpg
//  (tudo minúsculo e sem acento, ex.: iphone-14-lilas.jpg)
// =====================================================================
const IPHONES = {
  //  modelo        bateria  cores
  '16 Pro Max': [90,  ['Grafite']],
  '16 Pro':     [90,  ['Dourado', 'Grafite']],
  '16':         [86,  ['Rosa', 'Azul']],
  '15 Pro Max': [87,  ['Grafite', 'Natural']],
  '15 Pro':     [90,  ['Natural', 'Grafite', 'Azul']],
  '15 Plus':    [90,  ['Azul']],
  '15':         [85,  ['Rosa', 'Azul']],
  '14 Pro Max': [85,  ['Branco']],
  '14 Pro':     [88,  ['Preto']],
  '14':         [86,  ['Branco', 'Preto', 'Lilás']],
  '13 Pro Max': [90,  ['Grafite', 'Azul']],
  '13 Pro':     [85,  ['Azul']],
  '13':         [100, ['Branco']],
  '12 Pro Max': [90,  ['Grafite']],
  '12 Pro':     [95,  ['Grafite', 'Azul']],
  '12':         [86,  ['Azul', 'Preto', 'Verde']]
};
