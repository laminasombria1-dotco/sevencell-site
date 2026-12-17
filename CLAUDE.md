# Seven Cell — instruções do projeto

Site da Seven Cell (HTML, CSS e JavaScript puros, sem build), publicado no GitHub Pages. O cliente monta o pedido no site e fecha pelo WhatsApp; o site não cobra nada. Estado atual e comandos: [CONTINUAR.md](CONTINUAR.md).

## Regras gerais

- Responder em português do Brasil.
- Não publicar, não fazer push e não fazer merge na `main` sem autorização do proprietário.
- Preservar alterações locais preexistentes e não usar comandos Git destrutivos.
- Não enviar pedidos nem mensagens de teste ao número comercial.
- Não expor credenciais nem dados privados. Não inventar configurações comerciais ainda indefinidas.
- Não iniciar uma fase sem pedido explícito.

## Desempenho (Skill `desempenho-web`)

A Skill está em `.claude/skills/desempenho-web/SKILL.md` e pode ser chamada com `/desempenho-web`.

- Consultar a Skill `desempenho-web` sempre que uma tarefa puder afetar desempenho, carregamento, renderização ou a experiência no celular.
- Toda fase que modificar o funcionamento do site deve incluir uma verificação de desempenho proporcional ao risco das alterações.
- Antes de concluir uma fase, executar os testes funcionais e de desempenho aplicáveis.
- Não aprovar regressões relevantes sem investigação, correção e nova validação.
- Reutilizar os testes existentes, em especial `tests/desempenho.mjs`.
- Preservar o histórico de métricas de desempenho. Atualizar a referência só depois de nova validação, sem apagar a anterior.
- Não inventar resultados nem declarar como executado um teste que não foi realizado.
- Não alterar os limites de desempenho existentes só para fazer um teste passar.
- Priorizar a experiência em celulares intermediários.
- Não sacrificar sem necessidade a identidade visual para ganhar desempenho.
- Nenhuma alteração pode ser publicada sem a autorização do proprietário.
