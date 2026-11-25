# Calcular el margen requerido (`calculate_required_margin`)

> **Método de Sugar:** calcula el margen necesario para abrir una posición con los parámetros indicados.

**API:** `sugar.calculate_required_margin(symbol, volume, order_type)` devuelve un `float` en la divisa de la cuenta. Capa: HIGH (MT5Sugar).

## Firma

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

## 🔽 Parámetros

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `symbol` | `str` | Sí | — | Símbolo de trading |
| `volume` | `float` | Sí | — | Volumen en lotes |
| `order_type` | `Optional[int]` | No | `None` | Tipo de orden; si se omite, usa BUY |

Devuelve el margen estimado por el terminal en la divisa de la cuenta.

## 🏛️ Conceptos esenciales

- Usa el cálculo de margen integrado de MT5, que tiene en cuenta el apalancamiento y las condiciones del instrumento.
- Si no se indica el tipo, calcula para BUY.
- Usa el precio ASK para BUY y BID para SELL.
- La fórmula simplificada basada en volumen, contrato, precio y apalancamiento no cubre todos los modelos; el método solicita el cálculo al terminal.
- La cifra es una estimación para las condiciones consultadas, no una reserva de margen.

## ⚡ Qué ocurre internamente

Obtiene el tick mediante Service, elige el precio según `order_type`, crea `OrderCalcMarginRequest` y llama directamente a `Account.order_calc_margin()`. Devuelve `result.margin`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1841`, `package/MetaRpcMT5/helpers/mt5_account.py:1892`.

## Cuándo usarlo

Úsalo para estimar el margen de una orden antes de enviarla. Vuelve a consultar el margen libre y valida la orden cerca del momento de ejecución.

## 🔗 Ejemplos

### Estimar el margen de una BUY

```python
margin = await sugar.calculate_required_margin("EURUSD", volume=0.1)
free_margin = await sugar.get_free_margin()
print(f"Margen requerido estimado: {margin:.2f}")
print(f"Margen libre actual: {free_margin:.2f}")
```

### Estimar el margen de una SELL

```python
from MetaRpcMT5 import mt5_term_api_trading_helper_pb2 as trading_helper_pb2

margin = await sugar.calculate_required_margin(
    "EURUSD",
    volume=0.1,
    order_type=trading_helper_pb2.TMT5_ENUM_ORDER_TYPE.TMT5_ORDER_TYPE_SELL
)
print(f"Margen SELL estimado: {margin:.2f}")
```

## Errores frecuentes

- **Suponer que siempre calcula SELL:** sin `order_type`, usa BUY.
- **Confundir estimación y margen libre:** el margen requerido es el de la operación; el margen libre es una propiedad actual de la cuenta.
- **Tomar el cálculo como garantía de ejecución:** el precio y las condiciones pueden cambiar.

## Consejos

Compara el resultado con el margen libre, pero deja un colchón y valida la orden con el terminal; otras posiciones y cambios de precio afectan la capacidad de apertura.

## 📚 Véase también

- [can_open_position](can_open_position.md): validar una solicitud BUY
- [calculate_position_size](calculate_position_size.md): calcular volumen según el riesgo
- [get_max_lot_size](get_max_lot_size.md): estimar el volumen máximo
