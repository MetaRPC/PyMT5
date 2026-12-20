# Obtener operaciones históricas (`get_deals`)

> **Método de Sugar:** obtiene las posiciones cerradas (operaciones) del período indicado.

**Información de la API:**

* **Método:** `sugar.get_deals(period, from_date, to_date)`
* **Devuelve:** una lista de objetos de posiciones cerradas
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `period` | `Period` | No | `Period.TODAY` | Período: `TODAY`, `YESTERDAY`, `THIS_WEEK`, `THIS_MONTH` o `CUSTOM` |
| `from_date` | `Optional[date]` | No | `None` | Fecha inicial, obligatoria si `period=CUSTOM` |
| `to_date` | `Optional[date]` | No | `None` | Fecha final, obligatoria si `period=CUSTOM` |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `List` | Lista de objetos de posiciones cerradas; está vacía si no hay operaciones |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Obtiene las posiciones cerradas del historial.
- Admite períodos predefinidos mediante la enumeración `Period`.
- Devuelve todos los datos de las posiciones, como ticket, símbolo, beneficio, comisión y swap.
- Solicita hasta 10 000 posiciones por consulta.

**Comportamiento:**

- Usa `positions_history`, que incluye beneficio, comisión y swap.
- Ordena los resultados por hora de apertura ascendente.
- Devuelve una lista vacía si no hay operaciones.
- El período `CUSTOM` requiere `from_date` y `to_date`.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_deals()
    ↓ convierte el período en un intervalo datetime
MT5Sugar._get_period_range()
    ↓ llama a
MT5Service.get_positions_history()
    ↓ llama a
MT5Account.positions_history()
    ↓ solicitud gRPC con protobuf
AccountHelperService.PositionsHistory()
    ↓ terminal MT5
```


**Secuencia de llamadas:**

1. Sugar convierte `Period` en un intervalo datetime.
2. Sugar llama a `Service.get_positions_history()` con el intervalo.
3. Service reenvía la solicitud a `Account.positions_history()`.
4. Account envía la solicitud gRPC al terminal.
5. Se devuelve la lista `history_positions`, con un máximo de 10 000 elementos.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Métodos de conveniencia

Todos estos métodos llaman internamente a `get_deals()` con distintos períodos:

```python
# Operaciones de hoy
deals = await sugar.get_deals_today()
# Equivale a: await sugar.get_deals(Period.TODAY)

# Operaciones de ayer
deals = await sugar.get_deals_yesterday()
# Equivale a: await sugar.get_deals(Period.YESTERDAY)

# Operaciones de esta semana (del lunes hasta hoy)
deals = await sugar.get_deals_this_week()
# Equivale a: await sugar.get_deals(Period.THIS_WEEK)

# Operaciones de este mes
deals = await sugar.get_deals_this_month()
# Equivale a: await sugar.get_deals(Period.THIS_MONTH)

# Intervalo personalizado
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Equivale a: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```


---

## Cuándo usarlo

**Usa `get_deals()` cuando:**

- Quieras analizar el historial de trading.
- Necesites calcular estadísticas (tasa de aciertos, beneficio medio, etc.).
- Quieras revisar operaciones anteriores.
- Necesites crear un diario de trading.

**No lo uses cuando:**

- Solo necesites el beneficio total; usa `get_profit()`.
- Necesites las posiciones abiertas actuales; usa `get_open_positions()`.
- Necesites datos en tiempo real; este método consulta el historial.

---

## 🔗 Ejemplos

### Ejemplo 1: operaciones de hoy

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtiene las operaciones de hoy
    deals = await sugar.get_deals(Period.TODAY)
    # También puedes usar: deals = await sugar.get_deals_today()

    print(f"Operaciones de hoy: {len(deals)}")
    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lotes, "
              f"beneficio: ${deal.profit:.2f}")

# Salida:
# Today's deals: 5
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$3.20
```


### Ejemplo 2: rendimiento de esta semana

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtiene las operaciones de esta semana
    deals = await sugar.get_deals_this_week()
    if deals:
        # Calcula las estadísticas
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100
        total_profit = sum(d.profit for d in deals)

        print("Rendimiento de esta semana:")
        print(f"  Operaciones totales: {total_trades}")
        print(f"  Tasa de aciertos: {win_rate:.1f}%")
        print(f"  P/L total: ${total_profit:.2f}")
```


### Ejemplo 3: analizar un intervalo personalizado

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtiene las operaciones de enero de 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # También puedes usar el método get_deals_date_range(...)

    # Agrupa las operaciones por símbolo
    from collections import defaultdict
    by_symbol = defaultdict(list)
    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Operaciones por símbolo en enero de 2024:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} operaciones, ${profit:.2f}")
```


---

## Errores frecuentes

**Error 1: omitir las fechas para el período `CUSTOM`**
```python
# ERROR: CUSTOM requiere fechas
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```


**Solución:** indica siempre ambas fechas para `CUSTOM`
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```


**Error 2: dar por hecho que la lista nunca está vacía**
```python
# ERROR: provoca una excepción si no hay operaciones
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError si la lista está vacía
```


**Solución:** comprueba si la lista está vacía
```python
deals = await sugar.get_deals_today()
if deals:
    first_deal = deals[0]
else:
    print("Hoy no hay operaciones")
```


**Error 3: superar el límite de 10 000 posiciones**
```python
# Consulta las operaciones de todo un año
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Devuelve como máximo 10 000 posiciones
```


**Solución:** divide los intervalos largos
```python
# Consulta mes a mes los períodos largos
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)
current = start

while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)
    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)
    current = month_end + timedelta(days=1)
```


---

## Consejos avanzados

**Consejo 1: calcular la tasa de operaciones ganadoras**

```python
deals = await sugar.get_deals_today()
if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]
    win_rate = (len(winners) / len(deals)) * 100
    print(f"Tasa de operaciones ganadoras: {win_rate:.1f}%")
```


**Consejo 2: encontrar la mejor y la peor operación**
```python
deals = await sugar.get_deals_this_week()
if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)
    print(f"Mejor operación: #{best.ticket} ${best.profit:.2f}")
    print(f"Peor operación: #{worst.ticket} ${worst.profit:.2f}")
```


**Consejo 3: calcular el beneficio medio por operación**
```python
deals = await sugar.get_deals_this_month()
if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)
    print(f"Beneficio medio por operación: ${avg_profit:.2f}")
```


---

## 📚 Véase también

- [get_profit](get_profit.md) - Consultar el beneficio total de un período
- [get_daily_stats](get_daily_stats.md) - Obtener estadísticas diarias completas
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Consultar las posiciones actuales
