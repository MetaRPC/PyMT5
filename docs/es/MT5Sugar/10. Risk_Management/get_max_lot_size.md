# Obtener el volumen máximo en lotes (`get_max_lot_size`)

> **Método de Sugar:** devuelve el volumen máximo permitido por el bróker para un símbolo.

**API:** `sugar.get_max_lot_size(symbol)` devuelve un `float` en lotes. Capa: HIGH (MT5Sugar).

## Firma y parámetro

```python
async def get_max_lot_size(self, symbol: str) -> float
```

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Símbolo de trading, por ejemplo `"EURUSD"` |

Devuelve el volumen máximo definido para el símbolo. El valor varía según el instrumento y equivale a `SymbolInfo.volume_max`.

## 🏛️ Conceptos esenciales

Es un límite de volumen configurado por el bróker, no una recomendación de tamaño ni una medida de margen disponible. Superarlo puede hacer que el terminal rechace la orden.

## ⚡ Qué ocurre internamente

Consulta `SYMBOL_VOLUME_MAX` mediante `MT5Service.get_symbol_double()` y `MT5Account.symbol_info_double()`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1821`, `src/pymt5/mt5_service.py:474`, `package/MetaRpcMT5/helpers/mt5_account.py:906`.

## Cuándo usarlo

Úsalo para validar el volumen o limitar el resultado de un cálculo. Si ya tienes `SymbolInfo`, consulta `info.volume_max`.

## 🔗 Ejemplos

### Validar el volumen

```python
symbol = "EURUSD"
max_volume = await sugar.get_max_lot_size(symbol)
requested_volume = 2.0

if requested_volume <= max_volume:
    print("El volumen no supera el máximo del símbolo")
else:
    print(f"El volumen supera el máximo de {max_volume} lotes")
```

### Comparar varios símbolos

```python
for symbol in ["EURUSD", "XAUUSD"]:
    max_volume = await sugar.get_max_lot_size(symbol)
    print(f"{symbol}: máximo {max_volume} lotes")
```

## Errores frecuentes

- **Suponer un máximo común para todos los instrumentos:** consulta cada símbolo.
- **Confundir el máximo permitido con el margen disponible:** revisa `calculate_required_margin()` y el margen libre.
- **No respetar el paso de volumen:** además del máximo, valida `volume_min` y `volume_step`.

## Consejos

Valida el volumen dentro del rango permitido y en incrementos válidos para el símbolo antes de enviar la orden.

## 📚 Véase también

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md): consultar límites de volumen
- [calculate_position_size](calculate_position_size.md): calcular el volumen según el riesgo
- [calculate_required_margin](calculate_required_margin.md): estimar el margen
