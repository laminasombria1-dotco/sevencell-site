// Abre o site num celular Android para teste:  node tests/servidor-celular.mjs
//
// - entrega SÓ os arquivos do site (nada de .git, supabase/, anotações);
// - escuta apenas neste computador (127.0.0.1): ninguém da rede acessa;
// - usa "adb reverse" para o celular abrir http://localhost:8080, que o Chrome
//   trata como contexto seguro (o GPS funciona sem certificado).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORTA = Number(process.env.PORTA) || 8080;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

// lista do que pode sair: a página, os .js/.css da raiz e as pastas img/ e fontes/
const liberado = caminho => !caminho.split('/').some(p => p.startsWith('.')) && !caminho.includes('\\') &&
  /^(index\.html|[\w-]+\.(js|css)|img\/.+|fontes\/[\w-]+\.woff2)$/.test(caminho);

createServer(async (pedido, resposta) => {
  let caminho = '';
  try { caminho = decodeURIComponent(new URL(pedido.url, 'http://x').pathname).slice(1) || 'index.html'; } catch {}
  try {
    if (!liberado(caminho)) throw new Error('fora da lista');
    const corpo = await readFile(join(RAIZ, caminho));
    resposta.writeHead(200, { 'Content-Type': TIPOS[extname(caminho).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    resposta.end(corpo);
  } catch {
    resposta.writeHead(404).end('Nao encontrado');
  }
}).listen(PORTA, '127.0.0.1', () => {
  console.log(`Site no computador: http://localhost:${PORTA}`);
  ligarCelular();
  setInterval(ligarCelular, 3000);
});

// ---------- celular por USB ou depuração por Wi-Fi ----------
const ADB = [process.env.ADB, process.env.ANDROID_HOME && join(process.env.ANDROID_HOME, 'platform-tools', 'adb.exe'),
  'D:\\Android\\Sdk\\platform-tools\\adb.exe'].find(c => c && existsSync(c)) || 'adb';
const adb = (...args) => execFileSync(ADB, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 10000 });

const situacao = new Map();
function ligarCelular() {
  let aparelhos;
  try {
    aparelhos = adb('devices').split('\n').slice(1).map(l => l.trim().split(/\s+/)).filter(l => l.length > 1);
  } catch {
    if (!situacao.has('adb')) console.log('adb não encontrado. Defina a variável ADB com o caminho do adb.exe.');
    return situacao.set('adb', 'falta');
  }
  for (const [serie, estado] of aparelhos) {
    if (estado === 'device') {
      // refaz sempre: a ligação some quando o cabo é desconectado
      try { adb('-s', serie, 'reverse', `tcp:${PORTA}`, `tcp:${PORTA}`); } catch { continue; }
      if (situacao.get(serie) !== estado) console.log(`Celular ligado. No Chrome dele, abra: http://localhost:${PORTA}`);
    } else if (situacao.get(serie) !== estado) {
      console.log(estado === 'unauthorized' ? 'Celular achado: toque em "Permitir" na pergunta de depuração que aparece nele.' : `Celular em estado "${estado}".`);
    }
    situacao.set(serie, estado);
  }
  for (const serie of situacao.keys()) if (serie !== 'adb' && !aparelhos.some(([s]) => s === serie)) situacao.delete(serie);
}

process.on('SIGINT', () => {
  for (const serie of situacao.keys()) try { adb('-s', serie, 'reverse', '--remove', `tcp:${PORTA}`); } catch {}
  process.exit(0);
});
