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

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Usar la API Sugar
try:
    await sugar.close_position(ticket)
    print("[OK] Posición cerrada")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARNING] La posición ya estaba cerrada")
    else:
        print(f"[ERROR] No se pudo cerrar: {e}")

# Usar la API Service
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Posición cerrada")
```

## 👁️ ¿Por qué RetCode aparece solo en métodos de trading?

Los métodos informativos, como la consulta de precios, símbolos o balance, no suelen devolver RetCode:

- No pasan por el servidor del bróker.
- No se rechazan como una orden; devuelven datos o producen un error gRPC/API.
- Trabajan con los datos del terminal local.

Las operaciones de trading sí devuelven RetCode porque la solicitud llega al servidor de trading, donde se validan el margen, las reglas del símbolo, el horario y los límites. El servidor puede rechazar la operación por distintos motivos y cada uno tiene un código propio.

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

El módulo centraliza las constantes `TRADE_RETCODE_*`, funciones auxiliares, descripciones legibles y lógica para los casos habituales. Esto evita los números mágicos, ayuda a clasificar los requotes y errores reintentables, y permite mantener un manejo uniforme en el proyecto.

### Cuándo comprobar explícitamente RetCode

Comprueba siempre `returned_code` después de cada operación de trading. Capturar excepciones por sí solo no basta: que no haya excepción significa que la llamada a la API se procesó, pero el bróker aún puede rechazar la operación.

```python
# INCORRECTO: capturar excepciones no confirma que la operación se ejecutara
try:
    result = await service.place_order(request)
    print(f"Orden enviada: {result.order}")
except ApiError as e:
    print(f"Error: {e}")

# CORRECTO: comprobar siempre returned_code
try:
    result = await service.place_order(request)
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Orden enviada: {result.order}")
    else:
        print(f"✗ La orden falló: {get_retcode_message(result.returned_code)}")
except ApiError as e:
    print(f"Error de API: {e}")
```

## Funciones auxiliares de Python

El módulo `package/MetaRpcMT5/helpers/errors.py` incluye estas funciones para trabajar con RetCodes:

### `is_retcode_success()`

Comprueba si RetCode indica que la operación de trading se completó correctamente.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success

if is_retcode_success(result.returned_code):
    print("¡Operación de trading completada!")

# Solo devuelve True para 10009 (TRADE_RETCODE_DONE).
```

### `is_retcode_requote()`

Detecta un cambio de precio o requote, que puede permitir un reintento inmediato con una cotización actualizada.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(result.returned_code):
    print("El precio ha cambiado; se volverá a intentar...")
    # Actualizar el precio antes de reintentar.

# Devuelve True para 10004 o 10020.
```

### `is_retcode_retryable()`

Detecta errores temporales para los que puede corresponder un reintento con espera.

```python
import asyncio
from MetaRpcMT5.helpers.errors import is_retcode_retryable

if is_retcode_retryable(result.returned_code):
    # El error puede ser temporal; esperar antes de reintentar.
    await asyncio.sleep(2)
    # Reintentar la operación después de comprobar su estado.

# Incluye Timeout, NoConnection, Frozen, Locked, TooManyRequests y NoQuotes.
```

### `get_retcode_message()`

Devuelve una descripción legible para cualquier RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Error: {get_retcode_message(result.returned_code)}")
```

### `check_retcode()`

Imprime un mensaje formateado con sugerencias y devuelve `True` si la operación tuvo éxito.

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)
if check_retcode(result.returned_code, "Colocación de la orden"):
    print(f"Ticket de la orden: {result.order}")
```

## Ejemplos de uso

### Colocar una orden y comprobar el resultado

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Crear una instancia de MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Conectarse al servidor MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Crear las instancias de Service y Sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Enviar una orden de compra a mercado
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Orden a mercado
        )

        result = await service.place_order(request)

        # Comprobar RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Orden abierta correctamente")
            print(f"   Ticket: #{result.order}")
            print(f"   Volumen: {result.volume:.2f} lotes")
            print(f"   Precio: {result.price:.5f}")
        else:
            print(f"[ERROR] No se pudo abrir la orden")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Descripción: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Gestionar errores comunes

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Orden #{ticket} abierta")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARNING] Fondos insuficientes")
        print("   Solución: reduce el volumen o añade margen")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARNING] Mercado cerrado")
        print("   Solución: vuelve a intentarlo durante el horario de trading")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARNING] SL/TP demasiado cerca del precio de mercado")
        print("   Solución: aumenta la distancia y comprueba StopLevel")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARNING] Volumen no válido")
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Mínimo: {symbol_info.volume_min:.2f}, "
              f"máximo: {symbol_info.volume_max:.2f}, "
              f"paso: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARNING] El precio ha cambiado; se volverá a intentar...")
        await asyncio.sleep(0.1)
        # Actualizar la cotización antes de reintentar la orden.

    else:
        print(f"[ERROR] {e.mql_error_trade_description()}")
```

### Reintentos prudentes

```python
import asyncio
from MetaRpcMT5.helpers.errors import ApiError, is_retcode_requote, is_retcode_retryable

async def place_order_with_retry(sugar, symbol: str, volume: float, max_retries: int = 3):
    """Enviar una orden con lógica de reintento automático."""
    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Ante un requote, volver a consultar el precio y reintentar enseguida.
            if is_retcode_requote(retcode):
                print(f"Requote en el intento {attempt}; se volverá a intentar...")
                await asyncio.sleep(0.1)
                continue

            # Ante un error temporal, aplicar una espera creciente.
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1 s, 2 s, 3 s
                print(f"Error temporal en el intento {attempt}; espera de {wait_time} s...")
                await asyncio.sleep(wait_time)
                continue

            # Un error permanente no debe reintentarse.
            raise RuntimeError(f"Error permanente: {e.mql_error_trade_description()}")

        except Exception:
            # Otros errores, como los de red, se propagan al llamador.
            raise

    raise RuntimeError(f"La operación falló tras {max_retries} intentos")

# Uso
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Orden enviada: #{ticket}")
except Exception as e:
    print(f"No se pudo enviar la orden: {e}")
```

No repitas automáticamente una orden cuyo resultado sea incierto: primero consulta las posiciones, las órdenes y el historial para evitar duplicarla.

### Ejemplo 4: usar `check_retcode()`

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode imprime un mensaje formateado y devuelve True si hubo éxito.
if check_retcode(result.returned_code, "Colocación de la orden"):
    print(f"Ticket de la orden: {result.order}")
```

`check_retcode()` produce mensajes como los siguientes:

```text
[OK] Order placement successful (RetCode: 10009)
[FAIL] Order placement failed (RetCode: 10018)
   Market is closed
   Hint: Market is closed - check trading hours
```

### Ejemplo 5: modificar SL/TP con validación

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP actualizados correctamente")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARNING] El nuevo SL/TP coincide con el actual; no se realizaron cambios")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARNING] La posición ya se cerró por SL/TP o manualmente")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[ERROR] Distancia de SL/TP no válida")
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Distancia mínima: {symbol_info.spread} puntos")

    else:
        print(f"[ERROR] No se pudo modificar: {get_retcode_message(retcode)}")
```

## Buenas prácticas

### Sí

- Comprueba el código de retorno de cada operación.
- Usa `get_retcode_message()` para mostrar mensajes comprensibles.
- Distingue errores de validación, restricciones del bróker y fallos de transporte.
- Verifica el estado antes de reintentar tras un timeout o desconexión.

```python
if result.returned_code == TRADE_RETCODE_DONE:
    # Operación completada.
    pass

if is_retcode_success(retcode):
    ...
if is_retcode_requote(retcode):
    ...

if is_retcode_requote(retcode):
    # Actualizar el precio antes de reintentar.
    pass

free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
if free_margin < required_margin:
    print("Margen insuficiente")
```

### No

- No des por hecho que una llamada sin excepción significa que la operación se ejecutó.
- No reintentes ciegamente errores ambiguos.
- No uses mensajes de error como sustituto del código estructurado.

No ignores `returned_code`, no uses números mágicos y no reintentes errores permanentes como margen insuficiente o mercado cerrado. Tampoco des por hecho que la ausencia de excepción confirma el éxito: comprueba el resultado y gestiona por separado los errores de API o conexión.

```python
# INCORRECTO: parece que hubo éxito, pero la operación pudo fallar
try:
    result = await service.place_order(request)
    print(f"Orden: {result.order}")  # El ticket puede ser 0 si la orden falló.
except ApiError:
    pass

# CORRECTO: comprobar siempre returned_code
try:
    result = await service.place_order(request)
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"Orden: {result.order}")
    else:
        print(f"No se pudo ejecutar: {get_retcode_message(result.returned_code)}")
except ApiError as e:
    print(f"Error de API: {e}")
```

```python
# INCORRECTO: no uses números mágicos
if retcode == 10009:
    ...

# CORRECTO: utiliza constantes con nombre
if retcode == TRADE_RETCODE_DONE:
    ...
```

```python
# Comprueba si el código permite reintentar; los errores permanentes
# como falta de margen o mercado cerrado requieren otra acción.
if is_retcode_retryable(retcode):
    # Es posible reintentar tras una espera y comprobar el estado.
    pass
```

```python
# Comprueba tanto las excepciones como el RetCode del resultado.
try:
    result = await service.place_order(request)
    if result.returned_code != TRADE_RETCODE_DONE:
        raise RuntimeError(
            f"Operación fallida: {get_retcode_message(result.returned_code)}"
        )
except Exception as e:
    # Gestionar el error.
    pass
```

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

Todas las constantes RetCode están definidas en `package/MetaRpcMT5/helpers/errors.py`:

```python
# Códigos de éxito
TRADE_RETCODE_SUCCESS = 0           # Éxito genérico, poco habitual; se recomienda DONE
TRADE_RETCODE_DONE = 10009          # Solicitud completada correctamente
TRADE_RETCODE_DONE_PARTIAL = 10010  # Solo se completó una parte de la solicitud
TRADE_RETCODE_PLACED = 10008        # Orden pendiente colocada

# Códigos de requote
TRADE_RETCODE_REQUOTE = 10004       # Requote: el precio cambió y hay que actualizarlo
TRADE_RETCODE_PRICE_CHANGED = 10020 # El precio cambió; equivale a requote

# Códigos de rechazo y validación de solicitudes
TRADE_RETCODE_REJECT = 10006        # El servidor rechazó la solicitud
TRADE_RETCODE_CANCEL = 10007        # El operador canceló la solicitud
TRADE_RETCODE_INVALID_REQUEST = 10013       # Solicitud no válida
TRADE_RETCODE_INVALID_VOLUME = 10014        # Volumen no válido
TRADE_RETCODE_INVALID_PRICE = 10015         # Precio no válido
TRADE_RETCODE_INVALID_STOPS = 10016         # Stops no válidos (SL/TP demasiado cerca del precio)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Fecha de vencimiento de la orden no válida
TRADE_RETCODE_INVALID_FILL = 10030          # Tipo de ejecución de la orden no válido
TRADE_RETCODE_INVALID_ORDER = 10035         # Tipo de orden incorrecto o no permitido
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Volumen de cierre no válido

# Alias para compatibilidad con versiones anteriores
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Códigos de restricciones de trading
TRADE_RETCODE_TRADE_DISABLED = 10017     # Trading deshabilitado
TRADE_RETCODE_MARKET_CLOSED = 10018      # Mercado cerrado
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading deshabilitado por el servidor
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading deshabilitado por el terminal del cliente
TRADE_RETCODE_ONLY_REAL = 10032          # Operación permitida solo en cuentas reales
TRADE_RETCODE_LONG_ONLY = 10042          # Solo se permiten posiciones largas
TRADE_RETCODE_SHORT_ONLY = 10043         # Solo se permiten posiciones cortas
TRADE_RETCODE_CLOSE_ONLY = 10044         # Solo se permiten operaciones de cierre
TRADE_RETCODE_FIFO_CLOSE = 10045         # Cierre de posiciones solo según FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046   # Posiciones opuestas prohibidas (cobertura deshabilitada)

# Códigos de límites de recursos
TRADE_RETCODE_NO_MONEY = 10019           # Fondos insuficientes (margen insuficiente)
TRADE_RETCODE_LIMIT_ORDERS = 10033       # Se alcanzó el límite de órdenes pendientes
TRADE_RETCODE_LIMIT_VOLUME = 10034       # Se alcanzó el límite de volumen de órdenes y posiciones
TRADE_RETCODE_LIMIT_POSITIONS = 10040    # Se alcanzó el límite de posiciones abiertas

# Códigos de problemas técnicos
TRADE_RETCODE_ERROR = 10011              # Error al procesar la solicitud
TRADE_RETCODE_TIMEOUT = 10012            # Solicitud cancelada por tiempo de espera
TRADE_RETCODE_NO_QUOTES = 10021          # No hay cotizaciones para procesar la solicitud
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024  # Solicitudes demasiado frecuentes
TRADE_RETCODE_LOCKED = 10028             # Solicitud bloqueada durante el procesamiento
TRADE_RETCODE_FROZEN = 10029             # Orden o posición congelada
TRADE_RETCODE_NO_CONNECTION = 10031      # Sin conexión con el servidor de trading

# Alias para compatibilidad con versiones anteriores
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Códigos de gestión del estado
TRADE_RETCODE_ORDER_CHANGED = 10023      # El estado de la orden cambió durante la solicitud
TRADE_RETCODE_NO_CHANGES = 10025         # La solicitud no contiene cambios
TRADE_RETCODE_POSITION_CLOSED = 10036    # La posición con el ID indicado ya está cerrada
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039  # Ya existe una orden de cierre para la posición
TRADE_RETCODE_REJECT_CANCEL = 10041      # Activación de orden pendiente rechazada y cancelada
```

## Resultado de trading desconocido por fallo de transporte

Una llamada de trading como `order_send`, `order_modify` u `order_close` puede sufrir un error de transporte de gRPC (`UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` o `INTERNAL`) después de que la solicitud haya llegado al terminal. Si se vuelve a enviar, podría ejecutarse una operación duplicada; por eso el SDK no la reintenta automáticamente y genera `TradeOutcomeUnknownError`. Las llamadas de solo lectura siguen usando la reconexión y los reintentos transparentes.

`TradeOutcomeUnknownError` es tanto un `ApiError` (con `error_code` igual a `"TRADE_OUTCOME_UNKNOWN"`) como un `grpc.aio.AioRpcError`; `code()` y `details()` contienen el estado original del transporte. Por eso se puede capturar con `except ApiError` o `except grpc.RpcError`. El atributo `operation` indica qué llamada falló.

**No vuelvas a enviar la orden a ciegas.** Comprueba primero el estado real con `order_history` y `opened_orders`; repítela solo si confirmas que no se ejecutó.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # El transporte falló después de que la solicitud pudo llegar al terminal: no la reenvíes.
    # Comprueba order_history y opened_orders antes de cualquier reintento.
    print(f"Resultado desconocido para {e.operation}: {e.code()} {e.details()}")
```

