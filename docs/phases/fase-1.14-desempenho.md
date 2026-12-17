# Subfase 1.14: desempenho e botão flutuante do WhatsApp

Data: 16/12/2026. Branch `fase-1-checkout-whatsapp`, sem push, merge ou publicação.

O proprietário aprovou todos os testes funcionais da Fase 1 feitos no Redmi Note 10S antes desta subfase.

## Causas da lentidão

| Causa | Evidência |
|---|---|
| Reflexo dos cards da vitrine (`-webkit-box-reflect`) | Retirado sozinho, a vitrine foi de 5 para 42 quadros por segundo no Redmi. Um bloco vazio com esse reflexo já caía de 60 para 12 |
| `filter` escurecendo os cards de trás | Sem ele também, de 42 para 53 |
| Brilho do topo e barra da vitrine repintando a página a cada quadro | No computador com CPU 4x mais lenta, a thread principal caiu de 65% para 15% sem os dois (canvas já desligados) |
| Dois canvas desenhando sempre, mesmo fora da tela | De 95% para 65% sem eles, no mesmo teste |
| Carga inicial: 3,1 MB, letras de outro servidor bloqueando a página, título invisível até o script rodar | Ver a tabela de carga |

Este Chrome ignora `-webkit-box-reflect: none`. Para desligar, apague a propriedade ou use `initial`.

## Métricas

Redmi Note 10S, Android 13, Chrome 159, aparelho com limitação térmica (status 3). Três rodadas alternando versão antiga e nova; valor do meio.

| Trecho (em pé) | Antes | Depois |
|---|---|---|
| Topo parado | 7 quadros/s | 60 |
| Vitrine | 7 | 54 |
| Rolagem para baixo | 39 | 60 |
| Rolagem para cima | 34 | 60 |
| Rolagem da loja | 60 | 59 |
| Carrinho aberto: CPU do Chrome | 189% de um núcleo | 14% |
| Topo parado: CPU do Chrome | 180% | 152% |
| Loja parada: CPU do Chrome | 189% | 112% |

Com o carrinho aberto o "depois" é 0 quadro/s de propósito: nada se mexe atrás dele. A constelação passou de 60 para cerca de 30 quadros/s, também de propósito.

Deitado, uma rodada de cada: a vitrine foi de 3 para 54 quadros/s.

| Carga (4G lento simulado, celular deitado) | Antes | Depois |
|---|---|---|
| Primeira pintura | 2,0 s | 1,5 s |
| Maior conteúdo | 3,3 s | 1,5 s |
| Página pronta | 4,0 s | 2,2 s |
| Bloqueio por tarefas longas | 1,3 s | 0,02 s |
| Baixado na entrada | 3.129 KB | 776 KB |

## O que mudou

- Vitrine sem reflexo (o recorte já o escondia), com véu no lugar do filtro; cards fora da tela desligados; fotos baixadas conforme aparecem.
- Canvas param fora da tela, com janela aberta, na rolagem, em segundo plano e com movimento reduzido. Brilho da constelação desenhado uma vez só.
- Três perfis (`data-qualidade` no `<html>`): baixa, média e alta. Celular começa em média. Se os quadros atrasam de verdade, desce um nível.
- Letras no próprio site (`fontes/`, licença OFL), logo e ícones leves, fotos da loja sob demanda.
- Anel do WhatsApp: em celulares, pulsa 5 vezes ao aparecer e descansa.

## Botão flutuante (`flutuante.js`)

| Situação | Botão | Balão |
|---|---|---|
| Entrada | Aparece | Após 2 s, por 9 s, uma vez por carregamento |
| Rolando para baixo | Oculto | Oculto |
| Rolando para cima, ou parado por 1 s | Aparece | Não volta |
| Contatos ou rodapé à vista | Oculto | Oculto |
| Carrinho, assistência, menu ou digitando | Oculto | Oculto |

Oculto, ele não recebe toque nem foco.

## Testes

| Conjunto | Resultado |
|---|---|
| `tests/pedido.test.mjs` | 15 de 15 |
| `tests/navegador.test.mjs` | 40 de 40 (31 anteriores e 9 novos) |
| `tests/banco.test.mjs` | 35 de 35 |
| Botão no Redmi, com rolagem por toque simulada | Todas as situações da tabela, menos assistência, menu e digitação (testadas só no computador) |

Para medir de novo: `node tests/desempenho.mjs` (celular) ou `node tests/desempenho.mjs --pc`.

## Limitações

- A tela preta de mais de 6 s não se repetiu. O pior caso medido na versão antiga foi 4,6 s até a primeira pintura e 7,2 s até o conteúdo maior.
- O 4G lento é simulado. Não houve medição no site publicado.
- Consumo de GPU não foi medido: o aparelho não libera esse dado.
- Safari/iPhone e Firefox não foram testados.
- Por teclado, o botão flutuante fica oculto ao chegar ao fim da página; o link do WhatsApp dos contatos cumpre a função.
