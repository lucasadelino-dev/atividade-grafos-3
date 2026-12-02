# Prática 03: Alocação de horários com coloração de grafos

Aplicação para a disciplina Algoritmos em Grafos (PUC Minas). Em um grafo não direcionado, os vértices representam disciplinas, as arestas representam conflitos e as cores representam horários de prova.

## Como rodar

Abra o arquivo `index.html` no navegador. Não há dependências, banco de dados ou etapa de compilação.

1. Selecione um dos exemplos ou informe uma disciplina por linha.
2. Informe um conflito por linha, no formato `Disciplina A | Disciplina B`.
3. Clique em **Gerar horários** para ver a cor de cada disciplina e a tabela de provas.
4. Abra **Verificação das arestas** para conferir o resultado de cada conflito.

Os nomes digitados nos conflitos precisam corresponder aos nomes cadastrados. Linhas vazias são ignoradas. Um conflito repetido em qualquer direção conta como uma única aresta. Os horários são rótulos ilustrativos; são usados cinco horários por dia e o programa abre dias adicionais quando necessário.

## Algoritmo

A lista de adjacência é construída com um `Map` de disciplinas para conjuntos de vizinhos (`Set`). Cada aresta é inserida nos dois sentidos. A coloração gulosa percorre os vértices na ordem de cadastro e atribui a menor cor positiva que não esteja entre as cores dos vizinhos já processados. Em seguida, o programa percorre todas as arestas para verificar se as pontas têm cores diferentes e agrupa as disciplinas por horário.

## Cenários

| Cenário | Vértices | Arestas | Horários | Verificação |
| --- | ---: | ---: | ---: | --- |
| Ciclo de oito vértices | 8 | 8 | 2 | 8/8 arestas sem conflito |
| Grafo-coroa, ordem intercalada | 8 | 12 | 4 | 12/12 arestas sem conflito |
| Mesmo grafo-coroa, ordem agrupada | 8 | 12 | 2 | 12/12 arestas sem conflito |

O grafo-coroa possui dois grupos de quatro vértices e liga cada vértice de um grupo a três do outro, exceto ao par correspondente. Ele admite duas cores, mas a ordem intercalada faz a heurística usar quatro, evidenciando que o algoritmo não garante o ótimo.

## Testes automatizados

Com Node.js 18 ou superior, execute:

```sh
node --test tests/graph.test.js
```
