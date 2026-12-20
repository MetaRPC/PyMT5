# Obtener los decimales de un símbolo (`get_symbol_digits`)

> **Método de Sugar:** devuelve el número de decimales de los precios de un símbolo.

**Información de la API:**

* **Método:** `sugar.get_symbol_digits(symbol)`
* **Devuelve:** número de decimales (entero)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | Número de decimales (por ejemplo, 5 para EURUSD, 3 para USDJPY y 2 para XAUUSD) |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Obtiene la precisión decimal de los precios del símbolo.
- Es necesario para mostrar precios con el formato correcto.
- Se usa en los cálculos de precios.
- El valor depende del bróker.

**Comportamiento:**

- Los principales pares de divisas suelen cotizar con 5 decimales (EURUSD: 1.08432).
- Los pares con JPY suelen cotizar con 3 decimales (USDJPY: 149.385).
- Los metales suelen cotizar con 2 decimales (XAUUSD: 2043.50).
- La precisión es necesaria para mostrar correctamente los precios.
- También se usa al redondear los cálculos.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_symbol_digits()
    ↓ llama a
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ llama a
MT5Account.symbol_info_integer()
    ↓ solicitud gRPC con protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ terminal MT5
    ↓ devuelve el valor de digits
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.get_symbol_integer()` con la propiedad `SYMBOL_DIGITS`.
2. Service reenvía la solicitud a `Account.symbol_info_integer()`.
3. Account envía una solicitud gRPC con la enumeración de la propiedad.
4. El terminal obtiene el valor de digits del símbolo.
5. Devuelve un entero con el número de decimales.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Cuándo usarlo

**Usa `get_symbol_digits()` cuando:**

- Quieras dar formato a los precios para mostrarlos.
- Necesites redondear los precios a la precisión válida.
- Quieras calcular diferencias entre precios.
- Necesites registrar valores de precio.
- Quieras validar los precios introducidos.

**No lo uses cuando:**

- Ya tengas un objeto `SymbolInfo`; consulta `info.digits`.
- Trabajes con símbolos fijos cuyos decimales ya conozcas.
- No necesites dar formato preciso a los precios.
- Trabajes con volúmenes en lugar de precios.

---

## 🔗 Ejemplos

### Ejemplo 1: dar el formato correcto a los precios

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Obtiene el número de decimales
        digits = await sugar.get_symbol_digits(symbol)

        # Obtiene el precio actual
        bid = await sugar.get_bid(symbol)

        # Aplica la precisión correcta al formato
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} decimales)")

# Salida:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```


### Ejemplo 2: redondear un precio a la precisión válida

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # El usuario calcula un precio personalizado
    calculated_price = 1.084567890123  # Tiene demasiados decimales

    # Obtiene la precisión válida
    digits = await sugar.get_symbol_digits(symbol)

    # Redondea a la precisión válida
    valid_price = round(calculated_price, digits)

    print(f"Precio calculado: {calculated_price}")
    print(f"Redondeado ({digits} decimales): {valid_price:.{digits}f}")

    # Ya se puede usar el precio en una orden
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Salida:
# Calculated: 1.084567890123
# Rounded (5 digits): 1.08457
```


### Ejemplo 3: calcular el valor en pips

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Define dos precios
    price1 = 1.08432
    price2 = 1.08567

    # Obtiene el número de decimales para determinar el tamaño del pip
    digits = await sugar.get_symbol_digits(symbol)

    # Calcula la diferencia
    diff = abs(price2 - price1)

    # Convierte la diferencia a pips según el número de decimales
    if digits == 5 or digits == 3:
        # Cotización con 5 decimales: 1 pip = 10 puntos
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # Cotización con 4 decimales: 1 pip = 1 punto
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} decimales):")
    print(f"Precio 1: {price1:.{digits}f}")
    print(f"Precio 2: {price2:.{digits}f}")
    print(f"Diferencia: {pips:.1f} pips")

# Salida:
# EURUSD (5 digits):
# Price 1: 1.08432
# Price 2: 1.08567
# Difference: 13.5 pips
```


---

## Errores frecuentes

**Error 1: fijar los decimales manualmente**
```python
# ERROR: el número de decimales puede variar según el bróker
price = 1.08432
formatted = f"{price:.5f}"  # Supone que el símbolo tiene 5 decimales

# Puede funcionar con algunos brókeres y fallar con otros
```


**Solución:** consulta siempre el valor dinámicamente
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```


**Error 2: confundir los decimales con el valor de un punto**
```python
# ERROR: digits no es lo mismo que point
digits = await sugar.get_symbol_digits("EURUSD")  # Devuelve 5

# Esto NO es lo mismo que point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```


**Solución:** consulta `point` en `SymbolInfo`
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```


**Error 3: usar un separador decimal incorrecto**
```python
# La configuración regional del sistema podría usar una coma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # En algunas configuraciones podría mostrar "1,08432"

# MT5 espera un punto, no una coma
```


**Solución:** fuerza el uso del punto decimal
```python
# Usa siempre un punto para MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# También puedes usar el formato explícito
formatted = "{:.{}f}".format(price, digits)
```


---

## Consejos avanzados

**Consejo 1: crear una función auxiliar para dar formato a los precios**
```python
async def format_price(sugar, symbol, price):
    """Da formato al precio con la precisión correcta del símbolo."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Uso
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```


**Consejo 2: validar la precisión de un precio**
```python
async def validate_price_precision(sugar, symbol, price):
    """Comprueba si el precio tiene una precisión válida."""
    digits = await sugar.get_symbol_digits(symbol)

    # Redondea a la precisión válida
    rounded = round(price, digits)

    # Comprueba si el valor ha cambiado
    if rounded != price:
        print(f"Aviso: el precio {price} se ha redondeado a {rounded:.{digits}f}")
        return rounded

    return price

# Uso
price = 1.084567890  # Tiene demasiados decimales
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```


**Consejo 3: crear una tabla de precios para varios símbolos**
```python
async def price_table(sugar, symbols):
    """Muestra los precios con el formato correcto para varios símbolos."""
    print(f"{'Símbolo':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Uso
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Salida:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```


---

## 📚 Véase también

- [get_symbol_info](get_symbol_info.md) - Obtener toda la información del símbolo (incluye digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Obtener el precio BID actual
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Obtener el precio ASK actual
