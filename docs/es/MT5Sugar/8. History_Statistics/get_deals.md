# Obtener operaciones históricas (`get_deals`)

> **Método de Sugar:** obtiene las operaciones cerradas de un período determinado.

**API:** `sugar.get_deals(period, from_date, to_date)` devuelve una lista de objetos históricos. Capa: HIGH (MT5Sugar).

## Firma

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

## 🔽 Parámetros y valor devuelto

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `period` | `Period` | No | `Period.TODAY` | `TODAY`, `YESTERDAY`, `THIS_WEEK`, `THIS_MONTH` o `CUSTOM` |
| `from_date` | `Optional[date]` | No | `None` | Fecha inicial, necesaria para `CUSTOM` |
| `to_date` | `Optional[date]` | No | `None` | Fecha final, necesaria para `CUSTOM` |

Devuelve una lista de operaciones históricas; puede estar vacía si no hay resultados. La consulta solicita hasta 10 000 registros y los resultados se ordenan por hora de apertura ascendente. Los registros incluyen campos como ticket, símbolo, beneficio, comisión y swap.

## 🏛️ Conceptos esenciales

Consulta el historial de posiciones cerradas (`positions_history`). Para el período `CUSTOM`, hay que indicar ambas fechas.

## ⚡ Qué ocurre internamente

Sugar convierte el período en un intervalo de fechas, llama a `MT5Service.get_positions_history()` y este reenvía la consulta a `MT5Account.positions_history()` mediante gRPC.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1437`, `src/pymt5/mt5_service.py:810`, `package/MetaRpcMT5/helpers/mt5_account.py:1475`.

## Métodos abreviados

```python
deals = await sugar.get_deals_today()
# Equivale a get_deals(Period.TODAY)

deals = await sugar.get_deals_this_week()
# Equivale a get_deals(Period.THIS_WEEK)

deals = await sugar.get_deals_this_month()
# Equivale a get_deals(Period.THIS_MONTH)
```

## Cuándo usarlo

Úsalo para revisar operaciones cerradas y sus detalles. Para una suma de P/L realizada, usa `get_profit()`; para estadísticas con costes, `get_daily_stats()`.

## 🔗 Ejemplos

### Consultar operaciones del día

```python
deals = await sugar.get_deals(Period.TODAY)
for deal in deals:
    print(f"{deal.symbol}: beneficio {deal.profit}, comisión {deal.commission}, swap {deal.swap}")
```

### Consultar un intervalo personalizado

```python
from datetime import date

deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
print(f"Operaciones encontradas: {len(deals)}")
```

### Sumar el beneficio de los registros devueltos

```python
deals = await sugar.get_deals(Period.THIS_MONTH)
profit = sum(deal.profit for deal in deals)
print(f"Beneficio registrado: {profit:.2f}")
```

## Errores frecuentes

- **Omitir una fecha con `CUSTOM`:** especifica `from_date` y `to_date`.
- **Suponer que siempre hay registros:** gestiona una lista vacía.
- **Olvidar el límite de consulta:** se solicitan hasta 10 000 registros por petición.

## Consejos

Comprueba la zona horaria y los límites de fecha usados por el terminal. Los resultados pueden incluir comisión y swap como campos separados.

## 📚 Véase también

- [get_profit](get_profit.md): calcular el P/L realizado
- [get_daily_stats](get_daily_stats.md): obtener estadísticas diarias
- [get_total_profit](../7.%20Position_Information/get_total_profit.md): consultar el P/L flotante
