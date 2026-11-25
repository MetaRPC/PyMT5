# Modificar solo el Stop Loss (`modify_position_sl`)

> **Método de Sugar:** método abreviado para modificar únicamente el Stop Loss de una posición.

**API:** `sugar.modify_position_sl(ticket, sl)` devuelve `True` si se modifica y `False` si no. Capa: HIGH (MT5Sugar).

## Firma y parámetros

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `ticket` | `int` | Sí | Ticket de la posición abierta |
| `sl` | `float` | Sí | Nuevo precio de Stop Loss |

Devuelve `True` si `return_code == 10009`; de lo contrario, `False`. Genera `ValueError` si no encuentra el ticket.

## 🏛️ Conceptos esenciales

Modifica el SL y conserva el Take Profit existente. Es un método abreviado que llama internamente a `modify_position_sltp(ticket, sl=sl, tp=None)`. El nuevo nivel debe respetar la distancia mínima del bróker y ser válido para la dirección de la posición.

## ⚡ Qué ocurre internamente

Llama a `modify_position_sltp()` y esa función busca la posición, crea `OrderModifyRequest` y la envía a través de Service al terminal.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1299`; método interno en `src/pymt5/mt5_sugar.py:1196`.

## Cuándo usarlo

Úsalo para mover el Stop Loss sin cambiar el Take Profit. Si necesitas cambiar ambos niveles o solo el TP, usa `modify_position_sltp()` o `modify_position_tp()`.

## 🔗 Ejemplo

```python
success = await sugar.modify_position_sl(ticket, sl=1.0820)
if success:
    print("Stop Loss actualizado; Take Profit conservado")
else:
    print("El terminal no confirmó la modificación")
```

## Errores frecuentes

- **Nivel no válido para la dirección:** comprueba que el SL esté en el lado correcto de la posición.
- **Distancia inferior al mínimo:** consulta `get_min_stop_level()` y las reglas del símbolo.
- **Ignorar `False`:** comprueba el resultado y vuelve a consultar la posición si hace falta.

## 📚 Véase también

- [modify_position_sltp](modify_position_sltp.md): modificar SL y/o TP
- [modify_position_tp](modify_position_tp.md): modificar solo el Take Profit
- [get_min_stop_level](../9.%20Symbol_Information/get_min_stop_level.md): consultar la distancia mínima
