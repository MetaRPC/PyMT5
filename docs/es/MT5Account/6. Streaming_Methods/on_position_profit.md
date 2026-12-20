# Transmitir en tiempo real el beneficio/pérdida de las posiciones

> **Solicitud:** suscribirse a las actualizaciones en tiempo real del beneficio/pérdida de las posiciones abiertas.

**Información de la API:**

- **API de Python:** `MT5Account.on_position_profit(...)` (definido en `package/MetaRpcMT5/mt5_account.py`)
- **Servicio gRPC:** `mt5_term_api.SubscriptionService`
- **Definición Proto:** `OnPositionProfit` (definido en `mt5-term-api-subscriptions.proto`)

### RPC

- **Servicio:** `mt5_term_api.SubscriptionService`
- **Método:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
- **Cliente de bajo nivel (generado):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Lo esencial

- **Qué es.** Flujo periódico de actualizaciones del beneficio/pérdida de las posiciones.
- **Para qué sirve.** Supervisar P&L, implementar lógica de Stop Loss y realizar un seguimiento del rendimiento de la cuenta.
- **Actualizaciones periódicas.** Las actualizaciones se envían a intervalos especificados (por ejemplo, cada 500 ms).

---

## 🎯 Propósito

Utilízalo para:

- Supervisar en tiempo real el beneficio/pérdida de las posiciones abiertas.
- Implementar una lógica dinámica de Stop Loss y Take Profit.
- Realizar un seguimiento del rendimiento de la cuenta en tiempo real.
- Configurar alertas de beneficios/pérdidas.
- Crear paneles de control de P&L en tiempo real.
- Detectar inmediatamente los cambios en las posiciones.

---

## 📚 Tutorial

Para obtener una explicación detallada línea por línea con ejemplos, consulta:
**[OnPositionProfit - Cómo funciona](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Se suscribe a las actualizaciones en tiempo real del beneficio de las posiciones abiertas.

        Produce:
            OnPositionProfitData: Datos de actualización del beneficio.
        """
```

**Mensaje de solicitud:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Intervalo de sondeo en milisegundos
  bool ignore_empty_data = 2;           // Omitir los intervalos sin cambios (valor predeterminado: true)
}
```

---

## 🔽 Entrada

| Parámetro | Tipo | Descripción |
|---|---|---|
| `interval_ms` | `int` | Intervalo en milisegundos para consultar el servidor. |
| `ignore_empty` | `bool` | Omitir los intervalos sin cambios (valor predeterminado: True). |
| `cancellation_event` | `Optional[asyncio.Event]` | Evento para cancelar la transmisión (opcional). |

---

## ⬆️ Salida - Generador asíncrono

Devuelve un generador asíncrono que produce objetos `OnPositionProfitData`.

**Campos de OnPositionProfitData:**

| Campo | Tipo | Descripción |
|---|---|---|
| `type` | `int` | Tipo de actualización. |
| `new_positions` | `repeated OnPositionProfitPositionInfo` | Posiciones recién abiertas. |
| `updated_positions` | `repeated OnPositionProfitPositionInfo` | Posiciones cuyo beneficio ha cambiado. |
| `deleted_positions` | `repeated OnPositionProfitPositionInfo` | Posiciones cerradas. |
| `account_info` | `OnEventAccountInfo` | Información actual de la cuenta. |
| `terminal_instance_guid_id` | `str` | Identificador de la instancia del terminal. |

**Campos de OnPositionProfitPositionInfo:**

| Campo | Tipo | Descripción |
|---|---|---|
| `index` | `int32` | Índice de la posición en la lista. |
| `ticket` | `uint64` | Número de ticket de la posición. |
| `profit` | `double` | Beneficio/pérdida actual. |
| `position_symbol` | `string` | Símbolo de trading. |

**Campos de OnEventAccountInfo:**

| Campo | Tipo | Descripción |
|---|---|---|
| `balance` | `double` | Saldo de la cuenta. |
| `equity` | `double` | Patrimonio de la cuenta. |
| `profit` | `double` | Beneficio total. |
| `margin` | `double` | Margen utilizado. |
| `margin_free` | `double` | Margen libre. |

**Enum de tipo de posición (SUB_ENUM_POSITION_TYPE):**

| Nombre | Valor | Descripción |
|---|---:|---|
| `SUB_POSITION_TYPE_BUY` | 0 | Posición de compra (larga). |
| `SUB_POSITION_TYPE_SELL` | 1 | Posición de venta (corta). |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Acceder a los valores del enum
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Notas y consejos

- **Reconexión automática:** todos los métodos de streaming de `MT5Account` incorporan protección contra errores gRPC transitorios mediante reconexión automática a través de `execute_stream_with_reconnect`.
- **Generador asíncrono:** el método devuelve un generador asíncrono; utiliza `async for` para consumir los datos.
- **Intervalo de sondeo:** elige el intervalo según tus necesidades: los intervalos más cortos ofrecen actualizaciones más frecuentes, pero aumentan la carga.
- **Ignorar datos vacíos:** establece `ignore_empty=True` para omitir las actualizaciones cuando no haya cambios (recomendado).
- **Tres listas:** cada actualización contiene `new_positions`, `updated_positions` y `deleted_positions`.
- **Información de la cuenta:** cada actualización incluye el balance, el equity y el margen actuales de la cuenta.
- **Gestión de recursos:** cancela siempre los flujos cuando termines para liberar recursos.

---

## 🔗 Ejemplos de uso

### 1) Supervisar el P&L de todas las posiciones

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Consultar cada 500 ms y omitir las actualizaciones vacías
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Posiciones nuevas
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Posición #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Posiciones actualizadas (el beneficio ha cambiado)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Posición #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Posiciones cerradas
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Posición #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L final={pos.profit:.2f}")

            # Resumen de la cuenta
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Saldo={acc.balance:.2f}, "
                      f"Patrimonio={acc.equity:.2f}, Beneficio={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Deteniendo el flujo...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Panel de control del P&L total en tiempo real

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Realizar un seguimiento de todas las posiciones
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Añadir posiciones nuevas
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Actualizar posiciones existentes
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Eliminar posiciones cerradas
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Calcular el P&L total
            total_profit = sum(profit for _, profit in positions.values())

            # Mostrar el panel de control
            print("\033[2J\033[H")  # Limpiar la pantalla
            print("=" * 60)
            print(f"PANEL DE CONTROL DE P&L EN TIEMPO REAL")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Saldo:  ${acc.balance:,.2f}")
                print(f"Patrimonio:   ${acc.equity:,.2f}")
                print(f"Margen:   ${acc.margin:,.2f}")
                print(f"Libre:    ${acc.free_margin:,.2f}")
                print(f"Beneficio: ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nPosiciones abiertas: {len(positions)}")
            print(f"P&L total: ${total_profit:,.2f}\n")

            # Mostrar las posiciones individuales
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nDeteniendo el panel de control...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Take Profit automático al alcanzar un objetivo de beneficio

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Comprobar si las posiciones actualizadas han alcanzado el objetivo de beneficio
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Beneficio alcanzado para #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Cerrar la posición
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Cerrar todo
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Éxito
                        print(f"[SUCCESS] Posición #{pos.ticket} cerrada")
                    else:
                        print(f"[FAILED] No se pudo cerrar #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nDeteniendo el Take Profit automático...")

    finally:
        await account.channel.close()

# Cerrar las posiciones cuando alcancen un beneficio de 100 $
asyncio.run(auto_take_profit(100.0))
```

### 4) Protección mediante límite de pérdidas

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Comprobar si hay pérdidas excesivas
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Límite de pérdidas superado para #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Cierre de emergencia
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Permitir un mayor deslizamiento en caso de emergencia
                        comment="Parada de emergencia"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Posición #{pos.ticket} cerrada")
                    else:
                        print(f"[FAILED] No se pudo cerrar: {result.error.description}")

    except KeyboardInterrupt:
        print("\nDeteniendo la protección contra pérdidas...")

    finally:
        await account.channel.close()

# Cerrar las posiciones cuando pierdan más de 50 $
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Seguimiento de estadísticas de P&L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Almacenar las estadísticas
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Añadir posiciones nuevas
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Actualizar las estadísticas
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Marcar las posiciones cerradas
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Mostrar las estadísticas
        print("\n" + "=" * 70)
        print("INFORME DE ESTADÍSTICAS DE P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CERRADA" if s.get('closed') else "ABIERTA"
            print(f"\nPosición #{ticket} ({s['symbol']}) - {status}")
            print(f"  Beneficio máximo: ${s['max_profit']:>10,.2f}")
            print(f"  Pérdida máxima:   ${s['max_loss']:>10,.2f}")
            print(f"  Actualizaciones:  {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  P&L final:        ${s['final_profit']:>10,.2f}")
            else:
                print(f"  P&L actual:       ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Seguir las estadísticas durante 5 minutos
asyncio.run(track_pnl_stats(300))
```

### 6) Alerta de beneficio total de la cuenta

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Comprobar si se alcanzó el objetivo
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"Beneficio total de la cuenta: ${total_profit:.2f}")
                    print(f"Saldo: ${update.account_info.balance:.2f}")
                    print(f"Patrimonio: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Mostrar el progreso
                progress = (total_profit / target) * 100
                print(f"\rBeneficio: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% del objetivo)", end="")

    except KeyboardInterrupt:
        print("\nDeteniendo la alerta...")

    finally:
        await account.channel.close()

# Alertar cuando el beneficio total alcance los 500 $
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Véase también

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obtener todos los detalles de la posición (instantánea)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Cerrar posiciones
* [OnSymbolTick](./on_symbol_tick.md) - Recibir actualizaciones de precios en streaming
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Obtener información de la cuenta (instantánea)
