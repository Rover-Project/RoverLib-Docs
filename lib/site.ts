/** Dados gerais do site. Ajuste aqui o repositório e a branch usados nos links. */
export const site = {
  name: "RoverLib",
  description:
    "Biblioteca Python educacional para programar o Rover, robô do Projeto ROVER da UFPI baseado em Raspberry Pi 5.",
  repo: "https://github.com/Rover-Project/RoverLib",
  repoLabel: "Rover-Project/RoverLib",
  branch: "main",
  /** Repositório deste site (para o link "Editar esta página"). */
  siteRepo: "https://github.com/Rover-Project/RoverLib-Docs",
  /** Outros sites do ecossistema. */
  web: "https://roverweb-hazel.vercel.app",
  boot: "https://roverboot.vercel.app",
  /** Pasta que contém o pacote roverlib (para os links de código-fonte da API). */
  srcDir: "src",
  /** Página com a lista completa de componentes (usada pelo visualizador). */
  listaComponentes: "/robo/componentes/",
};

/** Prefixo do site quando publicado em subpasta (ex.: GitHub Pages em /Rover). */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBase(path: string): string {
  if (!path.startsWith("/")) return path;
  return `${basePath}${path}`;
}
