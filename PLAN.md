# 💛 Para todos: plan del proyecto

> Hackathon Bootcamp AWS de Código Facilito · **Reto 3: Impacto Social**
> Equipo de 2 personas · Repo: `marinalili6814-web/para-todos`

Este documento es nuestra guía común. Si algo cambia, lo actualizamos aquí con un Pull Request para que los dos veamos siempre lo mismo.

---

## 1. La idea en una frase

**Tomas una foto de un documento que no entiendes y un acompañante cálido te lo explica con palabras sencillas, te guía paso a paso y celebra contigo cuando lo logras.**

### El problema
Muchas personas se quedan trabadas frente a una carta del banco, una planilla de luz, una receta médica o un trámite del gobierno. No es que no puedan: es que el lenguaje es difícil, la letra es chica y nadie les explica con paciencia. Les da vergüenza preguntar y terminan dependiendo de otros o dejando el trámite sin hacer.

### Nuestra solución
- **Paso a paso:** la app convierte el documento en pasos cortos, uno por pantalla, con voz.
- **Acompañante con nombre y alma:** no es "un bot", es la *Tía Rosa* o *Don Lucho*, que hablan con cariño, sin juicio y sin prisa.
- **Muro de logros:** cada trámite terminado se celebra ("Hoy alguien pagó su luz sola 🌱") para dar confianza y motivación.
- **Extra si da tiempo:** explicación en **kichwa** (lengua originaria).

### Por qué tiene impacto (lo que contamos al jurado)
| Barrera | Cómo la atendemos |
|---|---|
| Visual | Letra grande (A+), alto contraste, lectura en voz alta |
| Cognitiva | Lenguaje simple, un solo paso por pantalla, nada de palabras técnicas |
| Tecnológica | 3 botones grandes, sin registro ni contraseña, funciona en el celular |
| Lingüística | Español sencillo y, como extra, kichwa |
| Emocional | Un acompañante amable que celebra, en vez de un formulario frío |

---

## 2. ¿Para quién es?

**Usuaria principal: Carmen, 63 años.** Usa WhatsApp, ve poco de cerca, le llegó una carta del banco que no entiende y no quiere molestar a sus hijos.

**Otros usuarios:** personas con baja alfabetización digital, personas con baja visión, migrantes que no dominan el lenguaje administrativo, hablantes de kichwa.

---

## 3. Alcance (qué SÍ hacemos y qué NO)

### ✅ Sí (versión del hackathon)
1. Pantalla de inicio accesible (ya existe ✔️)
2. Elegir acompañante (Tía Rosa o Don Lucho)
3. Tomar o subir foto de un documento
4. Explicación simple: resumen + datos clave (fechas, montos, a quién llamar)
5. Paso a paso con voz (🔊)
6. Muro de logros

### ⭐ Si da tiempo
- Explicación en kichwa (selector de idioma)
- Voz más humana con Amazon Polly
- Botón "Contarlo con mi voz" (dictar la duda en vez de escribirla)

### ❌ No (por ahora)
- Cuentas de usuario / login
- Guardar las fotos de los documentos (privacidad: la foto se procesa y se olvida)
- App nativa (es una web que funciona bien en el celular)

---

## 4. Flujo de pantallas

```
[1 Inicio] → [2 Elige tu acompañante] → [3 Foto] → [4 Leyendo…] → [5 Explicación] → [6 Paso a paso] → [7 ¡Lo lograste! + Muro]
```

| # | Pantalla | Qué ve la persona |
|---|---|---|
| 1 | **Inicio** | "Hola, estoy aquí para ayudarte 💛", botones grandes: 📷 Tomar foto, 📁 Subir archivo, 🎤 Contarlo con mi voz. Botón A+ |
| 2 | **Elige tu acompañante** | Dos tarjetas grandes con foto/ilustración, nombre y una frase. Ej.: *Tía Rosa: "Tranquila, mijita, lo vemos juntas."* / *Don Lucho: "A ver, vamos con calma, paso por paso."* |
| 3 | **Foto** | Abre la cámara del celular o el selector de archivos. Vista previa + "¿Se lee bien? Sí / Tomar otra" |
| 4 | **Leyendo…** | Animación suave + mensaje del acompañante: "Estoy leyendo tu documento, dame un momentito…" |
| 5 | **Explicación** | Qué es el documento en 2–3 frases. Tarjetas: 📅 fechas, 💵 montos, 📞 a quién llamar, ⚠️ importante. Botón 🔊 y botón "Vamos paso a paso" |
| 6 | **Paso a paso** | Un paso por pantalla, número grande ("Paso 2 de 4"), texto corto, 🔊 leer, ◀ Anterior / Siguiente ▶. Al final: "¡Ya lo hice!" |
| 7 | **¡Lo lograste!** | Mensaje de celebración del acompañante, tarjetita de logro y el **muro** con los logros de otras personas (anónimos) |

**Reglas de diseño para todas las pantallas**
- Letra mínima 22 px (con A+ se agranda todo).
- Botones de al menos 56 px de alto, separados.
- Máximo una acción principal por pantalla.
- Todo botón con texto, no solo ícono, y con `aria-label`.
- Colores con buen contraste (naranja `#E07A1F` sobre blanco para botones con texto blanco grande).
- Nunca culpar: en vez de "Error", decir "Uy, no pude leer bien la foto. ¿Probamos otra vez con más luz?"

---

## 5. Arquitectura (simple)

```
 Celular / navegador
 ┌───────────────────────┐
 │  Web React (Vite)     │   publicada en AWS Amplify
 │  - pantallas          │
 │  - voz del navegador  │
 └──────────┬────────────┘
            │ HTTPS (fetch)
            ▼
 ┌───────────────────────┐
 │  API Gateway (HTTP)   │
 └──────────┬────────────┘
            ▼
 ┌───────────────────────┐        ┌──────────────────────────┐
 │  Lambda "explicar"    │ ─────► │ Amazon Bedrock (Claude)  │  lee la imagen y
 │  (Node.js o Python)   │        │ con el prompt del        │  devuelve JSON
 └───────────────────────┘        │ acompañante              │
                                  └──────────────────────────┘
 ┌───────────────────────┐        ┌──────────────────────────┐
 │  Lambda "logros"      │ ─────► │ DynamoDB tabla "Logros"  │
 └───────────────────────┘        └──────────────────────────┘

 (opcional) Lambda "voz" ─► Amazon Polly
```

**Servicios de AWS** (todos vistos en el bootcamp):
| Servicio | Para qué | Clase |
|---|---|---|
| Amazon Bedrock (Claude) | Leer la foto y explicar el documento | Clase 7 |
| AWS Lambda | Nuestro código del backend, sin servidores | Clase 4 |
| API Gateway | La "puerta" HTTPS que llama a Lambda | Clase 4 |
| DynamoDB | Guardar los logros | Clase 5 |
| AWS Amplify | Publicar la web | Clase 6 |
| Amazon Polly (opcional) | Voz más natural | Clase 7 |
| Budgets / límite de gasto | Que no nos llegue una sorpresa | Clase 2 |

**Privacidad:** la foto viaja a Lambda, se manda a Bedrock y **no se guarda en ningún lado**. Los logros no llevan nombre real ni datos del documento.

---

## 6. El contrato: cómo se hablan el frontend y el backend

Esto es **lo más importante para no estorbarnos**. Lo acordamos el Día 1 y no lo cambiamos sin avisar. Mientras AWS no esté listo, el frontend usa un archivo de ejemplo con esta misma forma.

### 6.1 `POST /explicar`

**Lo que manda el frontend**
```json
{
  "imagenBase64": "/9j/4AAQSkZJRgABAQ...",
  "tipoImagen": "image/jpeg",
  "acompanante": "rosa",
  "idioma": "es"
}
```
- `acompanante`: `"rosa"` o `"lucho"`
- `idioma`: `"es"` (y `"qu"` para kichwa si da tiempo)
- ⚠️ El frontend **achica la foto antes de mandarla** (lado más largo ≈ 1600 px, JPEG calidad 0.8). Así pesa menos de ~1,5 MB y no choca con los límites de Lambda (6 MB por petición).

**Lo que responde el backend (todo bien)**
```json
{
  "ok": true,
  "tipoDocumento": "Planilla de luz",
  "saludo": "Ay, mijita, esto es tu planilla de la luz. No te preocupes, es facilito.",
  "resumen": "Es la cuenta de la luz de noviembre. Tienes que pagar 23,40 dólares hasta el 20 de diciembre.",
  "datosClave": [
    { "tipo": "fecha",    "etiqueta": "Pagar hasta",  "valor": "20 de diciembre" },
    { "tipo": "monto",    "etiqueta": "Total a pagar", "valor": "$23,40" },
    { "tipo": "contacto", "etiqueta": "Si tienes dudas llama a", "valor": "1800 123 456" },
    { "tipo": "alerta",   "etiqueta": "Importante",   "valor": "Si pagas tarde te cobran recargo." }
  ],
  "pasos": [
    { "numero": 1, "titulo": "Busca el código", "texto": "Arriba a la derecha hay un número que dice 'Código de cliente'. Ese es el tuyo." },
    { "numero": 2, "titulo": "Ve a pagar",      "texto": "Puedes pagar en el banco, en una tienda de barrio con 'Pago de servicios' o en la app de tu banco." },
    { "numero": 3, "titulo": "Da tu código",    "texto": "Dile al cajero que quieres pagar la luz y dale el código." },
    { "numero": 4, "titulo": "Guarda el papelito", "texto": "Te darán un comprobante. Guárdalo hasta el próximo mes." }
  ],
  "logroSugerido": "pagó su planilla de luz",
  "despedida": "¡Lo hiciste muy bien! Ya sabes que aquí estoy para la próxima."
}
```
- `datosClave[].tipo`: `"fecha" | "monto" | "contacto" | "alerta" | "otro"` (el frontend elige el ícono: 📅 💵 📞 ⚠️ 📌).
- `pasos`: entre 2 y 6 pasos, cada `texto` de máximo ~30 palabras.

**Lo que responde si algo sale mal**
```json
{
  "ok": false,
  "error": "IMAGEN_ILEGIBLE",
  "mensaje": "Uy, no pude leer bien la foto. ¿Probamos otra vez con más luz y sin que se mueva?"
}
```
Códigos de error: `IMAGEN_ILEGIBLE`, `NO_ES_DOCUMENTO`, `IMAGEN_MUY_GRANDE`, `ERROR_INTERNO`. El frontend siempre muestra `mensaje` tal cual (ya viene amable).

### 6.2 `POST /logros`
```json
// envía
{ "texto": "pagó su planilla de luz", "nombre": "Carmen", "acompanante": "rosa" }
// responde
{ "ok": true, "id": "a1b2c3", "fecha": "2026-12-15T15:30:00Z" }
```
- `nombre` es opcional y solo el primer nombre (o "Alguien"). Máximo 20 caracteres.

### 6.3 `GET /logros`
```json
{
  "ok": true,
  "logros": [
    { "id": "a1b2c3", "texto": "pagó su planilla de luz", "nombre": "Carmen", "acompanante": "rosa", "fecha": "2026-12-15T15:30:00Z" }
  ]
}
```
Devuelve los últimos 30, del más nuevo al más viejo.

### 6.4 Cómo trabaja el frontend sin AWS
- Archivo `src/datos/ejemplo-explicacion.json` con la respuesta de ejemplo de arriba.
- Archivo `src/api.js` con 3 funciones: `explicarDocumento()`, `guardarLogro()`, `leerLogros()`.
- Si la variable `VITE_API_URL` está vacía, esas funciones devuelven los datos de ejemplo (con una espera de 2 segundos para simular). Cuando B nos pase la URL, la ponemos en `.env` y listo: **no se cambia nada más**.

---

## 7. Quién hace qué

### 👩‍💻 Persona A: Marina · la experiencia (frontend)

**Base**
- [x] Proyecto Vite + React y pantalla de inicio con 3 botones y A+
- [ ] Crear `src/api.js` y `src/datos/ejemplo-explicacion.json` (sección 6.4)
- [ ] Manejar las pantallas con un estado sencillo (`pantalla` en `useState`); no hace falta React Router
- [ ] Guardar el tamaño de letra y el acompañante elegido en `localStorage`

**Acompañante**
- [ ] Archivo `src/acompanantes.js` con los datos de Tía Rosa y Don Lucho (nombre, imagen, color, frases de saludo/espera/ánimo/celebración)
- [ ] Pantalla "Elige tu acompañante" con 2 tarjetas grandes
- [ ] El acompañante aparece arriba en las demás pantallas (carita + globo de diálogo)

**Foto**
- [ ] `<input type="file" accept="image/*" capture="environment">` para la cámara y otro sin `capture` para subir archivo
- [ ] Vista previa + "¿Se lee bien?"
- [ ] Achicar la imagen con `<canvas>` antes de enviarla (1600 px, JPEG 0.8)
- [ ] Pantalla "Leyendo…" con frases del acompañante que van cambiando

**Explicación y paso a paso**
- [ ] Pantalla de explicación: saludo, resumen y tarjetas de `datosClave` con íconos
- [ ] Paso a paso: un paso por pantalla, "Paso X de N", barra de progreso, Anterior/Siguiente
- [ ] Botón 🔊 con la voz del navegador (`speechSynthesis`, voz `es-ES`/`es-US`, velocidad 0.9)
- [ ] Pantalla de error amable usando `mensaje`

**Muro de logros**
- [ ] Pantalla "¡Lo lograste!" con confeti sencillo (CSS) y la despedida
- [ ] Preguntar "¿Cómo te llamas? (opcional)" y guardar logro
- [ ] Muro con las tarjetitas de logros (`GET /logros`)

**Pulido**
- [ ] Probar en el celular (Chrome Android) y con lector de pantalla (TalkBack o NVDA)
- [ ] Revisar contraste y tamaños; `npm run lint` sin errores

### 🧑‍💻 Persona B: compañero · el cerebro (AWS + IA)

**Cuenta y seguridad**
- [ ] Cuenta AWS lista, proyecto "para-todos", invitar a Marina
- [ ] **Presupuesto de USD 5 con alerta al 50% y 80%** (Clase 2)
- [ ] Elegir una región que tenga Bedrock con Claude (ej. `us-east-1`) y activar el acceso al modelo
- [ ] Usuario/rol con permisos mínimos (solo lo que necesita Lambda)

**Prompt del acompañante** (lo más importante del backend)
- [ ] Escribir el prompt base: "Eres {Tía Rosa / Don Lucho}… explicas documentos a personas mayores o con poca experiencia… lenguaje de 6.º grado… sin juicio… nunca inventes datos que no estén en el documento… si no puedes leer, devuelve IMAGEN_ILEGIBLE… responde SOLO con JSON con esta forma: (sección 6.1)"
- [ ] Personalidad de cada acompañante (Tía Rosa: cariñosa, dice "mijita/mijito"; Don Lucho: calmado, práctico, dice "vamos con calma")
- [ ] Probar el prompt en la consola de Bedrock (playground) con 3 documentos reales: planilla de luz, carta del banco, receta médica
- [ ] Reglas de seguridad en el prompt: no dar consejos médicos o legales más allá del documento; si hay algo urgente (deuda, cita médica), recomendar llamar al número del documento

**Lambda + API**
- [ ] Lambda `explicar`: recibe JSON, arma el mensaje con la imagen + prompt, llama a Bedrock (API `Converse`), valida que la respuesta sea JSON y la devuelve
- [ ] Timeout de Lambda en 30 s y memoria 512 MB
- [ ] API Gateway (HTTP API) con `POST /explicar`, **CORS activado** para el dominio de Amplify y `localhost:5173`
- [ ] Pasarle a Marina la URL para `VITE_API_URL`

**Logros**
- [ ] Tabla DynamoDB `Logros` (clave: `id`), modo bajo demanda
- [ ] Lambda `logros` con `POST /logros` y `GET /logros`
- [ ] Limpiar el texto (máx. 80 caracteres, sin enlaces) antes de guardar

**Publicar**
- [ ] Conectar el repo de GitHub a **Amplify Hosting** (rama `main`), variable `VITE_API_URL` en la configuración de Amplify
- [ ] Probar la URL pública en un celular

**Opcional**
- [ ] Lambda `voz` con Amazon Polly (voz en español, ej. "Lupe" o "Mia") que devuelve audio MP3
- [ ] Prompt en kichwa (`idioma: "qu"`)

---

## 8. Cronograma

> Ajusten los días a las fechas reales del hackathon. La regla de oro: **al final del Día 2 todo debe funcionar de punta a punta, aunque sea feo.** Lo bonito va después.

| Día | Persona A (Marina) | Persona B (compañero) | Juntos |
|---|---|---|---|
| **1** | `api.js` + datos de ejemplo · Elige tu acompañante · Foto y "Leyendo…" | Cuenta, presupuesto, Bedrock activado · Prompt probado en el playground | ☎️ 20 min: leer juntos la sección 6 y acordar el JSON |
| **2** | Explicación · Paso a paso con 🔊 | Lambda `explicar` + API Gateway + CORS | 🔌 **Conectar**: Marina pone la URL real y prueban con un documento |
| **3** | Muro de logros · Pantalla de celebración · pulido de accesibilidad | DynamoDB + Lambda `logros` · Publicar en Amplify | Probar en celulares reales, con alguien que no sea del equipo |
| **4** | Extras (selector de idioma) · arreglar detalles | Extras (Polly, kichwa) · revisar costos | 🎬 Ensayar la demo 3 veces y grabar video de respaldo |

**Reunión diaria de 10 minutos:** ¿qué terminé?, ¿qué hago hoy?, ¿algo me bloquea?

---

## 9. Cómo trabajamos con Git

**Ramas**
- `main`: siempre funciona. Nadie trabaja directo aquí.
- Una rama por tarea, con prefijo de quién la hace:
  - Marina: `front/acompanante`, `front/foto`, `front/paso-a-paso`, `front/muro`
  - Compañero: `back/prompt`, `back/lambda-explicar`, `back/logros`, `back/amplify`

**El ciclo de cada tarea**
```bash
git checkout main
git pull                          # traer lo último
git checkout -b front/acompanante # nueva rama
# ... trabajar ...
git add .
git commit -m "Pantalla para elegir acompañante"
git push -u origin front/acompanante
```
Después, en GitHub: **"Compare & pull request"** → la otra persona le da una mirada rápida → **Merge**.

**Dónde va el código**
```
para-todos/
├── src/            ← Marina (frontend)
├── backend/        ← compañero (código de las Lambdas y el prompt)
│   ├── explicar/
│   ├── logros/
│   └── prompt.md
├── PLAN.md         ← este plan (lo tocamos los dos)
└── README.md
```
Como cada uno trabaja en su carpeta, casi nunca habrá conflictos.

**Reglas**
- PRs pequeños (una pantalla o una función por PR).
- **Nunca subir claves de AWS** ni el archivo `.env` (ya está en `.gitignore`; revisar antes del primer push).
- Si cambias el contrato JSON, primero avisas y actualizas la sección 6 de este archivo.

---

## 10. ¿Cuándo está "terminado"?

Una tarea está terminada cuando:
- [ ] Funciona en el celular, no solo en la compu
- [ ] Se puede usar con letra grande (A+) sin que se rompa
- [ ] Los botones tienen texto claro
- [ ] Los errores se muestran con un mensaje amable
- [ ] Está en `main` por Pull Request

El **proyecto** está listo para presentar cuando:
- [ ] Una persona que no conoce la app sube la foto de un documento real y llega hasta "¡Lo lograste!" sin ayuda
- [ ] La web está publicada con una URL pública de Amplify
- [ ] El gasto en AWS está por debajo del presupuesto
- [ ] El README explica qué es, cómo correrlo y qué servicios de AWS usa
- [ ] Hay un video de la demo de respaldo por si falla el internet

---

## 11. Guion de la demo (3 minutos)

1. **El problema (30 s).** "Ella es Carmen, tiene 63 años. Le llegó esta carta del banco [mostrar la carta] y no entiende qué le piden. Le da vergüenza preguntar otra vez a sus hijos."
2. **Elige a su acompañante (20 s).** Carmen elige a la Tía Rosa. "No es un robot, es alguien que le habla como su familia."
3. **Toma la foto (20 s).** En vivo con el celular. "Estoy leyendo tu documento, dame un momentito…"
4. **La explicación (40 s).** Resumen en 2 frases + tarjetas: fecha límite, monto, a quién llamar. Tocar 🔊 para que se escuche.
5. **Paso a paso (30 s).** Mostrar 2 pasos con Anterior/Siguiente y la letra grande (A+).
6. **El logro (20 s).** "¡Ya lo hice!" → celebración → aparece en el muro: "Hoy Carmen entendió su carta del banco 🌱".
7. **Cómo funciona por dentro (20 s).** Una diapositiva con la arquitectura: React en Amplify → API Gateway → Lambda → Bedrock (Claude); logros en DynamoDB. Foto que no se guarda.
8. **Cierre (10 s).** "Para todos: porque entender un papel no debería depender de tener a alguien al lado." (+ kichwa si llegamos)

**Consejo:** llevar 2 documentos impresos que ya sabemos que funcionan bien, y el video de respaldo.

---

## 12. Extras si da tiempo (en este orden)

1. **Kichwa:** B agrega al prompt "si `idioma` es `qu`, responde en kichwa sencillo (variante de Ecuador)"; A agrega un selector "Español / Kichwa" en el inicio. Pedir a un hablante que revise el texto antes de la demo y decir con honestidad que es una primera versión.
2. **Voz humana con Polly:** reemplazar la voz del navegador por audio de Polly en el botón 🔊.
3. **"Contarlo con mi voz":** dictado con `SpeechRecognition` del navegador para preguntar "¿y esto qué significa?" sobre un paso.
4. **Modo alto contraste:** botón junto al A+.
5. **Compartir por WhatsApp:** botón para mandar el resumen a un familiar.

---

## 13. Riesgos y cómo los evitamos

| Riesgo | Plan B |
|---|---|
| Bedrock tarda en activarse o la región no tiene el modelo | B lo activa el **Día 1** a primera hora; A sigue con datos de ejemplo |
| La IA devuelve texto que no es JSON | El prompt pide solo JSON; Lambda revisa y, si falla, reintenta una vez y si no devuelve `ERROR_INTERNO` |
| La IA inventa datos | Regla en el prompt: "si no está en el documento, no lo digas"; probar con documentos reales |
| La foto pesa mucho | Achicar en el frontend antes de enviar |
| Error de CORS al conectar | Activar CORS en API Gateway con `localhost:5173` y el dominio de Amplify |
| Gastos sorpresa | Presupuesto de USD 5 con alertas; borrar recursos que no se usen |
| Falla el internet en la demo | Video grabado de respaldo |
