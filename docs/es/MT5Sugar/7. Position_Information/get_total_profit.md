# Obtener el beneficio flotante total (`get_total_profit`)

> **Método de Sugar:** devuelve las pérdidas y ganancias flotantes de todas las posiciones abiertas.

**API:** `sugar.get_total_profit()` devuelve un `float` en la divisa de la cuenta. Capa: HIGH (MT5Sugar).

## Firma

```python
async def get_total_profit(self) -> float
```

No recibe parámetros. Devuelve el P/L flotante de todas las posiciones abiertas: positivo indica beneficio y negativo, pérdida. Si no hay posiciones, devuelve `0.0` (no `None`).

## 🏛️ Conceptos esenciales

Suma el campo `pos.profit` de todas las posiciones abiertas. El resultado está en la divisa de la cuenta y no incluye el beneficio realizado de operaciones cerradas.

## ⚡ Qué ocurre internamente

Llama a `MT5Service.get_opened_orders(sort_mode=0)`, suma los valores `pos.profit` de `position_infos` y devuelve el total.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1377`, `src/pymt5/mt5_service.py:742`.

## Cuándo usarlo

Úsalo para supervisar el P/L flotante de la cuenta o aplicar límites de riesgo. Para un símbolo concreto, usa `get_profit_by_symbol()`; para P/L realizado, consulta los métodos del historial.

## 🔗 Ejemplos

### Mostrar el P/L total

```python
total_profit = await sugar.get_total_profit()
print(f"P/L flotante total: {total_profit:.2f} en la divisa de la cuenta")
```

### Comprobar un límite de pérdida

```python
total_profit = await sugar.get_total_profit()
if total_profit <= -200:
    print("Se alcanzó el límite de pérdida flotante")
```

### Consultar P/L por símbolo

```python
for symbol in ["EURUSD", "GBPUSD"]:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol}: {profit:.2f}")
```

## Errores frecuentes

- **Confundir P/L flotante y realizado:** este método solo suma posiciones abiertas.
- **Asumir una divisa concreta:** el valor está expresado en la divisa de la cuenta.
- **Tomar `0.0` como prueba de que no hay posiciones:** varias posiciones pueden compensarse; consulta `get_open_positions()` si necesitas comprobarlo.

## Consejos

Incluye la divisa de la cuenta en los informes y combina este valor con los métodos del historial para distinguir resultados abiertos y cerrados.

## 📚 Véase también

- [get_profit_by_symbol](get_profit_by_symbol.md): consultar el P/L de un símbolo
- [get_open_positions](get_open_positions.md): obtener las posiciones abiertas
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md): consultar la propiedad flotante de la cuenta
