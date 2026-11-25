## on_trade_transaction — Cómo funciona

---

## 📌 Descripción general

`on_trade_transaction()` es un método de streaming de bajo nivel que permite recibir **transacciones de trading individuales en tiempo real**.

Cada transacción refleja una acción concreta o un cambio de estado, por ejemplo:

* la aparición de una orden;
* un cambio en el estado de una orden;
* una ejecución;
* un cierre.

A diferencia de los flujos de trading agregados, este método está pensado para **auditar, depurar y reconstruir el historial completo de eventos**.

En este ejemplo, `on_trade_transaction()` se utiliza para **seguir el ciclo de vida de las órdenes** y registrar sus estados mediante `order_ticket`.

---

## Firma del método

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Características principales:

* flujo asíncrono (`async for`);
* devuelve transacciones de trading individuales;
* no agrega los eventos;
* no conserva un historial;
* está pensado para analizar en detalle los procesos de trading.

---

## 🧩 Ejemplo de código — Seguimiento del ciclo de vida de las órdenes

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> lista de estados

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[CICLO DE VIDA] Orden #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Estado: {state['state']}, "
                          f"Tipo: {state['type']}, "
                          f"Precio: {state['price']}")

    except KeyboardInterrupt:
        print("\nDeteniendo el seguimiento del ciclo de vida...")
        print(f"\nÓrdenes seguidas: {len(order_states)}")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Suscribirse al flujo de transacciones de trading

```python
async for tx_data in account.on_trade_transaction():
```

Se crea una suscripción al flujo de trading de bajo nivel. El servidor envía cada transacción a medida que ocurre; el flujo no agrega ni filtra los datos.

Cada iteración del bucle corresponde a **un evento individual**.

---

### 2️⃣ Extraer la transacción

```python
tx = tx_data.trade_transaction
```

`trade_transaction` describe una acción de trading concreta y contiene el identificador de orden (`order_ticket`), el estado actual de la orden (`order_state`), el tipo de operación, el precio y el volumen.

Es la unidad mínima del historial de trading.

---

### 3️⃣ Filtrar las transacciones de órdenes

```python
if tx.order_ticket > 0:
```

No todas las transacciones de trading corresponden a órdenes. Este filtro permite excluir eventos de servicio o irrelevantes, centrarse en el ciclo de vida de las órdenes y no mezclar distintos tipos de entidades de trading.

---

### 4️⃣ Inicializar el historial de la orden

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

La primera vez que aparece `order_ticket`, se crea un registro nuevo y comienza la recopilación del historial de estados. Los eventos posteriores se añaden en orden.

---

### 5️⃣ Registrar el estado de la orden

```python
order_states[tx.order_ticket].append({...})
```

Cada transacción se guarda como una etapa del ciclo de vida: el estado de la orden, el tipo de operación y los parámetros de la operación.

`on_trade_transaction()` no conserva el historial; esa tarea corresponde a la aplicación.

---

### 6️⃣ Reconstruir el ciclo de vida

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Con cada evento nuevo se vuelve a mostrar todo el historial de la orden. Así se ve la secuencia de cambios, lo que facilita analizar su comportamiento y resulta útil para el diagnóstico y la auditoría.

Es una técnica de diagnóstico, no un patrón obligatorio.

---

### 7️⃣ Detener el flujo

En este ejemplo, el flujo se ejecuta indefinidamente: se detiene manualmente con `Ctrl+C`, se captura `KeyboardInterrupt` y se cierra correctamente la conexión.

---

## Modelo de responsabilidades

**`on_trade_transaction()`** entrega transacciones individuales y refleja cada etapa del proceso de trading, pero no agrega ni interpreta eventos ni conserva un historial.

El código de la aplicación agrupa las transacciones, reconstruye los ciclos de vida y realiza las auditorías y los análisis.

---

## Resumen

Este ejemplo muestra el patrón de origen de eventos a nivel de transacción:

**suscribirse → recibir eventos individuales → agruparlos por entidad → reconstruir el ciclo de vida**

Puntos clave:

* `on_trade_transaction()` entrega eventos de trading individuales, no un estado agregado;
* cada evento representa una etapa del proceso de trading;
* el código de la aplicación agrupa los eventos por `order_ticket`, conserva su orden y reconstruye su significado de nivel superior (el ciclo de vida de la orden).

La API proporciona los hechos sin procesar; la interpretación, la creación del historial y el análisis corresponden a la aplicación.
