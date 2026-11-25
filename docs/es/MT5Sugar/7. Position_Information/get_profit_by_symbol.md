# Obtener el beneficio por símbolo (`get_profit_by_symbol`)

> **Método de Sugar:** devuelve las pérdidas y ganancias flotantes totales de un símbolo.

**API:** `sugar.get_profit_by_symbol(symbol: str)` devuelve un `float` en la divisa de la cuenta. Capa: HIGH (MT5Sugar).

## Firma y parámetro

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Símbolo de trading, por ejemplo `"EURUSD"` |

Devuelve el P/L flotante total del símbolo: positivo indica beneficio y negativo, pérdida. Si no hay posiciones coincidentes, devuelve `0.0`. Incluye posiciones BUY y SELL y usa coincidencia exacta del símbolo.

## 🏛️ Conceptos esenciales

Suma `pos.profit` de las posiciones abiertas que coinciden con el símbolo. Es un valor flotante, no el beneficio realizado en operaciones cerradas.

## ⚡ Qué ocurre internamente

Obtiene las posiciones con `MT5Service.get_opened_orders(sort_mode=0)`, las filtra por `symbol` y suma sus beneficios.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1383`, `src/pymt5/mt5_service.py:742`.

## Cuándo usarlo

Úsalo para supervisar el rendimiento o el riesgo por símbolo. Para consultar todos los símbolos, usa `get_total_profit()`; para una posición concreta, lee `position.profit`; para el beneficio realizado, consulta los métodos de historial.

## 🔗 Ejemplos

### Consultar el P/L de EURUSD

```python
eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")
if eurusd_profit > 0:
    print(f"Beneficio EURUSD: ${eurusd_profit:.2f}")
elif eurusd_profit < 0:
    print(f"Pérdida EURUSD: ${abs(eurusd_profit):.2f}")
else:
    print("EURUSD: sin beneficio ni pérdida flotante")
```

### Comparar símbolos

```python
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol}: {profit:.2f} en la divisa de la cuenta")
```

### Supervisar un umbral de pérdida

```python
profit = await sugar.get_profit_by_symbol("EURUSD")
if profit <= -100:
    print("El P/L flotante de EURUSD alcanzó el umbral de pérdida")
```

## Errores frecuentes

- **Interpretar el valor como beneficio realizado:** solo suma el P/L flotante de posiciones abiertas.
- **Usar un nombre de símbolo que no coincide exactamente:** la comparación distingue mayúsculas y minúsculas.
- **Interpretar `0.0` como prueba de que no hay posiciones:** también puede significar que el P/L neto suma cero; consulta `get_positions_by_symbol()` para comprobarlo.

## Consejos

Muestra la divisa de la cuenta y considera las comisiones y swaps al analizar resultados; este método devuelve la suma de `pos.profit`.

## 📚 Véase también

- [get_total_profit](get_total_profit.md): consultar el P/L flotante total
- [get_positions_by_symbol](get_positions_by_symbol.md): obtener las posiciones del símbolo
- [get_open_positions](get_open_positions.md): obtener todas las posiciones abiertas
