# Contar posiciones abiertas (`count_open_positions`)

> **Método de Sugar:** devuelve el número de posiciones abiertas, con la opción de filtrar por símbolo.

**API:** `sugar.count_open_positions(symbol: Optional[str] = None)` devuelve un entero. Capa: HIGH (MT5Sugar).

## Firma

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

## 🔽 Parámetros y valor devuelto

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `symbol` | `Optional[str]` | No | `None` | Filtra por símbolo; `None` cuenta todas las posiciones |

Devuelve un `int`: número de posiciones abiertas, o `0` si no hay ninguna. La comparación del símbolo distingue mayúsculas y minúsculas.

## 🏛️ Conceptos esenciales

- Sin símbolo, cuenta todas las posiciones.
- Con símbolo, cuenta solo las posiciones cuyo símbolo coincide exactamente.
- Siempre devuelve un entero, nunca `None`.

## ⚡ Qué ocurre internamente

Llama a `MT5Service.get_opened_orders(sort_mode=0)` y devuelve `len(position_infos)` o cuenta las posiciones coincidentes.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1368`, `src/pymt5/mt5_service.py:742`.

## Cuándo usarlo

Úsalo para consultar el número de posiciones, imponer un límite o generar estadísticas. Para comprobar solo si existe alguna posición, usa `has_open_position()`; para obtener detalles, usa `get_open_positions()` o `get_position_by_ticket()`.

## 🔗 Ejemplos

### Contar todas las posiciones o filtrar por símbolo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    total = await sugar.count_open_positions()
    eurusd_count = await sugar.count_open_positions("EURUSD")
    print(f"Total de posiciones abiertas: {total}")
    print(f"Posiciones EURUSD: {eurusd_count}")
```

### Limitar el número máximo

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5
    current_count = await sugar.count_open_positions()
    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posición abierta #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Se alcanzó el límite de {max_positions} posiciones")
```

### Limitar posiciones por símbolo

```python
async def symbol_limits():
    max_eurusd = 2
    current = await sugar.count_open_positions("EURUSD")
    if current < max_eurusd:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
        print(f"Posición EURUSD abierta: #{ticket}")
    else:
        print(f"Se alcanzó el límite de posiciones EURUSD ({max_eurusd})")
```

## Errores frecuentes

- **Olvidar el filtro:** `count_open_positions()` sin argumento cuenta todos los símbolos.
- **Diferencia entre mayúsculas y minúsculas:** usa el nombre del símbolo tal como lo devuelve el terminal.
- **Confundir posiciones y órdenes pendientes:** el método cuenta posiciones abiertas, no órdenes pendientes.

## Consejos

Consulta el recuento antes de abrir posiciones y vuelve a comprobarlo después de ejecutar órdenes si otros procesos pueden operar en la misma cuenta.

## 📚 Véase también

- [has_open_position](has_open_position.md): comprobar si existe una posición
- [get_open_positions](get_open_positions.md): obtener las posiciones abiertas
- [get_position_by_ticket](get_position_by_ticket.md): buscar una posición por ticket
