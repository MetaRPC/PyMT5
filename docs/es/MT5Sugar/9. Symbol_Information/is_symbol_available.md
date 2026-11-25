# Comprobar si existe un símbolo (`is_symbol_available`)

> **Método de Sugar:** comprueba si el símbolo existe en el terminal.

**API:** `sugar.is_symbol_available(symbol)` devuelve un booleano. Capa: HIGH (MT5Sugar).

## Firma y parámetro

```python
async def is_symbol_available(self, symbol: str) -> bool
```

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Nombre del instrumento, por ejemplo `"EURUSD"` |

Devuelve `True` si el símbolo existe y `False` si no existe o está deshabilitado. La comparación del nombre distingue mayúsculas y minúsculas.

## 🏛️ Conceptos esenciales

Es una consulta rápida para comprobar la existencia del símbolo. **No comprueba que el símbolo pueda negociarse en ese momento** ni que el mercado esté abierto.

## ⚡ Qué ocurre internamente

Llama a `MT5Service.symbol_exist(symbol)`, que consulta `MT5Account.symbol_exist()` mediante gRPC. Sugar devuelve el campo `exists` de la respuesta.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1672`, `src/pymt5/mt5_service.py:567`, `package/MetaRpcMT5/helpers/mt5_account.py:730`.

## Cuándo usarlo

Úsalo para validar un nombre antes de consultar sus propiedades o ejecutar la lógica de trading. Para obtener datos del instrumento, usa `get_symbol_info()`; para listar símbolos, `get_all_symbols()`.

## 🔗 Ejemplos

### Validar el símbolo antes de operar

```python
symbol = "EURUSD"
if await sugar.is_symbol_available(symbol):
    print(f"El símbolo {symbol} existe en el terminal")
else:
    print(f"El símbolo {symbol} no existe o está deshabilitado")
```

### Comprobar antes de consultar propiedades

```python
if await sugar.is_symbol_available("GBPUSD"):
    info = await sugar.get_symbol_info("GBPUSD")
    print(f"{info.name}: BID {info.bid}, ASK {info.ask}")
```

### Revisar varios nombres

```python
for symbol in ["EURUSD", "GBPUSD", "UNKNOWN"]:
    exists = await sugar.is_symbol_available(symbol)
    print(f"{symbol}: {'existe' if exists else 'no disponible'}")
```

## Errores frecuentes

- **Interpretar `True` como confirmación de que se puede operar:** solo confirma la existencia reportada por el terminal.
- **Suponer que verifica el horario del mercado:** esta función no comprueba si el mercado está abierto.
- **Usar un nombre distinto al del bróker:** algunos brókeres añaden sufijos; consulta `get_all_symbols()` para encontrar el nombre exacto.

## Consejos

Después de comprobar que existe, consulta la información del instrumento y gestiona por separado los posibles rechazos de trading.

## 📚 Véase también

- [get_symbol_info](get_symbol_info.md): consultar datos del símbolo
- [get_all_symbols](get_all_symbols.md): listar símbolos disponibles
- [get_symbol_digits](get_symbol_digits.md): consultar los dígitos del precio
