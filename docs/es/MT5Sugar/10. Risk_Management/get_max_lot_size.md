# Obtener el volumen máximo en lotes (`get_max_lot_size`)

> **Método de Sugar:** devuelve el volumen máximo permitido por el bróker para un símbolo.

**API:** `sugar.get_max_lot_size(symbol)` devuelve un `float` en lotes. Capa: HIGH (MT5Sugar).

## Firma y parámetro

```python
async def get_max_lot_size(self, symbol: str) -> float
```


| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Símbolo de trading, por ejemplo `"EURUSD"` |

## Valor devuelto

| Tipo | Descripción |
|---|---|
| `float` | Volumen máximo en lotes, definido para el símbolo por el bróker (por ejemplo, 100.0 para muchos pares Forex) |

## 🏛️ Conceptos esenciales

El método obtiene el límite máximo de lotes configurado por el bróker para ese símbolo. Es un parámetro de trading del símbolo, necesario para validar volúmenes; no es una recomendación de tamaño ni una medida del margen disponible. Suele ser 100.0 lotes para los principales pares Forex, aunque varía según el tipo de instrumento. Superarlo puede hacer que el terminal rechace la orden. El valor equivale a `SymbolInfo.volume_max`.

## ⚡ Qué ocurre internamente

Consulta `SYMBOL_VOLUME_MAX` mediante `MT5Service.get_symbol_double()` y `MT5Account.symbol_info_double()`.

```
MT5Sugar.get_max_lot_size()
    ↓ llama a
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ llama a
MT5Account.symbol_info_double()
    ↓ llamada gRPC
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ terminal MT5
    ↓ devuelve el volumen máximo
```


Service reenvía la solicitud a `Account.symbol_info_double()`, que consulta al terminal y devuelve el valor como `float`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1821`, `src/pymt5/mt5_service.py:474`, `package/MetaRpcMT5/helpers/mt5_account.py:906`.

## Cuándo usarlo

Úsalo para validar volúmenes grandes, comprobar límites de trading, limitar (`clamp`) un volumen calculado o construir validadores de tamaño de posición y herramientas de gestión de riesgo. Si ya tienes `SymbolInfo`, consulta `info.volume_max` directamente y evita una llamada adicional.

## 🔗 Ejemplos

### Ejemplo 1: consultar el volumen máximo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]
    print("Volúmenes máximos:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lotes")

# Salida de ejemplo:
# Tamaños máximos de lote:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```


### Ejemplo 2: validar el volumen antes de operar

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Volumen demasiado grande
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"[ERROR] {desired_volume} lotes supera el máximo de {max_volume}")
        print(f"Se reducirá al máximo permitido: {max_volume}")
        desired_volume = max_volume

    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Orden enviada: {ticket} ({desired_volume} lotes)")

# Salida de ejemplo:
# ERROR: 150.0 lots exceeds maximum of 100.0
# Se ajusta al máximo: 100.0
# Orden enviada: 123456789 (100.0 lots)
```


### Ejemplo 3: limitar el volumen calculado

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Calcular el tamaño según el riesgo
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Riesgo alto
        sl_pips=10  # Stop Loss estrecho
    )
    print(f"Volumen calculado: {calculated_volume} lotes")

    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volumen limitado a: {final_volume} lotes")

    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Orden enviada: {ticket}")

# Salida de ejemplo:
# Calculated volume: 200.0 lots
# Volumen ajustado a: 100.0 lots
# Orden enviada: 123456789
```


## Errores frecuentes

### Suponer que todos los símbolos tienen el mismo máximo

```python
# INCORRECTO: el volumen máximo depende del símbolo.
max_forex = 100.0  # Valor codificado para un par de Forex.
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Puede fallar.
```


Consulta el límite de cada símbolo:

```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```


### Comprobar el máximo, pero no el mínimo

```python
desired = 0.005
max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)
# Si el mínimo es 0.01, la orden con 0.005 lotes se rechazará.
```


Comprueba también los límites mínimo y máximo:

```python
info = await sugar.get_symbol_info("EURUSD")
volume = max(info.volume_min, min(desired, info.volume_max))
```


### Superar el máximo por un pequeño error de redondeo

```python
calculated = 100.00000001
max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

if calculated > max_vol:
    # Una comparación estricta puede provocar un ajuste innecesario.
    ...
```


Redondea al paso de volumen y luego ajusta el resultado al límite:

```python
info = await sugar.get_symbol_info("EURUSD")
volume = round(calculated / info.volume_step) * info.volume_step
volume = min(volume, info.volume_max)
```


## Consejos prácticos

### Crear una función auxiliar para validar volúmenes

```python
async def validate_volume(sugar, symbol, volume):
    """Validar y ajustar el volumen a las restricciones del símbolo."""
    info = await sugar.get_symbol_info(symbol)
    volume = round(volume / info.volume_step) * info.volume_step
    volume = max(info.volume_min, min(volume, info.volume_max))
    return volume

# Uso
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Volumen ajustado de {desired} a {safe_volume}")
```


### Consultar todas las restricciones de volumen

```python
async def get_volume_constraints(sugar, symbol):
    """Obtener todas las restricciones relacionadas con el volumen."""
    info = await sugar.get_symbol_info(symbol)
    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Uso
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Rango de volumen: {constraints['range']}")
print(f"Paso: {constraints['step']}")
print(f"Valores posibles: {constraints['step_count']}")

# Salida de ejemplo:
# Volume range: 0.01 - 100.0
# Step: 0.01
# Possible values: 9991
```


### Calcular un volumen seguro

```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Calcular un volumen que respete todas las restricciones."""
    info = await sugar.get_symbol_info(symbol)
    volume = round(desired_volume / info.volume_step) * info.volume_step

    if volume < info.volume_min:
        print(f"El volumen {desired_volume} es inferior al mínimo {info.volume_min}; se usará el mínimo")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"El volumen {desired_volume} supera el máximo {info.volume_max}; se usará el máximo")
        volume = info.volume_max

    if volume != desired_volume:
        print(f"Volumen ajustado: {desired_volume} → {volume}")

    return volume

# Uso
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Salida: Volume 150.0 above maximum 100.0, using maximum
# Salida: Adjusted volume: 150.0 → 100.0
```


## 📚 Véase también

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md): consultar límites de volumen
- [calculate_position_size](calculate_position_size.md): calcular el volumen según el riesgo
- [calculate_required_margin](calculate_required_margin.md): estimar el margen
