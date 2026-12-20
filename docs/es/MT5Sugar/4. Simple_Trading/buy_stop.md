# Colocar una orden BUY STOP (`buy_stop`)

> **Método de Sugar:** coloca una orden pendiente BUY STOP para comprar por encima del precio actual (entrada por ruptura).

**Información de la API:**

* **Método:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Devuelve:** número de ticket de la orden (`int`)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def buy_stop(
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
| `price` | `float` | Sí | `0.0` | Precio de activación (debe estar POR ENCIMA del ASK actual) |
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

- Crea una orden pendiente BUY STOP
- La orden se activa cuando el precio ASK sube hasta el nivel indicado
- Al activarse, se convierte en una posición BUY
- Permanece pendiente hasta que se active o se cancele

**Comportamiento:**

- El precio BUY STOP debe estar por encima del ASK actual
- Se usa para operar rupturas (comprar cuando el precio supera una resistencia)
- Al alcanzar el nivel stop, se envía como orden de mercado; el precio de ejecución puede variar
- Puede servir en estrategias de seguimiento de tendencia

---

## ⚡ Qué ocurre internamente

```
MT5Sugar.buy_stop()
    ↓ construye OrderSendRequest
MT5Service.place_order()
    ↓ llama a
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ terminal MT5
```


**Secuencia de llamadas:**

1. Sugar crea `OrderSendRequest` con `TMT5_ORDER_TYPE_BUY_STOP`.
2. Sugar llama a `Service.place_order()` y le pasa la solicitud.
3. Service reenvía la solicitud a `Account.order_send()`.
4. Account envía una solicitud gRPC al terminal.
5. Sugar comprueba que `returned_code == 10009` (`TRADE_RETCODE_DONE`).
6. Devuelve el ticket de la orden de `result.order`.
7. La orden permanece pendiente hasta que el precio alcance el nivel stop.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Cuándo usarlo

**Usa `buy_stop()` cuando:**

- Operas rupturas por encima de una resistencia
- Sigues una tendencia alcista y quieres entrar si continúa el impulso
- Quieres entrar solo si el precio confirma la dirección
- Estás implementando una estrategia de ruptura

**No lo uses cuando:**

- Necesitas abrir una posición de inmediato (usa `buy_market()`)
- Quieres comprar a un precio inferior (usa `buy_limit()`)
- El precio podría darse la vuelta antes de alcanzar el nivel stop
- El mercado se mueve en un rango y hay riesgo de rupturas falsas

---

## 🔗 Ejemplos

### Ejemplo 1: entrada básica por ruptura

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK actual: 1.0850
    # Resistencia: 1.0870
    # Coloca BUY STOP por encima de la resistencia
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"Orden BUY STOP colocada: #{ticket}")

# Salida:
# Orden BUY STOP colocada: #123456793
```


### Ejemplo 2: varios niveles de ruptura

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Precio actual: 1.0850
    # Niveles de resistencia
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Coloca BUY STOP ligeramente por encima de cada resistencia
        stop_price = resistance + 0.0005  # 5 pips por encima

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP en {stop_price}: #{ticket}")

    print(f"Total de órdenes de ruptura: {len(tickets)}")
```


### Ejemplo 3: seguimiento de tendencia con BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtiene el ASK actual
    ask = await sugar.get_ask()

    # Coloca BUY STOP 20 pips por encima del precio actual
    # (solo entra si continúa la tendencia alcista)
    symbol_info = await sugar.get_symbol_info("EURUSD")
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips por encima

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP en {stop_price} (confirma la tendencia alcista)")
    print(f"Orden: #{ticket}")
```


---

## Errores frecuentes

**Error 1: precio por debajo del ASK actual**
```python
# ERROR: BUY STOP debe estar POR ENCIMA del precio actual
# ASK actual: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Por debajo del precio actual
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```


**Solución:** comprueba que el precio stop esté por encima del ASK actual.
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (por encima del precio actual)
ticket = await sugar.buy_stop(price=stop_price)
```


**Error 2: confundir BUY STOP con BUY LIMIT**
```python
# BUY LIMIT: compra por DEBAJO del precio actual
# BUY STOP: compra por ENCIMA del precio actual

# Precio actual: 1.0850

# LIMIT: compra si el precio baja a 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: compra si el precio sube a 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```


**Error 3: rupturas falsas**
```python
# El precio alcanza el nivel stop y luego se da la vuelta
# La orden se activa en 1.0870 y después el precio baja a 1.0850
# Resultado: pérdida

# Coloca una orden stop en 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# El precio sube brevemente a 1.0871 y activa la orden
# Después vuelve a 1.0850
```


**Solución:** coloca el nivel stop más allá de una zona relevante y considera un margen adicional.
```python
# Añade un margen por encima de la resistencia
resistance = 1.0870
buffer = 0.0005  # 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```


---

## Consejos

**Consejo 1: planifica el Stop Loss**
```python
# Planifica el Stop Loss para una BUY STOP
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips por debajo de la entrada

# Coloca la orden
ticket = await sugar.buy_stop(price=stop_price)

# Cuando la orden se ejecute y se convierta en posición, añade el SL
# Supervisa la cuenta y modifica la posición cuando se abra
```


**Consejo 2: usa el máximo diario como referencia**
```python
# Estrategia de ruptura: compra por encima del máximo del día anterior
yesterday_high = 1.0865

# Coloca BUY STOP 5 pips por encima
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```


---

## 📚 Véase también

- [sell_stop](sell_stop.md): colocar una orden pendiente SELL STOP
- [buy_limit](buy_limit.md): colocar una orden pendiente BUY LIMIT
- [buy_market](buy_market.md): abrir una posición BUY de inmediato
