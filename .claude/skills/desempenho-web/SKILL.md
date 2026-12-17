---
name: desempenho-web
description: Verifica e protege o desempenho de sites e aplicações web, com prioridade mobile. Use antes e depois de mudanças em HTML, CSS, JavaScript, imagens, fontes, animações, canvas, WebGL, catálogo, carrinho, formulários, dependências ou carregamento, e antes de concluir uma fase, commit de código, merge ou publicação que possa afetar a experiência web. Diagnostica travamentos e regressões com medições reproduzíveis e testes funcionais.
---

# Desempenho web e prevenção de regressões

## 1. Objetivo

Manter a interface responsiva em aparelhos intermediários ou modestos, preservar a identidade visual e impedir que melhorias funcionais introduzam regressões de desempenho. Desempenho é um critério de aceitação, não uma tarefa opcional para o final do projeto.

Execute a verificação completa dentro da fase autorizada. Não peça aprovação entre etapas; interrompa somente por risco crítico, operação destrutiva não autorizada, bloqueio real ou decisão estrutural fora do escopo. Entregue um relatório consolidado. Não faça merge, push, publicação ou alteração de dados reais sem autorização.

## 2. Escolha a profundidade conforme o risco

- **Mudança pequena** (texto, preço, configuração sem efeito de renderização): inspecione o diff, rode os testes afetados e faça um smoke test quando aplicável. Registre por que uma medição completa é dispensável.
- **Mudança de interface ou recursos** (CSS, JS, imagens, fontes, catálogo, carrinho, formulários): execute testes de regressão e medições antes/depois dos fluxos afetados em navegador mobile e desktop.
- **Alto risco** (canvas, partículas, 3D, WebGL, filtros, sombras, animações, scroll, inicialização, dependências, infraestrutura de frontend): execute o protocolo completo, com profiling e comparação visual. Valide em aparelho real se disponível.
- **Encerramento de fase ou pré-publicação**: execute os testes existentes e as verificações de desempenho aplicáveis; compare com a última referência validada. Não confunda aprovação automatizada com validação física.

## 3. Preparação e linha de base

1. Leia CLAUDE.md, documentação da fase, CONTINUAR.md e scripts de teste existentes. Inspecione `git status` e o diff; preserve alterações do proprietário.
2. Identifique a última versão conhecida como boa, o commit de referência e os recursos modificados. Na Seven Cell, reaproveite `tests/desempenho.mjs` e os demais testes existentes; descubra os comandos reais na documentação em vez de presumir comandos.
3. Se possível, meça antes de editar. Se já houver mudanças, compare com a referência em ambiente isolado, sem reset, stash ou troca destrutiva de branch. Não modifique a versão publicada para medir.
4. Registre dispositivo, navegador, tamanho da tela, taxa de atualização, condições de CPU/rede, cache, versão do código e metodologia. Em aparelho real, registre aquecimento e possíveis limitações térmicas. Use condições comparáveis.
5. Para métricas ruidosas, faça pelo menos três rodadas quando viável, alternando versões antiga e nova. Registre a mediana e, se relevante, a dispersão. Não compare uma execução fria com outra em cache quente.

## 4. Cenários mínimos de medição

Adapte ao projeto; na Seven Cell, inclua:

- Entrada com cache frio e, separadamente, navegação com cache quente; perfil de rede normal e 4G lento simulado quando disponível.
- Topo parado, vitrine de produtos, rolagem para baixo e para cima, catálogo com imagens carregando.
- Busca, filtros, abertura e fechamento do carrinho, alteração de quantidades, formulários, teclado e mudança de orientação quando aplicável.
- Seção de contatos e rodapé; menu, assistência e modais; retorno do WhatsApp.
- Página em segundo plano e retorno à aba; verifique se atividades decorativas realmente param e retomam sem multiplicar loops.
- Tela mobile estreita, desktop e aparelho Android real quando autorizado e disponível. Na ausência de aparelho, use emulação e declare essa limitação. GPS e WhatsApp reais exigem contexto adequado e validação específica; nunca envie pedidos ou mensagens reais durante testes sem autorização.

## 5. Métricas e critérios de aceitação

Meça o que as ferramentas disponíveis permitirem:

- Fluidez: FPS aproximado, tempo entre quadros e piores períodos de engasgo. Use traces de frames/scroll quando disponíveis; contagem de callbacks de requestAnimationFrame não prova que todos os quadros foram efetivamente exibidos.
- Renderização: tarefas longas (>50 ms), scripting, layout, paint, composição; CPU e memória em repouso, rolagem e modal aberto. GPU somente se a ferramenta disponibilizar dados confiáveis.
- Carregamento: FCP, LCP, CLS, bytes transferidos na entrada, requisições e tempo até a página utilizável, com definição explícita do indicador. Não chame uma métrica local de INP de campo; quando disponível, diferencie dados reais de usuários de medidas de laboratório e use latência das interações testadas como diagnóstico.
- Verifique se animações decorativas pausadas não continuam consumindo recursos e se não existem múltiplos loops ou listeners acumulados.

### Metas iniciais propostas (ajustáveis com medições e aprovação)

| Indicador | Meta |
|---|---|
| Rolagem em dispositivo de 60 Hz de referência | Próxima de 60 FPS; investigar quedas persistentes abaixo de 50 |
| Vitrine animada no Redmi de referência | Preservar pelo menos a fluidez da referência validada; objetivo de aproximar-se de 60 FPS |
| LCP / CLS | LCP até 2,5 s e CLS até 0,1 como objetivos de boa experiência; identificar condições de medição |
| INP de campo, se houver dados suficientes | Até 200 ms no percentil 75; não alegar medição de campo sem dados |
| Transferência inicial | Evitar aumento acima de 10% da referência sem justificativa; não carregar catálogo inteiro na entrada |
| Regressões comparáveis | Investigar piora repetível acima de 10% em FPS, CPU ou tempos de carregamento; considerar ruído e relevância prática |

Essas metas são limites de investigação e critérios iniciais de projeto, não promessa de 60 FPS em qualquer hardware ou rede. Se o projeto já tiver orçamento aprovado, respeite-o. Se não houver referência confiável, estabeleça uma e registre o que falta. Não altere limites para fazer um teste passar. Não aprove regressão material inexplicada.

### Referência histórica: Seven Cell, subfase 1.14 (16/12/2026)

Resultados relatados pelo Claude Code no Redmi Note 10S, mediana de três rodadas, commit `b68c727`. Use como referência histórica, não como medição atual nem como limite universal. Reproduza condições antes de comparar; o aparelho estava quente nas duas versões.

| Medida | Antes | Após otimização |
|---|---:|---:|
| Topo parado | 7 FPS | 60 FPS |
| Vitrine | 7 FPS | 54 FPS |
| Rolagem para baixo / cima | 39 / 34 FPS | 60 / 60 FPS |
| CPU com carrinho aberto (% de um núcleo) | 189% | 14% |
| CPU parado no topo (% de um núcleo) | 180% | 152% |
| Primeira pintura, 4G lento simulado | 2,0 s | 1,5 s |
| Página pronta, 4G lento simulado | 4,0 s | 2,2 s |
| Transferência inicial | 3.129 KB | 776 KB |

A CPU em repouso no topo ainda merece investigação se uma mudança afetar essa região. A tela preta superior a 6 s não foi reproduzida; GPU, iPhone e Firefox não foram medidos naquela subfase. Não invente resultados ausentes. Atualize a referência apenas após nova validação, preservando o histórico.

## 6. Checklist de implementação

### CSS e composição

- Inspecione filtros, blur, backdrop-filter, box-shadow, text-shadow, reflexos, misturas e grandes regiões translúcidas, especialmente se animados ou sobrepostos. Meça antes de decidir; um efeito invisível por recorte ainda pode consumir recursos.
- Prefira animar `transform` e `opacity` quando adequado, mas confirme o custo real no profiler. Evite animar propriedades que provocam layout/paint a cada quadro; não use `will-change` indiscriminadamente.
- Na Seven Cell, não reintroduza o reflexo sob os cards, o filtro de escurecimento dos cards traseiros ou os brilhos que provocavam repintura contínua sem comprovar que o custo foi eliminado. Preserve o véu escuro substituto e o visual neon por soluções de baixo custo.

### Canvas, partículas, 3D e animações

- Pause efeitos fora da viewport, em aba oculta, atrás de modais e, se apropriado, durante a rolagem. Use IntersectionObserver e Page Visibility API com retomada correta, cancelamento de requestAnimationFrame e limpeza de timers/listeners.
- Separe animação decorativa de lógica funcional. Não pause funções essenciais do carrinho, formulários ou feedback de interação.
- Limite resolução de canvas, device pixel ratio, quantidade de partículas, complexidade de efeitos e frequência de atualização decorativa conforme perfil; não reduza nitidez de texto ou alvos de toque.
- Preserve perfis baixa, média e alta da Seven Cell. Ajuste por desempenho observado, com janela de amostragem e estabilidade para evitar alternância contínua. Não assuma potência de hardware apenas pelo tamanho de tela. Não crie sistema complexo se uma correção simples bastar.
- Respeite `prefers-reduced-motion`. Não force animações contínuas por padrão sem avaliar custo e necessidade.

### Imagens, fontes e carregamento

- Dimensione e comprima imagens para o uso real; avalie WebP/AVIF quando compatível, `srcset`/`sizes` e dimensões explícitas para evitar saltos de layout.
- Aplique lazy loading a conteúdo fora da área inicial; não atrase desnecessariamente a imagem principal/LCP. Preserve a carga sob demanda da vitrine e catálogo.
- Priorize conteúdo visível e utilizável antes de efeitos decorativos. Evite tela preta, título invisível dependente de JS e bloqueios por fontes remotas. Reutilize fontes locais licenciadas e estratégias de fallback.
- Evite dependências pesadas para funções simples. Meça impacto antes de adicionar bibliotecas, recursos ou novas fontes.

### JavaScript, scroll e interface

- Evite leituras/escritas de layout intercaladas, loops permanentes, listeners duplicados e trabalho pesado em eventos de scroll. Use observers, eventos passivos quando apropriado e agrupamento de atualizações.
- Divida tarefas longas quando possível; inicialize funcionalidades sob demanda sem prejudicar acessibilidade ou fluxo de compra.
- Na Seven Cell, preserve o comportamento aprovado do botão WhatsApp: balão inicial temporário; ambos somem ao rolar para baixo; somente o botão pode retornar ao subir ou após 1 s parado; ambos ficam ocultos quando contatos/rodapé, menu, carrinho, assistência, formulário ou digitação exigirem proteção. Elementos ocultos não recebem toque nem foco. Contatos sempre têm prioridade.
- Preserve o checkout pelo WhatsApp, carrinho persistente, GPS opcional, ausência de cobrança no site e não armazenamento permanente dos dados pessoais. Não envie mensagens reais em automação.

## 7. Protocolo de correção e proteção automatizada

1. Identifique o gargalo com ferramentas como Chrome DevTools Performance, traces via CDP, Lighthouse ou as ferramentas já instaladas. Diferencie rede, inicialização, scripting, layout, paint e composição.
2. Isole hipóteses, desative temporariamente um efeito por vez quando útil e meça novamente. Não atribua causalidade a uma alteração que não foi isolada.
3. Faça a menor correção suficiente. Compare visualmente antes/depois e preserve comportamento, acessibilidade e identidade.
4. Reexecute os testes funcionais e de desempenho; mantenha os testes antigos. Adicione teste de regressão específico para o defeito corrigido quando tecnicamente viável.
5. Prefira verificações automatizadas determinísticas para bytes, erros, estados de pausa e comportamento de UI. Use tolerância, repetições e ambiente controlado para métricas temporais; não crie gates instáveis baseados em uma única execução de FPS.
6. Quando houver automação de CI, recomende ou implemente um gate de regressão no fluxo existente somente dentro do escopo autorizado. Não introduza dependências, altere workflows de publicação ou configure hooks destrutivos sem autorização. A skill orienta o agente; testes/CI são o mecanismo de bloqueio verificável.
7. Se houver regressão material, corrija e revalide antes de concluir. Se não for possível medir, marque a validação correspondente como pendente e explique como executá-la. Não declare aprovação completa com evidência ausente.

## 8. Relatório consolidado obrigatório

Inclua no relatório da fase ou em documento técnico existente:

- Versão/commit de referência e versão testada; escopo e nível de risco.
- Dispositivo, navegador, rede/cache, método, repetições e ferramentas.
- Tabela antes/depois, variação, meta e status de cada métrica aplicável.
- Gargalos confirmados versus hipóteses; correções e arquivos modificados.
- Comparação visual, testes funcionais/de regressão e resultados.
- Limitações, testes não executados e riscos residuais, com instruções de reprodução.
- Status: **APROVADO** (evidências e testes suficientes), **PENDENTE DE VALIDAÇÃO** (medição/teste relevante faltando) ou **REPROVADO** (regressão material ou teste essencial falhou).

Não esconda falhas, não invente números, não confunda emulação com dispositivo real e não publique sem autorização. Atualize o relatório da fase e CONTINUAR.md conforme as convenções do projeto. Preserve a referência histórica e registre o novo baseline somente após validação.
