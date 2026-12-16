{
  const D = window.DATOS || { estudios: [], escalas: [], universidades: [], plantilla: {}, repo: "" };
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const unis = Object.fromEntries(D.universidades.map((u) => [u.id, u]));
  const escalasPorId = Object.fromEntries(D.escalas.map((s) => [s.id, s]));

  // Fechas en hora local: "2027-03-31" no se lee como UTC.
  const fecha = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  const hoy = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
  const dias = (s) => Math.round((fecha(s) - hoy) / 86400000);
  const larga = (s) => fecha(s).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });
  const modalidad = { online: "Online", presencial: "Presencial", mixta: "Mixta" };
  // Sin fecha de cierre: sigue abierto hasta que el equipo cierre su formulario.
  const diasCierre = (e) => (e.fecha_cierre ? dias(e.fecha_cierre) : Infinity);
  const nombreUni = (e) => (unis[e.universidad] || {}).nombre || "Universidad no indicada";
  const siglaUni = (e) => (unis[e.universidad] || {}).sigla || e.universidad || "Universidad no indicada";

  // ---------- Vistas por #hash ----------
  const vistas = ["estudios", "escalas", "publicar", "como-funciona"];
  const mostrar = () => {
    const v = vistas.includes(location.hash.slice(1)) ? location.hash.slice(1) : "estudios";
    for (const s of document.querySelectorAll("[data-vista]")) s.hidden = s.dataset.vista !== v;
    for (const a of document.querySelectorAll("nav.menu a")) { if (a.dataset.v === v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }
  };
  addEventListener("hashchange", () => { mostrar(); scrollTo(0, 0); });
  mostrar();

  // ---------- Estudios ----------
  const areas = [...new Set(D.estudios.map((e) => e.area))].sort((a, b) => a.localeCompare(b, "es"));
  $("#f-area").insertAdjacentHTML("beforeend", areas.map((a) => `<option>${esc(a)}</option>`).join(""));
  const unisUsadas = [...new Set(D.estudios.map((e) => e.universidad))].map((id) => unis[id]).filter(Boolean).sort((a, b) => a.sigla.localeCompare(b.sigla, "es"));
  $("#f-uni").insertAdjacentHTML("beforeend", unisUsadas.map((u) => `<option value="${esc(u.id)}">${esc(u.sigla)} · ${esc(u.nombre)}</option>`).join(""));
  if (D.estudios.some((e) => e.ejemplo)) $("#aviso-ejemplo").hidden = false;

  const ids = ["q", "f-area", "f-uni", "f-aval", "f-mod", "f-dur", "f-orden", "f-cerrados"];
  const guardar = () => { try { localStorage.setItem("ma-filtros", JSON.stringify(Object.fromEntries(ids.map((i) => { const el = $("#" + i); return [i, el.type === "checkbox" ? el.checked : el.value]; })))); } catch {} };
  try { const g = JSON.parse(localStorage.getItem("ma-filtros") || "{}"); for (const i of ids) if (i in g) { const el = $("#" + i); if (el.type === "checkbox") el.checked = g[i]; else if ([...(el.options || [])].some((o) => o.value === g[i]) || el.tagName === "INPUT") el.value = g[i]; } } catch {}

  const chipCierre = (e) => {
    if (!e.fecha_cierre) return `<span class="chip cierre">Abierto</span>`;
    const d = dias(e.fecha_cierre);
    if (d < 0) return `<span class="chip cerrado">Cerrado</span>`;
    if (d === 0) return `<span class="chip pronto">Cierra hoy</span>`;
    if (d <= 10) return `<span class="chip pronto">Cierra en ${d} día${d === 1 ? "" : "s"}</span>`;
    return `<span class="chip cierre">Hasta el ${esc(larga(e.fecha_cierre))}</span>`;
  };

  const avalTexto = (e) => e.aval.tipo === "catedra"
    ? `Trabajo práctico de ${esc(e.aval.materia)} (${esc(e.aval.catedra)}), a cargo de ${esc(e.aval.docente)}`
    : e.aval.tipo === "tesis"
      ? `${esc(e.aval.nivel)} de ${esc(e.aval.carrera)}`
      : `Aprobado por ${esc(e.aval.nombre)}`;
  const chipAval = (e) => e.aval.tipo === "catedra" ? `<span class="chip catedra">Trabajo práctico</span>`
    : e.aval.tipo === "tesis" ? `<span class="chip catedra">Tesis</span>`
    : `<span class="chip cierre">Comité de ética</span>`;

  const tarjeta = (e) => {
    return `<article class="estudio">
      <div class="inst">${esc(siglaUni(e))} · ${esc(e.unidad_academica)}</div>
      <h3>${esc(e.titulo)}</h3>
      <p style="margin:0">${esc(e.resumen)}</p>
      <div class="chips">
        ${e.duracion_minutos ? `<span class="chip">${esc(e.duracion_minutos)} min</span>` : ""}
        <span class="chip">${esc(modalidad[e.modalidad] || e.modalidad)}</span>
        <span class="chip">${esc(e.alcance)}</span>
        ${chipCierre(e)}
        ${chipAval(e)}
        ${e.ejemplo ? `<span class="chip ej">Ejemplo</span>` : ""}
      </div>
      <p class="etica">${avalTexto(e)}</p>
      <div class="pie"><button class="btn principal" data-ver="${esc(e.id)}">Ver y participar</button></div>
    </article>`;
  };

  const dibujar = () => {
    const q = $("#q").value.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    const area = $("#f-area").value, uni = $("#f-uni").value, mod = $("#f-mod").value, aval = $("#f-aval").value;
    const dur = Number($("#f-dur").value) || Infinity, orden = $("#f-orden").value, cerrados = $("#f-cerrados").checked;
    let r = D.estudios.filter((e) => {
      if (!cerrados && diasCierre(e) < 0) return false;
      if (dias(e.fecha_publicacion) > 0) return false;
      if (area && e.area !== area) return false;
      if (uni && e.universidad !== uni) return false;
      if (mod && e.modalidad !== mod) return false;
      if (aval && e.aval.tipo !== aval) return false;
      if (e.duracion_minutos > dur) return false;
      if (q) {
        const u = unis[e.universidad] || {};
        const t = [e.titulo, e.resumen, e.area, e.unidad_academica, u.nombre, u.sigla, e.poblacion.descripcion].join(" ").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
        if (!q.split(/\s+/).every((p) => t.includes(p))) return false;
      }
      return true;
    });
    const cmp = { cierre: (a, b) => (a.fecha_cierre || "9999").localeCompare(b.fecha_cierre || "9999") || b.fecha_publicacion.localeCompare(a.fecha_publicacion), nuevos: (a, b) => b.fecha_publicacion.localeCompare(a.fecha_publicacion), cortos: (a, b) => (a.duracion_minutos || 999) - (b.duracion_minutos || 999) }[orden];
    r.sort((a, b) => (diasCierre(a) < 0) - (diasCierre(b) < 0) || cmp(a, b));
    $("#resultado").textContent = r.length === 1 ? "1 estudio" : `${r.length} estudios`;
    $("#lista").innerHTML = r.length ? r.map(tarjeta).join("") : `<div class="vacio"><b>No hay estudios con esos filtros.</b><br>Probá sacando alguno, o mirá también los cerrados.</div>`;
    guardar();
  };
  for (const i of ids) $("#" + i).addEventListener(i === "q" ? "input" : "change", dibujar);
  dibujar();

  // ---------- Detalle ----------
  const dlg = $("#detalle");
  const abrir = (id) => {
    const e = D.estudios.find((x) => x.id === id);
    if (!e) return;
    const edad = e.poblacion.edad_max ? `De ${e.poblacion.edad_min} a ${e.poblacion.edad_max} años` : `Desde ${e.poblacion.edad_min} años`;
    const cerrado = diasCierre(e) < 0;
    const sensible = (e.temas_sensibles || []).length > 0;
    const escalas = (e.escalas_usadas || []).map((s) => escalasPorId[s]).filter(Boolean);
    const reportar = D.repo ? `<a class="btn sec" href="${esc(D.repo)}/issues/new?template=reportar.yml&title=${encodeURIComponent("Reporte: " + e.id)}">Reportar un problema</a>` : "";
    const participar = cerrado
      ? `<button class="btn principal" disabled>Este estudio ya cerró</button>`
      : e.ejemplo
        ? `<button class="btn principal" disabled>Enlace de ejemplo</button>`
        : `<a class="btn principal" href="${esc(e.enlace)}" rel="noopener noreferrer" target="_blank">Ir al formulario</a>`;
    dlg.innerHTML = `
      <div class="dlg-cab"><div style="font-weight:700;font-size:14px">${esc(nombreUni(e))} · ${esc(e.unidad_academica)}</div><h3 id="d-titulo">${esc(e.titulo)}</h3></div>
      <div class="dlg-cuerpo">
        ${e.ejemplo ? `<div class="nota">Este estudio es inventado: sirve para mostrar cómo se vería uno real.</div>` : ""}
        <p>${esc(e.resumen)}</p>
        <dl>
          <dt>A quién busca</dt><dd>${esc(e.poblacion.descripcion)}. ${esc(edad)}.${e.poblacion.requisitos?.length ? " " + e.poblacion.requisitos.map(esc).join(". ") + "." : ""}</dd>
          <dt>Duración</dt><dd>${e.duracion_minutos ? `Unos ${esc(e.duracion_minutos)} minutos` : "El formulario no lo indica"} · ${esc(modalidad[e.modalidad] || e.modalidad)} · ${esc(e.alcance)}</dd>
          <dt>Cierra</dt><dd>${e.fecha_cierre ? esc(larga(e.fecha_cierre)) : "Cuando el equipo cierre su formulario"}</dd>
          <dt>Aval</dt><dd>${e.aval.tipo === "catedra" ? `Trabajo práctico de ${esc(e.aval.materia)}, ${esc(e.aval.catedra)}<br><span style="color:var(--suave)">Docente a cargo: ${esc(e.aval.docente)} · ${esc(e.aval.periodo)}</span>` : e.aval.tipo === "tesis" ? `${esc(e.aval.nivel)} de ${esc(e.aval.carrera)}${e.origen ? `<br><span style="color:var(--suave)">Inscripto en ${esc(e.origen)}</span>` : ""}` : `${esc(e.aval.nombre)}<br><span style="color:var(--suave)">${esc(e.aval.codigo)}</span>`}</dd>
          <dt>Responsable</dt><dd>${e.responsable ? `${esc(e.responsable.nombre)}, ${esc(e.responsable.rol)}<br><span style="color:var(--suave)">${esc(e.responsable.contacto)}</span>` : "Para consultas, usá el contacto que da el formulario"}</dd>
          <dt>Datos que te pide</dt><dd>${e.datos_que_pide.map(esc).join(", ")}</dd>
          <dt>Formulario en</dt><dd>${esc(e.plataforma_formulario)}</dd>
          <dt>Resultados</dt><dd>${esc(e.devolucion)}</dd>
          ${escalas.length ? `<dt>Escalas que usa</dt><dd>${escalas.map((s) => `<a href="#escalas" data-cerrar>${esc(s.sigla)}</a>`).join(", ")}</dd>` : ""}
        </dl>
        <div class="nota ayuda">Al tocar el botón vas al formulario del equipo. Muestra Abierta no ve ni guarda lo que respondas. Leé el consentimiento informado antes de empezar.</div>
        ${sensible ? `<div class="nota ayuda">Este estudio pregunta sobre ${e.temas_sensibles.map(esc).join(", ").toLowerCase()}. Si en algún momento te sentís mal, podés dejar de responder. La Línea de Salud Mental de la Nación atiende gratis las 24 horas al 0800-999-0091.</div>` : ""}
      </div>
      <div class="dlg-pie">${reportar}<button class="btn sec" data-cerrar>Cerrar</button>${participar}</div>`;
    dlg.showModal();
  };
  $("#lista").addEventListener("click", (ev) => { const b = ev.target.closest("[data-ver]"); if (b) abrir(b.dataset.ver); });
  dlg.addEventListener("click", (ev) => { if (ev.target === dlg || ev.target.closest("[data-cerrar]")) dlg.close(); });

  // ---------- Escalas ----------
  const colores = ["#6b2fa3", "#8a4fc0", "#ff6600", "#ff4500", "#b3261e"];
  const barra = (s) => {
    const c = s.puntuacion.cortes || [];
    if (!c.length || c[0].subescala) return "";
    const max = Math.max(...c.map((x) => x.hasta)), min = Math.min(...c.map((x) => x.desde));
    const total = max - min + 1;
    return `<div class="barra" role="img" aria-label="Puntos de corte de ${esc(s.sigla)}">${c.map((x, i) => `<span style="width:${((x.hasta - x.desde + 1) / total) * 100}%;background:${colores[Math.round(i * (colores.length - 1) / Math.max(c.length - 1, 1))]}" title="${esc(x.etiqueta)}">${esc(x.desde)}–${esc(x.hasta)}</span>`).join("")}</div>
      <div style="font-size:13px">${c.map((x) => `<div><b>${esc(x.desde)} a ${esc(x.hasta)}:</b> ${esc(x.etiqueta)}</div>`).join("")}</div>`;
  };
  const tablaDass = (s) => {
    const c = s.puntuacion.cortes || [];
    if (!c.length || !c[0].subescala) return "";
    return `<div class="tabla"><table><thead><tr><th></th><th>Normal</th><th>Leve</th><th>Mod.</th><th>Severo</th><th>Ext.</th></tr></thead><tbody>${c.map((x) => `<tr><th>${esc(x.subescala)}</th><td>${esc(x.normal)}</td><td>${esc(x.leve)}</td><td>${esc(x.moderado)}</td><td>${esc(x.severo)}</td><td>${esc(x.extremo)}</td></tr>`).join("")}</tbody></table></div>`;
  };
  $("#escalas").innerHTML = D.escalas.map((s) => `
    <article class="escala" id="escala-${esc(s.id)}">
      <div class="sigla">${esc(s.sigla)}</div>
      <h3 style="margin-top:6px">${esc(s.nombre)}</h3>
      <span class="lic">${esc(s.licencia.tipo)}</span>
      <p class="datos">${esc(s.mide)} · ${esc(s.items)} ítems · unos ${esc(s.minutos)} min</p>
      <p style="font-size:15px"><b>Respuestas:</b> ${esc(s.formato_respuesta)}</p>
      <p style="font-size:15px"><b>Puntaje:</b> ${esc(s.puntuacion.rango)}. ${esc(s.puntuacion.como)}</p>
      ${barra(s)}${tablaDass(s)}
      ${s.puntuacion.notas ? `<p style="font-size:14px;margin-top:10px">${esc(s.puntuacion.notas)}</p>` : ""}
      <details><summary>Licencia y fuentes</summary>
        <p style="font-size:14px">${esc(s.licencia.detalle)} <a href="${esc(s.licencia.fuente)}" rel="noopener noreferrer" target="_blank">Ver la fuente</a>. Verificada el ${esc(larga(s.licencia.verificada_el))}.</p>
        <p style="font-size:14px"><b>Original:</b> ${esc(s.original)}</p>
        <p style="font-size:14px"><b>En español:</b> ${esc(s.version_es.referencia)}${s.version_es.doi ? ` <a href="https://doi.org/${esc(s.version_es.doi)}" rel="noopener noreferrer" target="_blank">doi.org/${esc(s.version_es.doi)}</a>` : ""}</p>
      </details>
      ${s.pendiente?.length ? `<p class="pend" style="margin-top:10px">Falta revisar: ${s.pendiente.map(esc).join(" ")}</p>` : ""}
    </article>`).join("");

  // ---------- Publicar: armar la ficha ----------
  const copiar = async (b, texto) => {
    try { await navigator.clipboard.writeText(texto); b.textContent = "Copiado"; }
    catch { b.textContent = "Seleccioná el texto para copiarlo"; }
    setTimeout(() => (b.textContent = "Copiar"), 2500);
  };
  const v = (id) => $("#" + id).value.trim();
  const lista = (id) => v(id).split(",").map((x) => x.trim()).filter(Boolean);
  const slug = (t) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter((w) => w.length > 2).slice(0, 4).join("-");
  const hoyTexto = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
  $("#c-uni").innerHTML = D.universidades.map((u) => `<option value="${esc(u.id)}">${esc(u.sigla)} · ${esc(u.nombre)}</option>`).join("");
  let fichaTexto = "", fichaNombre = "";
  const armar = () => {
    const tipo = document.querySelector("input[name=aval]:checked").value;
    $("#av-comite").hidden = tipo !== "comite";
    $("#av-catedra").hidden = tipo !== "catedra";
    const emax = Number(v("c-emax")) || null;
    const id = [v("c-uni"), slug(v("c-titulo")) || "tema"].join("-");
    const f = {
      id, titulo: v("c-titulo"), resumen: v("c-resumen"), area: v("c-area"), universidad: v("c-uni"), unidad_academica: v("c-unidad"),
      responsable: { nombre: v("c-resp"), rol: v("c-rol"), contacto: v("c-mail") },
      aval: tipo === "catedra"
        ? { tipo, materia: v("c-materia"), catedra: v("c-catedra"), docente: v("c-docente"), periodo: v("c-periodo") }
        : { tipo, nombre: v("c-comite"), codigo: v("c-codigo") },
      consentimiento_informado: $("#c-consent").checked,
      poblacion: { descripcion: v("c-pob"), edad_min: Number(v("c-emin")) || 18, edad_max: emax, requisitos: [] },
      modalidad: v("c-mod"), alcance: v("c-alc"), duracion_minutos: Number(v("c-dur")) || 0,
      fecha_publicacion: hoyTexto, fecha_cierre: v("c-cierre"), enlace: v("c-enlace"), plataforma_formulario: v("c-plat"),
      datos_que_pide: lista("c-datos"), temas_sensibles: lista("c-sens"), devolucion: v("c-dev"), escalas_usadas: [],
    };
    const faltan = [];
    if (!f.titulo) faltan.push("el título");
    if (!f.resumen) faltan.push("el resumen");
    if (!f.area) faltan.push("el área");
    if (!f.unidad_academica) faltan.push("la facultad o departamento");
    if (tipo === "comite" && (!f.aval.nombre || !f.aval.codigo)) faltan.push("el comité de ética y su número de aprobación");
    if (tipo === "catedra" && (!f.aval.materia || !f.aval.catedra || !f.aval.docente || !f.aval.periodo)) faltan.push("materia, cátedra, docente y cuatrimestre");
    if (!f.responsable.nombre) faltan.push("quién es responsable");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.responsable.contacto)) faltan.push("un correo de contacto válido");
    if (!f.poblacion.descripcion) faltan.push("a quién buscan");
    if (f.poblacion.edad_min < 18) faltan.push("edad mínima de 18 años: por ahora no se publican estudios con menores");
    if (!f.duracion_minutos) faltan.push("cuántos minutos lleva");
    if (!f.fecha_cierre) faltan.push("la fecha de cierre");
    if (!/^https:\/\/\S+$/.test(f.enlace)) faltan.push("el enlace al formulario, empezando con https://");
    if (!f.datos_que_pide.length) faltan.push("qué datos personales pide");
    if (!f.devolucion) faltan.push("cómo van a compartir los resultados");
    if (!f.consentimiento_informado) faltan.push("confirmar que el formulario empieza con el consentimiento informado");
    $("#faltan").innerHTML = faltan.length ? faltan.map((x) => `<li>Falta ${esc(x)}</li>`).join("") : "";
    fichaNombre = `${id}.json`;
    fichaTexto = JSON.stringify(f, null, 2) + "\n";
    $("#nombre-archivo").textContent = faltan.length ? `Tu ficha (incompleta): ${fichaNombre}` : `Tu ficha está lista: ${fichaNombre}`;
    $("#ficha").textContent = fichaTexto;
    try { localStorage.setItem("ma-ficha", JSON.stringify([...document.querySelectorAll("#form-ficha input, #form-ficha select, #form-ficha textarea")].map((el) => el.type === "checkbox" || el.type === "radio" ? el.checked : el.value))); } catch {}
  };
  try { const g = JSON.parse(localStorage.getItem("ma-ficha") || "null"); if (Array.isArray(g)) [...document.querySelectorAll("#form-ficha input, #form-ficha select, #form-ficha textarea")].forEach((el, i) => { if (i in g) { if (el.type === "checkbox" || el.type === "radio") el.checked = g[i]; else el.value = g[i]; } }); } catch {}
  $("#form-ficha").addEventListener("input", armar);
  $("#form-ficha").addEventListener("change", armar);
  $("#form-ficha").addEventListener("submit", (ev) => ev.preventDefault());
  armar();
  $("#copiar-ficha").addEventListener("click", (ev) => copiar(ev.currentTarget, fichaTexto));
  $("#bajar-ficha").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([fichaTexto], { type: "application/json" }));
    a.download = fichaNombre;
    document.body.append(a); a.click(); a.remove();
  });
  $("#envio").innerHTML = D.correo
    ? `¿No usás GitHub? Mandá la ficha por correo a <a href="mailto:${esc(D.correo)}?subject=${encodeURIComponent("Publicar estudio")}">${esc(D.correo)}</a> y moderación la carga por vos.`
    : `¿No usás GitHub? Vas a poder mandar la ficha por correo a moderación, que la carga por vos (el correo está por definirse).`;
  $("#enlace-repo").innerHTML = D.repo
    ? `Repositorio: <a href="${esc(D.repo)}/tree/main/estudios" rel="noopener noreferrer" target="_blank">carpeta estudios</a>`
    : `El enlace al repositorio aparece acá cuando esté publicado.`;
  $("#pedido").textContent = D.pedido || "";
  $("#copiar-pedido").addEventListener("click", (ev) => copiar(ev.currentTarget, D.pedido || ""));
}
