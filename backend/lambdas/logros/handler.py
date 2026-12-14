"""Lambda `logros`: el muro de logros. GET /logros y POST /logros.

El muro es público y anónimo, así que NUNCA guardamos tal cual lo que llega:
se limpia, se limita y se rechaza lo que parezca un dato personal.
"""
import base64
import json
import os
import re
import time
import uuid
from datetime import datetime, timezone

import boto3
from boto3.dynamodb.conditions import Key

tabla = boto3.resource("dynamodb").Table(os.environ["TABLA"])

PK = "muro"  # todos los logros comparten partición; la fecha en `sk` los ordena
DIAS_DE_VIDA = 30  # DynamoDB los borra solo pasado este tiempo (campo `expira`)
IDIOMAS = {"es", "en", "pt", "qu", "nah", "yua"}
ACOMPANANTES = {"rosa", "lucho"}

_ETIQUETAS = re.compile(r"<[^>]*>")
_CONTROL = re.compile(r"[\x00-\x08\x0b-\x1f\x7f]")
# Enlaces, correos y secuencias largas de dígitos (teléfonos, cédulas, tarjetas)
_PERSONAL = re.compile(r"(https?://|www\.|@|(?:\d[\s.\-]?){7,})", re.IGNORECASE)


def responder(cuerpo, estado=200):
    return {
        "statusCode": estado,
        "headers": {"Content-Type": "application/json; charset=utf-8"},
        "body": json.dumps(cuerpo, ensure_ascii=False),
    }


def limpiar(valor, maximo):
    if not isinstance(valor, str):
        return ""
    valor = _CONTROL.sub("", _ETIQUETAS.sub("", valor))
    return re.sub(r"\s+", " ", valor).strip()[:maximo]


def leer_cuerpo(evento):
    crudo = evento.get("body") or "{}"
    if evento.get("isBase64Encoded"):
        crudo = base64.b64decode(crudo).decode("utf-8")
    try:
        datos = json.loads(crudo)
    except json.JSONDecodeError:
        return {}
    return datos if isinstance(datos, dict) else {}


def guardar(cuerpo):
    texto = limpiar(cuerpo.get("texto"), 80)
    nombre = limpiar(cuerpo.get("nombre"), 20) or "Alguien"
    if len(texto) < 3 or _PERSONAL.search(texto) or _PERSONAL.search(nombre):
        return responder({"ok": False, "error": "ERROR_LOGRO"})

    ahora = datetime.now(timezone.utc)
    fecha = ahora.strftime("%Y-%m-%dT%H:%M:%SZ")
    id_ = uuid.uuid4().hex[:8]
    tabla.put_item(
        Item={
            "pk": PK,
            "sk": f"{fecha}#{id_}",  # orden por fecha; el id evita choques en el mismo segundo
            "id": id_,
            "texto": texto,
            "nombre": nombre,
            "acompanante": cuerpo.get("acompanante") if cuerpo.get("acompanante") in ACOMPANANTES else "rosa",
            "idioma": cuerpo.get("idioma") if cuerpo.get("idioma") in IDIOMAS else "es",
            "fecha": fecha,
            "expira": int(time.time()) + DIAS_DE_VIDA * 86400,
        }
    )
    return responder({"ok": True, "id": id_, "fecha": fecha})


def listar():
    r = tabla.query(
        KeyConditionExpression=Key("pk").eq(PK),
        ScanIndexForward=False,  # del más nuevo al más viejo
        Limit=30,
    )
    logros = [
        {k: item[k] for k in ("id", "texto", "nombre", "acompanante", "idioma", "fecha") if k in item}
        for item in r.get("Items", [])
    ]
    return responder({"ok": True, "logros": logros})


def lambda_handler(evento, contexto):
    try:
        metodo = evento.get("requestContext", {}).get("http", {}).get("method", "")
        if metodo == "POST":
            return guardar(leer_cuerpo(evento))
        if metodo == "GET":
            return listar()
        return responder({"ok": False, "error": "METODO_NO_PERMITIDO"}, 405)
    except Exception as e:
        print("ERROR no esperado:", repr(e))
        return responder({"ok": False, "error": "ERROR_INTERNO"})
