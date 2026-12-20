# Protobuf Inspector - အပြန်အလှန် အမျိုးအစား စူးစမ်းကိရိယာ

> **MT5 gRPC API ကနေ MT5 protobuf အမျိုးအစား၊ field၊ enum၊ ဒေတာ ဖွဲ့စည်းပုံ ကို စူးစမ်းတဲ့ အပြန်အလှန် developer ကိရိယာ**

---

## 🏛️ ဒီ ကိရိယာ ဘာလုပ်သလဲ

Protobuf Inspector က MT5 gRPC API ဖွဲ့စည်းပုံ ကို စူးစမ်းဖို့ ကူတဲ့ **အပြန်အလှန် command-line ကိရိယာ** ပါ။

- အမျိုးအစား၊ field၊ enum အတွက် အပြန်အလှန် ရှာ
- protobuf စာ ဖွဲ့စည်းပုံ ကို ချက်ချင်း စစ်
- field အဆင့် ရှာဖွေ - ဘယ်အမျိုးအစား မှာ field သတ်မှတ် ပါသလဲ
- field အမျိုးအစား ရှာဖွေ - ဒေတာ အမျိုးအစား (double, string, enum စသည်) နဲ့ field ရှာ
- enum တန်ဖိုး စူးစမ်း - ဖြစ်နိုင်တဲ့ enum တန်ဖိုး အားလုံး
- enum သုံးနေရာ ခြေရာ - enum သတ်မှတ် ကို ဘယ်နေရာ သုံးသလဲ
- စစ်ထုတ် နဲ့ အမျိုးအစား ကြည့် - အုပ်စု အလိုက် အမျိုးအစား စာရင်း
- JSON ထုတ် - စာရွက်စာတမ်း အတွက် အမျိုးအစား ဖွဲ့စည်းပုံ ထုတ်
- စာရင်း ဆန်းစစ် - field အမျိုးအစား၊ enum အရေအတွက်၊ တိုင်းတာချက် အစုံ

!!! note "ဒီ လမ်းညွှန်ထဲက ကိန်းဂဏန်းတွေက အခု အခြေအနေ ပါ"
    အောက်က အရေအတွက် နဲ့ နမူနာ ထွက်ရှိချက် ကို လက်ရှိ `MetaRpcMT5` protobuf package ကနေ ယူထားပါတယ်။ API တိုးလာရင် **တိုးပါတယ်**။ သင့် မောင်းချက် က စုစုပေါင်း မတူနိုင်ပါ — အသက်ဝင် တန်ဖိုး အတွက် `stats` နဲ့ command တွေကို ကိုယ်တိုင် မောင်းပါ။ command နဲ့ လမ်းစဉ် က အတူတူ ပါ။

---

## 🏁 စတင်အသုံးပြုခြင်း

### Inspector မောင်းခြင်း

```bash
cd examples
python main.py inspect
```

အပြန်အလှန် prompt မြင်ရပါမယ်။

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

## 🧰 သုံးနိုင်တဲ့ command

| command | ဖော်ပြချက် | ဥပမာ |
|---------|-------------|---------|
| `list` သို့ `ls` | ရနိုင်တဲ့ protobuf အမျိုးအစား အားလုံး ပြ | `list` |
| `list --request` | Request အမျိုးအစား ပဲ ပြ | `list --request` |
| `list --reply` | Reply အမျိုးအစား ပဲ ပြ | `list --reply` |
| `list --data` | Data အမျိုးအစား ပဲ ပြ | `list --data` |
| `list --info` | Info အမျိုးအစား ပဲ ပြ | `list --info` |
| `<TypeName>` | အမျိုးအစား သတ်မှတ် ရဲ့ ဖွဲ့စည်းပုံ စစ် | `PositionInfo` |
| `search <text>` သို့ `find <text>` | စာ ပါတဲ့ အမျိုးအစား ရှာ | `search Order` |
| `field <name>` | field သတ်မှတ် ပါတဲ့ အမျိုးအစား အားလုံး ရှာ | `field ticket` |
| `findtype <type>` | အမျိုးအစား သတ်မှတ် ရဲ့ field အားလုံး ရှာ | `findtype double` |
| `enum <name>` | enum တန်ဖိုး အားလုံး ပြ | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | enum ကို ဘယ်နေရာ သုံးသလဲ ရှာ | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | အမျိုးအစား ဖွဲ့စည်းပုံ ကို JSON ထုတ် | `export PositionInfo` |
| `stats` | အသေးစိတ် စာရင်း ပြ | `stats` |
| `help` သို့ `?` | အကူအညီ စာ ပြ | `help` |
| `exit` သို့ `quit` | inspector က ထွက် | `exit` |

---

## လက်တွေ့ ဥပမာ

### ဥပမာ ၁: PositionInfo မှာ ဘယ် field ရှိသလဲ

**command:**
```
> PositionInfo
```

**ထွက်ရှိချက်:**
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

### ဥပမာ ၂: "ticket" field ပါတဲ့ အမျိုးအစား ရှာ

**command:**
```
> field ticket
```

**ထွက်ရှိချက်:**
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

### ဥပမာ ၃: ORDER_TYPE enum တန်ဖိုး အားလုံး

**command:**
```
> enum ENUM_ORDER_TYPE_TF
```

**ထွက်ရှိချက်:**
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

### ဥပမာ ၃က: stream ဖြစ်ရပ် ORDER_TYPE enum

**command:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**ထွက်ရှိချက်:**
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

**မှတ်ချက်:** stream ဖြစ်ရပ် (on_trade, on_trade_transaction စသည်) အတွက် `SUB_ENUM_*` enum သုံးပါ။ အရောင်းအဝယ် function (order_send, order_modify စသည်) အတွက် `ENUM_*_TF` enum သုံးပါ။

---

### ဥပမာ ၄: "Position" နဲ့ ပတ်သက်တဲ့ အမျိုးအစား အားလုံး

**command:**
```
> search Position
```

**ထွက်ရှိချက်:**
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

### ဥပမာ ၅: ရနိုင်တဲ့ အမျိုးအစား အားလုံး ပြ

**command:**
```
> list
```

**ထွက်ရှိချက်:**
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

### ဥပမာ ၆: double field အားလုံး ရှာ

**command:**
```
> findtype double
```

**ထွက်ရှိချက်:**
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

### ဥပမာ ၇: enum ကို ဘယ်နေရာ သုံးသလဲ

**command:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**ထွက်ရှိချက်:**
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

### ဥပမာ ၈: အမျိုးအစား ကို JSON ထုတ်

**command:**
```
> export PositionInfo
```

**ထွက်ရှိချက်:**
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

### ဥပမာ ၉: စာရင်း ပြ

**command:**
```
> stats
```

**ထွက်ရှိချက်:**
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

### ဥပမာ ၁၀: Request အမျိုးအစား ပဲ စာရင်း

**command:**
```
> list --request
```

**ထွက်ရှိချက်:**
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

## 📦 အဖြစ်များတဲ့ အသုံး

### အသုံး ၁: "'field not found' အမှား ရနေ"

**ပြဿနာ:** သင့်ကုဒ် က `position.balance` ဖတ်ပေမယ့် အလုပ်မလုပ်

**ဖြေရှင်းနည်း:**
```
> field balance
```

**ရလဒ်:** balance field တကယ် ပါတဲ့ အမျိုးအစား ပြ
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**ပြင်နည်း:** လက်ကျန် က အကောင့် ပေါ်မှာ ရှိတယ်၊ position ပေါ် မဟုတ် — `AccountSummaryData.account_balance` ကို ဖတ်ပါ (`MT5Service.get_account_summary()` သို့ `MT5Sugar.balance` ကနေ)။

---

### အသုံး ၂: "X မှာ ဘယ် field ရှိသလဲ"

**ပြဿနာ:** `PositionInfo` ထဲ ဘာဒေတာ ရှိလဲ မသိ

**ဖြေရှင်းနည်း:**
```
> PositionInfo
```

**ရလဒ်:** field 20 လုံး ပြ (ticket, type, symbol, profit စသည်)

---

### အသုံး ၃: "enum တန်ဖိုး မှန်က ဘာလဲ"

**ပြဿနာ:** `order_type` အတွက် ဘယ်တန်ဖိုး သုံးရမလဲ မသိ

**ဖြေရှင်းနည်း:**
```
> enum ENUM_ORDER_TYPE_TF
```

**ရလဒ်:** တန်ဖိုး အားလုံး ပြ:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### အသုံး ၄: "position နဲ့ ပတ်သက်တဲ့ အမျိုးအစား ရှာချင်"

**ပြဿနာ:** API စူးစမ်းနေ၊ position နဲ့ ပတ်သက်တဲ့ ဖွဲ့စည်းပုံ အားလုံး ကြည့်ချင်

**ဖြေရှင်းနည်း:**
```
> search Position
```

**ရလဒ်:** အမည် ထဲ "Position" ပါတဲ့ အမျိုးအစား 16 လုံး ပြ

---

### အသုံး ၅: "ရနိုင်တာ ကြည့်ချင်"

**ပြဿနာ:** API အသစ်၊ စူးစမ်းချင်

**ဖြေရှင်းနည်း:**
```
> list
```

**ရလဒ်:** ရနိုင်တဲ့ အမျိုးအစား အားလုံး၊ အုပ်စု လိုက် ပြ

---

### အသုံး ၆: "ဈေး field အားလုံး လို"

**ပြဿနာ:** API ထဲ ဈေး နဲ့ ပတ်သက်တဲ့ field အားလုံး ရှာချင်

**ဖြေရှင်းနည်း:**
```
> findtype double
```

**ရလဒ်:** double field အားလုံး (ဈေး၊ volume၊ အမြတ် စသည်) အမျိုးအစား အလိုက် ပြ

---

### အသုံး ၇: "ဒီ enum ကို ဘယ်နေရာ သုံးသလဲ"

**ပြဿနာ:** enum တစ်ခု ရှိ၊ ဘယ်အမျိုးအစား သုံးလဲ သိချင်

**ဖြေရှင်းနည်း:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**ရလဒ်:** ဒီ enum သုံးတဲ့ အမျိုးအစား နဲ့ field အားလုံး ပြ

---

### အသုံး ၈: "စာရွက်စာတမ်း ထုတ်ချင်"

**ပြဿနာ:** အဖွဲ့ ဒါမှမဟုတ် ပြင်ပ ကိရိယာ အတွက် အမျိုးအစား ဖွဲ့စည်းပုံ မှတ်တမ်း လို

**ဖြေရှင်းနည်း:**
```
> export PositionInfo
```

**ရလဒ်:** field နံပါတ်၊ အမျိုးအစား၊ enum တန်ဖိုး ပါတဲ့ JSON ဖွဲ့စည်းပုံ အစုံ ရ

---

## ℹ️ စာရင်း

inspector မောင်းရင် လက်ရှိ protobuf package ကို အပြည့် ဖုံးပါတယ်။

- **စာ အမျိုးအစား စုစုပေါင်း:** 216 (MT5 gRPC protobuf စာ အမျိုးအစား အားလုံး)
- **enum စုစုပေါင်း:** 60 (enum တန်ဖိုး 644)
- **field စုစုပေါင်း:** 945 (အမျိုးအစား အားလုံး ပေါင်း)
- **field အမျိုးအစား:** protobuf အမျိုးအစား 167 မျိုး
- **လွှမ်းခြုံ:** စစ်ထားတဲ့ MT5 gRPC module ရဲ့ 100%

---

## အရေးကြီး enum (မကြာခဏ သုံး)

| enum အမည် | ဖော်ပြချက် | အဖြစ်များတဲ့ တန်ဖိုး |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | order အမျိုးအစား (အရောင်းအဝယ် function) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (တန်ဖိုး 9) |
| `TMT5_ENUM_ORDER_TYPE` | order အမျိုးအစား (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT စသည် (တန်ဖိုး 9) |
| `SUB_ENUM_ORDER_TYPE` | order အမျိုးအစား (stream ဖြစ်ရပ်) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL စသည် (တန်ဖိုး 9) |
| `BMT5_ENUM_POSITION_TYPE` | position ဦးတည်ချက် | BMT5_POSITION_TYPE_BUY, …_SELL (တန်ဖိုး 2) |
| `BMT5_ENUM_ORDER_STATE` | order အခြေအနေ | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (တန်ဖိုး 10) |
| `SUB_ENUM_DEAL_TYPE` | deal အမျိုးအစား (stream) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL စသည် (တန်ဖိုး 18) |
| `BMT5_ENUM_DEAL_REASON` | deal အကောင်အထည် အကြောင်း | Client, Expert, SL, TP, Mobile (တန်ဖိုး 11) |
| `BMT5_ENUM_POSITION_REASON` | position ဘာကြောင့် ဖွင့်သလဲ | Client, Mobile, Web, Expert, SL, TP, SO (တန်ဖိုး 7) |
| `SymbolInfoDoubleProperty` | symbol ဈေး ဂုဏ်သတ္တိ | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (တန်ဖိုး 60) |
| `SymbolInfoIntegerProperty` | symbol ကိန်းပြည့် ဂုဏ်သတ္တိ | DIGITS, SPREAD, TRADE_MODE စသည် (တန်ဖိုး 37) |
| `AccountInfoDoublePropertyType` | အကောင့် double ဂုဏ်သတ္တိ | BALANCE, EQUITY, MARGIN စသည် (တန်ဖိုး 14) |

**မှတ်ချက်:** enum အမည် ရှေ့ဆက် က သုံးတဲ့ နေရာ ပြပါတယ်။

- `TMT5_*` / `ENUM_*_TF` - အရောင်းအဝယ် function enum (order_send, order_calc_*)
- `BMT5_*` - အခြေ MT5 enum (position, order, မှတ်တမ်း ဒေတာ, အကြောင်း)
- `SUB_*` - subscribe/stream enum (ချက်ချင်း ရောက်လာတဲ့ ဖြစ်ရပ်)

---

## လုပ်ဆောင်ချက်

| လုပ်ဆောင်ချက် | ဖော်ပြချက် |
|---------|-------------|
| **စာလုံးအကြီးအသေး မခွဲ ရှာ** | `search Order` = `search order` |
| **field တစ်စိတ် ကိုက်** | `field profit` က `profit` နဲ့ `take_profit` နှစ်ခုလုံး ရှာ |
| **အမျိုးအစား အုပ်စု** | `[Request]`၊ `[Reply]`၊ `[Data]`၊ `[Info]` တံဆိပ် ပြ |
| **အုပ်စု စစ်ထုတ်** | `list --request`၊ `list --reply` စသည် |
| **field အမျိုးအစား ရှာ** | `findtype double` က double field အားလုံး ရှာ |
| **enum သုံးနေရာ ခြေရာ** | `whereenum <name>` က enum ဘယ်နေရာ သုံးလဲ ပြ |
| **JSON ထုတ်** | `export <TypeName>` က ဖွဲ့စည်း JSON ထုတ် |
| **အသေးစိတ် စာရင်း** | `stats` က တိုင်းတာချက် အစုံ ပြ |
| **array အမှတ်** | ထပ်/array field အတွက် `[]` နောက်ဆက် |
| **protobuf field နံပါတ်** | field တစ်ခုစီ ရဲ့ `#N` ပြ |
| **အကြံပေး အမှား စာ** | အမျိုးအစား မတွေ့ရင် အစားထိုး အကြံပေး |

---

## အပြန်အလှန် session ဥပမာ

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

## အကောင်အထည် အသေးစိတ်

Protobuf Inspector က Python reflection သုံးပါတယ်။

1. စချိန် protobuf အမျိုးအစား အားလုံး မှတ်
2. မှတ်ဉာဏ်ထဲ အညွှန်း လုပ်:
   - field အမည် → အမျိုးအစား
   - field အမျိုးအစား → field
   - enum အမည် → သုံးနေရာ
3. ချက်ချင်း ရှာ နဲ့ ကြည့်
4. ဖွဲ့စည်းပုံ ရှင်းအောင် ထွက်ရှိချက် ပုံစံချ
5. metadata အစုံ နဲ့ JSON ထုတ်

**ရင်းမြစ် ဖိုင်:** `examples/0_common/16_protobuf_inspector.py`

**စစ်ထားတဲ့ module:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (stream ဖြစ်ရပ်, SUB_ENUM_* enum)
- `mt5_term_api_connection_pb2` (ချိတ်ဆက်မှု စီမံ)

---

## နည်းပညာ မှတ်ချက်

- **MT5 ချိတ်ဆက်မှု မလို** - အမျိုးအစား အဓိပ္ပာယ် စစ်တဲ့၊ အော့ဖ်လိုင်း ကိရိယာ သီးသန့်
- **လွှမ်းခြုံ အပြည့်** - စစ်ထားတဲ့ MT5 gRPC module က အမျိုးအစား နဲ့ enum အားလုံး
- **ချက်ချင်း ရှာ** - မြန်မြန် ကြည့်ဖို့ မှတ်ဉာဏ်ထဲ အညွှန်း
- **ရေးသားစဉ် ပဲ** - ထုတ်လုပ်မှု သုံးဖို့ မရည်ရွယ်
- **Python reflection** - အတွင်းကြည့်ဖို့ protobuf DESCRIPTOR API သုံး
- **JSON ထုတ်** - ပြင်ပ စာရွက်စာတမ်း ကိရိယာ နဲ့ ကိုက်

---

## ဒီ ကိရိယာ ကို ဘယ်အချိန် သုံးမလဲ

**inspector ကို ဒီအခါ သုံးပါ:**

- MT5 gRPC API ဖွဲ့စည်းပုံ လေ့လာ
- "field not found" အမှား ရှာ
- ရနိုင်တဲ့ protobuf အမျိုးအစား စူးစမ်း
- enum တန်ဖိုး ရှာ
- API ခေါ်ဆိုမှု အတွက် တောင်းဆို/အဖြေ အမျိုးအစား မှန် ရှာ
- ကုဒ် မရေးခင် စာ ဖွဲ့စည်းပုံ နားလည်
- အမျိုးအစား သတ်မှတ် ရဲ့ field အားလုံး ခွဲ (ဥပမာ double field အားလုံး)
- API တစ်လျှောက် enum သုံးနေရာ ခြေရာ
- အမျိုးအစား အတွက် စာရွက်စာတမ်း ထုတ်
- API စာရင်း ဆန်းစစ်

**ဒီအခါ မသုံးပါနဲ့:**

- မောင်းနေတဲ့ ဒေတာ စစ် (debugger သုံးပါ)
- ထုတ်လုပ်မှု ကုဒ် (ဒါက ရေးသားစဉ် ကိရိယာ)
- API ချိတ်ဆက်မှု စမ်း (demo ချိတ်ဆက်မှု သုံးပါ)

---

## အကြံပြုချက်

1. **ရှာ ကနေ စပါ** - နယ်ပယ် အကြမ်း သိရင် `search <keyword>` အရင် သုံးပါ
2. **field ရှာ သုံးပါ** - field အမည် မြင်ပေမယ့် ဘယ်အမျိုးအစား လဲ မသိရင် `field <name>`
3. **enum ကို စောစော စူးစမ်းပါ** - enum တန်ဖိုး နားလည်ရင် နောက်မှ အမှား ရှာချိန် သက်သာ
4. **list က မိတ်ဆွေ** - ရပ်သွားရင် `list` နဲ့ ရနိုင်တဲ့ အမျိုးအစား ကြည့်ပါ
5. **စာလုံးအကြီးအသေး မအရေးကြီး** - command ကို စာလုံးသေး ရိုက်၊ ပိုမြန်
6. **စစ်ထုတ် သုံးပါ** - `list --request` က လိုတာ ပဲ ပြ
7. **အမျိုးအစား နဲ့ ရှာ** - ဈေး/volume field အားလုံး အတွက် `findtype double`
8. **enum သုံးနေရာ ခြေရာ** - `whereenum` က အမျိုးအစား ဆက်နွယ်မှု ပြ
9. **စာရွက်စာတမ်း အတွက် ထုတ်** - အဖွဲ့ စာရွက်စာတမ်း JSON အတွက် `export`
10. **စာရင်း စစ်** - API ဖွဲ့စည်းပုံ အကျဉ်း အတွက် `stats`

---

## အမြန် စတင် လမ်းစဉ်

**API စူးစမ်းဖို့ စတင်သူ လမ်းစဉ်:**

```bash
# 1. inspector စ
cd examples
python main.py inspect

# 2. ရှိတာ ကြည့်
> list

# 3. လိုတာ ရှာ
> search Position

# 4. အမျိုးအစား စစ်
> PositionInfo

# 5. enum တန်ဖိုး စစ်
> enum ENUM_ORDER_TYPE_TF

# 6. ဆက်စပ် အမျိုးအစား ရှာ
> field ticket

# 7. အမျိုးအစား နဲ့ field ရှာ
> findtype double

# 8. enum သုံးနေရာ စစ်
> whereenum ENUM_ORDER_TYPE_TF

# 9. အသေးစိတ် စာရင်း ယူ
> stats

# 10. JSON ထုတ်
> export PositionInfo
```

---

## လေ့လာ session ဥပမာ

**ရည်ရွယ်ချက်:** "position ပိတ်ချင်တယ်၊ ဘာလိုသလဲ"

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

# အခု သိပြီ:
# - OrderCloseRequest နဲ့ ပိတ် (ticket, ထည့်ချင်မှ တစ်စိတ် volume, slippage)
# - OrderCloseReply ပြန်ရ — အောင်ရင် returned_code == 10009 စစ်
#   (RETURN_CODES_REFERENCE.md ကြည့်)
# - လက်တွေ့ မှာ MT5Sugar.close_position(ticket) က ဒါ အကုန် အုပ်ပေး
```

---

## ပြဿနာ ရှာဖွေခြင်း

**မေး: အမျိုးအစား မတွေ့**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**ဖြေ:** အမည် တစ်စိတ် နဲ့ search သုံးပြီး ဆင်တဲ့ အမျိုးအစား ရှာပါ

---

**မေး: အမျိုးအစား အများကြီး ကိုက်**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**ဖြေ:** ဆိုလိုတာ အတိအကျ ရွေးပါ (ဥပမာ ဖွင့်ထားတဲ့ pending/open order အတွက် `OpenedOrderInfo`)။

---

**မေး: OpenedOrderInfo နဲ့ OrderSendRequest ဘာကွာသလဲ**

**ဖြေ:** inspector သုံးပါ။

- `OpenedOrderInfo` - ရှိပြီးသား order အကြောင်း (field 24: အခြေအနေ၊ အချိန်၊ အမျိုးအစား စသည်)
- `OrderSendRequest` - order အသစ် လုပ်ဖို့ တောင်းဆိုချက် (order ပါရာမီတာ field 13)

စည်းမျဉ်း:

- `*Request` - API မက်သဒ် အတွက် ထည့်သွင်းချက် (သင် ပို့တာ)
- `*Reply` - API မက်သဒ် ကနေ ပြန်လာတဲ့ တန်ဖိုး (သင် ရတာ)
- `*Info` - အရာဝတ္ထု အကြောင်း ဖွဲ့စည်း ဒေတာ (position, order, deal, symbol)
- `*Data` - အဖြေ ထဲ ပြန်လာတဲ့ payload ဒေတာ ဖွဲ့စည်းပုံ

---

**မေး: ဘယ် field က double၊ ဘယ်ဟာ int64 လဲ**

**ဖြေ:** field အမျိုးအစား ရှာ သုံးပါ။

```
> findtype double    # ဈေး/volume/အမြတ် field အားလုံး
> findtype int64     # ID/magic/ticket field အားလုံး
> findtype string    # စာ field အားလုံး (symbol, comment စသည်)
```

---

**မေး: enum X ကို ဘယ်နေရာ သုံးသလဲ**

**ဖြေ:** enum သုံးနေရာ ရှာ သုံးပါ။

```
> whereenum ENUM_ORDER_TYPE_TF
# ဒီ enum သုံးတဲ့ အမျိုးအစား နဲ့ field အားလုံး ပြ
```

---

## command အမြန် ကိုးကားချက်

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

**နောက်တစ်ဆင့်:**

- `python main.py inspect` မောင်းပြီး စူးစမ်းပါ
- API စာရွက်စာတမ်း အစုံ အတွက် [MT5Account ပင်မ အကျဉ်းချုပ်](../MT5Account/MT5Account.Master.Overview.md) ကြည့်ပါ
- `examples/` ထဲက demo ဥပမာ စမ်းပါ
- အမှား ကုဒ် အတွက် [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) ကြည့်ပါ
- ကုဒ် ဥပမာ အတွက် [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) ကြည့်ပါ

