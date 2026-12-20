## on_positions_and_pending_orders_tickets — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra un **escenario completo de uso** del método de streaming de bajo nivel `on_positions_and_pending_orders_tickets()` para seguir los cambios en el estado de trading de la cuenta y convertirlos en eventos definidos por el usuario.

Idea principal:

> El servidor **no indica qué ha ocurrido exactamente**: solo devuelve el estado actual.
> La interpretación se realiza en el cliente.

---

## Firma del método

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Ejemplo de código — Registrar los cambios de tickets en un archivo

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Explicación detallada paso a paso

---

### 1️⃣ Inicializar el estado local

```python
prev_positions = set()
prev_orders = set()
```

El código crea **un estado local** que utilizará para realizar comparaciones.

El método de la API no conserva un historial ni conoce las llamadas anteriores.

---

### 2️⃣ Abrir el archivo de registro

```python
with open('ticket_changes.log', 'w') as logfile:
```

Esto es responsabilidad de la aplicación:

* elegir el formato del archivo;
* elegir el método de almacenamiento;
* definir la política de escritura.

La API no interviene en ello.

---

### 3️⃣ Suscribirse al flujo de actualizaciones

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

En esta etapa:

* se crea un flujo de larga duración;
* el servidor envía periódicamente **instantáneas completas**;
* el bucle continúa hasta que se cancela el flujo.

---

### 4️⃣ Recibir la instantánea actual

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Cada actualización contiene:

* la lista completa de identificadores de tickets de posiciones;
* la lista completa de identificadores de tickets de órdenes pendientes.

Esto es **estado**, no un evento.

---

### 5️⃣ Calcular las diferencias en la aplicación

```python
current_positions - prev_positions
prev_positions - current_positions
```

Aquí se realiza el trabajo principal en el cliente:

* determinar qué elementos aparecieron;
* determinar cuáles desaparecieron.

La API **deliberadamente** no hace este trabajo por el usuario.

---

### 6️⃣ Interpretar las diferencias como eventos

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

En esta etapa, la aplicación:

* asigna significado a los cambios;
* define sus propios tipos de eventos;
* decide cuáles son importantes.

---

### 7️⃣ Registrar el resultado

```python
logfile.write(...)
logfile.flush()
```

El resultado del procesamiento:

* se guarda;
* se puede enviar a otro sistema;
* puede utilizarse para auditorías.

---

### 8️⃣ Actualizar el estado de referencia

```python
prev_positions = current_positions
prev_orders = current_orders
```

Así se completa el ciclo de procesamiento y el código queda listo para la siguiente instantánea.

---

## Responsabilidad del método de bajo nivel

**`on_positions_and_pending_orders_tickets()`**:

* devuelve el estado actual de los identificadores de tickets;
* no analiza los cambios;
* no clasifica los eventos.

**Lógica de la aplicación:**

* conserva el estado;
* calcula las diferencias;
* interpreta los eventos;
* decide qué hacer con ellos.

---

## Resumen

Este método sirve de base para crear **lógica basada en el estado**, por ejemplo:

* registradores;
* auditorías;
* alertas;
* sincronización con sistemas externos.

Se mantiene deliberadamente en un nivel bajo y deja toda la interpretación a cargo de la aplicación.