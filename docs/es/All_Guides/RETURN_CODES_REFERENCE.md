# Referencia de códigos de retorno MT5 (`RetCode`) — Python

## 🛡️ ¿Qué es un RetCode?

`RetCode` es el código de estado que devuelve el terminal MT5 después de una operación de trading. Indica si la operación se completó o por qué fue rechazada.

Los códigos aparecen en las operaciones de trading porque el bróker puede rechazarlas, por ejemplo, por margen insuficiente, precio no válido o mercado cerrado.

### Ejemplo: comprobar correctamente el RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

result = await service.place_order(request)

# Comprueba explícitamente el código devuelto.
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"Operación completada. Orden #{result.order}")
else:
    print(f"La operación falló: {get_retcode_message(result.returned_code)}")
```

Que no se haya generado una excepción significa que la llamada a la API se procesó; **no significa que la operación de trading se haya ejecutado**. Comprueba `returned_code`.

---

## Origen de los RetCodes

Los códigos son valores estándar de MQL5 definidos en la [documentación oficial de MetaQuotes](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes). Son comunes a varios lenguajes, los devuelve el servidor de trading y se transportan en protobuf como `uint32` en el campo `returned_code`. PyMT5 proporciona constantes Python en `package/MetaRpcMT5/helpers/errors.py`.

## 📥 ¿Dónde se usa RetCode en la API?

Los resultados de operaciones que modifican posiciones u órdenes pueden incluir el código de retorno.

### 1. `OrderSend` (enviar órdenes)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, get_retcode_message

# API Sugar: algunos fallos se comunican mediante excepciones.
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Orden abierta: #{ticket}")
except ApiError as e:
    print(f"Código: {e.mql_error_trade_int_code()}")
    print(f"Descripción: {e.mql_error_trade_description()}")

# API Service: comprueba el código en el resultado.
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"Orden abierta: #{result.order}")
else:
    print(get_retcode_message(result.returned_code))
```

### 2. `OrderModify` (modificar SL/TP)

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, get_retcode_message

result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("SL/TP modificados")
else:
    print(f"Falló la modificación: {get_retcode_message(result.returned_code)}")
```

### 3. `PositionClose` (cerrar posiciones)

El cierre puede devolver códigos de resultado como otras operaciones de trading. Comprueba el contrato del método de tu capa: algunos métodos de alto nivel convierten el resultado a `bool` y otros generan excepciones.

## 👁️ ¿Por qué RetCode aparece solo en métodos de trading?

Las lecturas de cuenta y mercado suelen devolver datos o un error de API/transporte. En cambio, el servidor de trading puede aceptar la solicitud y rechazar la operación por reglas de mercado; `returned_code` describe ese resultado de negocio.

---

## Lista de RetCodes

### Códigos de éxito

| Código | Constante Python | Descripción | Cuándo se devuelve |
|---:|---|---|---|
| **10009** | `TRADE_RETCODE_DONE` | Solicitud completada correctamente | Orden de mercado abierta o cerrada |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | Ejecución parcial | Solo se ejecutó parte del volumen |
| **10008** | `TRADE_RETCODE_PLACED` | Orden pendiente colocada | Orden Limit/Stop aceptada |

### Requote (se recomienda volver a consultar el precio)

| Código | Constante Python | Descripción | Acción sugerida |
|---:|---|---|---|
| **10004** | `TRADE_RETCODE_REQUOTE` | Requote | El precio cambió; vuelve a consultar y evalúa si reintentas |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | El precio cambió | Similar a requote; actualiza la solicitud si procede |

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Vuelve a consultar el precio antes de reintentar.
    pass
```

### ⚠️ Errores de validación de la solicitud

| Código | Constante Python | Descripción | Causa habitual |
|---:|---|---|---|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | Solicitud no válida | Parámetros incorrectos |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | Volumen no válido | Menor que el mínimo o mayor que el máximo |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | Precio no válido | No cumple las reglas del símbolo |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | Stops no válidos | SL/TP demasiado cerca; revisa el nivel de stops |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | Vencimiento no válido | Hora de vencimiento incorrecta |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | Tipo de ejecución no válido | Política de ejecución no permitida |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | Tipo de orden no válido | El símbolo no permite ese tipo de orden |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | Volumen de cierre no válido | Supera el volumen de la posición |

### 🚫 Restricciones de trading

| Código | Constante Python | Descripción | Motivo |
|---:|---|---|---|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | Trading deshabilitado | No se permite operar con el símbolo |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | Mercado cerrado | Fuera del horario de trading |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | Autotrading deshabilitado por el servidor | El servidor lo deshabilitó |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | Autotrading deshabilitado por el cliente | El terminal lo deshabilitó |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | Solo cuentas reales | Acción no disponible en demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | Solo se permiten posiciones largas | No se permiten posiciones cortas |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | Solo se permiten posiciones cortas | No se permiten posiciones largas |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | Solo se permite cerrar posiciones | No se permite abrir posiciones |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | Cierre sujeto a FIFO | Se aplica la regla FIFO |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | Posiciones opuestas prohibidas | No se permite cobertura |

### 💰 Límites de recursos

| Código | Constante Python | Descripción | Acción sugerida |
|---:|---|---|---|
| **10019** | `TRADE_RETCODE_NO_MONEY` | Fondos insuficientes | Revisa el margen libre y el volumen |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | Límite de órdenes pendientes | Revisa o elimina órdenes pendientes |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | Límite de volumen | Reduce el volumen |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | Límite de posiciones | Revisa las posiciones abiertas |

### 🔄 Problemas técnicos

| Código | Constante Python | Descripción | ¿Reintentable? |
|---:|---|---|---|
| **10011** | `TRADE_RETCODE_ERROR` | Error de procesamiento | No necesariamente |
| **10012** | `TRADE_RETCODE_TIMEOUT` | Tiempo de espera agotado | Puede serlo; confirma primero el estado de la orden |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | No hay cotizaciones | Vuelve a consultar cuando haya precio |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | Demasiadas solicitudes | Espera antes de reintentar |
| **10028** | `TRADE_RETCODE_LOCKED` | Solicitud bloqueada durante el procesamiento | Confirma el estado antes de repetir |
| **10029** | `TRADE_RETCODE_FROZEN` | Orden o posición congelada | Revisa el estado y las reglas del bróker |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | Sin conexión | Restaura la conexión y verifica el resultado de la operación |

No reintentes a ciegas: tras un timeout o una interrupción de transporte, es posible que la orden se haya ejecutado aunque no recibieras la respuesta.

```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    await asyncio.sleep(2)
    # Antes de repetir, comprueba si la operación ya se ejecutó.
```

### Gestión del estado

| Código | Constante Python | Descripción | Significado |
|---:|---|---|---|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | El estado de la orden cambió | Ya se modificó o cerró |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | No hay cambios | Los parámetros nuevos coinciden con los actuales |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | Posición cerrada | La posición ya no existe |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | Ya existe una orden de cierre | No se puede cerrar más volumen del que queda abierto |

### ❌ Códigos de rechazo

| Código | Constante Python | Descripción | Motivo |
|---:|---|---|---|
| **10006** | `TRADE_RETCODE_REJECT` | Solicitud rechazada | El bróker la rechazó |
| **10007** | `TRADE_RETCODE_CANCEL` | Solicitud cancelada | La canceló el operador |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | Activación de orden pendiente rechazada | La activación se rechazó y canceló |

---

## Gestor centralizado de errores (`package/MetaRpcMT5/helpers/errors.py`)

El módulo `MetaRpcMT5.helpers.errors` contiene constantes de códigos, excepciones y funciones auxiliares para interpretar respuestas. Úsalo para centralizar la presentación de mensajes y la clasificación de códigos; sigue comprobando el resultado concreto de cada operación.

### Funciones auxiliares

| Función | Uso |
|---|---|
| `is_retcode_success()` | Comprueba si el código indica éxito. |
| `is_retcode_requote()` | Detecta códigos de requote o cambio de precio. |
| `is_retcode_retryable()` | Clasifica códigos técnicos que pueden admitir un reintento. |
| `get_retcode_message()` | Obtiene una descripción legible. |
| `check_retcode()` | Valida el código según las reglas de la biblioteca. |

Comprueba `returned_code` explícitamente cuando trabajes con resultados de bajo nivel o Service. Con Sugar, consulta si el método devuelve `bool`, un ticket o lanza una excepción.

## Ejemplos de uso

### Colocar una orden y comprobar el resultado

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"Orden ejecutada: #{result.order}")
else:
    print(f"No se ejecutó: {get_retcode_message(result.returned_code)}")
```

### Gestionar errores comunes

```python
if retcode == 10019:
    print("Margen insuficiente: revisa volumen y margen libre")
elif retcode == 10018:
    print("Mercado cerrado: consulta el horario")
elif retcode == 10016:
    print("SL/TP no válidos: revisa dirección y distancia")
else:
    print(f"Código de retorno: {retcode}")
```

### Reintentos prudentes

```python
import asyncio
from MetaRpcMT5.helpers.errors import is_retcode_requote

for attempt in range(3):
    result = await service.place_order(request)
    if result.returned_code == 10009:
        break
    if is_retcode_requote(result.returned_code):
        # Actualiza la cotización y reconstruye la solicitud antes de reintentar.
        await asyncio.sleep(0.5)
        continue
    raise RuntimeError(f"La orden fue rechazada: {result.returned_code}")
```

No repitas automáticamente una orden cuyo resultado sea incierto: primero consulta las posiciones, las órdenes y el historial para evitar duplicarla.

## Buenas prácticas

### Sí

- Comprueba el código de retorno de cada operación.
- Usa `get_retcode_message()` para mostrar mensajes comprensibles.
- Distingue errores de validación, restricciones del bróker y fallos de transporte.
- Verifica el estado antes de reintentar tras un timeout o desconexión.

### No

- No des por hecho que una llamada sin excepción significa que la operación se ejecutó.
- No reintentes ciegamente errores ambiguos.
- No uses mensajes de error como sustituto del código estructurado.

## ℹ️ Tabla de consulta rápida

| Código | Significado |
|---:|---|
| `10009` | Operación completada |
| `10008` | Orden pendiente colocada |
| `10004`, `10020` | Requote o precio cambiado |
| `10006`, `10007`, `10041` | Rechazo o cancelación |
| `10013`–`10016` | Parámetros de solicitud no válidos |
| `10017`–`10018` | Trading deshabilitado o mercado cerrado |
| `10019` | Fondos insuficientes |
| `10021`, `10024`, `10031` | Cotizaciones, límite de solicitudes o conexión |

## Referencia de constantes

Las constantes Python están en `MetaRpcMT5.helpers.errors`; usa sus nombres `TRADE_RETCODE_*` en lugar de repetir números cuando sea posible.

## Resultado de trading desconocido por fallo de transporte

Si se pierde la conexión o vence el tiempo de espera mientras se procesa una orden, el resultado puede ser **desconocido**: el servidor pudo ejecutarla aunque el cliente no recibiera la respuesta. Consulta el estado de la cuenta antes de repetir la operación.

## Véase también

- [Referencia de ENUMs](ENUMS_USAGE_REFERENCE.md): enums y códigos de retorno.
- [Glosario](GLOSSARY.md): términos de trading y protocolo.
- [Gestión del streaming gRPC](GRPC_STREAM_MANAGEMENT.md): gestión de conexiones y streams.
