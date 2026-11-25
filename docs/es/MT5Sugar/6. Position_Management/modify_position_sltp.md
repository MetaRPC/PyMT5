# Modificar el SL/TP de una posición (`modify_position_sltp`)

> **Método de Sugar:** modifica el Stop Loss o el Take Profit de una posición abierta.

**Información de la API:** `sugar.modify_position_sltp(ticket, sl, tp)` devuelve `True` si la modificación se realizó correctamente y `False` en caso contrario. Capa: HIGH (MT5Sugar).

## Firma

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

## 🔽 Parámetros

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `ticket` | `int` | Sí | — | Ticket de la posición |
| `sl` | `Optional[float]` | No | `None` | Nuevo precio de Stop Loss; `None` conserva el nivel actual |
| `tp` | `Optional[float]` | No | `None` | Nuevo precio de Take Profit; `None` conserva el nivel actual |

## Valor devuelto y errores

Devuelve `True` si `return_code == 10009` y `False` si la modificación falla. Genera `ValueError` si no encuentra una posición con ese ticket.

## 🏛️ Conceptos esenciales

- Busca la posición por ticket y modifica SL, TP o ambos.
- Los valores no modificados se conservan; pasa `None` para mantener el nivel existente.
- Los niveles deben respetar la distancia mínima del bróker y ser válidos para la dirección de la posición.
- Si el terminal rechaza la modificación, devuelve `False`.

## ⚡ Qué ocurre internamente

Sugar obtiene las posiciones mediante `Service.get_opened_orders()`, busca el ticket, conserva los niveles omitidos, construye `OrderModifyRequest` y lo envía mediante `Service.modify_order()` y `Account.order_modify()` al terminal. Devuelve el resultado de la operación.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1196`, `src/pymt5/mt5_service.py:963`, `package/MetaRpcMT5/helpers/mt5_account.py:1758`.

## Cuándo usarlo

Úsalo para ajustar la protección de una posición abierta. Para establecer solo SL o TP, también puedes usar `modify_position_sl()` o `modify_position_tp()`. No lo uses para modificar una orden pendiente: esta función busca una posición abierta.

## 🔗 Ejemplos

### Cambiar ambos niveles

```python
ticket = await sugar.buy_market(volume=0.1)
success = await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,
    tp=1.0950
)
print("Niveles actualizados" if success else "No se pudieron actualizar")
```

### Cambiar solo el Stop Loss

```python
# None conserva el Take Profit actual
success = await sugar.modify_position_sltp(ticket, sl=1.0820, tp=None)
```

### Mover el Stop Loss al punto de entrada

```python
positions = await sugar._service.get_opened_orders()
for pos in positions.position_infos:
    if pos.ticket == ticket:
        success = await sugar.modify_position_sltp(
            ticket,
            sl=pos.price_open,
            tp=None
        )
        print(f"Resultado de la modificación: {success}")
        break
```

## Errores frecuentes

**No comprobar el resultado:** `False` significa que el terminal no confirmó la modificación. Comprueba el valor devuelto y revisa la posición.

**Indicar un nivel incorrecto:** en una posición BUY, el SL suele quedar por debajo y el TP por encima del precio actual; en una SELL, suele ser al contrario. Respeta también los límites del bróker.

**Usar un ticket que no es de una posición abierta:** el método genera `ValueError` si no encuentra el ticket entre las posiciones abiertas.

## Consejos

- Consulta la posición y sus niveles antes de modificarlos.
- Pasa `None` para conservar el nivel que no quieres cambiar.
- Gestiona tanto `ValueError` como el resultado `False`.

## 📚 Véase también

- [modify_position_sl](modify_position_sl.md): modificar solo el Stop Loss
- [modify_position_tp](modify_position_tp.md): modificar solo el Take Profit
- [close_position](close_position.md): cerrar una posición
