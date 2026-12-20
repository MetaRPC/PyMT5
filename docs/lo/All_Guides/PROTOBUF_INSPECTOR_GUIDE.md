# Protobuf Inspector - ເຄື່ອງມືສຳຫຼວດ Types ແບບ Interactive

> **ເຄື່ອງມື interactive ສຳລັບນັກພັດທະນາ ເພື່ອສຳຫຼວດ protobuf types, fields, enums ແລະ ໂຄງສ້າງຂໍ້ມູນຂອງ MT5 gRPC API**

---

## 🏛️ ໜ້າທີ່ຂອງເຄື່ອງມື

Protobuf Inspector ແມ່ນ **ເຄື່ອງມື command-line ແບບ interactive** ສຳລັບສຳຫຼວດໂຄງສ້າງ MT5 gRPC API:

- ຄົ້ນຫາ types, fields ແລະ enums ແບບ interactive
- ກວດໂຄງສ້າງ protobuf messages ໄດ້ທັນທີ
- ຄົ້ນຫາວ່າ types ໃດມີ field ທີ່ຕ້ອງການ
- ຄົ້ນຫາ fields ຕາມ data type (double, string, enum ແລະອື່ນໆ)
- ເບິ່ງຄ່າ enum ທັງໝົດທີ່ເປັນໄປໄດ້
- ຄົ້ນຫາວ່າ enum ໃດໜຶ່ງຖືກໃຊ້ຢູ່ໃສ
- ເບິ່ງລາຍຊື່ types ຕາມປະເພດດ້ວຍ filters
- Export ໂຄງສ້າງ types ເປັນ JSON ສຳລັບເອກະສານ
- ວິເຄາະສະຖິຕິ data types ຂອງ fields, ຈຳນວນ enums ແລະ metrics ອື່ນໆ

!!! note "ຕົວເລກໃນຄູ່ມືນີ້ເປັນຄ່າໃນເວລາທີ່ກວດ"
    ຈຳນວນ ແລະ ຕົວຢ່າງຜົນລັບດ້ານລຸ່ມມາຈາກ protobuf package `MetaRpcMT5` ໃນເວລາກວດ. ຄ່າເຫຼົ່ານີ້ **ເພີ່ມຂຶ້ນຕາມການພັດທະນາ API** ຈຶ່ງອາດຕ່າງກັນໃນເຄື່ອງຂອງທ່ານ. ໃຫ້ໃຊ້ `stats` ແລະ ຄຳສັ່ງອື່ນເພື່ອເບິ່ງຄ່າປັດຈຸບັນ. ຄຳສັ່ງ ແລະ ຂັ້ນຕອນໃຊ້ງານຍັງຄືເກົ່າ.

---

## 🏁 ເລີ່ມຕົ້ນ

### ເປີດໃຊ້ Inspector

```bash
cd examples
python main.py inspect
```

ທ່ານຈະເຫັນ prompt ແບບ interactive:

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

## 🧰 ຄຳສັ່ງທີ່ໃຊ້ໄດ້

| ຄຳສັ່ງ | ຄຳອະທິບາຍ | ຕົວຢ່າງ |
|---------|-------------|---------|
| `list` or `ls` | ສະແດງ protobuf types ທັງໝົດ | `list` |
| `list --request` | ສະແດງສະເພາະ Request types | `list --request` |
| `list --reply` | ສະແດງສະເພາະ Reply types | `list --reply` |
| `list --data` | ສະແດງສະເພາະ Data types | `list --data` |
| `list --info` | ສະແດງສະເພາະ Info types | `list --info` |
| `<TypeName>` | ກວດໂຄງສ້າງ type ທີ່ລະບຸ | `PositionInfo` |
| `search <text>` or `find <text>` | ຄົ້ນຫາ types ທີ່ມີຂໍ້ຄວາມນີ້ | `search Order` |
| `field <name>` | ຄົ້ນຫາ types ທີ່ມີ field ທີ່ລະບຸ | `field ticket` |
| `findtype <type>` | ຄົ້ນຫາ fields ຕາມ data type | `findtype double` |
| `enum <name>` | ສະແດງຄ່າ enum ທັງໝົດ | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | ຄົ້ນຫາບ່ອນທີ່ໃຊ້ enum | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Export ໂຄງສ້າງ type ເປັນ JSON | `export PositionInfo` |
| `stats` | ສະແດງສະຖິຕິລະອຽດ | `stats` |
| `help` or `?` | ສະແດງຄຳຊ່ວຍເຫຼືອ | `help` |
| `exit` or `quit` | ອອກຈາກ inspector | `exit` |

---

## ຕົວຢ່າງການໃຊ້ງານ

### ຕົວຢ່າງ 1: ເບິ່ງ fields ຂອງ PositionInfo

**ຄຳສັ່ງ:**
```
> PositionInfo
```

**ຜົນລັບ:**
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

### ຕົວຢ່າງ 2: ຄົ້ນຫາ types ທີ່ມີ field "ticket"

**ຄຳສັ່ງ:**
```
> field ticket
```

**ຜົນລັບ:**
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

### ຕົວຢ່າງ 3: ເບິ່ງຄ່າ ORDER_TYPE enum ທັງໝົດ

**ຄຳສັ່ງ:**
```
> enum ENUM_ORDER_TYPE_TF
```

**ຜົນລັບ:**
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

### ຕົວຢ່າງ 3a: ເບິ່ງ ORDER_TYPE enum ຂອງ streaming events

**ຄຳສັ່ງ:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**ຜົນລັບ:**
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

**ໝາຍເຫດ:** ໃຊ້ `SUB_ENUM_*` ສຳລັບ streaming events (on_trade, on_trade_transaction ແລະອື່ນໆ) ແລະ `ENUM_*_TF` ສຳລັບ trading functions (order_send, order_modify ແລະອື່ນໆ).

---

### ຕົວຢ່າງ 4: ຄົ້ນຫາ types ທີ່ກ່ຽວກັບ "Position"

**ຄຳສັ່ງ:**
```
> search Position
```

**ຜົນລັບ:**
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

### ຕົວຢ່າງ 5: ສະແດງ types ທັງໝົດ

**ຄຳສັ່ງ:**
```
> list
```

**ຜົນລັບ:**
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

### ຕົວຢ່າງ 6: ຄົ້ນຫາ fields ແບບ double

**ຄຳສັ່ງ:**
```
> findtype double
```

**ຜົນລັບ:**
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

### ຕົວຢ່າງ 7: ຄົ້ນຫາບ່ອນທີ່ໃຊ້ enum

**ຄຳສັ່ງ:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**ຜົນລັບ:**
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

### ຕົວຢ່າງ 8: Export type ເປັນ JSON

**ຄຳສັ່ງ:**
```
> export PositionInfo
```

**ຜົນລັບ:**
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

### ຕົວຢ່າງ 9: ສະແດງສະຖິຕິ

**ຄຳສັ່ງ:**
```
> stats
```

**ຜົນລັບ:**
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

### ຕົວຢ່າງ 10: ລາຍຊື່ສະເພາະ Request types

**ຄຳສັ່ງ:**
```
> list --request
```

**ຜົນລັບ:**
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

## 📦 ກໍລະນີໃຊ້ງານທີ່ພົບບ່ອຍ

### ກໍລະນີ 1: ເກີດ error "field not found"

**ບັນຫາ:** Code ອ່ານ `position.balance` ແຕ່ໃຊ້ບໍ່ໄດ້

**Solution:**
```
> field balance
```

**ຜົນລັບ:** ສະແດງວ່າ types ໃດມີ field balance ຈິງ
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**ວິທີແກ້:** Balance ຢູ່ໃນ account ຈຶ່ງໃຫ້ອ່ານ `AccountSummaryData.account_balance` ຜ່ານ `MT5Service.get_account_summary()` ຫຼື `MT5Sugar.balance`.

---

### ກໍລະນີ 2: X ມີ fields ຫຍັງແດ່?

**ບັນຫາ:** ບໍ່ຮູ້ວ່າ `PositionInfo` ມີຂໍ້ມູນຫຍັງ

**Solution:**
```
> PositionInfo
```

**ຜົນລັບ:** ສະແດງທັງ 20 fields (ticket, type, symbol, profit ແລະອື່ນໆ)

---

### ກໍລະນີ 3: ຄ່າ enum ທີ່ໃຊ້ໄດ້ມີຫຍັງແດ່?

**ບັນຫາ:** ບໍ່ຮູ້ວ່າຄວນໃຊ້ຄ່າໃດສຳລັບ `order_type`

**Solution:**
```
> enum ENUM_ORDER_TYPE_TF
```

**ຜົນລັບ:** ສະແດງຄ່າທັງໝົດ:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### ກໍລະນີ 4: ຄົ້ນຫາ types ທີ່ກ່ຽວກັບ position

**ບັນຫາ:** ກຳລັງສຳຫຼວດ API ແລະ ຕ້ອງເບິ່ງໂຄງສ້າງຂອງ position ທັງໝົດ

**Solution:**
```
> search Position
```

**ຜົນລັບ:** ສະແດງ 16 types ທີ່ມີ "Position" ໃນຊື່

---

### ກໍລະນີ 5: ເບິ່ງ types ທີ່ມີ

**ບັນຫາ:** ເພິ່ງເລີ່ມໃຊ້ API ແລະ ຢາກສຳຫຼວດ

**Solution:**
```
> list
```

**ຜົນລັບ:** ສະແດງ types ທັງໝົດແຍກຕາມປະເພດ

---

### ກໍລະນີ 6: ຄົ້ນຫາ fields ດ້ານລາຄາທັງໝົດ

**ບັນຫາ:** ຕ້ອງການຄົ້ນຫາ fields ທີ່ກ່ຽວກັບລາຄາໃນ API

**Solution:**
```
> findtype double
```

**ຜົນລັບ:** ສະແດງ double fields (ລາຄາ, volume, profit ແລະອື່ນໆ) ແຍກຕາມ type

---

### ກໍລະນີ 7: enum ນີ້ຖືກໃຊ້ຢູ່ໃສ?

**ບັນຫາ:** ມີ enum ໜຶ່ງ ແລະ ຢາກຮູ້ວ່າ types ໃດໃຊ້ມັນ

**Solution:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**ຜົນລັບ:** ສະແດງ types ແລະ fields ທັງໝົດທີ່ໃຊ້ enum ນີ້

---

### ກໍລະນີ 8: ສ້າງເອກະສານ

**ບັນຫາ:** ຕ້ອງການອະທິບາຍໂຄງສ້າງ type ໃຫ້ທີມ ຫຼື ເຄື່ອງມືພາຍນອກ

**Solution:**
```
> export PositionInfo
```

**ຜົນລັບ:** ໄດ້ໂຄງສ້າງ JSON ຄົບຖ້ວນ ພ້ອມໝາຍເລກ field, types ແລະ ຄ່າ enum

---

## ℹ️ ສະຖິຕິ

ເມື່ອເປີດ inspector ຈະໄດ້ຂໍ້ມູນຄົບຖ້ວນຂອງ protobuf package ປັດຈຸບັນ.

- **ຈຳນວນ Message Types:** 216 (protobuf message types ທັງໝົດຂອງ MT5 gRPC)
- **ຈຳນວນ Enums:** 60 (ມີຄ່າ enum 644 ຄ່າ)
- **ຈຳນວນ Fields:** 945 (ລວມທຸກ type)
- **Field Types:** 167 protobuf types ທີ່ແຕກຕ່າງກັນ
- **ຄວາມຄອບຄຸມ:** 100% ຂອງ MT5 gRPC modules ທີ່ສະແກນ

---

## Enums ສຳຄັນທີ່ໃຊ້ເລື້ອຍໆ

| ຊື່ Enum | ຄຳອະທິບາຍ | ຄ່າທີ່ພົບບ່ອຍ |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | ປະເພດ order (trade functions) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 values) |
| `TMT5_ENUM_ORDER_TYPE` | ປະເພດ order (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, etc. (9 values) |
| `SUB_ENUM_ORDER_TYPE` | ປະເພດ order (streaming events) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, etc. (9 values) |
| `BMT5_ENUM_POSITION_TYPE` | ທິດທາງ position | BMT5_POSITION_TYPE_BUY, …_SELL (2 values) |
| `BMT5_ENUM_ORDER_STATE` | ສະຖານະ order | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 values) |
| `SUB_ENUM_DEAL_TYPE` | ປະເພດ deal (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, etc. (18 values) |
| `BMT5_ENUM_DEAL_REASON` | ເຫດຜົນທີ່ deal ຖືກດຳເນີນການ | Client, Expert, SL, TP, Mobile (11 values) |
| `BMT5_ENUM_POSITION_REASON` | ເຫດຜົນທີ່ເປີດ position | Client, Mobile, Web, Expert, SL, TP, SO (7 values) |
| `SymbolInfoDoubleProperty` | properties ດ້ານລາຄາຂອງ symbol | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 values) |
| `SymbolInfoIntegerProperty` | integer properties ຂອງ symbol | DIGITS, SPREAD, TRADE_MODE, etc. (37 values) |
| `AccountInfoDoublePropertyType` | double properties ຂອງ account | BALANCE, EQUITY, MARGIN, etc. (14 values) |

**ໝາຍເຫດ:** ຄຳນຳໜ້າຊື່ enum ບອກວ່າໃຊ້ໃນສ່ວນໃດ.

- `TMT5_*` / `ENUM_*_TF` - enums ສຳລັບ trading functions (order_send, order_calc_*)
- `BMT5_*` - enums ພື້ນຖານຂອງ MT5 (positions, orders, ຂໍ້ມູນຍ້ອນຫຼັງ, ເຫດຜົນ)
- `SUB_*` - enums ສຳລັບ subscription/streaming (ເຫດການແບບ real-time)

---

## ຄຸນສົມບັດ

| ຄຸນສົມບັດ | ຄຳອະທິບາຍ |
|---------|-------------|
| **ຄົ້ນຫາໂດຍບໍ່ແຍກຕົວພິມໃຫຍ່ກັບນ້ອຍ** | `search Order` = `search order` |
| **ຄົ້ນຫາຈາກຊື່ field ບາງສ່ວນ** | `field profit` ພົບທັງ `profit` and `take_profit` |
| **ຈັດປະເພດ type** | ສະແດງ tags `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **ກັ່ນຕອງຕາມປະເພດ** | `list --request`, `list --reply`, etc. |
| **ຄົ້ນຫາຕາມ field type** | `findtype double` finds all double fields |
| **ຕິດຕາມການໃຊ້ enum** | `whereenum <name>` shows where enum is used |
| **Export ເປັນ JSON** | `export <TypeName>` ສົ່ງອອກ JSON ທີ່ມີໂຄງສ້າງ |
| **ສະຖິຕິລະອຽດ** | `stats` ສະແດງ metrics ລະອຽດ |
| **ເຄື່ອງໝາຍ array** | `[]` ຕໍ່ທ້າຍ fields ທີ່ຊ້ຳກັນ ຫຼື ເປັນ array |
| **ໝາຍເລກ protobuf field** | ສະແດງໝາຍເລກ `#N` ຂອງແຕ່ລະ field |
| **ຂໍ້ຄວາມ error ທີ່ແນະນຳວິທີແກ້** | ແນະນຳ type ອື່ນເມື່ອບໍ່ພົບ type ທີ່ຄົ້ນຫາ |

---

## ຕົວຢ່າງການໃຊ້ງານແບບ interactive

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

## ລາຍລະອຽດການພັດທະນາ

Protobuf Inspector ໃຊ້ Python reflection ເພື່ອ

1. ລົງທະບຽນ protobuf types ທັງໝົດຕອນເລີ່ມຕົ້ນ
2. ສ້າງ indexes ໃນ memory ສຳລັບ
   - ຈັບຄູ່ຊື່ field → Types
   - ຈັບຄູ່ field types → Fields
   - ຈັບຄູ່ຊື່ enum → ບ່ອນທີ່ໃຊ້
3. ຄົ້ນຫາແລະເບິ່ງຂໍ້ມູນໄດ້ທັນທີ
4. ຈັດຮູບແບບຜົນລັບໃຫ້ອ່ານງ່າຍ
5. Export ເປັນ JSON ພ້ອມ metadata ຄົບຖ້ວນ

**ໄຟລ໌ຕົ້ນສະບັບ:** `examples/0_common/16_protobuf_inspector.py`

**Modules ທີ່ສະແກນ:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming events, SUB_ENUM_* enums)
- `mt5_term_api_connection_pb2` (ການຈັດການ connection)

---

## ໝາຍເຫດທາງເຕັກນິກ

- **ບໍ່ຕ້ອງເຊື່ອມຕໍ່ MT5** - ເຄື່ອງມືນີ້ກວດ type definitions ແບບ offline
- **ຄອບຄຸມທັງໝົດ** - types ແລະ enums ທັງໝົດຈາກ MT5 gRPC modules ທີ່ສະແກນ
- **ຄົ້ນຫາໄດ້ທັນທີ** - ໃຊ້ indexes ໃນ memory ເພື່ອຄົ້ນຫາໄວ
- **ສຳລັບ development ເທົ່ານັ້ນ** - ບໍ່ໄດ້ອອກແບບໃຫ້ໃຊ້ໃນ production
- **Python reflection** - ໃຊ້ protobuf DESCRIPTOR API ເພື່ອກວດໂຄງສ້າງ
- **Export ເປັນ JSON** - ໃຊ້ຮ່ວມກັບເຄື່ອງມືສ້າງເອກະສານພາຍນອກໄດ້

---

## ເວລາທີ່ຄວນໃຊ້ເຄື່ອງມືນີ້

**ໃຊ້ inspector ເມື່ອ:**

- ຮຽນຮູ້ໂຄງສ້າງ MT5 gRPC API
- ແກ້ error "field not found"
- ສຳຫຼວດ protobuf types ທີ່ມີ
- ເບິ່ງຄ່າ enum
- ຊອກຫາ request/response types ທີ່ຖືກຕ້ອງສຳລັບ API calls
- ເຂົ້າໃຈໂຄງສ້າງ message ກ່ອນຂຽນ code
- ກວດ fields ທັງໝົດຂອງ type ທີ່ລະບຸ (ເຊັ່ນ double fields ທັງໝົດ)
- ຕິດຕາມການໃຊ້ enum ໃນ API
- ສ້າງເອກະສານສຳລັບ types
- ວິເຄາະສະຖິຕິ API

**ບໍ່ຄວນໃຊ້ສຳລັບ:**

- ກວດຂໍ້ມູນຕອນ runtime (ໃຫ້ໃຊ້ debugger)
- code ໃນ production (ເຄື່ອງມືນີ້ສຳລັບ development)
- ທົດສອບ API connectivity (ໃຫ້ໃຊ້ demo connections)

---

## ຄຳແນະນຳ

1. **ເລີ່ມຈາກ search** - ຖ້າຮູ້ຫົວຂໍ້ໂດຍລວມ ໃຫ້ໃຊ້ `search <keyword>` ກ່ອນ
2. **ໃຊ້ field search** - ເມື່ອຮູ້ຊື່ field ແຕ່ບໍ່ຮູ້ວ່າຢູ່ໃນ type ໃດ ໃຫ້ໃຊ້ `field <name>`
3. **ເບິ່ງ enums ຕັ້ງແຕ່ຕົ້ນ** - ການເຂົ້າໃຈຄ່າ enum ຊ່ວຍຫຼຸດເວລາ debug ໃນພາຍຫຼັງ
4. **ໃຊ້ list ເບິ່ງລາຍຊື່** - ຖ້າຍັງບໍ່ຮູ້ຈະເລີ່ມຈາກໃສ ໃຫ້ໃຊ້ `list` ເພື່ອເບິ່ງ types ທີ່ມີ
5. **ຕົວພິມໃຫຍ່ຫຼືນ້ອຍກໍໄດ້** - ພິມຄຳສັ່ງເປັນຕົວນ້ອຍໄດ້ໄວກວ່າ
6. **ໃຊ້ filters** - `list --request` ສະແດງສະເພາະທີ່ຕ້ອງການ
7. **ຄົ້ນຫາຕາມ type** - ໃຊ້ `findtype double` ເພື່ອເບິ່ງ price/volume fields ທັງໝົດ
8. **ຕິດຕາມການໃຊ້ enum** - `whereenum` ສະແດງຄວາມສຳພັນລະຫວ່າງ types
9. **Export ສຳລັບເອກະສານ** - ໃຊ້ `export` ເພື່ອສ້າງ JSON ສຳລັບເອກະສານຂອງທີມ
10. **ເບິ່ງ stats** - ໃຊ້ `stats` ເພື່ອເຂົ້າໃຈໂຄງສ້າງ API ໂດຍລວມ

---

## ຂັ້ນຕອນເລີ່ມຕົ້ນແບບດ່ວນ

**ຂັ້ນຕອນສຳລັບຜູ້ເລີ່ມສຳຫຼວດ API:**

```bash
# 1. ເປີດ inspector
cd examples
python main.py inspect

# 2. ເບິ່ງລາຍການທີ່ມີ
> list

# 3. ຄົ້ນຫາສິ່ງທີ່ຕ້ອງການ
> search Position

# 4. ກວດ type
> PositionInfo

# 5. ກວດຄ່າ enum
> enum ENUM_ORDER_TYPE_TF

# 6. ຄົ້ນຫາ types ທີ່ກ່ຽວຂ້ອງ
> field ticket

# 7. ຄົ້ນຫາ fields ຕາມ type
> findtype double

# 8. ກວດການໃຊ້ enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. ເບິ່ງສະຖິຕິລະອຽດ
> stats

# 10. Export ເປັນ JSON
> export PositionInfo
```

---

## ຕົວຢ່າງການຮຽນຮູ້

**ເປົ້າໝາຍ:** "ຢາກປິດ position ຕ້ອງໃຊ້ຫຍັງແດ່?"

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

# ຈາກນີ້ທ່ານຮູ້ແລ້ວວ່າ:
# - ປິດດ້ວຍ OrderCloseRequest (ticket, volume ບາງສ່ວນຖ້າຕ້ອງການ, slippage)
# - ຈະໄດ້ OrderCloseReply ກັບມາ — ກວດ returned_code == 10009 ເພື່ອຢືນຢັນວ່າສຳເລັດ
#   (ເບິ່ງ RETURN_CODES_REFERENCE.md)
# - ໃນການໃຊ້ງານຈິງ MT5Sugar.close_position(ticket) ຈັດການຂັ້ນຕອນເຫຼົ່ານີ້ໃຫ້ທ່ານ
```

---

## ການແກ້ບັນຫາ

**ຖາມ: ບໍ່ພົບ type**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**ຕອບ:** ໃຊ້ search ກັບຊື່ບາງສ່ວນເພື່ອຫາ types ທີ່ຄ້າຍກັນ

---

**ຖາມ: ພົບຫຼາຍ types**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**ຕອບ:** ເລືອກ type ທີ່ຕ້ອງການ (ເຊັ່ນ `OpenedOrderInfo` ສຳລັບ pending/open order ທີ່ຍັງຢູ່).

---

**ຖາມ: OpenedOrderInfo ແລະ OrderSendRequest ຕ່າງກັນແນວໃດ?**

**ຕອບ:** ໃຊ້ inspector ເບິ່ງໄດ້ດັ່ງນີ້

- `OpenedOrderInfo` - ຂໍ້ມູນຂອງ order ທີ່ມີຢູ່ (24 fields: state, ເວລາ, type ແລະອື່ນໆ)
- `OrderSendRequest` - request ສຳລັບສ້າງ order ໃໝ່ (13 fields ຂອງ parameters)

ຫຼັກການເບິ່ງຊື່

- `*Request` - ຂໍ້ມູນເຂົ້າ API method (ທີ່ສົ່ງໄປ)
- `*Reply` - ຜົນລັບຈາກ API method (ທີ່ໄດ້ຮັບ)
- `*Info` - ຂໍ້ມູນແບບມີໂຄງສ້າງຂອງ entities (position, order, deal, symbol)
- `*Data` - ໂຄງສ້າງ payload ທີ່ສົ່ງກັບມາໃນ replies

---

**ຖາມ: fields ໃດເປັນ double ແລະ int64?**

**ຕອບ:** ຄົ້ນຫາຕາມ field type:

```
> findtype double    # All price/volume/profit fields
> findtype int64     # All ID/magic/ticket fields
> findtype string    # All text fields (symbol, comment, etc.)
```

---

**ຖາມ: enum X ຖືກໃຊ້ຢູ່ໃສ?**

**ຕອບ:** ຄົ້ນຫາບ່ອນທີ່ໃຊ້ enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# ສະແດງ types ແລະ fields ທັງໝົດທີ່ໃຊ້ enum ນີ້
```

---

## ລວມຄຳສັ່ງແບບຫຍໍ້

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

**ຂັ້ນຕອນຕໍ່ໄປ:**

- ເປີດ `python main.py inspect` ແລ້ວລອງສຳຫຼວດ!
- ເບິ່ງ [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) ເພື່ອອ່ານເອກະສານ API ສະບັບເຕັມ
- ລອງຕົວຢ່າງ demo ໃນ `examples/`
- ເບິ່ງ [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) ສຳລັບ error codes
- ເບິ່ງ [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) ສຳລັບຕົວຢ່າງ code
