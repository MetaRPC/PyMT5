# Obtener información de un símbolo (`get_symbol_info`)

> **Método de Sugar:** devuelve todos los parámetros de trading de un símbolo.

**Información de la API:**

* **Método:** `sugar.get_symbol_info(symbol)`
* **Devuelve:** un objeto de datos `SymbolInfo` con los parámetros de trading
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `str` | Sí | - | Símbolo de trading, por ejemplo, "EURUSD" |

---

## Valor devuelto

El objeto de datos `SymbolInfo` contiene estos campos:

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `name` | `str` | Nombre del símbolo |
| `bid` | `float` | Precio BID actual |
| `ask` | `float` | Precio ASK actual |
| `spread` | `int` | Spread actual en puntos |
| `digits` | `int` | Número de decimales del precio |
| `point` | `float` | Variación mínima del precio (0.00001 para EURUSD) |
| `volume_min` | `float` | Volumen mínimo en lotes |
| `volume_max` | `float` | Volumen máximo en lotes |
| `volume_step` | `float` | Incremento del volumen (por ejemplo, 0.01) |
| `contract_size` | `float` | Tamaño del contrato (100 000 en un lote estándar de forex) |

**Excepciones:**

- Genera `ValueError` si no encuentra el símbolo.

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Obtiene todos los parámetros de un símbolo en una sola llamada.
- Devuelve un objeto estructurado `SymbolInfo`.
- Es más eficiente que hacer varias consultas por separado.
- Incluye los precios actuales y las restricciones de trading.

**Comportamiento:**

- Genera `ValueError` si el símbolo no existe.
- Devuelve los precios actuales (BID/ASK).
- Incluye límites de volumen que puedes usar para validar órdenes.
- Incluye el tamaño del contrato, útil para cálculos de margen y valor del pip.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_symbol_info()
    ↓ llama a
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ llama a
MT5Account.symbol_params_many()
    ↓ solicitud gRPC con protobuf
MarketInfoService.SymbolParamsMany()
    ↓ terminal MT5
    ↓ extrae 10 campos principales para crear SymbolInfo
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.get_symbol_params_many()` con el filtro del símbolo.
2. Service reenvía la solicitud a `Account.symbol_params_many()`.
3. Account envía una solicitud gRPC al terminal.
4. Sugar extrae 10 campos principales de `SymbolParams`.
5. Devuelve un objeto de datos `SymbolInfo`.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- Clase de datos SymbolInfo: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Cuándo usarlo

**Usa `get_symbol_info()` cuando:**

- Necesites consultar varios parámetros del símbolo.
- Quieras validar el volumen antes de operar.
- Necesites calcular el valor del pip.
- Quieras dar formato a los precios con el número correcto de decimales.
- Necesites comprobar las restricciones de trading.

**No lo uses cuando:**

- Solo necesites el precio actual; usa `get_bid()` o `get_ask()`.
- Solo necesites un parámetro; usa el método específico correspondiente.
- Necesites consultar todos los símbolos; usa `get_all_symbols()`.

---

## 🔗 Ejemplos

### Ejemplo 1: consultar los datos básicos de un símbolo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtiene los datos de EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Símbolo: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} puntos")
    print(f"Decimales: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Límites de volumen: {info.volume_min} - {info.volume_max}")
    print(f"Incremento del volumen: {info.volume_step}")
    print(f"Tamaño del contrato: {info.contract_size}")

# Salida:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volume limits: 0.01 - 100.0
# Volume step: 0.01
# Contract size: 100000.0
```


### Ejemplo 2: validar el volumen

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Obtiene los datos del símbolo
    info = await sugar.get_symbol_info(symbol)

    # Valida el volumen
    if desired_volume < info.volume_min:
        print(f"El volumen es demasiado pequeño (mínimo: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"El volumen es demasiado grande (máximo: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Redondea al incremento permitido más cercano
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volumen ajustado: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Ahora se puede operar
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```


### Ejemplo 3: calcular el valor del pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Calcula el valor del pip para 1 lote
    # En forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"Valor del pip de {symbol} (1 lote):")
    print(f"  Point: {info.point}")
    print(f"  Tamaño del contrato: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Para 0.1 lotes
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lotes: ${pip_value_mini:.2f} por pip")

# Salida:
# EURUSD Pip Value (1 lot):
#   Point: 1e-05
#   Contract size: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```


---

## Errores frecuentes

**Error 1: no gestionar `ValueError`**
```python
# ERROR: el símbolo no existe
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```


**Solución:** usa try-except o comprueba primero si el símbolo existe
```python
# Comprueba primero si el símbolo existe
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```


**Error 2: usar precios desactualizados**
```python
# Los precios de SymbolInfo son una captura del momento de la consulta
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# Ahora info.bid e info.ask tienen 60 segundos de antigüedad
```


**Solución:** vuelve a consultar los datos o usa get_bid()/get_ask()
```python
# Para obtener el precio actual, usa los métodos específicos
current_bid = await sugar.get_bid("EURUSD")

# También puedes volver a consultar la información del símbolo
info = await sugar.get_symbol_info("EURUSD")
```


**Error 3: confundir point y pip**
```python
# Point no es lo mismo que pip
info = await sugar.get_symbol_info("EURUSD")

# Point = variación mínima del precio (0.00001)
# Pip = 10 puntos (0.0001)

# Convierte el spread de puntos a pips
spread_pips = info.spread / 10
```


---

## Consejos avanzados

**Consejo 1: dar el formato correcto a los precios**
```python
info = await sugar.get_symbol_info("EURUSD")

# Usa digits para dar formato al precio
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Precio: {formatted}")  # 1.08432 (5 decimales)
```


**Consejo 2: validar y ajustar el volumen**
```python
def adjust_volume(desired, info):
    """Ajusta el volumen a las restricciones del símbolo."""
    # Limita el volumen a los valores mínimo y máximo
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Redondea al incremento permitido
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```


**Consejo 3: guardar en caché los datos del símbolo**
```python
# Guarda en caché los símbolos que consultas con frecuencia
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Obtiene los datos del símbolo desde la caché cuando están disponibles."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Usa los datos guardados en caché
info = await get_cached_symbol_info(sugar, "EURUSD")
```


---

## 📚 Véase también

- [get_all_symbols](get_all_symbols.md) - Enumerar todos los símbolos disponibles
- [is_symbol_available](is_symbol_available.md) - Comprobar si existe el símbolo
- [get_symbol_digits](get_symbol_digits.md) - Consultar solo los decimales del precio
- [get_min_stop_level](get_min_stop_level.md) - Consultar la distancia mínima de SL/TP
