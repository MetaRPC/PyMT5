# Obtener el P/L flotante total (`get_total_profit`)

> **Método de Sugar:** devuelve el P/L no realizado de todas las posiciones abiertas.

**Información de la API:**

* **Método:** `sugar.get_total_profit()`
* **Devuelve:** el P/L flotante total como `float`
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_total_profit(self) -> float
```


---

## 🔽 Parámetros de entrada

No recibe parámetros.

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `float` | P/L flotante total en la divisa de la cuenta (positivo = beneficio; negativo = pérdida) |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Suma el P/L de todas las posiciones abiertas.
- Devuelve el P/L no realizado total.
- Devuelve `0.0` si no hay posiciones.
- Expresa el resultado en la divisa de la cuenta (USD, EUR, etc.).

**Comportamiento:**

- Incluye todas las posiciones abiertas.
- Un valor positivo representa un beneficio total.
- Un valor negativo representa una pérdida total.
- Si no hay posiciones, devuelve `0.0`, no `None`.
- Solo incluye P/L flotante, es decir, no realizado.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_total_profit()
    ↓ llama a
MT5Service.get_opened_orders(sort_mode=0)
    ↓ suma todos los valores pos.profit
    ↓ devuelve el total
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.get_opened_orders()`.
2. Sugar recorre la lista `position_infos`.
3. Suma el valor `pos.profit` de cada posición.
4. Devuelve la suma total.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Cuándo usarlo

**Usa `get_total_profit()` cuando:**

- Quieras supervisar el rendimiento general de la cuenta.
- Necesites gestionar el riesgo, por ejemplo, cerrar todo si la pérdida supera un límite.
- Quieras llevar un seguimiento diario de las ganancias y pérdidas.
- Necesites establecer límites de P/L para toda la cuenta.

**No lo uses cuando:**

- Necesites el P/L de un símbolo concreto; usa `get_profit_by_symbol()`.
- Necesites el beneficio realizado; usa los métodos del historial.
- Necesites consultar la propiedad de beneficio flotante; usa `get_floating_profit()`.

---

## 🔗 Ejemplos

### Ejemplo 1: consultar el P/L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Consulta el P/L total
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Beneficio total: ${total:.2f}")
    elif total < 0:
        print(f"Pérdida total: ${abs(total):.2f}")
    else:
        print("Equilibrio o no hay posiciones")
```


### Ejemplo 2: cerrar todas las posiciones al alcanzar el límite de pérdida

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Cierra todas las posiciones si la pérdida supera $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"P/L actual: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Se alcanzó la pérdida máxima (${total_profit:.2f}); se cierran todas las posiciones")
            closed = await sugar.close_all_positions()
            print(f"Posiciones cerradas: {closed}")
            break

        await asyncio.sleep(5)
```


### Ejemplo 3: alcanzar un objetivo de beneficio

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Abre varias posiciones
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Supervisando hasta alcanzar un beneficio total de ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Objetivo alcanzado: ${total:.2f}")

            # Cierra todas las posiciones para materializar el beneficio
            await sugar.close_all_positions()
            break

        print(f"Actual: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```


---

## Errores frecuentes

**Error 1: confundirlo con la propiedad `floating_profit`**
```python
# Ambos métodos hacen lo mismo, pero se llaman de forma distinta
total1 = await sugar.get_total_profit()      # Método
total2 = await sugar.get_floating_profit()   # También es un método (grupo Account_Properties)

# Usa get_floating_profit() del grupo Account_Properties
```


**Error 2: esperar `None` en lugar de `0`**
```python
# Si no hay posiciones, devuelve 0.0, no None
profit = await sugar.get_total_profit()

if profit:  # 0.0 se evalúa como falso, pero es un valor válido
    print("Hay ganancias o pérdidas")
```


**Solución:** compara el valor explícitamente
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P/L: ${profit:.2f}")
else:
    print("No hay P/L o no hay posiciones")
```


**Error 3: usarlo para consultar el beneficio realizado**
```python
# ERROR: get_total_profit() solo muestra el P/L de las posiciones ABIERTAS
# No incluye el beneficio de las posiciones cerradas
profit = await sugar.get_total_profit()
# Este valor solo representa el beneficio flotante (no realizado)
```


**Solución:** usa los métodos del historial para consultar el beneficio realizado
```python
# Beneficio flotante (posiciones abiertas)
floating = await sugar.get_total_profit()

# Beneficio realizado (posiciones cerradas hoy)
# realized = await sugar.get_profit_today()

print(f"Flotante: ${floating:.2f}")
# print(f"Realizado: ${realized:.2f}")
```


---

## Consejos avanzados

**Consejo 1: calcular el porcentaje de beneficio**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"P/L flotante: ${profit:.2f} ({profit_pct:+.2f}%)")
```


**Consejo 2: comparar el P/L con el margen utilizado**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Rentabilidad sobre el margen: {return_on_margin:+.2f}%")
```


**Consejo 3: registrar los cambios del P/L**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Registra el cambio si es de al menos $1
            print(f"El P/L cambió: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```


---

## 📚 Véase también

- [get_profit_by_symbol](get_profit_by_symbol.md) - Consultar el P/L de un símbolo
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Equivalente a get_total_profit
- [get_open_positions](get_open_positions.md) - Obtener todas las posiciones abiertas
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Cerrar todas las posiciones
