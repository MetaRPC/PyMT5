# Inspector protobuf: explorador interactivo de tipos

> **Herramienta interactiva de desarrollo para explorar tipos, campos, ENUMs y estructuras protobuf de la API gRPC de MT5.**

La herramienta permite buscar tipos y campos, inspeccionar mensajes protobuf, localizar campos según su tipo de dato, consultar valores y usos de ENUMs, filtrar tipos por categoría, exportar estructuras a JSON y revisar estadísticas del esquema.

---

## 🏛️ Qué hace esta herramienta

El **Protobuf Inspector** es una herramienta interactiva de línea de comandos que permite explorar la estructura de la API MT5:

- Buscar tipos, campos y ENUMs.
- Inspeccionar estructuras de mensajes protobuf.
- Encontrar qué tipos contienen un campo concreto.
- Buscar campos por tipo de dato (`double`, `string`, ENUM, etc.).
- Consultar los valores de un ENUM y dónde se utiliza.
- Explorar tipos por categoría.
- Exportar estructuras a JSON.
- Consultar estadísticas de campos, ENUMs y tipos.

!!! note "Las cifras de esta guía son una instantánea"
    Los recuentos y las salidas de ejemplo se obtuvieron del paquete protobuf `MetaRpcMT5` disponible al preparar la guía. Pueden cambiar a medida que evolucione la API; ejecuta `stats` y los comandos para consultar los valores de tu instalación.

## 🏁 Inicio

### Ejecutar el inspector

```bash
cd examples
python main.py inspect
```

El inspector muestra un prompt interactivo. En una captura de ejemplo se detectaron 216 tipos de mensaje protobuf y 60 tipos ENUM; los valores actuales pueden ser distintos.

```text
===========================================================
INSPECTOR DE TIPOS PROTOBUF DE MT5
===========================================================

  Tipos de mensaje detectados: 216
  Tipos ENUM detectados: 60

  Escribe 'help' para ver los comandos
  Escribe 'list' para listar los tipos
===========================================================

>
```

## 🧰 Comandos disponibles

| Comando | Descripción | Ejemplo |
|---|---|---|
| `list` o `ls` | Mostrar todos los tipos protobuf | `list` |
| `list --request` | Mostrar solo tipos Request | `list --request` |
| `list --reply` | Mostrar solo tipos Reply | `list --reply` |
| `list --data` | Mostrar solo tipos Data | `list --data` |
| `list --info` | Mostrar solo tipos Info | `list --info` |
| `<TypeName>` | Inspeccionar un tipo | `PositionInfo` |
| `search <text>` o `find <text>` | Buscar tipos por texto | `search Order` |
| `field <name>` | Encontrar tipos con un campo | `field ticket` |
| `findtype <type>` | Encontrar campos de un tipo de dato | `findtype double` |
| `enum <name>` | Mostrar valores de un ENUM | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Encontrar dónde se usa un ENUM | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Exportar la estructura a JSON | `export PositionInfo` |
| `stats` | Mostrar estadísticas | `stats` |
| `help` o `?` | Mostrar ayuda | `help` |
| `exit` o `quit` | Salir del inspector | `exit` |

---

## Ejemplos prácticos

### Ejemplo 1: consultar los campos de `PositionInfo`

Escribe:

```text
> PositionInfo
```

La salida enumera campos, números y tipos. Ejemplo:

```text
===========================================================
TYPE: PositionInfo
===========================================================
FIELDS (20):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 open_time                      : Timestamp
  #  4 volume                         : double
  #  5 price_open                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 price_current                  : double
  #  9 swap                           : double
  # 10 profit                         : double
  # 11 last_update_time               : Timestamp
  # 12 type                           : BMT5_ENUM_POSITION_TYPE
  # 13 magic_number                   : int64
  # 14 identifier                     : int64
  # 15 reason                         : BMT5_ENUM_POSITION_REASON
  # 16 symbol                         : string
  # 17 comment                        : string
  # 18 external_id                    : string
  # 19 position_commission            : double
  # 20 account_login                  : int64
```

### Ejemplo 2: buscar tipos que tengan el campo `ticket`

```text
> field ticket
```

El inspector muestra las coincidencias exactas y parciales para ese nombre de campo. Esto ayuda a localizar los objetos que contienen identificadores de tickets.

```text
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    1. DealHistoryData
    2. HistoryOrderInfo
    3. OnPositionProfitPositionInfo
    4. OnTradeHistoryDealInfo
    5. OnTradeHistoryOrderInfo
    6. OnTradeOrderInfo
    7. OnTradePositionInfo
    8. OpenedOrderInfo
    9. OrderCloseRequest
   10. OrderHistoryData
   11. OrderModifyRequest
   12. PositionInfo

PARTIAL MATCHES (field contains 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

### Ejemplo 3: ver los valores de un ENUM de tipos de orden

```text
> enum ENUM_ORDER_TYPE_TF
```

Ejemplo de valores:

```text
ENUM: ENUM_ORDER_TYPE_TF
  ORDER_TYPE_TF_BUY                        = 0
  ORDER_TYPE_TF_SELL                       = 1
  ORDER_TYPE_TF_BUY_LIMIT                  = 2
  ORDER_TYPE_TF_SELL_LIMIT                 = 3
  ORDER_TYPE_TF_BUY_STOP                   = 4
  ORDER_TYPE_TF_SELL_STOP                  = 5
  ORDER_TYPE_TF_BUY_STOP_LIMIT             = 6
  ORDER_TYPE_TF_SELL_STOP_LIMIT            = 7
  ORDER_TYPE_TF_CLOSE_BY                   = 8
```

### Ejemplo 3a: consultar ENUMs de eventos de streaming

```text
> enum SUB_ENUM_ORDER_TYPE
```

Los eventos de streaming pueden utilizar tipos `SUB_ENUM_*`; las funciones de trading, como `order_send` u `order_modify`, pueden usar ENUMs `ENUM_*_TF`. Comprueba siempre el tipo esperado por el mensaje o método concreto.

```text
ENUM: SUB_ENUM_ORDER_TYPE
===========================================================
  SUB_ORDER_TYPE_BUY                       = 0
  SUB_ORDER_TYPE_SELL                      = 1
  SUB_ORDER_TYPE_BUY_LIMIT                 = 2
  SUB_ORDER_TYPE_SELL_LIMIT                = 3
  SUB_ORDER_TYPE_BUY_STOP                  = 4
  SUB_ORDER_TYPE_SELL_STOP                 = 5
  SUB_ORDER_TYPE_BUY_STOP_LIMIT            = 6
  SUB_ORDER_TYPE_SELL_STOP_LIMIT           = 7
  SUB_ORDER_TYPE_CLOSE_BY                  = 8
```

### Ejemplo 4: buscar tipos relacionados con posiciones

```text
> search Position
```

Busca tipos cuyo nombre contenga `Position`; también puedes inspeccionar los resultados uno por uno.

```text
FOUND 16 TYPES MATCHING 'Position':
-----------------------------------------------------------
    1. OnPositionProfitData
    2. OnPositionProfitPositionInfo
    3. OnPositionProfitReply
    4. OnPositionProfitRequest
    5. OnPositionsAndPendingOrdersTicketsData
    6. OnPositionsAndPendingOrdersTicketsReply
    7. OnPositionsAndPendingOrdersTicketsRequest
    8. OnTradePositionInfo
    9. OnTradePositionUpdate
   10. PositionHistoryInfo
   11. PositionInfo
   12. PositionsHistoryData
   13. PositionsHistoryReply
   14. PositionsHistoryRequest
   15. PositionsTotalData
   16. PositionsTotalReply
```

### Ejemplo 5: mostrar todos los tipos disponibles

```text
> list
```

Para limitar la salida, usa filtros como `list --request`, `list --reply`, `list --data` o `list --info`.

```text
AVAILABLE PROTOBUF TYPES (216)
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 types):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 types):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 types):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 types):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

### Ejemplo 6: localizar campos `double`

```text
> findtype double
```

Devuelve los tipos y campos cuyo tipo protobuf es `double`.

```text
FIELDS OF TYPE 'double' (228 fields):
===========================================================

  AccountInfoDoubleData:
    - requested_value

  AccountSummaryData:
    - account_balance
    - account_credit
    - account_equity

  DealHistoryData:
    - commission
    - fee
    - price
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  PositionInfo:
    - position_commission
    - price_current
    - price_open
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  ... (and more)
```

### Ejemplo 7: averiguar dónde se usa un ENUM

```text
> whereenum ENUM_ORDER_TYPE_TF
```

Úsalo para encontrar los mensajes y estructuras que hacen referencia al ENUM.

```text
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

### Ejemplo 8: exportar un tipo a JSON

```text
> export PositionInfo
```

El inspector exporta la estructura del tipo en formato JSON para documentarla o procesarla con otra herramienta.

```text
TYPE: PositionInfo (JSON export)
===========================================================
{
  "type_name": "PositionInfo",
  "full_name": "mt5_term_api.PositionInfo",
  "fields": [
    {
      "number": 1,
      "name": "index",
      "type": "uint32",
      "label": "optional"
    },
    {
      "number": 2,
      "name": "ticket",
      "type": "uint64",
      "label": "optional"
    },
    {
      "number": 12,
      "name": "type",
      "type": "BMT5_ENUM_POSITION_TYPE",
      "label": "optional",
      "enum_name": "BMT5_ENUM_POSITION_TYPE",
      "enum_values": {
        "BMT5_POSITION_TYPE_BUY": 0,
        "BMT5_POSITION_TYPE_SELL": 1
      }
    },
    ...
  ]
}
```

### Ejemplo 9: consultar estadísticas

```text
> stats
```

Muestra métricas como el número de tipos y ENUMs y el recuento de campos agrupados por tipo.

```text
PROTOBUF INSPECTOR STATISTICS
===========================================================

Message Types: 216 total
-----------------------------------------------------------
  Request         :  64 types
  Reply           :  60 types
  Data            :  61 types
  Info            :  12 types
  Other           :  19 types

Enum Types: 60 total
-----------------------------------------------------------
  Total enum values  : 644

  Top 5 largest enums:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 values
    SymbolInfoDoubleProperty                 :  60 values
    SymbolInfoIntegerProperty                :  37 values
    EnumOpenTerminalChartWithEaChatPeriod    :  22 values
    BMT5_ENUM_DEAL_TYPE                      :  18 values

Field Types: 167 distinct types
-----------------------------------------------------------
  Top 10 most common field types:
    double               : 228 fields
    string               : 167 fields
    int64                :  66 fields
    error                :  62 fields
    int32                :  53 fields
    timestamp            :  49 fields
    uint64               :  43 fields
    bool                 :  36 fields
    uint32               :  24 fields
    bmt5_enum_order_type :   4 fields

Total Fields: 945
===========================================================
```

### Ejemplo 10: listar solo tipos Request

```text
> list --request
```

Filtra los mensajes de solicitud, útiles para identificar el cuerpo que requiere un método gRPC.

```text
REQUEST TYPES
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    4. AccountSummaryRequest
    5. AllHistoryOrdersRequest
    6. AttachEaRequest
    7. CheckConnectRequest
    8. ConnectByTokenRequest
    9. ConnectExRequest
   10. ConnectRequest
   11. MarketBookAddRequest
   12. MarketBookGetRequest
   13. OpenedOrdersRequest
   14. OrderCalcMarginRequest
   15. OrderCalcProfitRequest
   16. OrderCheckRequest
   17. OrderCloseRequest
   18. OrderModifyRequest
   19. OrderSendRequest
   20. SymbolInfoDoubleRequest
    ... (and more)
```

---

## 📦 Casos de uso habituales

### CASO DE USO 1: «Error: no se encontró el campo»

**Problema:** tu código lee `position.balance`, pero no funciona.

**Solución:**
```
> field balance
```

**Resultado:** muestra qué tipos contienen realmente un campo `balance`.
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Corrección:** `balance` pertenece a la cuenta, no a una posición. Lee `AccountSummaryData.account_balance` mediante `MT5Service.get_account_summary()` o `MT5Sugar.balance`.

---

### CASO DE USO 2: «¿Qué campos tiene X?»

**Problema:** no sabes qué datos contiene `PositionInfo`.

**Solución:**
```
> PositionInfo
```

**Resultado:** muestra los 20 campos: `ticket`, `type`, `symbol`, `profit`, entre otros.

---

### CASO DE USO 3: «¿Qué valores ENUM son válidos?»

**Problema:** no sabes qué valor usar en `order_type`.

**Solución:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Resultado:** muestra todos los valores:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### CASO DE USO 4: «Buscar tipos relacionados con posiciones»

**Problema:** estás explorando la API y necesitas ver todas las estructuras relacionadas con posiciones.

**Solución:**
```
> search Position
```

**Resultado:** muestra los 16 tipos cuyo nombre contiene `Position`.

---

### CASO DE USO 5: «Explorar lo que hay disponible»

**Problema:** acabas de empezar con la API y quieres explorar sus tipos.

**Solución:**
```
> list
```

**Resultado:** muestra todos los tipos disponibles, agrupados por categoría.

---

### CASO DE USO 6: «Encontrar todos los campos de precio»

**Problema:** quieres localizar todos los campos relacionados con precios en la API.

**Solución:**
```
> findtype double
```

**Resultado:** muestra todos los campos de tipo `double` —precios, volúmenes, beneficios y otros— agrupados por tipo.

---

### CASO DE USO 7: «¿Dónde se usa este ENUM?»

**Problema:** tienes un ENUM y necesitas saber qué tipos lo utilizan.

**Solución:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Resultado:** muestra todos los tipos y campos que usan este ENUM.

---

### CASO DE USO 8: «Generar documentación»

**Problema:** necesitas documentar la estructura de un tipo para tu equipo o para herramientas externas.

**Solución:**
```
> export PositionInfo
```

**Resultado:** genera la estructura JSON completa, incluidos los números de campo, los tipos y los valores ENUM.

---

## ℹ️ Estadísticas

Al ejecutar el inspector, el comando `stats` resume el paquete protobuf disponible. Estas cifras son una instantánea y pueden cambiar según la versión instalada:

- **Tipos de mensaje:** 216 tipos de mensajes protobuf de MT5 gRPC.
- **ENUMs:** 60, con 644 valores.
- **Campos:** 945 en total.
- **Tipos de campo:** 167 tipos protobuf distintos.
- **Cobertura:** 100 % de los módulos MT5 gRPC examinados.

## ENUMs importantes

| Nombre del ENUM | Descripción | Valores habituales |
|---|---|---|
| `ENUM_ORDER_TYPE_TF` | Tipos de orden para funciones de trading | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 valores) |
| `TMT5_ENUM_ORDER_TYPE` | Tipos de orden para `order_send` | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, etc. (9 valores) |
| `SUB_ENUM_ORDER_TYPE` | Tipos de orden en eventos de streaming | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, etc. (9 valores) |
| `BMT5_ENUM_POSITION_TYPE` | Dirección de la posición | BMT5_POSITION_TYPE_BUY, …_SELL (2 valores) |
| `BMT5_ENUM_ORDER_STATE` | Estados de las órdenes | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 valores) |
| `SUB_ENUM_DEAL_TYPE` | Tipos de operación en streaming | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, etc. (18 valores) |
| `BMT5_ENUM_DEAL_REASON` | Motivo de ejecución de la operación | Client, Expert, SL, TP, Mobile (11 valores) |
| `BMT5_ENUM_POSITION_REASON` | Motivo de apertura de la posición | Client, Mobile, Web, Expert, SL, TP, SO (7 valores) |
| `SymbolInfoDoubleProperty` | Propiedades de precio del símbolo | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 valores) |
| `SymbolInfoIntegerProperty` | Propiedades enteras del símbolo | DIGITS, SPREAD, TRADE_MODE, etc. (37 valores) |
| `AccountInfoDoublePropertyType` | Propiedades double de la cuenta | BALANCE, EQUITY, MARGIN, etc. (14 valores) |

Los prefijos de los ENUM indican el contexto en el que se usan:

- `TMT5_*` / `ENUM_*_TF`: ENUMs de las funciones de trading (`order_send`, `order_calc_*`).
- `BMT5_*`: ENUMs base de MT5 para posiciones, órdenes, historial y motivos.
- `SUB_*`: ENUMs de suscripciones y eventos en tiempo real.

## Funcionalidades

- Navegación interactiva por tipos protobuf.
- Búsqueda de tipos y campos.
- Inspección de ENUMs y de sus usos.
- Filtrado por categorías de mensajes.
- Exportación de estructuras a JSON.
- Estadísticas del esquema detectado.

También incluye búsqueda sin distinguir mayúsculas y minúsculas, coincidencias parciales de campos, etiquetas de categoría, números de campo protobuf y sugerencias cuando no se encuentra un tipo.

## Ejemplo de sesión interactiva

```bash
$ cd examples
$ python main.py inspect

===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

> search Order
FOUND 40 TYPES MATCHING 'Order':
-----------------------------------------------------------
    1. AllHistoryOrdersData
    2. HistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
    5. OpenedOrdersData
    6. OrderCalcMarginRequest
    7. OrderCheckRequest
    8. OrderCloseRequest
    9. OrderModifyRequest
   10. OrderSendRequest
   ...

> OpenedOrderInfo
===========================================================
TYPE: OpenedOrderInfo
===========================================================
FIELDS (24):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 price_current                  : double
  #  4 price_open                     : double
  #  5 stop_limit                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 volume_current                 : double
  #  9 volume_initial                 : double
  # 10 magic_number                   : int64
  # 11 reason                         : int32
  # 12 type                           : BMT5_ENUM_ORDER_TYPE
  # 13 state                          : BMT5_ENUM_ORDER_STATE
  # 14 time_expiration                : Timestamp
  # 15 time_setup                     : Timestamp
  # 16 time_done                      : Timestamp
  # 17 type_filling                   : BMT5_ENUM_ORDER_TYPE_FILLING
  # 18 type_time                      : BMT5_ENUM_ORDER_TYPE_TIME
  # 19 position_id                    : int64
  # 20 position_by_id                 : int64
  # 21 symbol                         : string
  # 22 external_id                    : string
  # 23 comment                        : string
  # 24 account_login                  : int64

> field magic
EXACT MATCH: field 'magic' found in:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

PARTIAL MATCHES (field contains 'magic'):
-----------------------------------------------------------
    1. MrpcMqlTradeRequest
    2. OpenedOrderInfo
    3. OrderHistoryData
    4. PositionInfo

> enum BMT5_ENUM_ORDER_STATE
===========================================================
ENUM: BMT5_ENUM_ORDER_STATE
===========================================================
  BMT5_ORDER_STATE_STARTED                 = 0
  BMT5_ORDER_STATE_PLACED                  = 1
  BMT5_ORDER_STATE_CANCELED                = 2
  BMT5_ORDER_STATE_PARTIAL                 = 3
  BMT5_ORDER_STATE_FILLED                  = 4
  BMT5_ORDER_STATE_REJECTED                = 5
  BMT5_ORDER_STATE_EXPIRED                 = 6
  BMT5_ORDER_STATE_REQUEST_ADD             = 7
  BMT5_ORDER_STATE_REQUEST_MODIFY          = 8
  BMT5_ORDER_STATE_REQUEST_CANCEL          = 9

> whereenum ENUM_ORDER_TYPE_TF
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] Goodbye!
```

---

## Detalles de implementación

El inspector usa reflection de Python para examinar los módulos protobuf generados:

1. Registra todos los tipos protobuf al iniciar.
2. Construye índices en memoria para relacionar nombres de campos con tipos, tipos de campos con campos y ENUMs con sus usos.
3. Permite buscar y consultar esos datos de inmediato.
4. Presenta los resultados con su estructura y metadatos.
5. Exporta estructuras JSON con todos sus metadatos.

**Archivo fuente:** `examples/0_common/16_protobuf_inspector.py`

**Módulos examinados:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (eventos de streaming y ENUMs `SUB_ENUM_*`)
- `mt5_term_api_connection_pb2` (gestión de conexiones)

## Notas técnicas

- **No requiere conexión con MT5:** es una herramienta local que inspecciona definiciones de tipos.
- **Cobertura completa:** examina todos los tipos y ENUMs de los módulos MT5 gRPC indicados.
- **Búsqueda inmediata:** utiliza índices en memoria para localizar tipos y campos.
- **Solo para desarrollo:** no está pensada para ejecutarse en producción.
- **Reflection de Python:** usa la API `DESCRIPTOR` de protobuf para la introspección.
- **Exportación JSON:** las estructuras exportadas se pueden usar con herramientas externas de documentación.

## Cuándo usar esta herramienta

**Úsala para:**

- Aprender la estructura de la API gRPC de MT5.
- Depurar errores «field not found».
- Explorar los tipos protobuf disponibles.
- Consultar valores ENUM.
- Encontrar los tipos Request y Reply correctos para una llamada de API.
- Entender la estructura de los mensajes antes de escribir código.
- Localizar todos los campos de un tipo protobuf, por ejemplo, los de tipo `double`.
- Averiguar dónde se usa un ENUM en la API.
- Generar documentación de tipos y analizar estadísticas de la API.

**No la uses para:**

- Inspeccionar datos en tiempo de ejecución; para eso, usa un depurador.
- Ejecutar funciones de desarrollo en producción.
- Comprobar la conectividad de la API; para eso, usa una conexión de demostración.

## Consejos

1. Empieza por `search <keyword>` si conoces el área que buscas.
2. Usa `field <name>` si conoces el campo, pero no el tipo.
3. Consulta los ENUMs pronto; conocer sus valores evita errores.
4. Usa `list` para explorar los tipos disponibles.
5. Las búsquedas no distinguen mayúsculas y minúsculas.
6. Filtra los resultados con `list --request`.
7. Usa `findtype double` para localizar campos de precio y volumen.
8. Usa `whereenum` para ver dónde se utilizan los ENUMs.
9. Usa `export` para generar JSON y documentar estructuras.
10. Consulta `stats` para obtener un resumen del esquema.

## Flujo rápido de trabajo

**Flujo para empezar a explorar la API:**

```bash
# 1. Inicia el inspector
cd examples
python main.py inspect

# 2. Explora lo que hay disponible
> list

# 3. Busca lo que necesitas
> search Position

# 4. Inspecciona un tipo
> PositionInfo

# 5. Consulta los valores de un ENUM
> enum ENUM_ORDER_TYPE_TF

# 6. Busca tipos relacionados
> field ticket

# 7. Busca campos por tipo
> findtype double

# 8. Consulta dónde se usa un ENUM
> whereenum ENUM_ORDER_TYPE_TF

# 9. Obtén estadísticas detalladas
> stats

# 10. Exporta a JSON
> export PositionInfo
```

---

## Aprendizaje guiado

**Objetivo:** averiguar qué necesitas para cerrar una posición.

```text
> field ticket
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYPE: OrderCloseRequest
===========================================================
FIELDS (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# Con esto ya sabes:
# - Cierra con OrderCloseRequest (ticket, volumen parcial opcional y slippage)
# - Recibirás OrderCloseReply; para confirmar el éxito, comprueba returned_code == 10009
#   (consulta RETURN_CODES_REFERENCE.md)
# - En la práctica, MT5Sugar.close_position(ticket) se encarga de estos pasos
```

## Solución de problemas

**P: No se encuentra un tipo**

```text
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**R:** usa `search` con una parte del nombre para encontrar tipos parecidos.

**P: Coinciden varios tipos**

```text
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**R:** elige el tipo concreto que necesitas, por ejemplo, `OpenedOrderInfo` para una orden abierta o pendiente.

**P: ¿En qué se diferencian `OpenedOrderInfo` y `OrderSendRequest`?**

**R:** inspecciónalos con la herramienta:

- `OpenedOrderInfo`: información sobre una orden existente (24 campos: estado, marcas de tiempo, tipo, etc.).
- `OrderSendRequest`: solicitud para crear una orden (13 campos con sus parámetros).

Como regla general, `*Request` es la entrada de un método API, `*Reply` su respuesta, `*Info` describe entidades y `*Data` contiene datos devueltos en una respuesta.

**P: ¿Qué campos son `double` y cuáles `int64`?**

**R:** busca por tipo de campo:

```text
> findtype double    # Campos de precio, volumen y beneficio
> findtype int64     # Campos de ID, magic y ticket
> findtype string    # Campos de texto, como symbol y comment
```

**P: ¿Dónde se usa un ENUM?**

**R:** usa `whereenum`:

```text
> whereenum ENUM_ORDER_TYPE_TF
# Muestra todos los tipos y campos que usan este ENUM
```

## Referencia rápida de comandos

```
COMANDOS BÁSICOS:
  list               - Mostrar todos los tipos
  list --request     - Mostrar solo los tipos Request
  <TypeName>         - Inspeccionar la estructura de un tipo
  search <text>      - Buscar tipos por nombre
  field <name>       - Buscar tipos que contengan un campo
  enum <name>        - Mostrar los valores de un ENUM

MÁS COMANDOS:
  findtype <type>    - Buscar campos por tipo
  whereenum <name>   - Buscar dónde se usa un ENUM
  export <TypeName>  - Exportar a JSON
  stats              - Mostrar estadísticas

NAVEGACIÓN:
  help               - Mostrar la ayuda
  exit               - Salir del inspector
```

---

**Próximos pasos:**

- Ejecuta `python main.py inspect` y explora la herramienta.
- Consulta la [descripción general principal de MT5Account](../MT5Account/MT5Account.Master.Overview.md) para ver la documentación completa de la API.
- Prueba los ejemplos de demostración de `examples/`.
- Consulta [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) para ver los códigos de error.
- Consulta [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) para ver ejemplos de código.
