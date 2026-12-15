// Junta estudios, escalas y universidades en sitio/datos.js para que la página los muestre.
// Uso:
//   node scripts/construir.mjs               -> escribe sitio/datos.js
//   node scripts/construir.mjs --un-archivo  -> además arma dist/muestra-abierta.html, todo en un solo archivo
// Opcional: REPO_URL=https://github.com/usuario/repo (activa "Reportar un problema" y el enlace a la carpeta estudios)
//           CORREO_MODERACION=correo@ejemplo (muestra a dónde mandar la ficha quien no usa GitHub)

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const json = (...p) => JSON.parse(readFileSync(join(raiz, ...p), "utf8"));
const carpeta = (c) => readdirSync(join(raiz, c)).filter((f) => f.endsWith(".json") && !f.startsWith("_")).sort().map((f) => json(c, f));

const datos = {
  generado: new Date().toISOString(),
  repo: process.env.REPO_URL || "",
  universidades: json("universidades", "universidades.json"),
  estudios: carpeta("estudios"),
  escalas: carpeta("escalas"),
  plantilla: json("estudios", "_plantilla.json"),
  correo: process.env.CORREO_MODERACION || "",
  pedido: "",
};

// El pedido para la IA sale de docs/PEDIDO-PARA-LA-IA.md (lo que está entre las dos líneas ---),
// con la lista de universidades siempre al día.
{
  const md = readFileSync(join(raiz, "docs", "PEDIDO-PARA-LA-IA.md"), "utf8");
  const partes = md.split(/\n---\n/);
  const codigos = datos.universidades.map((u) => u.id).join(", ");
  datos.pedido = (partes[1] || "").trim().replace(/^5\. .*$/m, `5. "universidad" es uno de estos códigos: ${codigos}. Si mi universidad no está, avisame: primero hay que sumarla a la lista.`) + "\n";
}

// "<" se escapa para que ningún texto pueda cerrar la etiqueta <script>.
const js = "window.DATOS = " + JSON.stringify(datos, null, 1).replace(/</g, "\\u003c") + ";\n";
writeFileSync(join(raiz, "sitio", "datos.js"), js);
console.log(`sitio/datos.js: ${datos.estudios.length} estudios, ${datos.escalas.length} escalas`);

if (process.argv.includes("--un-archivo")) {
  const leer = (f) => readFileSync(join(raiz, "sitio", f), "utf8");
  let html = leer("index.html")
    .replace('<link rel="stylesheet" href="estilos.css">', () => `<style>\n${leer("estilos.css")}</style>`)
    .replace('<script src="datos.js"></script>', () => `<script>\n${js}</script>`)
    .replace('src="logo-edi.png"', () => `src="data:image/png;base64,${readFileSync(join(raiz, "sitio", "logo-edi.png")).toString("base64")}"`)
    .replace('<script src="app.js"></script>', () => `<script>\n${leer("app.js")}</script>`);
  mkdirSync(join(raiz, "dist"), { recursive: true });
  writeFileSync(join(raiz, "dist", "muestra-abierta.html"), html);
  console.log("dist/muestra-abierta.html listo");
}
