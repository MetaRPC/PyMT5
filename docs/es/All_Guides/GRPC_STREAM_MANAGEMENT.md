# Guía de streaming gRPC y gestión de suscripciones

> Guía para consumir y detener streams de datos en tiempo real con PyMT5.

Incluye patrones de suscripción, cancelación, limpieza de recursos, uso concurrente y diagnóstico de tareas asíncronas.

## Índice

1. [Inicio rápido](#inicio-rápido-suscripción-sencilla)
2. [Métodos de streaming disponibles](#métodos-de-streaming-disponibles)
3. [Patrones](#patrones-completos-de-sencillo-a-avanzado)
4. [Ciclo de vida y limpieza](#por-qué-hay-que-gestionar-los-streams)
5. [Buenas prácticas](#soluciones-y-buenas-prácticas)
6. [Ejemplos avanzados](#ejemplos-avanzados-con-enums)
7. [Streams concurrentes](#varios-streams-concurrentes)
8. [Arquitectura](#notas-de-arquitectura)
9. [Solución de problemas](#diagnóstico-de-fugas-de-tareas-asíncronas)

---

## Inicio rápido: suscripción sencilla

### 1️⃣ Patrón sencillo con tiempo límite

`asyncio.wait_for()` limita cuánto tiempo se consume el stream. Usa además `cancellation_event` y desconecta la cuenta en `finally`:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def process_ticks():
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: BID={tick.bid:.5f}, ASK={tick.ask:.5f}")
            if count >= 10:
                cancel_event.set()
                break

    try:
        await asyncio.wait_for(process_ticks(), timeout=10.0)
    except asyncio.TimeoutError:
        cancel_event.set()
        print("Se alcanzó el tiempo límite del stream")
    finally:
        cancel_event.set()
        await account.disconnect()

asyncio.run(main())
```

**Cuándo usarlo:** ejemplos breves, pruebas y supervisión de corta duración.

### 2️⃣ Control manual

Para seguir haciendo otras tareas mientras el stream se ejecuta en segundo plano, crea una tarea y señaliza su parada mediante `asyncio.Event`:

```python
async def monitor_prices(account):
    cancel_event = asyncio.Event()

    async def consume():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            print(f"Precio: {tick_data.symbol_tick.bid:.5f}")

    task = asyncio.create_task(consume())
    try:
        await asyncio.sleep(5)  # O realiza otras tareas
    finally:
        cancel_event.set()
        await task
```

**Cuándo usarlo:** supervisión en segundo plano y servicios de larga duración.

---

## Métodos de streaming disponibles

Los métodos de bajo nivel de `MT5Account` devuelven generadores asíncronos que emiten objetos de datos:

| Método | Datos emitidos |
|---|---|
| `on_symbol_tick()` | `OnSymbolTickData`: ticks de precios por símbolo |
| `on_trade()` | `OnTradeData`: eventos de trading |
| `on_position_profit()` | `OnPositionProfitData`: actualizaciones del P/L de posiciones |
| `on_positions_and_pending_orders_tickets()` | `OnPositionsAndPendingOrdersTicketsData`: cambios de tickets |
| `on_trade_transaction()` | `OnTradeTransactionData`: eventos detallados de transacciones |

Los métodos admiten `cancellation_event` para pedir una parada ordenada. Consulta la [descripción general de MT5Account](../MT5Account/MT5Account.Master.Overview.md) y los ejemplos `examples/1_lowlevel/03_streaming_methods.py` y `examples/2_service/05_service_streaming.py`.

---

## Patrones completos: de sencillo a avanzado

### Patrón 1: recibir unos pocos ticks

```python
async def quick_stream(account):
    cancel_event = asyncio.Event()
    count = 0
    try:
        async for data in account.on_symbol_tick(
            symbols=["EURUSD"], cancellation_event=cancel_event
        ):
            count += 1
            print(f"Tick {count}: {data.symbol_tick.bid:.5f}")
            if count >= 5:
                cancel_event.set()
                break
    finally:
        cancel_event.set()
```

### Patrón 2: detenerse tras un número de eventos

```python
async def event_limited(account, max_events=100):
    cancel_event = asyncio.Event()
    count = 0
    try:
        async for data in account.on_symbol_tick(
            symbols=["EURUSD"], cancellation_event=cancel_event
        ):
            count += 1
            print(f"[{count}] {data.symbol_tick.symbol}: {data.symbol_tick.bid:.5f}")
            if count >= max_events:
                cancel_event.set()
                break
    finally:
        cancel_event.set()
```

### Patrón 3: detenerse al cumplirse una condición

```python
async def stop_at_threshold(account):
    cancel_event = asyncio.Event()
    try:
        async for data in account.on_symbol_tick(
            symbols=["EURUSD"], cancellation_event=cancel_event
        ):
            tick = data.symbol_tick
            print(f"Precio: {tick.bid:.5f}")
            if tick.bid > 1.10000:
                print("Se alcanzó el nivel indicado")
                cancel_event.set()
                break
    finally:
        cancel_event.set()
```

### Patrón 4: servicio de supervisión con parada explícita

```python
class PriceMonitor:
    def __init__(self, account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols):
        self.task = asyncio.create_task(self._consume(symbols))

    async def _consume(self, symbols):
        async for data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")

    async def stop(self):
        self.cancel_event.set()
        if self.task:
            await self.task
```

Retén la referencia a la tarea y espérala al detener el servicio. Al finalizar, desconecta `account`.

---

## Por qué hay que gestionar los streams

Una suscripción (`on_symbol_tick`, `on_trade`, etc.) mantiene una operación asíncrona y una conexión de red mientras se consume. Si abandonas la tarea sin cancelarla, pueden quedar tareas y recursos activos.

Salir del `async for` o usar `break` termina el bucle del consumidor, pero para que la cancelación del stream y la limpieza sean explícitas, pasa `cancellation_event`, actívalo y espera a que termine la tarea.

### Qué puede ocurrir sin limpieza

- Las tareas continúan consumiendo recursos.
- El terminal puede seguir enviando actualizaciones.
- Se acumulan tareas pendientes y conexiones de red.
- Varias suscripciones abandonadas pueden provocar fugas de recursos.

---

## Soluciones y buenas prácticas

### Solución 1: usa `cancellation_event`

Crea el evento antes de iniciar el stream, pásalo al método y llama a `set()` cuando quieras detenerlo.

```python
cancel_event = asyncio.Event()
try:
    async for data in account.on_symbol_tick(
        symbols=["EURUSD"], cancellation_event=cancel_event
    ):
        if condition_is_met(data):
            cancel_event.set()
            break
finally:
    cancel_event.set()
```

### Solución 2: limpia siempre en `finally`

En `finally`, señaliza la parada, espera la tarea si se creó una y luego cierra el canal gRPC:

```python
cancel_event = asyncio.Event()
task = None
try:
    async def consume():
        async for data in account.on_symbol_tick(
            symbols=["EURUSD"], cancellation_event=cancel_event
        ):
            process(data)

    task = asyncio.create_task(consume())
    await task
finally:
    cancel_event.set()
    if task and not task.done():
        await task
    await account.disconnect()
```

Si una tarea no responde a la señal de cancelación, gestiona el timeout y la cancelación de la tarea de forma explícita; no confíes únicamente en una pausa fija.

### Errores frecuentes

#### No proporcionar un evento de cancelación

Sin `cancellation_event`, no hay una señal de aplicación explícita para solicitar una parada ordenada. Pásalo al generador y actívalo cuando corresponda.

#### Salir del bucle sin esperar la limpieza

Tras `break`, marca el evento y espera la tarea antes de cerrar la cuenta.

#### No desconectar

`account.disconnect()` cierra el canal gRPC persistente. Llama a este método al terminar la sesión.

---

## Ejemplos avanzados con ENUMs

### Filtrar eventos de transacción por tipo

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD
cancel_event = asyncio.Event()

try:
    async for data in account.on_trade_transaction(cancellation_event=cancel_event):
        tx = data.trade_transaction
        if not tx:
            continue
        if tx.type == ORDER_ADD:
            print(f"Orden nueva: #{tx.order_ticket}, {tx.symbol}, {tx.price:.5f}")
        elif tx.type == DEAL_ADD:
            print(f"Operación ejecutada: #{tx.deal_ticket} para la orden #{tx.order_ticket}")
finally:
    cancel_event.set()
```

### Ordenar actualizaciones de posiciones por beneficio

```python
cancel_event = asyncio.Event()
try:
    async for data in account.on_position_profit(
        interval_ms=1000, ignore_empty=True,
        cancellation_event=cancel_event
    ):
        positions = sorted(
            data.updated_positions,
            key=lambda pos: pos.profit,
            reverse=True
        )
        for pos in positions[:5]:
            print(f"{pos.position_symbol} #{pos.ticket}: {pos.profit:.2f}")
finally:
    cancel_event.set()
```

Para filtrar órdenes por estado o tipo, compara los campos con ENUMs protobuf en lugar de números sin nombre. Para agregar ticks de varios símbolos, conserva una estructura por símbolo y actualízala al recibir cada evento.

---

## Varios streams concurrentes

Cada stream necesita su propio evento y tarea. Si ejecutas varios a la vez, señaliza todos y espera todas las tareas antes de desconectar:

```python
async def run_streams(account):
    tick_cancel = asyncio.Event()
    trade_cancel = asyncio.Event()

    async def ticks():
        async for data in account.on_symbol_tick(
            symbols=["EURUSD"], cancellation_event=tick_cancel
        ):
            process_tick(data)

    async def trades():
        async for data in account.on_trade(cancellation_event=trade_cancel):
            process_trade(data)

    tasks = [asyncio.create_task(ticks()), asyncio.create_task(trades())]
    try:
        await asyncio.sleep(30)
    finally:
        tick_cancel.set()
        trade_cancel.set()
        await asyncio.gather(*tasks, return_exceptions=True)
```

---

## Notas de arquitectura

### Cómo funciona el streaming en MT5Account

Los métodos de streaming exponen generadores asíncronos respaldados por llamadas gRPC. La aplicación consume mensajes mediante `async for`; el evento de cancelación permite solicitar la terminación del stream.

### Limpieza de MT5Account

`await account.disconnect()` cierra el canal gRPC y libera recursos asociados. Espera a que las tareas de consumo terminen antes de desconectar.

---

## Recomendaciones

### Sí

- Usa `async for` para consumir streams.
- Pasa `cancellation_event` y actívalo al terminar.
- Guarda y espera las referencias de las tareas creadas.
- Desconecta en un bloque `finally`.
- Supervisa errores y tiempos de espera.

### No

- No abandones tareas de stream en segundo plano.
- No desconectes antes de que terminen los consumidores.
- No supongas que una conexión activa garantiza que el stream siga funcionando.
- No inicies un número ilimitado de streams sin controlar sus recursos.

---

## Diagnóstico de fugas de tareas asíncronas

### Comprobar tareas pendientes

En desarrollo, puedes inspeccionar las tareas activas del bucle:

```python
tasks = [task for task in asyncio.all_tasks() if not task.done()]
for task in tasks:
    print(task.get_name(), task.get_coro())
```

### Depurar tareas pendientes

Registra cuándo se inicia cada stream, cuándo recibe la señal de parada y cuándo termina su tarea. Revisa las excepciones de `asyncio.gather()` y confirma que `disconnect()` se ejecuta.

### Patrones que pueden causar fugas

- Crear tareas con `asyncio.create_task()` y no conservar su referencia.
- Salir del bucle sin establecer `cancellation_event`.
- No esperar las tareas antes de cerrar la aplicación.
- Crear varias suscripciones cada vez que se actualiza una interfaz, sin cancelar la anterior.

## Solución de problemas

- **El stream no se detiene:** verifica que pasaste el evento correcto y llamaste a `set()`.
- **La aplicación no termina:** busca tareas activas y espera o cancela cada tarea de forma ordenada.
- **Errores al desconectar:** deja que termine el consumidor y cierra el canal una sola vez.
- **Faltan eventos:** comprueba el símbolo, la conexión, los permisos del bróker y los filtros aplicados.

## Véase también

- [Descripción general de métodos de streaming de MT5Account](../MT5Account/MT5Account.Master.Overview.md).
- [Referencia de ENUMs](ENUMS_USAGE_REFERENCE.md).
- [Guía de async y sync](SYNC_VS_ASYNC.md).
