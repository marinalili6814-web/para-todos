from aws_cdk import (
    CfnOutput,
    Duration,
    RemovalPolicy,
    Stack,
    Tags,
    aws_apigatewayv2 as apigw,
    aws_apigatewayv2_integrations as integraciones,
    aws_dynamodb as dynamodb,
    aws_iam as iam,
    aws_lambda as lambda_,
    aws_logs as logs,
)
from constructs import Construct

# Perfil de inferencia "us." y el modelo base que hay detrás.
# Si algún día cambias de modelo, solo tocas estas dos líneas.
MODELO = "us.anthropic.claude-sonnet-4-6"
MODELO_BASE = "anthropic.claude-sonnet-4-6"


class ParaTodosStack(Stack):
    def __init__(self, scope: Construct, construct_id: str, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)

        # Etiqueta en TODO lo del stack: sirve para filtrar costos y recursos.
        Tags.of(self).add("Project", "para-todos")

        # ---------- DynamoDB: logros del muro + contador diario ----------
        tabla = dynamodb.Table(
            self,
            "TablaLogros",
            table_name="paratodos-logros",
            partition_key=dynamodb.Attribute(name="pk", type=dynamodb.AttributeType.STRING),
            sort_key=dynamodb.Attribute(name="sk", type=dynamodb.AttributeType.STRING),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,  # sin capacidad que administrar
            time_to_live_attribute="expira",  # DynamoDB borra solo lo que ya expiró
            removal_policy=RemovalPolicy.DESTROY,  # `cdk destroy` también borra la tabla
        )

        # ---------- Lambda explicar: /explicar y /preguntar (usa Bedrock) ----------
        explicar = lambda_.Function(
            self,
            "Explicar",
            function_name="paratodos-explicar",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="handler.lambda_handler",
            code=lambda_.Code.from_asset("lambdas/explicar"),
            timeout=Duration.seconds(28),  # API Gateway corta a los 30 s
            memory_size=512,
            environment={
                "TABLA": tabla.table_name,
                "MODELO": MODELO,
                "LIMITE_DIARIO": "150",  # llamadas al modelo por día; se ajusta midiendo
            },
            log_group=logs.LogGroup(
                self,
                "LogExplicar",
                retention=logs.RetentionDays.ONE_WEEK,
                removal_policy=RemovalPolicy.DESTROY,
            ),
        )
        # Permiso mínimo: solo invocar ESTE modelo (perfil + modelo base en las regiones us.)
        explicar.add_to_role_policy(
            iam.PolicyStatement(
                actions=["bedrock:InvokeModel"],
                resources=[
                    f"arn:aws:bedrock:{self.region}:{self.account}:inference-profile/{MODELO}",
                    f"arn:aws:bedrock:*::foundation-model/{MODELO_BASE}",
                ],
            )
        )
        # Solo necesita actualizar el contador diario, nada más.
        tabla.grant(explicar, "dynamodb:UpdateItem")

        # ---------- Lambda logros: el muro (GET y POST /logros) ----------
        logros = lambda_.Function(
            self,
            "Logros",
            function_name="paratodos-logros",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="handler.lambda_handler",
            code=lambda_.Code.from_asset("lambdas/logros"),
            timeout=Duration.seconds(10),
            memory_size=256,
            environment={"TABLA": tabla.table_name},
            log_group=logs.LogGroup(
                self,
                "LogLogros",
                retention=logs.RetentionDays.ONE_WEEK,
                removal_policy=RemovalPolicy.DESTROY,
            ),
        )
        # Solo guardar un logro y consultar los últimos: nada de borrar ni escanear.
        tabla.grant(logros, "dynamodb:PutItem", "dynamodb:Query")

        # ---------- API Gateway HTTP API ----------
        api = apigw.HttpApi(
            self,
            "Api",
            api_name="paratodos-api",
            create_default_stage=False,  # el stage lo creamos abajo para ponerle límites
            cors_preflight=apigw.CorsPreflightOptions(
                # Solo la web publicada en Amplify y el entorno local de desarrollo.
                # Si cambias de dominio (o añades uno propio), agrégalo aquí y redespliega.
                allow_origins=[
                    "https://para-todos.amplify.app",
                    "http://localhost:5173",
                    "http://127.0.0.1:5173",
                ],
                allow_methods=[apigw.CorsHttpMethod.GET, apigw.CorsHttpMethod.POST],
                allow_headers=["Content-Type"],
                max_age=Duration.days(1),
            ),
        )

        api.add_routes(
            path="/explicar",
            methods=[apigw.HttpMethod.POST],
            integration=integraciones.HttpLambdaIntegration("IntExplicar", explicar),
        )
        api.add_routes(
            path="/preguntar",
            methods=[apigw.HttpMethod.POST],
            integration=integraciones.HttpLambdaIntegration("IntPreguntar", explicar),
        )
        api.add_routes(
            path="/logros",
            methods=[apigw.HttpMethod.GET, apigw.HttpMethod.POST],
            integration=integraciones.HttpLambdaIntegration("IntLogros", logros),
        )

        # Stage con límite de peticiones: tu defensa contra abuso y gasto.
        etapa = apigw.HttpStage(
            self,
            "Etapa",
            http_api=api,
            stage_name="$default",
            auto_deploy=True,
            throttle=apigw.ThrottleSettings(rate_limit=3, burst_limit=6),
        )

        # Esta es la URL que tu compañera pone en VITE_API_URL.
        CfnOutput(self, "ApiUrl", value=etapa.url or "")
