# Obtener información de un símbolo (`get_symbol_info`)

> **Método de Sugar:** devuelve los parámetros de trading de un símbolo.

**API:** `sugar.get_symbol_info(symbol)` devuelve un objeto `SymbolInfo`. Capa: HIGH (MT5Sugar). Genera `ValueError` si no encuentra el símbolo.

## Firma y parámetro

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Símbolo de trading, por ejemplo `"EURUSD"` |

## Valor devuelto

`SymbolInfo` reúne estos campos:

| Campo | Tipo | Descripción |
|---|---|---|
| `name` | `str` | Nombre del símbolo |
| `bid` | `float` | Precio BID actual |
| `ask` | `float` | Precio ASK actual |
| `spread` | `int` | Spread actual en puntos |
| `digits` | `int` | Decimales del precio |
| `point` | `float` | Tamaño de un punto de precio |
| `volume_min` | `float` | Volumen mínimo en lotes |
| `volume_max` | `float` | Volumen máximo en lotes |
| `volume_step` | `float` | Incremento permitido del volumen |
| `contract_size` | `float` | Tamaño del contrato |

## 🏛️ Conceptos esenciales

Obtiene en una llamada los precios actuales y varias restricciones de trading, como el rango y el incremento de volumen. Es útil para validar parámetros y formatear precios; el valor concreto de cada campo depende del símbolo y del bróker.

## ⚡ Qué ocurre internamente

Consulta `MT5Service.get_symbol_params_many(name_filter=symbol)`, que llama a `MT5Account.symbol_params_many()`. Sugar extrae los campos y crea `SymbolInfo`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1615`, definición de `SymbolInfo` en `src/pymt5/mt5_sugar.py:179`, `src/pymt5/mt5_service.py:658`, `package/MetaRpcMT5/helpers/mt5_account.py:1221`.

## Cuándo usarlo

Úsalo si necesitas varios parámetros del instrumento, validar volumen o dar formato a precios. Para consultar solo BID o ASK, usa `get_bid()` o `get_ask()`; para listar instrumentos, `get_all_symbols()`.

## 🔗 Ejemplos

### Consultar los datos del símbolo

```python
info = await sugar.get_symbol_info("EURUSD")
print(f"Símbolo: {info.name}")
print(f"BID: {info.bid}; ASK: {info.ask}; spread: {info.spread} puntos")
print(f"Volumen permitido: {info.volume_min}–{info.volume_max}, paso {info.volume_step}")
print(f"Dígitos: {info.digits}; tamaño del contrato: {info.contract_size}")
```

### Validar volumen

```python
info = await sugar.get_symbol_info("EURUSD")
volume = 0.1
if info.volume_min <= volume <= info.volume_max:
    steps = round((volume - info.volume_min) / info.volume_step)
    normalized = info.volume_min + steps * info.volume_step
    print(f"Volumen permitido; valor alineado al paso: {normalized}")
else:
    print("El volumen está fuera de los límites del símbolo")
```

### Redondear un precio

```python
info = await sugar.get_symbol_info("EURUSD")
price = 1.084327
price = round(price, info.digits)
print(f"Precio con la precisión del símbolo: {price:.{info.digits}f}")
```

## Errores frecuentes

- **Símbolo inexistente o mal escrito:** el método genera `ValueError`.
- **Suponer que `digits` basta para validar el precio:** comprueba también el tamaño de tick cuando esté disponible.
- **Confundir puntos con pips:** usa `point` para conversiones y verifica las convenciones del instrumento.

## Consejos

Comprueba las restricciones de volumen antes de enviar una orden y vuelve a consultar los datos si pueden haber cambiado.

## 📚 Véase también

- [get_all_symbols](get_all_symbols.md): listar símbolos disponibles
- [get_symbol_digits](get_symbol_digits.md): obtener la precisión decimal
- [get_min_stop_level](get_min_stop_level.md): consultar distancia mínima de stops
