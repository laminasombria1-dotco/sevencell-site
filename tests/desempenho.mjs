// Mede o desempenho do site no celular ligado por USB (ou no PC, com --pc).
//   node tests/desempenho.mjs                 celular, pasta do projeto
//   node tests/desempenho.mjs --pasta=X       mede outra cópia do site (ex.: a versão anterior)
//   node tests/desempenho.mjs --pc            Chrome do computador, tela 393x851, CPU 4x mais lenta
// Não envia nada nem mexe no carrinho: usa uma porta própria, separada da porta de teste.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFileSync, execFile, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const opc = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? true]));
const RAIZ = resolve(opc.pasta || join(dirname(fileURLToPath(import.meta.url)), '..'));
const PORTA = Number(opc.porta) || 8090, DEPURA = 9334;
const espera = ms => new Promise(r => setTimeout(r, ms));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

const servidor = createServer(async (q, r) => {
  const c = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html';
  try {
    if (!/^(index\.html|[\w-]+\.(js|css)|(img|fontes)\/[^.\\][\w.-]*)$/.test(c)) throw 0;
    const corpo = await readFile(join(RAIZ, c));
    r.writeHead(200, { 'Content-Type': TIPOS[extname(c)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(corpo);
  } catch { r.writeHead(404).end(); }
}).listen(PORTA, '127.0.0.1');

const ADB = [process.env.ADB, 'D:\\Android\\Sdk\\platform-tools\\adb.exe'].find(c => c && existsSync(c)) || 'adb';
const adb = (...a) => execFileSync(ADB, a, { encoding: 'utf8', timeout: 20000 });
const site = `http://localhost:${PORTA}/`;
let chrome, perfil;
if (opc.pc) {
  const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
  perfil = mkdtempSync(join(tmpdir(), 'sc-perf-'));
  chrome = spawn(exe, ['--headless=new', `--remote-debugging-port=${DEPURA}`, `--user-data-dir=${perfil}`, '--no-first-run', 'about:blank']);
} else {
  adb('reverse', `tcp:${PORTA}`, `tcp:${PORTA}`);
  adb('forward', `tcp:${DEPURA}`, 'localabstract:chrome_devtools_remote');
}
async function json(c, o) { for (let i = 0; ; i++) try { return await (await fetch(`http://127.0.0.1:${DEPURA}${c}`, o)).json(); } catch (e) { if (i > 40) throw e; await espera(250); } }
// o Chrome do Android não cria aba pela depuração: abre pelo sistema e procura só pelo endereço deste teste
if (!opc.pc) adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', site, '-p', 'com.android.chrome');
const aba = opc.pc ? await json('/json/new?about:blank', { method: 'PUT' })
  : await (async () => { for (let i = 0; i < 20; i++) { const a = (await json('/json/list')).find(x => x.url.startsWith(site)); if (a) return a; await espera(500); } throw new Error('O Chrome do celular não abriu o site. Ele está desbloqueado e na tela?'); })();
const ws = new WebSocket(aba.webSocketDebuggerUrl);
await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; });
let id = 0, eventos = [], aoFim, rede = 0; const fila = new Map();
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id) { const [ok, ko] = fila.get(m.id); fila.delete(m.id); m.error ? ko(new Error(m.error.message)) : ok(m.result); }
  else if (m.method === 'Tracing.dataCollected') eventos.push(...m.params.value);
  else if (m.method === 'Tracing.tracingComplete') aoFim?.();
  else if (m.method === 'Network.loadingFinished') rede += m.params.encodedDataLength;
};
const cdp = (method, params = {}) => new Promise((ok, ko) => { fila.set(++id, [ok, ko]); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };

// ---------- o que acontece durante um trecho ----------
function cpuDoChrome(seg) { // % de um núcleo, somando os processos do Chrome (só no celular)
  if (opc.pc) return Promise.resolve(null);
  return new Promise(ok => execFile(ADB, ['shell', `top -b -q -n 2 -d ${seg} -o PID,%CPU,ARGS | grep com.android.chrome`], (e, t = '') => {
    const l = t.split('\n').map(x => x.trim().split(/\s+/)).filter(x => x.length > 2 && !/grep/.test(x[2]));
    const vistos = new Map(); l.forEach(x => vistos.set(x[0], [+x[1], x[2]])); // fica a segunda leitura
    const soma = f => Math.round([...vistos.values()].filter(v => f(v[1])).reduce((s, v) => s + v[0], 0));
    ok(l.length ? { total: soma(() => true), gpu: soma(n => /privileged|gpu/.test(n)) } : null);
  }));
}
async function trecho(nome, acao, seg = 5, comCpu = true) {
  eventos = [];
  await cdp('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['toplevel', 'devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'devtools.timeline.frame'] } });
  const antes = Object.fromEntries((await cdp('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const t0 = performance.now(), cpu = comCpu ? cpuDoChrome(seg) : null;
  await acao();
  const dur = (performance.now() - t0) / 1000;
  const depois = Object.fromEntries((await cdp('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const fim = new Promise(r => aoFim = r); await cdp('Tracing.end'); await fim;
  const q = n => eventos.filter(e => e.name === n).length;
  const pid = eventos.find(e => e.name === 'TracingStartedInBrowser')?.args.data.frames?.find(f => f.url?.startsWith(site))?.processId;
  const tarefas = eventos.filter(e => (e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask') && e.dur > 50000 && (!pid || e.pid === pid));
  const d = n => +((depois[n] - antes[n]) / dur * 100).toFixed(0);
  const c = await cpu;
  return { trecho: nome, quadrosSeg: Math.round(q('DrawFrame') / dur), perdidosSeg: +(q('DroppedFrame') / dur).toFixed(1), threadPrincipal: d('TaskDuration') + '%', script: d('ScriptDuration') + '%',
    layoutEstilo: +((depois.LayoutDuration + depois.RecalcStyleDuration - antes.LayoutDuration - antes.RecalcStyleDuration) / dur * 100).toFixed(0) + '%',
    tarefasLongas: tarefas.length, cpuChrome: c ? c.total + '%' : '-', heapMB: +(depois.JSHeapUsedSize / 1048576).toFixed(1) };
}
const rolar = async (y, velocidade = 1500) => { const v = await js('({l:innerWidth,a:innerHeight,v:document.visibilityState})');
  try { return await cdp('Input.synthesizeScrollGesture', { x: Math.round(v.l / 2), y: Math.round(v.a / 2), yDistance: -y, speed: velocidade, gestureSourceType: 'touch', preventFling: true }); } catch (e) { throw new Error(e.message + ' ' + JSON.stringify(v)); } };

// ---------- carregamento ----------
async function carregar(nome, rapidez) {
  await cdp('Page.navigate', { url: 'about:blank' }); await espera(500);
  await cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, ...rapidez });
  rede = 0;
  await cdp('Page.navigate', { url: site }); await espera(rapidez ? 14000 : 6000);
  const r = await js(`(() => { const n = performance.getEntriesByType('navigation')[0], p = performance.getEntriesByName('first-contentful-paint')[0];
    return { primeiraPinturaMs: p && Math.round(p.startTime), maiorPinturaMs: Math.round(window.__lcp || 0), prontoMs: Math.round(n.domContentLoadedEventEnd), tudoMs: Math.round(n.loadEventEnd), bloqueioMs: Math.round(window.__tbt || 0), pedidos: performance.getEntriesByType('resource').length } })()`);
  await cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  return { carga: nome, ...r, KB: Math.round(rede / 1024) };
}

try {
  for (const d of ['Page', 'Runtime', 'Network', 'Performance']) await cdp(d + '.enable');
  await cdp('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `__tbt = 0; __lcp = 0;
    new PerformanceObserver(l => l.getEntries().forEach(e => __lcp = e.startTime)).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(l => l.getEntries().forEach(e => __tbt += e.duration - 50)).observe({ type: 'longtask', buffered: true });` });
  if (opc.pc) {
    const [largura, altura] = (opc.tela || '393x851').split('x').map(Number);
    await cdp('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: largura < 800 ? 2.75 : 1, mobile: largura < 800 });
    await cdp('Emulation.setCPUThrottlingRate', { rate: Number(opc.cpu) || 4 });
  }
  await cdp('Page.bringToFront');
  console.log(`\n${opc.rotulo || RAIZ}`);
  const cargas = [], tl = await js('innerWidth + "x" + innerHeight'); console.log('tela:', tl);
  for (let i = 0; i < (opc.cargas ?? 3); i++) cargas.push(await carregar('4G lento ' + (i + 1), { latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 75e4 / 8 }));
  cargas.push(await carregar('direto', null));
  console.table(cargas);
  const t = [];
  // celular deitado? A própria aba de teste entra em tela cheia e fica em pé (não mexe nos ajustes do aparelho)
  if (!opc.pc && !opc.deitado) {
    await cdp('Runtime.evaluate', { expression: `document.documentElement.requestFullscreen().then(() => screen.orientation.lock('portrait'))`, awaitPromise: true, userGesture: true });
    await espera(2500);
  }
  console.log('trechos em', await js('innerWidth + "x" + innerHeight'));
  const ate = sel => js(`document.querySelector('${sel}').scrollIntoView({block:'center',behavior:'instant'})`);
  if (opc.vitrine) { // só a vitrine, para comparar variações de CSS
    await ate('#scStage'); await espera(1500); console.table([await trecho('vitrine parada', () => espera(6000))]); throw 'fim';
  }
  await js('scrollTo({top:0,behavior:"instant"})'); await espera(3000);
  t.push(await trecho('topo parado', () => espera(6000)));
  const alto = await js('document.documentElement.scrollHeight - innerHeight');
  t.push(await trecho('rolagem início (desce)', () => rolar(alto), 2));
  t.push(await trecho('rolagem início (sobe)', () => rolar(-alto), 2));
  await ate('#scStage'); await espera(1500); t.push(await trecho('vitrine parada', () => espera(6000)));
  await ate('#diferenciais'); await espera(1500); t.push(await trecho('constelação visível', () => espera(6000)));
  await js('scrollTo({top:0,behavior:"instant"})'); await js('abrirCarrinho.click()'); await espera(1500); t.push(await trecho('carrinho aberto', () => espera(6000)));
  await js('carrinho.close(); location.hash = "#loja"'); await espera(3000);
  t.push(await trecho('loja parada', () => espera(6000)));
  t.push(await trecho('rolagem loja', () => rolar(8000), 3));
  console.table(t);
} catch (e) { if (e !== 'fim') { console.error(e); process.exitCode = 1; } } finally {
  await fetch(`http://127.0.0.1:${DEPURA}/json/close/${aba.id}`).catch(() => {});
  ws.close(); servidor.close(); servidor.closeAllConnections();
  if (opc.pc) { chrome.kill(); await espera(800); try { rmSync(perfil, { recursive: true, force: true }); } catch {} }
  else { adb('reverse', '--remove', `tcp:${PORTA}`); adb('forward', '--remove', `tcp:${DEPURA}`); }
}
