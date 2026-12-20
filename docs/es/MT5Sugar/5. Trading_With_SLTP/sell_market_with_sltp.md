# Abrir una posición SELL con SL/TP (`sell_market_with_sltp`)

> **Método de Sugar:** abre una posición SELL a mercado y establece Stop Loss y Take Profit en una sola llamada.

**API:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)` devuelve el ticket (`int`). Capa: HIGH (MT5Sugar).

## Firma

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `sl` / `tp` | `Optional[float]` | No | `None` | Precios absolutos de Stop Loss y Take Profit |
| `sl_pips` / `tp_pips` | `Optional[float]` | No | `None` | Distancias en pips, alternativas a los precios absolutos |
| `comment` | `str` | No | `""` | Comentario visible en el terminal |
| `magic` | `int` | No | `0` | Número mágico para identificar la orden |

## Valor devuelto

| Tipo | Descripción |
|---|---|
| `int` | Ticket único de la posición |

**Excepciones:** `ValueError` si falta el símbolo y no hay uno predeterminado; `RuntimeError` si falla la ejecución (`returned_code != 10009`).

## 🏛️ Conceptos esenciales

- Abre SELL al BID disponible y envía SL/TP con la orden.
- En SELL, normalmente SL está por encima de la entrada y TP por debajo.
- Puedes pasar precios absolutos o distancias en pips. No combines ambas formas para el mismo nivel.
- Si se pasan pips, se obtienen los datos del símbolo para calcular el precio.
- El deslizamiento predeterminado es de 10 puntos.

## ⚡ Qué ocurre internamente

Sugar obtiene el tick, calcula los niveles desde el precio BID cuando se indican pips, crea `OrderSendRequest` con SL/TP y lo envía mediante Service y Account al terminal.

```
MT5Sugar.sell_market_with_sltp()
    ↓ obtiene el precio actual
MT5Service.get_symbol_tick()
    ↓ si se indican pips, consulta
MT5Sugar.get_symbol_info()
    ↓ calcula precios SL/TP
    ↓ crea OrderSendRequest con SL/TP
MT5Service.place_order()
    ↓ llama a
MT5Account.order_send()
    ↓ llamada gRPC
TradingHelperService.OrderSend()
    ↓ terminal MT5
```


Para SELL, calcula `SL = bid + (pips × point × 10)` y `TP = bid - (pips × point × 10)`. El método devuelve el ticket si la solicitud se ejecuta correctamente.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py` (método `sell_market_with_sltp`), `src/pymt5/mt5_service.py:929`, `package/MetaRpcMT5/helpers/mt5_account.py:1713`.

## Cuándo usarlo

Usa `sell_market_with_sltp()` cuando quieras abrir una posición SELL con gestión de riesgo desde la entrada, indicar SL/TP en pips o automatizar una relación fija entre riesgo y beneficio. No lo uses si vas a añadir los niveles más adelante (en ese caso puedes usar `sell_market()` y luego `modify_position_sltp()`), si necesitas una lógica de modificación compleja o si no quieres establecer SL/TP al abrir.

## 🔗 Ejemplos

### Ejemplo 1: usar pips (recomendado)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # Abrir una posición SELL con SL de 50 pips y TP de 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips por encima de la entrada
        tp_pips=100,  # Take Profit 100 pips por debajo de la entrada
        comment="1:2 risk/reward"
    )

    print(f"Posición SELL abierta: #{ticket}")
    print("SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Salida de ejemplo:
# SELL position opened: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```


### Ejemplo 2: usar precios absolutos

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    bid = await sugar.get_bid()  # 1.0850
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss por encima de la entrada
        tp=1.0750,  # Take Profit por debajo de la entrada
        comment="Resistance/Support levels"
    )

    print(f"SELL a {bid}")
    print("SL: 1.0900, TP: 1.0750")
```


### Ejemplo 3: operar en una tendencia bajista

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")
    await sugar.quick_connect("YourBroker-Demo")

    # Comprobar si hay una tendencia bajista (versión simplificada)
    bid = await sugar.get_bid()

    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Stop Loss ajustado
        tp_pips=120,  # Objetivo tres veces mayor que el riesgo
        comment="Downtrend continuation"
    )

    print(f"Posición SELL: #{ticket}")
    print("Relación riesgo/recompensa: 1:3")

    floating_profit = await sugar.get_floating_profit()
    print(f"P&L actual: ${floating_profit:.2f}")
```


## Errores frecuentes

### Invertir la dirección de SL y TP para SELL

```python
# ERROR: SL por debajo de la entrada y TP por encima.
bid = await sugar.get_bid()  # 1.0850
ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,
    tp=1.0900
)
# La orden probablemente fallará o se activará de inmediato.
```


Recuerda: para SELL, SL va por encima de la entrada y TP por debajo:

```python
bid = await sugar.get_bid()  # 1.0850
ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # SL por encima de la entrada (50 pips)
    tp=1.0750   # TP por debajo de la entrada (100 pips)
)
```


### Confundir la lógica de SL/TP entre BUY y SELL

```python
# BUY: SL por debajo y TP por encima.
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,
    tp_pips=100
)

# SELL: SL por encima y TP por debajo.
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,
    tp_pips=100
)
```


### Reutilizar precios absolutos antiguos en operaciones posteriores

```python
# El mercado se ha movido; los precios de SL/TP anteriores pueden no servir.
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(sl=1.0900, tp=1.0750)

# Una hora después, el precio está en 1.0800.
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Ahora está a 100 pips.
    tp=1.0750   # El objetivo podría haberse alcanzado ya.
)
```


Para mantener las distancias, puedes especificar SL/TP en pips:

```python
# Funciona con independencia del precio actual.
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Más tarde, las distancias se vuelven a calcular desde la nueva entrada.
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```


Los stops demasiado cercanos pueden ser rechazados por el bróker. Comprueba también el valor del pip para el símbolo, el tamaño del contrato y la divisa de la cuenta.

## Consejos prácticos

### Esperar una entrada mejor si el precio cae

```python
import asyncio

# Si el precio va bajando, esperar para obtener una entrada mejor.
initial_bid = await sugar.get_bid()  # 1.0850
await asyncio.sleep(60)
new_bid = await sugar.get_bid()  # 1.0840

if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```


### Combinar la entrada con niveles de resistencia

```python
resistance = 1.0900
bid = await sugar.get_bid()

# Operar solo si el precio está cerca de la resistencia (menos de 10 pips).
if abs(bid - resistance) < 0.0010:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips por encima de la resistencia
        tp=resistance - 0.0100,  # TP 100 pips por debajo
        comment="Sell at resistance"
    )
```


### Escalonar varias posiciones con distintos objetivos de TP

```python
base_sl_pips = 50
tickets = []

for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75 y 100 pips de TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Posiciones escalonadas abiertas: {len(tickets)}")
```


## 📚 Véase también

- [buy_market_with_sltp](buy_market_with_sltp.md): abrir BUY a mercado con SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md): SELL LIMIT con SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md): abrir SELL sin SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md): modificar SL/TP
