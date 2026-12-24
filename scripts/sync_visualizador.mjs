// Copia o visualizador 3D e a lista de componentes do repositório RoverWeb.
// Uso: npm run sync:visualizador [-- --check] [-- caminho/para/RoverWeb]
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const conferir = args.includes("--check");
const origem = path.resolve(args.find((a) => !a.startsWith("--")) ?? "../RoverWeb");

/** [no RoverWeb, neste repositório] */
const ITENS = [
  ["components/Visualizador.tsx", "components/Visualizador.tsx"],
  ["app/visualizador.css", "app/robo/visualizador/visualizador.css"],
  ["lib/visualizador", "lib/visualizador"],
  ["lib/componentes.ts", "lib/componentes.ts"],
  ["content/componentes.json", "content/componentes.json"],
  ["public/modelos", "public/modelos"],
  ["public/assets/componentes", "public/assets/componentes"],
];

if (!fs.existsSync(path.join(origem, ITENS[0][0]))) {
  console.error(`RoverWeb não encontrado em ${origem}`);
  process.exit(1);
}

const arquivos = (p) =>
  !fs.existsSync(p) ? []
  : fs.statSync(p).isDirectory() ? fs.readdirSync(p, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(p, f)).isFile())
  : [""];

let diferentes = 0;
for (const [de, para] of ITENS) {
  const src = path.join(origem, de);
  const existentes = arquivos(src);
  for (const f of existentes) {
    const a = path.join(src, f);
    const b = path.join(para, f);
    if (fs.existsSync(b) && fs.readFileSync(a).equals(fs.readFileSync(b))) continue;
    diferentes++;
    console.log(`${conferir ? "diferente" : "atualizado"}: ${b}`);
    if (!conferir) {
      fs.mkdirSync(path.dirname(b), { recursive: true });
      fs.copyFileSync(a, b);
    }
  }
  for (const f of arquivos(para).filter((f) => !existentes.includes(f))) {
    diferentes++;
    console.log(`não existe mais no RoverWeb: ${path.join(para, f)}`);
  }
}
console.log(diferentes ? `${diferentes} arquivo(s).` : "O visualizador está igual ao do RoverWeb.");
if (conferir && diferentes) process.exit(1);
