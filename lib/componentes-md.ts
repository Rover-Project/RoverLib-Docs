/** Bloco "::: componentes" do Markdown: cartões da lista de componentes, por categoria. */
import {
  categorias, classeStatus, componentes, estaNoModelo, imagemDe, reais, subtotal, totais, type Componente,
} from "./componentes";
import { withBase } from "./site";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function cartao(c: Componente): string {
  const img = imagemDe(c);
  const sub = subtotal(c);
  const preco =
    c.preco === null
      ? classeStatus(c.status) === "comprar" ? "Preço a definir" : ""
      : `<strong>${reais(sub!)}</strong>${c.qtd > 1 ? ` (${c.qtd} × ${reais(c.preco)})` : ""}`;
  return [
    `<section class="comp-card">`,
    img ? `<img src="${esc(img)}" alt="Desenho: ${esc(c.nome)}" width="320" height="220">` : "",
    `<div class="comp-body">`,
    `<h4 id="${c.id}">${esc(c.nome)}</h4>`,
    `<p class="comp-meta"><span class="comp-qtd">${c.qtd} ×</span> <span class="comp-status" data-status="${classeStatus(c.status)}">${esc(c.status)}</span></p>`,
    c.especificacao ? `<p>${esc(c.especificacao)}</p>` : "",
    c.observacoes ? `<p class="comp-obs">${esc(c.observacoes)}</p>` : "",
    preco ? `<p class="comp-preco">${preco}</p>` : "",
    `<p class="comp-links">`,
    `<a href="${withBase(`/robo/visualizador/?c=${c.id}`)}">${estaNoModelo(c) ? "Ver no robô" : "Ver no visualizador"}</a>`,
    c.link ? ` <a href="${esc(c.link)}">${esc(c.loja ?? "Loja")}</a>` : "",
    `</p>`,
    `</div>`,
    `</section>`,
  ].filter(Boolean).join("");
}

export function renderComponentes(): string {
  const t = totais();
  const resumo = [
    ["Total estimado", reais(t.total)],
    ["Já gasto", reais(t.gasto)],
    ["Falta comprar", reais(t.falta)],
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  const aviso = t.semPreco
    ? `<p class="comp-aviso">${t.aComprar} itens a comprar; ${t.semPreco} ainda sem preço, fora da soma.</p>`
    : "";
  // Sem linhas em branco dentro de cada bloco, para o Markdown não interpretar o HTML
  return [
    `<div class="comp-resumo"><dl>${resumo}</dl>${aviso}</div>`,
    ...categorias.map((cat) => {
      const itens = componentes.filter((c) => c.categoria === cat);
      return `<h2>${esc(cat)}</h2>\n\n<div class="comp-grid">${itens.map(cartao).join("")}</div>`;
    }),
  ].join("\n\n");
}
