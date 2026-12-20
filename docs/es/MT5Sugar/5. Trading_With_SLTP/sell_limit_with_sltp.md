# Colocar SELL LIMIT con SL/TP (`sell_limit_with_sltp`)

> **Método de Sugar:** coloca una orden pendiente SELL LIMIT con Stop Loss y Take Profit.

**API:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)` devuelve el ticket de la orden (`int`). Capa: HIGH (MT5Sugar).

## Firma

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | Sí | `0.0` | Precio SELL LIMIT; debe estar por encima del BID actual |
| `sl` / `tp` | `Optional[float]` | No | `None` | Precios absolutos de SL y TP |
| `sl_pips` / `tp_pips` | `Optional[float]` | No | `None` | Distancias en pips desde la entrada |
| `comment` | `str` | No | `""` | Comentario visible en el terminal |
| `magic` | `int` | No | `0` | Número mágico para identificar la orden |

## Valor devuelto

| Tipo | Descripción |
|---|---|
| `int` | Ticket único de la orden |

**Excepciones:** `ValueError` si falta el símbolo y no hay uno predeterminado; `RuntimeError` si falla la colocación (`returned_code != 10009`).

## 🏛️ Conceptos esenciales

- Coloca una orden SELL LIMIT por encima del BID actual.
- Envía SL/TP junto con la orden pendiente; los niveles se calculan respecto al precio de entrada indicado.
- En SELL, normalmente SL queda por encima de la entrada y TP por debajo.
- Puedes indicar precios absolutos o distancias en pips.
- La orden queda pendiente hasta que se ejecute o se cancele.

## ⚡ Qué ocurre internamente

Si se indican pips, obtiene los datos del símbolo y calcula SL/TP desde `price`. Después construye `OrderSendRequest` con `TMT5_ORDER_TYPE_SELL_LIMIT` y envía la solicitud mediante Service y Account al terminal.

```text
MT5Sugar.sell_limit_with_sltp()
    ↓ si se indican pips, consulta
MT5Sugar.get_symbol_info()
    ↓ calcula SL/TP desde el precio de entrada
    ↓ crea OrderSendRequest con TMT5_ORDER_TYPE_SELL_LIMIT
MT5Service.place_order()
    ↓ llama a
MT5Account.order_send()
    ↓ llamada gRPC
TradingHelperService.OrderSend()
    ↓ terminal MT5
```

Para SELL, calcula `SL = price + (pips × point × 10)` y `TP = price - (pips × point × 10)`. Envía la orden por Service y Account; si se acepta, devuelve el ticket y permanece pendiente.

## Cuándo usarlo

Usa `sell_limit_with_sltp()` para planificar una venta por encima del BID actual con SL/TP definidos, por ejemplo, en una estrategia de venta en un repunte o al preparar órdenes antes de que el mercado llegue a ciertos niveles. No lo uses si necesitas entrar inmediatamente (`sell_market_with_sltp()`), si quieres cambiar el SL/TP después de que se ejecute o si el precio quizá nunca alcance el límite.

## 🔗 Ejemplos

### Ejemplo 1: vender un repunte con protección en pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # BID actual: 1.0850
    # Colocar SELL LIMIT en 1.0870 con SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # SL 50 pips por encima de la entrada 1.0870
        tp_pips=100,  # TP 100 pips por debajo de la entrada 1.0870
        comment="Sell rally protected"
    )

    print(f"Orden SELL LIMIT: #{ticket} a 1.0870")
    print("Al ejecutarse: SL=1.0920, TP=1.0770")
```

### Ejemplo 2: entrada en un nivel de resistencia

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # Resistencia en 1.0900
    resistance = 1.0900
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips por encima de la resistencia
        tp=resistance - 0.0100,  # TP 100 pips por debajo
        comment="Resistance rejection"
    )
    print(f"Orden en la resistencia {resistance}: #{ticket}")
```

### Ejemplo 3: escalonar objetivos de beneficio

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # Primero, abrir una posición SELL
    sell_ticket = await sugar.sell_market(volume=0.3)
    bid = await sugar.get_bid()  # 1.0850

    # Después, colocar SELL LIMIT como objetivos de beneficio
    targets = [
        (0.1, bid + 0.0030, 50),
        (0.1, bid + 0.0050, 30),
        (0.1, bid + 0.0100, 20)
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Objetivo de beneficio #{ticket} en {entry}")
```

### Comprobar si ya se convirtió en posición

```python
orders = await sugar._service.get_opened_orders()
is_open = any(pos.ticket == ticket for pos in orders.position_infos)
print("Aparece entre las posiciones abiertas" if is_open else "Aún no aparece como posición abierta")
```

## Errores frecuentes

### Colocar la entrada por debajo del BID actual

```python
# ERROR: SELL LIMIT debe estar por encima del precio actual.
bid = await sugar.get_bid()  # 1.0850
try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Por debajo del BID actual
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

Asegúrate de que el límite esté por encima del BID:

```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020  # 1.0870, por encima
ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

### Invertir la dirección de SL y TP

```python
# ERROR: SL por debajo de la entrada y TP por encima.
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,
    tp=1.0900
)
```

Para SELL, el SL va por encima de la entrada y el TP por debajo:

```python
entry = 1.0870
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Por encima de la entrada (1.0920)
    tp=entry - 0.0100   # Por debajo de la entrada (1.0770)
)
```

### Calcular SL/TP desde el precio actual y no desde la entrada

```python
# INCORRECTO: los niveles se calculan desde el precio actual.
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # Desde el precio actual (1.0900)
    tp=bid - 0.0100   # Desde el precio actual (1.0750)
)
# Al ejecutarse a 1.0870, el SL quedará a solo 30 pips.
```

Indica pips o calcula los precios absolutos desde la entrada:

```python
entry = 1.0870

# Opción 1: cálculo automático desde la entrada
ticket = await sugar.sell_limit_with_sltp(
    price=entry, sl_pips=50, tp_pips=100
)

# Opción 2: niveles absolutos calculados desde la entrada
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,
    tp=entry - 0.0100
)
```

### Tratar una orden pendiente como una posición abierta

El ticket identifica la orden colocada. Comprueba si ya aparece entre las posiciones abiertas; si no aparece, puede seguir pendiente.

## Consejos prácticos

### Dejar órdenes preparadas en niveles de resistencia

```python
# Colocar las órdenes antes de que el mercado llegue a la resistencia.
resistances = [1.0900, 1.0950, 1.1000]
tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)
print(f"Órdenes colocadas en resistencias: {len(tickets)}")
```

### Ajustar el SL a la distancia del objetivo

```python
# Usar un SL más estrecho para objetivos cercanos.
bid = await sugar.get_bid()  # 1.0850
targets = [(1.0860, 30), (1.0880, 40), (1.0900, 50)]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

### Añadir posiciones de forma escalonada

```python
# Abrir una posición pequeña y añadir otra mediante una orden límite.
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips por encima
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)
print(f"Inicial: #{initial}; adicional: #{add_on}")
```

## 📚 Véase también

- [buy_limit_with_sltp](buy_limit_with_sltp.md): BUY LIMIT con SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md): SELL a mercado con SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md): SELL LIMIT sin SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md): modificar SL/TP de una posición abierta
