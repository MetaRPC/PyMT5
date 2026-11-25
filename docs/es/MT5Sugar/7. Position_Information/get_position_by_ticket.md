# Obtener una posición por ticket (`get_position_by_ticket`)

> **Método de Sugar:** devuelve la posición correspondiente a un número de ticket.

**API:** `sugar.get_position_by_ticket(ticket)` devuelve un objeto `PositionInfo` o `None` si no lo encuentra. Capa: HIGH (MT5Sugar).

## Firma

```python
async def get_position_by_ticket(self, ticket: int)
```

## 🔽 Parámetro

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `ticket` | `int` | Sí | — | Ticket de la posición que se busca |

## Valor devuelto

Devuelve `PositionInfo` si encuentra una posición abierta con ese ticket; de lo contrario, devuelve `None`. No genera una excepción cuando no encuentra el ticket. No busca en el historial de posiciones cerradas.

## 🏛️ Conceptos esenciales

Busca el ticket entre las posiciones abiertas y devuelve el primer resultado coincidente. Los tickets identifican posiciones de forma única.

## ⚡ Qué ocurre internamente

Obtiene las posiciones con `MT5Service.get_opened_orders(sort_mode=0)`, recorre `position_infos` y compara `pos.ticket` con el valor solicitado.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1343`, `src/pymt5/mt5_service.py:742`.

## Cuándo usarlo

Úsalo para consultar o supervisar una posición concreta si ya tienes su ticket. Para obtener todas las posiciones, usa `get_open_positions()`; para comprobar si hay alguna, `has_open_position()`; para filtrar por símbolo, `get_positions_by_symbol()`.

## 🔗 Ejemplos

### Consultar una posición

```python
ticket = await sugar.buy_market(volume=0.1)

# Más adelante, comprueba si sigue abierta
position = await sugar.get_position_by_ticket(ticket)
if position is None:
    print(f"La posición #{ticket} ya no está abierta")
else:
    print(f"{position.symbol}: {position.volume} lotes, P/L {position.profit:.2f}")
```

### Supervisar el beneficio

```python
position = await sugar.get_position_by_ticket(ticket)
if position is not None:
    print(f"Beneficio de #{ticket}: {position.profit:.2f}")
```

### Cerrar si se alcanza un objetivo

```python
position = await sugar.get_position_by_ticket(ticket)
if position is not None and position.profit >= 50:
    success = await sugar.close_position(ticket)
    print("Posición cerrada" if success else "No se pudo cerrar la posición")
```

## Errores frecuentes

- **Tratar `None` como un objeto:** comprueba el resultado antes de leer sus campos.
- **Buscar una posición ya cerrada:** este método solo consulta las posiciones abiertas.
- **Confundirlo con una búsqueda por símbolo:** para eso usa `get_positions_by_symbol()`.

## Consejos

Guarda el ticket que devuelve el método de apertura y vuelve a consultar el estado antes de modificar o cerrar la posición.

## 📚 Véase también

- [get_open_positions](get_open_positions.md): obtener todas las posiciones abiertas
- [get_positions_by_symbol](get_positions_by_symbol.md): filtrar posiciones por símbolo
- [count_open_positions](count_open_positions.md): contar las posiciones abiertas
- [has_open_position](has_open_position.md): comprobar si existe alguna
