# Protobuf Inspector — Interactive na Type Explorer

> **Interactive na developer utility para galugarin ang mga uri, field, enum, at data structure ng MT5 protobuf mula sa MT5 gRPC API**

---

## 🏛️ Ano ang Ginagawa ng Tool na Ito

Ang Protobuf Inspector ay **interactive command-line tool** na tumutulong sa iyong galugarin ang istruktura ng MT5 gRPC API:

- Interactive search para sa type, field, at enum
- Real-time inspection ng protobuf message structure
- Field-level discovery — hanapin kung aling type ang may partikular na field
- Field type discovery — hanapin ang field ayon sa data type (double, string, enum, atbp.)
- Enum value exploration — tingnan ang lahat ng posibleng enum value
- Enum usage tracking — hanapin kung saan ginagamit ang isang enum
- Type browsing na may filter — ilista ang type ayon sa kategorya
- JSON export — i-export ang type structure para sa dokumentasyon
- Statistics analysis — field type, bilang ng enum, komprehensibong metric

!!! note "Ang mga bilang sa gabay na ito ay live snapshot"
    Ang mga bilang at sample output sa ibaba ay nakuha mula sa kasalukuyang protobuf package na `MetaRpcMT5`. **Dumaragdag ang mga ito habang umuunlad ang API**, kaya maaaring iba ang total sa run mo — patakbuhin ang `stats` at ang mga command mismo para sa live na halaga. Pareho pa rin ang mga command at workflow.

---

## 🏁 Pagsisimula

### Pagpapatakbo ng Inspector

```bash
cd examples
python main.py inspect
```

Makikita mo ang interactive prompt:

```
===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

  Discovered 216 protobuf message types
  Discovered 60 enum types

  Type 'help' to see available commands
  Type 'list' to see all types
===========================================================

>
```

---

## 🧰 Mga Available na Command

| Command | Paglalarawan | Halimbawa |
|---------|-------------|---------|
| `list` o `ls` | Ipakita ang lahat ng available na protobuf type | `list` |
| `list --request` | Ipakita lang ang Request type | `list --request` |
| `list --reply` | Ipakita lang ang Reply type | `list --reply` |
| `list --data` | Ipakita lang ang Data type | `list --data` |
| `list --info` | Ipakita lang ang Info type | `list --info` |
| `<TypeName>` | Suriin ang istruktura ng partikular na type | `PositionInfo` |
| `search <text>` o `find <text>` | Maghanap ng type na may tekstong ito | `search Order` |
| `field <name>` | Hanapin ang lahat ng type na may field na ito | `field ticket` |
| `findtype <type>` | Hanapin ang lahat ng field ng partikular na type | `findtype double` |
| `enum <name>` | Ipakita ang lahat ng enum value | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Hanapin kung saan ginagamit ang enum | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | I-export ang type structure sa JSON | `export PositionInfo` |
| `stats` | Ipakita ang detalyadong statistics | `stats` |
| `help` o `?` | Ipakita ang help message | `help` |
| `exit` o `quit` | Lumabas sa inspector | `exit` |

---

## Praktikal na Halimbawa

### Halimbawa 1: Alamin kung anong field ang mayroon ang PositionInfo

**Command:**
```
> PositionInfo
```

**Output:**
```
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

---

### Halimbawa 2: Alamin kung aling type ang may field na "ticket"

**Command:**
```
> field ticket
```

**Output:**
```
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

---

### Halimbawa 3: Tingnan ang lahat ng ORDER_TYPE enum value

**Command:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Output:**
```
ENUM: ENUM_ORDER_TYPE_TF
===========================================================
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

---

### Halimbawa 3a: Lihat enum ORDER_TYPE para sa event streaming

**Command:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Output:**
```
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

**Tandaan:** Gamitin ang enum na `SUB_ENUM_*` para sa event streaming (`on_trade`, `on_trade_transaction`, atbp.), at ang enum na `ENUM_*_TF` para sa trading function (`order_send`, `order_modify`, atbp.).

---

### Halimbawa 4: Hanapin ang lahat ng type na may kaugnayan sa "Position"

**Command:**
```
> search Position
```

**Output:**
```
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

---

### Halimbawa 5: Ipakita ang lahat ng available na type

**Command:**
```
> list
```

**Output:**
```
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

---

### Halimbawa 6: Hanapin ang lahat ng double field

**Command:**
```
> findtype double
```

**Output:**
```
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

---

### Halimbawa 7: Hanapin kung saan ginagamit ang enum

**Command:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Output:**
```
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### Halimbawa 8: Ekspor tipe sa JSON

**Command:**
```
> export PositionInfo
```

**Output:**
```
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

---

### Halimbawa 9: Ipakita ang statistics

**Command:**
```
> stats
```

**Output:**
```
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

---

### Halimbawa 10: Ilista lamang ang Request type

**Command:**
```
> list --request
```

**Output:**
```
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

## 📦 Karaniwang Use Case

### USE CASE 1: "Nakukuha ang error na 'field not found'"

**Problema:** Binabasa ng code mo ang `position.balance` pero hindi ito gumagana

**Solusyon:**
```
> field balance
```

**Resulta:** Ipinapakita kung aling type ang talagang may balance field
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Ayos:** Nasa account ang balance, hindi sa posisyon — basahin ang `AccountSummaryData.account_balance` (sa pamamagitan ng `MT5Service.get_account_summary()` o `MT5Sugar.balance`).

---

### USE CASE 2: "Anong field ang mayroon ang X?"

**Problema:** Hindi alam kung anong data ang nasa `PositionInfo`

**Solusyon:**
```
> PositionInfo
```

**Resulta:** Ipinapakita ang lahat ng 20 field (ticket, type, symbol, profit, atbp.)

---

### USE CASE 3: "Ano ang valid na enum value?"

**Problema:** Hindi alam kung anong value ang gagamitin para sa `order_type`

**Solusyon:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Resulta:** Ipinapakita ang lahat ng value:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### USE CASE 4: "Kailangan hanapin ang position-related type"

**Problema:** Nag-e-explore ng API at kailangan makita ang lahat ng structure na may kaugnayan sa posisyon

**Solusyon:**
```
> search Position
```

**Resulta:** Ipinapakita ang 16 na type na may "Position" sa pangalan

---

### USE CASE 5: "Gusto mong mag-browse kung ano ang available"

**Problema:** Bago sa API at gusto mong mag-explore

**Solusyon:**
```
> list
```

**Resulta:** Ipinapakita ang lahat ng available na type, naka-grupo ayon sa kategorya

---

### USE CASE 6: "Kailangan ang lahat ng price field"

**Problema:** Hanapin ang lahat ng field na may kaugnayan sa presyo sa API

**Solusyon:**
```
> findtype double
```

**Resulta:** Ipinapakita ang lahat ng double field (presyo, volume, profit, atbp.) na naka-grupo ayon sa type

---

### USE CASE 7: "Saan ginagamit ang enum na ito?"

**Problema:** May enum ka na at kailangan malaman kung aling type ang gumagamit nito

**Solusyon:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Resulta:** Ipinapakita ang lahat ng type at field na gumagamit ng enum na ito

---

### USE CASE 8: "Gumawa ng dokumentasyon"

**Problema:** Kailangan idokumento ang structure ng type para sa team o external tool

**Solusyon:**
```
> export PositionInfo
```

**Resulta:** Kumpleto na JSON structure na may field number, type, at enum value

---

## ℹ️ Statistik

Kapag pinapatakbo mo ang inspector, binibigyan ka nito ng kumpletong coverage ng kasalukuyang protobuf package:

- **Total Message Type:** 216 (lahat ng MT5 gRPC protobuf message type)
- **Total Enum:** 60 (may 644 enum value)
- **Total Field:** 945 (sa lahat ng type)
- **Field Type:** 167 magkakaibang protobuf type
- **Coverage:** 100% ng na-scan na MT5 gRPC module

---

## Mahalagang Enum (Madalas Gamitin)

| Pangalan ng Enum | Paglalarawan | Karaniwang Value |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Uri ng order (trade function) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 value) |
| `TMT5_ENUM_ORDER_TYPE` | Uri ng order (`order_send`) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, atbp. (9 value) |
| `SUB_ENUM_ORDER_TYPE` | Uri ng order (streaming event) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, atbp. (9 value) |
| `BMT5_ENUM_POSITION_TYPE` | Direksyon ng posisyon | BMT5_POSITION_TYPE_BUY, …_SELL (2 value) |
| `BMT5_ENUM_ORDER_STATE` | State ng order | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 value) |
| `SUB_ENUM_DEAL_TYPE` | Uri ng deal (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, atbp. (18 value) |
| `BMT5_ENUM_DEAL_REASON` | Dahilan ng deal execution | Client, Expert, SL, TP, Mobile (11 value) |
| `BMT5_ENUM_POSITION_REASON` | Bakit binuksan ang posisyon | Client, Mobile, Web, Expert, SL, TP, SO (7 value) |
| `SymbolInfoDoubleProperty` | Double property ng presyo ng symbol | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 value) |
| `SymbolInfoIntegerProperty` | Integer property ng symbol | DIGITS, SPREAD, TRADE_MODE, atbp. (37 value) |
| `AccountInfoDoublePropertyType` | Double property ng account | BALANCE, EQUITY, MARGIN, atbp. (14 value) |

**Tandaan:** Ipinapahiwatig ng prefix ng enum ang konteksto ng paggamit:

- `TMT5_*` / `ENUM_*_TF` — enum ng trade function (`order_send`, `order_calc_*`)
- `BMT5_*` — base MT5 enum (posisyon, order, historical data, reason)
- `SUB_*` — subscription/streaming enum (real-time event)

---

## Mga Feature

| Feature | Paglalarawan |
|---------|-------------|
| **Case-insensitive na paghahanap** | `search Order` = `search order` |
| **Partial field matching** | Nakikita ng `field profit` ang `profit` at `take_profit` |
| **Type categorization** | Ipinapakita ang tag na `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Category filtering** | `list --request`, `list --reply`, atbp. |
| **Field type search** | Nakikita ng `findtype double` ang lahat ng double field |
| **Enum usage tracking** | Ipinapakita ng `whereenum <name>` kung saan ginagamit ang enum |
| **JSON export** | Nag-o-output ang `export <TypeName>` ng structured JSON |
| **Detalyadong statistics** | Ipinapakita ng `stats` ang komprehensibong metric |
| **Array indicator** | Suffix na `[]` para sa repeated/array field |
| **Protobuf field number** | Ipinapakita ang field `#N` para sa bawat field |
| **Smart error message** | Nagmumungkahi ng alternatibo kapag hindi mahanap ang type |

---

## Halimbawa Sesi Interaktif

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

## Mga Detalye ng Implementation

Gumagamit ang Protobuf Inspector ng Python reflection para:

1. I-register ang lahat ng protobuf type sa startup
2. Bumuo ng in-memory index para sa:
   - Field name → type mapping
   - Field type → fields mapping
   - Enum name → usage mapping
3. Magbigay ng instant search at lookup
4. I-format ang output nang malinaw at may istruktura
5. Mag-export sa JSON na may kumpletong metadata

**Source file:** `examples/0_common/16_protobuf_inspector.py`

**Mga na-scan na module:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming event, enum `SUB_ENUM_*`)
- `mt5_term_api_connection_pb2` (connection management)

---

## Teknikal na Tala

- **Hindi kailangan ng MT5 connection** — ganap na offline na tool na sumusuri sa type definition
- **Kumpletong coverage** — lahat ng type at enum mula sa na-scan na MT5 gRPC module
- **Instant search** — in-memory index para sa mabilis na lookup
- **Para sa development lang** — hindi para sa production use
- **Python reflection** — gumagamit ng protobuf DESCRIPTOR API para sa introspection
- **JSON export** — tugma sa external documentation tool

---

## Kailan Gamitin ang Tool na Ito

**Gamitin ang inspector kapag:**

- Natututo ka ng istruktura ng MT5 gRPC API
- Nagde-debug ng error na "field not found"
- Nag-e-explore ng available na protobuf type
- Naghahanap ng enum value
- Hinahanap ang tamang request/response type para sa API call
- Inuunawa ang message structure bago magsulat ng code
- Tinutukoy ang lahat ng field ng partikular na type (hal., lahat ng double field)
- Sinusubaybayan kung saan ginagamit ang enum sa buong API
- Gumagawa ng dokumentasyon para sa type
- Nag-aanalisa ng API statistics

**Huwag gamitin para sa:**

- Pagsusuri ng runtime data (gamitin ang debugger)
- Production code (development tool lang ito)
- Pagsubok ng API connectivity (gamitin ang demo connection)

---

## Mga Tip at Trick

1. **Magsimula sa search** — kung alam mo ang pangkalahatang area, `search <keyword>` muna
2. **Gamitin ang field search** — kung alam mo ang field name pero hindi ang type, `field <name>`
3. **Mag-explore ng enum nang maaga** — makakatipid sa debugging kung alam mo ang enum value
4. **Kaibigan mo ang list** — kapag na-stuck ka, `list` para mag-browse ng available type
5. **Hindi mahalaga ang case** — mas mabilis kung lowercase ang command
6. **Gamitin ang filter** — `list --request` para sa kailangan mo lang
7. **Maghanap ayon sa type** — `findtype double` para makita ang lahat ng presyo/volume field
8. **Subaybayan ang enum usage** — ipinapakita ng `whereenum` ang ugnayan ng type
9. **Mag-export para sa docs** — `export` para gumawa ng JSON para sa team documentation
10. **Tingnan ang stats** — `stats` para sa overview ng API structure

---

## Mabilis na Workflow

**Workflow ng baguhan para mag-explore ng API:**

```bash
# 1. Patakbuhin ang inspector
cd examples
python main.py inspect

# 2. I-browse kung ano ang available
> list

# 3. Hanapin ang kailangan mo
> search Position

# 4. Suriin ang isang type
> PositionInfo

# 5. Tingnan ang enum value
> enum ENUM_ORDER_TYPE_TF

# 6. Hanapin ang kaugnay na type
> field ticket

# 7. Hanapin ang field ayon sa type
> findtype double

# 8. Tingnan ang paggamit ng enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. Kunin ang detalyadong stats
> stats

# 10. I-export sa JSON
> export PositionInfo
```

---

## Halimbawa ng Learning Session

**Layunin:** "Gusto kong isara ang isang posisyon — ano ang kailangan ko?"

```bash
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

# Ngayon alam mo na:
# - Isasara sa pamamagitan ng OrderCloseRequest (ticket, opsyonal na partial volume, slippage)
# - Makakakuha ka ng OrderCloseReply — tingnan ang returned_code == 10009 para sa success
#   (tingnan ang RETURN_CODES_REFERENCE.md)
# - Sa praktikal, bina-wrap ng MT5Sugar.close_position(ticket) ang lahat nito para sa iyo
```

---

## Troubleshooting

**T: Hindi mahanap ang type**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**S:** Gamitin ang `search` na may partial na pangalan para makahanap ng katulad na type

---

**T: Maraming type ang tumutugma**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**S:** Piliin ang partikular na type na tinutukoy mo (hal., `OpenedOrderInfo` para sa live na pending/bukas na order).

---

**T: Ano ang pagkakaiba ng OpenedOrderInfo at OrderSendRequest?**

**S:** Gamitin ang inspector:

- `OpenedOrderInfo` — impormasyon tungkol sa umiiral na order (24 field: state, time, type, atbp.)
- `OrderSendRequest` — request para gumawa ng bagong order (13 field ng order parameter)

Mga panuntunan:

- `*Request` — input para sa API method (ang ipinapadala mo)
- `*Reply` — output mula sa API method (ang natatanggap mo)
- `*Info` — structured data tungkol sa entity (posisyon, order, deal, symbol)
- `*Data` — payload data structure na ibinabalik sa loob ng reply

---

**T: Aling field ang double vs int64?**

**S:** Gamitin ang field type search:

```
> findtype double    # Lahat ng presyo/volume/profit field
> findtype int64     # Lahat ng ID/magic/ticket field
> findtype string    # Lahat ng text field (symbol, comment, atbp.)
```

---

**T: Saan ginagamit ang enum X?**

**S:** Gamitin ang enum usage search:

```
> whereenum ENUM_ORDER_TYPE_TF
# Ipinapakita ang lahat ng type at field na gumagamit ng enum na ito
```

---

## Mabilisang Command Reference

```
PANGUNAHING COMMAND:
  list               - Ipakita ang lahat ng type
  list --request     - Ipakita lang ang Request type
  <TypeName>         - Suriin ang structure ng type
  search <text>      - Hanapin ang type ayon sa pangalan
  field <name>       - Hanapin ang type na may field
  enum <name>        - Ipakita ang enum value

IBA PANG COMMAND:
  findtype <type>    - Hanapin ang field ayon sa type
  whereenum <name>   - Hanapin ang paggamit ng enum
  export <TypeName>  - I-export sa JSON
  stats              - Ipakita ang statistics

NAVIGATION:
  help               - Ipakita ang tulong
  exit               - Lumabas sa inspector
```

---

**Susunod na hakbang:**

- Patakbuhin ang `python main.py inspect` at mag-explore!
- Tingnan ang [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) para sa kumpletong dokumentasyon ng API
- Subukan ang mga demo sa `examples/`
- Tingnan ang [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) para sa error code
- Tingnan ang [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) para sa coding example
