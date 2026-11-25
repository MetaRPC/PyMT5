# Obtener la distancia mínima de stops (`get_min_stop_level`)

> **Método de Sugar:** devuelve la distancia mínima permitida para Stop Loss y Take Profit, expresada en puntos.

**API:** `sugar.get_min_stop_level(symbol)` devuelve un entero. Capa: HIGH (MT5Sugar).

## Firma y parámetro

```python
async def get_min_stop_level(self, symbol: str) -> int
```

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Símbolo de trading, por ejemplo `"EURUSD"` |

Devuelve la distancia mínima en puntos; `0` significa que el terminal no informa de una distancia mínima. El valor está en puntos, no en pips. La conversión a precio depende de las propiedades del símbolo.

## 🏛️ Conceptos esenciales

El nivel lo define el bróker y sirve para validar niveles de SL/TP. Se mide respecto al precio de mercado aplicable; un nivel demasiado cercano puede hacer que el terminal rechace la orden o modificación. Consulta además las reglas del símbolo y del bróker.

## ⚡ Qué ocurre internamente

Llama a `MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)`, que consulta `MT5Account.symbol_info_integer()` y devuelve el nivel en puntos.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1677`, `src/pymt5/mt5_service.py:497`, `package/MetaRpcMT5/helpers/mt5_account.py:951`.

## Cuándo usarlo

Úsalo para validar o ajustar niveles de SL/TP antes de enviar o modificar una orden. El valor puede cambiar entre símbolos.

## 🔗 Ejemplos

### Consultar el nivel mínimo

```python
symbol = "EURUSD"
min_stop_points = await sugar.get_min_stop_level(symbol)
print(f"Distancia mínima para {symbol}: {min_stop_points} puntos")
```

### Comparar una distancia en puntos

```python
min_stop_points = await sugar.get_min_stop_level("EURUSD")
requested_points = 250

if requested_points >= min_stop_points:
    print("La distancia cumple el mínimo reportado")
else:
    print(f"Aumenta la distancia hasta al menos {min_stop_points} puntos")
```

### Convertir puntos a precio

```python
symbol_info = await sugar.get_symbol_info("EURUSD")
min_stop_points = await sugar.get_min_stop_level("EURUSD")
min_distance = min_stop_points * symbol_info.point
print(f"Distancia equivalente en precio: {min_distance}")
```

## Errores frecuentes

- **Interpretar puntos como pips:** usa `symbol_info.point` para convertir a unidades de precio.
- **Suponer que `0` garantiza que cualquier nivel se acepta:** aún pueden aplicarse otras reglas del bróker o del terminal.
- **Usar el precio de apertura como referencia sin verificar:** la distancia mínima puede medirse desde el precio actual, según la operación.

## Consejos

Consulta el nivel para el símbolo concreto y vuelve a validar justo antes de enviar la orden, ya que los requisitos y precios dependen del instrumento y del bróker.

## 📚 Véase también

- [get_symbol_info](get_symbol_info.md): obtener propiedades del símbolo
- [get_symbol_digits](get_symbol_digits.md): consultar precisión de precio
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md): abrir BUY con SL/TP
