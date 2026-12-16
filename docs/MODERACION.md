# Moderación

Ningún estudio aparece sin que una persona del equipo de moderación lo revise. La revisión es corta y siempre la misma.

## Lista de control

- [ ] **Aval de comité:** tiene nombre y número o código de aprobación. Si hay dudas, se escribe al comité o a la persona responsable para confirmarlo.
- [ ] **Aval de cátedra (trabajo práctico):** tiene materia, cátedra, docente a cargo y cuatrimestre. Si hay dudas, se le escribe a la cátedra.
- [ ] **Responsable:** tiene nombre (o nombre del grupo) y un correo de contacto. Para estudios con comité, mejor un correo institucional.
- [ ] **Población:** solo personas adultas (`edad_min` de 18 o más).
- [ ] **Enlace:** abre el formulario del equipo, empieza con `https://` y el formulario arranca con el consentimiento informado.
- [ ] **Datos:** `datos_que_pide` coincide con lo que pide el formulario.
- [ ] **Temas sensibles:** si el estudio pregunta por salud mental, consumos, violencias o temas parecidos, está marcado en `temas_sensibles`.
- [ ] **Texto:** el título y el resumen se entienden sin jerga y no prometen premios ni pagos que no estén en el consentimiento.
- [ ] **Fechas:** la fecha de cierre coincide con la del formulario.

## Qué no se publica

- Estudios sin aval, o con un aval que no se puede confirmar.
- Encuestas comerciales, de marketing o de opinión partidaria.
- Formularios que piden datos que no hacen falta para el estudio, como DNI o dirección.
- Estudios con menores de 18 años, hasta que el proyecto tenga un circuito para el consentimiento de tutores.

## Cuando moderación carga un estudio

Si alguien manda su ficha por correo o por el formulario de *Issues*, moderación la sube. Antes, conviene ofrecerle que la suba desde su propia cuenta con los pasos de la página: así el aporte queda a su nombre.

## Reportes

Cualquier persona puede reportar un estudio con el formulario **Reportar un problema**. Si el reporte es serio (enlace roto, aval dudoso, preguntas fuera de lugar), moderación lo despublica mientras lo revisa y le avisa a la persona responsable.

## Quién modera

A definir. La idea es un equipo chico con personas de más de una universidad, con permiso para aceptar pull requests en `estudios/`.

## Estudios que llegan por "Tesis e investigaciones" del EDI

Quienes hacen su tesis o una investigación en Psicología UBA se anotan en el formulario del EDI
"Nos ayudamos con la tesis y las investigaciones" (https://forms.gle/6o465GcKaYqMpjhj8).
Las respuestas quedan en una planilla del Drive del EDI que tiene datos personales
(DNI, fecha de nacimiento, celular y correo). Esa planilla nunca se publica ni se copia al repositorio.

Para pasar una inscripción a Muestra Abierta:

1. Abrí el enlace del formulario. Si dice que ya no acepta respuestas, o no está publicado, no se carga.
2. Si en "Forms o contacto" dejaron solo un teléfono o un correo, no se carga: no se publican contactos personales.
3. Armá la ficha con `"aval": {"tipo": "tesis", "nivel": "Tesis de grado", "carrera": "..."}`,
   `"origen": "Tesis e investigaciones del EDI"` y sin `responsable`.
   Título, resumen, población y duración salen de lo que dice el formulario y la inscripción.
4. Si el formulario muestra un título neutro (por ejemplo, para no anticipar lo que se mide), usá ese título y no el de la tesis.
5. Si no dice cuándo cierra, `"fecha_cierre": null`; si no dice cuánto tarda, `"duracion_minutos": null`.
6. Revisá cada tanto los enlaces publicados y sacá los que ya cerraron.

Por ahora no se cargan estudios que buscan menores de 18 años.
