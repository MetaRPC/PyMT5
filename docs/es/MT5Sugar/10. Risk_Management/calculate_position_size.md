# Calcular el tamaño de una posición (`calculate_position_size`)

> **Método de Sugar:** estima el volumen según el porcentaje de saldo que se arriesga y la distancia del Stop Loss.

**API:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)` devuelve un volumen en lotes (`float`). Capa: HIGH (MT5Sugar).

## Firma y parámetros

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```


| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `symbol` | `str` | Sí | Símbolo de trading |
| `risk_percent` | `float` | Sí | Porcentaje del saldo (por ejemplo, `2.0` significa 2 %) |
| `sl_pips` | `float` | Sí | Distancia del Stop Loss en pips |

## Valor devuelto

| Tipo | Descripción |
|---|---|
| `float` | Tamaño de posición en lotes, ajustado a las restricciones de volumen del símbolo |

## 🏛️ Conceptos esenciales

El método calcula el tamaño de una posición usando un porcentaje de riesgo fijo y una fórmula habitual de gestión de riesgo en Forex:

1. Calcula el importe de riesgo en la divisa de la cuenta.
2. Estima el valor del pip para un lote.
3. Calcula `volume = risk_amount / (sl_pips × pip_value)`.
4. Redondea el resultado al `volume_step` del símbolo y lo ajusta entre `volume_min` y `volume_max`.

La fórmula empleada es `risk_amount = balance × risk_percent / 100`, `pip_value = point × 10 × contract_size` y `volume = risk_amount / (sl_pips × pip_value)`. El método usa el saldo actual y devuelve un volumen ajustado a las restricciones del símbolo.

**Limitación importante:** este cálculo de pip value es una aproximación y puede no expresarse en la divisa de la cuenta para todos los símbolos. El método no convierte necesariamente divisas ni incluye comisiones, swap o deslizamiento. El volumen devuelto puede llegar al mínimo del bróker incluso si ese volumen supera el riesgo previsto. Valida el resultado antes de usarlo.

## ⚡ Qué ocurre internamente

La cadena de llamadas y cálculos es:

```
MT5Sugar.calculate_position_size()
    ↓ llama a
MT5Sugar.get_balance()
    ↓ llama a
MT5Sugar.get_symbol_info(symbol)
    ↓ calcula
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ redondea al volume_step
    ↓ ajusta a volume_min/volume_max
    ↓ devuelve el volumen ajustado
```


En detalle, Sugar consulta el saldo actual y los parámetros del símbolo, calcula `risk_amount`, estima `pip_value`, obtiene el volumen sin ajustar, lo redondea y lo limita a los valores mínimo y máximo permitidos.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Métodos usados: `get_balance` (línea 386) y `get_symbol_info` (línea 1615)

## Cuándo usarlo

Usa `calculate_position_size()` para aplicar una gestión de riesgo basada en un porcentaje fijo, crear sistemas automáticos o estimar un volumen inicial a partir del Stop Loss.

No lo uses si operas con un volumen fijo, calculas el tamaño manualmente, no tienes Stop Loss o necesitas un cálculo de riesgo más complejo. El volumen resultante no garantiza que la pérdida máxima corresponda exactamente al porcentaje indicado.

## 🔗 Ejemplos

### Ejemplo 1: arriesgar el 2 % en cada operación

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Arriesgar el 2 % por operación
    sl_pips = 50  # Stop Loss de 50 pips

    # Calcular el tamaño de la posición
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Consultar la información de la cuenta
    balance = await sugar.get_balance()

    print(f"Balance de la cuenta: ${balance:.2f}")
    print(f"Riesgo por operación: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop Loss: {sl_pips} pips")
    print(f"Tamaño de la posición: {volume} lotes")

    # Enviar la orden con el volumen calculado
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Orden enviada: {ticket}")

# Salida de ejemplo:
# Saldo de la cuenta: $10000.00
# Riesgo por operación: 2.0% = $200.00
# Stop Loss: 50 pips
# Tamaño de la posición: 0.4 lots
# Orden enviada: 123456789
```


### Ejemplo 2: comparar distintos niveles de riesgo

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Probar varios porcentajes de riesgo
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Tamaños de posición para {symbol} con un SL de {sl_pips} pips:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  Riesgo del {risk_pct}%: {volume} lotes")

# Salida de ejemplo:
# Tamaños de posición para EURUSD with 30 pip SL:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```


### Ejemplo 3: comparar Stop Loss estrechos y amplios

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Probar distintas distancias de Stop Loss
    stop_losses = [20, 50, 100, 200]

    print(f"Tamaños de posición con un riesgo del {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL de {sl_pips} pips: {volume} lotes")

# Salida de ejemplo:
# Tamaños de posición con 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```


Antes de enviar una orden, calcula el riesgo monetario usando el valor del pip convertido a la divisa de la cuenta y ten en cuenta las comisiones y el deslizamiento.

## Errores frecuentes

### Confundir puntos con pips

```python
# ERROR: sl_pips espera pips, no puntos
sl_points = 200  # En EURUSD, 200 puntos equivalen a 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# El cálculo tratará la distancia como 200 pips y el volumen será 10 veces menor.
```


Convierte los puntos a pips antes de llamar al método:

```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```


### No comprobar el volumen mínimo

Con un Stop Loss muy estrecho o un riesgo bajo, el volumen calculado puede quedar por debajo del mínimo:

```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Puede devolver volume_min (0.01) aunque el cálculo dé 0.001.
```


Comprueba el resultado y las restricciones del símbolo:

```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"[WARNING] Se está usando el volumen mínimo {volume}")
    print("El riesgo real podría superar el 0,1 % previsto.")
```


### Usar un volumen calculado con un saldo anterior

El tamaño se calcula a partir del saldo actual. Si el saldo cambia tras varias operaciones, reutilizar un volumen anterior puede alterar el porcentaje de riesgo:

```python
# Se calculó el volumen usando el saldo inicial.
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Tras varias operaciones, el saldo cambió, pero se sigue usando ese volumen.
await sugar.buy_market("EURUSD", volume=volume)
```


Vuelve a calcularlo justo antes de cada operación:

```python
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", volume=volume)
```


## Consejos prácticos

### Crear una función segura que valide el volumen

```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Calcular el tamaño de la posición y validar sus límites."""
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)
    info = await sugar.get_symbol_info(symbol)

    if volume == info.volume_min:
        print(f"[WARNING] Se está usando el volumen mínimo {volume}")
        print(f"El riesgo real podría superar el {risk_pct}% previsto.")

    if volume == info.volume_max:
        print(f"[WARNING] Se alcanzó el volumen máximo {volume}")
        print(f"El riesgo supera el {risk_pct}%; reduce el riesgo o amplía el SL.")

    return volume

# Uso
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```


### Calcular el riesgo monetario real

```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Calcular y mostrar el riesgo monetario estimado."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)
    info = await sugar.get_symbol_info(symbol)

    pip_value = info.point * 10 * info.contract_size
    dollar_risk = sl_pips * pip_value * volume

    print(f"Saldo: ${balance:.2f}")
    print(f"Riesgo: {risk_pct}% = ${balance * (risk_pct / 100):.2f}")
    print(f"Volumen: {volume} lotes")
    print(f"SL: {sl_pips} pips")
    print(f"Riesgo estimado: ${dollar_risk:.2f}")

# Uso
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```


### Repartir el riesgo entre varias posiciones

```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Repartir el riesgo total por igual entre varias posiciones."""
    risk_per_position = total_risk_pct / len(positions)
    sizes = {}

    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]
        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )
        sizes[symbol] = volume

    return sizes

# Uso
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Cada posición asume un riesgo del 2 % (6 % / 3 posiciones).

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lotes")
```


## 📚 Véase también

- [calculate_required_margin](calculate_required_margin.md): estimar el margen requerido
- [can_open_position](can_open_position.md): comprobar una solicitud BUY
- [get_max_lot_size](get_max_lot_size.md): estimar el volumen máximo por margen
