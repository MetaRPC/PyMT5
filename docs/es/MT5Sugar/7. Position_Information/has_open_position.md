# Comprobar si hay posiciones abiertas (`has_open_position`)

> **Método de Sugar:** comprueba rápidamente si hay posiciones abiertas, con la opción de filtrar por símbolo.

**API:** `sugar.has_open_position(symbol: Optional[str] = None)` devuelve `True` si encuentra posiciones y `False` si no. Capa: HIGH (MT5Sugar).

## Firma

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

## 🔽 Parámetros y valor devuelto

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `symbol` | `Optional[str]` | No | `None` | Filtra por símbolo; `None` comprueba todos |

Devuelve `True` si existe al menos una posición que coincide con el filtro; de lo contrario, `False`. La comparación del símbolo distingue mayúsculas y minúsculas.

## 🏛️ Conceptos esenciales

- Sin símbolo, comprueba si hay alguna posición abierta en la cuenta.
- Con símbolo, comprueba solo ese símbolo.
- Devuelve un booleano y no incluye los detalles de las posiciones.

## ⚡ Qué ocurre internamente

Llama a `MT5Service.get_opened_orders(sort_mode=0)` y comprueba si la lista `position_infos` contiene alguna posición coincidente.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1359`, `src/pymt5/mt5_service.py:742`.

## Cuándo usarlo

Úsalo como comprobación rápida antes de una operación o para tomar decisiones según haya posiciones abiertas. Si necesitas el recuento, usa `count_open_positions()`; si necesitas datos, usa `get_open_positions()` o `get_position_by_ticket()`.

## 🔗 Ejemplos

### Comprobar antes de abrir

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posición abierta: #{ticket}")
    else:
        print("Ya hay posiciones abiertas; no se abre otra")
```

### Comprobar un símbolo concreto

```python
async def symbol_check():
    has_eurusd = await sugar.has_open_position("EURUSD")
    if has_eurusd:
        print("Ya hay una posición EURUSD abierta")
    else:
        print("No hay posiciones EURUSD abiertas")
```

### Evitar posiciones duplicadas por símbolo

```python
async def one_position_per_symbol(symbol):
    if await sugar.has_open_position(symbol):
        print(f"Ya existe una posición para {symbol}")
        return None
    return await sugar.buy_market(symbol=symbol, volume=0.1)
```

## Errores frecuentes

- **Comprobar solo el total de la cuenta:** pasa el símbolo si la condición se aplica a un instrumento concreto.
- **Esperar una lista de detalles:** el método devuelve solo `True` o `False`.
- **Confundir posiciones con órdenes pendientes:** comprueba posiciones abiertas; no es una consulta de órdenes pendientes.

## Consejos

Usa `has_open_position()` para una condición booleana sencilla y `count_open_positions()` si necesitas el número. Una comprobación seguida de una orden no impide por sí sola que otro proceso abra una posición al mismo tiempo.

## 📚 Véase también

- [count_open_positions](count_open_positions.md): contar las posiciones abiertas
- [get_open_positions](get_open_positions.md): obtener sus detalles
- [get_position_by_ticket](get_position_by_ticket.md): buscar una posición por ticket
