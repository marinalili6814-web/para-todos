# Para todos: plan del proyecto

> Hackathon Bootcamp AWS de Código Facilito · **Reto 3: Impacto Social**
> Equipo de 2 personas · Repo: `marinalili6814-web/para-todos`
> **Tiempo: hoy sábado (noche) y mañana domingo.**

Este documento es nuestra guía común. Si algo cambia, lo actualizamos aquí para que los dos veamos siempre lo mismo.

---

## 1. La idea en una frase

**Escribes, pegas o cuentas con tu voz lo que no entiendes de un trámite o documento, y un acompañante cálido te lo explica con palabras sencillas, te guía paso a paso y celebra contigo cuando lo logras.**

### El problema
Muchas personas se quedan trabadas frente a una carta del banco, una planilla de luz, una receta médica o un trámite del gobierno. No es que no puedan: es que el lenguaje es difícil y nadie les explica con paciencia. Les da vergüenza preguntar y terminan dependiendo de otros o dejando el trámite sin hacer.

### Nuestra solución
- **Paso a paso:** la app convierte el texto en pasos cortos, uno por pantalla, con voz.
- **Acompañante con nombre y alma:** no es "un bot", es la *Tía Rosa* o *Don Lucho*, que hablan con cariño, sin juicio y sin prisa.
- **Muro de logros:** cada trámite terminado se celebra ("Hoy alguien pagó su luz sola") para dar confianza.
- **Extra si da tiempo:** explicación en **kichwa** (lengua originaria).

### Por qué tiene impacto (lo que contamos al jurado)
| Barrera | Cómo la atendemos |
|---|---|
| Visual | Letra grande (A+), alto contraste, lectura en voz alta |
| Motriz / no sabe escribir bien | Puede **contarlo con su voz** en vez de escribir |
| Cognitiva | Lenguaje simple, un solo paso por pantalla, nada de palabras técnicas |
| Tecnológica | 2 botones grandes, sin registro ni contraseña, funciona en el celular |
| Lingüística | Español sencillo y, como extra, kichwa |
| Emocional | Un acompañante amable que celebra, en vez de un formulario frío |

---

## 2. ¿Para quién es?

**Usuaria principal: Carmen, 63 años.** Usa WhatsApp, le llegó un mensaje del banco que no entiende y no quiere molestar a sus hijos.

**Otros usuarios:** personas con baja alfabetización digital, personas con baja visión, migrantes que no dominan el lenguaje administrativo, hablantes de kichwa.

---

## 3. Alcance (qué SÍ hacemos y qué NO)

### Sí (lo que tiene que estar el domingo)
1. Pantalla de inicio accesible (ya existe (listo), solo cambian los botones)
2. Elegir acompañante (Tía Rosa o Don Lucho)
3. **Escribir o pegar el texto**, o **contarlo con la voz** (dictado del navegador)
4. Explicación simple: resumen + datos clave (fechas, montos, a quién llamar)
5. Paso a paso con lectura en voz alta (botón "Escuchar")
6. Muro de logros

### Si da tiempo (domingo en la tarde)
- Varios idiomas: el frontend ya está listo (español, inglés, portugués, y en borrador kichwa, náhuatl y maya yucateco). Falta que el prompt responda en el idioma pedido (sección 6.6).

### No
- **Fotos ni archivos** (nada de cámara, subir imágenes ni Textract)
- Cuentas de usuario / login
- Voz con Polly como requisito (usamos la voz del navegador, que es gratis y ya funciona). Polly queda como extra opcional: sección 6.7.
- Guardar el texto que escribe la persona (privacidad: se procesa y se olvida)

---

## 4. Flujo de pantallas

```
[1 Inicio] → [2 Elige tu acompañante] → [3 Cuéntame] → [4 Pensando…] → [5 Explicación] → [6 Paso a paso] → [7 ¡Lo lograste! + Muro]
```

| # | Pantalla | Qué ve la persona |
|---|---|---|
| 1 | **Inicio** | "Hola, estoy aquí para ayudarte ", 2 botones grandes: **Escribir o pegar el texto** y **Contarlo con mi voz**. Botón A+ |
| 2 | **Elige tu acompañante** | Dos tarjetas grandes con ilustración, nombre y una frase. *Tía Rosa: "Tranquila, mijita, lo vemos juntas."* / *Don Lucho: "A ver, vamos con calma, paso por paso."* |
| 3 | **Cuéntame** | Un cuadro de texto grande: "Pega aquí el mensaje o escribe qué tienes que hacer". Si eligió voz: botón de micrófono grande, el texto dictado va apareciendo en el cuadro y se puede corregir. Botón "Explícame" |
| 4 | **Pensando…** | Animación suave + frase del acompañante: "Déjame leerlo con calma, un momentito…" |
| 5 | **Explicación** | Qué es en 2–3 frases. Tarjetas: fechas, montos, a quién llamar, importante. Botón "Escuchar" y botón "Vamos paso a paso" |
| 6 | **Paso a paso** | Un paso por pantalla, "Paso 2 de 4", texto corto, "Escuchar", Anterior / Siguiente. Al final: "¡Ya lo hice!" |
| 7 | **¡Lo lograste!** | Celebración del acompañante, tarjetita de logro y el **muro** con los logros de otras personas (anónimos) |

**Reglas de diseño para todas las pantallas**
- Letra mínima 22 px (con A+ se agranda todo).
- Botones de al menos 56 px de alto, separados.
- Una sola acción principal por pantalla.
- Todo botón con texto, no solo ícono, y con `aria-label`.
- Nunca culpar: en vez de "Error", decir "Uy, no te entendí bien. ¿Me lo cuentas otra vez con otras palabras?"

---

## 5. Arquitectura (simple)

```
 Celular / navegador
 ┌──────────────────────────┐
 │  Web React (Vite)        │   publicada en AWS Amplify
 │  - pantallas             │
 │  - dictado y voz del     │
 │    navegador (gratis)    │
 └────────────┬─────────────┘
              │ HTTPS (fetch, solo texto)
              ▼
 ┌──────────────────────────┐
 │  API Gateway (HTTP API)  │
 └────────────┬─────────────┘
              ▼
 ┌──────────────────────────┐      ┌──────────────────────────┐
 │  Lambda "explicar"       │ ───► │ Amazon Bedrock (Claude)  │
 └──────────────────────────┘      │ con el prompt del        │
 ┌──────────────────────────┐      │ acompañante → JSON       │
 │  Lambda "logros"         │      └──────────────────────────┘
 └────────────┬─────────────┘
              ▼
 ┌──────────────────────────┐
 │  DynamoDB tabla "Logros" │
 └──────────────────────────┘
```

| Servicio | Para qué | Clase |
|---|---|---|
| Amazon Bedrock (Claude) | Entender el texto y explicarlo como el acompañante | Clase 7 |
| AWS Lambda | Nuestro código del backend, sin servidores | Clase 4 |
| API Gateway | La "puerta" HTTPS que llama a Lambda | Clase 4 |
| DynamoDB | Guardar los logros | Clase 5 |
| AWS Amplify | Publicar la web | Clase 6 |
| Budgets / límite de gasto | Que no nos llegue una sorpresa | Clase 2 |

**Voz sin AWS:** el dictado (`SpeechRecognition`) y la lectura (`speechSynthesis`) los hace el propio navegador. Funcionan mejor en **Chrome** (computadora y Android).

**Privacidad:** el texto viaja a Lambda, se manda a Bedrock y **no se guarda**. Los logros no llevan datos del trámite.

---

## 6. El contrato: cómo se hablan el frontend y el backend

Es **lo más importante para no estorbarnos**. Lo acordamos hoy y no se cambia sin avisar. Mientras AWS no esté listo, el frontend usa un archivo de ejemplo con esta misma forma.

### 6.1 `POST /explicar`

**Lo que manda el frontend**
```json
{
  "texto": "Estimado cliente, su planilla de energía eléctrica del período noviembre registra un valor de USD 23,40 con fecha máxima de pago 20/12. Pasada esa fecha se aplicará recargo por mora...",
  "acompanante": "rosa",
  "idioma": "es"
}
```
- `texto`: lo que escribió, pegó o dictó la persona. Entre 10 y 4000 caracteres.
- `acompanante`: `"rosa"` o `"lucho"`
- `idioma`: `"es"`, `"en"`, `"pt"`, `"qu"` (kichwa), `"nah"` (náhuatl) o `"yua"` (maya yucateco). La lista está en la sección 6.6.

**Lo que responde el backend (todo bien)**
```json
{
  "ok": true,
  "tipoDocumento": "Planilla de luz",
  "saludo": "Ay, mijita, esto es tu planilla de la luz. No te preocupes, es facilito.",
  "resumen": "Es la cuenta de la luz de noviembre. Tienes que pagar 23,40 dólares hasta el 20 de diciembre.",
  "datosClave": [
    { "tipo": "fecha",    "etiqueta": "Pagar hasta",   "valor": "20 de diciembre" },
    { "tipo": "monto",    "etiqueta": "Total a pagar", "valor": "$23,40" },
    { "tipo": "alerta",   "etiqueta": "Importante",    "valor": "Si pagas tarde te cobran un recargo." }
  ],
  "pasos": [
    { "numero": 1, "titulo": "Busca tu código", "texto": "En la planilla hay un número que dice 'Código de cliente'. Ese es el tuyo." },
    { "numero": 2, "titulo": "Ve a pagar",      "texto": "Puedes pagar en el banco, en una tienda con 'Pago de servicios' o en la app de tu banco." },
    { "numero": 3, "titulo": "Da tu código",    "texto": "Dile al cajero que quieres pagar la luz y dale el código." },
    { "numero": 4, "titulo": "Guarda el papelito", "texto": "Te darán un comprobante. Guárdalo hasta el próximo mes." }
  ],
  "logroSugerido": "pagó su planilla de luz",
  "despedida": "¡Lo hiciste muy bien! Ya sabes que aquí estoy para la próxima."
}
```
- `datosClave[].tipo`: `"fecha" | "monto" | "contacto" | "alerta" | "otro"` (el frontend pone un ícono de línea según el tipo). Puede venir vacío.
- `pasos`: entre 2 y 6, cada `texto` de máximo ~30 palabras.

**Si algo sale mal**
```json
{
  "ok": false,
  "error": "NO_ENTIENDO",
  "mensaje": "Uy, no te entendí bien. ¿Me lo cuentas otra vez con otras palabras?"
}
```
Códigos: `TEXTO_VACIO`, `TEXTO_MUY_LARGO`, `NO_ENTIENDO`, `ERROR_INTERNO`. El frontend siempre muestra `mensaje` tal cual (ya viene amable).

### 6.2 `POST /logros`
```json
// envía
{ "texto": "pagó su planilla de luz", "nombre": "Carmen", "acompanante": "rosa", "idioma": "es" }
// responde
{ "ok": true, "id": "a1b2c3", "fecha": "2026-12-13T15:30:00Z" }
```
`nombre` es opcional, solo el primer nombre (o "Alguien"), máximo 20 caracteres. `idioma` se guarda tal cual (el muro mezcla idiomas, y está bien).

### 6.3 `GET /logros`
```json
{
  "ok": true,
  "logros": [
    { "id": "a1b2c3", "texto": "pagó su planilla de luz", "nombre": "Carmen", "acompanante": "rosa", "fecha": "2026-12-13T15:30:00Z" }
  ]
}
```
Los últimos 30, del más nuevo al más viejo.

### 6.4 `POST /preguntar` (dudas sobre un paso)
Cuando la persona se queda atrancada en un paso, toca "Tengo una duda con este paso" y escribe o dicta su pregunta.

```json
// envía
{
  "texto": "Estimado cliente, su planilla de energía eléctrica...",
  "paso": { "numero": 1, "titulo": "Busca tu código", "texto": "En la planilla hay un número que dice 'Código de cliente'..." },
  "pregunta": "¿dónde encuentro el código de cliente?",
  "acompanante": "rosa",
  "idioma": "es"
}
// responde (todo bien)
{ "ok": true, "respuesta": "Mira arriba, a la derecha de tu planilla. Hay un número largo que dice 'Código de cliente'. Ese es." }
// responde (algo salió mal)
{ "ok": false, "error": "PREGUNTA_VACIA", "mensaje": "Cuéntame qué parte no entendiste, con tus palabras." }
```
- `pregunta`: entre 3 y 500 caracteres.
- `respuesta`: máximo 3 frases cortas, con la voz del acompañante, **solo con información del texto original y del paso**. Si la respuesta no está en el texto, decirlo con honestidad y sugerir a quién llamar (si aparece un contacto).
- Errores: `PREGUNTA_VACIA`, `PREGUNTA_MUY_LARGA`, `ERROR_INTERNO`.
- Backend: Lambda `preguntar` (o una ruta más en la Lambda `explicar`) con el mismo prompt del acompañante + "responde esta duda sobre este paso". La respuesta es texto, no hace falta JSON complejo.

### 6.5 Cómo trabaja el frontend sin AWS
- `src/datos/ejemplo-explicacion.json` con la respuesta de ejemplo de arriba.
- Un ejemplo por idioma: `ejemplo-explicacion-en.json`, `-pt`, `-qu`, `-nah`, `-yua` (si falta, se usa el de español).
- `src/api.js` con 5 funciones: `explicar(texto, acompanante, idioma)`, `preguntar({ ..., idioma })`, `guardarLogro()`, `leerLogros()` y `crucigrama(tema, idioma)`.
- Si `VITE_API_URL` está vacía, devuelven los datos de ejemplo (con 2 segundos de espera para simular) y los logros se guardan en `localStorage`. Cuando el compañero pase la URL, se pone en `.env` y **no se cambia nada más**.
- **Plan B:** si AWS no llega a tiempo, la demo funciona igual con los datos de ejemplo y el muro en `localStorage`.

### 6.6 Idiomas (para Alex: qué tiene que hacer el prompt)
El frontend ya manda `idioma` en `POST /explicar`, `POST /preguntar` y `POST /logros`. Hoy los valores son:

| `idioma` | Idioma | Notas |
|---|---|---|
| `es` | Español | por defecto |
| `en` | Inglés | |
| `pt` | Portugués | |
| `qu` | Kichwa (Runa Shimi) de Ecuador | Kichwa unificado. Borrador: revisar con un hablante |
| `nah` | Náhuatl (México) | Borrador: revisar con un hablante |
| `yua` | Maya yucateco (México) | Borrador: revisar con un hablante |

**Qué hacer en las Lambdas `explicar` y `preguntar`:**
1. Leer `idioma` del body. Si no viene o no está en la lista, usar `"es"` (no dar error).
2. Tener un mapa en el código, por ejemplo `{ es: "español", en: "inglés (English)", pt: "portugués (português do Brasil)", qu: "kichwa de Ecuador (Kichwa unificado, Runa Shimi)", nah: "náhuatl de México (variante central, escritura moderna)", yua: "maya yucateco (Maayat'aan, alfabeto de 1984)" }`.
3. Agregar al prompt del sistema:
   > Responde SIEMPRE en {nombre del idioma}, con palabras muy sencillas, aunque el texto original esté en otro idioma. Las **claves** del JSON se quedan igual, en español (`tipoDocumento`, `saludo`, `resumen`, `datosClave`, `etiqueta`, `valor`, `pasos`, `titulo`, `texto`, `logroSugerido`, `despedida`); solo traduce los **valores**. Los números, fechas, montos y teléfonos se copian tal como están en el texto. Los nombres propios de instituciones no se traducen.
4. Solo para `qu`, agregar:
   > Escribe en Kichwa unificado de Ecuador, con frases cortas. Si una palabra técnica no tiene una palabra en kichwa (banco, planilla, cédula, código), déjala en español. No mezcles con quechua de Perú o Bolivia.

   Para `nah` y `yua`, lo mismo: frases cortas y las palabras técnicas (banco, recibo, CURP, código) en español. Son idiomas con poco texto en internet, así que el modelo puede equivocarse más: probarlo y, si responde mal, que la Lambda conteste en español y el frontend igual funciona.
5. Los mensajes de error (`mensaje`) también en ese idioma. Si es más fácil, la Lambda puede devolver solo `error` y el frontend ya tiene los mensajes amables en cada idioma (`src/textos.js` → `errores`).
6. Probar en el playground de Bedrock con la planilla de luz en `en` y en `qu` antes de desplegar.

**Agregar un idioma nuevo** (por ejemplo náhuatl `nah` o guaraní `gn`): una línea en `src/idiomas.js`, sus textos en `src/textos.js` (lo que falte sale en español) y una entrada en el mapa de la Lambda. Nada más.

**Voz y micrófono:** usan el navegador. Español, inglés y portugués tienen voz propia. El kichwa, el náhuatl y el maya no tienen voz ni dictado en ningún navegador, así que se leen con la voz en español (de Ecuador para kichwa, de México para náhuatl y maya) y la app lo avisa con una línea en pantalla. Con Amazon Polly pasa lo mismo: no tiene ninguno de los tres.

### 6.7 Voz de cada acompañante (y Amazon Polly, opcional)
**Ya funciona sin AWS:** `src/voz.js` busca en el navegador una voz de **mujer para Tía Rosa** y una de **hombre para Don Lucho**, en el idioma elegido. Prefiere las voces "Natural" de Edge (por ejemplo Dalia y Jorge en México, Andrea y Luis en Ecuador). Si el navegador no tiene voz de ese género (pasa en Chrome, que solo trae voces de Google de mujer), usa la que haya con el tono cambiado: más agudo para Rosa y más grave para Lucho.

**Extra con Polly (si a Alex le da tiempo, suma puntos en "uso de AWS"):**
1. Lambda `voz` + ruta `POST /voz` en el mismo API Gateway.
   ```json
   // envía
   { "texto": "Mijita, ¿quieres que te lea todo en voz alta?", "acompanante": "rosa", "idioma": "es" }
   // responde
   { "ok": true, "audio": "<mp3 en base64>" }
   ```
2. La Lambda llama a `SynthesizeSpeech` con `Engine: "neural"`, `OutputFormat: "mp3"` y esta voz:

   | `idioma` | Tía Rosa | Don Lucho |
   |---|---|---|
   | `es`, `qu` | `Lupe` (es-US) | `Pedro` (es-US) |
   | `nah`, `yua` | `Mia` (es-MX) | `Andres` (es-MX) |
   | `en` | `Joanna` (en-US) | `Matthew` (en-US) |
   | `pt` | `Camila` (pt-BR) | `Thiago` (pt-BR) |

   Si el idioma no está en la tabla, usar la fila de `es`. Máximo 3000 caracteres por llamada.
3. Permiso IAM de la Lambda: `polly:SynthesizeSpeech`.
4. En el `.env` (y en Amplify) poner `VITE_VOZ_POLLY=si`. Sin esa línea, el frontend sigue con la voz del navegador.
5. Si Polly falla o tarda, el frontend usa la voz del navegador solo, sin mostrar error.

### 6.8 `POST /crucigrama` (sección "Para despejarte", opcional)
Un crucigrama cortito para relajarse, desde el inicio o desde el muro. **Ya funciona sin AWS** con 18 crucigramas de respaldo (`src/datos/crucigramas.js`). Con la IA, cada vez sale uno distinto.

```json
// envía
{ "tema": "comida", "idioma": "es" }
// responde
{
  "ok": true,
  "titulo": "En la cocina",
  "palabras": [
    { "palabra": "arroz", "pista": "Grano blanco que acompaña casi todo" },
    { "palabra": "queso", "pista": "Se hace con leche" }
  ]
}
```
- `tema`: `comida`, `animales`, `refranes`, `tramites` o `sorpresa` (la IA elige).
- Pedir **8 palabras** (el frontend usa 6 y descarta las que no cruzan): palabras comunes, de 3 a 9 letras, **una sola palabra sin espacios**, sin nombres propios. Pistas de una línea, muy fáciles, sin juicio. En refranes: la pista es el refrán con `___` donde va la palabra.
- Responder en el `idioma` pedido (igual que 6.6).
- El **frontend acomoda las palabras** en la grilla; la Lambda solo manda la lista. Si responde mal o con menos de 4 palabras, el frontend usa uno de respaldo sin mostrar error.
- **Caché en DynamoDB:** tabla `Crucigramas` (clave `tema#idioma`, orden `id`). Cada crucigrama nuevo se guarda; si ya hay 20 de ese tema e idioma, devolver uno guardado al azar en vez de llamar a Bedrock (más rápido y más barato).

---

## 7. Quién hace qué

### ‍Persona A: Marina · la experiencia (frontend)

- [x] ~~Proyecto Vite + React y pantalla de inicio con A+~~
- [x] ~~Cambiar los botones del inicio a Escribir o pegar / Contarlo con mi voz~~ (cambió: un solo botón "Empezar"; el micrófono está en "Cuéntame")
- [x] ~~`src/api.js` + `src/datos/ejemplo-explicacion.json` (sección 6.4)~~
- [x] ~~Manejar las pantallas con un estado sencillo (`pantalla` en `useState`), sin React Router~~
- [x] ~~`src/acompanantes.js`: Tía Rosa y Don Lucho (nombre, emoji o imagen, color, frases de saludo/espera/ánimo/celebración)~~
- [x] ~~Pantalla "Elige tu acompañante"; el acompañante aparece arriba en las demás pantallas (carita + globo)~~
- [x] ~~Pantalla "Cuéntame": cuadro de texto grande + botón de micrófono que dicta con `SpeechRecognition` (`lang = 'es-EC'`)~~
- [x] ~~Pantalla "Pensando…" con frases del acompañante~~
- [x] ~~Explicación: saludo, resumen y tarjetas de `datosClave`~~
- [x] ~~Paso a paso: un paso por pantalla, "Paso X de N", barra de progreso, Anterior/Siguiente, "Escuchar" con `speechSynthesis` (velocidad 0.9)~~
- [x] ~~Pantalla de error amable usando `mensaje`~~
- [x] ~~"¡Lo lograste!" + nombre opcional + muro de logros~~
- [ ] Probar en un celular de verdad con Chrome y con letra grande (ya se probó en simulador de celular)

**Además ya está hecho (no estaba en el plan):**
- [x] ~~Mini tutorial animado la primera vez (idioma, voz, letra, mano) y letra A– / A+ con 5 tamaños~~
- [x] ~~Mano que sigue al mouse (solo en computadora), con botón para quitarla~~
- [x] ~~Pregunta "¿quieres que te lea en voz alta?" y botón Voz sí/no~~
- [x] ~~"Tengo una duda con este paso" (sección 6.4, modo sin AWS listo)~~
- [x] ~~Muro de logros con post-its de colores y pasto~~
- [x] ~~Idiomas: español, inglés, portugués, kichwa, náhuatl y maya (sección 6.6)~~
- [x] ~~Voz de mujer para Tía Rosa y de hombre para Don Lucho (sección 6.7)~~
- [x] ~~Crucigrama "Para despejarte" con 18 de respaldo (sección 6.8)~~
- [x] ~~Inicio con tarjetas del muro y del crucigrama, dividido por colores~~
- [x] ~~README en español con diagrama de arquitectura y capturas~~

### ‍Persona B: Alex · el cerebro (AWS + IA)

**Lista completa de lo que hace Alex, en orden de prioridad.** Lo de arriba es lo que tiene que estar sí o sí; lo de abajo suma puntos si da tiempo. El frontend ya está listo para todo: solo hay que poner las URLs en el `.env` (sección 6.5) y nada más se cambia.

**Prioridad 1 · Sin esto no hay demo con IA**
- [x] ~~1. Cuenta AWS, **presupuesto de USD 5 con alertas** (AWS Budgets) y región con Bedrock (ej. `us-east-1`).~~ (Budgets USD 5; región `us-east-2`)
- [x] ~~2. **Bedrock:** activar el acceso al modelo (Claude; si la cuenta nueva no lo da, plan B Amazon Nova Lite) y probar el prompt en el playground con 3 textos reales (planilla de luz, mensaje del banco, receta médica).~~ (ya responde desde la Lambda)
  - "Eres {Tía Rosa / Don Lucho}… explicas trámites a personas mayores o con poca experiencia… lenguaje muy sencillo… sin juicio… **nunca inventes datos que no estén en el texto**… si el texto no se entiende devuelve `NO_ENTIENDO`… responde SOLO con JSON con esta forma: (sección 6.1)"
  - Tía Rosa: cariñosa, dice "mijita/mijito". Don Lucho: calmado y práctico, dice "vamos con calma".
  - No dar consejos médicos o legales más allá del texto; si es algo urgente, recomendar llamar al número que aparezca.
- [x] ~~3. **Lambda `explicar` + `POST /explicar`** (sección 6.1): valida el texto (10 a 4000 caracteres), llama a Bedrock (API `Converse`), revisa que la respuesta sea JSON (si no, reintenta una vez) y la devuelve. Timeout 30 s.~~ (probado el 13 dic: responde bien con un texto real)
- [x] ~~4. **API Gateway (HTTP API)** con **CORS** para `http://localhost:5173` y el dominio de Amplify. Pasarle a Marina la URL para `VITE_API_URL`.~~ (URL en us-east-2, CORS bien)
- [x] ~~5. **Probar juntos** con la URL real: el recorrido completo de punta a punta.~~ (el prompt ya acepta que la persona cuente su problema con sus palabras)

**Prioridad 2 · Completa la experiencia**
- [x] ~~6. **Lambda `preguntar` + `POST /preguntar`** (sección 6.4): responde dudas sobre un paso, máximo 3 frases, solo con lo que dice el texto.~~ (probado: responde bien)
- [x] ~~7. **Tabla DynamoDB `Logros`** (clave `id`, bajo demanda) + **Lambda `logros`** con `POST /logros` y `GET /logros` (secciones 6.2 y 6.3).~~ (tabla `paratodos-logros`; el muro en línea ya muestra logros guardados desde la app)
- [x] ~~8. **Amplify Hosting:** publicar desde el repo (rama `main`) con la variable `VITE_API_URL`. Pasar el enlace para el README y la entrega.~~ (https://para-todos.amplify.app/)
- [x] ~~9. **Idiomas en el prompt** (sección 6.6): leer `idioma` (`es`, `en`, `pt`, `qu`, `nah`, `yua`) y responder en ese idioma con las mismas claves del JSON.~~ (probado en inglés)

**Prioridad 3 · Extras que suman en "uso de AWS"**
- [ ] 10. **Amazon Polly** (sección 6.7): Lambda `voz` + `POST /voz`, voz de mujer para Tía Rosa y de hombre para Don Lucho. Luego `VITE_VOZ_POLLY=si`.
- [ ] 11. **Crucigramas con IA** (sección 6.8): Lambda `crucigrama` + `POST /crucigrama`, Bedrock inventa palabras y pistas; guardar en DynamoDB (tabla `Crucigramas`) para reusar.

**Prioridad 4 · Para el README, el video y la entrega (antes del lunes 14, 23:59 UTC-6)**
- [x] ~~12. Pasarle a Marina: región, **modelo exacto** de Bedrock, nombres de las Lambdas, enlace de Amplify y **capturas de la consola** (Lambda, API Gateway, DynamoDB, Bedrock, Budgets). Van en los `_PENDIENTE_` del README.~~ (datos ya en el README; las capturas de la consola son opcionales y pueden ir en `docs/capturas` o mostrarse en el video)
- [x] ~~13. Revisar que el diagrama de arquitectura del README coincida con lo desplegado.~~ (también hay diagrama en `backend/README.md`)
- [ ] 14. En el video, explicar 1 minuto cómo usamos AWS (es el 35 % de la nota).
- [x] ~~15. Seguridad mínima: roles IAM con solo los permisos necesarios (`bedrock:InvokeModel`, `dynamodb:PutItem/Query/Scan`, `polly:SynthesizeSpeech`), sin llaves en el código, y `.env` fuera del repo.~~ (más estricto: sin `Scan`, límite de peticiones y contador diario; ver `backend/README.md`)

---

## 8. Cronograma: hoy y mañana

> Regla de oro: **el domingo a las 2 p.m. todo debe funcionar de punta a punta, aunque sea feo.** Lo bonito va después.

### Hoy, sábado en la noche
| Marina | Compañero |
|---|---|
| Botones del inicio, `api.js` con datos de ejemplo | Cuenta, presupuesto y Bedrock activado |
| Elige tu acompañante | Prompt probado en el playground con 3 textos |
| Pantalla "Cuéntame" con texto y dictado | Lambda `explicar` (si alcanza) |

**Antes de dormir (10 min juntos):** leer la sección 6 y confirmar el JSON. Subir todo a `main`.

### Mañana, domingo
| Hora (aprox.) | Marina | Compañero |
|---|---|---|
| 9:00 – 12:00 | "Pensando…", Explicación, Paso a paso con botón "Escuchar" | Lambda `explicar` + API Gateway + CORS |
| 12:00 – 14:00 | **Conectar juntos**: poner la URL real y probar con textos reales | |
| 14:00 – 17:00 | "¡Lo lograste!" + muro de logros, pulir accesibilidad | DynamoDB + Lambda `logros` · Publicar en Amplify |
| 17:00 – 18:00 | Hecho: selector de idioma (es, en, pt, kichwa, náhuatl, maya) | Extra: prompt multilingüe (6.6) |
| 18:00 → | Probar en celulares, ensayar la demo 3 veces, grabar video de respaldo, README | |

Si a las 14:00 AWS todavía no responde, **no pelear con eso**: la demo va con datos de ejemplo y se explica la arquitectura con un dibujo.

---

## 9. Cómo trabajamos con Git

Con tan poco tiempo, lo más simple:
- Cada uno trabaja **en su propia carpeta** para no chocar:
  ```
  para-todos/
  ├── src/        ← Marina (frontend)
  ├── backend/    ← compañero (Lambdas y prompt.md)
  └── PLAN.md
  ```
- Ramas cortas: `front/...` y `back/...`, y se juntan con un Pull Request rápido (la otra persona solo mira y da Merge). Si están muy apurados, pueden subir directo a `main` **siempre que hagan `git pull` antes**.

```bash
git pull                     # siempre primero
git add .
git commit -m "Pantalla del paso a paso"
git push
```

- **Nunca subir claves de AWS** ni el archivo `.env`.
- Si alguien cambia el JSON, avisa primero y actualiza la sección 6.

---

## 10. ¿Cuándo está "terminado"?

- [ ] Una persona que no conoce la app pega o dicta un texto real y llega hasta "¡Lo lograste!" sin ayuda
- [ ] Funciona en el celular y con letra grande (A+)
- [x] ~~Los errores se muestran con un mensaje amable~~
- [x] ~~La web está publicada (Amplify)~~ (https://para-todos.amplify.app/, conectada a AWS)
- [x] ~~El README explica qué es, cómo correrlo y qué servicios de AWS usa~~ (solo falta el enlace del video)
- [x] ~~El código del backend está en el repo (`backend/`, con AWS CDK)~~
- [ ] Hay un video de la demo de respaldo

---

## 11. Guion de la demo (3 minutos)

1. **El problema (30 s).** "Ella es Carmen, tiene 63 años. Le llegó este mensaje del banco y no entiende qué le piden. Le da vergüenza preguntar otra vez a sus hijos."
2. **Elige a su acompañante (20 s).** Carmen elige a la Tía Rosa. "No es un robot, le habla como su familia."
3. **Lo cuenta con su voz (30 s).** Tocar "Contarlo con mi voz" y decir: "Me llegó un mensaje del banco que dice que mi tarjeta tiene un saldo vencido y no sé qué hacer." (o pegar el mensaje)
4. **La explicación (40 s).** Resumen en 2 frases + tarjetas: fecha, monto, a quién llamar. Tocar "Escuchar" para que se escuche.
5. **Paso a paso (30 s).** Mostrar 2 pasos con Anterior/Siguiente y la letra grande (A+).
6. **El logro (20 s).** "¡Ya lo hice!" → celebración → aparece en el muro "Hoy Carmen entendió su mensaje del banco".
7. **Por dentro (20 s).** React en Amplify → API Gateway → Lambda → Bedrock (Claude); logros en DynamoDB; el texto no se guarda.
8. **Cierre (10 s).** "Para todos: porque entender un trámite no debería depender de tener a alguien al lado."

**Consejo:** tener 2 textos ya probados copiados para pegarlos, por si el micrófono falla en el lugar de la demo.

---

## 12. Riesgos y plan B

| Riesgo | Plan B |
|---|---|
| Bedrock tarda en activarse | Se activa **hoy** primero; Marina sigue con datos de ejemplo |
| La IA devuelve texto que no es JSON | El prompt pide solo JSON; Lambda reintenta una vez y si no, `ERROR_INTERNO` |
| La IA inventa datos | Regla en el prompt "si no está en el texto, no lo digas"; probar con textos reales |
| El dictado no funciona (navegador o micrófono) | Siempre se puede escribir o pegar; usar Chrome |
| Error de CORS al conectar | CORS en API Gateway con `localhost:5173` y el dominio de Amplify |
| No llegamos con AWS | Demo con datos de ejemplo + muro en `localStorage` |
| Falla el internet en la demo | Video grabado de respaldo |

---

**Regla de estilo:** la app no usa emojis. Para lo visual usamos íconos de línea simples (`src/iconos.jsx`) o solo texto.
