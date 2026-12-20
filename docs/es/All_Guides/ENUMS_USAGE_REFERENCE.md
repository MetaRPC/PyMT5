# Referencia de uso de ENUMs: MT5Account (Python)

> Tabla de consulta que indica qué métodos de bajo nivel de `MT5Account` reciben o devuelven ENUMs.

---

## ✅ Resumen estadístico

| Grupo de métodos | Con ENUMs | Total | Porcentaje |
|---|---:|---:|---:|
| Información de la cuenta | 4 | 4 | 100 % |
| Información de símbolos | 7 | 13 | 54 % |
| Posiciones y órdenes | 3 | 6 | 50 % |
| Profundidad de mercado/DOM | 1 | 3 | 33 % |
| Operaciones de trading | 6 | 6 | 100 % |
| Métodos de streaming | 3 | 5 | 60 % |
| **TOTAL** | **24** | **37** | **65 %** |

## 👤 1. Información de la cuenta (4 métodos)

### Los 4 métodos usan ENUMs (100 %)

| Método | Recuento de ENUMs | Descripción | ENUMs de entrada | ENUMs de salida |
|---|---|---|---|---|
| **account_summary** | Entrada: 0, salida: 1; total: 1 ENUM (3 valores) | Obtiene todos los datos de la cuenta en una llamada (recomendado). | — | `MrpcEnumAccountTradeMode` (3): tipo de cuenta `DEMO`, `CONTEST` o `REAL`. |
| **account_info_double** | Entrada: 1, salida: 0; total: 1 ENUM (14 valores) | Obtiene propiedades de tipo double (balance, equity, margen, etc.). | `AccountInfoDoublePropertyType` (14): `ACCOUNT_BALANCE`, `ACCOUNT_CREDIT`, `ACCOUNT_PROFIT`, `ACCOUNT_EQUITY`, `ACCOUNT_MARGIN`, `ACCOUNT_MARGIN_FREE`, `ACCOUNT_MARGIN_LEVEL`, `ACCOUNT_MARGIN_SO_CALL`, `ACCOUNT_MARGIN_SO_SO`, `ACCOUNT_MARGIN_INITIAL`, `ACCOUNT_MARGIN_MAINTENANCE`, `ACCOUNT_ASSETS`, `ACCOUNT_LIABILITIES`, `ACCOUNT_COMMISSION_BLOCKED`. | — |
| **account_info_integer** | Entrada: 1, salida: 0; total: 1 ENUM (11 valores) | Obtiene propiedades enteras (login, apalancamiento, etc.). | `AccountInfoIntegerPropertyType` (11): `ACCOUNT_LOGIN`, `ACCOUNT_TRADE_MODE`, `ACCOUNT_LEVERAGE`, `ACCOUNT_LIMIT_ORDERS`, `ACCOUNT_MARGIN_SO_MODE`, `ACCOUNT_TRADE_ALLOWED`, `ACCOUNT_TRADE_EXPERT`, `ACCOUNT_MARGIN_MODE`, `ACCOUNT_CURRENCY_DIGITS`, `ACCOUNT_FIFO_CLOSE`, `ACCOUNT_HEDGE_ALLOWED`. | — |
| **account_info_string** | Entrada: 1, salida: 0; total: 1 ENUM (4 valores) | Obtiene propiedades de tipo cadena (divisa, empresa, etc.). | `AccountInfoStringPropertyType` (4): `ACCOUNT_NAME`, `ACCOUNT_SERVER`, `ACCOUNT_CURRENCY`, `ACCOUNT_COMPANY`. | — |

## 📊 2. Información de símbolos (13 métodos)

### 7 de 13 métodos usan ENUMs (54 %)

| Método | Recuento | Descripción | ENUMs de entrada | ENUMs de salida |
|---|---|---|---|---|
| **symbols_total** | Entrada: 0, salida: 0 | Cuenta todos los símbolos o los seleccionados. | — | — |
| **symbol_exist** | Entrada: 0, salida: 0 | Comprueba si existe un símbolo. | — | — |
| **symbol_name** | Entrada: 0, salida: 0 | Obtiene el nombre del símbolo por índice. | — | — |
| **symbol_select** | Entrada: 0, salida: 0 | Añade o elimina un símbolo de Market Watch. | — | — |
| **symbol_is_synchronized** | Entrada: 0, salida: 0 | Comprueba la sincronización con el servidor. | — | — |
| **symbol_info_double** | Entrada: 1, salida: 0; 60 valores | Obtiene propiedades double (BID, ASK, point, etc.). | `SymbolInfoDoubleProperty` (60 valores): selector de propiedad. | — |
| **symbol_info_integer** | Entrada: 1, salida: 0; 37 valores | Obtiene propiedades enteras (digits, spread, etc.). | `SymbolInfoIntegerProperty` (37 valores): selector de propiedad. | — |
| **symbol_info_string** | Entrada: 1, salida: 0; 15 valores | Obtiene propiedades de tipo cadena (descripción, etc.). | `SymbolInfoStringProperty` (15 valores): selector de propiedad. | — |
| **symbol_info_margin_rate** | Entrada: 1, salida: 0; 9 valores | Obtiene requisitos de margen para tipos de orden. | `ENUM_ORDER_TYPE` (9 valores): tipo de orden. | — |
| **symbol_info_tick** | Entrada: 0, salida: 0 | Obtiene el último tick y su marca temporal. | — | — |
| **symbol_info_session_quote** | Entrada: 1, salida: 0; 7 valores | Obtiene el horario de sesiones de cotización. | `BMT5_ENUM_DAY_OF_WEEK` (7 valores): día de la semana. | — |
| **symbol_info_session_trade** | Entrada: 1, salida: 0; 7 valores | Obtiene el horario de sesiones de trading. | `BMT5_ENUM_DAY_OF_WEEK` (7 valores): día de la semana. | — |
| **symbol_params_many** | Entrada: 1, salida: 13; total: 14 ENUMs | Obtiene parámetros detallados de varios símbolos. | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 valores): modo de ordenación. | En `SymbolParameters`: `BMT5_ENUM_SYMBOL_SECTOR`, `BMT5_ENUM_SYMBOL_INDUSTRY`, `BMT5_ENUM_SYMBOL_CHART_MODE`, `BMT5_ENUM_SYMBOL_CALC_MODE`, `BMT5_ENUM_SYMBOL_TRADE_MODE`, `BMT5_ENUM_SYMBOL_TRADE_EXECUTION`, `BMT5_ENUM_SYMBOL_SWAP_MODE`, `BMT5_ENUM_DAY_OF_WEEK`, `BMT5_ENUM_ORDER_TYPE_FILLING`, `BMT5_ENUM_ORDER_TYPE`, `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE`, `BMT5_ENUM_SYMBOL_OPTION_MODE`, `BMT5_ENUM_SYMBOL_OPTION_RIGHT`. |

## 📋 3. Información de posiciones y órdenes (6 métodos)

### 3 de 6 métodos usan ENUMs (50 %)

| Método | Recuento | Descripción | ENUMs de entrada | ENUMs de salida |
|---|---|---|---|---|
| **positions_total** | Entrada: 0, salida: 0 | Cuenta las posiciones abiertas. | — | — |
| **opened_orders** | Entrada: 1, salida: 6; total: 7 | Obtiene órdenes y posiciones abiertas. | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 valores): modo de ordenación. | En `PositionInfo`: `BMT5_ENUM_POSITION_TYPE`, `BMT5_ENUM_POSITION_REASON`. En `OpenedOrderInfo`: `BMT5_ENUM_ORDER_TYPE`, `BMT5_ENUM_ORDER_STATE`, `BMT5_ENUM_ORDER_TYPE_FILLING`, `BMT5_ENUM_ORDER_TYPE_TIME`. |
| **opened_orders_tickets** | Entrada: 0, salida: 0 | Obtiene solo los tickets (respuesta ligera). | — | — |
| **order_history** | Entrada: 1, salida: 7; total: 8 | Obtiene el historial de órdenes con paginación. | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 valores): modo de ordenación. | En `OrderHistoryData`: `BMT5_ENUM_ORDER_STATE`, `BMT5_ENUM_ORDER_TYPE`, `BMT5_ENUM_ORDER_TYPE_FILLING`, `BMT5_ENUM_ORDER_TYPE_TIME`. En `DealHistoryData`: `BMT5_ENUM_DEAL_ENTRY_TYPE`, `BMT5_ENUM_DEAL_TYPE`, `BMT5_ENUM_DEAL_REASON`. |
| **positions_history** | Entrada: 1, salida: 1; total: 2 | Obtiene posiciones históricas y su P/L. | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 valores): modo de ordenación. | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 valores): tipo de orden. |
| **tick_value_with_size** | Entrada: 0, salida: 0 | Obtiene el valor y el tamaño del tick de los símbolos. | — | — |

## 📚 4. Profundidad de mercado/DOM (3 métodos)

### 1 de 3 métodos usa ENUMs (33 %)

| Método | Recuento | Descripción | ENUMs de entrada | ENUMs de salida |
|---|---|---|---|---|
| **market_book_add** | Entrada: 0, salida: 0 | Se suscribe a las actualizaciones de profundidad de mercado. | — | — |
| **market_book_release** | Entrada: 0, salida: 0 | Cancela la suscripción al DOM. | — | — |
| **market_book_get** | Entrada: 0, salida: 1; 4 valores | Obtiene una instantánea de la profundidad actual. | — | `BookType` (4 valores): `BOOK_TYPE_SELL`, `BOOK_TYPE_BUY`, `BOOK_TYPE_SELL_MARKET`, `BOOK_TYPE_BUY_MARKET`. |

## 💰 5. Operaciones de trading (6 métodos)

### Los 6 métodos usan ENUMs (100 %)

| Método | Recuento | Descripción | ENUMs de entrada | ENUMs de salida |
|---|---|---|---|---|
| **order_send** | Entrada: 2, salida: 0; 13 valores | Envía una orden de mercado o pendiente. | `TMT5_ENUM_ORDER_TYPE` (9 valores): tipo de orden; `TMT5_ENUM_ORDER_TYPE_TIME` (4 valores): duración de la orden. | — |
| **order_modify** | Entrada: 1, salida: 0; 4 valores | Modifica los parámetros de una orden existente. | `TMT5_ENUM_ORDER_TYPE_TIME` (4 valores): duración. | — |
| **order_close** | Entrada: 0, salida: 1; 3 valores | Cierra una orden de mercado o pendiente. | — | `MRPC_ORDER_CLOSE_MODE`: `MRPC_MARKET_ORDER_CLOSE`, `MRPC_MARKET_ORDER_PARTIAL_CLOSE`, `MRPC_PENDING_ORDER_REMOVE`. |
| **order_check** | Entrada: 4, salida: 0; 23 valores | Valida una orden antes de enviarla. | En `MrpcMqlTradeRequest`: `MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 valores): acción; `ENUM_ORDER_TYPE_TF` (9): tipo de orden; `MRPC_ENUM_ORDER_TYPE_FILLING` (4): política de ejecución; `MRPC_ENUM_ORDER_TYPE_TIME` (4): duración. | — |
| **order_calc_margin** | Entrada: 1, salida: 0; 9 valores | Calcula el margen requerido. | `ENUM_ORDER_TYPE_TF` (9 valores): tipo de orden. | — |
| **order_calc_profit** | Entrada: 1, salida: 0; 9 valores | Calcula el beneficio o pérdida potenciales. | `ENUM_ORDER_TYPE_TF` (9 valores): tipo de orden. | — |

## 📡 6. Métodos de streaming (5 métodos)

### 3 de 5 métodos usan ENUMs (60 %)

| Método | Recuento | Descripción | ENUMs de entrada | ENUMs de salida |
|---|---|---|---|---|
| **on_symbol_tick** | Entrada: 0, salida: 0 | Emite ticks (actualizaciones de BID/ASK). | — | — |
| **on_trade** | Entrada: 0, salida: 11; total: 75 valores | Emite eventos de trading: `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valores) en `OnTradeData.type`; además, en estructuras anidadas de `event_data`: `SUB_ENUM_POSITION_TYPE` (2), `SUB_ENUM_POSITION_REASON` (4), `SUB_ENUM_ORDER_TYPE` (9), `SUB_ENUM_ORDER_STATE` (10), `SUB_ENUM_DEAL_TYPE` (18), `SUB_ENUM_ORDER_TYPE_TIME` (4), `SUB_ENUM_ORDER_TYPE_FILLING` (4), `SUB_ENUM_ORDER_REASON` (7), `SUB_ENUM_DEAL_ENTRY` (4), `SUB_ENUM_DEAL_REASON` (11). | — | ENUMs directos y anidados en la respuesta. |
| **on_position_profit** | Entrada: 0, salida: 1; 2 valores | Emite actualizaciones del P/L de posiciones. | — | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valores): tipo de evento en `OnPositionProfitData.type`. |
| **on_positions_and_pending_orders_tickets** | Entrada: 0, salida: 0 | Emite cambios en los tickets. | — | — |
| **on_trade_transaction** | Entrada: 0, salida: 9 tipos únicos; 107 valores | Emite eventos de transacción de trading. Incluye 11 campos ENUM: `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2) en `OnTradeTransactionData.type`; en `MqlTradeTransaction`: `SUB_ENUM_TRADE_TRANSACTION_TYPE` (11), `SUB_ENUM_ORDER_TYPE` (9), `SUB_ENUM_ORDER_STATE` (10), `SUB_ENUM_DEAL_TYPE` (18), `SUB_ENUM_ORDER_TYPE_TIME` (4); en `MqlTradeRequest`: `SUB_ENUM_TRADE_REQUEST_ACTIONS` (7), `SUB_ENUM_ORDER_TYPE` (9), `SUB_ENUM_ORDER_TYPE_FILLING` (4), `SUB_ENUM_ORDER_TYPE_TIME` (4); en `MqlTradeResult`: `MqlErrorTradeCode` (42). | — | ENUMs en la respuesta y sus estructuras anidadas. |

---

## Notas importantes

### Acceso a ENUMs desde Python

En Python, se accede a los ENUMs a través de módulos protobuf.

**Correcto:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Uso de un ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```


**Incorrecto:**

```python
ACCOUNT_BALANCE  # NameError: el nombre 'ACCOUNT_BALANCE' no está definido
```


### Casos especiales

1. **`AccountInfoInteger` y `SymbolInfoInteger`:** algunas propiedades devuelven valores que representan ENUMs, pero el tipo recibido es `int64`. No son ENUMs tipados: son números.
2. **`ReturnedCode`:** el campo de operaciones de trading no es un ENUM; es un código de retorno de operación `uint32`.

## Véase también

- [Descripción general de MT5Account](../MT5Account/MT5Account.Master.Overview.md): métodos de bajo nivel agrupados por área.
- [Referencia de códigos de retorno](RETURN_CODES_REFERENCE.md): códigos de trading, que no son ENUMs.
- [Glosario: ENUMs](GLOSSARY.md): acceso a ENUMs desde módulos protobuf.
