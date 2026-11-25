# Cerrar parcialmente una posición (`close_position_partial`)

> **Método de Sugar:** cierra parte de una posición según el volumen indicado.

**API:** `sugar.close_position_partial(ticket, volume)` devuelve `True` si el cierre parcial se ejecuta y `False` si no. Capa: HIGH (MT5Sugar).

## Firma y parámetros

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `ticket` | `int` | Sí | Ticket de la posición |
| `volume` | `float` | Sí | Volumen que se cierra; debe ser menor que el volumen de la posición |

Devuelve `True` cuando `return_code == 10009`; en caso contrario, `False`. Genera `ValueError` si no encuentra la posición o si el volumen solicitado es mayor o igual al volumen abierto.

## 🏛️ Conceptos esenciales

- Cierra el volumen indicado y deja abierta la parte restante.
- Envía una orden de mercado en sentido contrario para el volumen parcial.
- BUY se cierra mediante SELL al BID; SELL, mediante BUY al ASK.
- La posición restante conserva el ticket, con un volumen menor.
- Usa una tolerancia de deslizamiento predeterminada de 10 puntos.

## ⚡ Qué ocurre internamente

Busca la posición por ticket, valida el volumen, determina el sentido contrario, obtiene el tick y envía `OrderSendRequest` a través de Service al terminal.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1241`, `src/pymt5/mt5_service.py:929`, `package/MetaRpcMT5/helpers/mt5_account.py:1713`.

## Cuándo usarlo

Úsalo para recoger beneficios por partes, reducir la exposición o implementar salidas escalonadas. Para cerrar todo el volumen, usa `close_position()`.

## 🔗 Ejemplos

### Cerrar la mitad

```python
ticket = await sugar.buy_market(volume=0.10)
success = await sugar.close_position_partial(ticket, volume=0.05)
print("Cierre parcial correcto" if success else "No se pudo cerrar parcialmente")
```

### Consultar el volumen restante

```python
positions = await sugar._service.get_opened_orders()
for pos in positions.position_infos:
    if pos.ticket == ticket:
        print(f"Volumen restante: {pos.volume}")
        break
```

### Cerrar por etapas

```python
for volume in (0.10, 0.10):
    success = await sugar.close_position_partial(ticket, volume)
    if not success:
        print("El cierre parcial falló")
        break
```

## Errores frecuentes

- **Volumen demasiado grande:** no puede ser igual ni superar el volumen de la posición.
- **No actualizar el volumen restante:** consulta la posición después de cada cierre parcial.
- **Cerrar toda la posición y volver a usar el ticket:** comprueba que siga abierta antes del siguiente intento.
- **Ignorar el volumen mínimo y el paso del bróker:** el volumen de cierre también debe cumplir las reglas del símbolo.

## Consejos

Consulta el volumen actual y calcula el volumen de cierre respetando `volume_min` y `volume_step`. Comprueba el valor devuelto y vuelve a consultar la posición después de ejecutar la operación.

## 📚 Véase también

- [close_position](close_position.md): cerrar una posición por completo
- [close_all_positions](close_all_positions.md): cerrar todas las posiciones
- [modify_position_sltp](modify_position_sltp.md): modificar SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md): abrir una posición BUY
