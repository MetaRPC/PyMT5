# Protobuf Inspector — வகைகளை ஆராயும் கட்டளைவரி கருவி

> **MT5 gRPC API பயன்படுத்தும் protobuf வகைகள், புலங்கள், enum வகைகள், தரவுக் கட்டமைப்புகள் ஆகியவற்றை ஆராய உதவும் கருவி**

---

## 🏛️ இந்தக் கருவி என்ன செய்கிறது?

Protobuf Inspector-ஐக் கட்டளைவரியில் இயக்கி, MT5 gRPC API-யின் கட்டமைப்பைப் பற்றி ஒவ்வொன்றாகத் தெரிந்துகொள்ளலாம்:

- Type, field, enum ஆகியவற்றை interactive முறையில் தேடுதல்.
- Protobuf message structure-களை உடனுக்குடன் ஆய்வு செய்தல்.
- Field பெயரைக் கொண்டு, அது எந்த type-களில் உள்ளது என்பதைக் கண்டறியலாம்.
- `double`, `string`, `enum` போன்ற தரவு வகைகளின் அடிப்படையில் புலங்களைத் தேடலாம்.
- Enum மதிப்புகளை ஆராய்தல் — சாத்தியமான எல்லா மதிப்புகளையும் பார்வையிடுதல்.
- Enum பயன்பாட்டைக் கண்டறிதல் — குறிப்பிட்ட enum எங்கெல்லாம் பயன்படுத்தப்படுகிறது எனத் தேடுதல்.
- Filter வைத்து type-களைப் பார்வையிடுதல் — வகை வாரியாகப் பட்டியலிடுதல்.
- JSON export — ஆவணத்தில் சேர்க்க type structure-களை JSON-ஆக ஏற்றுமதி செய்தல்.
- புள்ளிவிவர ஆய்வு — field type-கள், enum எண்ணிக்கை உள்ளிட்ட விரிவான அளவீடுகள்.

!!! note "இந்த வழிகாட்டியின் எண்ணிக்கைகள் தற்போதைய நிலவரம்"
    கீழே உள்ள எண்ணிக்கைகளும் மாதிரி output-களும் தற்போதைய `MetaRpcMT5` protobuf package-இலிருந்து எடுக்கப்பட்டவை. API வளரும்போது இவை **அதிகரிக்கலாம்**; எனவே உங்கள் இயக்கத்தில் வேறு மொத்த எண்ணிக்கைகள் தெரியலாம். அப்போதைய எண்ணிக்கைகளைப் பார்க்க `stats` மற்றும் பிற கட்டளைகளை இயக்குங்கள். கட்டளைகளும் பணிச்சுற்றும் மாறாது.

---

## 🏁 தொடங்குதல்

### Inspector-ஐ இயக்குதல்

```bash
cd examples
python main.py inspect
```

Interactive prompt தோன்றும்:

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

## 🧰 பயன்படுத்தக்கூடிய கட்டளைகள்

| கட்டளை | விளக்கம் | எடுத்துக்காட்டு |
|---------|-------------|---------|
| `list` அல்லது `ls` | கிடைக்கும் protobuf type-கள் அனைத்தையும் காட்டும் | `list` |
| `list --request` | Request type-களை மட்டும் காட்டும் | `list --request` |
| `list --reply` | Reply type-களை மட்டும் காட்டும் | `list --reply` |
| `list --data` | Data type-களை மட்டும் காட்டும் | `list --data` |
| `list --info` | Info type-களை மட்டும் காட்டும் | `list --info` |
| `<TypeName>` | குறிப்பிட்ட type-இன் கட்டமைப்பை ஆய்வு செய்யும் | `PositionInfo` |
| `search <text>` அல்லது `find <text>` | கொடுக்கப்பட்ட உரை உள்ள type-களைத் தேடும் | `search Order` |
| `field <name>` | குறிப்பிட்ட field உள்ள type-கள் அனைத்தையும் தேடும் | `field ticket` |
| `findtype <type>` | குறிப்பிட்ட type கொண்ட field-களைத் தேடும் | `findtype double` |
| `enum <name>` | Enum மதிப்புகள் அனைத்தையும் காட்டும் | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Enum எங்கு பயன்படுத்தப்படுகிறது எனக் கண்டறியும் | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Type கட்டமைப்பை JSON-ஆக ஏற்றுமதி செய்யும் | `export PositionInfo` |
| `stats` | விரிவான புள்ளிவிவரங்களைக் காட்டும் | `stats` |
| `help` அல்லது `?` | உதவிச் செய்தியைக் காட்டும் | `help` |
| `exit` அல்லது `quit` | Inspector-இலிருந்து வெளியேறும் | `exit` |

---

## நடைமுறை எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: PositionInfo-இல் என்னென்ன field-கள் உள்ளன எனப் பார்ப்பது

**கட்டளை:**
```
> PositionInfo
```

**வெளியீடு:**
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

### எடுத்துக்காட்டு 2: `ticket` field உள்ள type-களைக் கண்டறிதல்

**கட்டளை:**
```
> field ticket
```

**வெளியீடு:**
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

### எடுத்துக்காட்டு 3: ORDER_TYPE enum மதிப்புகள் அனைத்தையும் பார்ப்பது

**கட்டளை:**
```
> enum ENUM_ORDER_TYPE_TF
```

**வெளியீடு:**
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

### எடுத்துக்காட்டு 3a: Streaming event-இன் ORDER_TYPE enum-ஐப் பார்ப்பது

**கட்டளை:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**வெளியீடு:**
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

**குறிப்பு:** `on_trade`, `on_trade_transaction` போன்ற ஸ்ட்ரீமிங் நிகழ்வுகளுக்கு `SUB_ENUM_*` வகைகளைப் பயன்படுத்துங்கள். `order_send`, `order_modify` போன்ற வர்த்தகச் செயல்முறைகளுக்கு `ENUM_*_TF` வகைகளைப் பயன்படுத்துங்கள்.

---

### எடுத்துக்காட்டு 4: "Position" தொடர்பான type-களைத் தேடுதல்

**கட்டளை:**
```
> search Position
```

**வெளியீடு:**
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

### எடுத்துக்காட்டு 5: கிடைக்கும் type-கள் அனைத்தையும் காட்டுதல்

**கட்டளை:**
```
> list
```

**வெளியீடு:**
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

### எடுத்துக்காட்டு 6: double field-கள் அனைத்தையும் கண்டறிதல்

**கட்டளை:**
```
> findtype double
```

**வெளியீடு:**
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

### எடுத்துக்காட்டு 7: enum எங்கெல்லாம் பயன்படுத்தப்படுகிறது எனக் கண்டறிதல்

**கட்டளை:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**வெளியீடு:**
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

### எடுத்துக்காட்டு 8: type-ஐ JSON-ஆக ஏற்றுமதி செய்தல்

**கட்டளை:**
```
> export PositionInfo
```

**வெளியீடு:**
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

### எடுத்துக்காட்டு 9: புள்ளிவிவரங்களைக் காட்டுதல்

**கட்டளை:**
```
> stats
```

**வெளியீடு:**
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

### எடுத்துக்காட்டு 10: Request type-களை மட்டும் பட்டியலிடுதல்

**கட்டளை:**
```
> list --request
```

**வெளியீடு:**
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

## 📦 பொதுவான பயன்பாடுகள்

### பயன்பாடு 1: "field not found" error வந்தால்

**சிக்கல்:** உங்கள் code `position.balance`-ஐப் படிக்கிறது; ஆனால் அது வேலை செய்யவில்லை.

**தீர்வு:**
```
> field balance
```

**விளைவு:** balance field உண்மையில் எந்த type-களில் உள்ளது என்பதை இது காட்டும்.
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**தீர்வு:** balance தகவல் position-இல் இல்லை, account-இல் உள்ளது. `AccountSummaryData.account_balance`-ஐப் படிக்கவும் (`MT5Service.get_account_summary()` அல்லது `MT5Sugar.balance` மூலம்).

---

### பயன்பாடு 2: "X-இல் என்ன field-கள் உள்ளன?"

**சிக்கல்:** `PositionInfo`-இல் என்ன data உள்ளது என்று தெரியவில்லை.

**தீர்வு:**
```
> PositionInfo
```

**விளைவு:** 20 field-களையும் (ticket, type, symbol, profit உள்ளிட்டவை) காட்டும்.

---

### பயன்பாடு 3: "சரியான enum மதிப்புகள் எவை?"

**சிக்கல்:** `order_type`-க்கு எந்த மதிப்பைப் பயன்படுத்துவது என்று தெரியவில்லை.

**தீர்வு:**
```
> enum ENUM_ORDER_TYPE_TF
```

**விளைவு:** எல்லா மதிப்புகளையும் காட்டும்:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### பயன்பாடு 4: "Position தொடர்பான type-களைக் கண்டறிய வேண்டும்"

**சிக்கல்:** API-ஐ ஆராயும்போது, position தொடர்பான எல்லா structure-களையும் பார்க்க வேண்டும்.

**தீர்வு:**
```
> search Position
```

**விளைவு:** பெயரில் "Position" உள்ள 16 type-களையும் இது காட்டும்.

---

### பயன்பாடு 5: "என்னென்ன கிடைக்கின்றன எனப் பார்க்க வேண்டும்"

**சிக்கல்:** API-க்கு புதிதாக வந்துள்ளீர்கள்; அதை ஆராய விரும்புகிறீர்கள்.

**தீர்வு:**
```
> list
```

**விளைவு:** கிடைக்கும் எல்லா type-களையும் வகை வாரியாகக் காட்டும்.

---

### பயன்பாடு 6: "விலை தொடர்பான field-கள் அனைத்தும் தேவை"

**சிக்கல்:** API-யில் விலை தொடர்பான எல்லா field-களையும் கண்டறிய வேண்டும்.

**தீர்வு:**
```
> findtype double
```

**விளைவு:** double field-களை (விலை, volume, profit உள்ளிட்டவை) type வாரியாகக் காட்டும்.

---

### பயன்பாடு 7: "இந்த enum எங்கு பயன்படுத்தப்படுகிறது?"

**சிக்கல்:** ஒரு enum உள்ளது; அதை எந்த type-கள் பயன்படுத்துகின்றன என்று அறிய வேண்டும்.

**தீர்வு:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**விளைவு:** இந்த enum-ஐப் பயன்படுத்தும் எல்லா type-களையும் field-களையும் காட்டும்.

---

### பயன்பாடு 8: "ஆவணத்தை உருவாக்க வேண்டும்"

**சிக்கல்:** குழுவிற்காகவோ வெளிப்புறக் கருவிகளுக்காகவோ type structure-ஐ ஆவணப்படுத்த வேண்டும்.

**தீர்வு:**
```
> export PositionInfo
```

**விளைவு:** field எண்கள், type-கள், enum மதிப்புகள் அடங்கிய முழுமையான JSON structure கிடைக்கும்.

---

## ℹ️ புள்ளிவிவரங்கள்

Inspector-ஐ இயக்கும்போது, தற்போதைய protobuf package-இன் முழு விவரங்களையும் இது வழங்கும்:

- **மொத்தச் செய்தி வகைகள்:** 216 (MT5 gRPC API பயன்படுத்தும் அனைத்து protobuf செய்தி வகைகளும்)
- **மொத்த Enum-கள்:** 60 (644 enum மதிப்புகளுடன்)
- **மொத்த Field-கள்:** 945 (எல்லா type-களிலும்)
- **Field வகைகள்:** 167 தனித்த protobuf வகைகள்
- **உள்ளடக்கம்:** ஆய்வு செய்த MT5 gRPC module-களில் 100%

---

## முக்கிய enum-கள் (அடிக்கடி பயன்படுத்தப்படுபவை)

| Enum பெயர் | விளக்கம் | பொதுவான மதிப்புகள் |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | trading function-களுக்கான order வகைகள் | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 மதிப்புகள்) |
| `TMT5_ENUM_ORDER_TYPE` | order_send-க்கான order வகைகள் | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT உள்ளிட்டவை (9 மதிப்புகள்) |
| `SUB_ENUM_ORDER_TYPE` | streaming நிகழ்வுகளுக்கான order வகைகள் | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL உள்ளிட்டவை (9 மதிப்புகள்) |
| `BMT5_ENUM_POSITION_TYPE` | position திசை | BMT5_POSITION_TYPE_BUY, …_SELL (2 மதிப்புகள்) |
| `BMT5_ENUM_ORDER_STATE` | order நிலைகள் | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 மதிப்புகள்) |
| `SUB_ENUM_DEAL_TYPE` | streaming-இல் deal வகைகள் | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL உள்ளிட்டவை (18 மதிப்புகள்) |
| `BMT5_ENUM_DEAL_REASON` | deal நிறைவேற்றப்பட்ட காரணம் | Client, Expert, SL, TP, Mobile (11 மதிப்புகள்) |
| `BMT5_ENUM_POSITION_REASON` | position திறக்கப்பட்ட காரணம் | Client, Mobile, Web, Expert, SL, TP, SO (7 மதிப்புகள்) |
| `SymbolInfoDoubleProperty` | symbol விலை property-கள் | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 மதிப்புகள்) |
| `SymbolInfoIntegerProperty` | symbol integer property-கள் | DIGITS, SPREAD, TRADE_MODE உள்ளிட்டவை (37 மதிப்புகள்) |
| `AccountInfoDoublePropertyType` | account double property-கள் | BALANCE, EQUITY, MARGIN உள்ளிட்டவை (14 மதிப்புகள்) |

**குறிப்பு:** enum பெயரின் முன்னொட்டு அது பயன்படுத்தப்படும் சூழலைக் குறிக்கிறது:

- `TMT5_*` / `ENUM_*_TF` - trading function-களுக்கான enum-கள் (order_send, order_calc_*)
- `BMT5_*` - அடிப்படை MT5 enum-கள் (position-கள், order-கள், வரலாற்றுத் தரவு, காரணங்கள்)
- `SUB_*` - subscription/streaming enum-கள் (real-time நிகழ்வுகள்)

---

## அம்சங்கள்

| அம்சம் | விளக்கம் |
|---------|-------------|
| **எழுத்து வேறுபாடு பார்க்காத தேடல்** | `search Order` = `search order` |
| **பகுதி field பொருத்தம்** | `field profit` என்பது `profit`, `take_profit` இரண்டையும் கண்டறியும் |
| **type வகைப்படுத்தல்** | `[Request]`, `[Reply]`, `[Data]`, `[Info]` குறிச்சொற்களைக் காட்டும் |
| **வகை வடிகட்டி** | `list --request`, `list --reply` போன்றவை |
| **field type தேடல்** | `findtype double` எல்லா double field-களையும் கண்டறியும் |
| **enum பயன்பாட்டைக் கண்காணித்தல்** | `whereenum <name>` enum எங்கு பயன்படுத்தப்படுகிறது எனக் காட்டும் |
| **JSON ஏற்றுமதி** | `export <TypeName>` ஒழுங்கமைக்கப்பட்ட JSON-ஐ வெளியிடும் |
| **விரிவான புள்ளிவிவரங்கள்** | `stats` முழுமையான அளவீடுகளைக் காட்டும் |
| **array குறியீடுகள்** | repeated/array field-களுக்கு `[]` பின்னொட்டு |
| **Protobuf field எண்கள்** | ஒவ்வொரு field-க்கும் `#N` எண்ணைக் காட்டும் |
| **புத்திசாலியான error message-கள்** | type கிடைக்காவிட்டால் மாற்று வழிகளைப் பரிந்துரைக்கும் |

---

## கட்டளைவரி அமர்வின் எடுத்துக்காட்டு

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

## செயல்படுத்தல் விவரங்கள்

Protobuf Inspector Python reflection-ஐப் பயன்படுத்திப் பின்வரும் பணிகளைச் செய்கிறது:

1. தொடக்கத்திலேயே எல்லா protobuf type-களையும் பதிவு செய்கிறது
2. பின்வருவனவற்றுக்கான in-memory index-களை உருவாக்குகிறது:
   - Field பெயர் → type mapping
   - Field type → அதற்குரிய field-கள்
   - Enum பெயர் → அது பயன்படுத்தப்படும் இடங்கள்
3. உடனடி தேடலையும் lookup-ஐயும் வழங்குகிறது
4. output-ஐ ஒழுங்காகவும் தெளிவாகவும் வடிவமைக்கிறது
5. முழு metadata-வுடன் JSON-ஆக ஏற்றுமதி செய்கிறது

**மூலக் கோப்பு:** `examples/0_common/16_protobuf_inspector.py`

**ஆய்வு செய்யப்படும் module-கள்:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming நிகழ்வுகள், SUB_ENUM_* enums)
- `mt5_term_api_connection_pb2` (இணைப்பு மேலாண்மை)

---

## தொழில்நுட்பக் குறிப்புகள்

- **MT5 connection தேவையில்லை** — type வரையறைகளை ஆய்வு செய்யும் offline கருவி இது
- **முழுமையான உள்ளடக்கம்** — ஆய்வு செய்யப்பட்ட MT5 gRPC module-களின் எல்லா type-களும் enum-களும்
- **உடனடித் தேடல்** — விரைவான lookup-க்காக in-memory index-கள்
- **development பயன்பாட்டுக்கு மட்டும்** — production-இல் பயன்படுத்துவதற்காக அல்ல
- **Python reflection** — protobuf `DESCRIPTOR` API மூலம் செய்தி வகைகளின் கட்டமைப்பைப் படிக்கிறது
- **JSON ஏற்றுமதி** — வெளிப்புற ஆவணக் கருவிகளுடன் இணக்கமானது

---

## இந்தக் கருவியை எப்போது பயன்படுத்தலாம்?

**பின்வரும் சூழல்களில் inspector-ஐப் பயன்படுத்துங்கள்:**

- MT5 gRPC API கட்டமைப்பைக் கற்கும்போது
- "field not found" error-களைப் பிழைத்திருத்தும்போது
- கிடைக்கும் protobuf type-களை ஆராயும்போது
- enum மதிப்புகளைத் தேடும்போது
- API call-களுக்கான சரியான request/response type-களைக் கண்டறியும்போது
- code எழுதுவதற்கு முன் message கட்டமைப்பைப் புரிந்துகொள்ளும்போது
- குறிப்பிட்ட type-இன் எல்லா field-களையும் (எ.கா., எல்லா double field-களையும்) கண்டறியும்போது
- API முழுவதும் enum பயன்பாட்டைக் கண்காணிக்கும்போது
- type-களுக்கான ஆவணத்தை உருவாக்கும்போது
- API புள்ளிவிவரங்களைப் பகுப்பாய்வு செய்யும்போது

**பின்வருவனவற்றுக்கு இதைப் பயன்படுத்த வேண்டாம்:**

- இயக்க நேரத் தரவை ஆய்வு செய்ய (அதற்குப் பதிலாக debugger-ஐப் பயன்படுத்துங்கள்)
- production code-இல் (இது development கருவி)
- API இணைப்பைச் சோதிக்க (அதற்குப் பதிலாக demo connection-ஐப் பயன்படுத்துங்கள்)

---

## குறிப்புகள் மற்றும் பயனுள்ள வழிகள்

1. **தேடலுடன் தொடங்குங்கள்** — பொதுவான பகுதி தெரிந்தால் முதலில் `search <keyword>` பயன்படுத்துங்கள்
2. **field தேடலைப் பயன்படுத்துங்கள்** — field பெயர் தெரிந்தும் அது எந்த type-இல் உள்ளது எனத் தெரியாவிட்டால் `field <name>` பயன்படுத்துங்கள்
3. **enum-களை முன்கூட்டியே ஆராயுங்கள்** — enum மதிப்புகளைப் புரிந்துகொண்டால் பின்னர் debugging நேரம் மிச்சமாகும்
4. **சிக்கினால் `list` உதவும்** — கிடைக்கும் type-களைப் பார்க்க `list` இயக்குங்கள்
5. **பெரிய/சிறிய எழுத்து வேறுபாடு இல்லை** — command-களை lowercase-இல் தட்டச்சு செய்வது வேகமானது
6. **filter-களைப் பயன்படுத்துங்கள்** — `list --request` தேவையானவற்றை மட்டும் காட்டும்
7. **type அடிப்படையில் கண்டறியுங்கள்** — எல்லா விலை/volume field-களையும் பார்க்க `findtype double` பயன்படுத்துங்கள்
8. **enum பயன்பாட்டைக் கண்காணியுங்கள்** — type-களுக்கிடையிலான தொடர்புகளை `whereenum` காட்டும்
9. **ஆவணத்திற்காக ஏற்றுமதி செய்யுங்கள்** — குழு ஆவணத்திற்கான JSON உருவாக்க `export` பயன்படுத்துங்கள்
10. **புள்ளிவிவரங்களைப் பாருங்கள்** — API கட்டமைப்பின் மேலோட்டத்தை அறிய `stats` பயன்படுத்துங்கள்

---

## விரைவாகத் தொடங்குவதற்கான படிகள்

**API-ஐ ஆராய்வதற்கான தொடக்கநிலைப் பணிச்சுற்று:**

```bash
# 1. Inspector-ஐத் தொடங்குங்கள்
cd examples
python main.py inspect

# 2. உள்ளவற்றைப் பாருங்கள்
> list

# 3. தேவையானதைத் தேடுங்கள்
> search Position

# 4. ஒரு type-ஐ ஆய்வு செய்யுங்கள்
> PositionInfo

# 5. enum மதிப்புகளைச் சரிபாருங்கள்
> enum ENUM_ORDER_TYPE_TF

# 6. தொடர்புடைய type-களைக் கண்டறியுங்கள்
> field ticket

# 7. type அடிப்படையில் field-களைக் கண்டறியுங்கள்
> findtype double

# 8. enum பயன்பாட்டைப் பாருங்கள்
> whereenum ENUM_ORDER_TYPE_TF

# 9. விரிவான புள்ளிவிவரங்களைப் பெறுங்கள்
> stats

# 10. JSON-ஆக ஏற்றுமதி செய்யுங்கள்
> export PositionInfo
```

---

## கற்றல் அமர்வு எடுத்துக்காட்டு

**நோக்கம்:** ஒரு position-ஐ மூட எந்தத் தகவல்கள் தேவை என்பதைக் கண்டறிதல்.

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

# இப்போது உங்களுக்குத் தெரியும்:
# - OrderCloseRequest மூலம் மூடுவது (ticket, விருப்பமான பகுதி volume, slippage)
# - பதிலாக OrderCloseReply கிடைக்கும் — வெற்றிக்கு returned_code == 10009 எனச் சரிபார்க்கவும்
#   (RETURN_CODES_REFERENCE.md-ஐப் பார்க்கவும்)
# - நடைமுறையில், MT5Sugar.close_position(ticket) இவை அனைத்தையும் உங்களுக்காகச் செய்கிறது
```

---

## சிக்கல்களைத் தீர்த்தல்

**கே: Type கிடைக்கவில்லை**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**ப: பகுதி பெயரைக் கொண்டு search செய்து, அதற்கு ஒத்த type-களைக் கண்டறியுங்கள்.**

---

**கே: ஒன்றுக்கு மேற்பட்ட type பொருந்துகின்றன**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**ப:** உங்களுக்குத் தேவையான குறிப்பிட்ட type-ஐத் தேர்ந்தெடுங்கள் (எ.கா., தற்போது உள்ள pending/open order-க்கு `OpenedOrderInfo`).

---

**கே: OpenedOrderInfo மற்றும் OrderSendRequest இடையே என்ன வேறுபாடு?**

**ப:** inspector-ஐப் பயன்படுத்துங்கள்:

- `OpenedOrderInfo` - ஏற்கனவே உள்ள order பற்றிய தகவல் (state, நேரம், வகை உள்ளிட்ட 24 field-கள்)
- `OrderSendRequest` - புதிய order உருவாக்குவதற்கான request (order parameter-களுக்கான 13 field-கள்)

விதி:

- `*Request` - API method-க்கு அனுப்பும் உள்ளீடு
- `*Reply` - API method-இலிருந்து பெறும் output
- `*Info` — வர்த்தக நிலை, ஆர்டர், பரிவர்த்தனை, வர்த்தகக் குறியீடு ஆகியவற்றைப் பற்றிய கட்டமைக்கப்பட்ட தரவு
- `*Data` - reply-க்குள் திருப்பப்படும் payload data structure-கள்

---

**கே: எந்த field-கள் double, எவை int64?**

**ப:** field type தேடலைப் பயன்படுத்துங்கள்:

```
> findtype double    # All price/volume/profit fields
> findtype int64     # All ID/magic/ticket fields
> findtype string    # All text fields (symbol, comment, etc.)
```

---

**கே: enum X எங்கு பயன்படுத்தப்படுகிறது?**

**ப:** enum பயன்பாட்டுத் தேடலைப் பயன்படுத்துங்கள்:

```
> whereenum ENUM_ORDER_TYPE_TF
# Shows all types and fields that use this enum
```

---

## கட்டளைகளுக்கான விரைவு குறிப்பு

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

**அடுத்த படிகள்:**

- `python main.py inspect` இயக்கி ஆராயத் தொடங்குங்கள்!
- முழுமையான API ஆவணத்திற்கு [MT5Account முதன்மை அறிமுகம்](../MT5Account/MT5Account.Master.Overview.md)-ஐப் பாருங்கள்
- `examples/`-இல் உள்ள demo எடுத்துக்காட்டுகளை முயற்சியுங்கள்
- error code-களுக்கு [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)-ஐப் பாருங்கள்
- code எடுத்துக்காட்டுகளுக்கு [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md)-ஐப் பாருங்கள்
