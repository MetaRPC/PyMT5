# Abrir una posición BUY con SL/TP (`buy_market_with_sltp`)

> **Método de Sugar:** abre una posición BUY a mercado y establece Stop Loss y Take Profit en la misma llamada.

**Información de la API:**

* **Método:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Devuelve:** número de ticket de la posición (`int`)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def buy_market_with_sltp(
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

---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Símbolo de trading (si se omite, se usa el predeterminado) |
| `volume` | `float` | No | `0.01` | Volumen de la posición en lotes |
| `sl` | `Optional[float]` | No | `None` | Precio absoluto de Stop Loss |
| `tp` | `Optional[float]` | No | `None` | Precio absoluto de Take Profit |
| `sl_pips` | `Optional[float]` | No | `None` | Distancia del Stop Loss en pips (alternativa a `sl`) |
| `tp_pips` | `Optional[float]` | No | `None` | Distancia del Take Profit en pips (alternativa a `tp`) |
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

- Abre una posición BUY al precio ASK disponible
- Envía los niveles de Stop Loss y Take Profit junto con la orden
- Acepta precios absolutos (`sl`, `tp`) o distancias en pips (`sl_pips`, `tp_pips`)
- Para convertir pips a precio, usa el valor `point` del símbolo

**Comportamiento:**

- En una BUY, normalmente el SL está por debajo de la entrada y el TP por encima
- Usa precios absolutos o distancias en pips; no combines ambas formas para el mismo nivel
- Conversión indicada por el método: `precio ± (pips × point × 10)`
- Si se indican pips, obtiene la información del símbolo
- Deslizamiento predeterminado: 10 puntos

---

## ⚡ Qué ocurre internamente

```
MT5Sugar.buy_market_with_sltp()
    ↓ obtiene el precio
MT5Service.get_symbol_tick()
    ↓ si se indican pips, obtiene
MT5Sugar.get_symbol_info()
    ↓ calcula SL/TP
    ↓ crea OrderSendRequest con SL/TP
MT5Service.place_order()
    ↓ llama a
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ terminal MT5
```

**Secuencia de llamadas:** Sugar obtiene el tick, calcula los niveles si se pasaron pips, construye la solicitud con los campos `stop_loss` y `take_profit` y la envía por Service y Account al terminal. Si la operación se ejecuta correctamente, devuelve el ticket.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Cuándo usarlo

**Usa `buy_market_with_sltp()` cuando:**

- Necesitas definir el riesgo desde la entrada
- Prefieres especificar SL/TP en pips en vez de calcular precios
- Tu estrategia automatizada usa distancias de riesgo y beneficio predefinidas
- Quieres enviar los niveles de protección con la orden inicial

**No lo uses cuando:**

- Quieres añadir SL/TP más adelante (usa `buy_market()` y después `modify_position_sltp()`)
- Necesitas una lógica compleja para modificar la orden
- No necesitas SL/TP al abrir la posición

---

## 🔗 Ejemplos

### Ejemplo 1: indicar las distancias en pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY con SL a 50 pips y TP a 100 pips de la entrada
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="1:2 risk/reward"
    )

    print(f"Posición BUY abierta: #{ticket}")
    print("SL: 50 pips; TP: 100 pips (relación riesgo/beneficio 1:2)")
```

### Ejemplo 2: indicar precios absolutos

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ask = await sugar.get_ask()  # Ejemplo: 1.0850

    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,
        tp=1.0950,
        comment="Support/Resistance levels"
    )

    print(f"ASK consultado antes de enviar la orden: {ask}")
    print("SL: 1.0800; TP: 1.0950")
```

### Ejemplo 3: cálculo de volumen según el riesgo

El cálculo siguiente es solo esquemático: el valor monetario de un pip depende del símbolo, el tamaño del contrato y la divisa de la cuenta. No uses la fórmula simplificada como medida exacta del riesgo.

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1 % del saldo

    # Estima el volumen con el método incluido (consulta sus limitaciones)
    sl_pips = 50
    volume = await sugar.calculate_position_size("EURUSD", 1.0, sl_pips)

    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2,
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Posición: #{ticket}; riesgo previsto: ${risk_amount:.2f}")
```

---

## Errores frecuentes

**Error 1: mezclar pips y precios**
```python
# Evita pasar el precio absoluto y la distancia en pips para el mismo nivel
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,
    tp_pips=100
)
```

**Solución:** elige una sola forma de especificar los niveles.
```python
# Opción 1: distancias en pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Opción 2: precios absolutos
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Error 2: dirección incorrecta de SL/TP para BUY**
```python
# INCORRECTO: SL por encima y TP por debajo de la entrada
ticket = await sugar.buy_market_with_sltp(sl=1.0900, tp=1.0800)
```

**Solución:** para BUY, coloca normalmente el SL por debajo y el TP por encima de la entrada.
```python
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,
    tp=1.0950
)
```

**Error 3: SL/TP demasiado cerca del precio de entrada**

El bróker puede rechazar niveles que no respeten la distancia mínima de stops. Esa distancia varía según el símbolo y las condiciones del bróker; no supongas que el mínimo siempre es de 10 pips.

```python
try:
    ticket = await sugar.buy_market_with_sltp(sl_pips=1, tp_pips=2)
except RuntimeError as e:
    print(e)  # El terminal puede rechazar niveles de stops no válidos
```

---

## Consejos

**Consejo 1: define una relación riesgo/beneficio**
```python
sl_pips = 50
tp_pips = sl_pips * 2

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Consejo 2: los mismos pips no representan el mismo riesgo monetario en todos los símbolos**
```python
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"Posición {symbol}: #{ticket}")
```

**Consejo 3: calcula el riesgo monetario con los datos del contrato**

Antes de enviar una orden, calcula el valor del pip para el símbolo y la divisa de la cuenta. El ejemplo siguiente no trata ese cálculo como un valor fijo.

---

## 📚 Véase también

- [sell_market_with_sltp](sell_market_with_sltp.md): abrir una posición SELL con SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md): orden BUY LIMIT con SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md): abrir una posición BUY sin SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md): modificar SL/TP después de abrir
