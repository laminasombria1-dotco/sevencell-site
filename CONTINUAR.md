# Como continuar

Atualizado em 16/12/2026.

- **Fase 1 (pedido pelo WhatsApp):** concluída, validada e **publicada em 16/12/2026**. Merge na `main` (`2ac8f43`), tag `fase-1-validada`, push feito e site conferido no GitHub Pages: https://laminasombria1-dotco.github.io/sevencell-site/
- **Subfase 1.14 (desempenho e botão flutuante):** concluída, medida no Redmi Note 10S e publicada junto. O proprietário aprovou os testes funcionais no Redmi.
- **Skill `desempenho-web`:** instalada e publicada (veja abaixo).
- **Fase 2:** não iniciada.
- **Fase 3:** reformulação da assistência técnica. Não iniciada.

A branch `fase-1-checkout-whatsapp` foi incorporada à `main`. Detalhes: [plano](docs/phases/fase-1-plano.md), [relatório](docs/phases/fase-1-relatorio.md) e [desempenho](docs/phases/fase-1.14-desempenho.md).

## Skill de desempenho

Instalada em 16/12/2026: `.claude/skills/desempenho-web/SKILL.md` (comando `/desempenho-web`). As regras permanentes estão no [CLAUDE.md](CLAUDE.md). Ela reaproveita `tests/desempenho.mjs`, `tests/navegador.test.mjs` e `tests/pedido.test.mjs`, e guarda a referência da subfase 1.14 (commit `b68c727`). Se o comando não aparecer na lista, reinicie a sessão do Claude Code.

## Publicação da Fase 1 (16/12/2026)

- Testes finais antes do merge: `pedido` 15/15, `navegador` 40/40, `banco` passou. Medição no computador (`desempenho.mjs --pc`) sem regressão em relação à 1.14.
- Os 18 arquivos do site publicados têm o mesmo conteúdo do commit aprovado (comparação por hash). Sem erros de script, sem fonte externa, sem "Pix" na página, cerca de 588 KB na entrada.
- No site publicado: botão do WhatsApp com balão na entrada, some ao rolar, some com o carrinho aberto; carrinho adiciona, abre e fecha. Nenhum pedido nem mensagem foi enviado.
- O servidor local de testes (porta 8080) foi encerrado.
- **Risco conhecido:** a chave Pix e o titular continuam no histórico público do GitHub (commits antigos). Removê-los exige reescrever o histórico e só deve ser feito com autorização específica.
- **Ainda não validado:** iPhone/Safari e Firefox. Pendências comerciais (`config.js`: frete, bairros, dias, parcelas, juros; `precos.js`: valores de exemplo) seguem em aberto.

## Abrir o site no computador

Na pasta do projeto:

```
python -m http.server 8000
```

Depois abra http://localhost:8000. O GPS só funciona em `localhost` ou em endereço `https`.

## Testar no celular Android

```
node tests/servidor-celular.mjs
```

Passo a passo e checklist: [validação Android](docs/phases/fase-1-validacao-android.md). Merge, push e publicação só depois desse teste e da autorização do dono.

## Rodar os testes

```
node --test tests/pedido.test.mjs
node tests/navegador.test.mjs
node tests/desempenho.mjs        (mede no celular; com --pc, no computador)
```

Os dois últimos usam o Chrome já instalado. Nenhum precisa de instalação.

## Onde mexer

| Quero mudar | Arquivo |
|---|---|
| WhatsApp, frete, bairros, dias, parcelas, formas de pagamento | `config.js` |
| Preços de serviços e acessórios, horários da assistência | `precos.js` |
| Celulares e cores | `produtos.js` (preço dos iPhones: cards no `index.html`) |
| Texto da mensagem enviada | `whatsapp.js` |
| Tempos do balão e do botão flutuante | `flutuante.js` |
| Quantidade e ritmo dos efeitos | `PERFIS`, em `script.js` |

## Antes de publicar

1. Preencher no `config.js` o que já estiver decidido. O que ficar `null` aparece como "A confirmar pelo WhatsApp".
2. Fazer um pedido de teste em um celular Android e em um iPhone.
3. Conferir os preços e horários de exemplo em `precos.js`.
