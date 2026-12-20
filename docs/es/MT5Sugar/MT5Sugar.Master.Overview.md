# MT5Sugar: descripción general completa

> Métodos de conveniencia de alto nivel para automatizar operaciones con MetaTrader 5 desde Python.

**MT5Sugar** envuelve una instancia de `MT5Service` mediante composición, no herencia, y añade métodos de conveniencia para:

- Calcular el tamaño de una posición según el riesgo (porcentaje de riesgo y SL/TP en pips).
- Normalizar automáticamente el volumen y los precios.
- Ejecutar operaciones en bloque, como cerrar todas las posiciones o gestionar varias operaciones.
- Analizar el historial y generar estadísticas.
- Validar operaciones antes de enviarlas y comprobar el margen.
- Supervisar el P/L en tiempo real y seguir posiciones.
- Simplificar la gestión de la conexión.

---

## Navegación por categorías

### 🔌 [01] CONEXIÓN

**Conectar con el terminal MT5 y comprobar el estado de la conexión**

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `quick_connect()` | Conectarse usando el nombre del clúster (RECOMENDADO) | [Guía](1.%20Connection/quick_connect.md) |
| `is_connected()` | Comprobar si hay conexión con MT5 | [Guía](1.%20Connection/is_connected.md) |
| `ping()` | Comprobar que la conexión sigue activa | [Guía](1.%20Connection/ping.md) |

---

### 💰 [02] PROPIEDADES DE LA CUENTA

**Consultar rápidamente el saldo y las métricas de margen**

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `get_balance()` | Saldo de la cuenta (solo incluye el beneficio realizado) | [Guía](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Capital actual (saldo + P/L flotante) | [Guía](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Margen utilizado actualmente | [Guía](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Margen disponible para abrir posiciones | [Guía](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Nivel de margen en porcentaje (Equity / Margin x 100) | [Guía](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | P/L flotante total de las posiciones abiertas | [Guía](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Resumen completo de la cuenta en una llamada | [Guía](2.%20Account_Properties/get_account_info.md) |

**Sintaxis de propiedades:**

- `balance` — propiedad asíncrona equivalente a `get_balance()` | [Guía](2.%20Account_Properties/balance_property.md)

**Estructuras de datos:**

- `AccountInfo` — login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name y server_time.

---

### 💹 [03] PRECIOS Y COTIZACIONES

**Consultar los precios actuales del mercado**

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `get_bid()` | Precio BID actual del símbolo | [Guía](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Precio ASK actual del símbolo | [Guía](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Spread actual (ASK - BID) en unidades de precio | [Guía](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Instantánea del precio: bid, ask, spread y hora | [Guía](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Esperar un precio válido hasta que venza el tiempo límite | [Guía](3.%20Prices_Quotes/wait_for_price.md) |

**Estructuras de datos:**

- `PriceInfo` — symbol, bid, ask, spread y time.

---

### 📦 [04] OPERATIVA BÁSICA

**Enviar órdenes de mercado y pendientes sin SL/TP**

#### Órdenes de mercado

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `buy_market()` | BUY al precio ASK actual | [Guía](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL al precio BID actual | [Guía](4.%20Simple_Trading/sell_market.md) |

#### Órdenes pendientes

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `buy_limit()` | BUY LIMIT: comprar por debajo del precio actual | [Guía](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | SELL LIMIT: vender por encima del precio actual | [Guía](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | BUY STOP: comprar por encima del precio actual (ruptura al alza) | [Guía](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | SELL STOP: vender por debajo del precio actual (ruptura a la baja) | [Guía](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRADING CON SL/TP

**Enviar órdenes con Stop Loss y Take Profit en una sola llamada**

Los métodos admiten precios absolutos y distancias en pips mediante los parámetros `sl_pips` y `tp_pips`.

#### Órdenes de mercado con SL/TP

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY con SL/TP (precios o pips) | [Guía](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL con SL/TP (precios o pips) | [Guía](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Órdenes pendientes con SL/TP

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | BUY LIMIT con SL/TP | [Guía](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | SELL LIMIT con SL/TP | [Guía](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Ejemplo:**

```python
# BUY EURUSD con SL a 50 pips y TP a 100 pips (relación riesgo/beneficio 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```


---

### ⚙️ [06] GESTIÓN DE POSICIONES

**Modificar y cerrar posiciones abiertas**

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `close_position()` | Cerrar toda la posición por ticket | [Guía](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Cerrar parte de una posición con un volumen indicado | [Guía](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Cerrar todas las posiciones abiertas, opcionalmente por símbolo | [Guía](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Modificar SL y/o TP (pasa `None` para conservar un nivel) | [Guía](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Modificar solo Stop Loss | [Guía](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Modificar solo Take Profit | [Guía](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] INFORMACIÓN DE POSICIONES

**Consultar y analizar posiciones abiertas**

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `get_open_positions()` | Obtener todas las posiciones abiertas | [Guía](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Obtener una posición por ticket (`None` si no existe) | [Guía](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Obtener todas las posiciones de un símbolo | [Guía](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Comprobar si hay posiciones, opcionalmente por símbolo | [Guía](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Número total de posiciones abiertas | [Guía](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | P/L flotante total de todas las posiciones | [Guía](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | P/L flotante de un símbolo | [Guía](7.%20Position_Information/get_profit_by_symbol.md) |

**Estructuras de datos:**

- `PositionInfo` — ticket, symbol, volume, type, profit, sl, tp, open_price y open_time.

---

### 📊 [08] HISTORIAL Y ESTADÍSTICAS

**Consultar el historial y analizar el rendimiento**

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `get_deals()` | Posiciones cerradas del período indicado | [Guía](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | P/L realizado total del período indicado | [Guía](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Estadísticas diarias completas | [Guía](8.%20History_Statistics/get_daily_stats.md) |

**Métodos de conveniencia para `get_deals()`:**

- `get_deals_today()` — Period.TODAY
- `get_deals_yesterday()` — Period.YESTERDAY
- `get_deals_this_week()` — Period.THIS_WEEK (desde el lunes hasta ahora)
- `get_deals_this_month()` — Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` — Period.CUSTOM

**Métodos de conveniencia para `get_profit()`:**

- `get_profit_today()` — Period.TODAY
- `get_profit_this_week()` — Period.THIS_WEEK
- `get_profit_this_month()` — Period.THIS_MONTH

**Estructuras de datos:**

- `DailyStats` — date, deals_count, profit, commission, swap y volume.

---

### 🏷️ [09] INFORMACIÓN DE SÍMBOLOS

**Propiedades de los símbolos y condiciones de trading**

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `get_symbol_info()` | Consultar todos los parámetros del símbolo en una llamada | [Guía](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Enumerar todos los símbolos disponibles en el bróker | [Guía](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Comprobar si el símbolo existe y está disponible | [Guía](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Distancia mínima de SL/TP en puntos | [Guía](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Precisión decimal del precio del símbolo | [Guía](9.%20Symbol_Information/get_symbol_digits.md) |

**Estructuras de datos:**

- `SymbolInfo` — name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step y contract_size.

---

### 🛡️ [10] GESTIÓN DEL RIESGO

**Calcular el tamaño de las posiciones, el margen y validar antes de operar**

| Método | Descripción | Documentación |
|--------|-------------|---------------|
| `calculate_position_size()` | Calcular el volumen según el porcentaje de riesgo | [Guía](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Calcular el margen necesario para una posición | [Guía](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Validar la operación con MT5 order_check | [Guía](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Consultar el volumen máximo negociable del símbolo | [Guía](10.%20Risk_Management/get_max_lot_size.md) |

**Ejemplo:**

```python
# Calcula automáticamente el volumen para arriesgar el 2 % con SL a 50 pips
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```


---

## Casos de uso habituales

### 1. Orden de mercado sencilla

```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Posición abierta: #{ticket}")
```


### 2. Orden de mercado con SL/TP en pips

```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"Posición BUY #{ticket} abierta (relación riesgo/beneficio 1:2)")
```


### 3. Calcular el tamaño de una posición según el riesgo

```python
symbol = "EURUSD"
risk_percent = 2.0      # Arriesga el 2 % del saldo
sl_pips = 50            # Stop Loss a 50 pips

# Calcula automáticamente el volumen
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Valida antes de operar
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"No se puede operar: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Posición #{ticket} abierta (riesgo: {risk_percent} %)")
```


### 4. Flujo completo de trading

```python
# Paso 1: conectar
await sugar.quick_connect("FxPro-MT5 Demo")

# Paso 2: comprobar el símbolo
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("El símbolo no está disponible")

# Paso 3: calcular el volumen para arriesgar el 2 %
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Paso 4: validar
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"No se puede operar: {reason}")

# Paso 5: enviar la orden
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Posición #{ticket} abierta")
```


### 5. Supervisar posiciones y cerrar si se alcanza el drawdown

```python
total_profit = await sugar.get_total_profit()
print(f"P/L flotante: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown de $500: se cierran todas las posiciones")
    closed_count = await sugar.close_all_positions()
    print(f"Posiciones cerradas: {closed_count}")
```


### 6. Informe de rendimiento diario

```python
info = await sugar.get_account_info()
print(f"Cuenta: #{info.login}, saldo: ${info.balance:.2f}, capital: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Hoy — operaciones: {stats.deals_count}, beneficio: ${stats.profit:.2f}")
```


### 7. Analizar un símbolo concreto

```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} tiene una posición abierta: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"P/L flotante de {symbol}: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Posiciones cerradas de {symbol}: {closed}")
```


### 8. Enviar una orden pendiente con validación

```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Obtiene el precio actual
price_info = await sugar.get_price_info(symbol)
print(f"BID actual: {price_info.bid}; ASK: {price_info.ask}")

# Comprueba el margen
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Margen insuficiente")

# Coloca una orden BUY LIMIT por debajo del precio actual
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Orden BUY LIMIT enviada: #{ticket}")
```


### 9. Seguir el rendimiento semanal

```python
deals = await sugar.get_deals_this_week()
print(f"Operaciones de esta semana: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Tasa de operaciones ganadoras: {win_rate:.1f}%")
    print(f"Beneficio total: ${total_profit:.2f}")
```


### 10. Consultar una cartera con varios símbolos

```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("ESTADO DE LA CARTERA")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} posiciones, P/L: ${profit:.2f}")

print(f"\nP/L flotante total: ${total_floating:.2f}")
```


---

## Documentación relacionada

- **MT5Account** — métodos gRPC/Proto de bajo nivel | [Descripción general de MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** — capa de servicio de nivel intermedio | [Descripción general de MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (este documento) — métodos de conveniencia de alto nivel

---

## Arquitectura

```
MT5Sugar (alto nivel)  <-- Estás aquí
    |  Trading simplificado, gestión del riesgo y análisis
    v
MT5Service (nivel intermedio)
    |  Conversión de tipos y gestión de tiempos de espera
    v
MT5Account (bajo nivel)
    |  Llamadas gRPC/Protobuf directas
    v
Terminal MetaTrader 5
```


**Comparación de capas:**

| Característica | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Complejidad | Protobuf de bajo nivel | Tipado de nivel intermedio | Conveniencia de alto nivel |
| Curva de aprendizaje | Pronunciada | Moderada | Suave |
| Verbosidad | Alta | Media | Baja |
| Gestión del riesgo | Manual | Manual | Integrada |
| Tamaño de posición | Manual | Manual | Automático |
| SL/TP | Solo precios | Solo precios | Pips o precios |
| Uso habitual | Envoltorios personalizados | Aplicaciones estándar | Bots de trading |

---

## Convenciones

- Todos los métodos son asíncronos: usa siempre `await`, salvo `is_connected()`, que es síncrono.
- Los precios son valores absolutos, por ejemplo, 1.08500; no son distancias relativas.
- Los volúmenes se expresan en lotes, por ejemplo, 0.1; no en unidades monetarias.
- **Puntos:** incremento mínimo del precio (para una cotización de 5 dígitos, 0.00001).
- **Pips:** unidad habitual de los operadores (para una cotización de 5 dígitos, 1 pip = 10 puntos = 0.0001).
- Los parámetros `sl_pips` y `tp_pips` aceptan distancias en pips.
- `get_min_stop_level()` devuelve puntos, no pips.
- Los tiempos de espera ya están configurados (normalmente 5 segundos); no hace falta indicarlos.
- Todas las horas corresponden al servidor MT5, no a la hora local.
- Los nombres de los símbolos distinguen mayúsculas y minúsculas; usa el formato del terminal, por ejemplo, "EURUSD".
- `get_profit()` devuelve el beneficio bruto y no resta comisión ni swap. Para consultar esos campos, usa `get_daily_stats()`.
- `get_deals()` solicita hasta 10 000 posiciones por consulta; divide los períodos largos en intervalos más pequeños.

---

## Buenas prácticas

### Gestión del riesgo

```python
# Usa calculate_position_size para calcular el volumen según el riesgo
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Recomendado

# No uses un volumen fijo: no se adapta al tamaño de la cuenta
# volume = 0.1  # No recomendado
```


### Validación previa a la operación

```python
# Valida siempre antes de operar
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"No se puede operar: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```


### Gestión de errores

```python
# Comprueba siempre los errores
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Operación completada: #{ticket}")
except RuntimeError as e:
    print(f"Error al operar: {e}")
```


### Usar métodos basados en pips

```python
# Se recomienda indicar las distancias en pips (es más intuitivo)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Recomendado

# En lugar de calcular los precios manualmente, lo que puede provocar errores
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # No recomendado: cálculo manual
```


### Gestión de la conexión

```python
# Comprueba la conexión antes de operar
if not sugar.is_connected():  # is_connected() es síncrono: no lleva await
    await sugar.quick_connect("FxPro-MT5 Demo")

# Comprueba la conexión con ping
if not await sugar.ping():
    raise RuntimeError("Se perdió la conexión")
```


---

## Inicio rápido

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Crea las instancias
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Conéctate
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Calcula el volumen para arriesgar el 2 %
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Valida la operación
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"No se puede operar: {reason}")

    # 5. Envía la operación indicando SL/TP en pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Posición #{ticket} abierta")
    print("Riesgo: 2 % | SL: 50 pips | TP: 100 pips | Relación riesgo/beneficio: 1:2")
```


Empieza con `buy_market_with_sltp()`, `calculate_position_size()` y `can_open_position()`: estos tres métodos cubren gran parte de las necesidades habituales de trading.
