## on_trade — Cómo funciona

---

## 📌 Descripción general

`on_trade()` es un método de streaming de bajo nivel para suscribirse **a todos los eventos de trading de la cuenta en tiempo real**.

Proporciona un flujo unificado de cambios relacionados con:

* posiciones;
* órdenes;
* operaciones.

El método no separa los eventos en flujos distintos ni ejecuta lógica de negocio. Solo **registra los cambios en el estado de trading**; la interpretación y la reacción quedan a cargo de la aplicación.

En este ejemplo, `on_trade()` se utiliza como **registrador general de eventos de trading**, que sigue y muestra distintos tipos de eventos.

---

## Firma del método

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Características principales:

* método asíncrono de streaming (`async for`);
* devuelve un flujo de eventos de trading de la cuenta;
* combina posiciones, órdenes y operaciones;
* no tiene un tiempo de espera máximo incorporado;
* se puede detener mediante `cancellation_event` o una interrupción externa.

---

## 🧩 Ejemplo de código — Registrar eventos de trading

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] POSICIÓN_NUEVA | Índice: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] POSICIÓN_CERRADA | Índice: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] POSICIÓN_ACTUALIZADA | Índice: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] ORDEN_NUEVA | Índice: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] CAMBIO_ESTADO_ORDEN | Índice: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] OPERACIÓN_NUEVA | Índice: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Eventos registrados en total: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nDeteniendo el registrador. Total de eventos: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Suscribirse a los eventos de trading

```python
async for trade_data in account.on_trade():
```

Se crea una suscripción al flujo de cambios de trading:

* el servidor envía actualizaciones cuando se produce algún evento;
* el flujo permanece activo;
* cada iteración contiene **un conjunto de cambios**, no un único evento.

---

### 2️⃣ Contenedor de eventos `event_data`

```python
event = trade_data.event_data
```

`event_data` contiene listas de cambios agrupadas por tipo:

* `new_positions`;
* `disappeared_positions`;
* `updated_positions`;
* `new_orders`;
* `state_changed_orders`;
* `new_history_deals`.

Cada lista puede estar vacía o contener varios elementos.

---

### 3️⃣ Procesar los eventos como listas

```python
for pos in event.new_positions:
```

Una sola actualización de trading puede incluir **varios eventos del mismo tipo**. Por eso:

* el procesamiento se realiza siempre mediante bucles;

* no se presupone que haya un solo objeto por actualización;
* el código puede gestionar períodos de actividad intensa.
---

### 4️⃣ Registrar los eventos

Para cada evento detectado:

* se registra la hora local;

* se incrementa el contador;
* se muestran el tipo de evento y su índice.
Ejemplo de registro:

```

[2026-02-05 12:01:22] POSICIÓN_NUEVA | Índice: 123456
```
---

### 5️⃣ Contador de eventos

```python

event_count += 1
```
El contador sirve para:

* supervisar la actividad del flujo;

* depurar las estadísticas;
* mostrar periódicamente el estado del registrador.
```python

if event_count % 10 == 0:
```
Cada 10 eventos se muestra un resumen intermedio.

---

### 6️⃣ Detener el flujo

En este ejemplo, el flujo se considera indefinido:

* se detiene manualmente con `Ctrl+C`;

* se captura `KeyboardInterrupt`;
* se cierra correctamente la conexión.
---

## Modelo de responsabilidades

La responsabilidad está claramente delimitada:

**`on_trade()`**:

* entrega eventos de trading;
* combina posiciones, órdenes y operaciones;
* no interpreta los cambios;
* no toma decisiones de trading.

**Código de la aplicación:**

* elige los eventos que procesa;
* implementa la reacción o el registro;
* gestiona la duración del flujo.

---

## Resumen

Este ejemplo muestra el patrón de streaming unificado de eventos de trading:

**suscribirse → recibir eventos → clasificarlos por tipo → procesar cada categoría**

Puntos clave:

* `on_trade()` entrega un flujo unificado de la actividad de trading (posiciones, órdenes y operaciones);
* una actualización puede contener varios tipos de eventos a la vez;
* el código de la aplicación se encarga de:
  * recorrer las listas de eventos (`new_positions`, `disappeared_positions`, etc.);
  * clasificar los tipos de eventos;
  * implementar la lógica de negocio para cada tipo de evento;
  * registrar los cambios o reaccionar a ellos.

La API proporciona una fuente unificada de eventos de trading; la gestión de eventos y la lógica de negocio corresponden a la aplicación.