# Cómo colaborar

Gracias por sumarte. No hace falta saber programar ni instalar nada: todo se puede hacer desde la web de GitHub, también en el celular.

## Tu aporte queda a tu nombre

Un aporte cuenta como tuyo cuando **lo subís desde tu propia cuenta de GitHub y se acepta tu pull request**. Por eso:

- Abrí el pull request vos, aunque una IA o alguien te haya ayudado a armar el archivo.
- Si una persona de moderación carga tu estudio por vos, se publica igual, pero el aporte queda a su nombre.
- Los cambios que hacen los bots o el equipo que mantiene el proyecto no cuentan como aportes de la comunidad.

## Antes de empezar

- Leé el [código de conducta](CODE_OF_CONDUCT.md).
- Si es tu primera vez en GitHub, mirá la [lista de primeras tareas](docs/PRIMERAS-TAREAS.md): están pensadas para aprender el circuito.
- Si tenés dudas, abrí un *issue* con la pregunta. No hay preguntas tontas.

## El circuito, paso a paso

1. Hacé un *fork* del repositorio (botón **Fork**, arriba a la derecha).
2. En tu copia, creá o editá el archivo. Podés hacerlo desde la web de GitHub, sin instalar nada.
3. Abrí un *pull request* contra este repositorio y completá la plantilla.
4. El sistema revisa los datos solo. Si algo falta, te lo dice en español en la pestaña **Checks**.
5. Alguien del equipo de moderación lo revisa y lo acepta, o te pide un cambio.

## Publicar un estudio

La forma más fácil: entrá a la sección **Publicar un estudio** de la página, completá los datos y copiá la ficha que se arma sola. También podés pegar el [pedido para la IA](docs/PEDIDO-PARA-LA-IA.md) en Claude o en la IA que uses, con los datos de tu estudio.

Después, desde el navegador:

1. Entrá a la carpeta `estudios/` del repositorio.
2. Tocá **Add file** y después **Create new file**.
3. Poné el nombre de tu ficha (termina en `.json`) y pegá el texto.
4. Tocá el botón verde (**Commit changes…** o **Propose changes**). GitHub arma una copia a tu nombre sola.
5. Tocá **Create pull request**. Si falta algo, el sistema te lo dice en la pestaña **Checks**.

Si preferís hacerlo a mano:

1. Copiá `estudios/_plantilla.json` (o `_plantilla-catedra.json` si es un trabajo práctico) con un nombre nuevo: `universidad-tema-breve.json`, en minúsculas, sin tildes y con guiones. Por ejemplo `uba-sueno-y-cursada.json`.
2. Completá todos los campos. El `id` tiene que ser igual al nombre del archivo.
3. Fechas como `AAAA-MM-DD`. El estudio aparece desde `fecha_publicacion` y se oculta solo después de `fecha_cierre`.
4. `datos_que_pide`: qué datos personales pide tu formulario (edad, carrera, provincia...). Sirve para que la gente decida con información.
5. `temas_sensibles`: si el estudio pregunta por salud mental, consumos, violencias u otros temas delicados, ponelo. La página le muestra a quien participa dónde pedir ayuda.
6. Comprobá antes de mandar, si tenés Node instalado: `node scripts/validar.mjs`.

Requisitos que revisa moderación (ver [docs/MODERACION.md](docs/MODERACION.md)):

- Un aval: comité de ética con nombre y número, o materia, cátedra, docente y cuatrimestre si es un trabajo práctico.
- Persona o grupo responsable con un correo de contacto.
- Formulario propio del equipo, con consentimiento informado al inicio.
- Personas adultas solamente, por ahora.

**Si es un trabajo práctico y quizás lo presentes en un congreso o en una revista:** pedí el aval de un comité de ética antes de juntar respuestas. Muchos lo exigen, y en general no se puede pedir después de recolectar los datos.

Si no usás GitHub, mandá la ficha al correo de moderación o usá el formulario **Publicar un estudio** de la pestaña *Issues*, y la cargamos por vos.

## Sumar una universidad

Agregá una línea en `universidades/universidades.json` con `id` (sigla en minúsculas), `nombre`, `sigla` y `provincia`. Mantené el orden alfabético por provincia.

## Sumar o corregir una escala

Leé primero [docs/ESCALAS.md](docs/ESCALAS.md): solo entran escalas cuya licencia permite reproducirlas libremente. Copiá una ficha de `escalas/` como modelo. Toda ficha necesita:

- La fuente de la licencia (un enlace oficial) y la fecha en que la verificaste.
- La cita del artículo original y, si existe, de la versión en español validada, con su DOI.
- Cómo se puntúa, tal como lo dice la fuente. Si algo no está claro, anotalo en `pendiente`.

## Mejorar la página

La página está en `sitio/`, sin librerías ni compilación. Mantené:

- Textos en español, claros y sin jerga.
- Accesibilidad: contraste suficiente, botones de 44 px, foco visible, funciona con teclado y en un celular de 360 px.
- Colores del proyecto: naranja `#FF6600` / `#FF4500` y morado como acento. Sin verde ni amarillo.
- Nada que registre a quien visita: ni cookies, ni analítica, ni recursos que rastreen.

## Cómo escribir el pull request

- Un cambio por pull request: un estudio, una escala o una mejora.
- Título en español que diga qué cambia: "Suma estudio de la UNR sobre redes y ánimo".
- Si arregla un *issue*, escribí `Cierra #número` en la descripción.
