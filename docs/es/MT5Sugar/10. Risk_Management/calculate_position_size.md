# Calcular el tamaño de una posición (`calculate_position_size`)

> **Método de Sugar:** estima el volumen según el porcentaje de saldo que se arriesga y la distancia del Stop Loss.

**API:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)` devuelve un volumen en lotes (`float`). Capa: HIGH (MT5Sugar).

## Firma y parámetros

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Símbolo de trading |
| `risk_percent` | `float` | Sí | Porcentaje del saldo (por ejemplo, `2.0` significa 2 %) |
| `sl_pips` | `float` | Sí | Distancia del Stop Loss en pips |

## 🏛️ Conceptos esenciales

La implementación calcula `risk_amount = balance × risk_percent / 100`, estima `pip_value = point × 10 × contract_size` y calcula `volume = risk_amount / (sl_pips × pip_value)`. Después redondea al paso de volumen del símbolo y limita el resultado entre `volume_min` y `volume_max`.

**Limitación importante:** este cálculo de pip value es una aproximación y puede no expresarse en la divisa de la cuenta para todos los símbolos. El método no convierte necesariamente divisas ni incluye comisiones, swap o deslizamiento. El volumen devuelto puede llegar al mínimo del bróker incluso si ese volumen supera el riesgo previsto. Valida el resultado antes de usarlo.

## ⚡ Qué ocurre internamente

Consulta el saldo y `SymbolInfo`, calcula el riesgo y el volumen mediante la fórmula descrita y ajusta el resultado a las restricciones de volumen.

**Archivo relacionado:** `src/pymt5/mt5_sugar.py:1724`.

## Cuándo usarlo

Úsalo como estimación inicial del volumen en una estrategia de riesgo porcentual. No trates el resultado como una garantía de que la pérdida máxima será ese porcentaje.

## 🔗 Ejemplo

```python
symbol = "EURUSD"
risk_percent = 1.0
sl_pips = 50

volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)
info = await sugar.get_symbol_info(symbol)
print(f"Volumen estimado: {volume} lotes")
print(f"Restricciones: mínimo {info.volume_min}, máximo {info.volume_max}, paso {info.volume_step}")
```

Antes de enviar la orden, calcula el riesgo monetario con el valor de pip convertido a la divisa de la cuenta y considera costes y deslizamiento.

## Errores frecuentes

- **Confundir el porcentaje con una fracción:** pasa `2.0` para 2 %, no `0.02`.
- **Suponer que el valor del pip siempre está en la divisa de la cuenta:** depende del instrumento y de la cuenta.
- **Aceptar el mínimo de volumen sin revisar el riesgo:** el ajuste al mínimo puede elevar el riesgo calculado.
- **Olvidar que se usa el saldo actual:** cambios en el saldo alteran el volumen estimado.

## 📚 Véase también

- [calculate_required_margin](calculate_required_margin.md): estimar el margen requerido
- [can_open_position](can_open_position.md): comprobar una solicitud BUY
- [get_max_lot_size](get_max_lot_size.md): estimar el volumen máximo por margen
