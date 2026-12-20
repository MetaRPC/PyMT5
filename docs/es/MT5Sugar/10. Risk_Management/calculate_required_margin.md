# Calcular el margen requerido (`calculate_required_margin`)

> **Método de Sugar:** calcula el margen necesario para abrir una posición con los parámetros indicados.

**API:** `sugar.calculate_required_margin(symbol, volume, order_type)` devuelve un `float` en la divisa de la cuenta. Capa: HIGH (MT5Sugar).

## Firma

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```


## 🔽 Parámetros

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `symbol` | `str` | Sí | — | Símbolo de trading |
| `volume` | `float` | Sí | — | Volumen en lotes |
| `order_type` | `Optional[int]` | No | `None` | Tipo de orden; si se omite, usa BUY |

## Valor devuelto

| Tipo | Descripción |
|---|---|
| `float` | Margen requerido estimado por MT5 en la divisa de la cuenta (por ejemplo, USD) |

## 🏛️ Conceptos esenciales

- Usa el cálculo de margen integrado de MT5, que tiene en cuenta el apalancamiento y las condiciones del instrumento.
- Si no se indica el tipo, calcula para BUY.
- Usa el precio ASK para BUY y BID para SELL.
- La fórmula simplificada basada en volumen, contrato, precio y apalancamiento no cubre todos los modelos; el método solicita el cálculo al terminal.
- La cifra es una estimación para las condiciones consultadas, no una reserva de margen.

```
margen = (volumen × tamaño del contrato × precio) / apalancamiento
```


Esta fórmula es solo una referencia: `calculate_required_margin()` solicita el cálculo al terminal MT5 para respetar las especificaciones del símbolo y las condiciones de la cuenta.

## ⚡ Qué ocurre internamente

Obtiene el tick mediante Service, elige el precio según `order_type`, crea `OrderCalcMarginRequest` y llama directamente a `Account.order_calc_margin()`. Devuelve `result.margin`.

```
MT5Sugar.calculate_required_margin()
    ↓ consulta el precio actual con
MT5Service.get_symbol_tick(symbol)
    ↓ crea OrderCalcMarginRequest
MT5Account.order_calc_margin(request)
    ↓ llamada gRPC
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calcula el margen
    ↓ devuelve result.margin
```


Sugar selecciona el precio ASK para BUY o BID para SELL, prepara la solicitud con el símbolo, tipo, volumen y precio, y obtiene la instancia `MT5Account` desde Service. El terminal calcula el requisito de margen y el método devuelve el valor como `float`.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:1841`, `package/MetaRpcMT5/helpers/mt5_account.py:1892`.

## Cuándo usarlo

Úsalo antes de operar para comprobar si hay margen suficiente, estimar el volumen máximo asequible, realizar cálculos de riesgo, validar una operación o supervisar el nivel de margen. No lo uses como sustituto de la validación del terminal ni como margen reservado: las condiciones pueden cambiar antes de ejecutar la orden.

## 🔗 Ejemplos

### Ejemplo 1: comprobar el margen antes de operar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    print(f"Margen requerido: ${margin_needed:.2f}")
    print(f"Margen disponible: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Margen suficiente; se abrirá la posición")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Orden abierta: {ticket}")
    else:
        print("Margen insuficiente")
        shortage = margin_needed - free_margin
        print(f"Faltante: ${shortage:.2f}")

# Salida de ejemplo:
# Required margin: $1084.32
# Margen disponible: $5000.00
# Margen suficiente: se puede abrir la posición
# Orden abierta: 123456789
```


### Ejemplo 2: calcular el volumen máximo que permite el margen

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    free_margin = await sugar.get_free_margin()
    print(f"Margen disponible: ${free_margin:.2f}")

    # Búsqueda binaria del volumen máximo asequible
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2
        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)
        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step
    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Volumen máximo asequible: {best_volume} lotes")
    print(f"Margen requerido: ${margin_for_best:.2f}")

# Salida de ejemplo:
# Margen disponible: $5000.00
# Volumen máximo asequible: 4.61 lots
# Margin required: $4998.23
```


### Ejemplo 3: comparar el margen requerido para varios símbolos

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)
    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0
    print(f"Margen requerido para {volume} lote:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    free_margin = await sugar.get_free_margin()
    print(f"\nMargen disponible: ${free_margin:.2f}")

    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nSímbolo con menor margen: {cheapest} (${margins[cheapest]:.2f})")

# Salida de ejemplo:
# Margen necesario para 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Margen disponible: $5000.00
#
# Menor margen requerido para operar: EURUSD ($1084.32)
```


## Errores frecuentes

### No tener en cuenta las posiciones existentes

```python
# El margen libre ya tiene en cuenta las posiciones abiertas.
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin_needed <= free_margin:
    # Hay margen libre suficiente según los datos actuales.
    ...
```


No vuelvas a restar el margen de las posiciones abiertas: `free_margin` ya refleja el margen utilizado.

### Usar un cálculo de margen antiguo

El precio y el margen pueden cambiar mientras esperas. Calcula el margen justo antes de operar:

```python
import asyncio

margin = await sugar.calculate_required_margin("EURUSD", 1.0)
await asyncio.sleep(60)

# El valor de margen anterior puede haber quedado desactualizado.
if margin <= free_margin:
    await sugar.buy_market("EURUSD", volume=1.0)
```


```python
# Volver a calcular inmediatamente antes de enviar la orden.
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    await sugar.buy_market("EURUSD", volume=1.0)
```


### Ignorar el parámetro `order_type`

En la mayoría de los casos, el margen de BUY y SELL es el mismo, pero algunos símbolos pueden tener requisitos direccionales distintos. Si omites `order_type`, se calcula BUY.

```python
margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Si se omite order_type, se usa BUY.
```


```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```


## Consejos prácticos

### Comprobar si hay margen suficiente

```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Comprobar si hay margen suficiente para la posición."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Margen insuficiente: se necesitan ${margin_needed:.2f}, "
            f"hay ${free_margin:.2f}, faltan ${shortage:.2f}"
        )

    return True

# Uso
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"No se puede abrir la posición: {e}")
```


### Simular el efecto de una operación sobre el nivel de margen

```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Mostrar cómo cambiaría el nivel de margen al abrir la operación."""
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    additional_margin = await sugar.calculate_required_margin(symbol, volume)
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Estado actual:")
    print(f"  Margen: ${margin:.2f}")
    print(f"  Margen libre: ${free_margin:.2f}")
    print(f"  Nivel de margen: {margin_level:.2f}%")

    print(f"\nDespués de abrir {volume} lotes de {symbol}:")
    print(f"  Margen: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Margen libre: ${new_free_margin:.2f}")
    print(f"  Nivel de margen: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\n[WARNING] El nivel de margen quedaría por debajo del 100 %")

# Uso
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```


### Encontrar un volumen que mantenga el nivel de margen objetivo

```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Calcular un volumen que mantenga el nivel de margen objetivo."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print("El nivel de margen actual ya está por debajo del objetivo")
        return 0.0

    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2
        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)
        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step
    return best_volume

# Uso
volume = await calculate_volume_for_margin_level(
    sugar, "EURUSD", target_margin_level=200.0
)
print(f"Volumen seguro para mantener un nivel de margen del 200 %: {volume} lotes")
```


## 📚 Véase también

- [can_open_position](can_open_position.md): validar una solicitud BUY
- [calculate_position_size](calculate_position_size.md): calcular volumen según el riesgo
- [get_max_lot_size](get_max_lot_size.md): estimar el volumen máximo
