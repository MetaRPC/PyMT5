# MT5Sugar: guía general

> Métodos de alto nivel para automatizar operaciones con MetaTrader 5 desde Python.

**MT5Sugar** envuelve una instancia de `MT5Service` mediante composición (no herencia) y ofrece métodos de conveniencia para conectar, consultar datos, operar, gestionar riesgo y analizar resultados.

## Navegación por categorías

### 🔌 [01] Conexión

| Método | Descripción | Documentación |
|---|---|---|
| `quick_connect()` | Conectarse usando el nombre del clúster | [Guía](1.%20Connection/quick_connect.md) |
| `is_connected()` | Consultar el estado de conexión | [Guía](1.%20Connection/is_connected.md) |
| `ping()` | Comprobar la respuesta del servidor | [Guía](1.%20Connection/ping.md) |

### 💰 [02] Propiedades de la cuenta

| Método | Descripción | Documentación |
|---|---|---|
| `get_balance()` | Saldo de la cuenta | [Guía](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Capital: saldo más P/L flotante | [Guía](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Margen utilizado | [Guía](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Margen libre disponible | [Guía](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Nivel de margen en porcentaje | [Guía](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | P/L flotante de las posiciones abiertas | [Guía](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Resumen de la cuenta | [Guía](2.%20Account_Properties/get_account_info.md) |

La propiedad asíncrona `balance` equivale a `get_balance()`: [documentación](2.%20Account_Properties/balance_property.md). La estructura `AccountInfo` contiene datos como login, balance, equity, profit, margin, leverage, currency, company, permisos de trading, servidor y hora del servidor.

### 💹 [03] Precios y cotizaciones

| Método | Descripción | Documentación |
|---|---|---|
| `get_bid()` | Precio BID actual | [Guía](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Precio ASK actual | [Guía](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Diferencia ASK − BID en unidades de precio | [Guía](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Instantánea de bid, ask, spread y hora | [Guía](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Consultar el precio con un tiempo límite | [Guía](3.%20Prices_Quotes/wait_for_price.md) |

`PriceInfo` incluye símbolo, bid, ask, spread y hora.

### 📦 [04] Operativa básica

**Órdenes de mercado**

| Método | Descripción | Documentación |
|---|---|---|
| `buy_market()` | BUY al ASK disponible | [Guía](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL al BID disponible | [Guía](4.%20Simple_Trading/sell_market.md) |

**Órdenes pendientes**

| Método | Descripción | Documentación |
|---|---|---|
| `buy_limit()` | BUY LIMIT por debajo del precio actual | [Guía](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | SELL LIMIT por encima del precio actual | [Guía](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | BUY STOP por encima del precio actual | [Guía](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | SELL STOP por debajo del precio actual | [Guía](4.%20Simple_Trading/sell_stop.md) |

### 🎯 [05] Trading con SL/TP

Los métodos aceptan niveles mediante precios absolutos o mediante `sl_pips` / `tp_pips`.

| Método | Descripción | Documentación |
|---|---|---|
| `buy_market_with_sltp()` | BUY a mercado con SL/TP | [Guía](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL a mercado con SL/TP | [Guía](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |
| `buy_limit_with_sltp()` | BUY LIMIT con SL/TP | [Guía](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | SELL LIMIT con SL/TP | [Guía](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

### ⚙️ [06] Gestión de posiciones

| Método | Descripción | Documentación |
|---|---|---|
| `close_position()` | Cerrar una posición por ticket | [Guía](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Cerrar parte del volumen | [Guía](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Cerrar posiciones, opcionalmente por símbolo | [Guía](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Modificar SL y/o TP; `None` conserva el nivel | [Guía](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Modificar solo el Stop Loss | [Guía](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Modificar solo el Take Profit | [Guía](6.%20Position_Management/modify_position_tp.md) |

### 📋 [07] Información de posiciones

| Método | Descripción | Documentación |
|---|---|---|
| `get_open_positions()` | Obtener todas las posiciones abiertas | [Guía](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Buscar por ticket; devuelve `None` si no existe | [Guía](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Obtener posiciones de un símbolo | [Guía](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Comprobar si hay posiciones | [Guía](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Contar posiciones abiertas | [Guía](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | P/L flotante de todas las posiciones | [Guía](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | P/L flotante por símbolo | [Guía](7.%20Position_Information/get_profit_by_symbol.md) |

### 📊 [08] Historial y estadísticas

| Método | Descripción | Documentación |
|---|---|---|
| `get_deals()` | Operaciones cerradas de un período | [Guía](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | P/L realizado de un período | [Guía](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Estadísticas detalladas de un día | [Guía](8.%20History_Statistics/get_daily_stats.md) |

### 🏷️ [09] Información de símbolos

| Método | Descripción | Documentación |
|---|---|---|
| `get_symbol_info()` | Consultar parámetros del símbolo | [Guía](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Listar los símbolos del bróker | [Guía](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Comprobar si el símbolo existe | [Guía](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Distancia mínima de SL/TP en puntos | [Guía](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Precisión decimal del precio | [Guía](9.%20Symbol_Information/get_symbol_digits.md) |

### 🛡️ [10] Gestión del riesgo

| Método | Descripción | Documentación |
|---|---|---|
| `calculate_position_size()` | Estimar el volumen según el riesgo porcentual | [Guía](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Estimar el margen de una posición | [Guía](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Validar una solicitud mediante `order_check` | [Guía](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Consultar el volumen máximo del símbolo | [Guía](10.%20Risk_Management/get_max_lot_size.md) |

## Casos de uso habituales

### 1. Orden de mercado sencilla

```python
ticket = await sugar.buy_market("EURUSD", volume=0.1)
print(f"Ticket de posición: #{ticket}")
```

### 2. Orden a mercado con SL/TP en pips

```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", 0.1, sl_pips=50, tp_pips=100
)
```

### 3. Estimar volumen según el riesgo

```python
volume = await sugar.calculate_position_size("EURUSD", 1.0, 50)
print(f"Volumen estimado: {volume} lotes")
```

### 4. Flujo de trading con validación

```python
volume = await sugar.calculate_position_size("EURUSD", 1.0, 50)
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if can_open:
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume, sl_pips=50, tp_pips=100
    )
else:
    print(f"La comprobación no pasó: {reason}")
```

**Nota:** `can_open_position()` valida una solicitud BUY mediante `order_check`; no envía la orden ni garantiza que las condiciones se mantengan.

### 5. Supervisar posiciones y limitar pérdidas

```python
positions = await sugar.get_open_positions()
for pos in positions:
    if pos.profit <= -100:
        await sugar.close_position(pos.ticket)
```

### 6. Informe diario

```python
stats = await sugar.get_daily_stats()
net = stats.profit + stats.commission + stats.swap
print(f"{stats.date}: {stats.deals_count} operaciones; neto calculado {net:.2f}")
```

### 7. Análisis por símbolo

```python
positions = await sugar.get_positions_by_symbol("EURUSD")
profit = await sugar.get_profit_by_symbol("EURUSD")
print(f"Posiciones: {len(positions)}; P/L flotante: {profit:.2f}")
```

### 8. Orden pendiente con validación básica

```python
symbol = "EURUSD"
if await sugar.is_symbol_available(symbol):
    ticket = await sugar.buy_limit(symbol, price=1.0800, volume=0.1)
    print(f"Orden pendiente: #{ticket}")
```

La comprobación de existencia del símbolo no confirma que se pueda operar ni que el precio de la orden sea válido.

### 9. Seguimiento semanal

```python
deals = await sugar.get_deals_this_week()
profit = await sugar.get_profit_this_week()
print(f"Operaciones: {len(deals)}; P/L realizado: {profit:.2f}")
```

### 10. Consultar varias posiciones de una cuenta

```python
positions = await sugar.get_open_positions()
for pos in positions:
    print(f"{pos.symbol} #{pos.ticket}: {pos.volume} lotes, P/L {pos.profit:.2f}")
```

## Documentación relacionada

- [Mapa del proyecto PyMT5](../../All_Guides/PROJECT_MAP.md)
- [Guía general de MT5Service](../../MT5Service/MT5Service.Overview.md)
- [Guía general de MT5Account](../../MT5Account/MT5Account.Master.Overview.md)

## Arquitectura

```
MT5Sugar (alto nivel): métodos de conveniencia, trading y análisis
    ↓
MT5Service (nivel intermedio): conversión de tipos y gestión de tiempos de espera
    ↓
MT5Account (bajo nivel): llamadas gRPC/Protobuf
    ↓
Terminal MetaTrader 5
```

| Característica | MT5Account | MT5Service | MT5Sugar |
|---|---|---|---|
| Nivel | Protobuf | Tipado | Conveniencia de alto nivel |
| Complejidad | Baja abstracción | Intermedia | Simplificada |
| Gestión del riesgo | Manual | Manual | Métodos auxiliares |
| Tamaño de posición | Manual | Manual | Cálculo auxiliar |
| SL/TP | Precios | Precios | Precios o pips |
| Uso habitual | Integración personalizada | Aplicaciones estándar | Automatización de trading |

## Convenciones

- Todos los métodos son asíncronos; normalmente se llaman con `await`.
- Los precios son valores absolutos, por ejemplo `1.08500`.
- Los volúmenes se expresan en lotes.
- Un **punto** es el incremento de precio indicado por el símbolo; un **pip** es una unidad de cotización usada habitualmente. Para un símbolo de cinco dígitos, un pip suele equivaler a diez puntos.
- `sl_pips` y `tp_pips` usan pips; `get_min_stop_level()` devuelve puntos.
- Las horas de trading e historial se interpretan según la hora del servidor MT5.
- Los nombres de símbolos deben coincidir exactamente con los del terminal.
- `get_profit()` devuelve el beneficio de operaciones cerradas sin restar comisión ni swap; `get_daily_stats()` expone esos campos por separado.
- `get_deals()` solicita hasta 10 000 registros; divide intervalos grandes si necesitas recuperar más.
- Los métodos de precio y cuenta consultan datos; no implican por sí mismos una suscripción a streaming.

## Buenas prácticas

### Gestión del riesgo

`calculate_position_size()` es una estimación basada en la fórmula implementada; el valor del pip puede requerir conversión a la divisa de la cuenta y el ajuste al volumen mínimo puede superar el riesgo previsto. Verifica el riesgo monetario antes de operar.

### Validación previa

Usa `can_open_position()` como comprobación preliminar: ejecuta `order_check` para BUY y no abre la operación. Vuelve a validar al enviar la orden.

### Gestión de errores

```python
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Orden enviada; ticket #{ticket}")
except RuntimeError as e:
    print(f"No se pudo ejecutar la operación: {e}")
```

Comprueba también los métodos que devuelven `False` o listas vacías; no todos los fallos se expresan como excepción.

### Conexión

```python
if not sugar.is_connected():  # Método síncrono: no lleva await
    await sugar.quick_connect("FxPro-MT5 Demo")

if not await sugar.ping():
    raise RuntimeError("Se perdió la conexión")
```

## Inicio rápido

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Estimación preliminar: riesgo del 1 % y SL de 50 pips
    volume = await sugar.calculate_position_size("EURUSD", 1.0, 50)
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"La validación no pasó: {reason}")

    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume, sl_pips=50, tp_pips=100
    )
    print(f"Posición abierta: #{ticket}; volumen {volume} lotes")
```

Para empezar, consulta `buy_market_with_sltp()`, `calculate_position_size()` y `can_open_position()`, teniendo presentes las limitaciones de cálculo y validación indicadas en sus guías.
