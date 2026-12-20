# Protobuf Inspector — Interactive Type Explorer (protobuf types دریافت)

> **MT5 gRPC API سے protobuf types، fields، enums اور data structures explore کرنے کے لیے interactive developer utility**

---

## 🏛️ یہ ٹول کیا کرتا ہے

Protobuf Inspector ایک **interactive command-line tool** ہے جو MT5 gRPC API کی structure سمجھنے میں مدد کرتا ہے:

- types، fields اور enums کی interactive search
- protobuf message structures کی real-time inspection
- Field-level discovery — کون سے types میں مخصوص fields ہیں
- Field type discovery — data type سے fields (double، string، enum، وغیرہ)
- Enum values explore — تمام ممکنہ enum values
- Enum usage tracking — enums کہاں استعمال ہوتے ہیں
- filters کے ساتھ types browse — category سے فہرست
- JSON export — documentation کے لیے structures
- Statistics — field types، enum counts، comprehensive metrics

!!! note "اس گائیڈ میں اعداد live snapshot ہیں"
    نیچے کے counts اور sample outputs موجودہ `MetaRpcMT5` protobuf package سے لیے گئے۔ API بدلنے پر یہ **بڑھتے ہیں**، اس لیے آپ کے run میں مختلف totals ہوسکتے ہیں — live values کے لیے خود `stats` اور commands چلائیں۔ commands اور workflow یکساں رہتے ہیں۔

---

## 🏁 شروعات

### Inspector چلانا

```bash
cd examples
python main.py inspect
```

آپ کو interactive prompt نظر آئے گا:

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

## 🧰 دستیاب commands

| Command | وضاحت | Example |
|---------|-------------|---------|
| `list` یا `ls` | تمام دستیاب protobuf types | `list` |
| `list --request` | صرف Request types | `list --request` |
| `list --reply` | صرف Reply types | `list --reply` |
| `list --data` | صرف Data types | `list --data` |
| `list --info` | صرف Info types | `list --info` |
| `<TypeName>` | مخصوص type کی structure دیکھیں | `PositionInfo` |
| `search <text>` یا `find <text>` | متن والے types تلاش | `search Order` |
| `field <name>` | مخصوص field رکھنے والے types | `field ticket` |
| `findtype <type>` | اس data type والے تمام fields | `findtype double` |
| `enum <name>` | enum کی تمام values | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | enum کہاں استعمال | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | structure JSON میں export | `export PositionInfo` |
| `stats` | تفصیلی شماریات | `stats` |
| `help` یا `?` | مدد کا پیغام | `help` |
| `exit` یا `quit` | inspector بند | `exit` |

---

## عملی مثالیں

### مثال 1: `PositionInfo` میں کون سے fields ہیں؟

**کمانڈ:**
```
> PositionInfo
```

**نتیجہ:**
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

### مثال 2: کون سے types میں `ticket` field ہے؟

**کمانڈ:**
```
> field ticket
```

**نتیجہ:**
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

### مثال 3: تمام `ORDER_TYPE` enum values

**کمانڈ:**
```
> enum ENUM_ORDER_TYPE_TF
```

**نتیجہ:**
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

### مثال 3a: streaming event کا `ORDER_TYPE` enum

**کمانڈ:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**نتیجہ:**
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

**نوٹ:** streaming events (`on_trade`, `on_trade_transaction`, وغیرہ) کے لیے `SUB_ENUM_*`؛ trading functions (`order_send`, `order_modify`, وغیرہ) کے لیے `ENUM_*_TF`۔

---

### مثال 4: `"Position"` سے متعلق تمام types

**کمانڈ:**
```
> search Position
```

**نتیجہ:**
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

### مثال 5: تمام دستیاب types

**کمانڈ:**
```
> list
```

**نتیجہ:**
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

### مثال 6: تمام `double` fields

**کمانڈ:**
```
> findtype double
```

**نتیجہ:**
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

### مثال 7: enum کہاں استعمال ہو رہا ہے؟

**کمانڈ:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**نتیجہ:**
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

### مثال 8: type کو JSON میں export

**کمانڈ:**
```
> export PositionInfo
```

**نتیجہ:**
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

### مثال 9: شماریات دیکھنا

**کمانڈ:**
```
> stats
```

**نتیجہ:**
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

### مثال 10: صرف Request types

**کمانڈ:**
```
> list --request
```

**نتیجہ:**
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

## 📦 عام use cases

### USE CASE 1: `'field not found'` error

**مسئلہ:** کوڈ `position.balance` پڑھتا ہے مگر کام نہیں کرتا

**حل:**
```
> field balance
```

**نتیجہ:** دکھاتا ہے balance field واقعی کس type میں ہے
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**درست راستہ:** balance position پر نہیں، account پر — `AccountSummaryData.account_balance` (`MT5Service.get_account_summary()` یا `MT5Sugar.balance`)۔

---

### USE CASE 2: "X میں کون سے fields ہیں؟"

**مسئلہ:** `PositionInfo` میں کیا ڈیٹا ہے معلوم نہیں

**حل:**
```
> PositionInfo
```

**نتیجہ:** تمام 20 fields (ticket, type, symbol, profit, وغیرہ)

---

### USE CASE 3: "enum کی درست values کیا ہیں؟"

**مسئلہ:** `order_type` کے لیے کون سی value دیں معلوم نہیں

**حل:**
```
> enum ENUM_ORDER_TYPE_TF
```

**نتیجہ:** تمام values:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### USE CASE 4: "position سے متعلق types چاہییں"

**مسئلہ:** API explore کرتے ہوئے position structures کی فہرست

**حل:**
```
> search Position
```

**نتیجہ:** نام میں "Position" والے 16 types

---

### USE CASE 5: "کیا دستیاب ہے دیکھنا چاہتا ہوں"

**مسئلہ:** API میں نئے، سب کچھ browse کرنا

**حل:**
```
> list
```

**نتیجہ:** تمام types، category کے لحاظ سے گروپ

---

### USE CASE 6: "تمام price fields چاہئیں"

**مسئلہ:** API میں قیمت/حجم سے متعلق double fields تلاش

**حل:**
```
> findtype double
```

**نتیجہ:** تمام double fields (قیمتیں، volumes، profits، وغیرہ) type کے لحاظ سے

---

### USE CASE 7: "یہ enum کہاں استعمال؟"

**مسئلہ:** enum ہے، کون سے types اسے استعمال کرتے ہیں؟

**حل:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**نتیجہ:** اس enum والے تمام types اور fields

---

### USE CASE 8: "documentation بنانا"

**مسئلہ:** ٹیم یا باہر کے tools کے لیے type structure دستاویز کرنی ہے

**حل:**
```
> export PositionInfo
```

**نتیجہ:** field numbers، types اور enum values سمیت مکمل JSON structure

---

## ℹ️ شماریات

inspector چلانے پر موجودہ protobuf package کی مکمل coverage:

- **Total Message Types:** 216 (تمام MT5 gRPC protobuf message types)
- **Total Enums:** 60 (644 enum values سمیت)
- **Total Fields:** 945 (تمام types میں)
- **Field Types:** 167 الگ protobuf types
- **Coverage:** scan شدہ MT5 gRPC modules کا 100%

---

## اہم enums (زیادہ استعمال)

| Enum Name | وضاحت | Common Values |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | order types (trade functions) | BUY, SELL, BUY_LIMIT, … (9 values) |
| `TMT5_ENUM_ORDER_TYPE` | order types (`order_send`) | TMT5_ORDER_TYPE_BUY, … (9 values) |
| `SUB_ENUM_ORDER_TYPE` | order types (streaming) | SUB_ORDER_TYPE_BUY, … (9 values) |
| `BMT5_ENUM_POSITION_TYPE` | position سمت | BUY / SELL (2 values) |
| `BMT5_ENUM_ORDER_STATE` | order states | STARTED, PLACED, FILLED, … (10 values) |
| `SUB_ENUM_DEAL_TYPE` | deal types (streaming) | SUB_DEAL_TYPE_BUY, … (18 values) |
| `BMT5_ENUM_DEAL_REASON` | deal کی وجہ | Client, Expert, SL, TP, … (11 values) |
| `BMT5_ENUM_POSITION_REASON` | position کیوں کھلی | Client, Mobile, Expert, SL, … (7 values) |
| `SymbolInfoDoubleProperty` | symbol قیمت properties | BID, ASK, POINT, … (60 values) |
| `SymbolInfoIntegerProperty` | symbol integer properties | DIGITS, SPREAD, … (37 values) |
| `AccountInfoDoublePropertyType` | account double properties | BALANCE, EQUITY, MARGIN, … (14 values) |

**نوٹ:** enum نام کا prefix استعمال کا سیاق بتاتا ہے:

- `TMT5_*` / `ENUM_*_TF` — trading functions (`order_send`, `order_calc_*`)
- `BMT5_*` — بنیادی MT5 enums (positions، orders، history، reasons)
- `SUB_*` — subscription/streaming (real-time events)

---

## خصوصیات

| Feature | وضاحت |
|---------|-------------|
| **Case-insensitive search** | `search Order` = `search order` |
| **Partial field matching** | `field profit` → `profit` اور `take_profit` دونوں |
| **Type categorization** | `[Request]`, `[Reply]`, `[Data]`, `[Info]` tags |
| **Category filtering** | `list --request`, `list --reply`, وغیرہ |
| **Field type search** | `findtype double` — تمام double fields |
| **Enum usage tracking** | `whereenum <name>` — enum کہاں ہے |
| **JSON export** | `export <TypeName>` — structured JSON |
| **Detailed statistics** | `stats` — جامع metrics |
| **Array indicators** | repeated fields پر `[]` |
| **Protobuf field numbers** | ہر field کا `#N` |
| **Smart error messages** | type نہیں ملی تو متبادل تجویز |

---

## interactive session کی مثال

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

## implementation کی تفصیل

Protobuf Inspector Python reflection استعمال کرتا ہے:

1. startup پر تمام protobuf types register
2. in-memory indexes:
   - field نام → types
   - field type → fields
   - enum نام → usage
3. فوری search اور lookup
4. واضح structured output
5. مکمل metadata کے ساتھ JSON export

**Source file:** `examples/0_common/16_protobuf_inspector.py`

**Scan شدہ modules:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming events, SUB_ENUM_* enums)
- `mt5_term_api_connection_pb2` (connection management)

---

## تکنیکی نوٹس

- **MT5 connection ضروری نہیں** — صرف type definitions دیکھنے والا offline ٹول
- **مکمل coverage** — scan شدہ modules کی تمام types اور enums
- **فوری search** — in-memory indexes
- **صرف development** — production کے لیے نہیں
- **Python reflection** — protobuf DESCRIPTOR API
- **JSON export** — باہر کی documentation tools کے ساتھ

---

## یہ ٹول کب استعمال کریں

**inspector استعمال کریں جب:**

- MT5 gRPC API structure سیکھ رہے ہوں
- `"field not found"` errors ڈیبگ کریں
- دستیاب protobuf types explore کریں
- enum values دیکھنی ہوں
- API calls کے لیے درست request/response types تلاش کریں
- کوڈ سے پہلے message structures سمجھنی ہوں
- مخصوص type کے تمام fields (مثلاً سب `double`) چاہئیں
- API بھر میں enum usage track کریں
- types کی documentation بنانی ہو
- API statistics کا تجزیہ

**استعمال نہ کریں جب:**

- runtime ڈیٹا دیکھنا ہو (debugger)
- production کوڈ میں (development ٹول)
- connectivity ٹیسٹ (demo connection)

---

## تجاویز

1. **پہلے search** — عام علاقہ معلوم ہو تو `search <keyword>`
2. **field search** — نام معلوم، type نہیں → `field <name>`
3. **جلدی enums** — values سمجھنے سے بعد میں وقت بچے
4. **`list` مددگار** — الجھن میں دستیاب types browse
5. **case اہم نہیں** — lowercase تیز
6. **filters** — `list --request` وغیرہ
7. **type سے تلاش** — `findtype double` قیمت/volume fields
8. **`whereenum`** — types کے درمیان تعلق
9. **`export`** — ٹیم docs کے لیے JSON
10. **`stats`** — API structure کا overview

---

## فوری شروعات workflow

**API explore کرنے کے لیے ابتدائی workflow:**

```bash
# 1. Start the inspector
cd examples
python main.py inspect

# 2. Browse what's available
> list

# 3. Search for what you need
> search Position

# 4. Inspect a type
> PositionInfo

# 5. Check enum values
> enum ENUM_ORDER_TYPE_TF

# 6. Find related types
> field ticket

# 7. Find fields by type
> findtype double

# 8. Check enum usage
> whereenum ENUM_ORDER_TYPE_TF

# 9. Get detailed stats
> stats

# 10. Export to JSON
> export PositionInfo
```

---

## سیکھنے کی session کی مثال

**ہدف:** "position بند کرنی ہے، کیا چاہیے؟"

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

# اب معلوم:
# - بند کرنے کے لیے OrderCloseRequest (ticket، اختیاری partial volume، slippage)
# - جواب OrderCloseReply — کامیابی returned_code == 10009 (RETURN_CODES_REFERENCE.md)
# - عملی طور پر MT5Sugar.close_position(ticket) یہ سب wrap کرتا ہے
```

---

## troubleshooting

**سوال: type نہیں ملی**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**جواب:** جزوی نام سے `search` کر کے ملتے جلتے types دیکھیں

---

**سوال: متعدد types میچ**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**جواب:** وہی type چنیں جو مطلب ہے (مثلاً live pending order کے لیے `OpenedOrderInfo`)۔

---

**سوال: `OpenedOrderInfo` اور `OrderSendRequest` میں فرق؟**

**جواب:** inspector سے:

- `OpenedOrderInfo` — موجودہ order کی معلومات (24 fields: state، times، type، وغیرہ)
- `OrderSendRequest` — نیا order بنانے کی درخواست (13 parameter fields)

اصول:

- `*Request` — API method کا input (آپ بھیجتے ہیں)
- `*Reply` — API method کا output (واپس ملتا ہے)
- `*Info` — entities کی structured معلومات (position، order، deal، symbol)
- `*Data` — replies کے اندر payload structures

---

**سوال: کون سے fields `double` بمقابلہ `int64`؟**

**جواب:** field type search:

```
> findtype double    # All price/volume/profit fields
> findtype int64     # All ID/magic/ticket fields
> findtype string    # All text fields (symbol, comment, etc.)
```

---

**سوال: enum X کہاں استعمال؟**

**جواب:** enum usage search:

```
> whereenum ENUM_ORDER_TYPE_TF
# اس enum والے تمام types اور fields
```

---

## commands کا فوری حوالہ

```
BASIC COMMANDS:
  list               - Show all types
  list --request     - Show only Request types
  <TypeName>         - Inspect type structure
  search <text>      - Find types by name
  field <name>       - Find types with field
  enum <name>        - Show enum values

MORE COMMANDS:
  findtype <type>    - Find fields by type
  whereenum <name>   - Find enum usage
  export <TypeName>  - Export to JSON
  stats              - Show statistics

NAVIGATION:
  help               - Show help
  exit               - Exit inspector
```

---

**اگلے قدم:**

- `python main.py inspect` چلائیں اور explore کریں
- مکمل API: [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)
- `examples/` میں demos آزمائیں
- error codes: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- کوڈ کی مثالیں: [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md)
