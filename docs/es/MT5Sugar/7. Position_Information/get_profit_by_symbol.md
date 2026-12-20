# Obtener el P/L por símbolo (`get_profit_by_symbol`)

> **Método de Sugar:** devuelve el P/L flotante total de un símbolo concreto.

**Información de la API:**

* **Método:** `sugar.get_profit_by_symbol(symbol)`
* **Devuelve:** el P/L flotante total del símbolo como `float`
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | P/L flotante total del símbolo en la divisa de la cuenta; positivo si hay ganancias y negativo si hay pérdidas |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Suma el P/L de todas las posiciones abiertas del símbolo indicado.
- Devuelve el P/L no realizado total de ese símbolo.
- Devuelve `0.0` si no hay posiciones de ese símbolo.
- Expresa el resultado en la divisa de la cuenta.

**Comportamiento:**

- La comparación de símbolos distingue entre mayúsculas y minúsculas.
- Incluye tanto posiciones BUY como SELL.
- Si no hay posiciones coincidentes, devuelve `0.0`.
- Solo devuelve el P/L flotante, es decir, el no realizado.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_profit_by_symbol()
    ↓ llama a
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtra por símbolo
    ↓ suma pos.profit cuando pos.symbol == symbol
    ↓ devuelve el total
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.get_opened_orders()`.
2. Sugar filtra `position_infos` por símbolo.
3. Suma `pos.profit` de las posiciones coincidentes.
4. Devuelve la suma total (`0.0` si no hay coincidencias).

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Cuándo usarlo

**Usa `get_profit_by_symbol()` cuando:**

- Quieras supervisar el rendimiento de un símbolo concreto.
- Necesites gestionar el riesgo por símbolo.
- Quieras comparar la rentabilidad de varios símbolos.
- Tu estrategia se centre en símbolos específicos.

**No lo uses cuando:**

- Necesites el beneficio total de todos los símbolos; usa `get_total_profit()`.
- Necesites el P/L de una posición concreta; consulta `position.profit`.
- Necesites el beneficio realizado; usa los métodos del historial.

---

## 🔗 Ejemplos

### Ejemplo 1: consultar el P/L de un símbolo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Consulta el P/L de EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"Beneficio de EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"Pérdida de EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD: equilibrio o no hay posiciones")
```


### Ejemplo 2: comparar el rendimiento de varios símbolos

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Rendimiento por símbolo:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "beneficio" if profit > 0 else "pérdida"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: no hay posiciones")
```


### Ejemplo 3: límite de pérdida por símbolo

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Cierra las posiciones de EURUSD si las pérdidas superan $50

    # Abre posiciones de EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Supervisando {symbol}; límite de pérdida: ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"P/L de {symbol}: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Se alcanzó la pérdida máxima; se cierran todas las posiciones de {symbol}")

            # Cierra todas las posiciones del símbolo
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Posiciones de {symbol} cerradas: {closed}")
            break

        await asyncio.sleep(5)
```


---

## Errores frecuentes

**Error 1: no tener en cuenta las mayúsculas y minúsculas del símbolo**
```python
# ERROR: las mayúsculas y minúsculas del símbolo importan
profit = await sugar.get_profit_by_symbol("eurusd")
# Devuelve 0.0 si las posiciones tienen el símbolo "EURUSD"
```


**Solución:** usa los símbolos en mayúsculas
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```


**Error 2: esperar `None` en lugar de `0`**
```python
# Devuelve 0.0 si no hay posiciones, no None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 se evalúa como falso
    print("Hay ganancias o pérdidas")
```


**Solución:** compara el valor explícitamente
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"P/L de EURUSD: ${profit:.2f}")
else:
    print("EURUSD está en equilibrio o no tiene posiciones")
```


**Error 3: no comprobar si hay posiciones**
```python
# Consulta el P/L de un símbolo sin posiciones
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Devuelve 0.0, por lo que no permite distinguir entre:
# 1. No hay posiciones
# 2. Hay posiciones cuyo P/L neto está en equilibrio
```


**Solución:** consulta primero el número de posiciones
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"Posiciones de XAUUSD: {count}; P/L: ${profit:.2f}")
else:
    print("No hay posiciones de XAUUSD")
```


---

## Consejos avanzados

**Consejo 1: encontrar el símbolo con mejor y peor rendimiento**
```python
# Obtiene todos los símbolos con operaciones abiertas
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Encuentra el símbolo con mejor rendimiento
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Mejor: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Peor: {worst_symbol} (${profits[worst_symbol]:.2f})")
```


**Consejo 2: consultar la exposición y el P/L de un símbolo**
```python
async def symbol_exposure(sugar, symbol):
    """Devuelve información completa sobre la exposición del símbolo."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Uso
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} posiciones, "
      f"{exposure['volume']} lotes, ${exposure['profit']:.2f}")
```


**Consejo 3: cerrar posiciones de símbolos que superen el límite de pérdidas**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Cierra las posiciones de los símbolos cuyas pérdidas superen el límite."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Se cerraron {closed} posiciones de {symbol} (pérdida: ${profit:.2f})")
```


---

## 📚 Véase también

- [get_total_profit](get_total_profit.md) - Consultar el P/L total de todos los símbolos
- [get_positions_by_symbol](get_positions_by_symbol.md) - Obtener las posiciones de un símbolo
- [count_open_positions](count_open_positions.md) - Contar las posiciones de un símbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Cerrar todas las posiciones de un símbolo
