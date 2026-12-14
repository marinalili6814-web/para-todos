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
- **Permisos mínimos (IAM).** La Lambda `explicar` solo puede llamar a Bedrock. La Lambda `logros` solo puede leer y escribir su tabla.
- **Gasto controlado.** Un presupuesto en AWS Budgets avisa si el gasto sube.

## Probarlo con curl

Cambia `URL` por la dirección de tu API Gateway:

```bash
URL=https://xxxxxxxx.execute-api.us-east-2.amazonaws.com

curl -X POST $URL/explicar -H "content-type: application/json" \
  -d '{"texto":"me llegó un mensaje del banco que dice que mi cuenta está bloqueada","acompanante":"rosa","idioma":"es"}'

curl $URL/logros
```

## Desplegarlo

El backend se despliega con AWS CDK en Python:

```bash
python -m venv .venv
.venv\Scripts\activate          # en Mac o Linux: source .venv/bin/activate
pip install -r requirements.txt
cdk bootstrap                   # solo la primera vez en la cuenta y región
cdk deploy
```

Al terminar, CDK muestra la URL de la API. Esa URL va en la variable `VITE_API_URL` de la web: en el archivo `.env` para probar en la computadora, y en la configuración de Amplify para la demo en línea.

Antes de desplegar hay que activar el acceso al modelo Claude Sonnet 4.6 en la consola de Amazon Bedrock, en la región `us-east-2`.

## Equipo

Backend y AWS: **Alex**. Frontend: **Marina**.
