# Colocar una orden BUY LIMIT (`buy_limit`)

> **Método de Sugar:** coloca una orden pendiente BUY LIMIT para comprar por debajo del precio actual.

**Información de la API:**

* **Método:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Devuelve:** número de ticket de la orden (`int`)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Símbolo de trading (si se omite, se usa el predeterminado) |
| `volume` | `float` | No | `0.01` | Volumen de la orden en lotes |
| `price` | `float` | Sí | `0.0` | Precio límite (debe estar POR DEBAJO del ASK actual) |
| `comment` | `str` | No | `""` | Comentario de la orden (visible en el terminal) |
| `magic` | `int` | No | `0` | Número mágico para identificar la orden |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `int` | Número de ticket de la orden (identificador único) |

**Excepciones:**

- `ValueError` si no se especifica el símbolo y tampoco hay uno predeterminado
- `RuntimeError` si falla la colocación de la orden (`returned_code != 10009`)

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Crea una orden pendiente BUY LIMIT
- La orden se activa cuando el precio ASK baja hasta el nivel especificado
- Cuando se activa, se convierte en una posición BUY
- Permanece pendiente hasta que se active o se cancele

**Comportamiento:**

- El precio BUY LIMIT debe estar por debajo del ASK actual
- La orden límite se ejecuta al precio indicado o a uno mejor, según las condiciones del mercado
- Permite intentar comprar a un precio inferior (aprovechar una caída)
- No configura tolerancia de deslizamiento en la solicitud de la orden límite

---

## ⚡ Qué ocurre internamente

```
MT5Sugar.buy_limit()
    ↓ construye OrderSendRequest
MT5Service.place_order()
    ↓ llama a
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ terminal MT5
```


**Secuencia de llamadas:**

1. Sugar crea `OrderSendRequest` con `TMT5_ORDER_TYPE_BUY_LIMIT`.
2. Sugar llama a `Service.place_order()` y le pasa la solicitud.
3. Service reenvía la solicitud a `Account.order_send()`.
4. Account envía una solicitud gRPC al terminal.
5. Sugar comprueba que `returned_code == 10009` (`TRADE_RETCODE_DONE`).
6. Devuelve el ticket de la orden de `result.order`.
7. La orden permanece pendiente en el terminal hasta que se alcance el precio.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Cuándo usarlo

**Usa `buy_limit()` cuando:**

- Quieres comprar a un precio inferior y esperar un retroceso
- Quieres preparar la entrada antes de que el precio alcance el nivel
- Quieres evitar una ejecución inmediata al precio ASK actual
- Estás implementando una estrategia de compra durante las caídas

**No lo uses cuando:**

- Necesitas abrir la posición de inmediato (usa `buy_market()`)
- Quieres comprar por encima del precio actual (usa `buy_stop()`)
- Es posible que el precio nunca alcance el nivel límite (considera una orden de mercado)

---

## 🔗 Ejemplos

### Ejemplo 1: orden Buy Limit básica

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK actual: 1.0850
    # Coloca BUY LIMIT en 1.0840 (por debajo del precio actual)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"Orden BUY LIMIT colocada: #{ticket}")

# Salida:
# Orden BUY LIMIT colocada: #123456791
```


### Ejemplo 2: varias órdenes límite (trading en cuadrícula)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Precio actual: 1.0850
    # Coloca órdenes BUY LIMIT en varios niveles
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Orden #{ticket} en {price}")

    print(f"Total de órdenes colocadas: {len(tickets)}")
```


### Ejemplo 3: orden límite condicional

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtiene el precio actual
    ask = await sugar.get_ask()

    # Coloca la orden límite 20 pips por debajo del precio actual
    symbol_info = await sugar.get_symbol_info("EURUSD")
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips por debajo

    # Comprueba que el precio calculado sea válido
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment="Limit 20 pips below"
        )
        print(f"BUY LIMIT colocada en {limit_price}")
    else:
        print("El precio límite calculado no es válido")
```


---

## Errores frecuentes

**Error 1: precio por encima del ASK actual**
```python
# ERROR: BUY LIMIT debe estar POR DEBAJO del precio actual
# ASK actual: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Por encima del precio actual
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```


**Solución:** comprueba que el precio límite esté por debajo del ASK actual.
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (por debajo del precio actual)
ticket = await sugar.buy_limit(price=limit_price)
```


**Error 2: usar el formato de precio incorrecto**
```python
# ERROR: usar pips en vez de un precio
ticket = await sugar.buy_limit(price=20)  # INCORRECTO: 20 no es un precio válido
```


**Solución:** indica un precio, no una cantidad de pips.
```python
# Obtiene primero el precio actual
ask = await sugar.get_ask()  # 1.0850

# Calcula el precio objetivo
target = ask - 0.0020  # 20 pips por debajo para EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```


---

## Consejos

**Consejo 1: ajusta la precisión del precio a los dígitos del símbolo**
```python
# Asegura que el precio tenga el número correcto de decimales
symbol_info = await sugar.get_symbol_info("EURUSD")
digits = symbol_info.digits

# Redondea el precio límite según los dígitos del símbolo
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```


**Consejo 2: supervisa las órdenes pendientes**
```python
# Coloca una orden límite
ticket = await sugar.buy_limit(price=1.0840)

# Comprueba si sigue pendiente o si se ejecutó
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"La orden {ticket} sigue pendiente")
        break
else:
    print(f"La orden {ticket} ya no aparece entre las órdenes pendientes")
```


**Consejo 3: define un Stop Loss para la posición cuando corresponda**
```python
# Coloca la orden límite
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Cuando se ejecute y se convierta en posición, añade un Stop Loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # Stop Loss a 20 pips
    )
except ValueError:
    print("La orden todavía no se ha ejecutado o el ticket no identifica una posición")
```


---

## 📚 Véase también

- [sell_limit](sell_limit.md): colocar una orden pendiente SELL LIMIT
- [buy_stop](buy_stop.md): colocar una orden pendiente BUY STOP
- [buy_market](buy_market.md): abrir una posición BUY de inmediato
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md): orden BUY LIMIT con SL/TP
