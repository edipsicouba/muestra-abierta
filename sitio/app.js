{
  const D = window.DATOS || { estudios: [], escalas: [], universidades: [], plantilla: {}, repo: "" };
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const unis = Object.fromEntries(D.universidades.map((u) => [u.id, u]));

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
  const conFacultad = (u, e) => (e.facultad ? `${u} · ${e.facultad}` : u);

  // ---------- Compartir ----------
  const base = location.href.split("#")[0];
  const enlaceEstudio = (e) => `${base}#estudio=${encodeURIComponent(e.id)}`;
  const textoCompartir = (e) => e
    ? `${e.titulo}. Busca participantes: ${e.poblacion.descripcion}. Podés sumarte desde Muestra Abierta:`
    : "Muestra Abierta reúne tesis e investigaciones universitarias que buscan participantes. Sumate a responder y ayudá a que más estudios completen su muestra:";
  const botonesCompartir = (e) => {
    const url = e ? enlaceEstudio(e) : base;
    const wa = `https://wa.me/?text=${encodeURIComponent(textoCompartir(e) + " " + url)}`;
    return `<button class="btn sec" type="button" data-compartir="${e ? esc(e.id) : ""}">Compartir</button><a class="btn sec" href="${esc(wa)}" rel="noopener noreferrer" target="_blank">Mandar por WhatsApp</a>`;
  };
  const compartir = async (b, e) => {
    const url = e ? enlaceEstudio(e) : base, text = textoCompartir(e);
    if (navigator.share) { try { await navigator.share({ title: e ? e.titulo : "Muestra Abierta", text, url }); return; } catch (err) { if (err && err.name === "AbortError") return; } }
    const viejo = b.textContent;
    try { await navigator.clipboard.writeText(`${text} ${url}`); b.textContent = "Enlace copiado"; }
    catch { b.textContent = "No se pudo copiar"; }
    setTimeout(() => (b.textContent = viejo), 2500);
  };

  // ---------- Vistas por #hash ----------
  const vistas = ["estudios", "publicar", "como-funciona"];
  const mostrar = () => {
    const h = location.hash.slice(1);
    const v = vistas.includes(h) ? h : "estudios";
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

  const facultades = [...new Set(D.estudios.map((e) => e.facultad).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
  $("#f-fac").insertAdjacentHTML("beforeend", facultades.map((f) => `<option>${esc(f)}</option>`).join(""));

  const ids = ["q", "f-area", "f-uni", "f-fac", "f-aval", "f-mod", "f-dur", "f-orden", "f-cerrados"];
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
      <div class="inst">${esc(conFacultad(siglaUni(e), e))}</div>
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
      <div class="pie"><button class="btn principal" data-ver="${esc(e.id)}">Ver y participar</button><button class="btn sec" type="button" data-compartir="${esc(e.id)}">Compartir</button></div>
    </article>`;
  };

  const dibujar = () => {
    const q = $("#q").value.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    const area = $("#f-area").value, uni = $("#f-uni").value, fac = $("#f-fac").value, mod = $("#f-mod").value, aval = $("#f-aval").value;
    const dur = Number($("#f-dur").value) || Infinity, orden = $("#f-orden").value, cerrados = $("#f-cerrados").checked;
    let r = D.estudios.filter((e) => {
      if (!cerrados && diasCierre(e) < 0) return false;
      if (dias(e.fecha_publicacion) > 0) return false;
      if (area && e.area !== area) return false;
      if (uni && e.universidad !== uni) return false;
      if (fac && e.facultad !== fac) return false;
      if (mod && e.modalidad !== mod) return false;
      if (aval && e.aval.tipo !== aval) return false;
      if (e.duracion_minutos > dur) return false;
      if (q) {
        const u = unis[e.universidad] || {};
        const t = [e.titulo, e.resumen, e.area, e.facultad, u.nombre, u.sigla, e.poblacion.descripcion].join(" ").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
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
    const reportar = D.repo ? `<a class="btn sec" href="${esc(D.repo)}/issues/new?template=reportar.yml&title=${encodeURIComponent("Reporte: " + e.id)}">Reportar un problema</a>` : "";
    const participar = cerrado
      ? `<button class="btn principal" disabled>Este estudio ya cerró</button>`
      : e.ejemplo
        ? `<button class="btn principal" disabled>Enlace de ejemplo</button>`
        : `<a class="btn principal" href="${esc(e.enlace)}" rel="noopener noreferrer" target="_blank">Ir al formulario</a>`;
    dlg.innerHTML = `
      <div class="dlg-cab"><div style="font-weight:700;font-size:14px">${esc(conFacultad(nombreUni(e), e))}</div><h3 id="d-titulo">${esc(e.titulo)}</h3></div>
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
        </dl>
        <div class="nota ayuda">Al tocar el botón vas al formulario del equipo. Muestra Abierta no ve ni guarda lo que respondas. Leé el consentimiento informado antes de empezar.</div>
        ${cerrado ? "" : `<div class="nota difundir"><b>¿Conocés a alguien que cumpla con el perfil?</b> Compartí este estudio en los grupos de tu cursada, tu agrupación o tus redes. Así llega a más gente.<div class="acciones">${botonesCompartir(e)}</div></div>`}
        ${sensible ? `<div class="nota ayuda">Este estudio pregunta sobre ${e.temas_sensibles.map(esc).join(", ").toLowerCase()}. Si en algún momento te sentís mal, podés dejar de responder. La Línea de Salud Mental de la Nación atiende gratis las 24 horas al 0800-999-0091.</div>` : ""}
      </div>
      <div class="dlg-pie">${reportar}<button class="btn sec" data-cerrar>Cerrar</button>${participar}</div>`;
    dlg.showModal();
  };
  $("#lista").addEventListener("click", (ev) => { const b = ev.target.closest("[data-ver]"); if (b) abrir(b.dataset.ver); });
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-compartir]");
    if (!b) return;
    compartir(b, D.estudios.find((x) => x.id === b.dataset.compartir) || null);
  });
  $("#difundir-acciones").innerHTML = botonesCompartir(null);
  // Enlace directo a un estudio: #estudio=id abre su ficha.
  const abrirDesdeHash = () => { const m = location.hash.match(/^#estudio=(.+)$/); if (m) abrir(decodeURIComponent(m[1])); };
  addEventListener("hashchange", abrirDesdeHash);
  abrirDesdeHash();
  dlg.addEventListener("click", (ev) => { if (ev.target === dlg || ev.target.closest("[data-cerrar]")) dlg.close(); });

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
      id, titulo: v("c-titulo"), resumen: v("c-resumen"), area: v("c-area"), universidad: v("c-uni"), facultad: v("c-unidad"),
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
    if (!f.facultad) faltan.push("la facultad");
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
