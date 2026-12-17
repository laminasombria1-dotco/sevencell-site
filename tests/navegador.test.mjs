// Testa o site num Chrome/Edge de verdade, sem instalar nada.  Uso: node tests/navegador.test.mjs
// Opcional: CHROME=<caminho do navegador>  FOTOS=<pasta para salvar capturas de tela>
// Segurança: o navegador só enxerga o endereço local e as letras do Google Fonts. Nada chega ao WhatsApp.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const NAVEGADOR = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find(c => c && fs.existsSync(c));
if (!NAVEGADOR) { console.error('Chrome ou Edge não encontrado. Informe em CHROME=<caminho>.'); process.exit(1); }
const PERFIL = path.join(RAIZ, 'tests', '.perfil-temporario'); // apagado no fim
const espera = ms => new Promise(r => setTimeout(r, ms));

// ---------- servidor local ----------
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const servidor = http.createServer((q, r) => {
  const nome = decodeURIComponent(new URL(q.url, 'http://x').pathname), arq = path.join(RAIZ, nome === '/' ? 'index.html' : nome);
  if (nome === '/favicon.ico') { r.writeHead(204); return r.end(); } // só a página auxiliar dos testes pede
  if (!arq.startsWith(RAIZ) || !fs.existsSync(arq)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(arq)] || 'application/octet-stream' });
  fs.createReadStream(arq).pipe(r);
});
await new Promise(r => servidor.listen(0, '127.0.0.1', r));
const SITE = `http://localhost:${servidor.address().port}/`;

// ---------- navegador (protocolo de depuração) ----------
fs.rmSync(PERFIL, { recursive: true, force: true });
const chrome = spawn(NAVEGADOR, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${PERFIL}`, '--no-first-run', '--disable-gpu',
  '--host-resolver-rules=MAP * 0.0.0.0, EXCLUDE localhost, EXCLUDE 127.0.0.1, EXCLUDE fonts.googleapis.com, EXCLUDE fonts.gstatic.com', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const ws = new WebSocket(await new Promise((certo, falhou) => {
  let t = ''; chrome.stderr.on('data', d => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) certo(m[0]); });
  chrome.on('exit', () => falhou(new Error('navegador não abriu: ' + t)));
}));
await new Promise(r => ws.onopen = r);
let seq = 0, sessao, confirmar = true;
const pendentes = new Map(), problemas = [];
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { const p = pendentes.get(m.id); pendentes.delete(m.id); return m.error ? p.falhou(new Error(m.error.message)) : p.certo(m.result); }
  if (m.sessionId !== sessao) return;
  if (m.method === 'Runtime.exceptionThrown') problemas.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problemas.push('console.error: ' + m.params.args.map(a => a.value).join(' '));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && (m.params.entry.url || '').startsWith(SITE)) problemas.push(m.params.entry.text + ' ' + m.params.entry.url);
  if (m.method === 'Page.javascriptDialogOpening') cdp('Page.handleJavaScriptDialog', { accept: confirmar });
};
const cdp = (method, params = {}, s = sessao) => new Promise((certo, falhou) => {
  pendentes.set(++seq, { certo, falhou }); ws.send(JSON.stringify({ id: seq, method, params, sessionId: s }));
});
const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' }, undefined);
sessao = (await cdp('Target.attachToTarget', { targetId, flatten: true }, undefined)).sessionId;
await Promise.all(['Page.enable', 'Runtime.enable', 'Log.enable'].map(m => cdp(m)));

const js = async codigo => {
  const r = await cdp('Runtime.evaluate', { expression: codigo, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text) + '\n  em: ' + codigo);
  return r.result.value;
};
// captura o endereço que seria aberto; "window.__bloquear" imita o bloqueador de janelas
await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.__abertos = []; window.__openReal = window.open;
  window.open = u => { window.__abertos.push(u); return window.__bloquear ? null : {}; };` });
const tela = (width, height) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
async function abrir(limpar = true, hash = '') {
  if (limpar) { await cdp('Page.navigate', { url: SITE + 'img/logo-mini.png' }); await espera(150); await js('localStorage.clear()'); }
  await cdp('Page.navigate', { url: 'about:blank' });
  await cdp('Page.navigate', { url: SITE + hash });
  for (let i = 0; i < 100; i++) { if (await js(`document.readyState === 'complete' && typeof COMERCIAL === 'object'`).catch(() => 0)) break; await espera(100); }
}
const clicar = s => js(`(() => { const e = document.querySelector(${JSON.stringify(s)}); if (!e) throw new Error('não achei ' + ${JSON.stringify(s)}); e.click(); })()`);
const por = (campo, v) => js(`(() => { const e = document.querySelector('#cartForm').elements[${JSON.stringify(campo)}];
  e.value = ${JSON.stringify(v)}; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); })()`);
const marcar = (campo, v) => clicar(`#cartForm [name=${campo}][value=${v}]`);
const texto = s => js(`document.querySelector(${JSON.stringify(s)}).innerText.replace(/\\u00a0/g, ' ')`);
const visivel = s => js(`(() => { const e = document.querySelector(${JSON.stringify(s)}); return !!e && e.getClientRects().length > 0; })()`);
const etapa = () => js(`[1,2,3,4].find(n => !document.getElementById('cartPasso' + n).hidden)`);
const avancar = () => clicar('#cartAvancar');
const guardado = () => js(`localStorage.getItem('sevencell-carrinho')`);
const mensagem = async () => new URL(await js('__abertos.at(-1)')).searchParams.get('text');
const adicionar = nome => clicar(`[data-celular="${nome}"]`);
async function finalizar() { await espera(650); await avancar(); }
const ENDERECO = { cidade: 'São Luís', bairro: 'Turu', rua: 'Rua das Flores', numero: '10' };
const endereco = async () => { for (const [c, v] of Object.entries(ENDERECO)) await por(c, v); };
// deixa o pedido pronto na etapa 4
async function ate4({ modalidade = 'retirada', forma = 'pix', momento = forma === 'pix' ? 'antecipado' : null, nome = 'Cliente Teste' } = {}) {
  await clicar('#abrirCarrinho'); await avancar();
  await por('nome', nome); await marcar('modalidade', modalidade);
  if (modalidade !== 'retirada') await endereco();
  if (modalidade === 'agendada') { await por('data', '2099-01-05'); await por('hora', '14:00'); }
  await avancar();
  await marcar('forma', forma);
  if (momento) await marcar('momento', momento);
  await avancar();
}
const FOTOS = process.env.FOTOS;
async function foto(nome) {
  if (!FOTOS) return;
  fs.mkdirSync(FOTOS, { recursive: true });
  const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(FOTOS, nome + '.png'), Buffer.from(data, 'base64'));
}

let passou = 0, falhou = 0;
const ok = (c, t) => { if (!c) throw new Error(t); };
const igual = (a, b) => ok(JSON.stringify(a) === JSON.stringify(b), `esperava ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`);
const tem = (t, ...partes) => partes.forEach(p => ok(t.includes(p), `faltou "${p}" em:\n${t}`));
async function teste(nome, fn) {
  try { await fn(); passou++; console.log('ok      ' + nome); }
  catch (e) { falhou++; console.log('FALHOU  ' + nome + '\n        ' + e.message); await foto('falha-' + falhou); }
}

// ---------- cenários (a numeração é a do plano da Fase 1) ----------
await tela(390, 844);
await teste('1, 4, 11: um produto, retirada, Pix antecipado', async () => {
  await abrir(); await adicionar('iPhone 16 Pro 128GB Dourado'); await ate4();
  igual(await etapa(), 4); await finalizar();
  tem(await mensagem(), 'Nome: Cliente Teste', '1. iPhone 16 Pro', 'Variante: 128 GB, Dourado', 'Quantidade: 1', 'Frete: Sem frete (retirada na loja)',
    'Total estimado: R$ 5.630,00', 'Modalidade: Retirada na loja', 'Forma: Pix', 'Momento: Pagamento antecipado');
  ok((await js('__abertos[0]')).startsWith('https://wa.me/5598984944528?text='), 'endereço errado');
  tem(await texto('#cartPronto'), 'Seu pedido está preparado. Envie a mensagem pelo WhatsApp para continuar o atendimento.');
  ok(!await visivel('#cartCompartilhe'), 'retirada não deve pedir localização');
});
await teste('2, 3: vários produtos e mudança de quantidades', async () => {
  await abrir(); await adicionar('iPhone 16 Pro 128GB Dourado'); await adicionar('Galaxy S25 FE 8/256GB Preto'); await clicar('[data-acessorio="0"]'); await clicar('[data-acessorio="0"]');
  await clicar('#abrirCarrinho');
  igual(await js(`document.querySelectorAll('#cartLista li').length`), 3);
  igual(await texto('#cartQtd'), '4'); igual(await texto('#cartTotal'), 'R$ 9.180,00');
  await clicar('[data-mais="1"]'); igual(await texto('#cartTotal'), 'R$ 12.670,00');
  await clicar('[data-menos="2"]'); igual(await texto('#cartTotal'), 'R$ 12.640,00');
  ok(await js(`document.querySelector('[data-menos="2"]').disabled`), 'não pode chegar a zero');
  await clicar('[data-tirar="0"]'); igual(await texto('#cartTotal'), 'R$ 7.010,00');
  for (let i = 0; i < 25; i++) if (!await js(`document.querySelector('[data-mais="1"]').disabled`)) await clicar('[data-mais="1"]');
  igual(JSON.parse(await guardado())[1].qtd, 20);
});
await teste('5, 10, 15, 22: entrega com endereço manual, frete não definido, pagamento na entrega', async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa'); await ate4({ modalidade: 'entrega', momento: 'entrega' });
  tem(await texto('#cartLinhas'), 'A confirmar pelo WhatsApp'); igual(await texto('#cartTotal'), 'A confirmar pelo WhatsApp');
  await finalizar();
  const m = await mensagem();
  tem(m, 'Endereço: Rua das Flores, 10', 'Bairro: Turu', 'Cidade: São Luís', 'Frete: A confirmar pelo WhatsApp', 'Total estimado: A confirmar pelo WhatsApp', 'Momento: Pagamento na entrega');
  ok(!m.includes('GPS'), 'não devia citar GPS');
  tem(await texto('#cartPronto'), 'compartilhe a localização do endereço pelo WhatsApp');
});
await teste('5b: frete definido no config.js aparece e entra no total', async () => {
  await abrir(); await js('COMERCIAL.freteFixo = 15'); await adicionar('iPhone 15 128GB Rosa'); await ate4({ modalidade: 'entrega', momento: 'antecipado' });
  igual(await texto('#cartTotal'), 'R$ 3.915,00'); await finalizar(); tem(await mensagem(), 'Frete: R$ 15,00', 'Total estimado: R$ 3.915,00');
});
await teste('6: entrega agendada depende de confirmação', async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa'); await clicar('#abrirCarrinho'); await avancar();
  await por('nome', 'Ana'); await marcar('modalidade', 'agendada'); await endereco();
  tem(await texto('#cartAgenda'), 'O agendamento depende da confirmação do vendedor.', 'A confirmar pelo WhatsApp');
  await por('data', '2020-01-01'); await avancar(); igual(await etapa(), 2);
  tem(await texto('#erro-data'), 'já passou'); tem(await texto('#erro-hora'), 'Escolha o horário');
  await por('data', '2099-01-05'); await por('hora', '14:00'); await avancar(); igual(await etapa(), 3);
  await marcar('forma', 'pix'); await marcar('momento', 'entrega'); await avancar(); await finalizar();
  tem(await mensagem(), 'Entrega agendada', 'Data pretendida: 05/01/2099', 'Horário pretendido: 14:00', 'sujeito à confirmação do vendedor');
});
const gps = async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa');
  await clicar('#abrirCarrinho'); await avancar(); await por('nome', 'Ana'); await marcar('modalidade', 'entrega');
  tem(await texto('#cartGps'), 'Usar minha localização atual');
  await clicar('#cartGps');
  for (let i = 0; i < 170 && await js(`document.querySelector('#cartGps').disabled`); i++) await espera(100);
};
const permissao = setting => cdp('Browser.setPermission', { permission: { name: 'geolocation' }, setting, origin: SITE.slice(0, -1) }, undefined);
await teste('7: GPS autorizado entra na mensagem e aceita complemento', async () => {
  await permissao('granted'); await cdp('Emulation.setGeolocationOverride', { latitude: -2.5307, longitude: -44.3068, accuracy: 10 });
  await gps(); tem(await texto('#cartGpsTexto'), 'Localização adicionada');
  await por('cidade', 'São Luís'); await por('bairro', 'Turu'); await por('complemento', 'Casa dos fundos'); await foto('gps');
  await avancar(); igual(await etapa(), 3); await marcar('forma', 'pix'); await marcar('momento', 'antecipado'); await avancar(); await finalizar();
  tem(await mensagem(), 'https://www.google.com/maps/search/?api=1&query=-2.5307,-44.3068', 'Complemento: Casa dos fundos');
  ok(!/-44|fundos|Ana/.test(await js('JSON.stringify(localStorage) + JSON.stringify(sessionStorage)')), 'dado pessoal gravado no navegador');
});
const segueManual = async () => { await endereco(); await avancar(); igual(await etapa(), 3); };
await teste('8: GPS recusado não impede a compra', async () => { await permissao('denied'); await gps(); tem(await texto('#cartGpsTexto'), 'não foi liberada'); await segueManual(); });
await teste('9: GPS indisponível não impede a compra', async () => {
  await permissao('granted'); await cdp('Emulation.setGeolocationOverride', {}); await gps(); tem(await texto('#cartGpsTexto'), 'Não foi possível'); await segueManual();
});
await teste('GPS só é consultado depois do toque', async () => {
  await abrir(); await js(`window.__gps = 0; const g = navigator.geolocation; g.getCurrentPosition = () => __gps++; g.watchPosition = () => __gps++;`);
  await adicionar('iPhone 15 128GB Rosa'); await ate4({ modalidade: 'entrega', momento: 'entrega' }); igual(await js('__gps'), 0);
});
await teste('12, 16: dinheiro só na retirada ou na entrega', async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa'); await ate4({ forma: 'dinheiro' }); await finalizar();
  tem(await mensagem(), 'Forma: Dinheiro', 'Momento: Pagamento na retirada');
  // muda para entrega: "na retirada" deixa de existir e a escolha é refeita
  await clicar('#cartResumo [data-etapa="2"]'); await marcar('modalidade', 'entrega'); await endereco(); await avancar();
  igual(await js(`[...document.querySelectorAll('[name=momento]')].map(e => e.value)`), ['entrega']);
  await avancar(); await finalizar(); tem(await mensagem(), 'Momento: Pagamento na entrega');
});
await teste('13: cartão, com momento obrigatório', async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa'); await ate4({ forma: 'cartao' });
  igual(await etapa(), 3); tem(await texto('#erro-momento'), 'Escolha quando quer pagar');
  igual(await js(`[...document.querySelectorAll('[name=momento]')].map(e => e.value)`), ['antecipado', 'retirada']);
  await marcar('momento', 'retirada'); await avancar(); await finalizar(); tem(await mensagem(), 'Forma: Cartão de crédito\n', 'Momento: Pagamento na retirada');
});
await teste('14, 23: parcelamento sem condições definidas vai para negociação', async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa'); await ate4({ forma: 'parcelado', momento: 'retirada' });
  ok(!await js(`!document.getElementById('cartParcelasCampo').hidden`), 'não devia oferecer número de parcelas');
  igual(await texto('#cartTotal'), 'A confirmar pelo WhatsApp'); await finalizar();
  tem(await mensagem(), 'Parcelas: Quero parcelar. A confirmar pelo WhatsApp', 'Juros: A confirmar pelo WhatsApp', 'Subtotal: R$ 3.900,00', 'Total estimado: A confirmar');
});
await teste('14b: parcelamento com condições do config.js', async () => {
  await abrir(); await js('COMERCIAL.limiteParcelas = 6; COMERCIAL.juros = { semJurosAte: 3, percentualMes: 2 }');
  await adicionar('iPhone 15 128GB Rosa'); await ate4({ forma: 'parcelado', momento: 'retirada' });
  igual(await etapa(), 3); tem(await texto('#erro-parcelas'), 'quantas vezes');
  igual(await js(`document.querySelector('#campo-parcelas').options.length`), 6);
  await por('parcelas', '3'); await avancar(); igual(await texto('#cartTotal'), 'R$ 3.900,00'); await finalizar(); tem(await mensagem(), 'Parcelas: Prefiro em 3x');
});
await teste('17, 18, 19: nome e e-mail', async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa'); await clicar('#abrirCarrinho'); await avancar();
  await marcar('modalidade', 'retirada'); await por('email', 'ana@'); await avancar(); igual(await etapa(), 2);
  tem(await texto('#erro-nome'), 'Escreva o seu nome'); tem(await texto('#erro-email'), 'E-mail incompleto');
  igual(await js('document.activeElement.name'), 'nome'); igual(await js(`document.querySelector('#campo-nome').getAttribute('aria-invalid')`), 'true');
  await foto('erros');
  await por('nome', 'Ana'); await avancar(); igual(await etapa(), 2);
  await por('email', ''); await avancar(); igual(await etapa(), 3);
});
await teste('20, 21: carrinho continua depois do WhatsApp, da volta e de recarregar', async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa'); await ate4(); await finalizar();
  const antes = await guardado(), ref = (await mensagem()).match(/SC-\S+/)[0];
  igual(JSON.parse(antes), [{ tipo: 'celular', nome: 'iPhone 15 128GB Rosa', qtd: 1 }]);
  await js(`dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange'))`);
  igual(await etapa(), 4); await finalizar(); igual((await mensagem()).match(/SC-\S+/)[0], ref); // reenvio = mesma referência
  await clicar('#cartFechar'); await adicionar('iPhone 15 128GB Rosa'); await ate4(); await finalizar();
  const outra = await mensagem(); tem(outra, 'Quantidade: 2'); ok(!outra.includes(ref), 'pedido alterado precisa de outra referência');
  await abrir(false); igual(await texto('#cartQtd'), '2');
  igual(await js(`document.querySelector('#campo-nome').value`), '');
});
await teste('10 (persistência): limpar só manualmente e com confirmação', async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa'); await clicar('#abrirCarrinho');
  confirmar = false; await clicar('#cartLimpar'); igual(JSON.parse(await guardado()).length, 1);
  confirmar = true; await clicar('#cartLimpar'); igual(await guardado(), '[]');
  tem(await texto('#cartLista'), 'vazio'); ok(await js(`document.querySelector('#cartAvancar').disabled`), 'não pode avançar vazio');
});
await teste('carrinho salvo pela versão anterior do site é aproveitado', async () => {
  await abrir(); await js(`localStorage.setItem('sevencell-carrinho', JSON.stringify([{tipo:'celular',nome:'iPhone 15 128GB Rosa'},{tipo:'celular',nome:'iPhone 15 128GB Rosa'},
    {tipo:'acessorio',nome:'Capinha',qtd:3},{tipo:'servico',marca:'Apple',modelo:'x',servicos:['Limpeza interna'],data:'2026-12-20',hora:'08:00'},{tipo:'celular',nome:'Não existe mais'},null]))`);
  await abrir(false); igual(JSON.parse(await guardado()), [{ tipo: 'celular', nome: 'iPhone 15 128GB Rosa', qtd: 2 }, { tipo: 'acessorio', nome: 'Capinha', qtd: 3 }]);
  await clicar('#abrirCarrinho'); ok(await visivel('#cartAntigo'), 'faltou o aviso sobre consertos');
  await js(`localStorage.setItem('sevencell-carrinho', '{quebrado')`); await abrir(false); ok(!await visivel('#cartQtd'), 'devia estar vazio');
});
await teste('24: assistência pede orçamento pelo WhatsApp, sem reserva nem cobrança', async () => {
  await abrir(); await clicar('.acoes [data-orcamento]');
  await js(`(() => { const f = document.querySelector('#orcForm'); f.marca.value = 'Samsung'; f.marca.dispatchEvent(new Event('change', { bubbles: true }));
    f.querySelector('[name=servico][value="2"]').click(); f.querySelector('[name=servico][value="14"]').click(); })()`);
  await clicar('#orcForm [type=submit]'); igual(await js('__abertos.length'), 0); // falta o horário
  await clicar('#calProx'); await clicar('#calDias button:not(:disabled)'); await clicar('#calHoras button');
  tem(await texto('#calEscolha'), 'a confirmar com a loja');
  await clicar('#orcForm [type=submit]');
  tem(await mensagem(), 'Orçamento de assistência técnica', 'Aparelho: Samsung (modelo não informado)', '- Troca de bateria', '- Outro / não sei o defeito', 'Valor estimado no site: R$ 156,00 + a combinar',
    'Horário pretendido:', 'só vale depois da confirmação da loja');
  tem(await texto('#orcPronto'), 'Sua solicitação está preparada'); await espera(1300); await foto('assistencia');
  igual(await js(`JSON.parse(localStorage.getItem('sevencell-carrinho') || '[]').length`), 0);
  await clicar('#orcFechar'); await js(`document.querySelector('#svGrid [data-servico="3"]').click()`);
  ok(await js(`document.querySelector('#orcamento').open && document.querySelector('[name=servico][value="3"]').checked`), 'cartão de serviço não abriu a aba');
});
await teste('26: caracteres especiais e tentativa de injetar HTML', async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa'); await clicar('#abrirCarrinho'); await avancar();
  const nome = 'Zé <img src=x onerror=__xss=1> & "Cia" 📱'; await por('nome', nome); await marcar('modalidade', 'retirada'); await avancar();
  await marcar('forma', 'pix'); await marcar('momento', 'antecipado'); await por('observacoes', '50% + #1?\nção ã É'); await avancar();
  igual(await js('typeof __xss'), 'undefined'); tem(await texto('#cartResumo'), nome); await finalizar(); tem(await mensagem(), nome, '50% + #1?\nção ã É');
});
await teste('toque duplo em "Ver resumo" não abre o WhatsApp', async () => {
  await abrir(); await adicionar('iPhone 15 128GB Rosa'); await ate4({ momento: 'antecipado' }); await avancar(); igual(await js('__abertos.length'), 0);
});
await teste('janela bloqueada: mostra o link e mantém o carrinho', async () => {
  await abrir(); await js('window.__bloquear = true'); await adicionar('iPhone 15 128GB Rosa'); await ate4({ momento: 'antecipado' }); await finalizar();
  tem(await texto('#cartPronto'), 'Toque no link abaixo'); igual(await js(`document.querySelector('#cartLink').href === new URL(__abertos[0]).href`), true); igual(JSON.parse(await guardado()).length, 1);
});
await teste('abertura real: nova aba aponta para wa.me (rede bloqueada)', async () => {
  const paginas = async () => (await cdp('Target.getTargets', {}, undefined)).targetInfos.filter(t => t.type === 'page');
  const antes = (await paginas()).map(t => t.targetId);
  await abrir(); await js('window.open = window.__openReal'); await adicionar('iPhone 15 128GB Rosa'); await ate4({ momento: 'antecipado' }); await finalizar(); await espera(500);
  const abas = (await paginas()).filter(t => !antes.includes(t.targetId));
  igual(abas.length, 1); tem(await texto('#cartProntoTexto'), 'Envie a mensagem');
  const aba = (await cdp('Target.attachToTarget', { targetId: abas[0].targetId, flatten: true }, undefined)).sessionId, h = await cdp('Page.getNavigationHistory', {}, aba);
  ok(h.entries.some(e => e.url.startsWith('https://wa.me/5598984944528?text=')), 'endereço aberto: ' + JSON.stringify(h.entries.map(e => e.url)));
  await cdp('Target.closeTarget', { targetId: abas[0].targetId }, undefined);
});
await teste('número do WhatsApp vem de um lugar só', async () => {
  await abrir(); igual(await js(`[...document.querySelectorAll('a[href*="wa.me"]')].filter(a => !a.href.includes('/5598984944528')).length`), 0); tem(await texto('[data-zap-numero]'), '(98) 98494-4528');
  await js(`COMERCIAL.whatsapp = '5598911112222'; Whatsapp.aplicarNumero(COMERCIAL)`); igual(await texto('[data-zap-numero]'), '(98) 91111-2222');
});
await teste('teclado: Tab, espaço, Enter e Esc', async () => {
  const tecla = async (key, code, n, text) => { await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: n, text }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: n }); };
  await cdp('Page.bringToFront'); await abrir(); await adicionar('iPhone 15 128GB Rosa'); await js(`document.querySelector('#abrirCarrinho').focus()`);
  await tecla('Enter', 'Enter', 13, '\r'); ok(await js(`document.querySelector('#carrinho').open`), 'Enter não abriu');
  await js(`document.querySelector('[data-mais="0"]').focus()`); await tecla(' ', 'Space', 32, ' ');
  igual(await js('document.activeElement.dataset.mais'), '0'); igual(await texto('#cartQtd'), '2');
  await avancar(); igual(await js('document.activeElement.id'), 'cartTitulo');
  await tecla('Tab', 'Tab', 9); await tecla('Tab', 'Tab', 9); igual(await js('document.activeElement.name'), 'nome');
  await cdp('Input.insertText', { text: 'Ana' }); await tecla('Tab', 'Tab', 9); await tecla('Tab', 'Tab', 9); igual(await js('document.activeElement.name'), 'modalidade');
  await tecla(' ', 'Space', 32, ' '); igual(await js(`document.querySelector('[name=modalidade]:checked').value`), 'retirada');
  await tecla('ArrowDown', 'ArrowDown', 40); igual(await js(`document.activeElement.value + document.querySelector('[name=modalidade]:checked').value`), 'entregaentrega');
  await tecla('ArrowUp', 'ArrowUp', 38); await tecla('Enter', 'Enter', 13, '\r'); igual(await etapa(), 3);
  await tecla('Escape', 'Escape', 27); ok(!await js(`document.querySelector('#carrinho').open`), 'Esc não fechou');
});
for (const [l, a] of [[320, 568], [360, 740], [390, 844], [768, 1024], [1366, 768]]) await teste(`25: tela ${l}x${a}`, async () => {
  await tela(l, a); await abrir(); await adicionar('Uranyx A18 Pro Max 6/128GB Grafite'); await adicionar('iPhone 16 Pro Max 256GB Grafite');
  const cabe = async onde => {
    const r = await js(`(() => { const d = document.querySelector('#carrinho'), c = d.querySelector('.orc-corpo:not([hidden])'), b = document.querySelector('#cartAvancar').getBoundingClientRect();
      const fora = [...d.querySelectorAll('button, input, select, textarea, p, dd, strong')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1); }).map(e => e.id || e.className || e.tagName);
      return { pagina: document.documentElement.scrollWidth - document.documentElement.clientWidth, corpo: c.scrollWidth - c.clientWidth, altura: c.clientHeight, botao: b.bottom <= innerHeight && b.width > 0, fora }; })()`);
    ok(r.pagina <= 0 && r.corpo <= 0 && r.altura >= 150 && r.botao && !r.fora.length, onde + ' ' + JSON.stringify(r));
  };
  await clicar('#abrirCarrinho'); await cabe('etapa 1'); await foto(`${l}-1`);
  await avancar(); await por('nome', 'Maria Aparecida dos Santos Albuquerque'); await marcar('modalidade', 'agendada'); await endereco(); await por('data', '2099-01-05'); await por('hora', '14:00');
  await cabe('etapa 2'); await js(`document.querySelector('#cartPasso2').scrollTop = 0`); await foto(`${l}-2`);
  await js(`document.querySelector('#cartPasso2').scrollTop = 1e4`); await foto(`${l}-2b`);
  await avancar(); await marcar('forma', 'parcelado'); await marcar('momento', 'entrega'); await cabe('etapa 3'); await foto(`${l}-3`);
  await avancar(); await cabe('etapa 4'); await foto(`${l}-4`); await finalizar(); await cabe('enviado'); await foto(`${l}-5`);
});
await teste('28: regressão (vitrine, loja, busca, abas, menu)', async () => {
  await tela(390, 844); await abrir();
  await clicar('.sc-card.produto.active .btn'); igual(await texto('#cartQtd'), '1');
  await clicar('#abrirCarrinho'); tem(await texto('#cartLista'), 'cor a confirmar'); await clicar('#cartMais'); await espera(200);
  igual(await js('location.hash'), '#loja'); ok(await visivel('#lojaCelulares') && !await visivel('#paginaInicio'), 'loja não abriu');
  const total = await js(`document.querySelectorAll('.lj-card:not([hidden])').length`);
  await clicar('[data-marca="Samsung"][role=tab]'); igual(await js(`[...new Set([...document.querySelectorAll('.lj-card:not([hidden])')].map(c => c.dataset.marca))]`), ['Samsung']);
  await js(`(() => { const t = document.querySelector('#lojaTermo'); t.value = 'iphone 16'; t.dispatchEvent(new Event('input')); })()`);
  const achados = await js(`document.querySelectorAll('.lj-card:not([hidden])').length`); ok(achados > 0 && achados < total, 'busca');
  igual(await js(`document.querySelectorAll('#lojaAcessorios .ac-card').length`), 8);
  // todo botão de compra da loja precisa ser reconhecido pelo carrinho
  const nomes = await js(`(() => { localStorage.clear(); const b = [...document.querySelectorAll('[data-celular]')]; b.forEach(x => x.click()); return new Set(b.map(x => x.dataset.celular)).size; })()`);
  igual(JSON.parse(await guardado()).filter(i => i.tipo === 'celular').length >= nomes, true);
  await clicar('#menuToggle'); ok(await js(`document.querySelector('#nav').classList.contains('open')`), 'menu');
  igual(await js(`[...document.images].filter(i => i.complete && !i.naturalWidth && i.getClientRects().length).map(i => i.src)`), []);
});
// ---------- subfase 1.14: botão flutuante e desempenho ----------
const zap = () => js(`(() => { const b = document.querySelector('.wpp-float'), s = getComputedStyle(b), r = b.getBoundingClientRect(), alvo = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return { aparece: s.visibility === 'visible' && +s.opacity > .9, clicavel: b.contains(alvo), inerte: b.inert, balao: getComputedStyle(b.querySelector('.wpp-tip')).visibility === 'visible' }; })()`);
const some = async quando => { const z = await zap(); ok(!z.aparece && !z.clicavel && z.inerte && !z.balao, `${quando}: devia estar oculto, veio ${JSON.stringify(z)}`); };
const volta = async quando => { const z = await zap(); ok(z.aparece && z.clicavel && !z.inerte && !z.balao, `${quando}: devia aparecer só o botão, veio ${JSON.stringify(z)}`); };
const rolar = async (d, ms = 350) => { for (let i = 0; i < 4; i++) { await js(`scrollBy({ top: ${d / 4}, behavior: 'instant' })`); await espera(40); } await espera(ms); };
await teste('1.14: balão só na entrada; rolagem esconde, subida e pausa devolvem só o botão', async () => {
  await tela(390, 844); await abrir(); ok((await zap()).aparece, 'botão na entrada');
  await espera(2600); ok((await zap()).balao, 'balão na entrada'); await foto('zap-entrada');
  await rolar(600); await some('rolando para baixo');
  await espera(1200); await volta('parou 1 s');
  await rolar(600); await some('desceu de novo'); await rolar(-200, 450); await volta('rolou para cima');
  await espera(3000); await volta('o balão não volta');
});
for (const [l, a] of [[320, 640], [390, 844], [768, 1024], [1366, 768]])
  await teste(`1.14: contatos e rodapé livres em ${l}x${a}`, async () => {
    await tela(l, a); await abrir(); await js(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`); await espera(2600);
    await some('rodapé à vista');
    for (const s of ['[data-zap-numero]', '.contact-bar a[href*="instagram"]', '.footer p'])
      ok(await js(`(() => { const e = document.querySelector(${JSON.stringify(s)}), r = e.getBoundingClientRect(); return [.02, .5, .98].every(f => { const x = document.elementFromPoint(r.x + r.width * f, r.y + r.height / 2); return e.contains(x) || x.contains(e) && !x.closest('.wpp-float'); }) && r.top >= 0 && r.bottom <= innerHeight; })()`), 'coberto ou fora da tela: ' + s);
    if (l < 400) await foto('zap-rodape-' + l);
    await rolar(-900, 500); await volta('saiu dos contatos');
  });
await teste('1.14: some com carrinho, assistência, menu e campo de texto; volta ao fechar', async () => {
  await tela(390, 844); await abrir();
  for (const [nome, abre, fecha] of [['carrinho', '#abrirCarrinho', '#cartFechar'], ['assistência', '[data-orcamento]', '#orcFechar'], ['menu', '#menuToggle', '.nav-fechar']]) {
    await clicar(abre); await espera(500); await some(nome + ' aberto'); await clicar(fecha); await espera(500); await volta(nome + ' fechado');
  }
  await abrir(true, '#loja'); await js(`document.getElementById('lojaTermo').focus({ preventScroll: true })`); await espera(1500); await some('digitando na pesquisa');
  await js('document.activeElement.blur()'); await espera(1400); await volta('terminou de digitar');
});
await teste('1.14: oculto não recebe foco por Tab; visível leva à conversa da loja', async () => {
  await abrir(); ok((await js(`document.querySelector('.wpp-float').href`)).startsWith('https://wa.me/5598984944528?text='), 'link');
  await js(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); document.querySelector('.contact-bar a[href*="instagram"]').focus()`); await espera(1500);
  for (let i = 0; i < 3; i++) { await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    ok(!await js(`!!document.activeElement.closest('.wpp-float')`), 'foco no botão oculto'); }
});
await teste('1.14: efeitos param fora da tela, com janela aberta e com movimento reduzido', async () => {
  await tela(390, 844); await abrir(); await espera(500);
  const desenhos = async () => { await js(`window.__n = {}; for (const c of ['stars', 'constellation']) { const g = document.getElementById(c).getContext('2d'), o = CanvasRenderingContext2D.prototype.clearRect; __n[c] = 0; g.clearRect = function (...a) { __n[c]++; o.apply(this, a); }; }`); await espera(1000); return js('__n'); };
  let n = await desenhos(); ok(n.stars > 3 && n.constellation === 0, 'topo: ' + JSON.stringify(n));
  await js(`document.getElementById('diferenciais').scrollIntoView({ block: 'center', behavior: 'instant' })`); await espera(400);
  n = await desenhos(); ok(n.constellation > 3, 'constelação à vista: ' + JSON.stringify(n));
  await clicar('#abrirCarrinho'); await espera(200); n = await desenhos(); igual(n, { stars: 0, constellation: 0 }); await clicar('#cartFechar');
  await js(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`); await espera(300);
  const card = () => js(`cards.findIndex(c => c.classList.contains('active'))`);
  const antes = await card(); await espera(4600); igual(await card(), antes); // vitrine fora da tela não avança
  await js(`document.getElementById('scStage').scrollIntoView({ block: 'center', behavior: 'instant' })`); await espera(5200); ok(await card() !== antes, 'vitrine à vista devia avançar');
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await abrir(); await espera(400); n = await desenhos(); igual(n, { stars: 0, constellation: 0 }); ok(await visivel('.hero h1'), 'conteúdo com movimento reduzido');
  await cdp('Emulation.setEmulatedMedia', { features: [] });
});
await teste('1.14: todas as fotos da vitrine carregam ao passar e nenhuma letra vem de fora', async () => {
  await abrir(); ok(await js(`cards.filter(c => c.querySelector('img').src).length`) < 10, 'fotos demais na entrada');
  for (let i = 0; i < 16; i++) { await clicar('#scNext'); await espera(60); } await espera(900);
  igual(await js(`cards.filter(c => c.querySelector('img').naturalWidth > 0).length`), 16);
  igual(await js(`performance.getEntriesByType('resource').filter(r => !r.name.startsWith(location.origin)).map(r => r.name)`), []);
  ok(await js(`document.fonts.check('800 16px "Exo 2"') && document.fonts.check('16px "Russo One"')`), 'letras do site');
});

await teste('27: nenhum erro de script ou arquivo do site em todos os cenários', async () => igual(problemas, []));

console.log(`\n${passou} passaram, ${falhou} falharam (${path.basename(NAVEGADOR)}, ${(await cdp('Browser.getVersion', {}, undefined)).product})`);
await cdp('Browser.close', {}, undefined).catch(() => {});
await Promise.race([new Promise(r => chrome.exitCode === null ? chrome.on('exit', r) : r()), espera(5000)]);
servidor.close(); servidor.closeAllConnections();
fs.rmSync(PERFIL, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
process.exit(falhou ? 1 : 0);
