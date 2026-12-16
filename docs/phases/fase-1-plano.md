# Fase 1: pedido pelo site, venda pelo WhatsApp

Branch: `fase-1-checkout-whatsapp`. Data: 16/12/2026.

## Objetivo

O cliente monta o pedido no site e fecha estoque, entrega e pagamento com o vendedor no WhatsApp. O site não cobra nada.

## Como estava

| Ponto | Situação antes da fase |
|---|---|
| Cobrança | `carrinho.js` gerava QR Code Pix com os dados de `pagamento.js` e a biblioteca `qrcode-lib.js` |
| "Já paguei" | Abria o WhatsApp e esvaziava o carrinho |
| Assistência | O conserto entrava no carrinho e podia ser cobrado por Pix com preço estimado |
| Número do WhatsApp | Repetido em `index.html`, `loja.js` e `carrinho.js` |
| Celulares | Sem controle de quantidade: cada toque criava outra linha |
| Supabase | Estrutura SQL local, fora do Git, sem ligação com o site |

## Arquitetura nova

```
config.js        dados comerciais (null = "A confirmar pelo WhatsApp")
   ↓
pedido.js        regras: validação, frete, total, combinações de pagamento, montagem do pedido
   ↓
whatsapp.js      mensagemPedido() → link() → abrir()
   ↑
carrinho.js      só a tela, em 4 etapas: Itens > Entrega > Pagamento > Resumo
localizacao.js   uma leitura de GPS, só depois do toque
orcamento.js     assistência: usa whatsapp.js direto, sem passar pelo carrinho
```

Continua tudo em HTML, CSS e JavaScript puro, sem etapa de compilação.

## Decisões

1. **Configuração só com dados.** `COMERCIAL` pode virar JSON sem perda. O painel futuro pode entregar o mesmo objeto.
2. **Frete desconhecido é `null`.** `0` significa frete grátis de propósito. Local fora da lista não usa o frete fixo.
3. **Total só quando tudo está definido.** Parcelado com juros, ou com juros não definidos, não mostra total: o site não calcula juros.
4. **Cobertura não bloqueia.** Cidade ou bairro fora da lista segue para o vendedor confirmar.
5. **GPS dispensa só rua e número.** Cidade e bairro continuam obrigatórios, porque definem a cobertura.
6. **Dinheiro não aparece como pagamento antecipado.** Muda em `momentos`, no `config.js`.
7. **Privacidade.** O navegador guarda só produto e quantidade. Nome, e-mail, endereço e GPS ficam na memória da página.
8. **Referência local** (`SC-AAMMDD-XXXX`). Reenviar o mesmo pedido mantém a referência; mudar algo gera outra. Não é número de pedido registrado.
9. **Código de cobrança removido, não desativado.** Uma futura cobrança virá do servidor. O código antigo está no histórico do Git.
10. **Dinheiro em centavos**, como na estrutura do Supabase.

## 💡 Modelo Ideal no Claude

Claude Opus 5.5 para esta fase: mexe em várias partes ligadas entre si (carrinho, preços, assistência) e exige testes. Para só preencher o `config.js` depois, Claude Haiku 5.5 basta.
