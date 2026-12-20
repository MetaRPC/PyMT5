# Abrir una posición BUY a mercado (`buy_market`)

> **Método de Sugar:** abre una posición BUY al precio de mercado actual mediante una sola llamada.

**Información de la API:**

* **Método:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Devuelve:** número de ticket de la posición (`int`)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def buy_market(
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

- Obtiene del terminal el precio ASK actual
- Crea una solicitud de orden de mercado BUY
- Envía la orden con una tolerancia de deslizamiento de 10 puntos
- Si la operación se ejecuta correctamente, devuelve el número de ticket

**Comportamiento:**

- BUY obtiene beneficios si el precio SUBE
- Utiliza el precio ASK (el más alto)
- Deslizamiento predeterminado: 10 puntos
- Si la orden falla, se genera una excepción
- La posición se abre inmediatamente al precio de mercado disponible

---

## ⚡ Qué ocurre internamente

```
MT5Sugar.buy_market()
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
2. Sugar crea `OrderSendRequest` con `TMT5_ORDER_TYPE_BUY`.
3. Sugar llama a `Service.place_order()` y le pasa la solicitud.
4. Service reenvía la solicitud a `Account.order_send()`.
5. Account envía una solicitud gRPC al terminal.
6. Sugar comprueba que `returned_code == 10009` (`TRADE_RETCODE_DONE`).
7. Devuelve el número de ticket de `result.order`.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Cuándo usarlo

**Usa `buy_market()` cuando:**

- Esperas que el precio suba
- Necesitas que la posición se ejecute de inmediato
- No necesitas establecer Stop Loss ni Take Profit al abrirla
- Estás creando una estrategia de trading básica

**No lo uses cuando:**

- Necesitas establecer SL/TP al abrir la posición (usa `buy_market_with_sltp()`)
- Quieres entrar a un precio concreto (usa `buy_limit()` o `buy_stop()`)
- El mercado está cerrado o tiene poca liquidez
- El precio se mueve demasiado rápido (considera usar órdenes pendientes)

---

## 🔗 Ejemplos

### Ejemplo 1: posición BUY básica

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre una posición BUY con el volumen predeterminado (0,01 lotes)
    ticket = await sugar.buy_market()
    print(f"Posición abierta: #{ticket}")

# Salida:
# Posición abierta: #123456789
```


### Ejemplo 2: BUY con parámetros personalizados

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Abre una posición BUY de 0,1 lotes en GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```


### Ejemplo 3: gestión de errores

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Operación correcta. Ticket: {ticket}")

        # Consulta el saldo actual después de la operación
        balance = await sugar.get_balance()
        print(f"Nuevo saldo: ${balance}")

    except RuntimeError as e:
        print(f"No se pudo ejecutar la orden: {e}")
        # Gestiona el error (por ejemplo, margen insuficiente o mercado cerrado)
```


---

## Errores frecuentes

**Error 1: no se especifica el símbolo**
```python
# ERROR: no se ha establecido un símbolo predeterminado
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Genera ValueError
```


**Solución:** establece un símbolo predeterminado o pásalo explícitamente.
```python
# Opción 1: establecer un valor predeterminado
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Opción 2: indicar el símbolo en la llamada
ticket = await sugar.buy_market(symbol="EURUSD")
```


**Error 2: margen insuficiente**
```python
# ERROR: se intenta abrir una posición que supera el margen disponible
try:
    ticket = await sugar.buy_market(volume=10.0)  # Volumen excesivo
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```


**Solución:** consulta el margen libre antes de operar.
```python
free_margin = await sugar.get_free_margin()
# Calcula un volumen prudente según el margen libre
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```


**Error 3: mercado cerrado**
```python
# ERROR: se intenta operar durante el fin de semana o un festivo
try:
    ticket = await sugar.buy_market()  # Mercado cerrado
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```


**Solución:** consulta el horario del mercado o gestiona el error.
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Mercado cerrado; se volverá a intentar más tarde")
    else:
        raise
```


---

## Consejos

**Consejo 1: guarda el ticket para operar más adelante**
```python
# Abre una posición y guarda su ticket
ticket = await sugar.buy_market(volume=0.1)

# Más adelante: cierra esta posición concreta
await sugar.close_position(ticket)
```


**Consejo 2: usa números mágicos para agrupar operaciones**
```python
# Las operaciones de la estrategia 1 usan el número mágico 1000
ticket1 = await sugar.buy_market(magic=1000)

# Las operaciones de la estrategia 2 usan el número mágico 2000
ticket2 = await sugar.buy_market(magic=2000)

# Cierra solo las operaciones de la estrategia 1 filtrando por el número mágico
```


**Consejo 3: comprueba el precio antes de abrir la posición**
```python
# Comprueba que el precio de entrada sea razonable
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Opera solo si el spread es razonable
if spread < 0.0005:  # 5 pips para EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread demasiado amplio: {spread}")
```


---

## 📚 Véase también

- [sell_market](sell_market.md): abrir una posición SELL a mercado
- [buy_limit](buy_limit.md): colocar una orden pendiente BUY LIMIT
- [buy_stop](buy_stop.md): colocar una orden pendiente BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md): abrir una posición BUY con SL/TP
- [close_position](../6.%20Position_Management/close_position.md): cerrar una posición por ticket
