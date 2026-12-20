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

## Valor devuelto

| Tipo | Descripción |
|---|---|
| `bool` | `True` si el cierre parcial se ejecuta (`return_code == 10009`); `False` en caso contrario |

**Excepciones:** `ValueError` si no se encuentra la posición o si el volumen solicitado es mayor o igual al volumen abierto.

## 🏛️ Conceptos esenciales

- Cierra el volumen indicado y deja abierta la parte restante.
- Envía una orden de mercado en sentido contrario para el volumen parcial.
- BUY se cierra mediante SELL al BID; SELL, mediante BUY al ASK.
- La posición restante conserva el ticket, con un volumen menor.
- Usa una tolerancia de deslizamiento predeterminada de 10 puntos.

## ⚡ Qué ocurre internamente

Busca la posición por ticket, valida el volumen, determina el sentido contrario, obtiene el tick y envía `OrderSendRequest` a través de Service al terminal.

```
MT5Sugar.close_position_partial()
    ↓ busca la posición
MT5Service.get_opened_orders()
    ↓ valida volume < position.volume
    ↓ determina el tipo de orden opuesto
    ↓ obtiene el precio actual
MT5Service.get_symbol_tick()
    ↓ crea OrderSendRequest (sentido opuesto)
MT5Service.place_order()
    ↓ llamada gRPC
TradingHelperService.OrderSend()
    ↓ terminal MT5
```


Sugar busca el ticket entre las posiciones abiertas, genera `ValueError` si no existe o si el volumen no es válido, elige SELL para cerrar una posición BUY y BUY para cerrar una SELL. Obtiene el precio actual (BID para SELL, ASK para BUY), envía la orden parcial y devuelve `True` solo si `returned_code == 10009`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1241`, `src/pymt5/mt5_service.py:929`, `package/MetaRpcMT5/helpers/mt5_account.py:1713`.

## Cuándo usarlo

Usa `close_position_partial()` para recoger beneficios por etapas, reducir la exposición sin cerrar toda la posición o implementar estrategias de salida escalonada. No lo uses para cerrar el volumen total, si el volumen solicitado es igual o mayor al abierto, o si la posición ya se cerró; en esos casos, comprueba el estado y usa `close_position()` cuando corresponda.

## 🔗 Ejemplos

### Ejemplo 1: recoger la mitad del beneficio

```python
import asyncio
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.10)
    print(f"Posición abierta: #{ticket}, 0.10 lotes")

    # Esperar a que la posición alcance el beneficio deseado (ejemplo simplificado).
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    success = await sugar.close_position_partial(ticket, volume=0.05)
    if success:
        print("Se cerraron 0.05 lotes; quedan 0.05 lotes abiertos")
    else:
        print("No se pudo realizar el cierre parcial")
```


### Ejemplo 2: salir de forma escalonada

```python
import asyncio

async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()
    print(f"Posición: #{ticket}, 0.30 lotes a {entry_price}")

    targets = [
        (entry_price + 0.0030, 0.10, "Objetivo 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Objetivo 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Objetivo 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        while True:
            current = await sugar.get_bid()
            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )
                if success:
                    print(f"{label}: se cerraron {close_volume} lotes")
                    break
            await asyncio.sleep(5)

    print("Se alcanzaron todos los objetivos; la posición quedó cerrada")
```


### Ejemplo 3: reducir el riesgo al alcanzar beneficios

```python
import asyncio

async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Al alcanzar 50 pips de beneficio, cerrar el 75 % y dejar correr el 25 % restante.
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001
        if profit_pips >= 50:
            success = await sugar.close_position_partial(ticket, volume=0.15)
            if success:
                print("Se cerró el 75 %; el 25 % restante sigue abierto")
                await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
                break
        await asyncio.sleep(5)
```


## Errores frecuentes

### Intentar cerrar un volumen igual o mayor que el de la posición

```python
# La posición tiene 0.10 lotes.
ticket = await sugar.buy_market(volume=0.10)

# INCORRECTO: no se puede cerrar 0.10 lotes ni más con este método.
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```


Cierra menos volumen que el abierto:

```python
await sugar.close_position_partial(ticket, volume=0.05)  # Correcto
await sugar.close_position_partial(ticket, volume=0.09)  # Correcto si quedan 0.10
```


### No actualizar el volumen restante

```python
ticket = await sugar.buy_market(volume=0.10)
await sugar.close_position_partial(ticket, volume=0.05)

# INCORRECTO: solo quedan 0.05 lotes.
await sugar.close_position_partial(ticket, volume=0.06)
```


Consulta el volumen de la posición antes de cerrarla de nuevo:

```python
positions_data = await sugar._service.get_opened_orders()
for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Volumen restante: {remaining}")
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```


### Seguir usando el ticket después de cerrar la posición completa

```python
ticket = await sugar.buy_market(volume=0.30)
await sugar.close_position_partial(ticket, 0.10)  # Quedan 0.20
await sugar.close_position_partial(ticket, 0.10)  # Quedan 0.10
await sugar.close_position_partial(ticket, 0.10)  # Quedan 0.00

# INCORRECTO: la posición ya se cerró y el ticket dejó de ser válido.
await sugar.close_position_partial(ticket, 0.05)
```


Después de cada cierre, comprueba si la posición sigue abierta:

```python
success = await sugar.close_position_partial(ticket, 0.10)
if success:
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)
    if not still_open:
        print("La posición se cerró por completo")
```


Respeta también `volume_min` y `volume_step` del bróker: el volumen parcial debe ser válido para el símbolo.

## Consejos prácticos

### Cerrar un porcentaje de la posición

```python
positions_data = await sugar._service.get_opened_orders()
for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        close_volume = pos.volume * 0.5
        await sugar.close_position_partial(ticket, close_volume)
        print(f"Se cerró el 50 %: {close_volume} lotes")
```


### Mover el Stop Loss al punto de entrada después de cerrar parte

```python
entry_price = 1.0850
await sugar.close_position_partial(ticket, volume=0.05)
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```


### Salir por etapas, reduciendo el volumen progresivamente

```python
import asyncio

exits = [
    (0.15, "50 %"),  # Cerrar la mitad
    (0.10, "33 %"),  # Cerrar un tercio de lo restante
    (0.05, "17 %")   # Dejar correr un volumen pequeño
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)
    if success:
        print(f"Cierre del {label}: {volume} lotes")
    await asyncio.sleep(60)  # Esperar entre cierres
```


## 📚 Véase también

- [close_position](close_position.md): cerrar una posición por completo
- [close_all_positions](close_all_positions.md): cerrar todas las posiciones
- [modify_position_sltp](modify_position_sltp.md): modificar SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md): abrir una posición BUY
