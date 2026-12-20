# Obtener el beneficio histórico (`get_profit`)

> **Método de Sugar:** calcula el beneficio o la pérdida realizados durante el período indicado.

**Información de la API:**

* **Método:** `sugar.get_profit(period, from_date, to_date)`
* **Devuelve:** el beneficio total como `float`
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `period` | `Period` | No | `Period.TODAY` | Período: `TODAY`, `YESTERDAY`, `THIS_WEEK`, `THIS_MONTH` o `CUSTOM` |
| `from_date` | `Optional[date]` | No | `None` | Fecha inicial (obligatoria si `period=CUSTOM`) |
| `to_date` | `Optional[date]` | No | `None` | Fecha final (obligatoria si `period=CUSTOM`) |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `float` | Beneficio o pérdida realizados totales en la divisa de la cuenta (positivo = beneficio; negativo = pérdida) |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Obtiene las posiciones cerradas del período indicado.
- Suma el campo `profit` de todas las operaciones.
- Devuelve el P/L realizado total.
- Devuelve `0.0` si no hay operaciones.

**Comportamiento:**

- Solo incluye posiciones cerradas, es decir, beneficio realizado.
- Incluye tanto beneficios como pérdidas.
- No resta la comisión ni el swap; para obtener el desglose, usa `get_daily_stats()`.
- Si no hay operaciones, devuelve `0.0`, no `None`.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_profit()
    ↓ llama a
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ suma order.profit de todas las operaciones
    ↓ devuelve el total
```


**Secuencia de llamadas:**

1. Sugar llama a `get_deals()` para obtener las operaciones del período.
2. Sugar suma el campo `order.profit` de todas ellas.
3. Devuelve la suma total.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Llamada a get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Métodos de conveniencia

Todos estos métodos llaman internamente a `get_profit()` con distintos períodos:

```python
# Beneficio de hoy
profit = await sugar.get_profit_today()
# Equivale a: await sugar.get_profit(Period.TODAY)

# Beneficio de esta semana (del lunes hasta hoy)
profit = await sugar.get_profit_this_week()
# Equivale a: await sugar.get_profit(Period.THIS_WEEK)

# Beneficio de este mes
profit = await sugar.get_profit_this_month()
# Equivale a: await sugar.get_profit(Period.THIS_MONTH)

# Intervalo de fechas personalizado
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```


---

## Cuándo usarlo

**Usa `get_profit()` cuando:**

- Necesites consultar rápidamente el resultado de un período.
- Quieras hacer un seguimiento del rendimiento diario, semanal o mensual.
- Quieras comparar la rentabilidad de distintos períodos.
- Necesites generar informes de rendimiento.

**No lo uses cuando:**

- Necesites los detalles de cada operación; usa `get_deals()`.
- Necesites el desglose de comisiones y swap; usa `get_daily_stats()`.
- Necesites el beneficio flotante; usa `get_total_profit()`.

---

## 🔗 Ejemplos

### Ejemplo 1: rendimiento de hoy

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Consulta el beneficio de hoy
    profit = await sugar.get_profit(Period.TODAY)
    # También puedes usar: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Beneficio de hoy: ${profit:.2f}")
    elif profit < 0:
        print(f"Pérdida de hoy: ${abs(profit):.2f}")
    else:
        print("Equilibrio o no hubo operaciones hoy")

# Salida:
# Today's profit: $125.50
```


### Ejemplo 2: seguimiento del rendimiento semanal

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Consulta el beneficio de esta semana
    weekly = await sugar.get_profit_this_week()

    # Obtiene el saldo para calcular el porcentaje
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print("Rendimiento de esta semana:")
    print(f"  Beneficio: ${weekly:.2f}")
    print(f"  Rentabilidad: {weekly_pct:+.2f}%")
```


### Ejemplo 3: comparar resultados mensuales

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Compara los últimos 3 meses
    months = [
        ("Enero", date(2024, 1, 1), date(2024, 1, 31)),
        ("Febrero", date(2024, 2, 1), date(2024, 2, 29)),
        ("Marzo", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Rendimiento mensual:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Salida:
# Monthly Performance:
#   January: $+250.30
#   February: $-45.20
#   March: $+180.50
```


---

## Errores frecuentes

**Error 1: confundir el beneficio realizado con el flotante**
```python
# get_profit() = beneficio REALIZADO (posiciones cerradas)
realized = await sugar.get_profit_today()

# get_total_profit() = beneficio FLOTANTE (posiciones abiertas)
floating = await sugar.get_total_profit()

# Son valores distintos
print(f"Realizado: ${realized:.2f}")
print(f"Flotante: ${floating:.2f}")
```


**Error 2: esperar `None` en lugar de `0`**
```python
# Si no hay operaciones, devuelve 0.0, no None
profit = await sugar.get_profit_today()

if profit:  # 0.0 se evalúa como falso, pero es válido
    print("Hubo beneficio o pérdida")
```


**Solución:** comprueba el signo explícitamente
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Beneficio: ${profit:.2f}")
elif profit < 0:
    print(f"Pérdida: ${abs(profit):.2f}")
else:
    print("No hubo operaciones o el resultado fue de equilibrio")
```


**Error 3: no tener en cuenta las comisiones ni el swap**
```python
# get_profit() solo suma el campo order.profit
# No resta la comisión ni el swap por separado
profit = await sugar.get_profit_today()
# Este es el beneficio bruto, no el neto
```


**Solución:** usa get_daily_stats() para consultar el desglose
```python
stats = await sugar.get_daily_stats()
print(f"Beneficio bruto: ${stats.total_profit:.2f}")
print(f"Comisión: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Beneficio neto: ${stats.net_profit:.2f}")
```


---

## Consejos avanzados

**Consejo 1: establecer un objetivo diario de beneficio**
```python
# Define el objetivo diario de beneficio
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Objetivo alcanzado: ${profit:.2f}")

    # Deja de operar durante el resto del día
    await sugar.close_all_positions()
```


**Consejo 2: comparar el resultado de hoy con el de ayer**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Hoy: ${today:.2f}")
print(f"Ayer: ${yesterday:.2f}")
print(f"Cambio: ${change:+.2f}")
```


**Consejo 3: calcular el beneficio por día de la semana**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Calcula el beneficio medio por día de la semana."""
    from collections import defaultdict

    # Obtiene los datos del último mes
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=lun, 6=dom
        by_weekday[weekday].append(deal.profit)

    days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: promedio de ${avg:.2f}")
```


---

## 📚 Véase también

- [get_deals](get_deals.md) - Obtener operaciones históricas
- [get_daily_stats](get_daily_stats.md) - Consultar estadísticas diarias con comisión y swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Consultar el P/L flotante de las posiciones abiertas
