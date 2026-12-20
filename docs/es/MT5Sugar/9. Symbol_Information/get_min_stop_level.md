# Obtener el nivel mínimo de stops (`get_min_stop_level`)

> **Método de Sugar:** devuelve la distancia mínima permitida para Stop Loss y Take Profit, expresada en puntos.

**Información de la API:**

* **Método:** `sugar.get_min_stop_level(symbol)`
* **Devuelve:** nivel mínimo de stops en puntos (entero)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_min_stop_level(self, symbol: str) -> int
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `str` | Sí | - | Símbolo de trading, por ejemplo, "EURUSD" |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `int` | Nivel mínimo de stops en puntos (0 significa que no hay una restricción mínima) |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Obtiene la distancia mínima permitida entre el precio y los niveles SL/TP.
- Devuelve el valor en puntos, no en pips.
- Permite validar la colocación de SL/TP.
- La restricción la define el bróker.

**Comportamiento:**

- Devuelve 0 si no hay una restricción mínima.
- El valor está expresado en puntos (en EURUSD, 1 punto = 0.00001).
- El mismo nivel mínimo se aplica a SL y TP.
- Se mide desde el precio actual, no desde el precio de apertura.
- Si se incumple, la operación puede ser rechazada.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_min_stop_level()
    ↓ llama a
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ llama a
MT5Account.symbol_info_integer()
    ↓ solicitud gRPC con protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ terminal MT5
    ↓ devuelve el nivel mínimo de stops
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.get_symbol_integer()` con la propiedad `SYMBOL_TRADE_STOPS_LEVEL`.
2. Service reenvía la solicitud a `Account.symbol_info_integer()`.
3. Account envía una solicitud gRPC con la enumeración de la propiedad.
4. El terminal obtiene el nivel mínimo de stops del símbolo.
5. Devuelve el valor entero en puntos.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Cuándo usarlo

**Usa `get_min_stop_level()` cuando:**

- Quieras validar SL/TP antes de enviar una orden.
- Necesites calcular distancias seguras para SL/TP.
- Estés implementando la validación de órdenes.
- Quieras evitar errores en una estrategia automatizada.
- Necesites ajustar SL/TP a los requisitos del bróker.

**No lo uses cuando:**

- El bróker no imponga una distancia mínima; en ese caso devuelve 0.
- Ya conozcas el nivel mínimo.
- No uses SL/TP en tus órdenes.
- Solo envíes órdenes de mercado sin SL/TP.

---

## 🔗 Ejemplos

### Ejemplo 1: consultar la distancia mínima

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obtiene el nivel mínimo de stops
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: no hay una restricción de nivel mínimo de stops")
    else:
        print(f"{symbol}: nivel mínimo de stops = {min_level} puntos")

        # Obtiene los datos del símbolo para convertir puntos a precio
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Distancia mínima para SL/TP: {min_distance:.{info.digits}f}")

# Salida:
# EURUSD: Minimum stop level = 20 points
# Minimum SL/TP distance: 0.00020
```


### Ejemplo 2: validar SL/TP antes de enviar una orden

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obtiene el precio actual y el nivel mínimo
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Define el SL a 10 puntos del precio
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Valida la distancia
    if min_level > 0 and desired_sl_points < min_level:
        print("ERROR: el SL está demasiado cerca del precio")
        print(f"Distancia solicitada: {desired_sl_points} puntos")
        print(f"Distancia mínima: {min_level} puntos")

        # Ajusta la distancia al mínimo permitido
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL ajustado: {adjusted_sl:.{info.digits}f}")
    else:
        print("La validación del SL se ha superado")

        # Ya se puede enviar la orden
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Salida:
# ERROR: SL too close to price
# Desired: 10 points
# Minimum: 20 points
# Adjusted SL: 1.08412
```


### Ejemplo 3: calcular niveles SL/TP seguros

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obtiene los requisitos del símbolo
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # El usuario quiere un SL/TP de 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 puntos

    # Comprueba la distancia frente al mínimo
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Distancia ajustada de {desired_pips} a {actual_points/10} pips (mínimo del bróker)")

    # Calcula SL/TP para una orden BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Entrada: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} puntos)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} puntos)")

    # Envía la orden
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Orden enviada: {ticket}")
```


---

## Errores frecuentes

**Error 1: confundir puntos con pips**
```python
# ERROR: min_level está expresado en puntos, no en pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Devuelve 20 puntos, no 2 pips

# Coloca el SL a 20 pips en vez de 20 puntos
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # INCORRECTO: queda demasiado lejos
```


**Solución:** usa directamente el valor en puntos
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Correcto: min_level ya está expresado en puntos
sl = bid - (min_level * info.point)
```


**Error 2: no comprobar si el nivel es cero**
```python
# Supone que siempre hay una distancia mínima
min_level = await sugar.get_min_stop_level("EURUSD")

# Si devuelve 0, no se exige una distancia mínima
# La lógica de validación podría no funcionar como esperas
if desired_points < min_level:  # Siempre es False si min_level=0
    print("Demasiado cerca")
```


**Solución:** comprueba explícitamente si el valor es mayor que cero
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Demasiado cerca; el mínimo es {min_level} puntos")
```


**Error 3: usar el precio de apertura en lugar del precio actual**
```python
# ERROR: la distancia mínima se calcula desde el precio ACTUAL, no desde el de apertura
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Si el precio actual ha cambiado, este SL podría incumplir la distancia mínima
```


**Solución:** usa siempre el precio actual del mercado
```python
# Para una posición BUY (comprueba la distancia desde BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Para una posición SELL (comprueba la distancia desde ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```


---

## Consejos avanzados

**Consejo 1: crear una función auxiliar para validar SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Comprueba que SL/TP respeten la distancia mínima."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # No hay restricción

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Comprueba el SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL demasiado cerca: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Comprueba el TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP demasiado cerca: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Uso
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 puntos

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```


**Consejo 2: ajustar automáticamente al mínimo**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Asegura que SL/TP respeten el nivel mínimo."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Usa el mayor valor: el solicitado o el mínimo
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Distancia ajustada de {desired_points} a {actual_points} puntos (mínimo del bróker)")

    return actual_points

# Uso
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```


**Consejo 3: crear una función para convertir puntos en precios**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Calcula los precios de SL/TP y respeta la distancia mínima."""
    # Obtiene el mínimo y ajusta la distancia
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Uso
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Entrada: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```


---

## 📚 Véase también

- [get_symbol_info](get_symbol_info.md) - Obtener los parámetros del símbolo, incluido el valor de un punto
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Abrir una posición BUY con SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modificar SL/TP de una posición
