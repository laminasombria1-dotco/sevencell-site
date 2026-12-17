# Fase 1: validação em celular Android

## 1. Preparar o celular (uma vez)

1. Ajustes > Sobre o telefone > toque 7 vezes em **Número da versão**.
2. Ajustes > Sistema > **Opções do desenvolvedor**.

Os nomes dos menus mudam um pouco entre marcas. Depois escolha um dos dois jeitos.

**Por cabo USB (mais simples)**
1. Ligue **Depuração USB**.
2. Conecte o cabo e toque em **Permitir** na pergunta que aparece no celular.

**Sem cabo (Android 11 ou mais novo, mesma rede Wi-Fi)**
1. Ligue **Depuração por Wi-Fi** e entre nela.
2. Toque em **Parear dispositivo com código de pareamento**.
3. No computador, com o IP, a porta e o código que o celular mostrar:
   `D:\Android\Sdk\platform-tools\adb.exe pair IP:PORTA CÓDIGO`
4. Se o celular não aparecer sozinho, use o IP e a porta da tela principal da Depuração por Wi-Fi (são outros):
   `D:\Android\Sdk\platform-tools\adb.exe connect IP:PORTA`

## 2. Abrir o site

No computador, na pasta do projeto:

```
node tests/servidor-celular.mjs
```

Quando aparecer "Celular ligado", abra **no Chrome do celular**: `http://localhost:8080`

- `localhost` é contexto seguro: o GPS funciona sem certificado.
- Só os arquivos do site são entregues, e só para este computador e o celular ligado a ele.
- Para encerrar: Ctrl+C. Ao terminar, desligue a depuração no celular.

## 3. Cuidado com o WhatsApp

O botão final abre a conversa do **número real da loja**. **Não aperte enviar.**

Para ver a formatação: na conversa aberta, selecione todo o texto da caixa, copie, abra a sua conversa **"Você"** (mensagem para si), cole e envie ali.

## 4. Checklist

Marque OK ou Falha. Em caso de falha, anote o que apareceu e tire um print.

Antes de começar, anote: modelo do aparelho ______ · Android ______ · Chrome ______

### Carrinho e entrega

| # | O que fazer | O que esperar | Resultado |
|---|---|---|---|
| 1 | Adicionar um celular e um acessório; aumentar e diminuir a quantidade | Subtotal acompanha; aviso "no carrinho!" | |
| 2 | Girar o celular e abrir o teclado em cada campo | Nada cortado; o campo em digitação fica visível; botão de avançar alcançável | |
| 3 | Avançar sem preencher nada | Erros em cada campo, e a tela vai até o primeiro | |
| 4 | Botão ou gesto **voltar** do Android com o carrinho aberto | Fecha o carrinho sem sair do site | |
| 5 | Escolher entrega agendada e usar os seletores de data e hora | Abrem os seletores do Android; data passada é recusada | |

### Localização (GPS)

| # | O que fazer | O que esperar | Resultado |
|---|---|---|---|
| 6 | Abrir a etapa de entrega sem tocar no botão | Nenhum pedido de permissão | |
| 7 | Tocar em "Usar minha localização atual" e **negar** | Aviso gentil; dá para seguir digitando o endereço | |
| 8 | Liberar a permissão (ícone à esquerda do endereço > Permissões) e tocar de novo | "Localização adicionada"; rua e número viram opcionais | |
| 9 | Tocar em "Ver no mapa" e voltar | O ponto está certo; o formulário continua preenchido | |
| 10 | Desligar a localização do aparelho e tentar | Aviso de que não foi possível; nada trava | |

### WhatsApp e mensagem

| # | O que fazer | O que esperar | Resultado |
|---|---|---|---|
| 11 | No resumo, tocar em "Finalizar pelo WhatsApp" | O WhatsApp abre na conversa da loja, com o texto pronto | |
| 12 | Ler o texto na caixa de digitação | Acentos, "R$" e quebras de linha corretos; texto não cortado | |
| 13 | Enviar a cópia na conversa "Você" | Títulos em negrito; link do mapa clicável | |
| 14 | Comparar com o resumo do site | Referência, itens, quantidades, valores, endereço e pagamento iguais | |
| 15 | Conferir valores não definidos | Frete e total "A confirmar pelo WhatsApp", nunca zero | |

### Localização pelo WhatsApp

| # | O que fazer | O que esperar | Resultado |
|---|---|---|---|
| 16 | Ler a orientação na etapa de entrega e depois de finalizar | A frase sobre compartilhar a localização aparece nos dois lugares; com retirada, não aparece | |
| 17 | Sem ler nada além do site, tentar compartilhar a localização na conversa "Você" | Um cliente comum saberia como fazer? Se não, anote | |

### Retorno e persistência

| # | O que fazer | O que esperar | Resultado |
|---|---|---|---|
| 18 | Voltar do WhatsApp para o Chrome | Carrinho intacto; aviso "Seu pedido está preparado"; link para tentar de novo | |
| 19 | Sobrou alguma aba vazia ou página do "wa.me" no Chrome? | Anote o que ficou (não é erro do carrinho, mas atrapalha) | |
| 20 | Recarregar a página | Produtos e quantidades continuam; nome, endereço e GPS somem (proposital) | |
| 21 | Fechar o Chrome por completo e abrir de novo | Produtos continuam | |

### Assistência técnica

| # | O que fazer | O que esperar | Resultado |
|---|---|---|---|
| 22 | Pedir um orçamento de serviço e voltar | WhatsApp com aparelho, serviços, dia e hora pretendidos; o carrinho não muda | |

## Resultado final

O proprietário fez e aprovou todos os testes funcionais no Redmi Note 10S. Os dois problemas relatados (lentidão e botão sobre os contatos) viraram a [subfase 1.14](fase-1.14-desempenho.md).

## Resultados parciais (16/12/2026)

Redmi Note 10S, Android 13, Chrome 159. Roteiro automatizado pelo computador, com dados fictícios e sem enviar mensagem.

| # | Resultado |
|---|---|
| 1 | Parcial: adicionar e somar OK; aumentar e diminuir não testado |
| 3 | Parcial: conferido só o erro de modalidade não escolhida |
| 11 | OK: WhatsApp abriu na conversa da loja com o texto pronto |
| 12 | OK no trecho visível da caixa de texto (acentos, quebras, títulos) |
| 15 | OK: frete e total "A confirmar pelo WhatsApp" |
| 16 | Parcial: orientação presente no aviso após finalizar |
| 18 | OK: carrinho e aviso mantidos ao reabrir o Chrome |
| 19 | OK: nenhuma aba do wa.me sobrando |
| 20 | OK: produtos mantidos; dados pessoais apagados |

Também: nenhum erro de script e nenhuma rolagem lateral. Os demais itens são manuais.

## 5. Depois do teste

Envie os números com falha, o que apareceu e os prints. A publicação (merge e push) só acontece com a sua autorização.
