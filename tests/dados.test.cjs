// Testes da conferência das notas guardadas e importadas. Rode com: npm test
const { test } = require("node:test");
const assert = require("node:assert/strict");
const D = require("../web/js/dados.js");

let n = 0;
const novoId = () => `id${++n}`;

test("notas válidas passam como estão", () => {
  const d = D.limparDados({ notas: [{ id: "a1", titulo: "Mercado", texto: "Arroz", fixada: true, criada: 10, editada: 20 }] }, novoId);
  assert.deepEqual(d.notas, [{ id: "a1", titulo: "Mercado", texto: "Arroz", fixada: true, criada: 10, editada: 20 }]);
});

test("id com aspas ou HTML é trocado, para não entrar no HTML da tela", () => {
  const d = D.limparDados({ notas: [{ id: '" onclick="alert(1)', titulo: "Teste" }, { id: "<b>", texto: "x" }] }, novoId);
  assert.ok(d.notas.every((x) => /^[a-z0-9]+$/i.test(x.id)));
});

test("notas vazias, repetidas ou com tipo errado são descartadas", () => {
  const d = D.limparDados({ notas: [null, "texto", { titulo: "", texto: "  " }, { id: "x1", titulo: 5, texto: ["a"] },
    { id: "r1", texto: "um" }, { id: "r1", texto: "dois" }] }, novoId);
  assert.equal(d.notas.length, 1);
  assert.equal(d.notas[0].texto, "um");
});

test("nada guardado vira uma lista vazia", () => {
  assert.deepEqual(D.limparDados(null, novoId), { versao: 1, notas: [] });
  assert.deepEqual(D.limparDados({ notas: "lixo" }, novoId), { versao: 1, notas: [] });
});

test("título longo é cortado", () => {
  const d = D.limparDados({ notas: [{ titulo: "t".repeat(300) }] }, novoId);
  assert.equal(d.notas[0].titulo.length, D.MAX_TITULO);
});

test("importar junta notas novas e só troca as que estão mais recentes", () => {
  const dados = { versao: 1, notas: [{ id: "a1", titulo: "Velha", texto: "", fixada: false, criada: 1, editada: 5 },
    { id: "b2", titulo: "Atual", texto: "", fixada: false, criada: 1, editada: 50 }] };
  const r = D.mesclar(dados, { notas: [
    { id: "a1", titulo: "Nova versão", editada: 9 },
    { id: "b2", titulo: "Versão antiga", editada: 10 },
    { id: "c3", titulo: "Outra" },
  ] }, novoId);
  assert.deepEqual(r, { novas: 1, atualizadas: 1 });
  assert.equal(dados.notas.find((x) => x.id === "a1").titulo, "Nova versão");
  assert.equal(dados.notas.find((x) => x.id === "b2").titulo, "Atual");
});
