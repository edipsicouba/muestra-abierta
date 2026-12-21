# Para quienes mantienen el proyecto

## Que los aportes queden a nombre de quien los hace

Los programas que apoyan proyectos abiertos (por ejemplo, Claude for Open Source de Anthropic) cuentan colaboradores externos con *pull requests* aceptados en los últimos 12 meses. Para que eso refleje el trabajo real de la comunidad:

- Cuando alguien manda una ficha por correo o por *Issues*, primero ofrecele subirla desde su cuenta con los pasos de la página. Cargala vos solo si no puede o no quiere.
- No abras pull requests en nombre de otras personas ni uses cuentas compartidas.
- Respondé y revisá rápido: un primer pull request aceptado en pocos días hace que la gente vuelva.
- Etiquetá con `buena primera tarea` las tareas chicas y dejá claro qué hay que tocar.
- Agradecé cada aporte en el pull request.

## Publicar

- El sitio vive en la web del EDI: después de aceptar cambios, correr `REPO_URL=https://github.com/edipsicouba/muestra-abierta node scripts/construir.mjs --un-archivo` y subir `dist/muestra-abierta.html` como `index.html` a `public_html/muestra-abierta/`. Los estudios vencidos pasan a cerrados solos, porque la página compara la fecha de cierre con el día de hoy.
- También se puede subir la carpeta `sitio/` ya construida en lugar del archivo único. Variables opcionales al construir: `REPO_URL` (enlace al repositorio, activa "Reportar un problema" y el enlace a la carpeta estudios) y `CORREO_MODERACION` (a dónde mandar fichas quien no usa GitHub).
