# Fase 1: relatório

Data: 16/12/2026. Branch `fase-1-checkout-whatsapp`, sem push, sem merge e sem publicação.

**Status: concluída**, com as ressalvas da seção "O que não foi testado". As subfases 1.1 a 1.13 foram executadas.

**Atualização:** o proprietário aprovou todos os testes funcionais no Redmi Note 10S. A lentidão e o botão flutuante foram tratados na [subfase 1.14](fase-1.14-desempenho.md). As seções abaixo descrevem o estado ao fim da 1.13.

## Arquivos

| Situação | Arquivos |
|---|---|
| Criados | `config.js`, `pedido.js`, `whatsapp.js`, `localizacao.js`, `tests/pedido.test.mjs`, `tests/navegador.test.mjs`, `docs/phases/*`, `CONTINUAR.md` |
| Alterados | `index.html`, `carrinho.js`, `orcamento.js`, `orcamento.css`, `loja.js`, `servicos.js`, `precos.js` |
| Removidos | `pagamento.js`, `qrcode-lib.js` |

`style.css`, `script.js`, `produtos.js` e `supabase/` não foram alterados.

## Testes

| Conjunto | Resultado |
|---|---|
| `tests/pedido.test.mjs` (regras e mensagem) | 15 de 15 |
| `tests/navegador.test.mjs` (Chrome 159, sem tela) | 31 de 31 |
| `tests/banco.test.mjs` (já existia, estrutura do Supabase) | 35 de 35 |
| `supabase/gerar-produtos.mjs`, em cópia separada | mesmo resultado de antes |

Os 28 cenários pedidos:

| Nº | Cenário | Como foi testado |
|---|---|---|
| 1 a 6 | Um e vários produtos, quantidades, três modalidades | Navegador |
| 7 a 9 | GPS autorizado, recusado e indisponível | Navegador, com posição simulada |
| 10 a 16 | Endereço manual, Pix, dinheiro, cartão, parcelamento, pagar na entrega e na retirada | Navegador |
| 17 a 19 | E-mail vazio, e-mail inválido, nome vazio | Navegador e regras |
| 20 | Volta do WhatsApp | Navegador, com a volta simulada na mesma página |
| 21 | Recarregar a página | Navegador |
| 22 e 23 | Frete e parcelamento não definidos | Navegador e regras |
| 24 | Assistência técnica | Navegador |
| 25 | Telas de 320, 360, 390, 768 e 1366 px | Navegador, com medição e capturas conferidas |
| 26 | Caracteres especiais e HTML digitado pelo cliente | Navegador e regras |
| 27 | Erros no console | Vigiado em todos os cenários: nenhum |
| 28 | Vitrine, loja, busca, abas, menu | Navegador |

Também foram testados: carrinho salvo pela versão anterior, navegação por teclado, janela bloqueada e toque duplo.

Nenhuma mensagem foi enviada: o navegador de teste não tinha acesso ao WhatsApp.

## O que não foi testado

- Abertura no aplicativo do WhatsApp em celular de verdade.
- GPS de aparelho real.
- Safari (iPhone), Firefox e navegadores internos do Instagram e do Facebook.
- Leitor de tela.

## Configurações pendentes (`config.js`)

| Campo | Hoje |
|---|---|
| `freteFixo` | não definido |
| `cidades[].bairros` | lista não cadastrada |
| `diasEntrega`, `horariosEntrega` | não definidos |
| `limiteParcelas`, `juros` | não definidos |

Fora do `config.js`, e anteriores a esta fase: os preços de serviços e acessórios e os horários da assistência em `precos.js` são exemplos.

## Riscos e limitações

- A versão publicada continua com o Pix ativo até esta branch ser publicada.
- Os dados do Pix saíram dos arquivos, mas continuam no histórico do repositório, que é público.
- Logo após publicar, quem estiver com arquivos antigos guardados no navegador pode ver falhas por alguns minutos; recarregar resolve.
- Preço e quantidade vêm do navegador do cliente. O vendedor deve conferir antes de cobrar.
- O site não sabe se a mensagem foi enviada nem se há estoque.
- O banco preparado para a próxima etapa não combina com este fluxo: exige telefone, aceita só `pix` e `cartao`, só `retirada` e `motoboy`, e tem frete obrigatório. Precisa de ajuste antes de integrar.
