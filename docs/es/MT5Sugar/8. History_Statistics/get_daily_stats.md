# Obtener estadísticas diarias (`get_daily_stats`)

> **Método de Sugar:** devuelve estadísticas completas de trading para un día.

**API:** `sugar.get_daily_stats(target_date)` devuelve una instancia de la clase de datos `DailyStats`. Capa: HIGH (MT5Sugar).

## Firma y parámetro

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `target_date` | `Optional[date]` | No | `None` | Día que se consulta; `None` significa hoy |

## Valor devuelto

`DailyStats` incluye:

| Campo | Tipo | Descripción |
|---|---|---|
| `date` | `date` | Día de las estadísticas |
| `deals_count` | `int` | Número de operaciones cerradas |
| `profit` | `float` | Beneficio o pérdida brutos totales |
| `commission` | `float` | Comisiones totales |
| `swap` | `float` | Swap total |
| `volume` | `float` | Volumen total operado, en lotes |

El beneficio neto no es un campo calculado automáticamente. Calcúlalo como `profit + commission + swap`.

## 🏛️ Conceptos esenciales

Obtiene operaciones cerradas del día y suma beneficio, comisión, swap y volumen. Si no se indica una fecha, usa el día actual. La consulta puede recuperar hasta 10 000 registros. Si no hay operaciones, devuelve estadísticas con valores cero. Las comisiones suelen ser negativas; el swap puede ser positivo o negativo.

## ⚡ Qué ocurre internamente

Convierte la fecha en el intervalo del día (00:00:00–23:59:59), consulta `MT5Service.get_positions_history()` y agrega los campos para crear `DailyStats`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:2061`, definición de `DailyStats` en `src/pymt5/mt5_sugar.py:209`, `src/pymt5/mt5_service.py:810`.

## Cuándo usarlo

Úsalo para obtener un desglose diario, revisar costes de comisión y swap o generar informes. Para consultar los registros individuales, usa `get_deals()`.

## 🔗 Ejemplos

### Consultar las estadísticas de hoy

```python
stats = await sugar.get_daily_stats()
net_profit = stats.profit + stats.commission + stats.swap

print(f"Fecha: {stats.date}")
print(f"Operaciones: {stats.deals_count}; volumen: {stats.volume} lotes")
print(f"Bruto: {stats.profit:.2f}; comisión: {stats.commission:.2f}; swap: {stats.swap:.2f}")
print(f"Neto calculado: {net_profit:.2f}")
```

### Consultar una fecha concreta

```python
from datetime import date

stats = await sugar.get_daily_stats(date(2024, 1, 15))
print(f"P/L bruto del día: {stats.profit:.2f}")
```

### Crear un resumen

```python
stats = await sugar.get_daily_stats()
summary = {
    "date": stats.date,
    "deals": stats.deals_count,
    "net_profit": stats.profit + stats.commission + stats.swap,
    "volume": stats.volume,
}
print(summary)
```

## Errores frecuentes

- **Usar solo `profit` como neto:** suma también `commission` y `swap` si necesitas el neto.
- **Suponer que siempre habrá operaciones:** los valores pueden ser todos cero.
- **Solicitar un día y asumir otra zona horaria:** el intervalo se interpreta según el terminal.

## Consejos

Conserva por separado los campos bruto, comisión y swap para que los informes permitan auditar el cálculo del neto.

## 📚 Véase también

- [get_deals](get_deals.md): obtener registros históricos
- [get_profit](get_profit.md): consultar beneficio histórico por período
- [get_total_profit](../7.%20Position_Information/get_total_profit.md): consultar P/L flotante
