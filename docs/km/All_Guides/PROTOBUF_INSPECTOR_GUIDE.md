# Protobuf Inspector — ឧបករណ៍រុករកប្រភេទអន្តរកម្ម

> **ឧបករណ៍អ្នកអភិវឌ្ឍអន្តរកម្ម** សម្រាប់រុករកប្រភេទ protobuf MT5, វាល, enum និងរចនាសម្ព័ន្ធទិន្នន័យពី MT5 gRPC API

---

## 🏛️ ឧបករណ៍នេះធ្វើអ្វី

Protobuf Inspector គឺជា **ឧបករណ៍បន្ទាត់ពាក្យបញ្ជាអន្តរកម្ម** ដែលជួយអ្នករុករករចនាសម្ព័ន្ធ MT5 gRPC API៖

- ស្វែងរកប្រភេទ, វាល និង enum អន្តរកម្ម
- ពិនិត្យរចនាសម្ព័ន្ធសារ protobuf ក្នុងពេលវេលាពិត
- រកថាប្រភេទណាមានវាលជាក់លាក់
- រកវាលតាមប្រភេទទិន្នន័យ (double, string, enum ។ល។)
- មើលតម្លៃ enum ដែលអាចមាន
- តាមដានកន្លែងដែល enum ត្រូវបានប្រើ
- រុករកប្រភេទដោយតម្រង — បញ្ជីតាមប្រភេទ
- នាំចេញ JSON — នាំចេញរចនាសម្ព័ន្ធសម្រាប់ឯកសារ
- វិភាគស្ថិតិ — ប្រភេទវាល, ចំនួន enum, រង្វាស់ពេញ

!!! note "លេខក្នុងមគ្គុទេសក៍នេះជាតួលេខគំរូពេលចាប់"
    ចំនួន និងលទ្ធផលគំរូខាងក្រោមត្រូវបានចាប់ពីកញ្ចប់ protobuf `MetaRpcMT5` បច្ចុប្បន្ន។ ពួកវា **កើនឡើងពេល API វិវត្ត** ដូច្នេះការរត់របស់អ្នកអាចបង្ហាញចំនួនផ្សេង — រត់ `stats` និងពាក្យបញ្ជាផ្ទាល់ខ្លួនសម្រាប់តម្លៃពិត។ ពាក្យបញ្ជា និងលំហូរការងារនៅដដែល។

---

## 🏁 ចាប់ផ្តើម

### រត់ Inspector

```bash
cd examples
python main.py inspect
```

អ្នកនឹងឃើញប្រអប់បញ្ចូលអន្តរកម្ម៖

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

## 🧰 ពាក្យបញ្ជាដែលមាន

| ពាក្យបញ្ជា | ការពិពណ៌នា | ឧទាហរណ៍ |
|---------|-------------|---------|
| `list` ឬ `ls` | បង្ហាញប្រភេទ protobuf ទាំងអស់ | `list` |
| `list --request` | បង្ហាញតែប្រភេទ Request | `list --request` |
| `list --reply` | បង្ហាញតែប្រភេទ Reply | `list --reply` |
| `list --data` | បង្ហាញតែប្រភេទ Data | `list --data` |
| `list --info` | បង្ហាញតែប្រភេទ Info | `list --info` |
| `<TypeName>` | ពិនិត្យរចនាសម្ព័ន្ធប្រភេទជាក់លាក់ | `PositionInfo` |
| `search <text>` ឬ `find <text>` | ស្វែងរកប្រភេទដែលមានអត្ថបទ | `search Order` |
| `field <name>` | រកប្រភេទទាំងអស់ដែលមានវាលជាក់លាក់ | `field ticket` |
| `findtype <type>` | រកវាលទាំងអស់នៃប្រភេទជាក់លាក់ | `findtype double` |
| `enum <name>` | បង្ហាញតម្លៃ enum ទាំងអស់ | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | រកកន្លែងដែល enum ត្រូវបានប្រើ | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | នាំចេញរចនាសម្ព័ន្ធប្រភេទជា JSON | `export PositionInfo` |
| `stats` | បង្ហាញស្ថិតិលម្អិត | `stats` |
| `help` ឬ `?` | បង្ហាញសារជំនួយ | `help` |
| `exit` ឬ `quit` | ចេញពី inspector | `exit` |

---

## ឧទាហរណ៍ជាក់ស្តែង

### ឧទាហរណ៍ 1៖ មើលថា PositionInfo មានវាលអ្វី

**ពាក្យបញ្ជា៖**
```
> PositionInfo
```

**លទ្ធផល៖**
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

### ឧទាហរណ៍ 2៖ រកប្រភេទណាមានវាល "ticket"

**ពាក្យបញ្ជា៖**
```
> field ticket
```

**លទ្ធផល៖**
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

### ឧទាហរណ៍ 3៖ មើលតម្លៃ enum ORDER_TYPE ទាំងអស់

**ពាក្យបញ្ជា៖**
```
> enum ENUM_ORDER_TYPE_TF
```

**លទ្ធផល៖**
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

### ឧទាហរណ៍ 3a៖ មើល enum ORDER_TYPE នៃព្រឹត្តិការណ៍ streaming

**ពាក្យបញ្ជា៖**
```
> enum SUB_ENUM_ORDER_TYPE
```

**លទ្ធផល៖**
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

**កំណត់សម្គាល់៖** ប្រើ enum `SUB_ENUM_*` សម្រាប់ព្រឹត្តិការណ៍ streaming (on_trade, on_trade_transaction ។ល។) និង enum `ENUM_*_TF` សម្រាប់អនុគមន៍ជួញ (order_send, order_modify ។ល។)។

---

### ឧទាហរណ៍ 4៖ រកប្រភេទទាំងអស់ដែលទាក់ទង "Position"

**ពាក្យបញ្ជា៖**
```
> search Position
```

**លទ្ធផល៖**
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

### ឧទាហរណ៍ 5៖ បង្ហាញប្រភេទដែលមានទាំងអស់

**ពាក្យបញ្ជា៖**
```
> list
```

**លទ្ធផល៖**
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

### ឧទាហរណ៍ 6៖ រកវាល double ទាំងអស់

**ពាក្យបញ្ជា៖**
```
> findtype double
```

**លទ្ធផល៖**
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

### ឧទាហរណ៍ 7៖ រកកន្លែងដែល enum ត្រូវបានប្រើ

**ពាក្យបញ្ជា៖**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**លទ្ធផល៖**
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

### ឧទាហរណ៍ 8៖ នាំចេញប្រភេទជា JSON

**ពាក្យបញ្ជា៖**
```
> export PositionInfo
```

**លទ្ធផល៖**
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

### ឧទាហរណ៍ 9៖ បង្ហាញស្ថិតិ

**ពាក្យបញ្ជា៖**
```
> stats
```

**លទ្ធផល៖**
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

### ឧទាហរណ៍ 10៖ បញ្ជីតែប្រភេទ Request

**ពាក្យបញ្ជា៖**
```
> list --request
```

**លទ្ធផល៖**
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

## 📦 ករណីប្រើញឹកញាប់

### ករណី 1៖ «បានកំហុស field not found»

**បញ្ហា៖** កូដអាន `position.balance` ប៉ុន្តែមិនដំណើរការ

**ដំណោះស្រាយ៖**
```
> field balance
```

**លទ្ធផល៖** បង្ហាញប្រភេទណាពិតជាមានវាល balance
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**កែ៖** Balance ស្ថិតលើគណនី មិនមែនលើទីតាំង — អាន `AccountSummaryData.account_balance` (តាម `MT5Service.get_account_summary()` ឬ `MT5Sugar.balance`)។

---

### ករណី 2៖ «X មានវាលអ្វី?»

**បញ្ហា៖** មិនដឹងថា `PositionInfo` មានទិន្នន័យអ្វី

**ដំណោះស្រាយ៖**
```
> PositionInfo
```

**លទ្ធផល៖** បង្ហាញវាលទាំង 20 (ticket, type, symbol, profit ។ល។)

---

### ករណី 3៖ «តម្លៃ enum ត្រឹមត្រូវមានអ្វីខ្លះ?»

**បញ្ហា៖** មិនដឹងថាតម្លៃណាគួរប្រើសម្រាប់ `order_type`

**ដំណោះស្រាយ៖**
```
> enum ENUM_ORDER_TYPE_TF
```

**លទ្ធផល៖** បង្ហាញតម្លៃទាំងអស់៖
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### ករណី 4៖ «ត្រូវរកប្រភេទទាក់ទងទីតាំង»

**បញ្ហា៖** កំពុងរុករក API ត្រូវមើលរចនាសម្ព័ន្ធទាក់ទងទីតាំងទាំងអស់

**ដំណោះស្រាយ៖**
```
> search Position
```

**លទ្ធផល៖** បង្ហាញប្រភេទ 16 ដែលមាន "Position" ក្នុងឈ្មោះ

---

### ករណី 5៖ «ចង់មើលអ្វីដែលមាន»

**បញ្ហា៖** ថ្មីនឹង API ចង់រុករក

**ដំណោះស្រាយ៖**
```
> list
```

**លទ្ធផល៖** បង្ហាញប្រភេទដែលមានទាំងអស់ ដាក់ជាក្រុមតាមប្រភេទ

---

### ករណី 6៖ «ត្រូវការវាលតម្លៃទាំងអស់»

**បញ្ហា៖** ចង់រកវាលទាក់ទងតម្លៃទាំងអស់ក្នុង API

**ដំណោះស្រាយ៖**
```
> findtype double
```

**លទ្ធផល៖** បង្ហាញវាល double ទាំងអស់ (តម្លៃ, បរិមាណ, profit ។ល។) ដាក់ជាក្រុមតាមប្រភេទ

---

### ករណី 7៖ «enum នេះប្រើនៅណា?»

**បញ្ហា៖** មាន enum ត្រូវដឹងថាប្រភេទណាប្រើវា

**ដំណោះស្រាយ៖**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**លទ្ធផល៖** បង្ហាញប្រភេទ និងវាលទាំងអស់ដែលប្រើ enum នេះ

---

### ករណី 8៖ «បង្កើតឯកសារ»

**បញ្ហា៖** ត្រូវកត់ត្រារចនាសម្ព័ន្ធប្រភេទសម្រាប់ក្រុម ឬឧបករណ៍ខាងក្រៅ

**ដំណោះស្រាយ៖**
```
> export PositionInfo
```

**លទ្ធផល៖** ទទួលរចនាសម្ព័ន្ធ JSON ពេញ ជាមួយលេខវាល, ប្រភេទ និងតម្លៃ enum

---

## ℹ️ ស្ថិតិ

ពេលរត់ inspector វាគ្របដណ្តប់កញ្ចប់ protobuf បច្ចុប្បន្នពេញ៖

- **ប្រភេទសារសរុប៖** 216 (ប្រភេទសារ protobuf MT5 gRPC ទាំងអស់)
- **enum សរុប៖** 60 (មានតម្លៃ enum 644)
- **វាលសរុប៖** 945 (ឆ្លងកាត់ប្រភេទទាំងអស់)
- **ប្រភេទវាល៖** 167 ប្រភេទ protobuf ផ្សេងគ្នា
- **ការគ្របដណ្តប់៖** 100% នៃម៉ូឌុល MT5 gRPC ដែលបានស្កេន

---

## Enum សំខាន់ (ប្រើញឹកញាប់)

| ឈ្មោះ enum | ការពិពណ៌នា | តម្លៃញឹកញាប់ |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | ប្រភេទពាក្យបញ្ជា (អនុគមន៍ជួញ) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 តម្លៃ) |
| `TMT5_ENUM_ORDER_TYPE` | ប្រភេទពាក្យបញ្ជា (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT ។ល។ (9 តម្លៃ) |
| `SUB_ENUM_ORDER_TYPE` | ប្រភេទពាក្យបញ្ជា (ព្រឹត្តិការណ៍ streaming) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL ។ល។ (9 តម្លៃ) |
| `BMT5_ENUM_POSITION_TYPE` | ទិសទីតាំង | BMT5_POSITION_TYPE_BUY, …_SELL (2 តម្លៃ) |
| `BMT5_ENUM_ORDER_STATE` | ស្ថានភាពពាក្យបញ្ជា | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 តម្លៃ) |
| `SUB_ENUM_DEAL_TYPE` | ប្រភេទ deal (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL ។ល។ (18 តម្លៃ) |
| `BMT5_ENUM_DEAL_REASON` | ហេតុផលប្រតិបត្តិ deal | Client, Expert, SL, TP, Mobile (11 តម្លៃ) |
| `BMT5_ENUM_POSITION_REASON` | ហេតុផលដែលទីតាំងបើក | Client, Mobile, Web, Expert, SL, TP, SO (7 តម្លៃ) |
| `SymbolInfoDoubleProperty` | លក្ខណៈតម្លៃនិមិត្តសញ្ញា | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 តម្លៃ) |
| `SymbolInfoIntegerProperty` | លក្ខណៈចំនួនគត់និមិត្តសញ្ញា | DIGITS, SPREAD, TRADE_MODE ។ល។ (37 តម្លៃ) |
| `AccountInfoDoublePropertyType` | លក្ខណៈ double គណនី | BALANCE, EQUITY, MARGIN ។ល។ (14 តម្លៃ) |

**កំណត់សម្គាល់៖** បុព្វបទឈ្មោះ enum ប្រាប់បរិបទប្រើ៖

- `TMT5_*` / `ENUM_*_TF` — enum អនុគមន៍ជួញ (order_send, order_calc_*)
- `BMT5_*` — enum មូលដ្ឋាន MT5 (ទីតាំង, ពាក្យបញ្ជា, ទិន្នន័យប្រវត្តិ, ហេតុផល)
- `SUB_*` — enum subscription/streaming (ព្រឹត្តិការណ៍ពេលវេលាពិត)

---

## មុខងារ

| មុខងារ | ការពិពណ៌នា |
|---------|-------------|
| **ស្វែងរកមិនប្រកាន់តួអក្សរ** | `search Order` = `search order` |
| **ផ្គូផ្គងវាលមួយផ្នែក** | `field profit` រកទាំង `profit` និង `take_profit` |
| **ចំណាត់ថ្នាក់ប្រភេទ** | បង្ហាញស្លាក `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **តម្រងប្រភេទ** | `list --request`, `list --reply` ។ល។ |
| **ស្វែងរកតាមប្រភេទវាល** | `findtype double` រកវាល double ទាំងអស់ |
| **តាមដានការប្រើ enum** | `whereenum <name>` បង្ហាញកន្លែងដែល enum ត្រូវបានប្រើ |
| **នាំចេញ JSON** | `export <TypeName>` បោះពុម្ព JSON មានរចនាសម្ព័ន្ធ |
| **ស្ថិតិលម្អិត** | `stats` បង្ហាញរង្វាស់ពេញ |
| **សញ្ញា array** | បច្ច័យ `[]` សម្រាប់វាលដដែល/array |
| **លេខវាល protobuf** | បង្ហាញ `#N` សម្រាប់វាលនីមួយៗ |
| **សារកំហុសដែលស្នើជម្រើស** | ស្នើជម្រើសពេលរកប្រភេទមិនឃើញ |

---

## ឧទាហរណ៍វគ្គអន្តរកម្ម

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

## ព័ត៌មានអនុវត្ត

Protobuf Inspector ប្រើ reflection របស់ Python ដើម្បី៖

1. ចុះឈ្មោះប្រភេទ protobuf ទាំងអស់ពេលចាប់ផ្តើម
2. សង់លិបិក្រមក្នុងអង្គចងចាំសម្រាប់៖
   - ឈ្មោះវាល → ប្រភេទ
   - ប្រភេទវាល → វាល
   - ឈ្មោះ enum → កន្លែងប្រើ
3. ផ្តល់ការស្វែងរក និងការរកភ្លាម
4. រៀបលទ្ធផលឱ្យច្បាស់
5. នាំចេញជា JSON ជាមួយ metadata ពេញ

**ឯកសារប្រភព៖** `examples/0_common/16_protobuf_inspector.py`

**ម៉ូឌុលដែលបានស្កេន៖**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (ព្រឹត្តិការណ៍ streaming, enum SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (ការគ្រប់គ្រងការតភ្ជាប់)

---

## កំណត់សម្គាល់បច្ចេកទេស

- **មិនត្រូវការការតភ្ជាប់ MT5** — ឧបករណ៍នេះពិនិត្យនិយមន័យប្រភេទក្រៅបណ្តាញសុទ្ធ
- **គ្របដណ្តប់ពេញ** — ប្រភេទ និង enum ទាំងអស់ពីម៉ូឌុល MT5 gRPC ដែលបានស្កេន
- **ស្វែងរកភ្លាម** — លិបិក្រមក្នុងអង្គចងចាំសម្រាប់ការរកលឿន
- **សម្រាប់អភិវឌ្ឍតែប៉ុណ្ណោះ** — មិនសម្រាប់ផលិតកម្ម
- **reflection Python** — ប្រើ protobuf DESCRIPTOR API សម្រាប់ introspection
- **នាំចេញ JSON** — ឆបគ្នាជាមួយឧបករណ៍ឯកសារខាងក្រៅ

---

## ពេលណាគួរប្រើឧបករណ៍នេះ

**ប្រើ inspector ពេល៖**

- រៀនរចនាសម្ព័ន្ធ MT5 gRPC API
- បំបាត់កំហុស "field not found"
- រុករកប្រភេទ protobuf ដែលមាន
- រកតម្លៃ enum
- រកប្រភេទ request/response ត្រឹមត្រូវសម្រាប់ការហៅ API
- យល់រចនាសម្ព័ន្ធសារមុនសរសេរកូដ
- រកវាលទាំងអស់នៃប្រភេទជាក់លាក់ (ឧ. វាល double ទាំងអស់)
- តាមដានការប្រើ enum ពេញ API
- បង្កើតឯកសារសម្រាប់ប្រភេទ
- វិភាគស្ថិតិ API

**កុំប្រើសម្រាប់៖**

- ពិនិត្យទិន្នន័យពេលរត់ (ប្រើ debugger ជំនួស)
- កូដផលិតកម្ម (នេះជាឧបករណ៍អភិវឌ្ឍ)
- សាកការតភ្ជាប់ API (ប្រើការតភ្ជាប់ demo ជំនួស)

---

## គន្លឹះ

1. **ចាប់ផ្តើមដោយ search** — បើដឹងតំបន់ទូទៅ ប្រើ `search <keyword>` សិន
2. **ប្រើការស្វែងរកវាល** — ឃើញឈ្មោះវាលប៉ុន្តែមិនដឹងប្រភេទណា ប្រើ `field <name>`
3. **រុករក enum ឱ្យបានឆាប់** — យល់តម្លៃ enum សន្សំពេលបំបាត់កំហុសក្រោយ
4. **list ជាមិត្ត** — ពេលជាប់ ប្រើ `list` ដើម្បីរុករកប្រភេទ
5. **អក្សរធំតូចមិនសំខាន់** — វាយពាក្យបញ្ជាអក្សរតូច លឿនជាង
6. **ប្រើតម្រង** — `list --request` បង្ហាញតែអ្វីដែលត្រូវការ
7. **រកតាមប្រភេទ** — `findtype double` ដើម្បីមើលវាលតម្លៃ/បរិមាណទាំងអស់
8. **តាមដានការប្រើ enum** — `whereenum` បង្ហាញទំនាក់ទំនងរវាងប្រភេទ
9. **នាំចេញសម្រាប់ឯកសារ** — ប្រើ `export` ដើម្បីបង្កើត JSON សម្រាប់ក្រុម
10. **មើល stats** — ប្រើ `stats` ដើម្បីយល់ទិដ្ឋភាពរចនាសម្ព័ន្ធ API

---

## លំហូរចាប់ផ្តើមរហ័ស

**លំហូរអ្នកចាប់ផ្តើមសម្រាប់រុករក API៖**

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

## ឧទាហរណ៍វគ្គរៀន

**គោលដៅ៖** «ខ្ញុំចង់បិទទីតាំង ត្រូវការអ្វី?»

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

# Now you know:
# - Close via OrderCloseRequest (ticket, optional partial volume, slippage)
# - You get OrderCloseReply back — check returned_code == 10009 for success
#   (see RETURN_CODES_REFERENCE.md)
# - In practice, MT5Sugar.close_position(ticket) wraps all of this for you
```

---

## ដោះស្រាយបញ្ហា

**សំណួរ៖ រកប្រភេទមិនឃើញ**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**ចម្លើយ៖** ប្រើ search ជាមួយឈ្មោះមួយផ្នែក ដើម្បីរកប្រភេទស្រដៀង

---

**សំណួរ៖ ប្រភេទច្រើនផ្គូផ្គង**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**ចម្លើយ៖** ជ្រើសប្រភេទជាក់លាក់ (ឧ. `OpenedOrderInfo` សម្រាប់ពាក្យបញ្ជារង់ចាំ/បើក)។

---

**សំណួរ៖ OpenedOrderInfo និង OrderSendRequest ខុសគ្នាយ៉ាងណា?**

**ចម្លើយ៖** ប្រើ inspector៖

- `OpenedOrderInfo` — ព័ត៌មានអំពីពាក្យបញ្ជាដែលមានរួច (24 វាល៖ state, ពេល, type ។ល។)
- `OrderSendRequest` — សំណើបង្កើតពាក្យបញ្ជាថ្មី (13 វាលនៃប៉ារ៉ាម៉ែត្រពាក្យបញ្ជា)

ច្បាប់៖

- `*Request` — បញ្ចូលសម្រាប់វិធី API (អ្វីដែលអ្នកផ្ញើ)
- `*Reply` — លទ្ធផលពីវិធី API (អ្វីដែលអ្នកទទួល)
- `*Info` — ទិន្នន័យមានរចនាសម្ព័ន្ធអំពីអង្គ (ទីតាំង, ពាក្យបញ្ជា, deal, និមិត្តសញ្ញា)
- `*Data` — រចនាសម្ព័ន្ធទិន្នន័យដែលត្រឡប់នៅក្នុង reply

---

**សំណួរ៖ វាលណាជា double ធៀប int64?**

**ចម្លើយ៖** ប្រើការស្វែងរកតាមប្រភេទវាល៖

```
> findtype double    # All price/volume/profit fields
> findtype int64     # All ID/magic/ticket fields
> findtype string    # All text fields (symbol, comment, etc.)
```

---

**សំណួរ៖ enum X ប្រើនៅណា?**

**ចម្លើយ៖** ប្រើការស្វែងរកកន្លែងប្រើ enum៖

```
> whereenum ENUM_ORDER_TYPE_TF
# Shows all types and fields that use this enum
```

---

## ឯកសារយោងពាក្យបញ្ជារហ័ស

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

**ជំហានបន្ទាប់៖**

- រត់ `python main.py inspect` ហើយរុករក!
- មើល [ទិដ្ឋភាពទូទៅសំខាន់ MT5Account](../MT5Account/MT5Account.Master.Overview.md) សម្រាប់ឯកសារ API ពេញ
- សាកឧទាហរណ៍ demo ក្នុង `examples/`
- មើល [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) សម្រាប់កូដកំហុស
- មើល [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) សម្រាប់ឧទាហរណ៍កូដ
