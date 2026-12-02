/* Núcleo puro, compartilhado entre o navegador e os testes no Node.js. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.GraphColoring = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function buildGraph(disciplines, conflicts) {
    const adjacency = new Map();
    for (const discipline of disciplines) {
      const name = discipline.trim();
      if (!name) throw new Error("O nome da disciplina não pode ficar em branco.");
      if (adjacency.has(name)) throw new Error("Disciplina repetida: " + name + ".");
      adjacency.set(name, new Set());
    }
    const edges = [];
    for (const [left, right] of conflicts) {
      const a = left.trim();
      const b = right.trim();
      if (!adjacency.has(a) || !adjacency.has(b)) {
        throw new Error("Conflito com disciplina não cadastrada: " + a + " | " + b + ".");
      }
      if (a === b) throw new Error("Uma disciplina não pode conflitar consigo mesma: " + a + ".");
      if (!adjacency.get(a).has(b)) {
        adjacency.get(a).add(b);
        adjacency.get(b).add(a);
        edges.push([a, b]);
      }
    }
    return { adjacency, edges };
  }

  function greedyColoring(adjacency) {
    const colors = new Map();
    for (const [vertex, neighbors] of adjacency) {
      const used = new Set();
      for (const neighbor of neighbors) {
        if (colors.has(neighbor)) used.add(colors.get(neighbor));
      }
      let color = 1;
      while (used.has(color)) color++;
      colors.set(vertex, color);
    }
    return colors;
  }

  function verifyEdges(edges, colors) {
    return edges.map(([a, b]) => ({
      a, b, colorA: colors.get(a), colorB: colors.get(b),
      ok: colors.has(a) && colors.has(b) && colors.get(a) !== colors.get(b)
    }));
  }

  function timeForColor(color) {
    const slot = (color - 1) % 5;
    const day = Math.floor((color - 1) / 5) + 1;
    return "Dia " + day + " · " + ["08h00", "10h00", "13h00", "15h00", "17h00"][slot];
  }

  function allocate(graph) {
    const colors = greedyColoring(graph.adjacency);
    const schedule = new Map();
    for (const [discipline, color] of colors) {
      if (!schedule.has(color)) schedule.set(color, []);
      schedule.get(color).push(discipline);
    }
    const checks = verifyEdges(graph.edges, colors);
    return { colors, schedule, checks, valid: checks.every(check => check.ok) };
  }

  const cycleNames = ["Algoritmos", "Banco de Dados", "Cálculo", "Estruturas de Dados", "Grafos", "IHC", "Programação", "Redes"];
  const a = ["Algoritmos", "Cálculo", "Grafos", "Programação"];
  const b = ["Banco de Dados", "Estruturas de Dados", "IHC", "Redes"];
  const crownEdges = a.flatMap((name, i) => b.filter((_, j) => i !== j).map(target => [name, target]));
  const presets = {
    cycle: {
      title: "Cenário 1 · Ciclo",
      disciplines: cycleNames,
      conflicts: cycleNames.map((name, i) => [name, cycleNames[(i + 1) % cycleNames.length]])
    },
    interleaved: {
      title: "Cenário 2 · Coroa em ordem intercalada",
      disciplines: a.flatMap((name, i) => [name, b[i]]),
      conflicts: crownEdges
    },
    grouped: {
      title: "Cenário 2 · Coroa em ordem agrupada",
      disciplines: [...a, ...b],
      conflicts: crownEdges
    }
  };

  return { buildGraph, greedyColoring, verifyEdges, timeForColor, allocate, presets };
});
