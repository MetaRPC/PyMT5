# Protobuf Inspector — protobuf types को खोजने का interactive tool

> **MT5 gRPC API के protobuf types, fields, enums और data structures देखने के लिए interactive developer tool**

---

## 🏛️ यह tool क्या करता है

Protobuf Inspector एक **interactive command-line tool** है, जो MT5 gRPC API की संरचना देखने में मदद करता है:

- types, fields और enums को interactive तरीके से खोजें
- protobuf message structures को real time में जाँचें
- field खोजें — पता करें कि कोई field किन types में मौजूद है
- field type के आधार पर खोजें — data type (double, string, enum आदि) के अनुसार fields ढूँढ़ें
- Enum values देखें — सभी संभावित enum values खोजें
- enum का इस्तेमाल कहाँ होता है, यह पता लगाएँ
- filters लगाकर types browse करें — category के अनुसार उनकी सूची देखें
- JSON export — documentation के लिए type structures export करें
- statistics का विश्लेषण — field types, enum counts और दूसरे विस्तृत metrics देखें

!!! note "इस guide के आँकड़े मौजूदा snapshot हैं"
    नीचे दिए counts और sample outputs मौजूदा `MetaRpcMT5` protobuf package से लिए गए हैं। API के विस्तार के साथ ये **बढ़ते रहते हैं**, इसलिए आपके run में अलग totals दिख सकते हैं — ताज़ा आँकड़ों के लिए `stats` और commands खुद चलाएँ। Commands और workflow वही रहेंगे।

---

## 🏁 शुरुआत करें

### Inspector चलाएँ

```bash
cd examples
python main.py inspect
```

आपको interactive prompt दिखाई देगा:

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

## 🧰 उपलब्ध commands

| Command | विवरण | उदाहरण |
|---------|-------------|---------|
| `list` या `ls` | सभी उपलब्ध protobuf types दिखाएँ | `list` |
| `list --request` | केवल Request types दिखाएँ | `list --request` |
| `list --reply` | केवल Reply types दिखाएँ | `list --reply` |
| `list --data` | केवल Data types दिखाएँ | `list --data` |
| `list --info` | केवल Info types दिखाएँ | `list --info` |
| `<TypeName>` | किसी खास type की संरचना देखें | `PositionInfo` |
| `search <text>` या `find <text>` | दिए text वाले types खोजें | `search Order` |
| `field <name>` | किसी खास field वाले सभी types खोजें | `field ticket` |
| `findtype <type>` | किसी खास type के सभी fields खोजें | `findtype double` |
| `enum <name>` | सभी enum values दिखाएँ | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | पता करें कि enum कहाँ इस्तेमाल होता है | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Type structure को JSON में export करें | `export PositionInfo` |
| `stats` | विस्तृत आँकड़े दिखाएँ | `stats` |
| `help` या `?` | Help message दिखाएँ | `help` |
| `exit` या `quit` | Inspector से बाहर निकलें | `exit` |

---

## काम के उदाहरण

### Example 1: PositionInfo में कौन-कौन से fields हैं

**कमांड:**
```
> PositionInfo
```

**आउटपुट:**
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

### Example 2: "ticket" field किन types में है, पता करें

**कमांड:**
```
> field ticket
```

**आउटपुट:**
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

### Example 3: ORDER_TYPE की सभी enum values देखें

**कमांड:**
```
> enum ENUM_ORDER_TYPE_TF
```

**आउटपुट:**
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

### Example 3a: Streaming event का ORDER_TYPE enum देखें

**कमांड:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**आउटपुट:**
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

**ध्यान दें:** Streaming events (`on_trade`, `on_trade_transaction` आदि) के लिए `SUB_ENUM_*` enums और trading functions (`order_send`, `order_modify` आदि) के लिए `ENUM_*_TF` enums इस्तेमाल करें।

---

### Example 4: "Position" से जुड़े सभी types खोजें

**कमांड:**
```
> search Position
```

**आउटपुट:**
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

### Example 5: सभी उपलब्ध types दिखाएँ

**कमांड:**
```
> list
```

**आउटपुट:**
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

### Example 6: सभी double fields खोजें

**कमांड:**
```
> findtype double
```

**आउटपुट:**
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

### Example 7: पता करें कि enum कहाँ इस्तेमाल होता है

**कमांड:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**आउटपुट:**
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

### Example 8: Type को JSON में export करें

**कमांड:**
```
> export PositionInfo
```

**आउटपुट:**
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

### Example 9: आँकड़े दिखाएँ

**कमांड:**
```
> stats
```

**आउटपुट:**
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

### Example 10: केवल Request types की सूची देखें

**कमांड:**
```
> list --request
```

**आउटपुट:**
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

## 📦 आम उपयोग

### उपयोग 1: "field not found" error मिल रहा है

**समस्या:** आपका code `position.balance` पढ़ता है, लेकिन यह काम नहीं करता

**समाधान:**
```
> field balance
```

**नतीजा:** पता चलता है कि किन types में balance field मौजूद है
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**ठीक करें:** Balance account में होता है, position में नहीं — `AccountSummaryData.account_balance` पढ़ें (`MT5Service.get_account_summary()` या `MT5Sugar.balance` से)।

---

### उपयोग 2: "X में कौन-कौन से fields हैं?"

**समस्या:** पता नहीं कि `PositionInfo` में कौन-सा data है

**समाधान:**
```
> PositionInfo
```

**नतीजा:** सभी 20 fields दिखते हैं (ticket, type, symbol, profit आदि)

---

### उपयोग 3: "Enum की मान्य values क्या हैं?"

**समस्या:** पता नहीं कि `order_type` के लिए कौन-सी value दें

**समाधान:**
```
> enum ENUM_ORDER_TYPE_TF
```

**नतीजा:** सभी values दिखती हैं:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### उपयोग 4: "Position से जुड़े types ढूँढ़ने हैं"

**समस्या:** API explore करते समय position से जुड़ी सभी structures देखनी हैं

**समाधान:**
```
> search Position
```

**नतीजा:** नाम में "Position" वाले सभी 16 types दिखते हैं

---

### उपयोग 5: "उपलब्ध चीज़ें browse करनी हैं"

**समस्या:** API नए सिरे से सीख रहे हैं और इसे explore करना चाहते हैं

**समाधान:**
```
> list
```

**नतीजा:** Category के अनुसार समूहबद्ध सभी उपलब्ध types दिखते हैं

---

### उपयोग 6: "सभी price fields चाहिए"

**समस्या:** API में price से जुड़े सभी fields खोजने हैं

**समाधान:**
```
> findtype double
```

**नतीजा:** Type के अनुसार समूहबद्ध सभी double fields (prices, volumes, profits आदि) दिखते हैं

---

### उपयोग 7: "यह enum कहाँ इस्तेमाल होता है?"

**समस्या:** Enum मौजूद है, लेकिन पता करना है कि कौन-से types इसका इस्तेमाल करते हैं

**समाधान:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**नतीजा:** इस enum का इस्तेमाल करने वाले सभी types और fields दिखते हैं

---

### उपयोग 8: "Documentation बनाएँ"

**समस्या:** Team या external tools के लिए type structure का documentation बनाना है

**समाधान:**
```
> export PositionInfo
```

**नतीजा:** Field numbers, types और enum values सहित पूरी JSON structure मिलती है

---

## ℹ️ आँकड़े

Inspector चलाने पर मौजूदा protobuf package के पूरे आँकड़े मिलते हैं:

- **कुल Message types:** 216 (MT5 gRPC के सभी protobuf message types)
- **कुल Enums:** 60 (644 enum values के साथ)
- **कुल Fields:** 945 (सभी types में)
- **Field Types:** 167 अलग-अलग protobuf types
- **Coverage:** scan किए गए MT5 gRPC modules का 100%

---

## ज़रूरी Enums (अक्सर इस्तेमाल होने वाले)

| Enum का नाम | विवरण | आम Values |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Order के प्रकार (trade functions) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 values) |
| `TMT5_ENUM_ORDER_TYPE` | Order के प्रकार (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, etc. (9 values) |
| `SUB_ENUM_ORDER_TYPE` | Order के प्रकार (streaming events) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, etc. (9 values) |
| `BMT5_ENUM_POSITION_TYPE` | Position की दिशा | BMT5_POSITION_TYPE_BUY, …_SELL (2 values) |
| `BMT5_ENUM_ORDER_STATE` | Order की states | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 values) |
| `SUB_ENUM_DEAL_TYPE` | Deal के प्रकार (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, etc. (18 values) |
| `BMT5_ENUM_DEAL_REASON` | Deal execute होने का कारण | Client, Expert, SL, TP, Mobile (11 values) |
| `BMT5_ENUM_POSITION_REASON` | Position खुलने का कारण | Client, Mobile, Web, Expert, SL, TP, SO (7 values) |
| `SymbolInfoDoubleProperty` | सिम्बल की price properties | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 values) |
| `SymbolInfoIntegerProperty` | सिम्बल की integer properties | DIGITS, SPREAD, TRADE_MODE, etc. (37 values) |
| `AccountInfoDoublePropertyType` | Account की double properties | BALANCE, EQUITY, MARGIN, etc. (14 values) |

**ध्यान दें:** Enum name के prefixes बताते हैं कि वे कहाँ इस्तेमाल होते हैं:

- `TMT5_*` / `ENUM_*_TF` — trading functions से जुड़े enums (order_send, order_calc_*)
- `BMT5_*` — base MT5 enums (positions, orders, historical data और reasons)
- `SUB_*` — subscription/streaming enums (real-time घटनाओं के लिए)

---

## सुविधाएँ

| सुविधा | विवरण |
|---------|-------------|
| **बड़े/छोटे अक्षर का फ़र्क किए बिना खोज** | `search Order` = `search order` |
| **Field के हिस्से से matching** | `field profit` से `profit` और `take_profit` दोनों मिलते हैं |
| **Type की category** | `[Request]`, `[Reply]`, `[Data]`, `[Info]` tags दिखाता है |
| **Category filter** | `list --request`, `list --reply` आदि |
| **Field type की खोज** | `findtype double` सभी double fields ढूँढ़ता है |
| **Enum usage tracking** | `whereenum <name>` बताता है कि enum कहाँ इस्तेमाल होता है |
| **JSON export** | `export <TypeName>` structured JSON देता है |
| **विस्तृत आँकड़े** | `stats` पूरे metrics दिखाता है |
| **Array indicators** | Repeated/array fields के लिए `[]` suffix |
| **Protobuf field numbers** | हर field का `#N` number दिखाता है |
| **समझदार error messages** | Type न मिलने पर विकल्प सुझाता है |

---

## Interactive session का उदाहरण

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

## Implementation की जानकारी

Protobuf Inspector इन कामों के लिए Python reflection इस्तेमाल करता है:

1. शुरू होते ही सभी protobuf types register करता है
2. इन चीज़ों के लिए in-memory indexes बनाता है:
   - Field names से Types का mapping
   - Field types से Fields का mapping
   - Enum names से उनके usage का mapping
3. तुरंत search और lookup की सुविधा देता है
4. Output को स्पष्ट और व्यवस्थित रूप में format करता है
5. पूरी metadata के साथ JSON में export करता है

**स्रोत फ़ाइल:** `examples/0_common/16_protobuf_inspector.py`

**जाँचे गए modules:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming events और SUB_ENUM_* enums)
- `mt5_term_api_connection_pb2` (управление подключением)

---

## तकनीकी जानकारी

- **MT5 connection की ज़रूरत नहीं** — यह पूरी तरह offline tool है, जो type definitions की जाँच करता है
- **पूरी coverage** — scan किए गए MT5 gRPC modules के सभी types और enums
- **तुरंत search** — तेज़ lookup के लिए in-memory indexes
- **केवल development के लिए** — production में इस्तेमाल के लिए नहीं
- **Python reflection** — introspection के लिए protobuf DESCRIPTOR API इस्तेमाल करता है
- **JSON export** — external documentation tools के साथ compatible

---

## इस tool का इस्तेमाल कब करें

**इन स्थितियों में Inspector इस्तेमाल करें:**

- MT5 gRPC API की संरचना सीखते समय
- "field not found" errors debug करते समय
- उपलब्ध protobuf types explore करते समय
- Enum values ढूँढ़ते समय
- API calls के लिए सही request/response types खोजते समय
- Code लिखने से पहले message structures समझते समय
- किसी type के सभी fields पहचानते समय (जैसे सभी double fields)
- API में enum का इस्तेमाल track करते समय
- Types के लिए documentation बनाते समय
- API के आँकड़ों का analysis करते समय

**इन कामों के लिए इस्तेमाल न करें:**

- Runtime data जाँचने के लिए (इसके बजाय debugger इस्तेमाल करें)
- Production code में (यह development tool है)
- API connectivity test करने के लिए (इसके बजाय demo connection इस्तेमाल करें)

---

## सुझाव और tricks

1. **Search से शुरू करें** — मोटे तौर पर पता हो कि क्या ढूँढ़ना है, तो पहले `search <keyword>` इस्तेमाल करें
2. **Field search इस्तेमाल करें** — Field का नाम मालूम हो लेकिन type न पता हो, तो `field <name>` चलाएँ
3. **Enums पहले explore करें** — Enum values समझने से बाद में debugging का समय बचेगा
4. **`list` बहुत काम का है** — अटकने पर उपलब्ध types देखने के लिए `list` चलाएँ
5. **Upper/lowercase का फ़र्क नहीं पड़ता** — commands lowercase में लिखना तेज़ है
6. **Filters इस्तेमाल करें** — `list --request` से केवल ज़रूरी चीज़ें दिखती हैं
7. **Type से खोजें** — सभी price/volume fields देखने के लिए `findtype double` चलाएँ
8. **Enum का इस्तेमाल track करें** — `whereenum` types के बीच संबंध दिखाता है
9. **Docs के लिए export करें** — Team documentation हेतु JSON बनाने के लिए `export` चलाएँ
10. **Stats देखें** — API structure का सार समझने के लिए `stats` चलाएँ

---

## जल्दी शुरुआत का workflow

**API explore करने के लिए शुरुआती workflow:**

```bash
# 1. Inspector शुरू करें
cd examples
python main.py inspect

# 2. उपलब्ध चीज़ें browse करें
> list

# 3. ज़रूरत की चीज़ खोजें
> search Position

# 4. किसी type की जाँच करें
> PositionInfo

# 5. Enum values जाँचें
> enum ENUM_ORDER_TYPE_TF

# 6. संबंधित types खोजें
> field ticket

# 7. Type के आधार पर fields खोजें
> findtype double

# 8. Enum का इस्तेमाल जाँचें
> whereenum ENUM_ORDER_TYPE_TF

# 9. विस्तृत stats पाएँ
> stats

# 10. JSON में export करें
> export PositionInfo
```

---

## सीखने के session का उदाहरण

**लक्ष्य:** "मुझे position बंद करनी है — क्या चाहिए?"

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

# अब आपको पता है:
# - OrderCloseRequest से बंद करें (ticket, वैकल्पिक partial volume, slippage)
# - OrderCloseReply मिलता है — सफल होने की पुष्टि के लिए returned_code == 10009 जाँचें
#   (RETURN_CODES_REFERENCE.md देखें)
# - असल में MT5Sugar.close_position(ticket) यह सब आपके लिए करता है
```

---

## समस्याओं का हल

**प्रश्न: Type नहीं मिला**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**उत्तर:** मिलते-जुलते types खोजने के लिए नाम का कुछ हिस्सा देकर search करें

---

**प्रश्न: कई types match हो रहे हैं**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**उत्तर:** सही type चुनें (जैसे live pending/open order के लिए `OpenedOrderInfo`)।

---

**प्रश्न: OpenedOrderInfo और OrderSendRequest में क्या अंतर है?**

**उत्तर:** Inspector इस्तेमाल करें:

- `OpenedOrderInfo` — पहले से मौजूद order की जानकारी (24 fields: state, times, type आदि)
- `OrderSendRequest` — नया order बनाने का request (order parameters के 13 fields)

नियम:

- `*Request` — API method को दिया जाने वाला input
- `*Reply` — API method से मिलने वाला output
- `*Info` — entities (position, order, deal, symbol) के बारे में structured data
- `*Data` — replies के अंदर लौटने वाली payload data structures

---

**प्रश्न: कौन-से fields double हैं और कौन-से int64?**

**उत्तर:** Field type की खोज करें:

```
> findtype double    # सभी price/volume/profit fields
> findtype int64     # सभी ID/magic/ticket fields
> findtype string    # सभी text fields (symbol, comment आदि)
```

---

**प्रश्न: Enum X कहाँ इस्तेमाल होता है?**

**उत्तर:** Enum usage search करें:

```
> whereenum ENUM_ORDER_TYPE_TF
# इस enum का इस्तेमाल करने वाले सभी types और fields दिखाएँ
```

---

## Commands का त्वरित संदर्भ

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

**अगले कदम:**

- `python main.py inspect` चलाकर explore करें!
- पूरी API documentation के लिए [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) देखें
- `examples/` में demo examples आज़माएँ
- Error codes के लिए [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) देखें
- Code examples के लिए [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) देखें
