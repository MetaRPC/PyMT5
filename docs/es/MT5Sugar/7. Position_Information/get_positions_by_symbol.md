# Obtener posiciones por símbolo (`get_positions_by_symbol`)

> **Método de Sugar:** devuelve todas las posiciones abiertas de un símbolo concreto.

**API:** `sugar.get_positions_by_symbol(symbol)` devuelve una lista de `PositionInfo`, que puede estar vacía. Capa: HIGH (MT5Sugar).

## Firma

```python
async def get_positions_by_symbol(self, symbol: str)
```

## 🔽 Parámetro y valor devuelto

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `symbol` | `str` | Sí | — | Símbolo de trading, por ejemplo `"EURUSD"` |

Devuelve una lista con las posiciones cuyo símbolo coincide exactamente. La lista está vacía si no hay coincidencias. La comparación distingue mayúsculas y minúsculas e incluye posiciones BUY y SELL.

## 🏛️ Conceptos esenciales

Filtra las posiciones abiertas por símbolo. Admite varias posiciones para un mismo símbolo; no devuelve órdenes pendientes.

## ⚡ Qué ocurre internamente

Obtiene `position_infos` mediante `MT5Service.get_opened_orders(sort_mode=0)` y conserva los elementos cuyo `pos.symbol == symbol`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1353`, `src/pymt5/mt5_service.py:742`.

## Cuándo usarlo

Úsalo para gestionar posiciones o calcular la exposición de un símbolo. Para obtener todas las posiciones, usa `get_open_positions()`; para contarlas, `count_open_positions(symbol)`; para comprobar si existen, `has_open_position(symbol)`.

## 🔗 Ejemplos

### Consultar posiciones EURUSD

```python
positions = await sugar.get_positions_by_symbol("EURUSD")
for pos in positions:
    side = "BUY" if pos.type == 0 else "SELL"
    print(f"#{pos.ticket} {side}, {pos.volume} lotes, P/L {pos.profit:.2f}")
```

### Sumar el volumen del símbolo

```python
positions = await sugar.get_positions_by_symbol("EURUSD")
total_volume = sum(pos.volume for pos in positions)
print(f"Volumen abierto en EURUSD: {total_volume} lotes")
```

### Cerrar las posiciones de un símbolo

```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [pos.ticket for pos in positions]
for ticket in tickets:
    success = await sugar.close_position(ticket)
    print(f"Cierre de #{ticket}: {'correcto' if success else 'fallido'}")
```

## Errores frecuentes

- **Símbolo con mayúsculas/minúsculas distintas:** la coincidencia es exacta.
- **Suponer que siempre hay resultados:** gestiona una lista vacía.
- **Esperar solo BUY o SELL:** el resultado puede contener ambos tipos.

## Consejos

Comprueba si la lista está vacía antes de acceder a un índice y guarda los tickets antes de cerrar varias posiciones.

## 📚 Véase también

- [get_open_positions](get_open_positions.md): obtener todas las posiciones
- [get_position_by_ticket](get_position_by_ticket.md): buscar por ticket
- [count_open_positions](count_open_positions.md): contar por símbolo
- [has_open_position](has_open_position.md): comprobar si hay posiciones
