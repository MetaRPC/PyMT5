# Protobuf Inspector - ইন্টারঅ্যাক্টিভ টাইপ এক্সপ্লোরার

> **MT5 gRPC API-এর protobuf টাইপ, ফিল্ড, enum এবং ডেটা স্ট্রাকচার অন্বেষণের জন্য ইন্টারঅ্যাক্টিভ ডেভেলপার ইউটিলিটি**

---

## 🏛️ এই টুলটি কী করে

Protobuf Inspector হলো একটি **ইন্টারঅ্যাক্টিভ কমান্ড-লাইন টুল**, যা আপনাকে MT5 gRPC API-এর স্ট্রাকচার অন্বেষণ করতে সাহায্য করে:

- টাইপ, ফিল্ড এবং enum-এর ইন্টারঅ্যাক্টিভ অনুসন্ধান
- protobuf মেসেজ স্ট্রাকচারের রিয়েল-টাইম পরিদর্শন
- ফিল্ড-ভিত্তিক অনুসন্ধান — কোন টাইপে নির্দিষ্ট ফিল্ড রয়েছে তা খুঁজে বের করা
- ফিল্ডের ডেটা টাইপ অনুযায়ী অনুসন্ধান — double, string, enum ইত্যাদি
- enum-এর সম্ভাব্য সব মান অন্বেষণ
- enum ব্যবহারের অবস্থান শনাক্তকরণ — নির্দিষ্ট enum কোথায় ব্যবহৃত হয়েছে তা খুঁজে বের করা
- ফিল্টারসহ টাইপ ব্রাউজিং — ক্যাটাগরি অনুযায়ী টাইপের তালিকা প্রদর্শন
- JSON এক্সপোর্ট — টাইপ স্ট্রাকচার JSON হিসেবে এক্সপোর্ট করে ডকুমেন্টেশনে ব্যবহার
- পরিসংখ্যান: ফিল্ডের ধরন, enum-এর সংখ্যা ও অন্যান্য মেট্রিক

!!! note "এই গাইডের সংখ্যাগুলো বর্তমান অবস্থার একটি স্ন্যাপশট"
    নিচের সংখ্যা এবং নমুনা আউটপুটগুলো বর্তমান `MetaRpcMT5` protobuf প্যাকেজ থেকে সংগ্রহ করা হয়েছে। API-এর উন্নয়নের সঙ্গে সঙ্গে **এগুলোর সংখ্যা বৃদ্ধি পায়**, তাই আপনার ক্ষেত্রে মোট সংখ্যা ভিন্ন হতে পারে — বর্তমান মান জানতে নিজে `stats` এবং অন্যান্য কমান্ড চালান। কমান্ড এবং কাজের পদ্ধতি একই থাকবে।

---

## 🏁 শুরু করা

### Inspector চালানো

```bash
cd examples
python main.py inspect
```

আপনি একটি ইন্টারঅ্যাক্টিভ প্রম্পট দেখতে পাবেন:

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

## 🧰 উপলব্ধ কমান্ডসমূহ

| কমান্ড                             | বিবরণ                                            | উদাহরণ                         |
| ---------------------------------- | ------------------------------------------------ | ------------------------------ |
| `list` অথবা `ls`                   | উপলব্ধ সব protobuf টাইপ প্রদর্শন করে             | `list`                         |
| `list --request`                   | শুধু Request টাইপ প্রদর্শন করে                   | `list --request`               |
| `list --reply`                     | শুধু Reply টাইপ প্রদর্শন করে                     | `list --reply`                 |
| `list --data`                      | শুধু Data টাইপ প্রদর্শন করে                      | `list --data`                  |
| `list --info`                      | শুধু Info টাইপ প্রদর্শন করে                      | `list --info`                  |
| `<TypeName>`                       | নির্দিষ্ট টাইপের স্ট্রাকচার পরিদর্শন করে         | `PositionInfo`                 |
| `search <text>` অথবা `find <text>` | নির্দিষ্ট টেক্সট রয়েছে এমন টাইপ অনুসন্ধান করে   | `search Order`                 |
| `field <name>`                     | নির্দিষ্ট ফিল্ড রয়েছে এমন সব টাইপ খুঁজে বের করে | `field ticket`                 |
| `findtype <type>`                  | নির্দিষ্ট টাইপের সব ফিল্ড খুঁজে বের করে          | `findtype double`              |
| `enum <name>`                      | enum-এর সব মান প্রদর্শন করে                      | `enum ENUM_ORDER_TYPE_TF`      |
| `whereenum <name>`                 | enum কোথায় ব্যবহৃত হয়েছে তা খুঁজে বের করে      | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>`                | টাইপ স্ট্রাকচার JSON-এ এক্সপোর্ট করে             | `export PositionInfo`          |
| `stats`                            | বিস্তারিত পরিসংখ্যান প্রদর্শন করে                | `stats`                        |
| `help` অথবা `?`                    | সহায়তা বার্তা প্রদর্শন করে                      | `help`                         |
| `exit` অথবা `quit`                 | Inspector থেকে বের হয়ে যায়                     | `exit`                         |

---

## ব্যবহারিক উদাহরণ

### উদাহরণ ১: PositionInfo-তে কোন কোন ফিল্ড রয়েছে তা খুঁজে বের করা

**কমান্ড:**

```
> PositionInfo
```

**আউটপুট:**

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

### উদাহরণ ২: কোন টাইপগুলোতে "ticket" ফিল্ড রয়েছে তা খুঁজে বের করা

**কমান্ড:**

```
> field ticket
```

**আউটপুট:**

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

### উদাহরণ ৩: ORDER_TYPE enum-এর সব মান দেখা

**কমান্ড:**

```
> enum ENUM_ORDER_TYPE_TF
```

**আউটপুট:**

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

### উদাহরণ ৩a: স্ট্রিমিং ইভেন্টের ORDER_TYPE enum দেখা

**কমান্ড:**

```
> enum SUB_ENUM_ORDER_TYPE
```

**আউটপুট:**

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

**দ্রষ্টব্য:** স্ট্রিমিং ইভেন্টের (on_trade, on_trade_transaction ইত্যাদি) জন্য `SUB_ENUM_*` enum এবং ট্রেডিং ফাংশনের (order_send, order_modify ইত্যাদি) জন্য `ENUM_*_TF` enum ব্যবহার করুন।

---

### উদাহরণ ৪: "Position"-সম্পর্কিত সব টাইপ খুঁজে বের করা

**কমান্ড:**

```
> search Position
```

**আউটপুট:**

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

### উদাহরণ ৫: উপলব্ধ সব টাইপ প্রদর্শন করা

**কমান্ড:**

```
> list
```

**আউটপুট:**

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

### উদাহরণ ৬: সব double ফিল্ড খুঁজে বের করা

**কমান্ড:**

```
> findtype double
```

**আউটপুট:**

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

### উদাহরণ ৭: enum কোথায় ব্যবহৃত হয়েছে তা খুঁজে বের করা

**কমান্ড:**

```
> whereenum ENUM_ORDER_TYPE_TF
```

**আউটপুট:**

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

### উদাহরণ ৮: টাইপ JSON-এ এক্সপোর্ট করা

**কমান্ড:**

```
> export PositionInfo
```

**আউটপুট:**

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

### উদাহরণ ৯: পরিসংখ্যান প্রদর্শন করা

**কমান্ড:**

```
> stats
```

**আউটপুট:**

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

### উদাহরণ ১০: শুধু Request টাইপের তালিকা প্রদর্শন করা

**কমান্ড:**

```
> list --request
```

**আউটপুট:**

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

## 📦 সাধারণ ব্যবহারের ক্ষেত্রসমূহ

### ব্যবহারের ক্ষেত্র ১: "'field not found' এরর পাওয়া যাচ্ছে"

**সমস্যা:** আপনার কোড `position.balance` পড়ার চেষ্টা করছে, কিন্তু এটি কাজ করছে না।

**সমাধান:**

```
> field balance
```

**ফলাফল:** কোন টাইপগুলোতে প্রকৃতপক্ষে balance ফিল্ড রয়েছে তা প্রদর্শন করে।

```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**সংশোধন:** Balance অ্যাকাউন্টের অন্তর্ভুক্ত, পজিশনের নয় — `AccountSummaryData.account_balance` পড়ুন (`MT5Service.get_account_summary()` অথবা `MT5Sugar.balance`-এর মাধ্যমে)।

---

### ব্যবহারের ক্ষেত্র ২: "X-এ কোন কোন ফিল্ড রয়েছে?"

**সমস্যা:** `PositionInfo`-তে কী কী ডেটা রয়েছে তা জানা নেই।

**সমাধান:**

```
> PositionInfo
```

**ফলাফল:** সব 20টি ফিল্ড প্রদর্শন করে (ticket, type, symbol, profit ইত্যাদি)।

---

### ব্যবহারের ক্ষেত্র ৩: "enum-এর বৈধ মানগুলো কী কী?"

**সমস্যা:** `order_type`-এর জন্য কোন মান ব্যবহার করতে হবে তা জানা নেই।

**সমাধান:**

```
> enum ENUM_ORDER_TYPE_TF
```

**ফলাফল:** সব মান প্রদর্শন করে:

```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### ব্যবহারের ক্ষেত্র ৪: "পজিশন-সম্পর্কিত টাইপগুলো খুঁজে বের করতে হবে"

**সমস্যা:** API অন্বেষণ করছেন এবং পজিশন-সম্পর্কিত সব স্ট্রাকচার দেখতে চান।

**সমাধান:**

```
> search Position
```

**ফলাফল:** যেসব টাইপের নামে "Position" রয়েছে, সেই সব 16টি টাইপ প্রদর্শন করে।

---

### ব্যবহারের ক্ষেত্র ৫: "কী কী উপলব্ধ রয়েছে তা দেখতে চাই"

**সমস্যা:** API ব্যবহারে নতুন এবং এটি অন্বেষণ করতে চান।

**সমাধান:**

```
> list
```

**ফলাফল:** ক্যাটাগরি অনুযায়ী সাজানো উপলব্ধ সব টাইপ প্রদর্শন করে।

---

### ব্যবহারের ক্ষেত্র ৬: "মূল্য-সম্পর্কিত সব ফিল্ড প্রয়োজন"

**সমস্যা:** API-এর মূল্য-সম্পর্কিত সব ফিল্ড খুঁজে বের করতে চান।

**সমাধান:**

```
> findtype double
```

**ফলাফল:** টাইপ অনুযায়ী গ্রুপ করা সব double ফিল্ড প্রদর্শন করে (মূল্য, ভলিউম, মুনাফা ইত্যাদি)।

---

### ব্যবহারের ক্ষেত্র ৭: "এই enum কোথায় ব্যবহৃত হয়েছে?"

**সমস্যা:** একটি enum রয়েছে এবং কোন টাইপগুলো এটি ব্যবহার করে তা জানতে চান।

**সমাধান:**

```
> whereenum ENUM_ORDER_TYPE_TF
```

**ফলাফল:** এই enum ব্যবহার করে এমন সব টাইপ এবং ফিল্ড প্রদর্শন করে।

---

### ব্যবহারের ক্ষেত্র ৮: "ডকুমেন্টেশন তৈরি করা"

**সমস্যা:** টিম অথবা বাহ্যিক টুলের জন্য টাইপ স্ট্রাকচারের ডকুমেন্টেশন তৈরি করতে হবে।

**সমাধান:**

```
> export PositionInfo
```

**ফলাফল:** ফিল্ড নম্বর, টাইপ এবং enum-এর মানসহ সম্পূর্ণ JSON স্ট্রাকচার পাওয়া যায়।

---

## ℹ️ পরিসংখ্যান

Inspector চালানোর সময় এটি বর্তমান protobuf প্যাকেজের সম্পূর্ণ কভারেজ প্রদান করে:

- **মোট মেসেজ টাইপ:** 216 (MT5 gRPC-এর সব protobuf মেসেজ টাইপ)
- **মোট enum:** 60 (644টি enum মানসহ)
- **মোট ফিল্ড:** 945 (সব টাইপ মিলিয়ে)
- **ফিল্ড টাইপ:** 167টি স্বতন্ত্র protobuf টাইপ
- **কভারেজ:** স্ক্যান করা MT5 gRPC মডিউলগুলোর 100%

---

## গুরুত্বপূর্ণ enum (নিয়মিত ব্যবহৃত)

| Enum-এর নাম                     | বিবরণ                              | সাধারণ মানসমূহ                                                  |
| ------------------------------- | ---------------------------------- | --------------------------------------------------------------- |
| `ENUM_ORDER_TYPE_TF`            | অর্ডারের টাইপ (ট্রেডিং ফাংশন)      | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9টি মান) |
| `TMT5_ENUM_ORDER_TYPE`          | অর্ডারের টাইপ (order_send)         | TMT5_ORDER_TYPE_BUY, …\_SELL, …\_BUY_LIMIT ইত্যাদি (9টি মান)    |
| `SUB_ENUM_ORDER_TYPE`           | অর্ডারের টাইপ (স্ট্রিমিং ইভেন্ট)   | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL ইত্যাদি (9টি মান)       |
| `BMT5_ENUM_POSITION_TYPE`       | পজিশনের দিক                        | BMT5_POSITION_TYPE_BUY, …\_SELL (2টি মান)                       |
| `BMT5_ENUM_ORDER_STATE`         | অর্ডারের অবস্থা                    | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10টি মান) |
| `SUB_ENUM_DEAL_TYPE`            | ডিলের টাইপ (স্ট্রিমিং)             | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL ইত্যাদি (18টি মান)        |
| `BMT5_ENUM_DEAL_REASON`         | ডিল সম্পাদনের কারণ                 | Client, Expert, SL, TP, Mobile (11টি মান)                       |
| `BMT5_ENUM_POSITION_REASON`     | পজিশন খোলার কারণ                   | Client, Mobile, Web, Expert, SL, TP, SO (7টি মান)               |
| `SymbolInfoDoubleProperty`      | সিম্বলের মূল্য-সংক্রান্ত প্রপার্টি | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60টি মান)               |
| `SymbolInfoIntegerProperty`     | সিম্বলের integer প্রপার্টি         | DIGITS, SPREAD, TRADE_MODE ইত্যাদি (37টি মান)                   |
| `AccountInfoDoublePropertyType` | অ্যাকাউন্টের double প্রপার্টি      | BALANCE, EQUITY, MARGIN ইত্যাদি (14টি মান)                      |

**দ্রষ্টব্য:** enum-এর নামের প্রিফিক্স তার ব্যবহারের ক্ষেত্র নির্দেশ করে:

- `TMT5_*` / `ENUM_*_TF` — ট্রেডিং ফাংশনের enum (order_send, order_calc\_\*)
- `BMT5_*` — MT5-এর মৌলিক enum (পজিশন, অর্ডার, ঐতিহাসিক ডেটা, কারণ)
- `SUB_*` — সাবস্ক্রিপশন/স্ট্রিমিং enum (রিয়েল-টাইম ইভেন্ট)

---

## বৈশিষ্ট্যসমূহ

| বৈশিষ্ট্য                                    | বিবরণ                                                               |
| -------------------------------------------- | ------------------------------------------------------------------- |
| **বড় ও ছোট হাতের অক্ষর-নিরপেক্ষ অনুসন্ধান** | `search Order` = `search order`                                     |
| **ফিল্ডের নামের আংশিক মিল**                  | `field profit` কমান্ডটি `profit` এবং `take_profit` উভয়ই খুঁজে পায় |
| **টাইপের শ্রেণিবিন্যাস**                     | `[Request]`, `[Reply]`, `[Data]`, `[Info]` ট্যাগ প্রদর্শন করে       |
| **ক্যাটাগরি অনুযায়ী ফিল্টারিং**             | `list --request`, `list --reply` ইত্যাদি                            |
| **ফিল্ডের টাইপ অনুযায়ী অনুসন্ধান**          | `findtype double` সব double ফিল্ড খুঁজে বের করে                     |
| **enum ব্যবহারের অবস্থান শনাক্তকরণ**         | `whereenum <name>` enum কোথায় ব্যবহৃত হয়েছে তা প্রদর্শন করে       |
| **JSON এক্সপোর্ট**                           | `export <TypeName>` সুসংগঠিত JSON আউটপুট প্রদান করে                 |
| **বিস্তারিত পরিসংখ্যান**                     | `stats` বিস্তারিত মেট্রিকস প্রদর্শন করে                             |
| **অ্যারে নির্দেশক**                          | repeated/array ফিল্ডের জন্য `[]` সাফিক্স                            |
| **Protobuf ফিল্ড নম্বর**                     | প্রতিটি ফিল্ডের জন্য `#N` প্রদর্শন করে                              |
| **স্মার্ট এরর বার্তা**                       | টাইপ খুঁজে পাওয়া না গেলে বিকল্প টাইপের পরামর্শ দেয়                |

---

## ইন্টারঅ্যাক্টিভ সেশনের উদাহরণ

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

## বাস্তবায়নের বিস্তারিত

Protobuf Inspector নিম্নলিখিত কাজগুলো সম্পাদনের জন্য Python reflection ব্যবহার করে:

1. চালু হওয়ার সময় সব protobuf টাইপ রেজিস্টার করা
2. নিম্নলিখিত বিষয়গুলোর জন্য ইন-মেমরি ইনডেক্স তৈরি করা:
   - ফিল্ডের নাম → টাইপের ম্যাপিং
   - ফিল্ডের টাইপ → ফিল্ডের ম্যাপিং
   - enum-এর নাম → ব্যবহারের অবস্থানের ম্যাপিং
3. তাৎক্ষণিক অনুসন্ধান এবং তথ্য খুঁজে বের করার সুবিধা প্রদান করা
4. আউটপুট সুসংগঠিত ও সহজবোধ্যভাবে ফরম্যাট করা
5. সম্পূর্ণ মেটাডেটাসহ JSON-এ এক্সপোর্ট করা

**সোর্স ফাইল:** `examples/0_common/16_protobuf_inspector.py`

**স্ক্যান করা মডিউলসমূহ:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (স্ট্রিমিং ইভেন্ট, SUB_ENUM\_\* enum)
- `mt5_term_api_connection_pb2` (সংযোগ ব্যবস্থাপনা)

---

## প্রযুক্তিগত নোট

- **MT5 সংযোগের প্রয়োজন নেই** — এটি সম্পূর্ণ অফলাইন একটি টুল, যা টাইপের সংজ্ঞা পরিদর্শন করে।
- **সম্পূর্ণ কভারেজ** — স্ক্যান করা MT5 gRPC মডিউলগুলোর সব টাইপ এবং enum।
- **তাৎক্ষণিক অনুসন্ধান** — দ্রুত তথ্য খুঁজে বের করার জন্য ইন-মেমরি ইনডেক্স।
- **শুধু ডেভেলপমেন্টের জন্য** — প্রোডাকশন ব্যবহারের উদ্দেশ্যে তৈরি নয়।
- **Python reflection** — ইন্ট্রোস্পেকশনের জন্য protobuf DESCRIPTOR API ব্যবহার করে।
- **JSON এক্সপোর্ট** — বাহ্যিক ডকুমেন্টেশন টুলের সঙ্গে সামঞ্জস্যপূর্ণ।

---

## কখন এই টুলটি ব্যবহার করবেন

**নিম্নলিখিত ক্ষেত্রে Inspector ব্যবহার করুন:**

- MT5 gRPC API-এর স্ট্রাকচার শেখার সময়
- "field not found" এরর ডিবাগ করার সময়
- উপলব্ধ protobuf টাইপ অন্বেষণ করার সময়
- enum-এর মান খুঁজে বের করার সময়
- API কলের জন্য সঠিক request/response টাইপ খুঁজে বের করার সময়
- কোড লেখার আগে মেসেজ স্ট্রাকচার বোঝার জন্য
- নির্দিষ্ট টাইপের সব ফিল্ড শনাক্ত করার জন্য (যেমন, সব double ফিল্ড)
- API জুড়ে enum-এর ব্যবহার শনাক্ত করার জন্য
- টাইপের ডকুমেন্টেশন তৈরি করার জন্য
- API-এর পরিসংখ্যান বিশ্লেষণ করার জন্য

**নিম্নলিখিত ক্ষেত্রে ব্যবহার করবেন না:**

- রানটাইম ডেটা পরিদর্শনের জন্য (পরিবর্তে ডিবাগার ব্যবহার করুন)
- প্রোডাকশন কোডে (এটি একটি ডেভেলপমেন্ট টুল)
- API সংযোগ পরীক্ষা করার জন্য (পরিবর্তে ডেমো সংযোগ ব্যবহার করুন)

---

## টিপস ও কৌশল

1. **অনুসন্ধান দিয়ে শুরু করুন** — আপনি যদি সাধারণ বিষয়টি জানেন, তাহলে প্রথমে `search <keyword>` ব্যবহার করুন।
2. **ফিল্ড অনুসন্ধান ব্যবহার করুন** — কোনো ফিল্ডের নাম জানেন, কিন্তু সেটি কোন টাইপের অন্তর্ভুক্ত তা জানেন না, তাহলে `field <name>` ব্যবহার করুন।
3. **শুরুতেই enum অন্বেষণ করুন** — enum-এর মানগুলো বুঝতে পারলে পরবর্তী সময়ে ডিবাগিংয়ের সময় সাশ্রয় হয়।
4. **list কমান্ড আপনার সহায়ক** — কোথাও আটকে গেলে উপলব্ধ টাইপগুলো ব্রাউজ করতে `list` ব্যবহার করুন।
5. **বড় বা ছোট হাতের অক্ষর গুরুত্বপূর্ণ নয়** — দ্রুত কাজ করার জন্য ছোট হাতের অক্ষরে কমান্ড লিখুন।
6. **ফিল্টার ব্যবহার করুন** — `list --request` শুধু আপনার প্রয়োজনীয় টাইপগুলো প্রদর্শন করে।
7. **টাইপ অনুযায়ী অনুসন্ধান করুন** — মূল্য/ভলিউম-সংক্রান্ত সব ফিল্ড দেখতে `findtype double` ব্যবহার করুন।
8. **enum-এর ব্যবহার শনাক্ত করুন** — `whereenum` টাইপগুলোর মধ্যকার সম্পর্ক প্রদর্শন করে।
9. **ডকুমেন্টেশনের জন্য এক্সপোর্ট করুন** — টিমের ডকুমেন্টেশনের জন্য JSON তৈরি করতে `export` ব্যবহার করুন।
10. **পরিসংখ্যান পরীক্ষা করুন** — API-এর সামগ্রিক স্ট্রাকচার বুঝতে `stats` ব্যবহার করুন।

---

## দ্রুত শুরু করার কার্যপ্রবাহ

**নতুনদের জন্য API অন্বেষণের কার্যপ্রবাহ:**

```bash
# 1. Inspector চালু করুন
cd examples
python main.py inspect

# 2. কী কী উপলব্ধ রয়েছে তা ব্রাউজ করুন
> list

# 3. আপনার প্রয়োজনীয় বিষয় অনুসন্ধান করুন
> search Position

# 4. একটি টাইপ পরিদর্শন করুন
> PositionInfo

# 5. enum-এর মান পরীক্ষা করুন
> enum ENUM_ORDER_TYPE_TF

# 6. সম্পর্কিত টাইপগুলো খুঁজে বের করুন
> field ticket

# 7. টাইপ অনুযায়ী ফিল্ড খুঁজে বের করুন
> findtype double

# 8. enum-এর ব্যবহার পরীক্ষা করুন
> whereenum ENUM_ORDER_TYPE_TF

# 9. বিস্তারিত পরিসংখ্যান সংগ্রহ করুন
> stats

# 10. JSON-এ এক্সপোর্ট করুন
> export PositionInfo
```

---

## শেখার সেশনের উদাহরণ

**লক্ষ্য:** "আমি একটি পজিশন বন্ধ করতে চাই, এর জন্য আমার কী প্রয়োজন?"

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

# এখন আপনি জানেন:
# - OrderCloseRequest-এর মাধ্যমে পজিশন বন্ধ করুন (ticket, ঐচ্ছিক আংশিক ভলিউম, slippage)
# - আপনি প্রতিক্রিয়া হিসেবে OrderCloseReply পাবেন — সফলতা নিশ্চিত করতে returned_code == 10009 পরীক্ষা করুন
#   (RETURN_CODES_REFERENCE.md দেখুন)
# - বাস্তবে, MT5Sugar.close_position(ticket) আপনার জন্য এই সম্পূর্ণ প্রক্রিয়াটি পরিচালনা করে
```

---

## সমস্যা সমাধান

**প্রশ্ন: টাইপ খুঁজে পাওয়া যাচ্ছে না**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**উত্তর:** অনুরূপ টাইপ খুঁজে বের করতে নামের একটি অংশ দিয়ে search কমান্ড ব্যবহার করুন।

---

**প্রশ্ন: একাধিক টাইপের সঙ্গে মিল পাওয়া গেছে**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**উত্তর:** আপনার প্রয়োজনীয় নির্দিষ্ট টাইপটি নির্বাচন করুন (যেমন, বর্তমানে সক্রিয় পেন্ডিং/খোলা অর্ডারের জন্য `OpenedOrderInfo`)।

---

**প্রশ্ন: OpenedOrderInfo এবং OrderSendRequest-এর মধ্যে পার্থক্য কী?**

**উত্তর:** Inspector ব্যবহার করুন:

- `OpenedOrderInfo` — বিদ্যমান অর্ডার সম্পর্কে তথ্য (24টি ফিল্ড: অবস্থা, সময়সমূহ, টাইপ ইত্যাদি)।
- `OrderSendRequest` — নতুন অর্ডার তৈরি করার রিকোয়েস্ট (অর্ডারের প্যারামিটার-সংক্রান্ত 13টি ফিল্ড)।

নিয়ম:

- `*Request` — API মেথডের ইনপুট (আপনি যা পাঠান)।
- `*Reply` — API মেথডের আউটপুট (আপনি যা গ্রহণ করেন)।
- `*Info` — বিভিন্ন এনটিটি সম্পর্কে সুসংগঠিত ডেটা (পজিশন, অর্ডার, ডিল, সিম্বল)।
- `*Data` — Reply-এর মধ্যে ফেরত দেওয়া পেলোড ডেটা স্ট্রাকচার।

---

**প্রশ্ন: কোন ফিল্ডগুলো double এবং কোনগুলো int64?**

**উত্তর:** ফিল্ডের টাইপ অনুযায়ী অনুসন্ধান ব্যবহার করুন:

```
> findtype double    # মূল্য/ভলিউম/মুনাফা-সংক্রান্ত সব ফিল্ড
> findtype int64     # ID/magic/ticket-সংক্রান্ত সব ফিল্ড
> findtype string    # সব টেক্সট ফিল্ড (symbol, comment ইত্যাদি)
```

---

**প্রশ্ন: X enum কোথায় ব্যবহৃত হয়েছে?**

**উত্তর:** enum ব্যবহারের অবস্থান অনুসন্ধান করুন:

```
> whereenum ENUM_ORDER_TYPE_TF
# এই enum ব্যবহার করে এমন সব টাইপ এবং ফিল্ড প্রদর্শন করে
```

---

## কমান্ডের সংক্ষিপ্ত রেফারেন্স

```
মৌলিক কমান্ডসমূহ:
  list               - সব টাইপ প্রদর্শন করুন
  list --request     - শুধু Request টাইপ প্রদর্শন করুন
  <TypeName>         - টাইপের স্ট্রাকচার পরিদর্শন করুন
  search <text>      - নাম অনুযায়ী টাইপ খুঁজে বের করুন
  field <name>       - নির্দিষ্ট ফিল্ড রয়েছে এমন টাইপ খুঁজে বের করুন
  enum <name>        - enum-এর মান প্রদর্শন করুন

অতিরিক্ত কমান্ডসমূহ:
  findtype <type>    - টাইপ অনুযায়ী ফিল্ড খুঁজে বের করুন
  whereenum <name>   - enum ব্যবহারের অবস্থান খুঁজে বের করুন
  export <TypeName>  - JSON-এ এক্সপোর্ট করুন
  stats              - পরিসংখ্যান প্রদর্শন করুন

নেভিগেশন:
  help               - সহায়তা প্রদর্শন করুন
  exit               - Inspector থেকে বের হয়ে যান
```

---

**পরবর্তী পদক্ষেপ:**

- `python main.py inspect` চালান এবং অন্বেষণ শুরু করুন!
- সম্পূর্ণ API ডকুমেন্টেশনের জন্য [MT5Account-এর প্রধান ওভারভিউ](../MT5Account/MT5Account.Master.Overview.md) দেখুন।
- `examples/`-এ থাকা ডেমো উদাহরণগুলো চেষ্টা করে দেখুন।
- এরর কোডের জন্য [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) দেখুন।
- কোডিংয়ের উদাহরণের জন্য [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) দেখুন।
