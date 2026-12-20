# Contar posiciones abiertas (`count_open_positions`)

> **Método de Sugar:** devuelve el número de posiciones abiertas; también permite filtrar el recuento por símbolo.

**Información de la API:**

* **Método:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Devuelve:** el número de posiciones como entero
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Filtra por símbolo (`None` = cuenta todos) |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `int` | Número de posiciones abiertas (0 si no hay ninguna) |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Cuenta las posiciones abiertas.
- Permite filtrar el recuento por símbolo.
- Devuelve el número como un entero.
- Devuelve `0` cuando no hay posiciones.

**Comportamiento:**

- Si no se indica un símbolo, cuenta todas las posiciones.
- Si se indica un símbolo, cuenta solo las posiciones de ese símbolo.
- La comparación de símbolos distingue entre mayúsculas y minúsculas.
- Siempre devuelve un entero; nunca devuelve `None`.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.count_open_positions()
    ↓ llama a
MT5Service.get_opened_orders(sort_mode=0)
    ↓ cuenta len(position_infos)
    ↓ o suma 1 por cada pos cuyo símbolo coincide
    ↓ devuelve el recuento
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.get_opened_orders()`.
2. Si no se indica un símbolo, devuelve `len(position_infos)`.
3. Si se indica un símbolo, cuenta las posiciones que coinciden.
4. Devuelve el recuento como un entero.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Cuándo usarlo

**Usa `count_open_positions()` cuando:**

- Necesites saber cuántas posiciones hay abiertas.
- Quieras limitar el número máximo de posiciones.
- Quieras supervisar el número de posiciones.
- Necesites generar estadísticas o informes.

**No lo uses cuando:**

- Solo quieras comprobar si existe alguna posición; usa `has_open_position()`.
- Necesites consultar los detalles de las posiciones; usa `get_open_positions()`.
- Necesites localizar una posición concreta; usa `get_position_by_ticket()`.

---

## 🔗 Ejemplos

### Ejemplo 1: recuento básico de posiciones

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

    # Cuenta todas las posiciones
    total = await sugar.count_open_positions()
    print(f"Posiciones abiertas en total: {total}")

    # Cuenta las posiciones por símbolo
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```


### Ejemplo 2: limitar el número máximo de posiciones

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

    # Comprueba el límite antes de abrir una posición
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posición abierta #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Se alcanzó el máximo de posiciones ({max_positions})")
```


### Ejemplo 3: límite específico por símbolo

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Cuenta las posiciones de EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Posición de {symbol} abierta ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Se alcanzó el máximo de posiciones de {symbol}")
```


---

## Errores frecuentes

**Error 1: no tener en cuenta las mayúsculas y minúsculas del símbolo**
```python
# ERROR: las mayúsculas y minúsculas del símbolo importan
count = await sugar.count_open_positions("eurusd")
# Devuelve 0 si las posiciones tienen el símbolo "EURUSD"
```


**Solución:** usa el símbolo en mayúsculas
```python
count = await sugar.count_open_positions("EURUSD")
```


**Error 2: esperar `None` en lugar de `0`**
```python
# count_open_positions devuelve 0, no None
count = await sugar.count_open_positions()

if count:  # Funciona porque 0 se evalúa como falso
    print("Hay posiciones abiertas")
```


**Solución:** compara el valor explícitamente o comprueba su veracidad
```python
# Ambas opciones funcionan
if count > 0:
    print("Hay posiciones abiertas")

if count:
    print("Hay posiciones abiertas")
```


**Error 3: no guardar el recuento para reutilizarlo**
```python
# Ineficiente: cuenta una y otra vez dentro del bucle
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Obtiene todas las posiciones en cada iteración
        pass
```


**Solución:** guarda el recuento si vas a consultarlo varias veces
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Usa el valor guardado
        pass
```


---

## Consejos avanzados

**Consejo 1: comprobar la capacidad restante para abrir posiciones**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Devuelve cuántas posiciones más se pueden abrir."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Uso
remaining = await get_remaining_capacity(sugar)
print(f"Puedes abrir {remaining} posiciones más")
```


**Consejo 2: analizar la distribución por símbolo**
```python
# Analiza cómo se distribuyen las posiciones entre los símbolos
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} posiciones")
```


**Consejo 3: esperar hasta alcanzar el recuento esperado**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Espera hasta que el número de posiciones alcance el valor esperado."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Se alcanzaron {current} posiciones")
            break

        print(f"Esperando... {current}/{expected_count}")
        await asyncio.sleep(2)
```


---

## 📚 Véase también

- [has_open_position](has_open_position.md) - Comprobar si hay posiciones abiertas
- [get_open_positions](get_open_positions.md) - Obtener todas las posiciones abiertas
- [get_positions_by_symbol](get_positions_by_symbol.md) - Obtener las posiciones de un símbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Cerrar todas las posiciones
