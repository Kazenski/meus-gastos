// Meus Gastos — registros no navegador (localStorage) + planilha do projeto.
// A planilha gastos.csv do repositório é a fonte durável: o site lê ela ao
// abrir e soma com os registros deste aparelho. Registrar aqui no chat (Caju)
// grava direto na planilha; registrar no site grava neste aparelho e sai no
// Exportar CSV, que é o arquivo completo para subir ao repositório.
const CHAVE = "meus-gastos-v1";
const URL_PLANILHA = "gastos.csv";
let planilha = [];
const form = document.getElementById("formGasto");
const listaEl = document.getElementById("lista");
const totaisEl = document.getElementById("totaisCategoria");
const totalMesEl = document.getElementById("totalMes");
const qtdMesEl = document.getElementById("qtdMes");
const mesAtualEl = document.getElementById("mesAtual");

const EMOJI_CATEGORIA = {
  "Alimentação": "🍽️",
  "Mercado": "🛒",
  "Transporte": "🚗",
  "Moradia": "🏠",
  "Saúde": "💊",
  "Educação": "📚",
  "Lazer": "🎮",
  "Assinaturas": "🔁",
  "Outros": "💸",
};

function nomeMes() {
  return new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

let pagamento = "Pix";

function hojeISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function carregar() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || []; }
  catch { return []; }
}

function salvar(gastos) {
  localStorage.setItem(CHAVE, JSON.stringify(gastos));
}

// Lê a planilha gastos.csv do projeto (mesma origem no GitHub Pages).
// Formato: data;descricao;categoria;valor;forma_pagamento — valor com vírgula.
function parseCSV(texto) {
  const linhas = texto.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim() !== "");
  if (linhas.length < 2) return [];
  return linhas.slice(1).map((linha, i) => {
    const partes = linha.match(/"[^"]*"|[^;]+/g) || [];
    const limpo = (s) => (s || "").replace(/^"|"$/g, "").replace(/""/g, '"').trim();
    return {
      id: "planilha-" + i,
      data: limpo(partes[0]),
      descricao: limpo(partes[1]),
      categoria: limpo(partes[2]) || "Outros",
      valor: parseFloat(limpo(partes[3]).replace(",", ".")) || 0,
      pagamento: limpo(partes[4]) || "Pix",
      origem: "planilha",
    };
  }).filter((g) => /^\d{4}-\d{2}-\d{2}$/.test(g.data) && g.descricao && g.valor > 0);
}

async function carregarPlanilha() {
  try {
    const resp = await fetch(URL_PLANILHA, { cache: "no-store" });
    if (!resp.ok) return [];
    return parseCSV(await resp.text());
  } catch { return []; }
}

// Junta planilha + aparelho, sem duplicar o mesmo gasto nos dois lados.
function todosGastos() {
  const locais = carregar();
  const vistos = new Set(locais.map((g) => g.data + "|" + g.descricao + "|" + g.valor));
  const daPlanilha = planilha.filter((g) => !vistos.has(g.data + "|" + g.descricao + "|" + g.valor));
  return locais.concat(daPlanilha);
}

function brl(v) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataBR(iso) {
  const [a, m, d] = iso.split("-");
  return d + "/" + m + "/" + a;
}

function render() {
  const gastos = todosGastos();
  const mesAtual = hojeISO().slice(0, 7);
  const doMes = gastos.filter((g) => g.data.startsWith(mesAtual));
  const total = doMes.reduce((s, g) => s + g.valor, 0);
  totalMesEl.textContent = brl(total);
  qtdMesEl.textContent = String(doMes.length);
  if (mesAtualEl) mesAtualEl.textContent = nomeMes();

  const porCategoria = {};
  doMes.forEach((g) => { porCategoria[g.categoria] = (porCategoria[g.categoria] || 0) + g.valor; });
  const cats = Object.entries(porCategoria).sort((a, b) => b[1] - a[1]);
  const maxCat = cats.length ? cats[0][1] : 1;
  totaisEl.innerHTML = cats.length
    ? cats.map(([c, v]) => "<li><div class='cat-row'><span>" + (EMOJI_CATEGORIA[c] || "💸") + " " + escapeHtml(c) + "</span><span>" + brl(v) + "</span></div>" +
        "<div class='bar'><i style='width:" + Math.round((v / maxCat) * 100) + "%'></i></div></li>").join("")
    : "<li class='empty'>Nenhum gasto neste mês ainda.</li>";

  const recentes = [...gastos].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 30);
  listaEl.innerHTML = recentes.length
    ? recentes.map((g) =>
        "<li><div><div class='desc'>" + escapeHtml(g.descricao) + "</div>" +
        "<div class='meta'>" + dataBR(g.data) + " · " + g.categoria + " · " + g.pagamento + (g.origem === "planilha" ? " · planilha" : "") + "</div></div>" +
        "<span class='valor'>" + brl(g.valor) + "</span>" +
        (g.origem === "planilha" ? "" : "<button type='button' data-excluir='" + g.id + "' aria-label='Excluir'>✕</button>") + "</li>"
      ).join("")
    : "<li class='empty'>Nenhum registro ainda — o primeiro leva menos de 10 segundos.</li>";
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

document.getElementById("pagamentoChips").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-pagamento]");
  if (!btn) return;
  pagamento = btn.dataset.pagamento;
  document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const gastos = carregar();
  gastos.push({
    id: Date.now(),
    descricao: document.getElementById("descricao").value.trim(),
    valor: Math.round(parseFloat(document.getElementById("valor").value) * 100) / 100,
    data: document.getElementById("data").value,
    categoria: document.getElementById("categoria").value,
    pagamento: pagamento,
  });
  salvar(gastos);
  form.reset();
  document.getElementById("data").value = hojeISO();
  render();
  savedMsg.hidden = false;
  setTimeout(() => { savedMsg.hidden = true; }, 2500);
  document.getElementById("descricao").focus();
});

listaEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-excluir]");
  if (!btn) return;
  salvar(carregar().filter((g) => String(g.id) !== btn.dataset.excluir));
  render();
});

document.getElementById("exportar").addEventListener("click", () => {
  const gastos = todosGastos();
  const linhas = ["data;descricao;categoria;valor;forma_pagamento"];
  [...gastos].sort((a, b) => a.data.localeCompare(b.data)).forEach((g) => {
    linhas.push([g.data, '"' + g.descricao.replace(/"/g, '""') + '"', g.categoria, String(g.valor).replace(".", ","), g.pagamento].join(";"));
  });
  const blob = new Blob(["\uFEFF" + linhas.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "meus-gastos.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

// Atalho (Siri / app Atalhos): o site aceita os dados na URL e registra sozinho.
// Exemplo: ?descricao=Almoço&valor=32,50&data=2026-12-05&categoria=Alimentação&pagamento=Pix
// Só descricao e valor são obrigatórios; data usa hoje, pagamento usa Pix.
const CATEGORIAS_VALIDAS = ["Alimentação", "Mercado", "Transporte", "Moradia", "Saúde", "Educação", "Lazer", "Assinaturas", "Outros"];
const PAGAMENTOS_VALIDOS = ["Pix", "Cartão de crédito", "Cartão de débito", "Dinheiro", "Boleto"];

function registrarViaURL() {
  const params = new URLSearchParams(location.search);
  const descricao = (params.get("descricao") || "").trim();
  const valorTexto = (params.get("valor") || "").replace(",", ".").trim();
  const valor = parseFloat(valorTexto);
  if (!descricao || !valorTexto || isNaN(valor) || valor <= 0) return false;
  const data = /^\d{4}-\d{2}-\d{2}$/.test(params.get("data") || "") ? params.get("data") : hojeISO();
  const categoria = CATEGORIAS_VALIDAS.includes(params.get("categoria")) ? params.get("categoria") : "Outros";
  const pagamentoURL = PAGAMENTOS_VALIDOS.includes(params.get("pagamento")) ? params.get("pagamento") : "Pix";
  const gastos = carregar();
  gastos.push({
    id: Date.now(),
    descricao: descricao.slice(0, 120),
    valor: Math.round(valor * 100) / 100,
    data: data,
    categoria: categoria,
    pagamento: pagamentoURL,
  });
  salvar(gastos);
  history.replaceState(null, "", location.pathname);
  return true;
}

document.getElementById("data").value = hojeISO();
const veioDoAtalho = registrarViaURL();
render();
if (veioDoAtalho) {
  savedMsg.textContent = "✓ Gasto registrado via atalho!";
  savedMsg.hidden = false;
  setTimeout(() => { savedMsg.hidden = true; }, 3000);
}
carregarPlanilha().then((p) => { planilha = p; render(); });
