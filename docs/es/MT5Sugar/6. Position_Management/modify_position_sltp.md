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

```
MT5Sugar.modify_position_sltp()
    ↓ busca la posición
MT5Service.get_opened_orders()
    ↓ conserva los SL/TP actuales omitidos
    ↓ crea OrderModifyRequest
MT5Service.modify_order()
    ↓ llama a
MT5Account.order_modify()
    ↓ llamada gRPC
TradingHelperService.OrderModify()
    ↓ terminal MT5
```


**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1196`, `src/pymt5/mt5_service.py:963`, `package/MetaRpcMT5/helpers/mt5_account.py:1758`.

## Cuándo usarlo

Úsalo para ajustar la protección de una posición abierta. Para establecer solo SL o TP, también puedes usar `modify_position_sl()` o `modify_position_tp()`. No lo uses para modificar una orden pendiente: esta función busca una posición abierta.

## 🔗 Ejemplos

### Ejemplo 1: añadir SL/TP a una posición abierta

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posición abierta: #{ticket}")

    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss en 1.0800
        tp=1.0950   # Take Profit en 1.0950
    )
    if success:
        print("SL/TP añadidos correctamente")
    else:
        print("No se pudieron añadir SL/TP")
```


### Ejemplo 2: mover el Stop Loss al punto de equilibrio

```python
import asyncio

async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,  # SL inicial de 50 pips
        tp_pips=100
    )
    entry_price = await sugar.get_ask()  # 1.0850

    while True:
        current_price = await sugar.get_bid()
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Mover SL a la entrada
                tp=None          # Conservar el TP actual
            )
            if success:
                print("Stop Loss movido al punto de equilibrio")
                break
        await asyncio.sleep(5)
```


### Ejemplo 3: trailing stop

```python
import asyncio

async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.1)
    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips
    best_price = entry_price
    current_sl = entry_price - 0.0050  # SL inicial a 50 pips
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    while True:
        current_price = await sugar.get_bid()
        if current_price > best_price:
            best_price = current_price
            new_sl = best_price - trailing_distance
            # Subir el SL, nunca bajarlo.
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )
                if success:
                    current_sl = new_sl
                    print(f"SL actualizado a {new_sl:.5f}")
        await asyncio.sleep(5)
```


## Errores frecuentes

### Usar la dirección incorrecta para SL y TP

```python
# Posición BUY abierta a 1.0850.
ticket = await sugar.buy_market()

# INCORRECTO: SL por encima y TP por debajo de la entrada.
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,
    tp=1.0800
)
```


En una posición BUY, coloca SL por debajo y TP por encima:

```python
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,
    tp=1.0950
)
```


### No gestionar el caso en que no se encuentra la posición

```python
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```


Comprueba primero que el ticket siga en las posiciones abiertas:

```python
positions_data = await sugar._service.get_opened_orders()
position_exists = any(
    pos.ticket == ticket for pos in positions_data.position_infos
)
if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"No se encontró la posición {ticket}")
```


### Colocar SL/TP demasiado cerca del precio actual

```python
# El bróker exige una distancia mínima de 10 pips.
bid = await sugar.get_bid()  # 1.0850

# INCORRECTO: el SL queda a solo 2 pips.
success = await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002
)
# La modificación puede devolver False.
```


Respeta la distancia mínima del bróker, por ejemplo, 10 pips:

```python
bid = await sugar.get_bid()
success = await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010
)
```


## Consejos prácticos

### Modificar solo un nivel o ambos

```python
# Cambiar solo el SL y conservar el TP actual.
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Cambiar solo el TP y conservar el SL actual.
await sugar.modify_position_sltp(ticket, sl=None, tp=1.1000)

# Modificar ambos niveles.
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)

# Eliminar SL y TP.
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```


### Modificar el SL de varias posiciones rentables

```python
positions_data = await sugar._service.get_opened_orders()
for pos in positions_data.position_infos:
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            pos.ticket,
            sl=pos.price_open,
            tp=None
        )
        print(f"Posición #{pos.ticket} movida al punto de equilibrio")
```


### Consultar los niveles actuales antes de modificarlos

```python
positions_data = await sugar._service.get_opened_orders()
for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        print(f"SL actual: {pos.stop_loss}")
        print(f"TP actual: {pos.take_profit}")
        break
```


## 📚 Véase también

- [modify_position_sl](modify_position_sl.md): modificar solo el Stop Loss
- [modify_position_tp](modify_position_tp.md): modificar solo el Take Profit
- [close_position](close_position.md): cerrar una posición
