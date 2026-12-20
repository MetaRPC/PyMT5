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

## Valor devuelto

| Tipo | Descripción |
|---|---|
| `bool` | `True` si se modificó correctamente (`return_code == 10009`); `False` en caso contrario |

Genera `ValueError` si no encuentra el ticket.

## 🏛️ Conceptos esenciales

Modifica el SL y conserva el Take Profit existente. Es un método abreviado que llama internamente a `modify_position_sltp(ticket, sl=sl, tp=None)`. El nuevo nivel debe respetar la distancia mínima del bróker y ser válido para la dirección de la posición.

## ⚡ Qué ocurre internamente

Llama a `modify_position_sltp()` y esa función busca la posición, crea `OrderModifyRequest` y la envía a través de Service al terminal.

```
MT5Sugar.modify_position_sl()
    ↓ llama a
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ busca la posición
MT5Service.get_opened_orders()
    ↓ crea OrderModifyRequest
MT5Service.modify_order()
    ↓ llamada gRPC
TradingHelperService.OrderModify()
    ↓ terminal MT5
```


El valor actual de Take Profit se conserva. Consulta [modify_position_sltp](modify_position_sltp.md) para ver la cadena completa de llamadas.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1299`; método interno en `src/pymt5/mt5_sugar.py:1196`.

## Cuándo usarlo

Usa `modify_position_sl()` cuando solo quieras cambiar el Stop Loss, implementar un trailing stop o moverlo al punto de equilibrio, manteniendo el TP existente. Si necesitas cambiar ambos niveles, usa `modify_position_sltp()`; para cambiar solo TP, usa `modify_position_tp()`.

## 🔗 Ejemplos

### Ejemplo 1: mover el SL al punto de equilibrio

```python
import asyncio
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # Abrir una posición a 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )
    entry_price = await sugar.get_ask()  # 1.0850

    # Esperar a que llegue a 30 pips de beneficio
    while True:
        current = await sugar.get_bid()
        if current >= entry_price + 0.0030:
            # Mover el SL al punto de equilibrio; el TP original se conserva.
            success = await sugar.modify_position_sl(ticket, sl=entry_price)
            if success:
                print(f"SL movido al punto de equilibrio: {entry_price}")
                break
        await asyncio.sleep(5)
```


### Ejemplo 2: acercar el Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # Abrir con un SL a 50 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )
    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips
    print(f"SL inicial: {initial_sl}")

    await asyncio.sleep(300)
    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)
    if success:
        print(f"SL acercado a: {new_sl}")
```


### Ejemplo 3: trailing stop sencillo

```python
import asyncio

async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.1)
    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips
    current_sl = entry - 0.0050
    await sugar.modify_position_sl(ticket, sl=current_sl)
    highest = entry

    while True:
        price = await sugar.get_bid()
        if price > highest:
            highest = price
            new_sl = highest - trail_distance
            # Mover el SL solo hacia arriba.
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)
                if success:
                    current_sl = new_sl
                    print(f"SL actualizado: {new_sl:.5f}")
        await asyncio.sleep(5)
```


## Errores frecuentes

### Olvidar que el Take Profit se conserva

```python
# Si la posición tenía TP en 1.0950, seguirá en 1.0950.
await sugar.modify_position_sl(ticket, sl=1.0800)
```


Para modificar también el TP, usa `modify_position_sltp()`:

```python
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```


### Elegir un SL en el lado incorrecto de la entrada

```python
# Posición BUY abierta a 1.0850.
ticket = await sugar.buy_market()

# INCORRECTO: el SL queda por encima de la entrada.
await sugar.modify_position_sl(ticket, sl=1.0900)
```


Para una posición BUY, coloca el SL por debajo de la entrada:

```python
await sugar.modify_position_sl(ticket, sl=1.0800)
```


Comprueba también la distancia mínima del símbolo con `get_min_stop_level()` y las reglas del bróker.

### No comprobar el resultado

```python
# La modificación puede fallar por los límites del bróker u otras reglas.
await sugar.modify_position_sl(ticket, sl=1.0800)
# Si falló, el SL podría no haber cambiado.
```


Comprueba el valor devuelto antes de asumir que el SL se actualizó:

```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)
if not success:
    print("No se pudo modificar el SL")
```


## Consejos prácticos

### Quitar el SL y conservar el TP

```python
# El valor 0.0 elimina el Stop Loss.
await sugar.modify_position_sl(ticket, sl=0.0)
```


### Mover al punto de equilibrio los SL de varias posiciones

```python
positions_data = await sugar._service.get_opened_orders()
for pos in positions_data.position_infos:
    if pos.profit > 0:
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Posición #{pos.ticket} movida al punto de equilibrio")
```


### Acercar el SL gradualmente

```python
import asyncio

entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]
for new_sl in stops:
    # Esperar a que el precio justifique un SL más ajustado.
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)
    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL acercado a {new_sl}")
```


## 📚 Véase también

- [modify_position_sltp](modify_position_sltp.md): modificar SL y/o TP
- [modify_position_tp](modify_position_tp.md): modificar solo el Take Profit
- [get_min_stop_level](../9.%20Symbol_Information/get_min_stop_level.md): consultar la distancia mínima
