#!/usr/bin/env python3
import os

import aws_cdk as cdk

from stacks.paratodos_stack import ParaTodosStack

# El número de cuenta NO va escrito en el código (el repo es público): lo pones tú
# en tu terminal antes de desplegar. Así, si tus credenciales apuntan por error a
# otra cuenta, `cdk deploy` se niega en vez de crear recursos donde no debe.
#   PowerShell:  $env:PARATODOS_CUENTA = "123456789012"
cuenta = os.environ.get("PARATODOS_CUENTA")
if not cuenta:
    raise SystemExit(
        "Falta la variable PARATODOS_CUENTA con el número de la cuenta de AWS donde vas a desplegar.\n"
        '  PowerShell:  $env:PARATODOS_CUENTA = "123456789012"'
    )
region = os.environ.get("PARATODOS_REGION", "us-east-2")

app = cdk.App()

ParaTodosStack(
    app,
    "ParaTodosStack",
    env=cdk.Environment(account=cuenta, region=region),
)

app.synth()
