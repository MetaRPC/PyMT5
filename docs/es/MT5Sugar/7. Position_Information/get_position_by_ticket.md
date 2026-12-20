# Obtener una posición por ticket (`get_position_by_ticket`)

> **Método de Sugar:** devuelve una posición concreta a partir de su número de ticket.

**Información de la API:**

* **Método:** `sugar.get_position_by_ticket(ticket)`
* **Devuelve:** un objeto de posición o `None` si no encuentra la posición
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_position_by_ticket(self, ticket: int)
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `ticket` | `int` | Sí | - | Número de ticket de la posición que se busca |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `PositionInfo \| None` | Objeto de posición si se encuentra; `None` si no se encuentra |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Busca una posición por su número de ticket.
- Si la encuentra, devuelve toda la información de la posición.
- Si no la encuentra, devuelve `None`.
- Busca entre todas las posiciones abiertas.

**Comportamiento:**

- Si no encuentra la posición, devuelve `None` en lugar de lanzar una excepción.
- Solo busca posiciones abiertas; no busca en las cerradas.
- Devuelve la primera coincidencia; los tickets son únicos.
- El objeto devuelto contiene todos los campos de la posición.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_position_by_ticket()
    ↓ llama a
MT5Service.get_opened_orders(sort_mode=0)
    ↓ recorre position_infos
    ↓ busca el ticket coincidente
    ↓ devuelve la posición o None
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.get_opened_orders()`.
2. Sugar recorre la lista `position_infos`.
3. Compara `pos.ticket` con el ticket solicitado.
4. Si encuentra una coincidencia, devuelve el objeto de posición.
5. Si no encuentra ninguna, devuelve `None`.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Cuándo usarlo

**Usa `get_position_by_ticket()` cuando:**

- Necesites consultar los datos de una posición concreta.
- Tengas el ticket de una operación anterior.
- Quieras comprobar si una posición concreta sigue abierta.
- Quieras supervisar una operación específica.

**No lo uses cuando:**

- Necesites todas las posiciones; usa `get_open_positions()`.
- Solo quieras comprobar si hay posiciones; usa `has_open_position()`.
- Necesites buscar posiciones por símbolo; usa `get_positions_by_symbol()`.

---

## 🔗 Ejemplos

### Ejemplo 1: comprobar el estado de una posición

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Abre una posición
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posición abierta: #{ticket}")

    # Más adelante, obtiene los datos de la posición
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print("Posición encontrada:")
        print(f"  Símbolo: {position.symbol}")
        print(f"  Volumen: {position.volume}")
        print(f"  Beneficio: ${position.profit:.2f}")
    else:
        print(f"No se encontró la posición #{ticket} (¿ya se cerró?)")
```


### Ejemplo 2: supervisar una posición hasta alcanzar un objetivo

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Abre una posición
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Supervisando la posición #{ticket} hasta alcanzar un beneficio de ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("La posición se cerró (se alcanzó SL/TP o se cerró manualmente)")
            break

        print(f"Beneficio actual: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Se alcanzó el objetivo; se cierra la posición")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```


### Ejemplo 3: comprobar varias posiciones

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Abre varias posiciones
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Más adelante, comprueba cuáles siguen abiertas
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Siguen abiertas: {len(still_open)}")
    print(f"Cerradas: {len(closed)}")
```


---

## Errores frecuentes

**Error 1: no comprobar si el resultado es `None`**
```python
# ERROR: provoca una excepción si la posición ya se cerró
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError si position es None
```


**Solución:** comprueba siempre si el resultado es `None`
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("No se encontró la posición")
```


**Error 2: usar un ticket incorrecto**
```python
# Ticket devuelto al colocar una orden pendiente
order_ticket = await sugar.buy_limit(price=1.0840)

# ERROR: el ticket de la orden pendiente no identifica una posición abierta
position = await sugar.get_position_by_ticket(order_ticket)
# Devuelve None hasta que la orden se ejecute
```


**Solución:** distingue entre los tickets de órdenes y los de posiciones
```python
# Cuando se ejecuta una orden LIMIT, se convierte en una posición con el mismo ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Espera a que se ejecute la orden...
# Entonces se convierte en una posición
position = await sugar.get_position_by_ticket(order_ticket)
```


**Error 3: hacer llamadas repetidas en un bucle muy rápido**
```python
# Ineficiente: obtiene repetidamente todas las posiciones
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Obtiene TODAS las posiciones en cada iteración
    await asyncio.sleep(0.1)  # ¡10 veces por segundo!
```


**Solución:** usa un intervalo de consulta razonable
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Una vez cada 5 segundos
```


---

## Consejos avanzados

**Consejo 1: guardar en caché los datos de la posición**

```python
# Evita buscar la posición repetidamente
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Reutiliza los datos guardados en varias operaciones
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lotes = ${profit:.2f}")
```


**Consejo 2: seguir una posición durante varias operaciones**
```python
# Abre y sigue una posición
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Un tiempo después
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Variación desde la entrada: {pips_moved:.1f} pips")
```


**Consejo 3: comprobar varios tickets en una sola consulta**

```python
async def check_tickets(sugar, tickets):
    """Comprueba varios tickets de forma eficiente."""
    # Obtiene todas las posiciones una sola vez
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filtra los resultados en memoria
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Uso
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Se encontraron {len(positions)} de {len(tickets)} posiciones")
```


---

## 📚 Véase también

- [get_open_positions](get_open_positions.md) - Obtener todas las posiciones abiertas
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtrar posiciones por símbolo
- [has_open_position](has_open_position.md) - Comprobar si existen posiciones
- [close_position](../6.%20Position_Management/close_position.md) - Cerrar una posición
