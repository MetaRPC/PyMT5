# Obtener estadísticas diarias (`get_daily_stats`)

> **Método de Sugar:** devuelve estadísticas completas de trading para un día concreto.

**Información de la API:**

* **Método:** `sugar.get_daily_stats(target_date)`
* **Devuelve:** una instancia de `DailyStats` con las estadísticas completas
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `target_date` | `Optional[date]` | No | `None` | Fecha que se consulta; `None` significa hoy |

---

## Valor devuelto

El objeto `DailyStats` incluye estos campos:

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `date` | `date` | Fecha a la que corresponden las estadísticas |
| `deals_count` | `int` | Número de posiciones cerradas |
| `profit` | `float` | Beneficio o pérdida brutos totales |
| `commission` | `float` | Comisiones totales pagadas |
| `swap` | `float` | Swap total (coste de mantener posiciones abiertas durante la noche) |
| `volume` | `float` | Volumen total operado, en lotes |

**Campo calculado:**

- `net_profit = profit + commission + swap` (debes calcularlo manualmente)

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Obtiene todas las posiciones cerradas en la fecha indicada.
- Calcula un conjunto completo de estadísticas.
- Devuelve los resultados en un objeto estructurado `DailyStats`.
- Incluye el desglose de comisiones y swap.

**Comportamiento:**

- Si no se indica una fecha, consulta el día actual.
- Obtiene hasta 10 000 posiciones.
- Las comisiones suelen ser negativas.
- El swap puede ser positivo o negativo.
- Si no hay operaciones, devuelve las estadísticas con todos los valores a cero.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_daily_stats()
    ↓ convierte la fecha en un intervalo datetime
    ↓ llama a
MT5Service.get_positions_history()
    ↓ recorre las posiciones
    ↓ suma profit, commission, swap y volume
    ↓ devuelve el objeto de datos DailyStats
```


**Secuencia de llamadas:**

1. Sugar convierte la fecha en el intervalo del día, de 00:00:00 a 23:59:59.
2. Sugar llama a `Service.get_positions_history()` para consultar ese día.
3. Sugar recorre `history_positions`.
4. Suma `profit`, `commission`, `swap` y `volume`.
5. Devuelve un objeto `DailyStats` con los resultados.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Cuándo usarlo

**Usa `get_daily_stats()` cuando:**

- Necesites un desglose diario completo.
- Quieras hacer un seguimiento de los costes de comisión.
- Necesites analizar el beneficio neto después de las comisiones y el swap.
- Quieras generar informes de rendimiento diario.
- Necesites analizar el volumen operado.

**No lo uses cuando:**

- Solo necesites el beneficio bruto; usa `get_profit()`.
- Necesites los detalles de cada operación; usa `get_deals()`.
- Necesites estadísticas de varios días; llama al método para cada fecha.

---

## 🔗 Ejemplos

### Ejemplo 1: estadísticas completas de hoy

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtiene las estadísticas de hoy
    stats = await sugar.get_daily_stats()

    # Calcula el beneficio neto
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Informe diario de {stats.date}:")
    print(f"  Operaciones: {stats.deals_count}")
    print(f"  Volumen: {stats.volume} lotes")
    print(f"  Beneficio bruto: ${stats.profit:.2f}")
    print(f"  Comisión: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Beneficio neto: ${net_profit:.2f}")

# Salida:
# Informe diario del 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Gross Profit: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Net Profit: $163.10
```


### Ejemplo 2: comparar varios días

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Consulta los últimos 5 días
    print("Rendimiento de los últimos 5 días:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} operaciones, "
              f"P/L neto: ${net:+.2f}")

# Salida:
# Last 5 Days Performance:
# 2026-02-03: 12 trades, $+163.10 net P&L
# 2026-02-02: 8 trades, $-45.20 net P&L
# 2026-02-01: 15 trades, $+220.50 net P&L
```


### Ejemplo 3: analizar los costes

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Calcula los costes medios por operación
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print("Análisis de costes:")
        print(f"  Comisión media por operación: ${avg_commission:.2f}")
        print(f"  Costes totales de trading: ${total_costs:.2f}")
        print(f"  Costes como porcentaje del beneficio bruto: {costs_pct:.1f}%")
```


---

## Errores frecuentes

**Error 1: olvidar que las comisiones suelen ser negativas**
```python
stats = await sugar.get_daily_stats()

# ERROR: la comisión ya es negativa; no vuelvas a restarla
net_profit = stats.profit - stats.commission  # INCORRECTO

# CORRECTO: como la comisión es negativa, súmala
net_profit = stats.profit + stats.commission  # CORRECTO
```


**Error 2: no comprobar `deals_count`**
```python
stats = await sugar.get_daily_stats()

# Calcula el promedio sin comprobar si el recuento es cero
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError si no hay operaciones
```


**Solución:** comprueba siempre primero `deals_count`
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```


**Error 3: dar por hecho que existen datos históricos**
```python
# Consulta una fecha anterior a la existencia de la cuenta
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Devuelve todos los valores a cero; no genera un error
```


**Solución:** comprueba si hay datos
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("No hubo operaciones en esta fecha")
```


---

## Consejos avanzados

**Consejo 1: crear una función auxiliar para calcular el beneficio neto**
```python
def calculate_net(stats):
    """Calcula el beneficio neto a partir de DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Beneficio neto: ${net:.2f}")
```


**Consejo 2: resumen semanal**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Agrupa las estadísticas de la semana."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Consulta los últimos 7 días
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print("Resumen semanal:")
    print(f"  Operaciones totales: {total_deals}")
    print(f"  Volumen total: {total_volume} lotes")
    print(f"  Beneficio neto: ${net_profit:.2f}")
```


**Consejo 3: calcular el factor de beneficio**
```python
async def profit_factor():
    """Calcula el factor de beneficio (beneficio bruto / pérdida bruta)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Consulta los últimos 30 días
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Factor de beneficio: {pf:.2f}")
    else:
        print("No hay operaciones con pérdidas")
```


---

## 📚 Véase también

- [get_deals](get_deals.md) - Obtener operaciones históricas
- [get_profit](get_profit.md) - Obtener el beneficio bruto de un período
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Consultar el P/L flotante
