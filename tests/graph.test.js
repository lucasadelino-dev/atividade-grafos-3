"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { allocate, buildGraph, verifyEdges, timeForColor, presets } = require("../graph");

for (const [key, vertices, edges, expectedColors] of [
  ["cycle", 8, 8, 2], ["interleaved", 8, 12, 4], ["grouped", 8, 12, 2]
]) {
  test(`${key}: métricas, ordem e verificação`, () => {
    const { disciplines, conflicts } = presets[key];
    const graph = buildGraph(disciplines, conflicts);
    assert.equal(graph.adjacency.size, vertices);
    assert.equal(graph.edges.length, edges);
    const { colors, schedule, checks, valid } = allocate(graph);
    assert.deepEqual([...colors.keys()], disciplines);
    assert.equal(schedule.size, expectedColors);
    assert.equal(checks.length, edges);
    assert.equal(valid, true);
    assert.ok(checks.every(check => check.ok));
    assert.equal([...schedule.values()].flat().length, vertices);
  });
}
test("a mesma aresta cadastrada nos dois sentidos conta uma única vez", () => {
  const graph = buildGraph(["A", "B"], [["A", "B"], ["B", "A"], ["A", "B"]]);
  assert.deepEqual(graph.edges, [["A", "B"]]);
  assert.deepEqual([...graph.adjacency.get("B")], ["A"]);
});
test("dados de cadastro inválidos geram erros", () => {
  assert.throws(() => buildGraph(["X", "X"], []), /repetida/);
  assert.throws(() => buildGraph(["X"], [["X", "Y"]]), /não cadastrada/);
  assert.throws(() => buildGraph(["X"], [["X", "X"]]), /consigo mesma/);
});
test("a verificação rejeita cores iguais ou ausentes", () => {
  assert.equal(verifyEdges([["A", "B"]], new Map([["A", 1], ["B", 1]]))[0].ok, false);
  assert.equal(verifyEdges([["A", "B"]], new Map([["A", 1]]))[0].ok, false);
});
test("vértices isolados usam o mesmo horário e as cores mapeiam para horários distintos", () => {
  const graph = buildGraph(["A", "B", "C"], []);
  assert.deepEqual([...allocate(graph).schedule], [[1, ["A", "B", "C"]]]);
  assert.equal(new Set(Array.from({ length: 11 }, (_, i) => timeForColor(i + 1))).size, 11);
});
