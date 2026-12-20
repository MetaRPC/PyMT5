# Colocar BUY LIMIT con SL/TP (`buy_limit_with_sltp`)

> **Método de Sugar:** coloca una orden pendiente BUY LIMIT con Stop Loss y Take Profit.

**API:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)` devuelve el ticket de la orden (`int`). Capa: HIGH (MT5Sugar).

## Firma

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```


## 🔽 Parámetros

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `symbol` | `Optional[str]` | No | `None` | Símbolo; usa el predeterminado si se omite |
| `volume` | `float` | No | `0.01` | Volumen en lotes |
| `price` | `float` | Sí | `0.0` | Precio BUY LIMIT; debe estar por debajo del ASK actual |
| `sl` / `tp` | `Optional[float]` | No | `None` | Precios absolutos de SL y TP |
| `sl_pips` / `tp_pips` | `Optional[float]` | No | `None` | Distancias en pips desde el precio de entrada |
| `comment` | `str` | No | `""` | Comentario visible en el terminal |
| `magic` | `int` | No | `0` | Número mágico para identificar la orden |

## Valor devuelto

| Tipo | Descripción |
|---|---|
| `int` | Ticket de la orden, identificador único |

**Excepciones:**

- `ValueError` si no se especifica el símbolo y tampoco hay uno predeterminado.
- `RuntimeError` si falla la colocación de la orden (`returned_code != 10009`).

## 🏛️ Conceptos esenciales

- Coloca una orden BUY LIMIT por debajo del ASK actual.
- Envía SL/TP con la orden pendiente; los niveles se definen respecto al precio de entrada indicado.
- En una BUY, normalmente el SL está por debajo de la entrada y el TP por encima.
- Puedes indicar precios absolutos o distancias en pips.
- La orden permanece pendiente hasta que se ejecute o se cancele.

## ⚡ Qué ocurre internamente

Si se indican pips, obtiene los datos del símbolo y calcula los niveles desde `price`. Luego crea `OrderSendRequest` con `TMT5_ORDER_TYPE_BUY_LIMIT` y los valores SL/TP, y la envía mediante Service y Account al terminal.

```
MT5Sugar.buy_limit_with_sltp()
    ↓ si se indican pips, consulta
MT5Sugar.get_symbol_info()
    ↓ calcula SL/TP desde el precio de entrada
    ↓ crea OrderSendRequest con SL/TP
MT5Service.place_order()
    ↓ llama a
MT5Account.order_send()
    ↓ llamada gRPC
TradingHelperService.OrderSend()
    ↓ terminal MT5
```


El método valida el precio de entrada, consulta `SymbolInfo` si hace falta convertir pips, calcula `SL = price - (pips × point × 10)` y `TP = price + (pips × point × 10)`, y envía la solicitud por Service y Account. Si se acepta, devuelve el ticket; la orden permanece pendiente.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:984`, `src/pymt5/mt5_service.py:929`, `package/MetaRpcMT5/helpers/mt5_account.py:1713`.

## Cuándo usarlo

Usa `buy_limit_with_sltp()` para comprar a un precio inferior con SL/TP definidos, por ejemplo, en una estrategia de compra en una caída o para dejar preparada una orden antes de que el mercado llegue a un nivel. No lo uses si necesitas entrar inmediatamente (`buy_market_with_sltp()`), si quieres modificar el SL/TP después de que se ejecute la orden o si el precio quizá nunca alcance el límite.

## 🔗 Ejemplos

### Ejemplo 1: comprar en una caída con protección en pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # ASK actual: 1.0850
    # Colocar BUY LIMIT en 1.0840 con SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # SL 50 pips por debajo de la entrada 1.0840
        tp_pips=100,  # TP 100 pips por encima de la entrada 1.0840
        comment="Buy dip protected"
    )

    print(f"Orden BUY LIMIT: #{ticket} a 1.0840")
    print("Al ejecutarse: SL=1.0790, TP=1.0940")
```


### Ejemplo 2: entrada en un nivel de soporte

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # Soporte en 1.0820
    support = 1.0820

    # Colocar BUY LIMIT en el soporte con SL/TP absolutos
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips por debajo del soporte
        tp=support + 0.0100,  # TP 100 pips por encima
        comment="Support bounce"
    )

    print(f"Orden en el soporte {support}: #{ticket}")
```


### Ejemplo 3: trading en grid con protección

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # ASK actual: 1.0850
    # Colocar una cuadrícula de órdenes BUY LIMIT por debajo
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)
        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Orden grid #{ticket} en {entry_price}")

    print(f"Total de órdenes grid: {len(tickets)}")
```


## Errores frecuentes

### Calcular SL/TP desde el precio actual

```python
# INCORRECTO: calcular SL/TP desde el precio actual
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# INCORRECTO: los niveles deben basarse en la entrada (1.0840), no en el precio actual
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,
    tp=ask + 0.0100
)
```


Calcula SL/TP desde el precio de entrada o especifica las distancias en pips:

```python
entry_price = 1.0840

# Opción 1: indicar pips; se calculan desde la entrada
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Opción 2: calcular los niveles absolutos desde la entrada
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,
    tp=entry_price + 0.0100
)
```


### Colocar el precio de entrada por encima del ASK actual

```python
# BUY LIMIT debe estar por debajo del precio actual
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Por encima del ASK actual
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```


Comprueba que el límite esté por debajo del ASK:

```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010  # 1.0840, por debajo del ASK

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```


### Invertir la dirección de SL y TP

```python
# INCORRECTO: SL por encima de la entrada y TP por debajo
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,
    tp=1.0830
)
```


En una orden BUY, coloca SL por debajo de la entrada y TP por encima:

```python
entry = 1.0840
ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,
    tp=entry + 0.0100
)
```


## Consejos prácticos

### Usar pips para definir niveles claros

```python
# Los pips calculan SL/TP desde el precio de entrada.
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Quedará en 1.0790
    tp_pips=100,  # Quedará en 1.0940
    comment="Clean setup"
)
```


### Colocar órdenes antes de que el precio alcance niveles conocidos

```python
# El calendario económico señala soporte en 1.0820.
# Colocar la orden antes de que el mercado llegue a ese nivel.
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# La orden espera hasta que el precio baje a 1.0820.
```


### Comprobar más tarde si la orden se ejecutó

```python
# Colocar la orden
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Más tarde, comprobar si pasó a ser una posición abierta
positions = await sugar._service.get_opened_orders()
filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"La orden #{ticket} se ejecutó y ahora es una posición")
        break

if not filled:
    print(f"La orden #{ticket} sigue pendiente")
```


## 📚 Véase también

- [sell_limit_with_sltp](sell_limit_with_sltp.md): SELL LIMIT con SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md): BUY a mercado con SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md): BUY LIMIT sin SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md): modificar SL/TP de una posición abierta
