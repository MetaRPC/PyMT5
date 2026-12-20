# Colocar una orden SELL LIMIT (`sell_limit`)

> **Método de Sugar:** coloca una orden pendiente SELL LIMIT para vender por encima del precio actual.

**Información de la API:**

* **Método:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Devuelve:** número de ticket de la orden (`int`)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def sell_limit(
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
| `price` | `float` | Sí | `0.0` | Precio límite (debe estar POR ENCIMA del BID actual) |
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

- Crea una orden pendiente SELL LIMIT
- La orden se activa cuando el precio BID sube hasta el nivel indicado
- Al activarse, se convierte en una posición SELL
- Permanece pendiente hasta que se active o se cancele

**Comportamiento:**

- El precio SELL LIMIT debe estar por encima del BID actual
- La orden límite se ejecuta al precio indicado o a uno mejor, según las condiciones del mercado
- Permite intentar vender a un precio superior
- La solicitud de la orden límite no configura tolerancia de deslizamiento

---

## ⚡ Qué ocurre internamente

```
MT5Sugar.sell_limit()
    ↓ construye OrderSendRequest
MT5Service.place_order()
    ↓ llama a
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ terminal MT5
```


**Secuencia de llamadas:**

1. Sugar crea `OrderSendRequest` con `TMT5_ORDER_TYPE_SELL_LIMIT`.
2. Sugar llama a `Service.place_order()` y le pasa la solicitud.
3. Service reenvía la solicitud a `Account.order_send()`.
4. Account envía una solicitud gRPC al terminal.
5. Sugar comprueba que `returned_code == 10009` (`TRADE_RETCODE_DONE`).
6. Devuelve el ticket de la orden de `result.order`.
7. La orden permanece pendiente hasta que se alcance el precio.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Cuándo usarlo

**Usa `sell_limit()` cuando:**

- Quieres vender a un precio superior y esperar un repunte
- Quieres preparar la entrada antes de que el precio alcance el nivel
- Esperas que el precio suba y luego baje
- Estás implementando una estrategia de venta en un repunte

**No lo uses cuando:**

- Necesitas abrir una posición de inmediato (usa `sell_market()`)
- Quieres vender por debajo del precio actual (usa `sell_stop()`)
- Es posible que el precio nunca alcance el nivel límite (considera una orden de mercado)

---

## 🔗 Ejemplos

### Ejemplo 1: orden Sell Limit básica

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID actual: 1.0850
    # Coloca SELL LIMIT en 1.0860 (por encima del precio actual)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"Orden SELL LIMIT colocada: #{ticket}")

# Salida:
# Orden SELL LIMIT colocada: #123456792
```


### Ejemplo 2: objetivo de beneficio al cerrar una posición BUY

**Nota:** `sell_limit()` abre una posición SELL independiente; no cierra ni reduce una posición BUY. Para fijar el Take Profit de una posición, usa `modify_position_sltp()`.

```python
async def set_buy_take_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Posición BUY: #{buy_ticket}")

    # Establece un Take Profit 30 pips por encima del precio de entrada.
    # Comprueba la firma de modify_position_sltp() en tu versión instalada.
    await sugar.modify_position_sltp(
        ticket=buy_ticket,
        tp=1.0880
    )
```


### Ejemplo 3: venta en un nivel de resistencia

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

    resistance = 1.0900
    bid = await sugar.get_bid()

    # Coloca la orden solo si el BID está por debajo de la resistencia
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT en la resistencia {resistance}: #{ticket}")

        pips_away = (resistance - bid) / 0.0001
        print(f"Distancia hasta la resistencia: {pips_away:.1f} pips")
    else:
        print("El precio ya está por encima del nivel de resistencia")
```


---

## Errores frecuentes

**Error 1: precio por debajo del BID actual**
```python
# ERROR: SELL LIMIT debe estar POR ENCIMA del precio actual
# BID actual: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Por debajo del precio actual
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```


**Solución:** comprueba que el precio límite esté por encima del BID actual.
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (por encima del precio actual)
ticket = await sugar.sell_limit(price=limit_price)
```


**Error 2: confundir la orden con el cierre de una BUY**
```python
buy_ticket = await sugar.buy_market()

# Esto NO cierra la posición BUY: crea una nueva orden SELL LIMIT
sell_ticket = await sugar.sell_limit(price=1.0870)

# Para cerrar la posición BUY, usa:
await sugar.close_position(buy_ticket)
```


**Error 3: colocar el precio demasiado lejos**
```python
# Si el precio está demasiado lejos, quizá la orden nunca se ejecute
bid = await sugar.get_bid()  # 1.0850

# 500 pips por encima: puede que el precio nunca llegue a ese nivel
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
```


**Solución:** elige niveles de precio realistas para tu estrategia.
```python
bid = await sugar.get_bid()

# Ejemplo de objetivo a 30 pips por encima
realistic_target = bid + 0.0030
ticket = await sugar.sell_limit(price=realistic_target)
```


---

## Consejos

**Consejo 1: estrategia de venta en cuadrícula**
```python
bid = await sugar.get_bid()

# Coloca varias órdenes SELL LIMIT por encima del precio actual
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40 y +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Nivel de la cuadrícula {i}: {price}")
```


**Consejo 2: combina el análisis con niveles de soporte y resistencia**
```python
resistance_levels = [1.0900, 1.0950, 1.1000]
bid = await sugar.get_bid()

# Coloca SELL LIMIT en la primera resistencia situada por encima del BID
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Orden colocada en la resistencia: {level}")
        break
```


---

## 📚 Véase también

- [buy_limit](buy_limit.md): colocar una orden pendiente BUY LIMIT
- [sell_stop](sell_stop.md): colocar una orden pendiente SELL STOP
- [sell_market](sell_market.md): abrir una posición SELL de inmediato
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md): orden SELL LIMIT con SL/TP
