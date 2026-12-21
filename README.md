# Muestra Abierta

> Nombre provisorio. Un proyecto del EDI, Psicología UBA, abierto a cualquier universidad del país.

Un listado abierto de investigaciones y trabajos prácticos de universidades argentinas que buscan participantes. Cada estudio muestra su aval (un comité de ética, o la materia y docente si es un trabajo práctico) y quién lo dirige, y lleva al formulario del propio equipo. **La plataforma no guarda respuestas ni datos de quienes participan.**

También tiene fichas de **escalas de uso libre en español** (PHQ-9, GAD-7, WHO-5, DASS-21, Rosenberg, ASRS v1.1), con cómo se puntúan, su licencia y su fuente, para que los equipos armen encuestas sin pagar ni pedir permisos.

## Por qué

Conseguir participantes es uno de los cuellos de botella de las tesis y proyectos de investigación en el país. Al mismo tiempo, la comunidad universitaria suele estar dispuesta a responder si sabe que el estudio es serio. Muestra Abierta junta las dos cosas en un solo lugar, abierto y sin intermediarios.

## Cómo está hecho

Es un sitio estático, sin servidor ni base de datos:

```
estudios/        un archivo .json por estudio (_plantilla.json y _plantilla-catedra.json de modelo)
escalas/         un archivo .json por escala de uso libre
universidades/   la lista de universidades
sitio/           la página (HTML, CSS y JavaScript sin dependencias)
scripts/         validar.mjs revisa los datos, construir.mjs arma la página
docs/            moderación, privacidad, criterios para escalas y primeras tareas
```

No hace falta instalar nada más que [Node.js](https://nodejs.org) 18 o más nuevo.

```bash
node scripts/validar.mjs                # revisa que no falte nada
node scripts/construir.mjs              # genera sitio/datos.js
# abrí sitio/index.html en el navegador
node scripts/construir.mjs --un-archivo # arma dist/muestra-abierta.html, todo en un archivo
```

Cada pull request pasa por `validar.mjs` automáticamente. Cuando se acepta, moderación arma la página y la sube a la web del EDI (edipsicouba.net.ar/muestra-abierta).

Para sumarla a la web del EDI como una sección más, alcanza con subir `dist/muestra-abierta.html` (o la carpeta `sitio/` ya construida) a una carpeta del hosting. Variables opcionales al construir: `REPO_URL` (enlace al repositorio) y `CORREO_MODERACION` (a dónde mandar fichas quien no usa GitHub).

## Cómo colaborar

Lo más útil, de más fácil a más difícil:

1. **Publicar un estudio** de tu equipo o tu cátedra.
2. **Sumar tu universidad** a `universidades/universidades.json`.
3. **Revisar o sumar una escala libre**, con su fuente y su licencia.
4. **Mejorar la página**: accesibilidad, filtros, textos.

Empezá por [CONTRIBUTING.md](CONTRIBUTING.md) y por la lista de [primeras tareas](docs/PRIMERAS-TAREAS.md). Todo se puede hacer desde el navegador, sin instalar nada.

**Tu aporte queda a tu nombre** cuando lo subís vos desde tu cuenta de GitHub y se acepta tu *pull request*. Si mandás una ficha por correo y la carga moderación, el estudio se publica igual, pero el aporte queda a nombre de quien la subió.

## Reglas básicas

- Cada estudio tiene un aval: un comité de ética identificado, o una materia con su docente a cargo si es un trabajo práctico.
- Todos los formularios empiezan con el consentimiento informado.
- Por ahora, solo estudios con personas adultas.
- Solo escalas cuya licencia permita reproducirlas libremente. Ver [docs/ESCALAS.md](docs/ESCALAS.md).
- Ver también [moderación](docs/MODERACION.md), [privacidad](docs/PRIVACIDAD.md) y el [código de conducta](CODE_OF_CONDUCT.md).

## Licencias

- El código, bajo [MIT](LICENSE).
- Los textos y datos que escribe la comunidad (estudios, fichas de escalas, universidades), bajo [CC BY 4.0](LICENCIA-DATOS.md).
- Cada escala mantiene su propia licencia, indicada en su ficha. Por ejemplo, el WHO-5 es CC BY-NC-SA 3.0 IGO: no se puede usar con fines comerciales.

Si mantenés el proyecto, mirá [docs/MANTENIMIENTO.md](docs/MANTENIMIENTO.md).
