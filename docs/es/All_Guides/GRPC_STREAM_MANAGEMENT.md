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
    # Configurar la conexión
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ El stream se ejecuta durante 10 segundos y se detiene automáticamente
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
        print("Stream finalizado")
    except asyncio.TimeoutError:
        cancel_event.set()
        print("Se alcanzó el tiempo límite del stream")
    finally:
        cancel_event.set()
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(main())
```

**Cuándo usarlo:** ejemplos breves, pruebas y supervisión de corta duración.

### 2️⃣ Control manual

**Para tener control total**, tú decides cuándo detener el stream:

```python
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

    # ✅ Crear el evento de cancelación
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Precio: {tick.bid:.5f}")

    # Iniciar la supervisión en segundo plano
    monitor_task = asyncio.create_task(monitor_prices())

    # ... realizar otras tareas ...

    # Detener el stream cuando sea necesario
    await asyncio.sleep(5)
    cancel_event.set()  # Señalizar que el stream debe detenerse
    await asyncio.sleep(0.5)  # Dar tiempo a que termine la limpieza del stream

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(main())
```

**Cuándo usarlo:** supervisión de larga duración, servicios en segundo plano y aplicaciones de producción.

---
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

Todos los métodos admiten el parámetro `cancellation_event` para detener el stream de forma ordenada.

**Documentación:**

- [Descripción general de los métodos de streaming](../MT5Account/MT5Account.Master.Overview.md)
- [`on_symbol_tick`](../MT5Account/MT5Account.Master.Overview.md)
- [`on_trade`](../MT5Account/MT5Account.Master.Overview.md)

**Ejemplos:**

- `examples/1_lowlevel/03_streaming_methods.py`: ejemplos de streaming de bajo nivel.
- `examples/2_service/05_service_streaming.py`: ejemplos de streaming de nivel intermedio.

---

## Patrones completos: de sencillo a avanzado

### Patrón 1: ejemplo rápido (5-10 segundos)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # ✅ Tiempo límite automático, ideal para pruebas
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick n.º {count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(quick_stream_example())
# Se detiene automáticamente tras 5 ticks o 10 segundos ✅
```

---

### Patrón 2: streaming limitado por número de eventos

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Se alcanzó el máximo de eventos ({max_events}); se detiene el stream")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Esperar a que termine la limpieza ordenada
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(event_limited_streaming())
```

---

### Patrón 3: detenerse cuando se cumpla una condición

```python
async def condition_based_stop():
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

    try:
        # ✅ Detenerse cuando se cumpla una condición concreta
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Precio: {tick.bid:.5f}")

            # Detenerse si el precio supera el nivel indicado
            if tick.bid > 1.10000:
                print("¡Se alcanzó el precio objetivo!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(condition_based_stop())
```

---

### Patrón 4: servicio en segundo plano con control manual

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Iniciar la supervisión en segundo plano."""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Bucle interno de supervisión."""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Procesar cada tick."""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Añade aquí tu lógica...

    async def stop(self):
        """Detener la supervisión de forma ordenada."""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Dar tiempo a que termine la limpieza
            await self.task

# Uso:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Supervisión activa... Pulsa Ctrl+C para detenerla")
    await asyncio.sleep(30)  # Supervisar durante 30 segundos

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(main())
```

---

## Por qué hay que gestionar los streams

Al trabajar con streaming gRPC en PyMT5, es fundamental entender el ciclo de vida de los streams:

Las suscripciones (`on_symbol_tick`, `on_trade`, etc.) son tareas asíncronas activas con conexiones de red que siguen ejecutándose hasta que se detienen de forma explícita.

---

### Qué puede ocurrir sin limpieza

```python
# ❌ MAL: el stream sigue ejecutándose indefinidamente
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEMA: el stream sigue ejecutándose en segundo plano
                   # ❌ PROBLEMA: la conexión gRPC no se ha cerrado

    # ❌ El stream sigue consumiendo recursos
    # ❌ La conexión de red permanece abierta
    # ❌ El uso de memoria aumenta gradualmente
```

**Consecuencias:**

- La tarea asíncrona en segundo plano sigue consumiendo recursos.
- El terminal de MT5 sigue enviando actualizaciones.
- Se acumulan tareas en el bucle de eventos: se produce una fuga de tareas asíncronas.
- La conexión de red permanece abierta.
- Varias suscripciones abandonadas provocan una fuga importante de recursos.

Salir del `async for` o usar `break` termina el bucle del consumidor, pero para detener el stream y limpiar los recursos de forma explícita, pasa `cancellation_event`, actívalo y espera a que termine la tarea.

- Las tareas continúan consumiendo recursos.
- El terminal puede seguir enviando actualizaciones.
- Se acumulan tareas pendientes y conexiones de red.
- Varias suscripciones abandonadas pueden provocar fugas de recursos.

---

## Soluciones y buenas prácticas

## Solución 1: usa siempre `cancellation_event` ✅

### Patrón 1: crea pronto `cancellation_event`

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ IMPORTANTE: crear el evento de cancelación
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Pasarlo al stream
        ):
            tick = tick_data.symbol_tick
            print(f"Precio: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ CORRECTO: señalizar la parada
                break

    finally:
        # ✅ IMPORTANTE: dar tiempo a que el stream limpie sus recursos
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(proper_cancellation())
```

### Patrón 2: usa un tiempo límite con `asyncio.wait_for`

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Precio: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Se detiene automáticamente después de 30 segundos
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("El stream alcanzó el tiempo límite")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(timeout_pattern())
```

---

## Solución 2: limpia siempre en un bloque `finally` ✅

**IMPORTANTE:** desconecta siempre y espera a que el stream termine de limpiar sus recursos.

### ✅ CORRECTO: limpieza adecuada

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Procesar los datos...
            pass

    finally:
        # ✅ IMPORTANTE: seguir el orden correcto de limpieza
        # Paso 1: señalizar que deben detenerse todos los streams
        cancel_event.set()

        # Paso 2: esperar a que termine la limpieza ordenada (0,5-1,0 segundos)
        await asyncio.sleep(0.5)

        # Paso 3: cerrar el canal gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(proper_cleanup())
```

---

## Errores frecuentes al usar streams

### ❌ Error 1: no usar un evento de cancelación

```python
# ❌ INCORRECTO: no hay forma de detener el stream de manera ordenada
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Si quieres detenerlo, ¡no puedes hacerlo de forma ordenada!
```

**Solución:**

```python
# ✅ CORRECTO: se puede detener de forma ordenada en cualquier momento
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Ahora puedes llamar a cancel_event.set() para detenerlo
```

---

### ❌ Error 2: salir con `break` sin limpiar los recursos

```python
# ❌ INCORRECTO: break no limpia los recursos
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ ¡El stream sigue ejecutándose!

    # ❌ No se limpian los recursos: ¡se produce una fuga!
```

**Solución:**

```python
# ✅ CORRECTO: limpiar siempre en finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Dar tiempo a la limpieza
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")
```

---

### ❌ Error 3: no desconectar

```python
# ❌ INCORRECTO: el canal nunca se cierra
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Procesar...
        pass

    # ❌ Se olvidó desconectar: ¡la conexión queda abierta!
```

**Solución:**

```python
# ✅ CORRECTO: desconectar siempre en finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Procesar...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ IMPORTANTE: cierra el canal gRPC
```

---

## Ejemplos avanzados con ENUMs

### Ejemplo 1: filtrar eventos de trading por tipo

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Supervisa eventos de trading y los filtra por tipo con ENUMs de protobuf.
    Muestra cómo usar SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Usar ENUMs de protobuf para filtrar
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Supervisando transacciones de trading (filtradas por tipo)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filtrar por tipo de transacción mediante ENUMs
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] Ticket={tx.order_ticket}, Símbolo={tx.symbol}, "
                          f"Precio={tx.price:.5f}, Volumen={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] Operación={tx.deal_ticket}, Orden={tx.order_ticket}, "
                          f"Símbolo={tx.symbol}, Precio={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(filter_trade_events())
```

---

### Ejemplo 2: ordenar y filtrar posiciones por beneficio

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Supervisa el beneficio de las posiciones y las ordena por P/L.
    Muestra cómo procesar datos avanzados de un stream.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Supervisando posiciones (ordenadas por beneficio)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Recopilar todas las posiciones actualizadas
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Ordenar por beneficio, de mayor a menor
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Posiciones en total: {len(positions_sorted)}")
            print(f"{'Símbolo':<10} {'Ticket':<10} {'Beneficio':<12} {'Estado':<10}")
            print("-" * 60)

            # ✅ Mostrar las 5 posiciones con mayor y menor beneficio
            for pos in positions_sorted[:5]:  # Las 5 con mayor beneficio
                status = "✅ GANANCIA" if pos.profit > 0 else "❌ PÉRDIDA"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... posiciones intermedias omitidas ...")

            for pos in positions_sorted[-5:]:  # Las 5 con menor beneficio
                status = "✅ GANANCIA" if pos.profit > 0 else "❌ PÉRDIDA"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Calcular estadísticas
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"P/L total: {total_profit:+.2f} | Ganadoras: {winners} | Perdedoras: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Ejemplo 3: filtrar órdenes por estado y tipo

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Supervisa eventos de trading y filtra las órdenes por estado y tipo.
    Muestra cómo combinar varios ENUMs en los filtros.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # Definir los valores ENUM que se usarán en los filtros
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Supervisando órdenes pendientes filtradas por estado...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # Procesar órdenes nuevas: solo órdenes limit pendientes
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # Procesar cambios de estado: mostrar solo órdenes ejecutadas o canceladas
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Orden #{current.ticket} ejecutada: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Orden #{current.ticket} cancelada: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(filter_orders_by_state())
```

### Ejemplo 4: agregar ticks de varios símbolos y ordenarlos

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Agrega ticks de varios símbolos y los ordena por spread.
    Muestra cómo procesar datos de varios símbolos.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # Guardar el último tick recibido para cada símbolo
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Supervisando {len(symbols)} símbolos y ordenándolos por spread...")
        print("-" * 80)

        update_interval = 5  # Mostrar el resumen ordenado cada 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # Actualizar el último tick recibido para el símbolo
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # Cada N ticks, mostrar un resumen ordenado
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Resumen de ticks (ordenados por spread):")
                print("-" * 80)
                print(f"{'Puesto':<6} {'Símbolo':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # Calcular los spreads y ordenarlos
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Ordenar por spread ascendente: primero los más bajos
                symbol_spreads.sort(key=lambda x: x[2])

                # Mostrar los resultados ordenados
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Para pares de 4 dígitos
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Ticks recibidos en total: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Varios streams concurrentes

### Ejemplo: ejecutar varios streams al mismo tiempo

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Ejecuta varios métodos de streaming de forma concurrente.
    Muestra cómo gestionar varios streams correctamente.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Un único evento de cancelación para TODOS los streams
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Supervisar los datos de ticks."""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Supervisar eventos de trading."""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Evento recibido: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Supervisar el beneficio de las posiciones."""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] Posiciones actualizadas: {total_positions}")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Detener automáticamente el stream cuando se cumpla el tiempo."""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Deteniendo todos los streams después de {duration} segundos...")
        cancel_event.set()

    try:
        print("Iniciando varios streams concurrentes...")
        print("-" * 60)

        # ✅ Ejecutar todos los streams de forma concurrente
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Detener todos después de 30 segundos
        )

    finally:
        # ✅ Asegurarse de que el evento de cancelación esté activado
        cancel_event.set()

        # ✅ Esperar a que todos los streams terminen de limpiar sus recursos
        await asyncio.sleep(0.5)

        # ✅ Desconectar (cierra el canal)
        try:
            await account.disconnect()
            print("[DONE] Todos los streams se detuvieron correctamente")
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Notas de arquitectura

### Cómo funciona el streaming en MT5Account

Los métodos de streaming exponen generadores asíncronos respaldados por llamadas gRPC. La aplicación consume mensajes mediante `async for`; el evento de cancelación permite solicitar la terminación del stream.

### Limpieza de MT5Account

`await account.disconnect()` cierra el canal gRPC y libera recursos asociados. Espera a que las tareas de consumo terminen antes de desconectar.

#### Mecanismo interno de reconexión y limpieza

Todos los métodos de streaming (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction` y `on_positions_and_pending_orders_tickets`) utilizan internamente `execute_stream_with_reconnect`. Por eso, el bucle de reconexión y las reglas de cancelación se aplican a todos ellos.

Al llamar a un método como `account.on_symbol_tick()`, este mecanismo ejecuta el stream gRPC, entrega los mensajes al generador asíncrono y vuelve a conectarse si se produce un error transitorio.

```text
Código de la aplicación (bucle async for)
    ↓
Generador asíncrono (produce datos)
    ↓
execute_stream_with_reconnect (tarea asíncrona en segundo plano)
    ↓
ClientStream de gRPC
    ↓
Red (terminal MT5)
```

La señal de cancelación se propaga así:

```text
Código de la aplicación → cancellation_event → generador asíncrono → llamada gRPC → red
```

Cuando llamas a `cancel_event.set()`:

1. El código de la aplicación activa el evento.
2. En la siguiente iteración, el bucle comprueba si el evento está activo:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Después de .set(), ambas condiciones son False y el bucle termina.
   ```
3. Finaliza la iteración actual del stream.
4. Se ejecuta el bloque `finally` y `stream.cancel()` cierra el stream gRPC actual.
5. El bucle no crea un nuevo stream.
6. Se cierra la conexión de red y se liberan los recursos.

El bloque `finally` cierra automáticamente el stream actual, incluso si hay un error de red. Sin embargo, para impedir que el bucle de reconexión cree otro stream, también es necesario activar `cancellation_event`.

El esquema siguiente resume la lógica interna:

```python
# Estructura conceptual de execute_stream_with_reconnect en MT5Account
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ IMPORTANTE: bucle infinito de reconexión
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Entregar los datos al consumidor
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Error de red → intentar reconectar
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # Cerrar siempre el stream actual

        # Lógica de reconexión
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ El bucle continúa y crea un stream NUEVO
        else:
            break
```

Por tanto, cerrar el stream actual y detener el ciclo de reconexión son acciones distintas. `stream.cancel()` libera el stream actual; solo `cancellation_event.set()` impide que se cree otro.

```python
# ❌ SIN cancellation_event:
async for tick in account.on_symbol_tick(symbols=["EURUSD"]):
    if count >= 10:
        break  # El stream actual se cierra ✅
                # PERO el bucle continúa y crea un stream NUEVO ❌
                # → FUGA: el stream huérfano sigue ejecutándose

# ✅ CON cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(
    symbols=["EURUSD"], cancellation_event=cancel_event
):
    if count >= 10:
        cancel_event.set()  # Detiene el bucle de reconexión ✅
        break               # El stream actual se cierra ✅
                            # → LIMPIO: no se crean nuevos streams
```

---

## Recomendaciones

### Sí

1. Usa siempre `cancellation_event` con los métodos de streaming.
2. Llama siempre a `cancel_event.set()` antes de salir.
3. Usa siempre bloques `try/finally` para limpiar los recursos.
4. Espera siempre entre 0,5 y 1,0 segundos después de activar `cancellation_event`.
5. Desconecta siempre en el bloque `finally`: `await account.disconnect()`.
6. Usa `asyncio.wait_for()` para establecer tiempos de espera automáticos.
7. Usa `asyncio.gather()` para ejecutar varios streams de forma concurrente.

### No

1. No inicies nunca un stream sin `cancellation_event`.
2. No salgas nunca del bucle con `break` sin activar `cancellation_event`.
3. No olvides nunca incluir la limpieza en un bloque `finally`.
4. No omitas nunca el tiempo de espera después de cancelar.
5. No dejes nunca abierto el canal después de usar el stream.
6. No ignores nunca las excepciones de los streams.

---

## Diagnóstico de fugas de tareas asíncronas

### Comprobar tareas pendientes

En desarrollo, puedes inspeccionar las tareas activas del bucle:

```python
import asyncio

async def check_task_leaks():
    # Registrar el número de tareas antes de iniciar el stream
    before = len(asyncio.all_tasks())
    print(f"Tareas antes: {before}")

    # Aquí iría tu código de streaming...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")
    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso al desconectar: {e}")

    # Esperar un poco a que termine la limpieza y volver a contar
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tareas después: {after}")
    print(f"Tareas pendientes de limpieza: {after - before}")
    # Si la limpieza se ha realizado correctamente, debería quedar 0 o 1

asyncio.run(check_task_leaks())
```

### Depurar tareas pendientes

```python
import asyncio

async def debug_pending_tasks():
    # Obtener todas las tareas
    tasks = asyncio.all_tasks()

    print(f"Número total de tareas pendientes: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Tarea {i}: {task.get_name()}")
        print(f"  Corutina: {task.get_coro()}")
        print(f"  Finalizada: {task.done()}")
        if not task.done():
            print(f"  ⚠️  ¡SIGUE EN EJECUCIÓN!")
        print()
```

### Patrones que pueden causar fugas

- Crear tareas con `asyncio.create_task()` y no conservar su referencia.
- Salir del bucle sin establecer `cancellation_event`.
- No esperar a que terminen las tareas antes de cerrar la aplicación.
- Crear varias suscripciones cada vez que se actualiza una interfaz sin cancelar la anterior.

```python
# Fuga: el stream no se detiene
async for data in account.on_symbol_tick(symbols=["EURUSD"]):
    # Se olvidó pasar el parámetro cancellation_event
    pass
```

```python
# Fuga: el stream sigue activo después de break
cancel_event = asyncio.Event()
async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
    if condition:
        break  # Se olvidó llamar a cancel_event.set()
```

```python
# Fuga: la conexión permanece abierta
cancel_event.set()
await asyncio.sleep(0.5)
# Se olvidó llamar a await account.disconnect()
```

## Solución de problemas

- **El stream no se detiene:** verifica que pasaste el evento correcto y llamaste a `set()`.
- **La aplicación no termina:** busca tareas activas y espera o cancela cada tarea de forma ordenada.
- **Errores al desconectar:** deja que termine el consumidor y cierra el canal una sola vez.
- **Faltan eventos:** comprueba el símbolo, la conexión, los permisos del bróker y los filtros aplicados.

## Véase también

- [Descripción general de métodos de streaming de MT5Account](../MT5Account/MT5Account.Master.Overview.md).
- [Referencia de ENUMs](ENUMS_USAGE_REFERENCE.md).
- [Guía de async y sync](SYNC_VS_ASYNC.md).
- [Documentación oficial de Python asyncio](https://docs.python.org/3/library/asyncio.html).
- [Documentación oficial de gRPC para Python](https://grpc.io/docs/languages/python/).

**Recuerda:** los streams son herramientas muy útiles para trabajar con datos de mercado en tiempo real, pero requieren una gestión adecuada de su ciclo de vida. Domina el uso de `cancellation_event`, limpia siempre los recursos en bloques `finally` y tu código de streaming será robusto y no dejará recursos sin liberar. ¡Que disfrutes del streaming! 🚀
