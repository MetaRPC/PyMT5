# Obtener todas las posiciones abiertas (`get_open_positions`)

> **Método de Sugar:** devuelve una lista con las posiciones abiertas en ese momento.

**API:** `sugar.get_open_positions()` devuelve `list[PositionInfo]`. Capa: HIGH (MT5Sugar).

## Firma

```python
async def get_open_positions(self)
```

## Parámetros y valor devuelto

No recibe parámetros. Devuelve una lista de objetos `PositionInfo`; la lista está vacía si no hay posiciones abiertas. Cada objeto puede incluir `ticket`, `symbol`, `type`, `volume`, `price_open`, `profit`, `sl` y `tp`. Se usa el modo de ordenación predeterminado (`0`).

## 🏛️ Conceptos esenciales

Obtiene las posiciones abiertas del terminal y las devuelve como objetos Python, no como un resumen. La lista puede estar vacía.

## ⚡ Qué ocurre internamente

`MT5Sugar.get_open_positions()` llama a `MT5Service.get_opened_orders(sort_mode=0)`, que consulta `MT5Account.opened_orders()` por gRPC. Sugar devuelve la lista `position_infos`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1338`, `src/pymt5/mt5_service.py:742`, `package/MetaRpcMT5/helpers/mt5_account.py:1316`.

## Cuándo usarlo

Úsalo para recorrer posiciones, consultar sus datos o crear filtros propios. Para contar posiciones, usa `count_open_positions()`; para comprobar si existe alguna, `has_open_position()`; para obtener una posición concreta, `get_position_by_ticket()`.

## 🔗 Ejemplos

### Mostrar las posiciones

```python
positions = await sugar.get_open_positions()
if not positions:
    print("No hay posiciones abiertas")
else:
    for pos in positions:
        side = "BUY" if pos.type == 0 else "SELL"
        print(f"#{pos.ticket} {side} {pos.symbol}: {pos.volume} lotes, P/L {pos.profit:.2f}")
```

### Filtrar por símbolo

```python
positions = await sugar.get_open_positions()
eurusd_positions = [pos for pos in positions if pos.symbol == "EURUSD"]
for pos in eurusd_positions:
    print(f"#{pos.ticket}: {pos.volume} lotes; beneficio {pos.profit:.2f}")
```

### Cerrar posiciones rentables

```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions if pos.profit > 0]

# Recorre los tickets recopilados; la lista de posiciones puede cambiar al cerrar.
for ticket in tickets:
    success = await sugar.close_position(ticket)
    print(f"Cierre de #{ticket}: {'correcto' if success else 'fallido'}")
```

## Errores frecuentes

- **Suponer que la lista nunca está vacía:** comprueba la lista antes de acceder a `positions[0]`.
- **Cerrar posiciones mientras recorres la lista original:** guarda primero los tickets y luego realiza los cierres.
- **Tratar todos los tipos como BUY:** comprueba `pos.type` antes de interpretar la dirección.

## Consejos

```python
from collections import defaultdict

positions = await sugar.get_open_positions()
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, items in by_symbol.items():
    volume = sum(p.volume for p in items)
    profit = sum(p.profit for p in items)
    print(f"{symbol}: {len(items)} posiciones, {volume} lotes, P/L {profit:.2f}")
```

## 📚 Véase también

- [get_position_by_ticket](get_position_by_ticket.md): obtener una posición concreta
- [get_positions_by_symbol](get_positions_by_symbol.md): filtrar por símbolo
- [count_open_positions](count_open_positions.md): contar las posiciones abiertas
- [has_open_position](has_open_position.md): comprobar si existen posiciones
