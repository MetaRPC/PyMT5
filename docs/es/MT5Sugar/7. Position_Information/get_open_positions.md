# Obtener todas las posiciones abiertas (`get_open_positions`)

> **Método de Sugar:** devuelve una lista con todas las posiciones abiertas en ese momento.

**Información de la API:**

* **Método:** `sugar.get_open_positions()`
* **Devuelve:** una lista de objetos de posición
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_open_positions(self)
```


---

## 🔽 Parámetros de entrada

No recibe parámetros.

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `list[PositionInfo]` | Lista de todas las posiciones abiertas; está vacía si no hay ninguna |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Obtiene del terminal todas las posiciones que están abiertas en ese momento.
- Devuelve los resultados como una lista de Python.
- Cada posición incluye información completa, como el ticket, el símbolo, el volumen y el beneficio.
- Devuelve una lista vacía si no hay posiciones abiertas.

**Comportamiento:**

- Devuelve objetos de posición con sus datos, no un resumen.
- La lista puede estar vacía si no hay posiciones.
- Cada posición incluye campos como `ticket`, `symbol`, `type`, `volume`, `price_open`, `profit`, `sl` y `tp`.
- Las posiciones se ordenan con el modo predeterminado (`0`).

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_open_positions()
    ↓ llama a
MT5Service.get_opened_orders(sort_mode=0)
    ↓ llama a
MT5Account.opened_orders()
    ↓ solicitud gRPC con protobuf
TradingHelperService.OpenedOrders()
    ↓ terminal MT5
    ↓ devuelve la lista position_infos
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.get_opened_orders()` con `sort_mode=0`.
2. Service reenvía la solicitud a `Account.opened_orders()`.
3. Account envía una solicitud gRPC al terminal.
4. El terminal devuelve todas las posiciones abiertas.
5. Sugar obtiene de `position_infos` una lista de Python.
6. Devuelve la lista, que puede estar vacía.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Cuándo usarlo

**Usa `get_open_positions()` cuando:**

- Necesites recorrer todas las posiciones.
- Quieras consultar los datos de las posiciones.
- Necesites crear filtros personalizados para las posiciones.
- Quieras supervisar todas las operaciones activas.

**No lo uses cuando:**

- Solo necesites contar las posiciones; usa `count_open_positions()`.
- Solo quieras comprobar si hay posiciones; usa `has_open_position()`.
- Necesites una posición concreta; usa `get_position_by_ticket()`.

---

## 🔗 Ejemplos

### Ejemplo 1: mostrar todas las posiciones

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtiene todas las posiciones
    positions = await sugar.get_open_positions()

    if not positions:
        print("No hay posiciones abiertas")
    else:
        print(f"Posiciones abiertas: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lotes, "
                  f"beneficio: ${pos.profit:.2f}")

# Salida:
# Open positions: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```


### Ejemplo 2: calcular estadísticas

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Calcula las estadísticas
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Posiciones en total: {len(positions)}")
        print(f"Volumen total: {total_volume} lotes")
        print(f"Beneficio total: ${total_profit:.2f}")
        print(f"Rentables: {profitable}; con pérdidas: {losing}")
```


### Ejemplo 3: cerrar todas las posiciones rentables

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Se cerró #{pos.ticket} con un beneficio de ${pos.profit:.2f}")

    print(f"Posiciones rentables cerradas: {closed_count}")
```


---

## Errores frecuentes

**Error 1: dar por hecho que la lista siempre contiene posiciones**
```python
# ERROR: provoca una excepción si no hay posiciones
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError si la lista está vacía
```


**Solución:** comprueba siempre si la lista está vacía
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("No hay posiciones abiertas")
```


**Error 2: modificar la lista mientras se recorre**
```python
# ERROR: modifica la lista mientras la recorre
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # La lista puede cambiar durante el recorrido
```


**Solución:** recorre una copia o guarda primero los tickets
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```


**Error 3: no tener en cuenta el tipo de posición**
```python
# Trata todas las posiciones como BUY
for pos in positions:
    # ¡pos.type también puede ser SELL!
    pass
```


**Solución:** comprueba el tipo de posición
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Posición BUY: {pos.symbol}")
    else:  # SELL
        print(f"Posición SELL: {pos.symbol}")
```


---

## Consejos avanzados

**Consejo 1: filtrar por varios criterios**
```python
positions = await sugar.get_open_positions()

# Obtiene las posiciones rentables de instrumentos cuyo símbolo contiene EUR
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Se encontraron {len(eur_profitable)} posiciones rentables de EUR con volumen alto")
```


**Consejo 2: agrupar por símbolo**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Agrupa las posiciones por símbolo
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} posiciones, "
          f"{total_volume} lotes, ${total_profit:.2f}")
```


**Consejo 3: ordenar por beneficio**

```python
positions = await sugar.get_open_positions()

# Ordena las posiciones por beneficio, de mayor a menor
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Mejores resultados:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```


---

## 📚 Véase también

- [get_position_by_ticket](get_position_by_ticket.md) - Obtener una posición concreta
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtrar por símbolo
- [count_open_positions](count_open_positions.md) - Obtener el número de posiciones
- [has_open_position](has_open_position.md) - Comprobar si existen posiciones
