# MT5Account — Guía general

> Una sola página para **orientarse rápidamente**: qué contiene cada sección, cómo elegir la API adecuada y enlaces directos a todas las **descripciones generales** y **especificaciones de métodos** de esta documentación.

---

## 🚦 Comienza aquí: descripciones generales de las secciones

- **[1. Información de la cuenta - Descripción general](./1.%20Account_Information/Account_Information.Overview.md)**

  Saldo, capital (equity), margen y apalancamiento de la cuenta; instantánea completa o propiedades individuales.

- **[2. Información de símbolos - Descripción general](./2.%20Symbol_Information/Symbol_Information.Overview.md)**

  Cotizaciones, propiedades de los símbolos, reglas de trading y administración de Market Watch.

- **[3. Posiciones y órdenes - Descripción general](./3.%20Positions_Orders/Positions_Orders.Overview.md)**

  Posiciones abiertas, órdenes pendientes, operaciones históricas e historial de órdenes.

- **[4. Profundidad de mercado (DOM) - Descripción general](./4.%20Market_Depth/Market_Depth.Overview.md)**

  Cotizaciones de nivel II, datos del libro de órdenes y suscripción a la profundidad de mercado.

- **[5. Operaciones de trading - Descripción general](./5.%20Trading_Operations/Trading_Operations.Overview.md)**

  Ejecución de órdenes, gestión de posiciones, cálculos de margen y validación de operaciones.

- **[6. Métodos de streaming - Descripción general](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**

  Flujos en tiempo real: ticks, operaciones, actualizaciones de beneficios y pérdidas (P/L), y registro de transacciones.

---

## 🧭 Cómo elegir una API

| Si necesitas... | Ve a... | Métodos habituales |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Instantánea de la cuenta | Información de la cuenta | `account_summary()`, `account_info_double()`, `account_info_integer()` |
| Cotizaciones y propiedades de símbolos | Información de símbolos | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()` |
| Posiciones y órdenes actuales | Posiciones y órdenes | `positions_total()`, `opened_orders()`, `opened_orders_tickets()` |
| Operaciones históricas | Posiciones y órdenes | `order_history()`, `positions_history()` |
| Valores de tick para calcular beneficios y pérdidas | Posiciones y órdenes | `tick_value_with_size()` |
| Nivel II / Libro de órdenes | Profundidad de mercado (DOM) | `market_book_add()`, `market_book_get()`, `market_book_release()` |
| Operaciones de trading | Operaciones de trading | `order_send()`, `order_modify()`, `order_close()` |
| Cálculos previos a la operación | Operaciones de trading | `order_calc_margin()`, `order_check()` |
| Actualizaciones en tiempo real | Métodos de streaming | `on_symbol_tick()`, `on_trade()`, `on_position_profit()` |

---

## 🔌 Patrón de uso (Python async/await)

Todos los métodos siguen un patrón asíncrono con gRPC en segundo plano:

```python
import asyncio

from MetaRpcMT5 import MT5Account


async def main():
    # Crear una instancia de MT5Account mediante create() - RECOMENDADO
    account = MT5Account.create(
        user=591129415,
        password="YOUR_PASSWORD",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Conectarse al terminal MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Llamar a un método asíncrono mediante account_summary() (RECOMENDADO)
        summary = await account.account_summary()
        print(f"Saldo: ${summary.account_balance:.2f}")
        print(f"Patrimonio: ${summary.account_equity:.2f}")

    finally:
        # Cerrar siempre la conexión
        await account.channel.close()


asyncio.run(main())
```


---

Todos los métodos siguen la misma estructura:

- **Asíncrono (Async/Await):** Los métodos de solicitud-respuesta son `async`; llámalos con `await`. Los métodos de streaming devuelven generadores asíncronos y se consumen con `async for` (no con `await`).
- **Reconexión automática:** Las llamadas RPC normales usan el wrapper `execute_with_reconnect`; los métodos de streaming usan `execute_stream_with_reconnect`.
- **Mensajes Protobuf:** Las solicitudes y respuestas utilizan estructuras protobuf en segundo plano.
- **Códigos de retorno:** Las operaciones de trading devuelven códigos de estado (10009 = éxito).
- **Métodos de streaming:** Utiliza `async for` para consumir flujos de datos en tiempo real.

**Marcas de tiempo:** Marcas de tiempo Unix (segundos desde la época Unix) u objetos `datetime`.

**Métodos de streaming:** Devuelven generadores asíncronos; utiliza un bucle `async for` para recibir actualizaciones.

---

# 📚 Índice completo - Todas las especificaciones de métodos

---

## 📄 1. Información de la cuenta

- **Descripción general:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Instantánea completa

- [account_summary.md](./1.%20Account_Information/account_summary.md) - Toda la información de la cuenta de una sola vez (saldo, equity, margen, etc.).

### Propiedades individuales

- [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Un único valor double (saldo, equity, margen, beneficio, etc.).
- [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Un único valor entero (login, apalancamiento, órdenes limitadas, etc.).
- [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Un único valor de texto (nombre, servidor, divisa, empresa).

---

## 📊 2. Información de símbolos

- **Descripción general:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Administración de símbolos

- [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Cantidad de símbolos disponibles.
- [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Comprobar si un símbolo existe en la plataforma.
- [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Obtener el nombre del símbolo según su posición en el índice.
- [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Añadir o eliminar un símbolo de Market Watch.
- [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Comprobar si los datos del símbolo están sincronizados.

### Propiedades de los símbolos

- [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Una propiedad double (BID, ASK, POINT, etc.).
- [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Una propiedad entera (DIGITS, SPREAD, etc.).
- [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Una propiedad de texto (DESCRIPTION, CURRENCY_BASE, etc.).
- [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Datos del tick actual (BID, ASK, volumen, hora).
- [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Todos los parámetros del símbolo de una sola vez (RECOMENDADO).

### Condiciones de trading

- [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Tasas de margen para el símbolo y el tipo de orden.
- [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Horarios de las sesiones de cotización para cada día de la semana.
- [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Horarios de las sesiones de trading para cada día de la semana.

---

## 📦 3. Posiciones y órdenes

- **Descripción general:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Posiciones y órdenes actuales

- [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Cantidad de posiciones abiertas (consulta ligera).
- [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Detalles completos de todas las órdenes y posiciones abiertas.
- [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Solo los identificadores de los tickets (carga más ligera).

### Datos históricos

- [order_history.md](./3.%20Positions_Orders/order_history.md) - Órdenes y operaciones históricas dentro de un intervalo de tiempo.
- [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Historial de posiciones cerradas.

### Cálculos

- [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Valores de tick y tamaños de contrato para calcular beneficios y pérdidas.

---

## 📈 4. Profundidad de mercado (DOM)

- **Descripción general:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Cotizaciones de nivel II

- [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Suscribirse a la profundidad de mercado de un símbolo.
- [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Obtener los datos actuales del libro de órdenes.
- [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Cancelar la suscripción a la profundidad de mercado.

---

## 🛠 5. Operaciones de trading

- **Descripción general:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Ejecución y administración de órdenes

- [order_send.md](./5.%20Trading_Operations/order_send.md) - Enviar órdenes de mercado o pendientes.
- [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Modificar SL/TP o los parámetros de una orden.
- [order_close.md](./5.%20Trading_Operations/order_close.md) - Cerrar posiciones (total o parcialmente).

### Cálculos previos a la operación

- [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Calcular el margen necesario para una operación.
- [order_check.md](./5.%20Trading_Operations/order_check.md) - Validar una solicitud de operación antes de ejecutarla.

---

## 📡 6. Métodos de streaming

- **Descripción general:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Actualizaciones de precios en tiempo real

- [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Flujo de ticks en tiempo real para los símbolos.

### Eventos de trading

- [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Cambios en posiciones y órdenes (apertura, cierre y modificación).
- [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Registro detallado de transacciones (historial de auditoría completo).

### Supervisión de posiciones

- [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Actualizaciones periódicas de beneficios y pérdidas.
- [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Listas periódicas de tickets (supervisión ligera).

---

## 🎯 Navegación rápida por casos de uso

| Quiero... | Utilizar este método |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **INFORMACIÓN DE LA CUENTA** | |
| Obtener una instantánea completa de la cuenta | [account_summary](./1.%20Account_Information/account_summary.md) |
| Obtener el saldo de la cuenta | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Obtener el equity de la cuenta | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Obtener el apalancamiento de la cuenta | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Obtener la divisa de la cuenta | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSICIONES Y ÓRDENES** | |
| Obtener la cantidad de posiciones abiertas | [positions_total](./3.%20Positions_Orders/positions_total.md) |
| Obtener todas las órdenes y posiciones abiertas | [opened_orders](./3.%20Positions_Orders/opened_orders.md) |
| Obtener solo los identificadores de tickets | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md) |
| Obtener el historial de órdenes | [order_history](./3.%20Positions_Orders/order_history.md) |
| Obtener el historial de posiciones cerradas | [positions_history](./3.%20Positions_Orders/positions_history.md) |
| Obtener los valores de tick para calcular beneficios y pérdidas | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md) |
| **PROFUNDIDAD DE MERCADO** | |
| Suscribirse a las cotizaciones de nivel II | [market_book_add](./4.%20Market_Depth/market_book_add.md) |
| Obtener los datos del libro de órdenes | [market_book_get](./4.%20Market_Depth/market_book_get.md) |
| Cancelar la suscripción al nivel II | [market_book_release](./4.%20Market_Depth/market_book_release.md) |
| **OPERACIONES DE TRADING** | |
| Abrir una posición BUY de mercado | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0) |
| Abrir una posición SELL de mercado | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1) |
| Colocar una orden BUY LIMIT | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2) |
| Colocar una orden SELL LIMIT | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3) |
| Colocar una orden BUY STOP | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4) |
| Colocar una orden SELL STOP | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5) |
| Modificar el SL/TP de una posición | [order_modify](./5.%20Trading_Operations/order_modify.md) |
| Cerrar una posición | [order_close](./5.%20Trading_Operations/order_close.md) |
| Calcular el margen antes de operar | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md) |
| Validar una operación antes de ejecutarla | [order_check](./5.%20Trading_Operations/order_check.md) |
| **SUSCRIPCIONES EN TIEMPO REAL** | |
| Transmitir precios en vivo | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md) |
| Supervisar eventos de trading | [on_trade](./6.%20Streaming_Methods/on_trade.md) |
| Seguir los cambios en los beneficios y pérdidas | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md) |
| Supervisar los cambios en los tickets | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Registro detallado de transacciones | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md) |

---

## 💡 Conceptos clave

### Códigos de retorno (operaciones de trading)

- **10009** = Éxito / DONE
- **10004** = Requote
- **10006** = Solicitud rechazada
- **10013** = Solicitud no válida
- **10014** = Volumen no válido
- **10015** = Precio no válido
- **10016** = Stops no válidos
- **10018** = Mercado cerrado
- **10019** = Fondos insuficientes
- **10031** = Sin conexión con el servidor de trading

Comprueba siempre el campo `returned_code` en los resultados de las operaciones de trading.

---

## Notas importantes

- **Comprobar los códigos de retorno:** Cada operación de trading devuelve un código de estado (10009 = éxito).
- **Validar los parámetros:** Utiliza `order_check()` antes de `order_send()`.
- **Gestionar las excepciones:** Pueden producirse errores de red o de protocolo.
- **Contexto asíncrono:** Todos los métodos deben llamarse dentro de un contexto asíncrono.
- **Limpieza de flujos:** Cancela correctamente los flujos mediante `cancellation_event`.
- **Marcas de tiempo:** No todas las horas están en UTC. Los campos `*_utc` (por ejemplo, `time_utc`, `time_msc_utc`) están en UTC; los campos `time`/`time_msc` usan la zona horaria del servidor del bróker, y los horarios de las sesiones de trading se expresan según la sesión. Comprueba el tipo de cada campo.
- **Limitaciones del bróker:** No todos los brókeres admiten todas las funciones (DOM, hedging, etc.).
- **Reconexión automática:** Todos los métodos incluyen lógica de reconexión integrada.

---

«Opera con seguridad, escribe código limpio y que tus flujos asíncronos nunca dejen de funcionar sin problemas».