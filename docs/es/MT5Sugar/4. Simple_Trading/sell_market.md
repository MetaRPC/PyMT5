# Abrir una posición SELL a mercado (`sell_market`)

> **Método de Sugar:** abre una posición SELL al precio de mercado actual mediante una sola llamada.

**Información de la API:**

* **Método:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Devuelve:** número de ticket de la posición (`int`)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Símbolo de trading (si se omite, se usa el predeterminado) |
| `volume` | `float` | No | `0.01` | Volumen de la posición en lotes |
| `comment` | `str` | No | `""` | Comentario de la orden (visible en el terminal) |
| `magic` | `int` | No | `0` | Número mágico para identificar la orden |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `int` | Número de ticket de la posición (identificador único) |

**Excepciones:**

- `ValueError` si no se especifica el símbolo y tampoco hay uno predeterminado
- `RuntimeError` si falla la ejecución de la orden (`returned_code != 10009`)

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Obtiene del terminal el precio BID actual
- Crea una solicitud de orden de mercado SELL
- Envía la orden con una tolerancia de deslizamiento de 10 puntos
- Si la operación se ejecuta correctamente, devuelve el número de ticket

**Comportamiento:**

- SELL obtiene beneficios si el precio BAJA
- Utiliza el precio BID (el más bajo)
- Deslizamiento predeterminado: 10 puntos
- Si la orden falla, se genera una excepción
- La posición se abre inmediatamente al precio de mercado disponible

---

## ⚡ Qué ocurre internamente

```
MT5Sugar.sell_market()
    ↓ obtiene el precio
MT5Service.get_symbol_tick()
    ↓ construye OrderSendRequest
MT5Service.place_order()
    ↓ llama a
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ terminal MT5
```


**Secuencia de llamadas:**

1. Sugar obtiene el tick actual mediante la capa Service.
2. Sugar crea `OrderSendRequest` con `TMT5_ORDER_TYPE_SELL`.
3. Sugar llama a `Service.place_order()` y le pasa la solicitud.
4. Service reenvía la solicitud a `Account.order_send()`.
5. Account envía una solicitud gRPC al terminal.
6. Sugar comprueba que `returned_code == 10009` (`TRADE_RETCODE_DONE`).
7. Devuelve el número de ticket de `result.order`.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Cuándo usarlo

**Usa `sell_market()` cuando:**

- Esperas que el precio baje
- Necesitas que la posición se ejecute de inmediato
- No necesitas establecer Stop Loss ni Take Profit al abrirla
- Estás creando una estrategia de trading básica

**No lo uses cuando:**

- Necesitas establecer SL/TP al abrir la posición (usa `sell_market_with_sltp()`)
- Quieres entrar a un precio concreto (usa `sell_limit()` o `sell_stop()`)
- El mercado está cerrado o tiene poca liquidez
- El precio se mueve demasiado rápido (considera usar órdenes pendientes)

---

## 🔗 Ejemplos

### Ejemplo 1: posición SELL básica

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre una posición SELL con el volumen predeterminado (0,01 lotes)
    ticket = await sugar.sell_market()
    print(f"Posición abierta: #{ticket}")

# Salida:
# Posición abierta: #123456790
```


### Ejemplo 2: SELL con parámetros personalizados

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Abre una posición SELL de 0,1 lotes en GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```


### Ejemplo 3: estrategia de cobertura (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Abre posiciones opuestas para cubrir la exposición
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Cobertura abierta: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Consulta el saldo y, más adelante, supervisa las posiciones y ciérralas según corresponda
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    except RuntimeError as e:
        print(f"No se pudo abrir la cobertura: {e}")
```


---

## Errores frecuentes

**Error 1: confundir BUY y SELL**
```python
# INCORRECTO: pensar que SELL significa "vender para cerrar" una posición
# SELL abre una posición NUEVA que obtiene beneficios si el precio baja
ticket = await sugar.sell_market()  # Abre una posición SELL

# Para cerrar una posición, usa close_position()
await sugar.close_position(ticket)
```


**Solución:** recuerda que SELL abre una posición corta.
```python
# Abre una posición corta (SELL)
sell_ticket = await sugar.sell_market()  # Obtiene beneficios si baja el precio

# Cierra esa posición
await sugar.close_position(sell_ticket)
```


**Error 2: olvidar que SELL usa BID**
```python
# SELL usa el precio BID (el más bajo)
# Si los precios actuales son BID=1.08430 y ASK=1.08445:
# SELL abre a 1.08430 (BID)
# Hay beneficio si el precio baja de 1.08430
```


**Solución:** SELL usa BID; BUY usa ASK.
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL abre al precio BID
sell_ticket = await sugar.sell_market()  # Abre a 1.08430
```


**Error 3: esperar beneficios en la dirección equivocada**
```python
# INCORRECTO: esperar beneficios si sube el precio
ticket = await sugar.sell_market()
# El precio pasa de 1.0843 a 1.0850
# Resultado: PÉRDIDA

# CORRECTO: SELL obtiene beneficios si baja el precio
ticket = await sugar.sell_market()
# El precio pasa de 1.0843 a 1.0835
# Resultado: BENEFICIO
```


---

## Consejos

**Consejo 1: comprueba la tendencia antes de abrir una posición SELL**
```python
# Ejemplo: cruce de medias móviles para identificar la tendencia
current_price = await sugar.get_bid()

# Abre SELL cuando el precio esté por debajo de la media móvil (tendencia bajista)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```


**Consejo 2: supervisa la posición**
```python
import asyncio

# Abre una posición SELL y supervisa su beneficio
ticket = await sugar.sell_market(volume=0.1)

# Consulta periódicamente el beneficio hasta alcanzar el objetivo
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # La posición ya no está abierta
    print(f"Beneficio actual: ${pos.profit:.2f}")

    # Cierra la posición al alcanzar el objetivo de beneficio
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```


**Consejo 3: comprueba el spread antes de abrir SELL**
```python
# Comprueba que el spread sea reducido antes de vender
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips para EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread demasiado amplio para SELL: {spread}")
```


---

## 📚 Véase también

- [buy_market](buy_market.md): abrir una posición BUY a mercado
- [sell_limit](sell_limit.md): colocar una orden pendiente SELL LIMIT
- [sell_stop](sell_stop.md): colocar una orden pendiente SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md): abrir una posición SELL con SL/TP
- [close_position](../6.%20Position_Management/close_position.md): cerrar una posición por ticket
