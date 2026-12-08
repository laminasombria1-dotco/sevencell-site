// =====================================================================
//  MODELOS POR MARCA (lista da aba de assistência)
//  Para acrescentar um modelo, coloque o nome entre aspas, separado por vírgula.
//  "Não sei o modelo" e "Outro modelo" são colocados automaticamente.
// =====================================================================
const MODELOS = (() => {
  const l = t => t.split(',').map(x => x.trim());
  return {
    'Apple': l(`iPhone 17 Pro Max, iPhone 17 Pro, iPhone Air, iPhone 17, iPhone 17e,
      iPhone 16 Pro Max, iPhone 16 Pro, iPhone 16 Plus, iPhone 16, iPhone 16e,
      iPhone 15 Pro Max, iPhone 15 Pro, iPhone 15 Plus, iPhone 15,
      iPhone 14 Pro Max, iPhone 14 Pro, iPhone 14 Plus, iPhone 14,
      iPhone 13 Pro Max, iPhone 13 Pro, iPhone 13, iPhone 13 mini,
      iPhone 12 Pro Max, iPhone 12 Pro, iPhone 12, iPhone 12 mini,
      iPhone 11 Pro Max, iPhone 11 Pro, iPhone 11,
      iPhone XS Max, iPhone XS, iPhone XR, iPhone X,
      iPhone SE (2022), iPhone SE (2020), iPhone 8 Plus, iPhone 8, iPhone 7 Plus, iPhone 7`),
    'Samsung': l(`Galaxy S26 Ultra, Galaxy S26+, Galaxy S26, Galaxy S25 Ultra, Galaxy S25+, Galaxy S25, Galaxy S25 FE,
      Galaxy S24 Ultra, Galaxy S24+, Galaxy S24, Galaxy S24 FE, Galaxy S23 Ultra, Galaxy S23, Galaxy S23 FE,
      Galaxy S22 Ultra, Galaxy S22, Galaxy S21, Galaxy S21 FE, Galaxy S20, Galaxy S20 FE,
      Galaxy Z Fold 7, Galaxy Z Flip 7, Galaxy Z Fold 6, Galaxy Z Flip 6, Galaxy Z Fold 5, Galaxy Z Flip 5,
      Galaxy A57, Galaxy A56, Galaxy A55, Galaxy A54, Galaxy A53, Galaxy A52, Galaxy A51,
      Galaxy A37, Galaxy A36, Galaxy A35, Galaxy A34, Galaxy A33, Galaxy A32, Galaxy A31,
      Galaxy A27, Galaxy A26, Galaxy A25, Galaxy A24, Galaxy A23, Galaxy A22, Galaxy A21s,
      Galaxy A17, Galaxy A16, Galaxy A15, Galaxy A14, Galaxy A13, Galaxy A12, Galaxy A11,
      Galaxy A08, Galaxy A07, Galaxy A06, Galaxy A05s, Galaxy A05, Galaxy A04s, Galaxy A04, Galaxy A03s, Galaxy A03,
      Galaxy M55, Galaxy M54, Galaxy M35, Galaxy M34, Galaxy M15, Galaxy M14`),
    'Motorola': l(`Edge 60 Pro, Edge 60 Fusion, Edge 60, Edge 50 Ultra, Edge 50 Pro, Edge 50 Fusion, Edge 50,
      Edge 40 Neo, Edge 40, Edge 30 Neo, Edge 30, Razr 60, Razr 50,
      Moto G86, Moto G85, Moto G84, Moto G82, Moto G75, Moto G73, Moto G72, Moto G62, Moto G60,
      Moto G56, Moto G55, Moto G54, Moto G53, Moto G52, Moto G35, Moto G34, Moto G32, Moto G31, Moto G30,
      Moto G24, Moto G23, Moto G22, Moto G20, Moto G17, Moto G15, Moto G14, Moto G13, Moto G06, Moto G05, Moto G04,
      Moto E32, Moto E22, Moto E20, Moto E15, Moto E14, Moto E13`),
    'Xiaomi': l(`Xiaomi 15, Xiaomi 14T, Xiaomi 14, Xiaomi 13T, Xiaomi 13,
      Redmi Note 14 Pro+, Redmi Note 14 Pro, Redmi Note 14, Redmi Note 13 Pro+, Redmi Note 13 Pro, Redmi Note 13,
      Redmi Note 12 Pro, Redmi Note 12, Redmi Note 11 Pro, Redmi Note 11, Redmi Note 10 Pro, Redmi Note 10,
      Redmi 15C, Redmi 14C, Redmi 13C, Redmi 13, Redmi 12C, Redmi 12, Redmi 10C, Redmi 10, Redmi A3, Redmi A5,
      Poco F7, Poco F6 Pro, Poco F6, Poco F5, Poco X7 Pro, Poco X7, Poco X6 Pro, Poco X6, Poco X5 Pro, Poco X5,
      Poco M7 Pro, Poco M6 Pro, Poco M5, Poco C75, Poco C65`),
    'Realme': l(`Realme GT 7, Realme GT 6, Realme 14 Pro+, Realme 14, Realme 12 Pro+, Realme 12, Realme 11 Pro, Realme 11,
      Realme 9, Realme 8, Realme 7, Realme C75, Realme C67, Realme C65, Realme C63, Realme C61, Realme C55,
      Realme C53, Realme C35, Realme C33, Realme C30, Realme Note 60, Realme Note 50`),
    'LG': l(`LG Velvet, LG G8X, LG G8S, LG K62, LG K61, LG K52, LG K51S, LG K50S, LG K41S, LG K40S,
      LG K22, LG K12+, LG K11`),
    'Asus': l(`Zenfone 12 Ultra, Zenfone 11 Ultra, Zenfone 10, Zenfone 9, Zenfone 8, Zenfone 7,
      Zenfone Max Pro (M2), Zenfone Max Shot, ROG Phone 9, ROG Phone 8, ROG Phone 7, ROG Phone 6, ROG Phone 5`),
    'Outra': []
  };
})();
