# Modificar solo el Take Profit (`modify_position_tp`)

> **Método de Sugar:** método abreviado para modificar únicamente el Take Profit de una posición.

**API:** `sugar.modify_position_tp(ticket, tp)` devuelve `True` si se modifica y `False` si no. Capa: HIGH (MT5Sugar).

## Firma y parámetros

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `ticket` | `int` | Sí | Ticket de la posición abierta |
| `tp` | `float` | Sí | Nuevo precio de Take Profit |

Devuelve `True` si `return_code == 10009`; de lo contrario, `False`. Genera `ValueError` si no encuentra el ticket.

## 🏛️ Conceptos esenciales

Modifica el TP y conserva el Stop Loss existente. Internamente llama a `modify_position_sltp(ticket, sl=None, tp=tp)`. El nuevo nivel debe respetar la distancia mínima del bróker y ser válido para la dirección de la posición.

## ⚡ Qué ocurre internamente

Llama a `modify_position_sltp()`, que busca la posición, crea `OrderModifyRequest` y la envía a través de Service al terminal.

## Cuándo usarlo

Úsalo para cambiar el Take Profit sin modificar el Stop Loss. Para cambiar ambos o solo el SL, usa `modify_position_sltp()` o `modify_position_sl()`.

## 🔗 Ejemplo

```python
success = await sugar.modify_position_tp(ticket, tp=1.0950)
if success:
    print("Take Profit actualizado; Stop Loss conservado")
else:
    print("El terminal no confirmó la modificación")
```

## Errores frecuentes

- **Nivel no válido para la dirección:** comprueba que el TP esté en el lado correcto de la posición.
- **Distancia inferior al mínimo:** consulta `get_min_stop_level()` y las reglas del símbolo.
- **Ignorar `False`:** comprueba el resultado y vuelve a consultar la posición si hace falta.

## 📚 Véase también

- [modify_position_sltp](modify_position_sltp.md): modificar SL y/o TP
- [modify_position_sl](modify_position_sl.md): modificar solo el Stop Loss
- [get_min_stop_level](../9.%20Symbol_Information/get_min_stop_level.md): consultar la distancia mínima
