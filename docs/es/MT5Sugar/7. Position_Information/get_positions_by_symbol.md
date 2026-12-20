# Obtener posiciones por símbolo (`get_positions_by_symbol`)

> **Método de Sugar:** devuelve todas las posiciones abiertas de un símbolo concreto.

**Información de la API:**

* **Método:** `sugar.get_positions_by_symbol(symbol)`
* **Devuelve:** una lista de posiciones del símbolo; puede estar vacía
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_positions_by_symbol(self, symbol: str)
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `str` | Sí | - | Símbolo de trading, por ejemplo, `"EURUSD"` |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `list[PositionInfo]` | Lista de posiciones del símbolo; está vacía si no hay ninguna |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Filtra todas las posiciones abiertas por símbolo.
- Devuelve una lista con las posiciones coincidentes.
- Devuelve una lista vacía si no hay coincidencias.
- La comparación de símbolos distingue entre mayúsculas y minúsculas.

**Comportamiento:**

- Devuelve una lista, que puede estar vacía.
- El símbolo debe coincidir exactamente.
- Incluye tanto posiciones BUY como SELL.
- Admite varias posiciones para un mismo símbolo.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_positions_by_symbol()
    ↓ llama a
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtra position_infos
    ↓ pos.symbol == symbol
    ↓ devuelve la lista filtrada
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.get_opened_orders()`.
2. Sugar filtra `position_infos` por símbolo.
3. Devuelve la lista de posiciones coincidentes.
4. Si no hay coincidencias, devuelve una lista vacía.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Cuándo usarlo

**Usa `get_positions_by_symbol()` cuando:**

- Quieras gestionar las posiciones de un símbolo concreto.
- Necesites calcular la exposición de un símbolo.
- Quieras cerrar todas las posiciones de un símbolo.
- Tu estrategia se centre en un símbolo específico.

**No lo uses cuando:**

- Necesites todas las posiciones; usa `get_open_positions()`.
- Solo necesites el recuento; usa `count_open_positions(symbol)`.
- Solo quieras comprobar si hay posiciones; usa `has_open_position(symbol)`.

---

## 🔗 Ejemplos

### Ejemplo 1: obtener las posiciones de EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtiene todas las posiciones de EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("No hay posiciones de EURUSD")
    else:
        print(f"Posiciones de EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lotes, "
                  f"${pos.profit:.2f}")

# Salida:
# EURUSD positions: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```


### Ejemplo 2: cerrar todas las posiciones de un símbolo

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Obtiene todas las posiciones de GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Cerrando {len(positions)} posiciones de {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Se cerró #{pos.ticket}")

    print(f"Posiciones cerradas: {closed}/{len(positions)}")
```


### Ejemplo 3: analizar la exposición de un símbolo

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Calcula la exposición neta
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Calcula las ganancias y pérdidas (P&L)
        total_profit = sum(p.profit for p in positions)

        print(f"Exposición de {symbol}:")
        print(f"  BUY: {buy_volume} lotes")
        print(f"  SELL: {sell_volume} lotes")
        print(f"  NET: {net_volume:+.2f} lotes")
        print(f"  P&L: ${total_profit:.2f}")
```


---

## Errores frecuentes

**Error 1: no tener en cuenta las mayúsculas y minúsculas**
```python
# ERROR: las mayúsculas y minúsculas del símbolo importan
positions = await sugar.get_positions_by_symbol("eurusd")
# Devuelve [] si las posiciones tienen el símbolo "EURUSD"
```


**Solución:** usa el nombre del símbolo en mayúsculas
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# También puedes convertirlo a mayúsculas
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```


**Error 2: dar por hecho que la lista nunca está vacía**
```python
# ERROR: provoca una excepción si no hay posiciones
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError si la lista está vacía
```


**Solución:** comprueba si la lista está vacía
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("No hay posiciones de EURUSD")
```


**Error 3: modificar la lista mientras se recorre**
```python
# ERROR: cierra posiciones mientras recorre la lista
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # La lista no se actualiza durante el recorrido
```


**Solución:** guarda primero los tickets
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```


---

## Consejos avanzados

**Consejo 1: calcular la posición neta**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Calcula la exposición neta (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Posición neta LONG: {net} lotes")
elif net < 0:
    print(f"Posición neta SHORT: {abs(net)} lotes")
else:
    print("Posición neutral (cubierta)")
```


**Consejo 2: encontrar la posición de mayor volumen**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Posición de mayor volumen: #{largest.ticket} ({largest.volume} lotes)")
```


**Consejo 3: consultar todos los símbolos de una vez**
```python
async def analyze_all_symbols(sugar):
    """Analiza la exposición de todos los símbolos negociados."""
    all_positions = await sugar.get_open_positions()

    # Agrupa por símbolo
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} posiciones, "
              f"{total_volume} lotes, ${total_profit:.2f}")
```


---

## 📚 Véase también

- [get_open_positions](get_open_positions.md) - Obtener todas las posiciones
- [get_position_by_ticket](get_position_by_ticket.md) - Obtener una posición concreta
- [count_open_positions](count_open_positions.md) - Contar por símbolo
- [get_profit_by_symbol](get_profit_by_symbol.md) - Consultar el beneficio por símbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Cerrar todas las posiciones de un símbolo
