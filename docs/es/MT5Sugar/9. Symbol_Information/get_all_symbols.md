# Obtener todos los símbolos (`get_all_symbols`)

> **Método de Sugar:** devuelve la lista completa de símbolos de trading disponibles.

**API:** `sugar.get_all_symbols()` devuelve una lista de nombres de símbolo (`List[str]`). Capa: HIGH (MT5Sugar).

## Firma y parámetros

```python
async def get_all_symbols(self) -> List[str]
```

No recibe parámetros. Devuelve nombres de símbolo, por ejemplo `EURUSD` y `GBPUSD`; no devuelve la información completa de cada símbolo.

## 🏛️ Conceptos esenciales

- Obtiene los símbolos disponibles en el bróker, incluidos los que no están visibles en Market Watch.
- Gestiona la consulta por páginas de 100 elementos.
- La lista puede contener cientos de nombres.

## ⚡ Qué ocurre internamente

Sugar recorre las páginas y llama a `MT5Service.get_symbol_params_many(name_filter=None)`, que consulta `MT5Account.symbol_params_many()`. Después extrae el nombre de cada `SymbolParams`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1642`, `src/pymt5/mt5_service.py:658`, `package/MetaRpcMT5/helpers/mt5_account.py:1221`.

## Cuándo usarlo

Úsalo para explorar los instrumentos disponibles o construir una interfaz de selección. Para información detallada de un símbolo, usa `get_symbol_info()`.

## 🔗 Ejemplos

### Mostrar todos los símbolos

```python
symbols = await sugar.get_all_symbols()
print(f"Símbolos disponibles: {len(symbols)}")
for symbol in symbols:
    print(symbol)
```

### Buscar símbolos que contengan una cadena

```python
symbols = await sugar.get_all_symbols()
matches = [symbol for symbol in symbols if "USD" in symbol]
print(matches)
```

### Comprobar si un símbolo está en la lista

```python
symbols = await sugar.get_all_symbols()
if "EURUSD" in symbols:
    print("EURUSD está disponible")
```

## Errores frecuentes

- **Suponer que devuelve detalles:** solo devuelve nombres; consulta cada instrumento con `get_symbol_info()`.
- **Suponer que la lista siempre es pequeña:** el bróker puede ofrecer cientos de símbolos.
- **Usar una grafía distinta:** los nombres deben coincidir con los del terminal.

## Consejos

Guarda la lista en caché si la consultas repetidamente y actualízala cuando cambie la configuración del bróker.

## 📚 Véase también

- [get_symbol_info](get_symbol_info.md): obtener los parámetros de un símbolo
- [get_symbol_digits](get_symbol_digits.md): consultar la precisión de precio
- [is_symbol_available](is_symbol_available.md): comprobar la disponibilidad de un símbolo
