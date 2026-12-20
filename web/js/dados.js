// Regras de dados do Notas, sem tela: conferir o que vem do armazenamento ou de um arquivo importado
// e juntar uma cópia importada às notas. Usado pelo app (window.NotasDados) e pelos testes (require).
(function (raiz) {
  "use strict";
  const MAX_TITULO = 120;
  const MAX_TEXTO = 100000;
  const MAX_NOTAS = 5000;

  const texto = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
  const data = (v) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);
  // O id vai para um atributo do HTML, então só aceita letras e números.
  const idValido = (v) => typeof v === "string" && /^[a-z0-9]{1,40}$/i.test(v);

  function limparNota(n, novoId) {
    if (!n || typeof n !== "object") return null;
    const titulo = texto(n.titulo, MAX_TITULO);
    const corpo = texto(n.texto, MAX_TEXTO);
    if (!titulo.trim() && !corpo.trim()) return null;
    const criada = data(n.criada) || Date.now();
    return {
      id: idValido(n.id) ? n.id : novoId(),
      titulo,
      texto: corpo,
      fixada: n.fixada === true,
      criada,
      editada: data(n.editada) || criada,
    };
  }

  function limparDados(d, novoId) {
    const lista = d && typeof d === "object" && Array.isArray(d.notas) ? d.notas : [];
    const vistos = new Set();
    const notas = [];
    for (const n of lista.slice(0, MAX_NOTAS)) {
      const limpa = limparNota(n, novoId);
      if (!limpa || vistos.has(limpa.id)) continue;
      vistos.add(limpa.id);
      notas.push(limpa);
    }
    return { versao: 1, notas };
  }

  // Junta uma cópia importada: nota nova entra; nota que já existe só muda se a importada for mais recente.
  function mesclar(dados, lido, novoId) {
    const recebido = limparDados(lido, novoId);
    let novas = 0;
    let atualizadas = 0;
    for (const n of recebido.notas) {
      const atual = dados.notas.find((x) => x.id === n.id);
      if (!atual) {
        if (dados.notas.length >= MAX_NOTAS) break;
        dados.notas.push(n);
        novas++;
      } else if (n.editada > atual.editada) {
        Object.assign(atual, n);
        atualizadas++;
      }
    }
    return { novas, atualizadas };
  }

  const api = { MAX_TITULO, limparNota, limparDados, mesclar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.NotasDados = api;
})(typeof window !== "undefined" ? window : globalThis);
