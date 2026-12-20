# Glosario de PyMT5

> Términos y conceptos propios del proyecto: arquitectura, componentes y automatización de trading.

---

## 🏗️ Términos de arquitectura

### Arquitectura de tres capas

PyMT5 ofrece tres niveles de abstracción desacoplados:

- **Capa 1 (`MT5Account`):** comunicación gRPC de bajo nivel con el terminal MT5.
- **Capa 2 (`MT5Service`):** wrappers que usan dataclasses y tipos Python.
- **Capa 3 (`MT5Sugar`):** métodos de alto nivel y patrones listos para tareas habituales.

### MT5Account

**🔹 Capa 1: API de bajo nivel**

Es la capa base y proporciona acceso directo al terminal MT5 mediante el protocolo gRPC.

**Características principales:**

- Envía llamadas gRPC sin una capa de conveniencia intermedia.
- Incluye mecanismos de resiliencia de conexión y reconexión automática.
- Trabaja con objetos protobuf de solicitud y respuesta.
- Ofrece control completo, con la complejidad correspondiente.
- Incluye **43 métodos asíncronos** que cubren las operaciones MT5.
- Devuelve objetos de datos protobuf.
- Puede volver a conectarse automáticamente con espera exponencial entre intentos.
- Gestiona sesiones mediante identificadores UUID.

**Cuándo usarlo:** integraciones personalizadas, wrappers propios o control granular. Consulta [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md).

**Ubicación:** `package/MetaRpcMT5/mt5_account.py` (alrededor de 1900 líneas); es la clase que exporta `MetaRpcMT5`.

### MT5Service

**🔸 Capa 2: API de wrappers tipados**

Es la capa intermedia y ofrece firmas de método simplificadas, sin exponer la complejidad de protobuf.

**Características principales:**

- Devuelve tipos Python sencillos, como `float`, `int`, `str` y `datetime`.
- Desenvuelve automáticamente las respuestas protobuf contenidas en `.data`.
- Convierte marcas `Timestamp` en objetos `datetime`.
- Convierte tipos protobuf en valores primitivos y dataclasses de Python.
- Usa nombres de método simplificados.
- No normaliza automáticamente los valores; tú controlas la precisión.
- Incluye **37 métodos** para situaciones habituales.
- Su función principal es servir como capa de middleware arquitectónica para MT5Sugar.

**Distribución del valor añadido:**

- ✅ **11 métodos de valor alto o muy alto:** agrupan varias llamadas RPC, desempaquetan protobuf complejo o convierten fechas y horas.
- ⚪ **25 métodos de valor bajo o nulo:** reenvían directamente la llamada o extraen un campo sencillo.

**Cuándo usarlo:** estrategias que necesitan más control que Sugar sin gestionar protobuf directamente. Consulta [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md).

**Ubicación:** `src/pymt5/mt5_service.py` (más de 1200 líneas).

### MT5Sugar

**🔺 Capa 3: API de conveniencia**

API de alto nivel para las operaciones de trading más habituales.

**Características principales:**

- Propiedades para consultar valores rápidamente, como `await sugar.balance`.
- Compatibilidad con gestores de contexto, por ejemplo `async with MT5Sugar(service) as sugar`.
- ENUMs en lugar de números sin contexto, como `Period.TODAY` y `OrderType.BUY`.
- Métodos unificados con valores predeterminados adecuados.
- Permite realizar operaciones con una sola llamada.
- Incluye anotaciones de tipos.
- Es la API más sencilla y gestiona muchos casos habituales.
- Es el **mejor punto de partida** para el 95 % de los casos de uso.
- Incluye **62 métodos y 7 propiedades: 69 elementos en total**.

**Funciones principales:**

- `buy_market(symbol, volume)`: abrir una posición con una llamada.
- `calculate_position_size(symbol, risk_percent, sl_pips)`: calcular el volumen según el riesgo.
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)`: abrir una posición con SL/TP en pips.
- `get_balance()` y `get_equity()`: consultar los datos de la cuenta.
- `close_all_positions()`: cerrar todas las posiciones como salida de emergencia.

**Cuándo usarlo:** desarrollo rápido, prototipos, scripts y estrategias sencillas. Consulta [MT5Sugar.Master.Overview.md](../MT5Sugar/MT5Sugar.Master.Overview.md).

**Ubicación:** `src/pymt5/mt5_sugar.py` (más de 2100 líneas).

---

## 🧩 Conceptos propios de Python

### Patrón async/await

Modelo de programación asíncrona integrado en Python.

**Todos los métodos de PyMT5 son asíncronos:**

```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Crear la cuenta y conectarse
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Usar await con todas las operaciones asíncronas
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Ejecutar la función asíncrona
asyncio.run(main())
```

**¿Por qué usar async?**

- Permite realizar operaciones de E/S sin bloquear las llamadas gRPC.
- Mejora el rendimiento cuando se realizan varias operaciones.
- Permite procesar datos de streaming de manera eficiente.
- Es el patrón estándar de Python para operaciones de red.

**Documentación:** [Python asyncio](https://docs.python.org/3/library/asyncio.html).

### Dataclasses

Contenedores de datos estructurados de Python.

**MT5Service usa dataclasses para organizar los datos:**

```python
from dataclasses import dataclass
from datetime import datetime
from typing import Any, Optional

@dataclass
class AccountSummary:
    login: int                                      # Número de login de la cuenta
    balance: float                                  # Saldo de la cuenta
    equity: float                                   # Patrimonio (saldo + P/L flotante)
    user_name: str                                  # Nombre del cliente
    leverage: int                                   # Apalancamiento de la cuenta (p. ej., 100)
    trade_mode: Any                                 # Modo de trading (demo/real/concurso)
    company_name: str                               # Nombre de la empresa del bróker
    currency: str                                   # Divisa del depósito
    server_time: Optional[datetime]                 # Hora del servidor
    utc_timezone_shift_minutes: int                 # Desplazamiento horario respecto a UTC
    credit: float                                   # Línea de crédito
    margin: float                                   # Margen utilizado
    free_margin: float                              # Margen libre
    margin_level: float                             # Nivel de margen en %
    profit: float                                   # P/L flotante

# Uso
summary = await service.get_account_summary()
print(f"Saldo: {summary.balance}")  # Acceso claro mediante atributos
print(f"Hora: {summary.server_time}")  # Ya es un objeto datetime
```

**Ventajas:**

- Anotaciones de tipo para el autocompletado del IDE.
- Acceso claro a los atributos, sin claves de diccionario.
- Generación automática de `__repr__` y `__eq__`.
- Inmutabilidad con `frozen=True`.

### Generadores asíncronos

Permiten consumir datos de un stream con `async for`:

```python
# El método de streaming devuelve un generador asíncrono
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"BID: {tick.bid}, ASK: {tick.ask}")
    print(f"Hora: {tick.time}")

    # Puedes salir del bucle cuando quieras
    if some_condition:
        break

# La limpieza se inicia automáticamente cuando termina el bucle
```


- Usa `async for` para leer el stream.
- Al salir del bucle o ejecutar `break`, se cancela la iteración y se inicia la limpieza.
- Para limitar el tiempo, puedes usar `asyncio.timeout` en Python 3.11 o posterior.

**Ejemplo con un límite de tiempo para procesar cada tick:**

```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Se agotó el tiempo de procesamiento")
```


### ➕ Propiedades

Atributos calculados de Python que parecen campos sencillos.

**MT5Sugar ofrece acceso inmediato mediante propiedades:**

```python
# Las propiedades no necesitan paréntesis
balance = await sugar.balance       # No sugar.get_balance()
equity = await sugar.equity         # No sugar.get_equity()
margin = await sugar.margin         # No sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Todas son propiedades asíncronas
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Ventajas:**

- Sintaxis más clara.
- Se consultan como atributos.
- Siguen siendo asíncronas internamente.
- Son prácticas para scripts breves.

### Gestores de contexto

Patrón de Python para limpiar recursos automáticamente.

**MT5Sugar admite `async with`:**

```python
# Crear la pila completa
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Usar Sugar con un gestor de contexto
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Limpiar al terminar
await account.disconnect()
```

**¿Por qué usar gestores de contexto?**

- La estructura del código es más clara.
- Siguen un patrón estándar de Python.
- Delimitan el uso de los recursos.

**Importante: hay que limpiar la conexión manualmente**

Llama a `await account.disconnect()` cuando termines. Este método cierra la conexión gRPC persistente (`account.channel`) y libera recursos:

- Cierra la conexión gRPC persistente.
- Libera recursos de red.
- Evita fugas de conexiones.
- Ayuda a evitar errores `DEADLINE_EXCEEDED` al salir.

Sin `disconnect()`, la conexión permanece abierta y puede provocar fugas de recursos o errores al cerrar el programa.

**Patrón recomendado con una limpieza adecuada:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Código de trabajo
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Limpiar siempre los recursos
```

---

## 📦 Conceptos técnicos

### Normalización automática

Ajuste de parámetros de trading a los requisitos del instrumento o del bróker. La validación o normalización efectiva depende de la capa y del terminal; no des por hecho que cualquier valor se redondeará automáticamente.

- **Volumen:** debe respetar `volume_min`, `volume_max` y `volume_step`.
- **Precio:** debe respetar la precisión y el tamaño de tick del símbolo.
- **SL/TP:** deben ser válidos para la dirección y distancia mínima que permite el bróker.

Consulta las restricciones del símbolo antes de enviar una orden.

**Ejemplo:**

```python
# Se solicita: volume=0.0234
# El terminal lo ajusta a: volume=0.02 (si el paso del bróker es 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```


**Normalización manual, si la necesitas:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Obtiene el paso del volumen
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Redondea al paso permitido
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Resultado: 0.02

# Obtiene los decimales del símbolo para normalizar el precio
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Redondea el precio al número de decimales permitido
price = 1.09876543
normalized_price = round(price, digits)
# Resultado: 1.09877 (para un bróker de 5 dígitos)
```


### Cálculo del volumen según el riesgo

Calcula el tamaño de la posición según el importe que estás dispuesto a arriesgar, en lugar de usar un lote fijo.

**Fórmula:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parámetros:**

- `risk_amount`: importe que estás dispuesto a arriesgar (p. ej., 50 $).
- `stop_loss_pips`: distancia del SL en pips (p. ej., 20 pips).
- Resultado: tamaño del lote que arriesga exactamente 50 $ si se alcanza el SL.

**Métodos de MT5Sugar:**

```python
# Calcular el volumen para un riesgo determinado
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# Riesgo del 2 % con SL a 50 pips

# Comprar con el cálculo basado en el riesgo
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Uso:** mantener una gestión del riesgo uniforme en todas las operaciones.

---

### Puntos y pips

**Punto:** el movimiento de precio más pequeño de un símbolo (1 tick).

**Pip:** unidad tradicional de forex (0.0001 para la mayoría de los pares).

**Relación:**

- **Brókeres de 5 dígitos:** 1 pip = 10 puntos (EURUSD: de 1.10000 a 1.10010 = 1 pip).
- **Brókeres de 3 dígitos:** 1 pip = 1 punto (USDJPY: de 110.00 a 110.01 = 1 pip).

**En PyMT5:** todas las API usan puntos para mantener la coherencia.

**Conversión:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Obtener el tamaño del punto
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 para un bróker de 5 dígitos

# Convertir pips en puntos
pips = 20
points = pips * 10  # Para pares de 5 dígitos
```

**¿Por qué usar puntos?** Son universales para todos los instrumentos (forex, metales, índices y criptomonedas).

---

### Métodos que aceptan pips

Métodos de conveniencia que usan pips en vez de puntos, pensados para quienes operan en forex.

**Métodos de MT5Sugar:**

```python
# Órdenes de mercado con SL/TP en pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# O usa este alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# O usa este alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Órdenes pendientes con SL/TP en pips (requieren un precio absoluto)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Ventajas:**

- SL/TP se indican en pips, una unidad familiar para quienes operan en forex.
- Conversión automática a precios.
- Menos errores que con los cálculos manuales.

---

### Stop dinámico (trailing stop)

Stop Loss dinámico que sigue al precio cuando se mueve en la dirección favorable.

**Cómo funciona:**

1. La posición se abre con un SL inicial.
2. El beneficio alcanza un umbral (p. ej., +40 pips).
3. El SL se mueve al punto de equilibrio o a un nivel mejor.
4. El SL sigue avanzando a una distancia fija del precio.
5. A medida que el precio se mueve a favor, se asegura el beneficio.

**Ejemplo de implementación:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Obtener la posición para comprobar el beneficio
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dólares
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Para símbolos de 5 dígitos

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Mover el SL solo hacia arriba (para una posición BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Uso:** asegurar el beneficio en mercados con tendencia.

---

### Cobertura (hedging)

Abrir una posición opuesta para fijar el nivel actual de ganancias o pérdidas.

**Cómo funciona:**

1. Se abre una posición principal (p. ej., BUY EURUSD de 0,1 lotes).
2. El precio se mueve en tu contra (-50 pips).
3. Se activa la cobertura: SELL EURUSD de 0,1 lotes.
4. La posición neta es 0 (la pérdida queda fijada en -50 pips).

**Objetivo:**

- Fijar las pérdidas en lugar de cerrar la posición con Stop Loss.
- Proteger la posición durante períodos de volatilidad o noticias.
- Esperar una oportunidad mejor para salir.

**Implementación:**

```python
# Posición principal
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... el precio se mueve en tu contra ...

# Cobertura
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# La posición neta es 0; la pérdida queda fijada
```

**ADVERTENCIA:** no todos los brókeres o marcos regulatorios permiten la cobertura. Los brókeres de Estados Unidos normalmente no la admiten.

---

### Orden pendiente

Orden que se ejecuta automáticamente cuando el precio alcanza un nivel determinado.

**Tipos:**

- **BUY LIMIT:** comprar por debajo del precio actual (esperar un retroceso y luego una subida).
- **SELL LIMIT:** vender por encima del precio actual (esperar una subida y luego una caída).
- **BUY STOP:** comprar por encima del precio actual (ruptura alcista).
- **SELL STOP:** vender por debajo del precio actual (ruptura bajista).

**Métodos de MT5Sugar:**

```python
# Buy Limit sin SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy Limit con SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell Stop sin SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell Stop con SL/TP (no hay un método específico; usa sell_stop y luego modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Términos de gRPC y protocolo

### gRPC

Framework RPC (Remote Procedure Call) de alto rendimiento que utiliza HTTP/2.

**En PyMT5:**

- La capa `MT5Account` envía requests gRPC al terminal MT5.
- El terminal ejecuta un servidor gRPC configurado mediante la pasarela.
- Todas las operaciones siguen el patrón Request/Response.
- `async/await` permite realizar llamadas sin bloquear el programa.

**Configuración de la conexión:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Documentación:** [gRPC para Python](https://grpc.io/docs/languages/python/).

---

### Protobuf

Protocol Buffers es un formato de serialización de datos de Google independiente del lenguaje.

**En PyMT5:**

- Todos los métodos de `MT5Account` usan Request/Response de protobuf.
- Los mensajes se generan a partir de archivos `.proto`.
- Ofrecen una serialización binaria eficiente.
- Sus estructuras de mensajes son seguras en cuanto a tipos.

**Ejemplo:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Nivel MT5Account: desempaqueta internamente la respuesta protobuf
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Devuelve: float (p. ej., 10000.0)
# NOTA: el método extrae internamente res.data.requested_value antes de devolver el resultado

# Nivel MT5Service: devuelve el mismo resultado con otro nombre de método
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Devuelve: float (p. ej., 10000.0)
```

**Tanto `MT5Account` como `MT5Service` devuelven tipos de Python sencillos (`float`, `int`, `str`), no objetos protobuf.**

---

### ℹ️ Códigos de retorno

Los códigos de retorno indican el resultado de una operación. Algunos códigos habituales:

- **10009:** operación completada (`TRADE_RETCODE_DONE`).
- **10008:** orden pendiente colocada (`TRADE_RETCODE_PLACED`).
- **10004:** requote.
- **10006:** solicitud rechazada.
- **10013:** solicitud no válida.
- **10014:** volumen no válido.
- **10015:** precio no válido.
- **10016:** niveles de stops no válidos.
- **10018:** mercado cerrado.
- **10019:** fondos insuficientes.
- **10031:** sin conexión con el servidor de trading.

Comprueba el campo de retorno en las operaciones de trading:

```python
result = await account.order_send(request)

if result.returned_code == 10009:
    print(f"Operación completada; ticket: {result.order}")
elif result.returned_code == 10019:
    print("Fondos insuficientes")
else:
    print(f"La operación falló; código: {result.returned_code}")
```


Consulta la [referencia completa de códigos de retorno](RETURN_CODES_REFERENCE.md).

### 📡 Patrón de streaming

Los métodos de streaming emiten datos en tiempo real mediante generadores asíncronos:

```python
# Stream de ticks
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"BID: {tick.bid}, ASK: {tick.ask}")
    if should_stop:
        break

# Stream de eventos de trading
async for trade_data in account.on_trade():
    print(f"Tipo de evento: {trade_data.type}")
    if trade_data.event_data:
        print(f"Órdenes nuevas: {len(trade_data.event_data.new_orders)}")

# Stream de beneficios de posiciones
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: {pos.profit}")
```


**Reglas importantes:**

- Usa `async for` para consumir el stream.
- Sal del bucle con `break` cuando quieras detener el stream; al terminar la iteración se inicia la limpieza.
- No suele hacer falta una limpieza manual del generador.
- Puedes establecer un límite de tiempo con `asyncio.timeout` en Python 3.11 o posterior.

**Ejemplo con límite de tiempo:**

```python
import asyncio

# Python 3.11 o posterior
async with asyncio.timeout(60):  # Máximo 60 segundos
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 o anterior: usa asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```


Consulta la guía de [gestión de streams gRPC](GRPC_STREAM_MANAGEMENT.md).

---

## 🏛️ Términos de trading

### Conceptos básicos

| Término | Descripción | Ejemplo |
|---|---|---|
| **Bid (BID)** | Precio al que puedes vender; el bróker compra a ese precio. | BID EURUSD: 1.10000. |
| **Ask (ASK)** | Precio al que puedes comprar; el bróker vende a ese precio. | ASK EURUSD: 1.10002. |
| **Spread** | Diferencia entre ASK y BID; es un coste de trading, no equivale necesariamente a una comisión. | 1.10002 − 1.10000 = 0.00002. |
| **Posición larga / BUY** | Posición que suele ganar si sube el precio. | Comprar EURUSD a 1.10000 y cerrar a 1.10050 supone 50 pips brutos antes de costes. |
| **Posición corta / SELL** | Posición que suele ganar si baja el precio. | Vender EURUSD a 1.10000 y cerrar a 1.09950 supone 50 pips brutos antes de costes. |
| **Posición** | Exposición abierta BUY o SELL que puede generar beneficio o pérdida. | BUY de 0.1 lotes en EURUSD. |
| **Orden** | Instrucción enviada al terminal para abrir, modificar o cerrar una operación. | Orden de mercado o pendiente. |
| **Orden de mercado** | Orden que se ejecuta al precio disponible. | BUY al ASK actual. |
| **Orden pendiente** | Orden que se activa al cumplirse una condición de precio. | BUY LIMIT a 1.09950. |
| **Lote / volumen** | Tamaño de la posición; el tamaño de contrato varía según instrumento. | Comprueba `contract_size`; no presupongas que todos los activos representan 100 000 unidades por lote. |
| **Stop Loss (SL)** | Nivel de precio para cerrar una posición y limitar pérdidas según la estrategia. | El resultado final puede diferir por deslizamiento o gaps. |
| **Take Profit (TP)** | Nivel de precio para cerrar una posición y recoger beneficios según la estrategia. | La ejecución depende de las condiciones del mercado. |
| **Pip** | Unidad convencional de movimiento de precio, común en forex. | En muchos pares EURUSD, 0.0001 equivale a un pip. |
| **Punto (`point`)** | Incremento de precio definido por el símbolo. | Consulta `SYMBOL_POINT`; la relación con el pip depende de la cotización. |
| **Apalancamiento** | Relación que determina la exposición posible respecto al margen requerido. | El apalancamiento no elimina el riesgo de pérdida. |
| **Margen** | Fondos requeridos o reservados para mantener posiciones. | El importe depende del instrumento, apalancamiento y reglas del bróker. |
| **Margen libre** | Fondos disponibles según el cálculo actual de la cuenta para asumir nuevas posiciones. | Consulta la propiedad de margen libre del terminal. |
| **Balance** | Saldo de la cuenta sin sumar el P/L flotante de las posiciones abiertas. | Refleja depósitos y resultados contabilizados. |
| **Equity (capital)** | Valor actual de la cuenta, que incluye el P/L flotante. | Equity = balance + P/L flotante, con los ajustes aplicables. |
| **P/L flotante** | Beneficio o pérdida no realizados de posiciones abiertas. | Puede variar con el precio y los costes. |
| **Nivel de margen** | Relación porcentual entre equity y margen utilizado, según la cuenta. | Normalmente se expresa como equity / margen × 100. |
| **Margin call** | Aviso o umbral de riesgo definido por el bróker. | El nivel aplicable depende del bróker y tipo de cuenta. |
| **Stop out** | Cierre forzoso de posiciones al alcanzarse un umbral establecido. | El umbral lo define el bróker. |
| **Drawdown** | Descenso desde un máximo previo de balance o equity. | Compara el máximo con el valor actual usando la misma base. |
| **Deslizamiento** | Diferencia entre el precio solicitado y el precio de ejecución. | Solicitud a 1.10000 y ejecución a 1.10003. |

Ejemplo de uso de la API:

```python
# Obtener precios
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Consultar el estado de la cuenta
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Abrir posiciones
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Cerrar posiciones
await sugar.close_position(buy_ticket)

# Modificar SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```


### Importe de riesgo

Cantidad monetaria que se pretende arriesgar si se alcanza el Stop Loss. El resultado real puede variar por ejecución, costes y conversión de divisas.

**Ejemplo:** arriesgar $50 por operación significa que el objetivo es perder $50 si se ejecuta el SL.

**Se usa para:**

```python
# Calcula el volumen para arriesgar el 2 % con SL a 50 pips
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Abre una operación con el cálculo basado en riesgo
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Riesgo objetivo: 2 % del saldo
```


### Punto de equilibrio (breakeven)

Mover el Stop Loss al precio de entrada para reducir la exposición a una pérdida por movimiento de precio; no garantiza un cierre exactamente en ese precio debido a costes y ejecución.

**Ejemplo:**

- Entrada: BUY a 1.10000.
- El precio sube a 1.10050 (beneficio de 50 pips).
- Mueve SL de 1.09950 a 1.10000 (punto de equilibrio).
- El riesgo por movimiento del precio queda reducido; costes y ejecución aún pueden generar una pérdida.

**Implementación:**

```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # Pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```


### Grid trading

Estrategia que coloca varias órdenes en niveles separados por intervalos definidos. El número de posiciones y la exposición pueden aumentar; planifica límites y riesgos.

**Cómo funciona:**

1. Coloca órdenes BUY LIMIT por debajo del precio actual, por ejemplo, cada 20 pips.
2. Coloca órdenes SELL LIMIT por encima del precio actual, también a intervalos, según la estrategia.
3. Si el precio oscila, las órdenes pueden activarse y cerrarse al alcanzar sus TP.
4. Se suele aplicar en mercados laterales; no garantiza beneficios y puede acumular exposición si el precio sigue una tendencia.

**Ejemplo de niveles:**

```
Precio: 1.10000
BUY LIMIT:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
SELL LIMIT: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```


**Implementación:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double(
    "EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Convierte pips a puntos

    # BUY LIMIT por debajo de ASK
    buy_price = ask - offset
    await sugar.buy_limit(
        "EURUSD", 0.01, price=buy_price,
        sl=buy_price - 15*10*point, tp=buy_price + 30*10*point
    )

    # SELL LIMIT por encima de BID
    sell_price = bid + offset
    await sugar.sell_limit(
        "EURUSD", 0.01, price=sell_price,
        sl=sell_price + 15*10*point, tp=sell_price - 30*10*point
    )
```


**Advertencia:** una volatilidad alta puede activar muchas órdenes y aumentar la exposición.

### Scalping

Estilo de trading que busca movimientos pequeños en períodos cortos. Puede ser sensible al spread, costes, latencia y reglas del bróker.

**Características:**

- Operaciones muy breves (de segundos a minutos).
- Busca una tasa alta de aciertos con beneficios pequeños por operación.
- La relación riesgo/beneficio suele estar entre 1:1 y 1:2.
- Requiere spreads bajos para que los costes no absorban el beneficio esperado.

**Ejemplo:**

```python
# Scalping con SL a 10 pips y TP a 15 pips
ticket = await sugar.buy_market_with_pips(
    "EURUSD", 0.01, sl_pips=10, tp_pips=15
)
```


### Trading de noticias

Estrategia que opera durante publicaciones económicas. La volatilidad, los gaps y el deslizamiento pueden aumentar.

**Cómo funciona:**

1. Antes de la noticia, coloca un BUY STOP por encima y un SELL STOP por debajo del precio.
2. Tras la publicación, el precio puede romper en una dirección y activar una orden.
3. La estrategia contempla cancelar la orden opuesta si una de ellas se activa.
4. Busca aprovechar un movimiento brusco, pero existe riesgo de deslizamiento y de que se activen ambas.

**Ejemplo:**

```
Precio actual: 1.10000
BUY STOP:  1.10030 (+30 pips)
SELL STOP: 1.09970 (-30 pips)
Noticia → el precio sube a 1.10050 → se activa BUY STOP → cancelar SELL STOP
```


**Implementación:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double(
    "EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... esperar a que se publique la noticia ...

# NOTA: MT5Sugar no tiene un método delete_order
# Para cancelar órdenes pendientes, usa métodos de MT5Service o MT5Account
```


**Advertencia:** el deslizamiento durante una noticia puede hacer que se activen ambas órdenes.

### Límites de volumen

Restricciones del instrumento, como volumen mínimo y máximo y paso de volumen. Consulta `volume_min`, `volume_max` y `volume_step` en `SymbolInfo`.

**Consultar los límites:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double(
    "EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN
)
max_vol = await service.get_symbol_double(
    "EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX
)
step_vol = await service.get_symbol_double(
    "EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)
```


Se usan para validar el volumen antes de enviar una orden.

**Validar el volumen:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN
    )
    max_vol = await service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX
    )
    step_vol = await service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
    )

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Redondea al incremento permitido
    volume = round(volume / step_vol) * step_vol
    return volume
```


---

## 🔑 Términos de configuración

### `settings.json`

Archivo de configuración usado por los ejemplos del proyecto. Según la guía, `load_settings()` requiere `user`, `password`, `grpc_server`, `mt_cluster` y `test_symbol`. `api_key` es opcional: puede tomarse de `MRPC_API_KEY` y, si no está definida, usar `TRIAL`.

`grpc_server` es la dirección de la pasarela MetaRPC; `mt_cluster` es el nombre del servidor MT5 que se pasa a `connect_by_server_name()`.

**Campos:**

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```


- **Obligatorios** (validados por `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster` y `test_symbol`.
- **Opcional:** `api_key`; puede usar la variable de entorno `MRPC_API_KEY` y, si no existe, el valor `TRIAL`.
- `host`, `port` y `test_volume` se incluyen como referencia, pero `load_settings()` y `create_and_connect_mt5()` no los leen.

```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()
account = await create_and_connect_mt5(config)
```


> `settings.json` puede contener credenciales reales: no lo incluyas en Git. Añádelo a `.gitignore`.

---

## Términos compartidos entre componentes

### Operaciones por lotes

Aplicar una acción a varias posiciones u órdenes. Por ejemplo, `sugar.close_all_positions()` cierra posiciones abiertas, opcionalmente filtradas por símbolo. Para eliminar órdenes pendientes, usa los métodos correspondientes de MT5Service o MT5Account.

**Métodos de MT5Sugar:**

```python
# Cierra todas las posiciones
count = await sugar.close_all_positions()          # Todas las posiciones
count = await sugar.close_all_positions("EURUSD")  # Solo las de ese símbolo
```


**Uso habitual:** salidas de emergencia, limpieza al final de una sesión y reinicio de una estrategia.

### Consultas de historial

Obtención de órdenes y posiciones pasadas para analizarlas. MT5Account ofrece `order_history()` y `positions_history()` con rangos de fechas y parámetros de paginación. Consulta la referencia de cada método antes de usar sus argumentos.

**Métodos de MT5Account:**

```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

end_date = datetime.now()
start_date = end_date - timedelta(days=30)

# Obtiene el historial de órdenes
history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Obtiene el historial de posiciones
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```


**Uso habitual:** análisis de rendimiento, registros de operaciones y validación de estrategias.

### Proyecto educativo

Los ejemplos y helpers de PyMT5 son material educativo y demostraciones de la API, no sistemas de trading de producción.

**Qué implica:**

- Estudia el código y sus patrones (SÍ).
- Adáptalos a tus necesidades (SÍ).
- Pruébalos en cuentas demo (SÍ).
- Úsalos como plantillas para crear tus estrategias (SÍ).
- No los uses tal cual para operar con dinero real (NO).
- No des por hecho que incluyen gestión del riesgo de nivel producción (NO).
- No des por hecho que gestionan correctamente todos los casos límite (NO).

**Recuerda:** son ejemplos educativos; no son sistemas de producción probados en condiciones reales.

---

## Patrones específicos de Python

### Gestión de excepciones

Mecanismo de Python para gestionar errores de la API.

**Excepciones personalizadas:**

```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Falló la conexión: {e}")
except ApiExceptionMT5 as e:
    print(f"Error de API: {e}")
```


**Errores al ejecutar operaciones de trading:**

```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ticket de la posición: {ticket}")
except RuntimeError as e:
    # MT5Sugar genera RuntimeError si returned_code no es 10009
    print(f"Falló la operación: {e}")
except Exception as e:
    print(f"Error inesperado: {e}")
```


---

### Anotaciones de tipos

Sistema de tipado estático opcional de Python que mejora la compatibilidad con los IDE.

**Todo el código de PyMT5 usa anotaciones de tipos:**

```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Obtener el saldo de la cuenta."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Abrir una posición BUY al precio de mercado.

    Returns:
        int: número de ticket
    """
    pass
```


**Ventajas:**

- Autocompletado en el IDE.
- Comprobación estática de tipos (`mypy`).
- Mejor documentación.
- Detección de errores antes de ejecutar el código.

### 🧱 ENUMs

Tipos de enumeración de Python que representan constantes con nombre.

**PyMT5 usa ENUMs en lugar de números mágicos:**

```python
# ENUMs de MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# ENUMs de Protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# En lugar de números mágicos
order_type = OrderType.BUY
period = Period.TODAY

# Propiedades del símbolo
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # No 1
)

# Propiedades de la cuenta
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # No 0
)
```


**Documentación:** [Referencia de uso de ENUMs](ENUMS_USAGE_REFERENCE.md)

## Véase también

- **[Descripción general principal de MT5Account](../MT5Account/MT5Account.Master.Overview.md)**: referencia completa de la API de bajo nivel.
- **[Descripción general de la API de MT5Service](../MT5Service/MT5Service.Overview.md)**: API de wrappers de nivel intermedio.
- **[Referencia de la API de MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)**: API Sugar de alto nivel.
- **[Gestión de streams gRPC](GRPC_STREAM_MANAGEMENT.md)**: guía sobre las suscripciones de streaming.
- **[Referencia de códigos de retorno](RETURN_CODES_REFERENCE.md)**: referencia completa de los códigos de retorno.
- **[Guía del sandbox para código de usuario](USERCODE_SANDBOX_GUIDE.md)**: cómo escribir código personalizado.
- **[Tu primer proyecto](Your_First_Project.md)**: configuración e inicio rápido.
- **[Referencia de uso de ENUMs](ENUMS_USAGE_REFERENCE.md)**: todos los ENUMs disponibles.
- **[Guía de Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)**: exploración de tipos Protobuf.

---

«Opera con prudencia, escribe código claro y que tus funciones asíncronas siempre usen `await` cuando corresponda».
