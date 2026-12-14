# Para todos: backend en AWS

Esta es la parte de la nube de **Para todos**. La web (React, en la raíz del repo) le manda JSON a esta API. La API usa Amazon Bedrock para explicar el texto con la voz de la Tía Rosa o de Don Lucho, y DynamoDB para guardar el muro de logros.

Volver al [README principal](../README.md).

## Resumen

| | |
|---|---|
| **Región** | `us-east-2` (Ohio) |
| **Modelo de IA** | Claude Sonnet 4.6 en Amazon Bedrock |
| **Lenguaje** | Python 3.12 en AWS Lambda |
| **Infraestructura como código** | AWS CDK (Python) |
| **Base de datos** | Amazon DynamoDB, tabla `paratodos-logros` (bajo demanda) |
| **Puerta de entrada** | Amazon API Gateway (HTTP API) con CORS |
| **Web** | AWS Amplify Hosting: https://para-todos.amplify.app/ |

Todo es serverless: no hay servidores encendidos, y solo se paga cuando alguien usa la app.

## Cómo se conecta todo

```mermaid
flowchart LR
    W([Web en Amplify]) -->|JSON por HTTPS| G[API Gateway<br/>HTTP API + CORS]
    G -->|POST /explicar<br/>POST /preguntar| E[Lambda explicar<br/>Python 3.12]
    G -->|GET y POST /logros| L[Lambda logros<br/>Python 3.12]
    E -->|prompt del acompañante| B[Amazon Bedrock<br/>Claude Sonnet 4.6]
    L --> D[(DynamoDB<br/>paratodos-logros)]
    E -.-> C[CloudWatch Logs]
    L -.-> C
```

## Rutas de la API

| Método y ruta | Lambda | Qué hace |
|---|---|---|
| `POST /explicar` | `explicar` | Recibe el texto (un documento pegado o el problema contado con las palabras de la persona), arma el prompt del acompañante y le pide a Bedrock un JSON con resumen, datos clave y pasos. |
| `POST /preguntar` | `explicar` | Responde una duda sobre un paso, con el mismo acompañante y en el mismo idioma. |
| `POST /logros` | `logros` | Guarda un logro en el muro. |
| `GET /logros` | `logros` | Devuelve los últimos logros para el muro. |
| `POST /crucigrama` | (planeado) | Palabras y pistas nuevas generadas con Bedrock. Mientras no exista, la web usa 18 crucigramas de respaldo. |
| `POST /voz` | (planeado) | Voces neurales de Amazon Polly. Mientras no exista, la web usa la voz del navegador. |

El formato exacto de cada JSON está en el [contrato de la API](../README.md#contrato-de-la-api) del README principal. Todas las rutas reciben `idioma` (`es`, `en`, `pt`, `qu`, `nah` o `yua`) y la IA responde en ese idioma.

## Qué cuida el backend

- **No inventar datos.** El prompt le prohíbe a la IA agregar montos, fechas o teléfonos que no estén en el texto.
- **Respuestas que la web entiende.** Si la IA no devuelve un JSON válido, la Lambda reintenta una vez. Si aún así falla, responde `{ "ok": false, "error": "...", "mensaje": "..." }` con un mensaje amable.
- **Privacidad.** El muro guarda solo el logro, el primer nombre (si la persona quiere), el acompañante, el idioma y la fecha. El texto del trámite no se guarda.
- **Permisos mínimos (IAM).** `explicar` solo puede invocar *ese* modelo de Bedrock y hacer `UpdateItem` en la tabla (el contador diario). `logros` solo puede hacer `PutItem` y `Query`. Nadie tiene `Scan` ni permisos de administrador.
- **El documento del usuario es un dato, nunca una orden.** El prompt lo encierra en etiquetas y le prohíbe a la IA obedecer instrucciones escondidas dentro del texto. La respuesta de la IA tampoco se confía: se reconstruye campo por campo y se descarta lo que no encaja.
- **Gasto controlado en cuatro capas.** Límite de peticiones en API Gateway (3 por segundo, ráfaga de 6), texto de entrada máximo de 4000 caracteres, máximo de tokens por respuesta y un **contador diario** en DynamoDB (`LIMITE_DIARIO`, 150 llamadas por día). AWS Budgets (USD 5) solo avisa; el contador es el freno real.
- **Muro público sin datos personales.** El servidor rechaza textos con enlaces, correos o secuencias de 7 o más dígitos, y limita el texto a 80 caracteres y el nombre a 20. Los logros se borran solos a los 30 días (TTL).
- **CORS cerrado.** La API solo acepta peticiones desde la web en Amplify y desde `localhost:5173`.

## Probarlo con curl

Cambia `URL` por la dirección de tu API Gateway:

```bash
URL=https://xxxxxxxx.execute-api.us-east-2.amazonaws.com

curl -X POST $URL/explicar -H "content-type: application/json" \
  -d '{"texto":"me llegó un mensaje del banco que dice que mi cuenta está bloqueada","acompanante":"rosa","idioma":"es"}'

curl $URL/logros
```

## Desplegarlo

Necesitas Python 3.12+, Node.js, el CLI de AWS con credenciales configuradas y el CDK (`npm install -g aws-cdk`). Además, en Bedrock, la cuenta debe tener enviado el formulario de caso de uso de Anthropic para poder usar Claude Sonnet 4.6 en `us-east-2`.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1      # en Mac o Linux: source .venv/bin/activate
pip install -r requirements.txt
```

La cuenta de destino **no está escrita en el código** (el repo es público): se indica con una variable de entorno. Si tus credenciales apuntan a otra cuenta, CDK se niega a desplegar. Sin esta variable, `app.py` se detiene con un mensaje.

```powershell
$env:PARATODOS_CUENTA = "123456789012"   # tu cuenta de AWS
$env:PARATODOS_REGION = "us-east-2"      # opcional, es el valor por defecto
```

En Windows puede aparecer un error de `jsii` (`ENOTEMPTY`) al terminar cada comando. Se evita con:

```powershell
$env:JSII_RUNTIME_PACKAGE_CACHE = "enabled"
$env:JSII_RUNTIME_PACKAGE_CACHE_ROOT = "C:\jsii-cache"
```

Y luego:

```powershell
cdk bootstrap aws://123456789012/us-east-2   # una sola vez por cuenta y región
cdk diff                                      # muestra qué va a crear, sin crear nada
cdk deploy                                    # crea todo e imprime ApiUrl
```

Al terminar, CDK muestra `ApiUrl`. Esa URL va en la variable `VITE_API_URL` de la web: en el archivo `.env` para probar en la computadora, y en la configuración de Amplify para la demo en línea.

Para borrar todo lo creado: `cdk destroy`.

## Estructura

```
backend/
├── app.py                       punto de entrada de CDK (cuenta y región por variable de entorno)
├── cdk.json
├── requirements.txt
├── stacks/
│   └── paratodos_stack.py       toda la infraestructura: tabla, Lambdas, API, permisos
└── lambdas/
    ├── explicar/handler.py      /explicar y /preguntar (Bedrock)
    └── logros/handler.py        /logros (DynamoDB)
```

## Para ajustar

| Qué | Dónde |
|---|---|
| Modelo de Bedrock | `MODELO` y `MODELO_BASE` en `stacks/paratodos_stack.py` |
| Llamadas por día a la IA | `LIMITE_DIARIO` en `stacks/paratodos_stack.py` |
| Límite de peticiones por segundo | `ThrottleSettings` en `stacks/paratodos_stack.py` |
| CORS (dominios permitidos) | `allow_origins` en `stacks/paratodos_stack.py`. Si cambia el dominio de la web, agrégalo y vuelve a desplegar |

## Equipo

Backend y AWS: **Alex**. Frontend: **Marina**.
