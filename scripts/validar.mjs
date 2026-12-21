// Revisa que cada estudio y cada escala tenga lo necesario para publicarse.
// Uso: node scripts/validar.mjs
// No necesita instalar nada: solo Node 18 o más nuevo.

import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const errores = [];
const avisos = [];

const leer = (ruta) => {
  try {
    return JSON.parse(readFileSync(ruta, "utf8"));
  } catch (e) {
    errores.push(`${ruta}: no es un JSON válido (${e.message})`);
    return null;
  }
};

const universidades = leer(join(raiz, "universidades", "universidades.json")) || [];
const idsUniversidades = new Set(universidades.map((u) => u.id));

const archivosEscalas = readdirSync(join(raiz, "escalas")).filter((f) => f.endsWith(".json"));
const idsEscalas = new Set(archivosEscalas.map((f) => f.replace(/\.json$/, "")));

const esFecha = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
const esCorreo = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const esHttps = (v) => typeof v === "string" && /^https:\/\/[^\s]+$/.test(v);
const texto = (v) => typeof v === "string" && v.trim().length > 0;

const camposEstudio = [
  "id", "ejemplo", "titulo", "resumen", "area", "universidad", "facultad", "responsable",
  "aval", "consentimiento_informado", "poblacion", "modalidad", "alcance", "duracion_minutos", "fecha_publicacion",
  "fecha_cierre", "enlace", "plataforma_formulario", "datos_que_pide", "temas_sensibles",
  "devolucion", "escalas_usadas", "origen",
];

for (const archivo of readdirSync(join(raiz, "estudios")).filter((f) => f.endsWith(".json") && !f.startsWith("_"))) {
  const ruta = `estudios/${archivo}`;
  const e = leer(join(raiz, "estudios", archivo));
  if (!e) continue;
  const mal = (m) => errores.push(`${ruta}: ${m}`);

  if (e.id !== archivo.replace(/\.json$/, "")) mal(`el "id" tiene que ser igual al nombre del archivo (${archivo.replace(/\.json$/, "")})`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id || "")) mal(`el "id" va en minúsculas, sin tildes y con guiones`);
  for (const c of ["titulo", "resumen", "area", "alcance", "plataforma_formulario", "devolucion"]) {
    if (!texto(e[c])) mal(`falta "${c}"`);
  }
  // La facultad puede quedar en null si el formulario no la dice; si está, tiene que ser texto.
  if (!("facultad" in e)) mal(`falta "facultad" (si no se sabe, va null)`);
  else if (e.facultad !== null && !texto(e.facultad)) mal(`"facultad" tiene que ser un texto, o null si no se sabe`);
  if (texto(e.titulo) && e.titulo.length > 90) mal(`el título tiene más de 90 caracteres`);
  if (texto(e.resumen) && e.resumen.length > 400) mal(`el resumen tiene más de 400 caracteres`);
  if (e.universidad != null && !idsUniversidades.has(e.universidad)) mal(`la universidad "${e.universidad}" no está en universidades/universidades.json`);
  // El responsable es opcional: los estudios que llegan por "Tesis e investigaciones" del EDI
  // se publican sin nombre ni correo, y las consultas van por el formulario del equipo.
  if (e.responsable != null) {
    if (!texto(e.responsable.nombre)) mal(`falta el nombre de la persona responsable`);
    if (!esCorreo(e.responsable.contacto)) mal(`el contacto de la persona responsable tiene que ser un correo`);
  }
  if (e.aval?.tipo === "comite") {
    if (!texto(e.aval.nombre)) mal(`falta el nombre del comité de ética que aprobó el estudio`);
    if (!texto(e.aval.codigo)) mal(`falta el número o código de aprobación del comité de ética`);
  } else if (e.aval?.tipo === "catedra") {
    for (const c of ["materia", "catedra", "docente", "periodo"]) if (!texto(e.aval[c])) mal(`falta "${c}" en el aval de cátedra`);
  } else if (e.aval?.tipo === "tesis") {
    for (const c of ["nivel", "carrera"]) if (!texto(e.aval[c])) mal(`falta "${c}" en el aval de tesis`);
  } else {
    mal(`"aval.tipo" tiene que ser "comite" (comité de ética), "catedra" (trabajo práctico) o "tesis" (tesis o investigación de grado)`);
  }
  if (e.consentimiento_informado !== true) mal(`el formulario tiene que empezar con el consentimiento informado ("consentimiento_informado": true)`);
  if (!texto(e.poblacion?.descripcion)) mal(`falta describir a quién busca el estudio`);
  if (!Number.isInteger(e.poblacion?.edad_min) || e.poblacion.edad_min < 18) {
    mal(`"edad_min" tiene que ser 18 o más: por ahora la plataforma no publica estudios con menores`);
  }
  if (e.poblacion?.edad_max != null && (!Number.isInteger(e.poblacion.edad_max) || e.poblacion.edad_max < e.poblacion.edad_min)) {
    mal(`"edad_max" tiene que ser un número mayor que "edad_min", o null`);
  }
  if (!["online", "presencial", "mixta"].includes(e.modalidad)) mal(`"modalidad" tiene que ser online, presencial o mixta`);
  if (e.duracion_minutos != null && (!Number.isInteger(e.duracion_minutos) || e.duracion_minutos < 1 || e.duracion_minutos > 180)) mal(`"duracion_minutos" tiene que ser un número entre 1 y 180, o null si el formulario no lo dice`);
  if (!esFecha(e.fecha_publicacion)) mal(`"fecha_publicacion" va como AAAA-MM-DD`);
  if (e.fecha_cierre != null && !esFecha(e.fecha_cierre)) mal(`"fecha_cierre" va como AAAA-MM-DD, o null si cierra cuando el equipo cierre el formulario`);
  if (esFecha(e.fecha_publicacion) && esFecha(e.fecha_cierre) && e.fecha_cierre < e.fecha_publicacion) mal(`la fecha de cierre es anterior a la de publicación`);
  if (!esHttps(e.enlace)) mal(`el enlace al formulario tiene que empezar con https://`);
  if (!Array.isArray(e.datos_que_pide) || e.datos_que_pide.length === 0) mal(`"datos_que_pide" tiene que listar qué datos personales pide el formulario`);
  if (!Array.isArray(e.temas_sensibles)) mal(`"temas_sensibles" tiene que ser una lista (puede estar vacía)`);
  for (const s of e.escalas_usadas || []) if (!idsEscalas.has(s)) mal(`la escala "${s}" no está en la carpeta escalas/`);
  for (const c of Object.keys(e)) if (!camposEstudio.includes(c)) avisos.push(`${ruta}: el campo "${c}" no se usa en la página`);
  if (e.ejemplo !== true && /example\.(org|com)/.test(JSON.stringify(e))) mal(`tiene datos de ejemplo pero no está marcado con "ejemplo": true`);
}

for (const archivo of archivosEscalas) {
  const ruta = `escalas/${archivo}`;
  const s = leer(join(raiz, "escalas", archivo));
  if (!s) continue;
  const mal = (m) => errores.push(`${ruta}: ${m}`);
  if (s.id !== archivo.replace(/\.json$/, "")) mal(`el "id" tiene que ser igual al nombre del archivo`);
  for (const c of ["sigla", "nombre", "mide", "formato_respuesta", "original"]) if (!texto(s[c])) mal(`falta "${c}"`);
  if (!Number.isInteger(s.items)) mal(`"items" tiene que ser un número`);
  if (!texto(s.puntuacion?.como)) mal(`falta explicar cómo se puntúa`);
  if (!texto(s.licencia?.tipo)) mal(`falta el tipo de licencia`);
  if (!esHttps(s.licencia?.fuente)) mal(`falta la fuente (https://) que muestra la licencia`);
  if (!esFecha(s.licencia?.verificada_el)) mal(`falta la fecha en que se verificó la licencia`);
}

for (const a of avisos) console.log(`Aviso: ${a}`);
if (errores.length) {
  console.error(`\nHay ${errores.length} cosa(s) para corregir:\n`);
  for (const e of errores) console.error(`- ${e}`);
  process.exit(1);
}
console.log("Todo en orden: los estudios y las escalas se pueden publicar.");
