# Colocar una orden SELL STOP (`sell_stop`)

> **Método de Sugar:** coloca una orden pendiente SELL STOP para vender por debajo del precio actual (entrada por ruptura bajista).

**Información de la API:**

* **Método:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Devuelve:** número de ticket de la orden (`int`)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def sell_stop(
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
| `price` | `float` | Sí | `0.0` | Precio de activación (debe estar POR DEBAJO del BID actual) |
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

- Crea una orden pendiente SELL STOP
- La orden se activa cuando el precio BID baja hasta el nivel indicado
- Al activarse, se convierte en una posición SELL
- Permanece pendiente hasta que se active o se cancele

**Comportamiento:**

- El precio SELL STOP debe estar por debajo del BID actual
- Se usa para operar rupturas bajistas (vender cuando el precio perfora un soporte)
- Al alcanzar el nivel stop, se envía como orden de mercado; el precio de ejecución puede variar
- Puede servir para seguir tendencias y operar rupturas de soporte

---

## ⚡ Qué ocurre internamente

```
MT5Sugar.sell_stop()
    ↓ construye OrderSendRequest
MT5Service.place_order()
    ↓ llama a
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ terminal MT5
```


**Secuencia de llamadas:**

1. Sugar crea `OrderSendRequest` con `TMT5_ORDER_TYPE_SELL_STOP`.
2. Sugar llama a `Service.place_order()` y le pasa la solicitud.
3. Service reenvía la solicitud a `Account.order_send()`.
4. Account envía una solicitud gRPC al terminal.
5. Sugar comprueba que `returned_code == 10009` (`TRADE_RETCODE_DONE`).
6. Devuelve el ticket de la orden de `result.order`.
7. La orden permanece pendiente hasta que el precio alcance el nivel stop.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Cuándo usarlo

**Usa `sell_stop()` cuando:**

- Operas rupturas bajistas por debajo de un soporte
- Sigues una tendencia bajista y quieres entrar si continúa el impulso
- Quieres entrar solo si el precio confirma la dirección
- Estás implementando una estrategia de ruptura bajista

**No lo uses cuando:**

- Necesitas abrir una posición de inmediato (usa `sell_market()`)
- Quieres vender a un precio superior (usa `sell_limit()`)
- El precio podría darse la vuelta antes de alcanzar el nivel stop
- El mercado se mueve en un rango y hay riesgo de rupturas falsas

---

## 🔗 Ejemplos

### Ejemplo 1: entrada básica por ruptura bajista

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID actual: 1.0850
    # Soporte: 1.0830
    # Coloca SELL STOP por debajo del soporte
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"Orden SELL STOP colocada: #{ticket}")

# Salida:
# Orden SELL STOP colocada: #123456794
```


### Ejemplo 2: varios niveles de soporte

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Precio actual: 1.0850
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Coloca SELL STOP ligeramente por debajo de cada soporte
        stop_price = support - 0.0005  # 5 pips por debajo

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP en {stop_price}: #{ticket}")

    print(f"Total de órdenes de ruptura bajista: {len(tickets)}")
```


### Ejemplo 3: seguimiento de tendencia con SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    bid = await sugar.get_bid()

    # Coloca SELL STOP 20 pips por debajo del precio actual
    # (solo entra si continúa la tendencia bajista)
    symbol_info = await sugar.get_symbol_info("EURUSD")
    point = symbol_info.point
    stop_price = bid - (20 * point * 10)  # 20 pips por debajo

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP en {stop_price} (confirma la tendencia bajista)")
    print(f"Orden: #{ticket}")
```


---

## Errores frecuentes

**Error 1: precio por encima del BID actual**
```python
# ERROR: SELL STOP debe estar POR DEBAJO del precio actual
# BID actual: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Por encima del precio actual
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```


**Solución:** comprueba que el precio stop esté por debajo del BID actual.
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (por debajo del precio actual)
ticket = await sugar.sell_stop(price=stop_price)
```


**Error 2: confundir SELL STOP con SELL LIMIT**
```python
# SELL LIMIT: vende por ENCIMA del precio actual
# SELL STOP: vende por DEBAJO del precio actual

# Precio actual: 1.0850
sell_limit = await sugar.sell_limit(price=1.0870)  # Si sube a 1.0870
sell_stop = await sugar.sell_stop(price=1.0830)    # Si baja a 1.0830
```


**Error 3: rupturas falsas**
```python
# El precio alcanza el nivel stop y luego se da la vuelta
# La orden se activa cerca de 1.0830 y después el precio vuelve a 1.0850
# Resultado: pérdida

ticket = await sugar.sell_stop(price=1.0830)
```


**Solución:** coloca el nivel stop más allá de una zona relevante y considera un margen adicional.
```python
support = 1.0830
buffer = 0.0005  # 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```


---

## Consejos

**Consejo 1: usa el mínimo del día anterior como referencia**
```python
yesterday_low = 1.0835
stop_price = yesterday_low - 0.0005  # 5 pips por debajo

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```


**Consejo 2: compara varios marcos temporales**
```python
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Usa el soporte situado más abajo
main_support = min(h4_support, h1_support, m15_support)
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```


---

## 📚 Véase también

- [buy_stop](buy_stop.md): colocar una orden pendiente BUY STOP
- [sell_limit](sell_limit.md): colocar una orden pendiente SELL LIMIT
- [sell_market](sell_market.md): abrir una posición SELL de inmediato
