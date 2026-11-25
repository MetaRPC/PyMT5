# Obtener los dígitos de un símbolo (`get_symbol_digits`)

> **Método de Sugar:** devuelve el número de decimales usado para los precios de un símbolo.

**API:** `sugar.get_symbol_digits(symbol)` devuelve un entero. Capa: HIGH (MT5Sugar).

## Firma y parámetro

```python
async def get_symbol_digits(self, symbol: str) -> int
```

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Símbolo de trading, por ejemplo `"EURUSD"` |

Devuelve la cantidad de decimales del precio. El valor depende del símbolo y de la configuración del bróker; por ejemplo, EURUSD puede cotizar con 5 decimales y USDJPY con 3.

## 🏛️ Conceptos esenciales

Usa este valor para mostrar o redondear precios a la precisión del instrumento. No presupongas una cantidad fija de decimales para todos los símbolos.

## ⚡ Qué ocurre internamente

Consulta `SYMBOL_DIGITS` mediante `MT5Service.get_symbol_integer()` y `MT5Account.symbol_info_integer()`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1697`, `src/pymt5/mt5_service.py:497`, `package/MetaRpcMT5/helpers/mt5_account.py:951`.

## Cuándo usarlo

Úsalo para formatear precios, redondear valores calculados o validar entradas. Si ya tienes `SymbolInfo`, puedes consultar `info.digits`.

## 🔗 Ejemplos

### Consultar y redondear un precio

```python
digits = await sugar.get_symbol_digits("EURUSD")
price = 1.084327
rounded_price = round(price, digits)
print(f"Precio: {rounded_price:.{digits}f}")
```

### Consultar varios símbolos

```python
for symbol in ["EURUSD", "USDJPY", "XAUUSD"]:
    digits = await sugar.get_symbol_digits(symbol)
    print(f"{symbol}: {digits} decimales")
```

## Errores frecuentes

- **Fijar los decimales según el tipo de activo:** la precisión la determina el símbolo en el terminal.
- **Confundir dígitos y puntos:** para convertir distancias a precio, consulta `point`; `digits` indica precisión decimal.
- **Suponer que redondear valida una orden:** también hay que respetar el tick size y las reglas del instrumento.

## Consejos

Para precios de trading, comprueba también el tamaño del tick (`trade_tick_size`) cuando esté disponible; el número de decimales por sí solo no siempre describe todos los incrementos válidos.

## 📚 Véase también

- [get_symbol_info](get_symbol_info.md): obtener los parámetros del símbolo
- [get_min_stop_level](get_min_stop_level.md): consultar distancia mínima de stops
- [get_all_symbols](get_all_symbols.md): listar los símbolos disponibles
