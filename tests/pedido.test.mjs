// Regras do pedido e mensagem do WhatsApp, sem navegador.  Uso: node --test tests/pedido.test.mjs
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const ler = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const { COMERCIAL, Pedido, Whatsapp, Localizacao } = new Function(
  ['config.js', 'pedido.js', 'whatsapp.js', 'localizacao.js'].map(ler).join('\n') + ';return { COMERCIAL, Pedido, Whatsapp, Localizacao }')();

const cfg = (extra = {}) => ({ ...structuredClone(COMERCIAL), freteFixo: null, limiteParcelas: null, juros: null, diasEntrega: null, horariosEntrega: null, ...extra });
const AGORA = new Date(2026, 11, 16, 10, 0); // quarta-feira
const ITENS = [
  { tipo: 'celular', nome: 'iPhone 16 Pro', variantes: ['128 GB', 'Dourado'], quantidade: 2, precoUnitCentavos: 563000 },
  { tipo: 'acessorio', nome: 'Película', variantes: ['modelo a confirmar'], quantidade: 1, precoUnitCentavos: 2500 }];
const base = { nome: 'Ana', email: '', modalidade: 'retirada', cidade: '', bairro: '', rua: '', numero: '', complemento: '', ref: '', data: '', hora: '',
  forma: 'pix', momento: 'antecipado', parcelas: '', observacoes: '', localizacao: null };
const ENTREGA = { ...base, modalidade: 'entrega', cidade: 'São Luís', bairro: 'Turu', rua: 'Rua A', numero: '10' };
const campos = (d, c = cfg(), agora = AGORA) => Pedido.validarEntrega(d, c, agora).map(e => e.campo);
const montar = (d, c = cfg()) => Pedido.montar(ITENS, d, c, 'SC-TESTE');

test('a configuração é só dados (vira JSON sem perder nada) e o número é válido', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(COMERCIAL)), COMERCIAL);
  assert.match(COMERCIAL.whatsapp, /^55\d{10,11}$/);
});

test('nome é obrigatório; e-mail é opcional, mas validado quando preenchido', () => {
  assert.deepEqual(campos({ ...base, nome: '  ' }), ['nome']);
  assert.deepEqual(campos(base), []);
  for (const email of ['ana', 'ana@', 'ana@gmail', 'a na@gmail.com', 'ana@gmail.']) assert.deepEqual(campos({ ...base, email }), ['email'], email);
  for (const email of ['ana@gmail.com', ' ana.b+c@loja.com.br ']) assert.deepEqual(campos({ ...base, email }), [], email);
});

test('retirada não pede endereço; entrega pede; GPS dispensa só rua e número', () => {
  assert.deepEqual(campos({ ...base, modalidade: '' }), ['modalidade']);
  assert.deepEqual(campos({ ...base, modalidade: 'entrega' }), ['cidade', 'bairro', 'rua', 'numero']);
  assert.deepEqual(campos({ ...base, modalidade: 'entrega', localizacao: { link: 'x' } }), ['cidade', 'bairro']);
  assert.deepEqual(campos(ENTREGA), []);
});

test('entrega agendada: data e horário', () => {
  const ag = (data, hora, c) => campos({ ...ENTREGA, modalidade: 'agendada', data, hora }, c);
  assert.deepEqual(ag('', ''), ['data', 'hora']);
  assert.deepEqual(ag('2026-12-15', '12:00'), ['data']);
  assert.deepEqual(ag('2026-12-16', '09:59'), ['hora']);
  assert.deepEqual(ag('2026-12-16', '10:01'), []);
  assert.deepEqual(ag('2026-02-30', '10:01'), ['data']);
  const c = cfg({ diasEntrega: [1, 2, 3, 4, 5], horariosEntrega: ['09:00', '14:00'] });
  assert.deepEqual(ag('2026-12-20', '14:00', c), ['data']); // domingo
  assert.deepEqual(ag('2026-12-21', '15:00', c), ['hora']);
  assert.deepEqual(ag('2026-12-21', '14:00', c), []);
});

test('combinações de pagamento respeitam a modalidade', () => {
  const c = cfg();
  for (const f of ['pix', 'cartao', 'parcelado']) {
    assert.deepEqual(Pedido.momentosPossiveis(c, 'retirada', f), ['antecipado', 'retirada']);
    assert.deepEqual(Pedido.momentosPossiveis(c, 'entrega', f), ['antecipado', 'entrega']);
    assert.deepEqual(Pedido.momentosPossiveis(c, 'agendada', f), ['antecipado', 'entrega']);
  }
  assert.deepEqual(Pedido.momentosPossiveis(c, 'retirada', 'dinheiro'), ['retirada']);
  assert.deepEqual(Pedido.momentosPossiveis(c, 'entrega', 'dinheiro'), ['entrega']);
  const erro = d => Pedido.validarPagamento({ ...base, ...d }, c).map(e => e.campo);
  assert.deepEqual(erro({ momento: 'entrega' }), ['momento']);
  assert.deepEqual(erro({ forma: '' }), ['forma']);
  assert.deepEqual(erro({}), []);
});

test('modalidade e forma desativadas somem', () => {
  const c = cfg();
  c.modalidades[2].ativa = false; c.formasPagamento[0].ativa = false;
  assert.deepEqual(Pedido.modalidades(c).map(m => m.id), ['retirada', 'entrega']);
  assert.ok(!Pedido.formasPossiveis(c, 'entrega').some(f => f.id === 'pix'));
  assert.deepEqual(campos({ ...ENTREGA, modalidade: 'agendada', data: '2027-01-04', hora: '10:00' }, c), ['modalidade']);
});

test('frete desconhecido nunca vira zero nem gera total', () => {
  for (const freteFixo of [null, undefined, '', '15', -1, NaN]) {
    const p = montar(ENTREGA, cfg({ freteFixo }));
    assert.equal(p.valores.freteCentavos, null);
    assert.equal(p.valores.totalCentavos, null);
    assert.equal(Pedido.textoFrete(p), 'A confirmar pelo WhatsApp');
  }
  assert.equal(montar(ENTREGA, cfg({ freteFixo: 12.5 })).valores.totalCentavos, 1129750);
  assert.equal(Pedido.textoFrete(montar(ENTREGA, cfg({ freteFixo: 0 }))), 'Grátis');
  assert.equal(montar(base).valores.totalCentavos, 1128500); // retirada: sem frete
});

test('cobertura por cidade e bairro; fora da lista não usa o frete fixo', () => {
  assert.equal(Pedido.cobertura(cfg(), 'sao luis', 'Turu'), 'a_confirmar');
  assert.equal(Pedido.cobertura(cfg(), 'Paço do Lumiar', 'Maiobão'), 'fora');
  const c = cfg({ freteFixo: 10, cidades: [{ nome: 'São Luís', bairros: ['Turu'] }] });
  assert.equal(montar({ ...ENTREGA, bairro: ' TURU ' }, c).valores.freteCentavos, 1000);
  assert.equal(montar({ ...ENTREGA, bairro: 'Outro' }, c).valores.freteCentavos, null);
});

test('parcelamento: sem condição inventada', () => {
  const d = { ...base, forma: 'parcelado', parcelas: '6' };
  let p = montar(d);
  assert.deepEqual(p.pagamento.parcelamento, { parcelas: null, limite: null, juros: 'A confirmar pelo WhatsApp' });
  assert.equal(p.valores.totalCentavos, null);
  assert.deepEqual(Pedido.validarPagamento(d, cfg()), []);

  const c = cfg({ limiteParcelas: 10, juros: { semJurosAte: 3, percentualMes: 2.5 } });
  assert.equal(Pedido.textoJuros(c), 'até 3x sem juros, 2,5% ao mês acima disso');
  assert.equal(montar(d, c).valores.totalCentavos, null);                       // com juros
  assert.equal(montar({ ...d, parcelas: '3' }, c).valores.totalCentavos, 1128500); // sem juros
  assert.deepEqual(Pedido.validarPagamento({ ...d, parcelas: '12' }, c).map(e => e.campo), ['parcelas']);
  assert.equal(montar({ ...d, parcelas: '3' }, cfg({ limiteParcelas: 10 })).valores.totalCentavos, null); // juros indefinidos
});

test('mensagem traz todos os dados do pedido', () => {
  const p = montar({ ...ENTREGA, email: 'ana@gmail.com', modalidade: 'agendada', data: '2026-12-21', hora: '14:00', complemento: 'Ap 3', ref: 'Praça',
    forma: 'parcelado', momento: 'entrega', observacoes: 'Linha 1\nLinha 2', localizacao: { latitude: -2.5, longitude: -44.2, link: Localizacao.link({ latitude: -2.5, longitude: -44.2 }) } });
  const m = Whatsapp.mensagemPedido(p);
  for (const t of ['SEVEN CELL', 'Referência: SC-TESTE', 'Nome: Ana', 'E-mail: ana@gmail.com', '1. iPhone 16 Pro', 'Variante: 128 GB, Dourado', 'Quantidade: 2',
    'Valor unitário: R$ 5.630,00', 'Valor dos 2: R$ 11.260,00', '2. Película', 'Subtotal: R$ 11.285,00', 'Frete: A confirmar pelo WhatsApp',
    'Total estimado: A confirmar pelo WhatsApp', 'Modalidade: Entrega agendada', 'Endereço: Rua A, 10', 'Bairro: Turu', 'Cidade: São Luís', 'Complemento: Ap 3',
    'Ponto de referência: Praça', 'query=-2.5,-44.2', 'Data pretendida: 21/12/2026', 'Horário pretendido: 14:00', 'Forma: Cartão de crédito parcelado',
    'Momento: Pagamento na entrega', 'Parcelas: Quero parcelar', 'Juros: A confirmar', 'Linha 1\nLinha 2']) assert.ok(m.includes(t), `faltou "${t}" em\n${m}`);
  assert.doesNotMatch(m, /undefined|null|NaN| /);
  assert.doesNotMatch(Whatsapp.mensagemPedido(montar(base)), /E-mail|Endereço|GPS|Data pretendida|Parcelas|Observações|undefined|null/);
});

test('caracteres especiais chegam inteiros ao WhatsApp', () => {
  const obs = 'Ação & reação? 100% #1 + "aspas" <b> 📱 \\ /';
  const m = Whatsapp.mensagemPedido(montar({ ...base, nome: 'José D\'Ávila & Cia', observacoes: obs }));
  const url = new URL(Whatsapp.link('5598984944528', m));
  assert.equal(url.origin + url.pathname, 'https://wa.me/5598984944528');
  assert.equal(url.searchParams.get('text'), m);
  assert.ok(m.includes(obs) && m.includes('José D\'Ávila & Cia'));
  // emoji cortado no limite de caracteres não derruba o link
  const cortado = montar({ ...base, nome: 'a'.repeat(79) + '📱' });
  assert.equal(cortado.cliente.nome, 'a'.repeat(79));
  assert.ok(Whatsapp.link('5598984944528', Whatsapp.mensagemPedido(cortado)));
});

test('número ausente ou inválido não gera link', () => {
  for (const n of [null, '', '98984944528', '+5598984944528']) assert.equal(Whatsapp.link(n, 'oi'), null);
});

test('GPS: sucesso, recusa e indisponível', async () => {
  const geo = fn => ({ getCurrentPosition: fn });
  const l = await Localizacao.obter(geo(ok => ok({ coords: { latitude: -2.530712345, longitude: -44.3068, accuracy: 12.4 } })));
  assert.deepEqual(l, { latitude: -2.530712, longitude: -44.3068, precisaoMetros: 12, link: 'https://www.google.com/maps/search/?api=1&query=-2.530712,-44.3068' });
  await assert.rejects(Localizacao.obter(geo((_, no) => no({ code: 1 }))), /negada/);
  await assert.rejects(Localizacao.obter(geo((_, no) => no({ code: 3 }))), /indisponivel/);
  await assert.rejects(Localizacao.obter(null), /indisponivel/);
});

test('referência local tem formato fixo e varia', () => {
  const r = new Set(Array.from({ length: 50 }, () => Pedido.novaReferencia(AGORA)));
  assert.ok(r.size > 45);
  for (const x of r) assert.match(x, /^SC-261216-[A-Z2-9]{4}$/);
});

test('o site não tem mais código de cobrança', () => {
  for (const f of ['index.html', 'carrinho.js', 'config.js', 'precos.js']) assert.doesNotMatch(ler(f), /copia e cola|br\.gov\.bcb|qrcode|Já paguei|PAGAMENTO\./i, f);
  for (const f of ['pagamento.js', 'qrcode-lib.js']) assert.ok(!fs.existsSync(new URL('../' + f, import.meta.url)), f);
});
