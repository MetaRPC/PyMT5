# Glosario de PyMT5

> Términos y conceptos propios del proyecto: arquitectura, componentes y automatización de trading.

---

## 🏗️ Términos de arquitectura

### Arquitectura de tres capas

PyMT5 ofrece tres niveles de abstracción desacoplados:

- **Capa 1 (`MT5Account`):** comunicación gRPC de bajo nivel con el terminal MT5.
- **Capa 2 (`MT5Service`):** métodos envoltorio con dataclasses y tipos Python.
- **Capa 3 (`MT5Sugar`):** métodos de alto nivel y patrones listos para tareas habituales.

### MT5Account

**🔹 Capa 1: API de bajo nivel**

Proporciona acceso directo al terminal MT5 mediante gRPC. Usa solicitudes y respuestas protobuf, gestiona la sesión y ofrece reintentos y reconexión automática. Devuelve datos protobuf y permite un control detallado, a costa de mayor complejidad. La implementación está en `package/MetaRpcMT5/mt5_account.py`.

**Cuándo usarlo:** integraciones personalizadas, envolturas propias o control granular. Consulta [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md).

### MT5Service

**🔸 Capa 2: API de métodos envoltorio**

Simplifica las llamadas protobuf y devuelve tipos Python como `float`, `int`, `str`, `datetime` y dataclasses. Desenvuelve los campos `.data`, convierte marcas `Timestamp` a objetos `datetime` y utiliza nombres de método más sencillos. No normaliza automáticamente los precios ni volúmenes: esa precisión queda bajo tu control. La implementación está en `src/pymt5/mt5_service.py`.

**Cuándo usarlo:** estrategias que necesitan más control que Sugar sin gestionar protobuf directamente. Consulta [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md).

### MT5Sugar

**🔺 Capa 3: API de conveniencia**

Ofrece operaciones comunes, valores predeterminados y métodos auxiliares de alto nivel. Incluye propiedades asíncronas como `await sugar.balance`, compatibilidad con `async with`, ENUMs como `Period.TODAY` y operaciones de una sola llamada. La implementación está en `src/pymt5/mt5_sugar.py`.

Ejemplos de métodos: `buy_market()`, `calculate_position_size()`, `buy_market_with_sltp()` y `close_all_positions()`.

**Cuándo usarlo:** desarrollo rápido, prototipos, scripts y estrategias sencillas. Consulta [MT5Sugar.Master.Overview.md](../MT5Sugar/MT5Sugar.Master.Overview.md).

---

## 🧩 Conceptos propios de Python

### Patrón async/await

Modelo de programación asíncrona integrado en Python. Las llamadas de red de PyMT5 son asíncronas y deben esperarse con `await`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    account = MT5Account(
        user=591129415,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()
    await account.disconnect()

asyncio.run(main())
```

El modelo asíncrono evita bloquear el programa durante las llamadas gRPC, permite solapar operaciones y facilita consumir streams. Consulta la [documentación de asyncio](https://docs.python.org/3/library/asyncio.html).

### Dataclasses

Contenedores de datos estructurados de Python. `MT5Service` usa dataclasses para presentar respuestas con atributos tipados:

```python
from dataclasses import dataclass
from datetime import datetime
from typing import Any, Optional

@dataclass
class AccountSummary:
    login: int
    balance: float
    equity: float
    user_name: str
    leverage: int
    trade_mode: Any
    company_name: str
    currency: str
    server_time: Optional[datetime]
    utc_timezone_shift_minutes: int
    credit: float
    margin: float
    free_margin: float
    margin_level: float
    profit: float

summary = await service.get_account_summary()
print(f"Balance: {summary.balance}")
print(f"Hora del servidor: {summary.server_time}")
```

Las dataclasses admiten anotaciones de tipo y acceso por atributo; además generan representaciones y comparaciones automáticamente.

### Generadores asíncronos

Permiten consumir datos de un stream con `async for`:

```python
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"BID: {tick.bid}, ASK: {tick.ask}, hora: {tick.time}")
    if some_condition:
        break
```

- Usa `async for` para leer el stream.
- Al salir del bucle o ejecutar `break`, se cancela la iteración y se inicia la limpieza.
- Para limitar el tiempo, puedes usar `asyncio.timeout` en Python 3.11 o posterior.

### ➕ Propiedades

Atributos calculados que se consultan con sintaxis de atributo. En MT5Sugar algunas propiedades son asíncronas:

```python
balance = await sugar.balance       # En vez de sugar.get_balance()
equity = await sugar.equity         # En vez de sugar.get_equity()
margin = await sugar.margin
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit
```

Aunque parezcan atributos, se consultan con `await`.

### Gestores de contexto

Los gestores de contexto delimitan el uso de recursos. MT5Sugar admite `async with`:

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

service = MT5Service(account)
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

await account.disconnect()
```

El contexto de Sugar no reemplaza necesariamente la desconexión de `MT5Account`. Al terminar, llama a `await account.disconnect()` para cerrar el canal persistente y liberar recursos:

```python
account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
    sugar = MT5Sugar(MT5Service(account))
    balance = await sugar.balance
finally:
    await account.disconnect()
```

---

## 📦 Conceptos técnicos

### Normalización automática

Ajuste de parámetros de trading a los requisitos del instrumento o del bróker. La validación o normalización efectiva depende de la capa y del terminal; no des por hecho que cualquier valor se redondeará automáticamente.

- **Volumen:** debe respetar `volume_min`, `volume_max` y `volume_step`.
- **Precio:** debe respetar la precisión y el tamaño de tick del símbolo.
- **SL/TP:** deben ser válidos para la dirección y distancia mínima que permite el bróker.

Consulta las restricciones del símbolo antes de enviar una orden.

### Cálculo del volumen según el riesgo

Estimación del tamaño de la posición a partir del importe que se desea arriesgar y la distancia al Stop Loss. Una fórmula habitual es `volume = risk_amount / (sl_pips × pip_value)`, pero el valor del pip debe expresarse en la divisa de la cuenta. La conversión, los costes y las reglas del instrumento pueden afectar al cálculo.

```python
volume = await sugar.calculate_position_size(
    "EURUSD",
    risk_percent=1.0,
    sl_pips=50
)
```

El resultado de Sugar es una estimación; valida el riesgo monetario real antes de operar.

### Puntos y pips

- **Punto (`point`):** incremento de precio definido para el símbolo.
- **Pip:** unidad de cotización tradicional de forex; en muchos pares equivale a `0.0001`, y en pares con JPY suele equivaler a `0.01`.
- En símbolos de 5 o 3 dígitos, un pip suele ser 10 puntos; comprueba las propiedades del instrumento, pues las convenciones pueden variar.
- `get_min_stop_level()` devuelve puntos; los parámetros `sl_pips` / `tp_pips` de Sugar usan pips.

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

point = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
)
pips = 20
points = pips * 10  # Convención habitual para símbolos forex de 5 dígitos
```

### Métodos que aceptan pips

MT5Sugar permite indicar algunas distancias de SL/TP en pips en vez de calcular precios manualmente:

```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", 0.01, sl_pips=20, tp_pips=30
)

ticket = await sugar.sell_market_with_sltp(
    "GBPUSD", 0.01, sl_pips=20, tp_pips=30
)

# Para órdenes pendientes, proporciona también el precio absoluto de entrada.
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp(
    "EURUSD", 0.01, price=current_ask - 0.0020,
    sl_pips=15, tp_pips=30
)
```

Comprueba las firmas de la versión instalada; usa `sl_pips` / `tp_pips` solo en los métodos que los admiten.

### Stop dinámico (trailing stop)

Stop Loss que sigue al precio cuando este avanza a favor de la posición. Por ejemplo, una estrategia puede moverlo al punto de equilibrio al alcanzar cierto umbral y luego mantener una distancia fija. El trailing stop es una lógica que debes implementar y supervisar; no se activa automáticamente por usar un SL.

```python
async def trailing_stop_logic(sugar, ticket, symbol):
    position = await sugar.get_position_by_ticket(ticket)
    if position is None:
        return

    threshold = 40.0  # Umbral de ejemplo en la unidad del campo profit
    distance_pips = 20
    info = await sugar.get_symbol_info(symbol)
    distance = distance_pips * 10 * info.point  # Convención habitual de 5 dígitos

    if position.profit >= threshold:
        current_bid = await sugar.get_bid(symbol)
        new_sl = current_bid - distance  # Ejemplo para una posición BUY
        if position.sl is None or new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

Adapta el cálculo a la dirección, los dígitos, el tick size y las reglas del símbolo.

### Cobertura (hedging)

Abrir una posición opuesta sobre el mismo instrumento para compensar parte de la exposición. El resultado neto depende de volumen, precios, costes y reglas de la cuenta; una cobertura no elimina automáticamente pérdidas ni riesgos.

```python
buy_ticket = await sugar.buy_market("EURUSD", 0.1)
# En una estrategia que lo permita, puede abrirse una posición opuesta:
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
```

No todos los brókeres o tipos de cuenta permiten mantener posiciones opuestas; verifica las reglas aplicables.

### Orden pendiente

Orden que queda en espera hasta que se alcanza un nivel de precio:

- **BUY LIMIT:** comprar por debajo del precio actual.
- **SELL LIMIT:** vender por encima del precio actual.
- **BUY STOP:** comprar por encima del precio actual, por ejemplo, ante una ruptura alcista.
- **SELL STOP:** vender por debajo del precio actual, por ejemplo, ante una ruptura bajista.

```python
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)
ticket = await sugar.buy_limit_with_sltp(
    "EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050
)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
```

Para modificar SL/TP, comprueba primero si el ticket ya identifica una posición abierta: una orden pendiente y una posición son estados distintos.

---

## 🔌 Términos de gRPC y protocolo

### gRPC

Framework de llamadas a procedimientos remotos (RPC) que utiliza HTTP/2. En PyMT5, `MT5Account` envía solicitudes gRPC a través de la pasarela hacia el terminal. La API es asíncrona.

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

Consulta la [documentación de gRPC para Python](https://grpc.io/docs/languages/python/).

### Protobuf

Protocol Buffers es un formato de serialización de datos de Google independiente del lenguaje. PyMT5 genera sus mensajes a partir de archivos `.proto`. La capa `MT5Account` usa solicitudes y respuestas protobuf; los métodos de Account y Service pueden desempaquetar esos mensajes y devolver tipos Python sencillos.

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
```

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

Usa `async for` y sal del bucle cuando quieras detener la iteración. Para definir un límite de tiempo, consulta la guía de [gestión de streams gRPC](GRPC_STREAM_MANAGEMENT.md).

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

Ejemplo de consultas de cuenta y posiciones:

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
balance = await sugar.balance
equity = await sugar.equity

buy_ticket = await sugar.buy_market("EURUSD", 0.01)
await sugar.close_position(buy_ticket)
```

### Importe de riesgo

Cantidad monetaria que se pretende arriesgar si se alcanza el Stop Loss. El resultado real puede variar por ejecución, costes y conversión de divisas.

### Punto de equilibrio (breakeven)

Mover el Stop Loss al precio de entrada para reducir la exposición a una pérdida por movimiento de precio; no garantiza un cierre exactamente en ese precio debido a costes y ejecución.

### Grid trading

Estrategia que coloca varias órdenes en niveles separados por intervalos definidos. El número de posiciones y la exposición pueden aumentar; planifica límites y riesgos.

### Scalping

Estilo de trading que busca movimientos pequeños en períodos cortos. Puede ser sensible al spread, costes, latencia y reglas del bróker.

### Trading de noticias

Estrategia que opera durante publicaciones económicas. La volatilidad, los gaps y el deslizamiento pueden aumentar.

### Límites de volumen

Restricciones del instrumento, como volumen mínimo y máximo y paso de volumen. Consulta `volume_min`, `volume_max` y `volume_step` en `SymbolInfo`.

---

## 🔑 Términos de configuración

### `settings.json`

Archivo de configuración usado por los ejemplos del proyecto. Según la guía, `load_settings()` requiere `user`, `password`, `grpc_server`, `mt_cluster` y `test_symbol`. `api_key` es opcional: puede tomarse de `MRPC_API_KEY` y, si no está definida, usar `TRIAL`.

`grpc_server` es la dirección de la pasarela MetaRPC; `mt_cluster` es el nombre del servidor MT5 que se pasa a `connect_by_server_name()`.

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

### Consultas de historial

Obtención de órdenes y posiciones pasadas para analizarlas. MT5Account ofrece `order_history()` y `positions_history()` con rangos de fechas y parámetros de paginación. Consulta la referencia de cada método antes de usar sus argumentos.

### Proyecto educativo

Los ejemplos de PyMT5 muestran patrones de uso de la API; no son sistemas de trading de producción probados. Úsalos para estudiar, adaptar y probar en una cuenta demo. Añade validación, gestión de errores, límites de riesgo y revisiones antes de integrarlos en una aplicación propia.

---

## Patrones específicos de Python

### Gestión de excepciones

PyMT5 puede generar excepciones de conexión o API; algunos métodos de trading también devuelven valores como `False`. Gestiona ambos resultados:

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

try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ticket de la posición: {ticket}")
except RuntimeError as e:
    print(f"Falló la operación: {e}")
```

### Anotaciones de tipos

Las anotaciones indican los tipos de parámetros y resultados, mejoran el autocompletado y permiten herramientas de análisis estático:

```python
from typing import Optional

async def get_balance(self) -> float:
    return await self.service.get_account_double(...)

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    ...
```

### 🧱 ENUMs

Los ENUMs representan constantes con nombre y evitan usar números sin contexto.

```python
from pymt5.mt5_sugar import OrderType, Period
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

order_type = OrderType.BUY
period = Period.TODAY

bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID
)
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
```

Consulta la [referencia de ENUMs](ENUMS_USAGE_REFERENCE.md).

## Véase también

- [Descripción general de MT5Account](../MT5Account/MT5Account.Master.Overview.md): referencia de bajo nivel.
- [Descripción general de MT5Service](../MT5Service/MT5Service.Overview.md): métodos de la capa intermedia.
- [Referencia de MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md): API de alto nivel.
- [Gestión del streaming gRPC](GRPC_STREAM_MANAGEMENT.md): suscripciones a streams.
- [Referencia de códigos de retorno](RETURN_CODES_REFERENCE.md).
- [Guía del sandbox UserCode](USERCODE_SANDBOX_GUIDE.md).
- [Tu primer proyecto](Your_First_Project.md).
- [Referencia de uso de ENUMs](ENUMS_USAGE_REFERENCE.md).
- [Guía del inspector protobuf](PROTOBUF_INSPECTOR_GUIDE.md).
