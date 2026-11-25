# Obtener el beneficio histórico (`get_profit`)

> **Método de Sugar:** calcula las pérdidas y ganancias realizadas durante un período.

**API:** `sugar.get_profit(period, from_date, to_date)` devuelve un `float` en la divisa de la cuenta. Capa: HIGH (MT5Sugar).

## Firma

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

## 🔽 Parámetros

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `period` | `Period` | No | `Period.TODAY` | Período: `TODAY`, `YESTERDAY`, `THIS_WEEK`, `THIS_MONTH` o `CUSTOM` |
| `from_date` | `Optional[date]` | No | `None` | Fecha inicial; necesaria con `CUSTOM` |
| `to_date` | `Optional[date]` | No | `None` | Fecha final; necesaria con `CUSTOM` |

Devuelve el P/L realizado total: positivo indica beneficio y negativo, pérdida. Si no hay operaciones en el período, devuelve `0.0`.

## 🏛️ Conceptos esenciales

Consulta operaciones cerradas y suma `order.profit`. No resta comisión ni swap; para las estadísticas netas, consulta `get_daily_stats()`. No representa el P/L flotante de posiciones abiertas.

## ⚡ Qué ocurre internamente

Llama a `get_deals(period, from_date, to_date)` y suma el campo `profit` de las operaciones devueltas.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1473`; consulta `get_deals()` en `src/pymt5/mt5_sugar.py:1437`.

## Métodos abreviados

```python
# Beneficio de hoy
profit = await sugar.get_profit_today()
# Equivale a get_profit(Period.TODAY)

# Beneficio de esta semana
profit = await sugar.get_profit_this_week()
# Equivale a get_profit(Period.THIS_WEEK)

# Beneficio de este mes
profit = await sugar.get_profit_this_month()
# Equivale a get_profit(Period.THIS_MONTH)

# Intervalo personalizado
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

## Cuándo usarlo

Úsalo para consultar o comparar el P/L realizado por período. Para ver los datos de cada operación, usa `get_deals()`; para comisiones y swaps, `get_daily_stats()`; para el P/L flotante, `get_total_profit()`.

## 🔗 Ejemplos

### Consultar el resultado del día

```python
profit = await sugar.get_profit(Period.TODAY)
print(f"P/L realizado de hoy: {profit:.2f} en la divisa de la cuenta")
```

### Comparar períodos

```python
today = await sugar.get_profit_today()
week = await sugar.get_profit_this_week()
month = await sugar.get_profit_this_month()
print(f"Hoy: {today:.2f}; semana: {week:.2f}; mes: {month:.2f}")
```

### Consultar un intervalo personalizado

```python
from datetime import date

profit = await sugar.get_profit(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
print(f"P/L del intervalo: {profit:.2f}")
```

## Errores frecuentes

- **Usar un período personalizado sin las dos fechas:** proporciona `from_date` y `to_date` con `Period.CUSTOM`.
- **Confundir P/L bruto con neto:** este método no resta comisión ni swap.
- **Confundir resultados realizados y flotantes:** solo incluye operaciones cerradas.

## Consejos

Verifica las fechas y la zona horaria interpretadas por el terminal. Para un informe neto, combina los datos de operaciones con comisiones y swaps.

## 📚 Véase también

- [get_deals](get_deals.md): obtener operaciones históricas
- [get_daily_stats](get_daily_stats.md): consultar estadísticas diarias
- [get_total_profit](../7.%20Position_Information/get_total_profit.md): consultar el P/L flotante
