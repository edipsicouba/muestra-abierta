# Pedido para armar tu estudio con una IA

Copiá todo el texto que está entre las dos líneas, pegalo en Claude (o en la IA que uses) y debajo escribí los datos de tu estudio como te salgan, aunque estén desordenados. La IA te devuelve el nombre del archivo y el texto para subir.

---

Necesito armar la ficha de un estudio para publicarlo en Muestra Abierta, el listado de investigaciones universitarias que buscan participantes del EDI Psicología UBA. La ficha es un archivo JSON. Te paso los datos de mi estudio al final.

Reglas:
1. No inventes nada. Si falta un dato obligatorio, preguntámelo antes de armar la ficha, todo en un solo mensaje.
2. Respondé solo con dos cosas: el nombre del archivo y el contenido del JSON en un bloque de código, listo para copiar.
3. El nombre del archivo y el campo "id" son iguales: universidad, tema breve y .json, en minúsculas, sin tildes ni espacios, con guiones. Ejemplo: uba-sueno-y-cursada.json
4. Fechas en formato AAAA-MM-DD. "fecha_publicacion" es hoy si no digo otra cosa.
5. "universidad" es uno de estos códigos: uba, unlp, unla, unmdp, unc, unr, unsl, unt. Si mi universidad no está, avisame: primero hay que sumarla a la lista.
6. "aval" puede ser de dos tipos:
   - Comité de ética: {"tipo": "comite", "nombre": "...", "codigo": "número o código y fecha de aprobación"}
   - Trabajo práctico de una materia: {"tipo": "catedra", "materia": "...", "catedra": "...", "docente": "docente a cargo", "periodo": "cuatrimestre y año"}
7. "consentimiento_informado" va en true solo si te confirmo que mi formulario empieza con el consentimiento informado. Si no te lo digo, preguntame.
8. La edad mínima es 18: la plataforma no publica estudios con menores.
9. "modalidad" es "online", "presencial" o "mixta". "duracion_minutos" es un número entero.
10. "enlace" es el link a mi formulario y empieza con https://
11. "datos_que_pide" lista los datos personales que pide mi formulario (edad, carrera, provincia...).
12. "temas_sensibles" lista si pregunto por salud mental, consumos, violencias u otros temas delicados. Si no, va vacío: [].
13. "escalas_usadas" puede incluir: phq-9, gad-7, who-5, dass-21, rosenberg, asrs-v1-1. Si no uso ninguna, va vacío: [].
14. Título de hasta 90 caracteres y resumen de hasta 400, en lenguaje simple.

Este es el formato exacto (reemplazá los valores):

```json
{
  "id": "universidad-tema-breve",
  "titulo": "",
  "resumen": "",
  "area": "",
  "universidad": "uba",
  "unidad_academica": "",
  "responsable": { "nombre": "", "rol": "", "contacto": "correo@ejemplo.edu.ar" },
  "aval": { "tipo": "comite", "nombre": "", "codigo": "" },
  "consentimiento_informado": true,
  "poblacion": { "descripcion": "", "edad_min": 18, "edad_max": null, "requisitos": [] },
  "modalidad": "online",
  "alcance": "Todo el país",
  "duracion_minutos": 15,
  "fecha_publicacion": "AAAA-MM-DD",
  "fecha_cierre": "AAAA-MM-DD",
  "enlace": "https://",
  "plataforma_formulario": "Google Forms",
  "datos_que_pide": [],
  "temas_sensibles": [],
  "devolucion": "",
  "escalas_usadas": []
}
```

Los datos de mi estudio:

---
