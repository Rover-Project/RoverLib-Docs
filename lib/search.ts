import { allFiles, getDoc } from "./content";
import { fileToRoute, flatPages } from "./nav";

export type SearchDoc = {
  id: number;
  route: string;
  anchor: string;
  page: string;
  section: string;
  heading: string;
  text: string;
};

export async function buildSearchDocs(): Promise<SearchDoc[]> {
  const docs: SearchDoc[] = [];
  let id = 0;
  // O visualizador não vem de um .md, então entra no índice à mão
  docs.push({
    id: id++,
    route: "/robo/visualizador/",
    anchor: "",
    page: "Visualizador 3D",
    section: "Robô",
    heading: "Visualizador 3D",
    text: "Modelo 3D interativo do Rover nas montagens SLAM e modular, com tração 4×4 ou direção. Gire, exploda a montagem, esconda peças e localize cada componente da lista no robô.",
  });
  for (const file of allFiles()) {
    const doc = await getDoc(file);
    const navPage = flatPages.find((p) => p.file === file);
    for (const s of doc.sections) {
      docs.push({
        id: id++,
        route: fileToRoute(file),
        anchor: s.anchor,
        page: doc.title,
        section: navPage?.section ?? "",
        heading: s.heading || doc.title,
        text: s.text.slice(0, 1800),
      });
    }
  }
  return docs;
}
