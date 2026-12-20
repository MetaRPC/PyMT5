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

## Valor devuelto

| Tipo | Descripción |
|---|---|
| `bool` | `True` si la modificación se realizó correctamente (`return_code == 10009`); `False` en caso contrario |

Genera `ValueError` si no encuentra el ticket.

## 🏛️ Conceptos esenciales

Modifica el TP y conserva el Stop Loss existente. Internamente llama a `modify_position_sltp(ticket, sl=None, tp=tp)`. El nuevo nivel debe respetar la distancia mínima del bróker y ser válido para la dirección de la posición.

## ⚡ Qué ocurre internamente

Llama a `modify_position_sltp()`, que busca la posición, crea `OrderModifyRequest` y la envía a través de Service al terminal.

```
MT5Sugar.modify_position_tp()
    ↓ llama a
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ busca la posición
MT5Service.get_opened_orders()
    ↓ crea OrderModifyRequest
MT5Service.modify_order()
    ↓ llamada gRPC
TradingHelperService.OrderModify()
    ↓ terminal MT5
```


El Stop Loss actual se conserva. Consulta [modify_position_sltp](modify_position_sltp.md) para ver la cadena completa de llamadas.

## Cuándo usarlo

Úsalo para cambiar el Take Profit sin modificar el Stop Loss. Para cambiar ambos o solo el SL, usa `modify_position_sltp()` o `modify_position_sl()`.

## 🔗 Ejemplos

### Ejemplo 1: añadir Take Profit a una posición

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # Abrir una posición sin TP, pero con SL.
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )
    print(f"Posición abierta: #{ticket}, solo con SL")

    # Más tarde, añadir Take Profit.
    entry = 1.0850
    tp_price = entry + 0.0100  # TP a 100 pips
    success = await sugar.modify_position_tp(ticket, tp=tp_price)
    if success:
        print(f"TP añadido en {tp_price}")
```


### Ejemplo 2: ampliar el objetivo de beneficio

```python
import asyncio

async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # Abrir con un TP conservador: relación riesgo/recompensa 1:1.
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50
    )
    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050
    print(f"TP inicial: {initial_tp} (50 pips)")

    await asyncio.sleep(300)
    current = await sugar.get_bid()
    if current > entry + 0.0030:
        new_tp = entry + 0.0100
        success = await sugar.modify_position_tp(ticket, tp=new_tp)
        if success:
            print(f"TP ampliado a {new_tp} (100 pips)")
```


### Ejemplo 3: ajustar TP según la volatilidad

```python
async def dynamic_tp():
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
        sl_pips=50,
        tp_pips=None
    )
    entry = await sugar.get_ask()

    # Ejemplo simplificado; en una estrategia real se puede usar ATR
    # u otra medida de volatilidad.
    spread = await sugar.get_spread()
    volatility_multiplier = 3
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)
    if success:
        print(f"TP dinámico fijado en {tp_price}")
        print(f"Distancia del TP: {tp_distance:.5f}")
```


## Errores frecuentes

### Olvidar que el Stop Loss se conserva

```python
# Si la posición tiene SL en 1.0800, se conserva.
await sugar.modify_position_tp(ticket, tp=1.0950)
```


Para modificar también el SL, usa `modify_position_sltp()`:

```python
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```


### Colocar el TP en el lado incorrecto

```python
# Posición BUY en 1.0850.
ticket = await sugar.buy_market()

# INCORRECTO: el TP queda por debajo de la entrada.
await sugar.modify_position_tp(ticket, tp=1.0800)
```


Para una posición BUY, coloca el TP por encima de la entrada:

```python
await sugar.modify_position_tp(ticket, tp=1.0950)
```


### Colocar el TP demasiado cerca del precio actual

```python
# El bróker exige una distancia mínima.
bid = await sugar.get_bid()  # 1.0850

# INCORRECTO: el TP está a solo 2 pips, cuando el mínimo es 10.
success = await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Puede devolver False.
```


Respeta la distancia mínima del bróker, por ejemplo, 10 pips:

```python
bid = await sugar.get_bid()
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```


Comprueba siempre el valor devuelto y gestiona el caso `False`.

## Consejos prácticos

### Eliminar el TP y conservar el SL

```python
await sugar.modify_position_tp(ticket, tp=0.0)
```


### Ajustar el TP según el tamaño de la posición

```python
positions_data = await sugar._service.get_opened_orders()
for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        tp = pos.price_open + 0.0050  # Posición grande: objetivo conservador
    else:
        tp = pos.price_open + 0.0100  # Posición pequeña: objetivo más amplio

    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```


### Ampliar progresivamente el objetivo de beneficio

```python
import asyncio

entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]
for new_tp in tps:
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)
    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP ampliado a {new_tp}")
```


## 📚 Véase también

- [modify_position_sltp](modify_position_sltp.md): modificar SL y/o TP
- [modify_position_sl](modify_position_sl.md): modificar solo el Stop Loss
- [get_min_stop_level](../9.%20Symbol_Information/get_min_stop_level.md): consultar la distancia mínima
