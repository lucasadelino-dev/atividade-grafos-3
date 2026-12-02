"use strict";
const { buildGraph, allocate, timeForColor, presets } = GraphColoring;
const get = id => document.getElementById(id);
const form = get("graph-form");
const disciplinesInput = get("disciplines");
const conflictsInput = get("conflicts");
const results = get("results");
const error = get("error");
let currentPreset = null;

function lines(text) {
  return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
}

function badge(color) {
  const element = document.createElement("span");
  element.className = "badge color-" + color;
  element.textContent = "Cor " + color;
  return element;
}

function row(...fields) {
  const tr = document.createElement("tr");
  for (const field of fields) {
    const td = document.createElement("td");
    if (typeof field === "string") td.textContent = field;
    else td.append(field);
    tr.append(td);
  }
  return tr;
}

function setPreset(key) {
  currentPreset = key;
  for (const button of document.querySelectorAll("[data-preset]")) {
    button.setAttribute("aria-pressed", String(button.dataset.preset === key));
  }
}

function hideOutcome() {
  results.hidden = true;
  error.hidden = true;
}

for (const button of document.querySelectorAll("[data-preset]")) {
  button.addEventListener("click", () => {
    const key = button.dataset.preset;
    disciplinesInput.value = presets[key].disciplines.join("\n");
    conflictsInput.value = presets[key].conflicts.map(edge => edge.join(" | ")).join("\n");
    setPreset(key);
    hideOutcome();
  });
}

for (const input of [disciplinesInput, conflictsInput]) {
  input.addEventListener("input", () => { setPreset(null); hideOutcome(); });
}
get("clear").addEventListener("click", () => {
  form.reset();
  setPreset(null);
  hideOutcome();
  disciplinesInput.focus();
});

form.addEventListener("submit", event => {
  event.preventDefault();
  hideOutcome();
  try {
    const disciplines = lines(disciplinesInput.value);
    if (!disciplines.length) throw new Error("Cadastre pelo menos uma disciplina para gerar os horários.");
    const conflicts = lines(conflictsInput.value).map((line, i) => {
      const parts = line.split("|").map(part => part.trim());
      if (parts.length !== 2 || parts.some(part => part === "")) {
        throw new Error("Conflito " + (i + 1) + ": informe duas disciplinas separadas por |.");
      }
      return parts;
    });
    const graph = buildGraph(disciplines, conflicts);
    const { colors, schedule, checks, valid } = allocate(graph);
    get("result-title").textContent = currentPreset ? presets[currentPreset].title : "Grafo personalizado";
    get("vertices-total").textContent = graph.adjacency.size;
    get("edges-total").textContent = graph.edges.length;
    get("colors-total").textContent = schedule.size;
    const status = get("status");
    status.textContent = valid ? "Sem conflitos na alocação" : "Foram encontrados conflitos";
    status.classList.toggle("invalid", !valid);
    get("color-table").replaceChildren(...Array.from(colors, ([name, color]) => row(name, badge(color))));
    get("schedule-table").replaceChildren(...Array.from(schedule, ([color, names]) =>
      row(timeForColor(color), names.join(", "))));
    const checked = checks.filter(check => check.ok).length;
    get("check-summary").textContent = "Verificação das arestas: " + checked + "/" + checks.length + " sem conflito";
    get("check-table").replaceChildren(...checks.map(check =>
      row(check.a + " × " + check.b, check.colorA + " / " + check.colorB, check.ok ? "Cores diferentes" : "Conflito")));
    get("no-edges").hidden = checks.length > 0;
    results.querySelector("details").open = false;
    results.hidden = false;
    results.focus({ preventScroll: true });
  } catch (exception) {
    error.textContent = exception.message;
    error.hidden = false;
  }
});

setPreset("cycle");
disciplinesInput.value = presets.cycle.disciplines.join("\n");
conflictsInput.value = presets.cycle.conflicts.map(edge => edge.join(" | ")).join("\n");
