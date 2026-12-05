// Meus Gastos — salva os registros no navegador (localStorage) e exporta CSV
// compatível com a planilha modelo-planilha.csv que acompanha esta pasta.
const CHAVE = "meus-gastos-v1";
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

function brl(v) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataBR(iso) {
  const [a, m, d] = iso.split("-");
  return d + "/" + m + "/" + a;
}

function render() {
  const gastos = carregar();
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
        "<div class='meta'>" + dataBR(g.data) + " · " + g.categoria + " · " + g.pagamento + "</div></div>" +
        "<span class='valor'>" + brl(g.valor) + "</span>" +
        "<button type='button' data-excluir='" + g.id + "' aria-label='Excluir'>✕</button></li>"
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
  const gastos = carregar();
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

document.getElementById("data").value = hojeISO();
render();
