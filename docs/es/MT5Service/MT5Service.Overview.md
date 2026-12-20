# MT5Service - Descripción general de la API de nivel intermedio

---

## ⚠️ Concepto fundamental

**MT5Service es un middleware arquitectónico**: se sitúa entre MT5Account (gRPC protobuf) y MT5Sugar (lógica de negocio).

### Arquitectura de tres capas

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar — ALTO                                          │
│ Lógica de negocio, patrones listos para usar,            │
│ operaciones de una sola línea                            │
└────────────────────┬─────────────────────────────────────┘
                     │ Utiliza métodos de Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service — MEDIO ← estás aquí                          │
│ Desempaqueta protobuf en dataclasses                     │
│ (algunos métodos añaden valor, otros son de paso directo)│
└────────────────────┬─────────────────────────────────────┘
                     │ Llama a métodos de Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account — BAJO                                        │
│ Llamadas gRPC directas, devuelve objetos Data de protobuf│
└────────────────────┬─────────────────────────────────────┘
                     │ gRPC
                     ▼
                  MT5 Terminal
```


### Evaluación real del valor

**No todos los métodos de MT5Service aportan el mismo valor:**

- ✅ **Valor ALTO/MUY ALTO**: desempaquetado complejo de protobuf + conversión a dataclasses.
- ⚪ **Valor MEDIO/BAJO**: extracción sencilla de campos de protobuf.
- ⚪ **SIN valor**: paso directo (`return await account.method()` o `yield data`).

**Idea clave:** MT5Service existe principalmente para satisfacer las necesidades arquitectónicas de **MT5Sugar**. Para el uso directo, evalúa el procesamiento que realmente realiza cada método.

---

## Navegación rápida: descripción general de las secciones

### 1. Información de la cuenta

**4 métodos**: saldo, patrimonio, margen y apalancamiento de la cuenta.

- ✅ 1 método de valor ALTO: `get_account_summary()` — combina 5 llamadas RPC + conversión de fechas y horas.
- ⚪ 3 métodos SIN valor: wrappers sencillos de paso directo, utilizados para mantener la coherencia arquitectónica.

### 2. Información de los símbolos

**13 métodos**: propiedades de los símbolos, cotizaciones y condiciones de negociación.

- ✅ 9 métodos aportan valor: MT5Account devuelve datos protobuf que necesitan desempaquetarse (desde MUY ALTO hasta BAJO).
- ⚪ 4 métodos SIN valor: paso directo para mantener la coherencia arquitectónica.

### 3. Posiciones y órdenes

**5 métodos**: posiciones abiertas, órdenes pendientes e historial.

- ✅ 1 método de valor MEDIO: `get_opened_tickets()` — convierte protobuf repeated en listas de Python.
- ⚪ 1 método de valor BAJO: desempaquetado sencillo.
- ⚪ 3 métodos SIN valor: paso directo.

### 4. Profundidad de mercado

**3 métodos**: cotizaciones de nivel II y libro de órdenes (DOM).

- ✅ 1 método de valor ALTO: `get_market_depth()` — convierte protobuf repeated en `List[BookInfo]`.
- ⚪ 2 métodos de valor MEDIO: desempaquetado sencillo de valores booleanos.

### 5. Operaciones de trading

**6 métodos**: ejecución de órdenes y cálculos de margen.

- ✅ 1 método de valor MUY ALTO: `check_order()` — extrae una estructura protobuf profundamente anidada.
- ✅ 2 métodos de valor ALTO: `place_order()`, `modify_order()` — convierten 10 campos en una dataclass.
- ⚪ 3 métodos de valor BAJO: extracción sencilla de un solo campo.

### 6. Métodos de streaming

**5 generadores asíncronos**: ticks, operaciones y beneficios en tiempo real.

- ✅ 1 método de valor ALTO: `stream_ticks()` — conversión de fechas y creación de dataclasses.
- ⚪ 4 métodos SIN valor: paso directo (`yield data`).

---

## Los 36 métodos: clasificación por valor

### ✅ Métodos que merece la pena utilizar directamente

**Valor MUY ALTO** (1 método):

- `check_order()` — extrae `mql_trade_check_result`, una estructura profundamente anidada, y la convierte en `OrderCheckResult`.

**Valor ALTO** (7 métodos):

- `get_account_summary()` — combina 5 llamadas RPC + conversión de fechas y horas.
- `get_symbol_params_many()` — combina 17 campos + desempaqueta una lista protobuf.
- `get_symbol_tick()` — convierte una marca de tiempo Unix en `datetime` + desempaqueta 8 campos.
- `get_symbol_session_quote()` — convierte 2 valores protobuf Timestamp en `datetime`.
- `get_symbol_session_trade()` — convierte 2 valores protobuf Timestamp en `datetime`.
- `place_order()` — transforma 10 campos protobuf en una dataclass `OrderResult`.
- `modify_order()` — transforma 10 campos protobuf en una dataclass `OrderResult`.
- `get_market_depth()` — convierte protobuf repeated en una dataclass `List[BookInfo]`.
- `stream_ticks()` — convierte protobuf Timestamp en `datetime` + crea una dataclass `SymbolTick`.

**Valor MEDIO** (3 métodos):

- `get_symbol_margin_rate()` — desempaqueta protobuf + crea una dataclass.
- `get_opened_tickets()` — convierte protobuf repeated en listas de Python.
- `subscribe_market_depth()` — extrae `data.opened_successfully` de protobuf.
- `unsubscribe_market_depth()` — extrae `data.closed_successfully` de protobuf.

### ⚪ Métodos con valor mínimo o nulo

**Valor BAJO** (8 métodos): extracción sencilla de un solo campo.

- `get_symbols_total()` — extrae `data.total`.
- `get_symbol_double()` — extrae `data.value`.
- `get_symbol_integer()` — extrae `data.value`.
- `get_symbol_string()` — extrae `data.value`.
- `get_positions_total()` — extrae `data.total_positions`.
- `close_order()` — extrae `data.returned_code`.
- `calculate_margin()` — extrae `data.margin`.
- `calculate_profit()` — extrae `data.profit`.

**SIN valor** (18 métodos): paso directo.

- `get_account_double()` — simplemente llama a `account.account_info_double()`.
- `get_account_integer()` — simplemente llama a `account.account_info_integer()`.
- `get_account_string()` — simplemente llama a `account.account_info_string()`.
- `symbol_exist()` — simplemente llama a `account.symbol_exist()`.
- `get_symbol_name()` — simplemente llama a `account.symbol_name()`.
- `symbol_select()` — simplemente llama a `account.symbol_select()`.
- `is_symbol_synchronized()` — simplemente llama a `account.symbol_is_synchronized()`.
- `get_opened_orders()` — simplemente llama a `account.opened_orders()`.
- `get_order_history()` — simplemente llama a `account.order_history()`.
- `get_positions_history()` — simplemente llama a `account.positions_history()`.
- `stream_trade_updates()` — simplemente ejecuta `yield data`.
- `stream_position_profits()` — simplemente ejecuta `yield data`.
- `stream_opened_tickets()` — simplemente ejecuta `yield data`.
- `stream_transactions()` — simplemente ejecuta `yield data`.

---

## Cuándo utilizar MT5Service y cuándo MT5Account

### Utiliza MT5Service cuando:

- ✅ El método aporta un valor significativo (ALTO/MUY ALTO en la lista anterior).
- ✅ Necesitas una API más sencilla que protobuf (conversión de fechas y horas, dataclasses).
- ✅ Trabajas con MT5Sugar (requisito arquitectónico).

### Utiliza MT5Account directamente cuando:

- El método tiene un valor NULO/BAJO (paso directo o desempaquetado sencillo).
- Necesitas un control total sobre las estructuras protobuf.
- El rendimiento es crítico (para evitar una capa adicional).
- El método no está disponible en MT5Service.

**Acceder a MT5Account desde MT5Service:**

```python
account = service.get_account()
# Ahora puedes llamar directamente a los métodos de bajo nivel
```


---

## Patrón de uso

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Cliente gRPC de bajo nivel
from pymt5.mt5_service import MT5Service  # Wrapper de nivel intermedio
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2


async def main():
    # 1. Crear MT5Account (cliente gRPC de bajo nivel)
    account = MT5Account(
        user=12345678,  # Número de login de MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # Predeterminado: "mt5.mrpc.pro:443"
        id_=uuid4()  # UUID opcional para la instancia del terminal
    )

    # 2. Conectarse al servidor de MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # Nombre del servidor/clúster del bróker de MT5
        base_chart_symbol="EURUSD",  # Símbolo para inicializar el gráfico
        timeout_seconds=120
    )

    # 3. Envolver en MT5Service (nivel intermedio)
    service = MT5Service(account)

    # 4. Utilizar métodos de valor ALTO
    summary = await service.get_account_summary()
    print(f"Saldo: ${summary.balance:.2f}, Patrimonio: ${summary.equity:.2f}")

    # 5. Para los métodos SIN valor, considera llamar directamente a Account
    # En lugar de: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Llamada directa: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Cerrar la conexión cuando hayas terminado
    await account.disconnect()


asyncio.run(main())
```


---

## Índice completo de métodos

### 1. Información de la cuenta (4 métodos)

**Descripción general:** Account_Information.md

| Método                  | Valor  | Qué hace                                                    |
| ----------------------- | ------ | ----------------------------------------------------------- |
| `get_account_summary()` | ✅ ALTO | Combina 5 llamadas RPC + conversión de fechas y horas       |
| `get_account_double()`  | ⚪ NULO | Paso directo: `return await account.account_info_double()`  |
| `get_account_integer()` | ⚪ NULO | Paso directo: `return await account.account_info_integer()` |
| `get_account_string()`  | ⚪ NULO | Paso directo: `return await account.account_info_string()`  |

---

### 2. Información de los símbolos (13 métodos)

**Descripción general:** Symbol_Information.md

| Método                       | Valor      | Qué hace                                                                 |
| ---------------------------- | ---------- | ------------------------------------------------------------------------ |
| `get_symbol_params_many()`   | ✅ MUY ALTO | Combina 17 campos + desempaqueta una lista protobuf                      |
| `get_symbol_tick()`          | ✅ ALTO     | Convierte una marca de tiempo Unix en `datetime` + desempaqueta 8 campos |
| `get_symbol_session_quote()` | ✅ ALTO     | Convierte 2 valores protobuf Timestamp en `datetime`                     |
| `get_symbol_session_trade()` | ✅ ALTO     | Convierte 2 valores protobuf Timestamp en `datetime`                     |
| `get_symbol_margin_rate()`   | ⚪ MEDIO    | Desempaqueta protobuf + crea una dataclass                               |
| `get_symbols_total()`        | ⚪ BAJO     | Extrae `data.total` de protobuf                                          |
| `get_symbol_double()`        | ⚪ BAJO     | Extrae `data.value` de protobuf                                          |
| `get_symbol_integer()`       | ⚪ BAJO     | Extrae `data.value` de protobuf                                          |
| `get_symbol_string()`        | ⚪ BAJO     | Extrae `data.value` de protobuf                                          |
| `symbol_exist()`             | ⚪ NULO     | Paso directo: `return await account.symbol_exist()`                      |
| `get_symbol_name()`          | ⚪ NULO     | Paso directo: `return await account.symbol_name()`                       |
| `symbol_select()`            | ⚪ NULO     | Paso directo: `return await account.symbol_select()`                     |
| `is_symbol_synchronized()`   | ⚪ NULO     | Paso directo: `return await account.symbol_is_synchronized()`            |

---

### 3. Posiciones y órdenes (5 métodos)

**Descripción general:** Positions_Orders.md

| Método                    | Valor   | Qué hace                                                 |
| ------------------------- | ------- | -------------------------------------------------------- |
| `get_opened_tickets()`    | ✅ MEDIO | Convierte protobuf repeated en listas de Python          |
| `get_positions_total()`   | ⚪ BAJO  | Extrae `data.total_positions` de protobuf                |
| `get_opened_orders()`     | ⚪ NULO  | Paso directo: `return await account.opened_orders()`     |
| `get_order_history()`     | ⚪ NULO  | Paso directo: `return await account.order_history()`     |
| `get_positions_history()` | ⚪ NULO  | Paso directo: `return await account.positions_history()` |

---

### 4. Profundidad de mercado (3 métodos)

**Descripción general:** Market_Depth.md

| Método                       | Valor   | Qué hace                                                      |
| ---------------------------- | ------- | ------------------------------------------------------------- |
| `get_market_depth()`         | ✅ ALTO  | Convierte protobuf repeated en una dataclass `List[BookInfo]` |
| `subscribe_market_depth()`   | ⚪ MEDIO | Extrae `data.opened_successfully` de protobuf                 |
| `unsubscribe_market_depth()` | ⚪ MEDIO | Extrae `data.closed_successfully` de protobuf                 |

---

### 5. Operaciones de trading (6 métodos)

**Descripción general:** Trading_Operations.md

| Método               | Valor      | Qué hace                                                                                                                        |
| -------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `check_order()`      | ✅ MUY ALTO | Extrae `mql_trade_check_result`, una estructura protobuf profundamente anidada, y la convierte en `OrderCheckResult` (8 campos) |
| `place_order()`      | ✅ ALTO     | Transforma 10 campos protobuf en una dataclass `OrderResult`                                                                    |
| `modify_order()`     | ✅ ALTO     | Transforma 10 campos protobuf en una dataclass `OrderResult`                                                                    |
| `close_order()`      | ⚪ BAJO     | Extrae `data.returned_code` de protobuf → int                                                                                   |
| `calculate_margin()` | ⚪ BAJO     | Extrae `data.margin` de protobuf → float                                                                                        |
| `calculate_profit()` | ⚪ BAJO     | Extrae `data.profit` de protobuf → float                                                                                        |

---

### 6. Métodos de streaming (5 generadores asíncronos)

**Descripción general:** Streaming_Methods.md

| Método                      | Valor  | Qué hace                                                                                        |
| --------------------------- | ------ | ----------------------------------------------------------------------------------------------- |
| `stream_ticks()`            | ✅ ALTO | Convierte protobuf Timestamp en `datetime` + crea una dataclass `SymbolTick` (8 campos)         |
| `stream_trade_updates()`    | ⚪ NULO | Paso directo: `async for data in account.on_trade(): yield data`                                |
| `stream_position_profits()` | ⚪ NULO | Paso directo: `async for data in account.on_position_profit(): yield data`                      |
| `stream_opened_tickets()`   | ⚪ NULO | Paso directo: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()`     | ⚪ NULO | Paso directo: `async for data in account.on_trade_transaction(): yield data`                    |

---

## Buenas prácticas

### 1. Utiliza métodos de valor ALTO

```python
# BIEN: utiliza métodos que aportan valor real
summary = await service.get_account_summary()  # Combina 5 llamadas RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Combina 17 campos
result = await service.check_order(request)  # Extrae estructuras protobuf profundamente anidadas

# CONSIDERA: para los métodos SIN valor, llama directamente a Account
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# En lugar de: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```


### 2. Valida las operaciones de trading

```python
# UTILIZA SIEMPRE check_order() antes de place_order(): ¡tiene un valor MUY ALTO!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"¡Éxito! Orden: {result.order}")
```


### 3. Gestiona los errores

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Error: {e}")
```


### 4. Utiliza eventos de cancelación para los streams

```python
import asyncio

cancel_event = asyncio.Event()

# Utiliza el stream de valor ALTO stream_ticks()
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time ya es de tipo datetime
    if should_stop:
        cancel_event.set()
```


---

**¡Elige los métodos según el valor real de su procesamiento, no solo por su nivel dentro de la API!**

Corrige el recuento total de métodosAclara la recomendación sobre rendimiento