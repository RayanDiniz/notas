// Bloco de notas da ZinidTech. As notas ficam no aparelho (localStorage), sem conta e sem internet.
(function () {
  "use strict";
  const CHAVE = "zt-notas";
  const $ = (id) => document.getElementById(id);

  let dados = ZT.carregar(CHAVE, { versao: 1, notas: [] });
  if (!dados || !Array.isArray(dados.notas)) dados = { versao: 1, notas: [] };
  let aberta = null; // id da nota no editor

  const guardar = () => ZT.salvar(CHAVE, dados);
  const acharNota = (id) => dados.notas.find((n) => n.id === id);
  const vazia = (n) => !n.titulo.trim() && !n.texto.trim();

  // ---------- Ícones ----------
  $("abrir-menu").innerHTML = ZT.icone("opcoes");
  $("exportar").innerHTML = ZT.icone("exportar") + "Exportar cópia";
  $("importar").innerHTML = ZT.icone("importar") + "Importar cópia";
  document.querySelector(".lupa").innerHTML = ZT.icone("busca");
  $("nova").innerHTML = ZT.icone("mais");
  $("fechar-editor").innerHTML = ZT.icone("voltar");
  $("fixar").innerHTML = ZT.icone("fixar");
  $("apagar").innerHTML = ZT.icone("lixeira");

  // ---------- Lista ----------
  function destacar(texto, termo) {
    const seguro = ZT.escapar(texto);
    if (!termo) return seguro;
    const t = ZT.escapar(termo).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return seguro.replace(new RegExp(t, "gi"), (m) => `<mark>${m}</mark>`);
  }

  function cartao(n, termo) {
    const li = document.createElement("li");
    const titulo = n.titulo.trim();
    const texto = n.texto.trim();
    li.innerHTML = `<button type="button" class="zt-cartao nota" data-id="${n.id}">
      ${titulo ? `<h3>${destacar(titulo, termo)}</h3>` : ""}
      ${texto ? `<p>${destacar(texto.slice(0, 600), termo)}</p>` : ""}
      <span class="data">${n.fixada ? ZT.icone("fixar") : ""}${ZT.dataCurta(n.editada)}</span>
    </button>`;
    return li;
  }

  function desenhar() {
    const termo = $("busca").value.trim();
    const t = termo.toLowerCase();
    const visiveis = dados.notas
      .filter((n) => !t || n.titulo.toLowerCase().includes(t) || n.texto.toLowerCase().includes(t))
      .sort((a, b) => b.editada - a.editada);
    const fixadas = visiveis.filter((n) => n.fixada);
    const outras = visiveis.filter((n) => !n.fixada);

    $("fixadas").replaceChildren(...fixadas.map((n) => cartao(n, termo)));
    $("outras").replaceChildren(...outras.map((n) => cartao(n, termo)));
    $("secao-fixadas").hidden = fixadas.length === 0;
    $("rotulo-outras").hidden = fixadas.length === 0 || outras.length === 0;
    $("vazio").hidden = visiveis.length > 0;
    if (dados.notas.length === 0) {
      $("vazio-titulo").textContent = "Nenhuma nota ainda";
      $("vazio-texto").textContent = "Toque no + para escrever a primeira.";
    } else {
      $("vazio-titulo").textContent = "Nada encontrado";
      $("vazio-texto").textContent = `Nenhuma nota tem "${termo}".`;
    }
  }

  $("busca").addEventListener("input", desenhar);
  $("conteudo").addEventListener("click", (e) => {
    const botao = e.target.closest(".nota");
    if (botao) abrir(botao.dataset.id);
  });

  // ---------- Editor ----------
  function rodape(n) {
    const total = n.texto.length;
    $("rodape").textContent = `Editada ${ZT.dataCurta(n.editada)} · ${total} ${total === 1 ? "caractere" : "caracteres"}`;
  }

  function abrir(id) {
    const n = acharNota(id);
    if (!n) return;
    aberta = id;
    $("titulo").value = n.titulo;
    $("texto").value = n.texto;
    $("fixar").setAttribute("aria-pressed", String(!!n.fixada));
    $("fixar").setAttribute("aria-label", n.fixada ? "Desafixar nota" : "Fixar nota");
    rodape(n);
    $("editor").hidden = false;
    $("lista-tela").setAttribute("aria-hidden", "true");
    history.pushState({ editor: true }, "");
    (n.titulo || n.texto ? $("texto") : $("titulo")).focus();
  }

  function nova() {
    const agora = Date.now();
    const n = { id: ZT.novoId(), titulo: "", texto: "", fixada: false, criada: agora, editada: agora };
    dados.notas.push(n);
    abrir(n.id);
  }

  // Fecha o editor. Nota vazia não fica guardada.
  function fechar() {
    if (!aberta) return;
    const n = acharNota(aberta);
    if (n && vazia(n)) dados.notas = dados.notas.filter((x) => x.id !== n.id);
    aberta = null;
    guardar();
    $("editor").hidden = true;
    $("lista-tela").removeAttribute("aria-hidden");
    desenhar();
  }

  function editar() {
    const n = acharNota(aberta);
    if (!n) return;
    n.titulo = $("titulo").value;
    n.texto = $("texto").value;
    n.editada = Date.now();
    rodape(n);
    guardar();
  }

  $("titulo").addEventListener("input", editar);
  $("texto").addEventListener("input", editar);
  $("titulo").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      $("texto").focus();
    }
  });
  $("nova").addEventListener("click", nova);
  // Voltar (botão da tela, botão do Android ou Esc) fecha o editor pelo histórico.
  $("fechar-editor").addEventListener("click", () => history.back());
  window.addEventListener("popstate", fechar);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && aberta) history.back();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n" && !aberta) {
      e.preventDefault();
      nova();
    }
  });

  $("fixar").addEventListener("click", () => {
    const n = acharNota(aberta);
    if (!n) return;
    n.fixada = !n.fixada;
    $("fixar").setAttribute("aria-pressed", String(n.fixada));
    $("fixar").setAttribute("aria-label", n.fixada ? "Desafixar nota" : "Fixar nota");
    guardar();
  });

  $("apagar").addEventListener("click", () => {
    const n = acharNota(aberta);
    if (!n) return;
    const posicao = dados.notas.indexOf(n);
    const copia = { ...n };
    dados.notas.splice(posicao, 1);
    guardar();
    history.back();
    if (!vazia(copia)) {
      ZT.aviso("Nota apagada.", "Desfazer", () => {
        dados.notas.splice(posicao, 0, copia);
        guardar();
        desenhar();
      });
    }
  });

  // ---------- Menu: exportar e importar ----------
  function menu(aberto) {
    $("menu").hidden = !aberto;
    $("abrir-menu").setAttribute("aria-expanded", String(aberto));
  }
  $("abrir-menu").addEventListener("click", (e) => {
    e.stopPropagation();
    menu($("menu").hidden);
  });
  document.addEventListener("click", () => menu(false));

  $("exportar").addEventListener("click", () => {
    const hoje = new Date().toISOString().slice(0, 10);
    ZT.exportar(`notas-zinidtech-${hoje}.json`, dados);
  });

  $("importar").addEventListener("click", async () => {
    const lido = await ZT.importar();
    if (!lido) return;
    const recebidas = Array.isArray(lido.notas) ? lido.notas : [];
    let novas = 0;
    let atualizadas = 0;
    for (const r of recebidas) {
      if (!r || typeof r.id !== "string") continue;
      const n = {
        id: r.id,
        titulo: String(r.titulo || ""),
        texto: String(r.texto || ""),
        fixada: !!r.fixada,
        criada: Number(r.criada) || Date.now(),
        editada: Number(r.editada) || Date.now(),
      };
      const atual = acharNota(n.id);
      if (!atual) {
        dados.notas.push(n);
        novas++;
      } else if (n.editada > atual.editada) {
        Object.assign(atual, n);
        atualizadas++;
      }
    }
    guardar();
    desenhar();
    ZT.aviso(`${novas} ${novas === 1 ? "nota nova" : "notas novas"}, ${atualizadas} ${atualizadas === 1 ? "atualizada" : "atualizadas"}.`);
  });

  // Outra janela do app mexeu nas notas (desktop): recarrega.
  window.addEventListener("storage", (e) => {
    if (e.key === CHAVE && !aberta) {
      dados = ZT.carregar(CHAVE, dados);
      desenhar();
    }
  });

  desenhar();
})();
