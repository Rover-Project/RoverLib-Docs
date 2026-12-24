# Documentação da RoverLib (Next.js)

**Leia em <https://roverlibdocs.vercel.app>.**

Documentação de uso do ecossistema ROVER: RoverLib, simulador e aulas. Feita com Next.js, no lugar do MkDocs Material.
As páginas continuam em Markdown, com a mesma sintaxe de antes: avisos (`!!!`),
abas (`===`), listas de definição, fórmulas em `$...$` e blocos `::: roverlib...`
da Referência da API.

## Rodar localmente

Requer Node.js 20 ou mais recente.

```bash
npm install
npm run dev          # http://localhost:3000
```

Para gerar o site estático (pasta `out/`) e conferir:

```bash
npm run build
npm run preview
```

## Onde fica cada coisa

| Caminho | Conteúdo |
|---|---|
| `content/*.md` | As páginas |
| `content/api.json` | Referência da API gerada das docstrings |
| `lib/nav.ts` | Menu do site (equivale ao `nav:` do `mkdocs.yml`) |
| `lib/site.ts` | Repositório e branch usados nos links |
| `lib/preprocess.ts` | Conversão de `!!!`, `===`, definições e `:::` |
| `lib/markdown.ts` | Pipeline remark/rehype: KaTeX, Shiki, âncoras e índice de busca |
| `app/globals.css` | Cores, tipografia e layout (temas claro e escuro) |
| `public/assets/` | Logo e imagens (comprimidas) |
| `content/componentes.json` | Lista de componentes, copiada do RoverWeb (não editar à mão) |
| `lib/componentes.ts` | Liga cada componente às peças do modelo 3D |
| `lib/visualizador/`, `components/Visualizador.tsx` | Visualizador 3D (three.js) |
| `public/modelos/` | Modelos `.glb` das oito montagens |

Para adicionar uma página, crie o `.md` em `content/` e inclua-o em `lib/nav.ts`.

## Referência da API

Os blocos `::: roverlib.modulo.Objeto` são montados a partir de `content/api.json`.
Para atualizá-lo depois de mudar as docstrings:

```bash
pip install griffe
npm run api        # lê ../RoverLib/src
```

O script lê o código sem importá-lo (não precisa de OpenCV nem GPIO), interpreta as
docstrings no estilo Google e segue as opções do `mkdocs.yml` antigo: membros privados
e sem docstring ficam de fora, e o `__init__` é mostrado junto da classe.

## Lista de componentes e visualizador 3D

O visualizador e a lista de componentes são mantidos no [RoverWeb](https://github.com/Rover-Project/RoverWeb). Este site embarca uma cópia deles. Com o RoverWeb clonado ao lado:

```bash
npm run sync:visualizador               # atualiza a cópia
npm run sync:visualizador -- --check    # só confere se está igual
```

## Tutoriais

`tutoriais/` traz o código das seis aulas da trilha **Aprender** (`content/aprender/`). Veja o [README da pasta](tutoriais/README.md).

## Publicação

O site é estático e vai para a Vercel com as opções padrão do Next.js. Para publicar em uma subpasta, defina `NEXT_PUBLIC_BASE_PATH` no build.
