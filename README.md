# Para todos

**Entender un trámite no debería depender de tener a alguien al lado.**

Para todos es una web donde una persona **escribe, pega o dicta** el texto de un trámite que no entiende (un mensaje del banco, una planilla de luz, las indicaciones de una receta). Un acompañante con nombre y alma, la **Tía Rosa** o **Don Lucho**, se lo explica con palabras sencillas, la guía **paso a paso con voz** y celebra con ella cuando lo logra.

> Proyecto para el **Hackathon AWS desde Cero** de Código Facilito · **Reto 3: Impacto Social**

| | |
|---|---|
| **Demo en línea** | https://para-todos.amplify.app/ |
| **Video (máx. 5 min)** | https://youtu.be/HfZoA3H6WWE |
| **Repositorio** | https://github.com/marinalili6814-web/para-todos |

![Pantalla de inicio](docs/capturas/inicio.png)

---

## El problema

Muchas personas **no pueden completar solas un trámite** porque el texto usa un lenguaje técnico, legal o bancario, la letra es pequeña y **nadie les explica con paciencia**. Les da vergüenza volver a preguntar, pagan tarde, dependen de sus hijos o vecinos, o dejan el trámite sin hacer.

No es que la persona "no pueda". Es que el texto no fue escrito para ella. Para todos no intenta enseñarle tecnología: **le traduce el trámite a su manera de hablar y la acompaña hasta terminar**.

### A quién ayuda

| Barrera | Cómo la atiende Para todos |
|---|---|
| Cognitiva o de lectura | Resumen en 2 frases, un paso por pantalla, sin palabras técnicas |
| Visual | Letra que se agranda y achica (A– / A+), buen contraste y todo se puede escuchar |
| Motriz o de escritura | Puede contarlo con su voz en vez de escribir |
| Tecnológica | Sin registro ni contraseña; un solo botón para empezar |
| Emocional | Un acompañante amable que nunca culpa y celebra cada logro |
| Lingüística | Español, inglés, portugués y tres lenguas originarias: kichwa (Ecuador), náhuatl y maya yucateco (México). Se agregan más con una línea |

---

## Qué hace

1. **Inicio** con un solo botón grande: *Empezar*.
2. **Mini tutorial animado** (solo la primera vez): muestra en grande los botones de idioma, voz, tamaño de letra y mano, explica cada uno y los lleva volando a su lugar arriba.
3. **Elige tu acompañante**: Tía Rosa (cariñosa) o Don Lucho (calmado y práctico).
4. **¿Quieres que te lea en voz alta?**: se pregunta una vez y se recuerda. Se puede cambiar en cualquier momento con el botón *Voz*.
5. **Cuéntame**: un cuadro grande para escribir o pegar, y un botón para **dictar con el micrófono**.
6. **Explicación**: saludo del acompañante, qué es el documento, un resumen y tarjetas con los **datos clave** (fecha límite, monto, a quién llamar, lo importante).
7. **Paso a paso**: un paso por pantalla, "paso 2 de 4", barra de avance, *Anterior / Siguiente / Escuchar* y una lista con números romanos para saltar a cualquier paso.
8. **¡Lo lograste!**: celebración y un post-it con el logro ("Hoy, Carmen pagó su planilla de luz"). El nombre es opcional.
9. **Muro de logros**: post-its de personas que lo lograron, para dar confianza a la próxima persona. Sin datos personales.
10. **Para despejarte**: un crucigrama cortito con palabras fáciles (comida, animales, refranes, trámites), casillas grandes, botón *Dame una pista* y felicitación del acompañante. La IA inventa uno nuevo cada vez; sin conexión usa crucigramas guardados.

| Explicación | Paso a paso | Muro de logros |
|---|---|---|
| ![Explicación](docs/capturas/explicacion.png) | ![Paso a paso](docs/capturas/paso-a-paso.png) | ![Muro de logros](docs/capturas/muro.png) |

### Accesibilidad

- **Idioma**: selector arriba (español, inglés, portugués, kichwa, náhuatl y maya). La primera vez usa el idioma del navegador y luego lo recuerda. Toda la interfaz, la voz, el micrófono y la respuesta de la IA cambian de idioma.
- **Voz**: lectura en voz alta y dictado con las APIs del navegador (`speechSynthesis` y `SpeechRecognition`). Funciona mejor en Edge y Chrome. Tía Rosa habla con voz de mujer y Don Lucho con voz de hombre (si el navegador no tiene ese tipo de voz, se cambia el tono). En kichwa, náhuatl y maya no existe voz en los navegadores: se usa la voz en español y la app lo dice con honestidad. Las traducciones a lenguas originarias son borradores que deben revisar hablantes nativos.
- **Letra**: 5 tamaños con A– y A+, y todo el diseño crece con la letra.
- **Mano que sigue al mouse** (solo en computadora): señala con claridad lo que vas a tocar. No bloquea clics, se esconde al usar el teclado y se puede quitar.
- **Teclado y lector de pantalla**: botones con texto y `aria-label`, foco visible, tutorial como diálogo accesible (Esc para saltar).
- **Respeta "reducir movimiento"** del sistema operativo: sin animaciones.
- **Mensajes amables**: nunca dice "Error". Por ejemplo: *"Cuéntame un poquito más, así te puedo ayudar mejor."*
- **Privacidad**: el texto de la persona se procesa y **no se guarda**. Los logros no llevan datos del trámite.

---

## Arquitectura en AWS

Todo es **serverless**: no hay servidores que prender ni apagar, y se paga solo cuando alguien usa la app.

```mermaid
flowchart LR
    U([Persona<br/>celular o compu<br/>voz del navegador])
    subgraph AWS["Nube de AWS"]
      AMP[AWS Amplify Hosting<br/>web React + Vite<br/>subida manual]
      APIGW[Amazon API Gateway<br/>HTTP API + CORS]
      LEX[AWS Lambda<br/>explicar<br/>POST /explicar<br/>POST /preguntar]
      LLO[AWS Lambda<br/>logros<br/>GET y POST /logros]
      BR[Amazon Bedrock<br/>Claude Sonnet 4.6<br/>prompt del acompañante]
      DDB[(Amazon DynamoDB<br/>tabla paratodos-logros)]
      POL[Amazon Polly<br/>voz natural<br/>opcional]
      CW[Amazon CloudWatch<br/>logs]
      BUD[AWS Budgets<br/>alerta de gasto]
    end
    U -->|1 abre la web| AMP
    U -->|2 fetch JSON| APIGW
    APIGW -->|3| LEX
    APIGW --> LLO
    LEX -->|4 Converse| BR
    LLO -->|5| DDB
    LEX -.-> POL
    LEX --> CW
    LLO --> CW
```

*Línea punteada = opcional.*

### Cómo usamos AWS

| Servicio | Para qué lo usamos |
|---|---|
| **AWS Amplify Hosting** | Publica la web React (build de Vite subido a mano a Amplify Hosting), con su dominio para-todos.amplify.app y HTTPS. |
| **Amazon API Gateway** (HTTP API) | La puerta HTTPS de la app. Recibe el JSON del navegador y llama a la Lambda que corresponde. CORS solo para el dominio de Amplify y `localhost`. |
| **AWS Lambda** `explicar` | Atiende `POST /explicar` y `POST /preguntar`. Revisa el texto, arma el prompt del acompañante elegido, llama a Bedrock y devuelve un JSON con resumen, datos clave y pasos. Si la IA no responde en JSON válido, reintenta una vez. |
| **Amazon Bedrock** (Claude Sonnet 4.6) | La IA generativa que entiende el texto y lo explica con la personalidad de la Tía Rosa o Don Lucho. El prompt le prohíbe inventar datos que no están en el texto. |
| **AWS Lambda** `logros` | Guarda un logro (`POST`) y devuelve los últimos 30 (`GET`). |
| **Amazon DynamoDB** | Tabla `paratodos-logros`, en modo bajo demanda. Guarda solo el logro, el primer nombre (opcional), el acompañante y la fecha. |
| **Amazon CloudWatch** | Logs de las Lambdas para revisar errores. |
| **AWS IAM** | Roles con permisos mínimos: cada Lambda solo puede hacer lo que necesita. |
| **AWS Budgets** | Presupuesto con alerta para que el gasto no se pase. |
| **AWS Lambda** `crucigrama` (planeado) | Pide a Bedrock palabras y pistas nuevas para el crucigrama y las guarda en DynamoDB (tabla `Crucigramas`) para reusarlas. |
| **Amazon Polly** (planeado) | Voz neural más natural: Tía Rosa con voz de mujer (Lupe, Mia, Joanna, Camila) y Don Lucho con voz de hombre (Pedro, Andrés, Matthew, Thiago). |

> **Desplegado en la región `us-east-2` (Ohio)** con AWS CDK (Python). Modelo de Bedrock: **Claude Sonnet 4.6**. Las filas marcadas como *planeado* todavía no existen en AWS: la app ya está lista para usarlas y mientras tanto usa crucigramas de respaldo y la voz del navegador.
>
> Detalle del backend (rutas, permisos, cómo probarlo y desplegarlo con CDK): [backend/README.md](backend/README.md).

### Estado

| Parte | Estado |
|---|---|
| Frontend completo (todas las pantallas, voz, accesibilidad) | Listo |
| Funciona sin AWS con datos de ejemplo | Listo |
| Lambda `explicar` (explicar y preguntar) + Bedrock + API Gateway | Listo |
| DynamoDB (`paratodos-logros`) + Lambda `logros` | Listo |
| Publicación en Amplify | Listo |
| Crucigrama con Bedrock y voces de Polly | Planeado |

---

## Contrato de la API

El frontend y el backend se hablan con JSON. Todo pasa por `src/api.js`.

**`POST /explicar`**

```json
{ "texto": "Estimado cliente, su planilla...", "acompanante": "rosa", "idioma": "es" }
```

Respuesta:

```json
{
  "ok": true,
  "tipoDocumento": "Planilla de luz",
  "saludo": "Tranquila, esto es tu planilla de la luz.",
  "resumen": "Tienes que pagar 23,40 dólares hasta el 20 de diciembre.",
  "datosClave": [{ "tipo": "fecha", "etiqueta": "Pagar hasta", "valor": "20 de diciembre" }],
  "pasos": [{ "numero": 1, "titulo": "Busca tu código", "texto": "..." }],
  "logroSugerido": "pagó su planilla de luz",
  "despedida": "¡Lo hiciste muy bien!"
}
```

- `acompanante`: `rosa` o `lucho`.
- `idioma`: `es`, `en`, `pt`, `qu` (kichwa), `nah` (náhuatl) o `yua` (maya yucateco). La IA responde en ese idioma con las mismas claves del JSON. Detalle del prompt en [PLAN.md](PLAN.md), sección 6.6.
- `datosClave[].tipo`: `fecha`, `monto`, `contacto`, `alerta` u `otro`.
- `pasos`: de 2 a 6.
- Si algo sale mal: `{ "ok": false, "error": "NO_ENTIENDO", "mensaje": "Uy, no te entendí bien..." }`. Errores posibles: `TEXTO_VACIO`, `TEXTO_MUY_LARGO`, `NO_ENTIENDO`, `ERROR_INTERNO`.

**`POST /preguntar`** envía `{ "texto", "paso", "pregunta", "acompanante", "idioma" }` y responde `{ "ok": true, "respuesta": "..." }`.

**`POST /logros`** envía `{ "texto", "nombre", "acompanante", "idioma" }` y responde `{ "ok", "id", "fecha" }`.

**`GET /logros`** responde `{ "ok": true, "logros": [ ... ] }` con los últimos 30.

**`POST /crucigrama`** envía `{ "tema", "idioma" }` y responde `{ "ok": true, "titulo", "palabras": [{ "palabra", "pista" }] }`. La web acomoda las palabras en la grilla.

El detalle completo está en [PLAN.md](PLAN.md), sección 6.

---

## Cómo correrlo en tu computadora

Necesitas [Node.js](https://nodejs.org) 20.19 o más nuevo.

```bash
git clone https://github.com/marinalili6814-web/para-todos.git
cd para-todos
npm install
npm run dev
```

Abre http://localhost:5173 en Chrome.

**Sin AWS:** si no configuras nada, la app usa una respuesta de ejemplo (`src/datos/ejemplo-explicacion.json`) y guarda los logros en el navegador. Así se puede probar todo el recorrido.

**Con AWS:** crea un archivo `.env` en la raíz del proyecto con la URL de API Gateway y vuelve a correr `npm run dev`:

```bash
VITE_API_URL=https://xxxxxxxx.execute-api.us-east-2.amazonaws.com
# opcional: voces de Amazon Polly (necesita la ruta POST /voz)
VITE_VOZ_POLLY=si
```

El archivo `.env` está en `.gitignore`, así que no se sube a GitHub. En Amplify, la misma variable se pone en la configuración del proyecto.

Otros comandos: `npm run build` (versión para publicar) y `npm run lint` (revisar el código).

---

## Tecnologías

- **Frontend**: React 19 + Vite, CSS propio (sin librerías de componentes), letras Fredoka, Lora y Caveat.
- **Voz**: Web Speech API del navegador.
- **Backend**: Python 3.12 en AWS Lambda, Amazon API Gateway, Amazon Bedrock (Claude Sonnet 4.6), Amazon DynamoDB.
- **Infraestructura como código**: AWS CDK (Python).
- **Publicación**: AWS Amplify Hosting.
- **Ilustraciones**: personajes de [Open Peeps](https://www.openpeeps.com/) (licencia CC0); dibujitos e íconos hechos a mano en SVG.

### Estructura

```
src/
├── App.jsx              pantallas y estado general
├── api.js               conexión con AWS (o datos de ejemplo)
├── voz.js               leer en voz alta y dictado
├── acompanantes.js      Tía Rosa y Don Lucho: dibujo y colores
├── idiomas.js           lista de idiomas (agregar uno = una línea)
├── textos.js            todos los textos y frases, por idioma
├── idioma.js            comparte el idioma con todas las pantallas
├── Tutorial.jsx         mini tutorial animado
├── Controles.jsx        botones de idioma, voz, letra y mano
├── ManoCursor.jsx       mano que sigue al mouse
├── dibujos.jsx          notas a mano, flechas y dibujitos
├── iconos.jsx           íconos de línea
├── crucigrama/          acomoda las palabras en la grilla
├── datos/               respuestas de ejemplo y crucigramas de respaldo
└── pantallas/           Inicio, Elegir acompañante, Cuéntame,
                         Pensando, Explicación, Paso a paso,
                         Celebración, Muro y Crucigrama
```

---

## Lo que sigue

- **Modo ayudante**: un funcionario o voluntario carga la guía oficial de un trámite una vez y comparte un código; la IA explica solo con esa información.
- **Revisión del kichwa, náhuatl y maya** con hablantes nativos, y más lenguas originarias (guaraní, quechua sureño, aimara).
- **Amazon Bedrock Guardrails** para filtrar datos personales.
- **Amazon Cognito** para el acceso de los ayudantes.
- **Leer fotos de documentos**: tomar o subir una foto del papel desde el celular o la compu, y sacar el texto con Amazon Textract o con la visión de Bedrock.
- **Crucigramas generados con IA** (Bedrock, `POST /crucigrama`) y **voces neuronales de Amazon Polly** para la Tía Rosa y Don Lucho (`POST /voz`). La web ya está lista para usarlos.

---

## Equipo

| Persona | Rol |
|---|---|
| **Marina** | Experiencia y frontend: diseño, pantallas, accesibilidad y voz |
| **Alex** | Backend en AWS: Bedrock, Lambda, API Gateway, DynamoDB y Amplify |

Hecho con cariño para el Hackathon AWS desde Cero de Código Facilito, diciembre de 2026.
