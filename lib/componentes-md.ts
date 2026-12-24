/** Bloco "::: componentes" do Markdown: cartões da lista de componentes, por categoria. */
import { categorias, componentes, estaNoModelo, imagemDe, type Componente } from "./componentes";
import { withBase } from "./site";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function cartao(c: Componente): string {
  const img = imagemDe(c);
  return [
    `<section class="comp-card">`,
    img ? `<img src="${esc(img)}" alt="Desenho: ${esc(c.nome)}" width="320" height="220">` : "",
    `<div class="comp-body">`,
    `<h4 id="${c.id}">${esc(c.nome)}</h4>`,
    `<p class="comp-qtd">Quantidade: ${c.qtd}</p>`,
    c.especificacao ? `<p>${esc(c.especificacao)}</p>` : "",
    c.observacoes ? `<p class="comp-obs">${esc(c.observacoes)}</p>` : "",
    `<p class="comp-links">`,
    `<a href="${withBase(`/robo/visualizador/?c=${c.id}`)}">${estaNoModelo(c) ? "Ver no robô" : "Ver no visualizador"}</a>`,
    `</p>`,
    `</div>`,
    `</section>`,
  ].filter(Boolean).join("");
}

export function renderComponentes(): string {
  // Sem linhas em branco dentro de cada bloco, para o Markdown não interpretar o HTML
  return [
    ...categorias.map((cat) => {
      const itens = componentes.filter((c) => c.categoria === cat);
      return `<h2>${esc(cat)}</h2>\n\n<div class="comp-grid">${itens.map(cartao).join("")}</div>`;
    }),
  ].join("\n\n");
}
