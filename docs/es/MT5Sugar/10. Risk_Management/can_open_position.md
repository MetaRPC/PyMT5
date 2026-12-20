# Comprobar si se puede abrir una posición (`can_open_position`)

> **Método de Sugar:** valida si se puede abrir una posición con los parámetros indicados.

**API:** `sugar.can_open_position(symbol, volume)` devuelve `(can_open: bool, reason: str)`. Capa: HIGH (MT5Sugar).

## Firma

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```


## 🔽 Parámetros

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Símbolo de trading, por ejemplo `"EURUSD"` |
| `volume` | `float` | Sí | Volumen de la posición en lotes |

## Valor devuelto

| Tipo | Descripción |
|---|---|
| `Tuple[bool, str]` | El primer elemento es `True` si se puede abrir la posición. El segundo contiene `"OK"` o una descripción del error. |

## 🏛️ Conceptos esenciales

- Valida la solicitud, incluidos símbolo, volumen y margen.
- Usa la comprobación de orden de MT5; no envía una orden ni abre una posición.
- Simula una orden BUY al precio ASK actual.
- El código de retorno `0` indica que la comprobación pasó; los demás códigos indican un fallo.
- Que la comprobación pase no garantiza que una orden posterior vaya a ejecutarse: las condiciones pueden cambiar.

## ⚡ Qué ocurre internamente

Obtiene el tick, construye `MrpcMqlTradeRequest` para BUY al ASK, lo envuelve en `OrderCheckRequest` y llama a `MT5Service.check_order()` / `MT5Account.order_check()`. Devuelve el resultado de validación y el comentario del terminal.

```
MT5Sugar.can_open_position()
    ↓ consulta el precio actual
MT5Service.get_symbol_tick(symbol)
    ↓ crea MrpcMqlTradeRequest (BUY al ASK)
    ↓ lo envuelve en OrderCheckRequest
MT5Service.check_order(request)
    ↓ llama a
MT5Account.order_check()
    ↓ llamada gRPC
TradingService.OrderCheck()
    ↓ el terminal MT5 valida la orden
    ↓ devuelve (returned_code, comment)
```


En detalle, Sugar obtiene el precio actual, crea la solicitud BUY, la envía a Service y este la reenvía a `Account.order_check()`. El terminal comprueba los parámetros y Sugar devuelve una tupla `(success: bool, reason: str)`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1774`, `src/pymt5/mt5_service.py:1018`.

## Cuándo usarlo

Úsalo para validar una orden antes de enviarla, comprobar la disponibilidad de margen, ejecutar comprobaciones previas y prevenir errores en una aplicación de trading. No lo uses como sustituto del envío de la orden, ni como garantía de que se ejecutará: entre la comprobación y el envío pueden cambiar el precio y las condiciones del mercado.

## 🔗 Ejemplos

### Ejemplo 1: validar antes de abrir una posición

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validación superada: {reason}")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Orden abierta: {ticket}")
    else:
        print(f"No se puede abrir la posición: {reason}")

# Salida de ejemplo:
# Validation passed: OK
# Orden abierta: 123456789
```


### Ejemplo 2: comprobar el margen antes de operar

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 10.0
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"No se pueden abrir {desired_volume} lotes: {reason}")

        # Probar volúmenes menores
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)
            if can_open:
                print(f"Se pueden abrir {volume} lotes")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Posición abierta: {ticket}")
                break
    else:
        print(f"Se pueden abrir los {desired_volume} lotes solicitados")

# Salida de ejemplo:
# No se puede abrir 10.0 lots: Check failed: code=1
# Se puede abrir 2.0 lots
# Opened: 123456789
```


### Ejemplo 3: validar varios símbolos

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1
    print("Comprobando qué símbolos están disponibles para operar:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)
        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nOperables ({len(tradable)}): {tradable}")
    print(f"No operables ({len(not_tradable)}): {not_tradable}")
```


## Errores frecuentes

### Esperar un mensaje de error detallado

El texto de `reason` puede ser poco descriptivo:

```python
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)
if not can_open:
    print(reason)  # Puede ser solo "Check failed: code=1".
```


Comprueba también condiciones concretas, como el margen:

```python
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()
if margin_needed > free_margin:
    print(f"Margen insuficiente: se necesitan ${margin_needed:.2f}, "
          f"hay ${free_margin:.2f}")
```


### Suponer que la validación garantiza la ejecución

Las condiciones del mercado pueden cambiar entre la comprobación y el envío:

```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)
if can_open:
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Aún puede fallar.
```


Gestiona también los errores al enviar la orden:

```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)
if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"La orden falló pese a superar la validación: {e}")
```


### Validar solo órdenes BUY

`can_open_position()` comprueba una orden BUY, aunque después se quiera abrir una SELL:

```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)
if can_open:
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```


La validación de margen puede ser similar en ambas direcciones, pero el método no valida una solicitud SELL. Tenlo presente y comprueba la orden real al enviarla.

```python
# Para el margen, la validación BUY/SELL suele ser similar;
# el volumen y el requisito de margen pueden coincidir.
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # La orden SELL real aún debe gestionarse y comprobarse.
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```


## Consejos prácticos

### Crear un wrapper de trading seguro

```python
async def safe_buy_market(sugar, symbol, volume):
    """Abrir una posición BUY después de validarla."""
    can_open, reason = await sugar.can_open_position(symbol, volume)
    if not can_open:
        raise ValueError(f"No se puede abrir la posición: {reason}")

    return await sugar.buy_market(symbol, volume=volume)

# Uso
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Posición abierta: {ticket}")
except ValueError as e:
    print(f"Error: {e}")
```


### Buscar el volumen máximo que se puede operar

```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Buscar el volumen máximo que se puede abrir."""
    volume = start_volume
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)
        if can_open:
            return volume
        volume /= 2
    return 0.01  # Volumen mínimo

# Uso
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Volumen máximo: {max_vol} lotes")
```


### Crear una lista de comprobaciones antes de operar

```python
async def validate_trade(sugar, symbol, volume):
    """Validar los requisitos básicos antes de operar."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists
    if not exists:
        return checks, "Símbolo no disponible"

    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open
    if not can_open:
        return checks, f"Falló la validación: {reason}"

    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin
    if margin_needed > free_margin:
        return checks, (
            f"Margen insuficiente: se necesitan ${margin_needed:.2f}; "
            f"hay ${free_margin:.2f} disponibles"
        )

    return checks, "Todas las comprobaciones pasaron"

# Uso
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validación: {message}")
print(f"Comprobaciones: {checks}")
if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```


## 📚 Véase también

- [calculate_required_margin](calculate_required_margin.md): estimar el margen requerido
- [calculate_position_size](calculate_position_size.md): calcular un volumen según el riesgo
- [get_max_lot_size](get_max_lot_size.md): consultar un volumen máximo estimado
