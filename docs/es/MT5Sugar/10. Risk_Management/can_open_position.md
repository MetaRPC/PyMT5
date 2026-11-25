# Comprobar si se puede abrir una posición (`can_open_position`)

> **Método de Sugar:** valida si se puede abrir una posición con los parámetros indicados.

**API:** `sugar.can_open_position(symbol, volume)` devuelve `(can_open: bool, reason: str)`. Capa: HIGH (MT5Sugar).

## Firma

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

## 🔽 Parámetros

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Símbolo de trading, por ejemplo `"EURUSD"` |
| `volume` | `float` | Sí | Volumen de la posición en lotes |

Devuelve una tupla: el primer elemento indica si la validación pasó y el segundo contiene `"OK"` o el motivo del rechazo.

## 🏛️ Conceptos esenciales

- Valida la solicitud, incluidos símbolo, volumen y margen.
- Usa la comprobación de orden de MT5; no envía una orden ni abre una posición.
- Simula una orden BUY al precio ASK actual.
- El código de retorno `0` indica que la comprobación pasó; los demás códigos indican un fallo.
- Que la comprobación pase no garantiza que una orden posterior vaya a ejecutarse: las condiciones pueden cambiar.

## ⚡ Qué ocurre internamente

Obtiene el tick, construye `MrpcMqlTradeRequest` para BUY al ASK, lo envuelve en `OrderCheckRequest` y llama a `MT5Service.check_order()` / `MT5Account.order_check()`. Devuelve el resultado de validación y el comentario del terminal.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1774`, `src/pymt5/mt5_service.py:1018`.

## Cuándo usarlo

Úsalo como validación preliminar antes de construir una orden BUY. No lo interpretes como una reserva de margen ni como garantía de ejecución.

## 🔗 Ejemplos

### Validar una posición

```python
can_open, reason = await sugar.can_open_position("EURUSD", volume=0.1)
if can_open:
    print("La comprobación de BUY pasó")
else:
    print(f"La comprobación falló: {reason}")
```

### Comprobar distintos volúmenes

```python
for volume in (0.01, 0.1, 1.0):
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    print(f"{volume} lotes: {'válido' if can_open else reason}")
```

## Errores frecuentes

- **Pensar que abre la posición:** este método solo ejecuta `order_check`.
- **Suponer que valida una orden SELL:** la comprobación descrita construye una solicitud BUY al ASK.
- **Tratar el resultado como garantía futura:** el precio, margen y estado del mercado pueden cambiar antes del envío real.

## Consejos

Usa el texto `reason` para diagnosticar rechazos y valida de nuevo al momento de enviar la orden.

## 📚 Véase también

- [calculate_required_margin](calculate_required_margin.md): estimar el margen requerido
- [calculate_position_size](calculate_position_size.md): calcular un volumen según el riesgo
- [get_max_lot_size](get_max_lot_size.md): consultar un volumen máximo estimado
