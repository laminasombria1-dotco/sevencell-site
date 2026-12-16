# Como continuar

Atualizado em 16/12/2026.

- **Fase 1 (pedido pelo WhatsApp):** pronta na branch `fase-1-checkout-whatsapp`. Não publicada.
- **Fase 2:** não iniciada.
- **Fase 3:** reformulação da assistência técnica. Não iniciada.

Detalhes: [plano](docs/phases/fase-1-plano.md) e [relatório](docs/phases/fase-1-relatorio.md).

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
```

O segundo usa o Chrome ou o Edge já instalado. Nenhum dos dois precisa de instalação.

## Onde mexer

| Quero mudar | Arquivo |
|---|---|
| WhatsApp, frete, bairros, dias, parcelas, formas de pagamento | `config.js` |
| Preços de serviços e acessórios, horários da assistência | `precos.js` |
| Celulares e cores | `produtos.js` (preço dos iPhones: cards no `index.html`) |
| Texto da mensagem enviada | `whatsapp.js` |

## Antes de publicar

1. Preencher no `config.js` o que já estiver decidido. O que ficar `null` aparece como "A confirmar pelo WhatsApp".
2. Fazer um pedido de teste em um celular Android e em um iPhone.
3. Conferir os preços e horários de exemplo em `precos.js`.
