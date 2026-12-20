# Protobuf Inspector — סייר טיפוסים אינטראקטיבי

> **כלי מפתחים אינטראקטיבי** לחקירת טיפוסי protobuf של MT5, שדות, enums ומבני נתונים מ-API של gRPC

---

## 🏛️ מה הכלי עושה

Protobuf Inspector הוא **כלי שורת פקודה אינטראקטיבי** שעוזר לגלות את מבנה ה-MT5 gRPC API:

- חיפוש אינטראקטיבי אחר טיפוסים, שדות ו-enums
- בדיקה בזמן אמת של מבני הודעות protobuf
- גילוי ברמת שדה — אילו טיפוסים מכילים שדה מסוים
- חיפוש לפי סוג שדה (double, string, enum וכו׳)
- כל ערכי ה-enum האפשריים
- מעקב שימוש ב-enum — איפה enum מופיע
- סייר טיפוסים עם מסננים
- ייצוא JSON למבני טיפוסים לתיעוד
- סטטיסטיקות: סוגי שדות, ספירת enums ומדדים נוספים

!!! note "המספרים במדריך הם צילום חי"
    הספירות ופלטי הדוגמה נלקחו מחבילת ה-protobuf הנוכחית של `MetaRpcMT5`. הן **גדלות ככל שה-API מתפתח** — הריצו `stats` ואת הפקודות בעצמכם לערכים עדכניים. הפקודות וזרימת העבודה נשארות זהות.

---

## 🏁 התחלה

### הרצת ה-Inspector

```bash
cd examples
python main.py inspect
```

יופיע prompt אינטראקטיבי:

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

## 🧰 פקודות זמינות

| פקודה | תיאור | דוגמה |
|---------|-------------|---------|
| `list` או `ls` | להציג את כל טיפוסי ה-protobuf | `list` |
| `list --request` | רק טיפוסי Request | `list --request` |
| `list --reply` | רק טיפוסי Reply | `list --reply` |
| `list --data` | רק טיפוסי Data | `list --data` |
| `list --info` | רק טיפוסי Info | `list --info` |
| `<TypeName>` | לבדוק מבנה של טיפוס | `PositionInfo` |
| `search <text>` או `find <text>` | לחפש טיפוסים לפי טקסט | `search Order` |
| `field <name>` | למצוא טיפוסים עם שדה מסוים | `field ticket` |
| `findtype <type>` | למצוא שדות לפי סוג | `findtype double` |
| `enum <name>` | להציג ערכי enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | איפה enum בשימוש | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | לייצא מבנה ל-JSON | `export PositionInfo` |
| `stats` | סטטיסטיקה מפורטת | `stats` |
| `help` או `?` | עזרה | `help` |
| `exit` או `quit` | יציאה | `exit` |

---

## דוגמאות מעשיות

### דוגמה 1: אילו שדות יש ב-`PositionInfo`

**פקודה:**
```
> PositionInfo
```

**פלט:**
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

### דוגמה 2: אילו טיפוסים כוללים את השדה «ticket»

**פקודה:**
```
> field ticket
```

**פלט:**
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

### דוגמה 3: כל ערכי enum של ORDER_TYPE

**פקודה:**
```
> enum ENUM_ORDER_TYPE_TF
```

**פלט:**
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

### דוגמה 3א: enum ORDER_TYPE לאירועי streaming

**פקודה:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**פלט:**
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

**הערה:** השתמשו ב-`SUB_ENUM_*` לאירועי streaming (`on_trade`, `on_trade_transaction` וכו׳), וב-`ENUM_*_TF` לפונקציות מסחר (`order_send`, `order_modify` וכו׳).

---

### דוגמה 4: כל הטיפוסים הקשורים ל-«Position»

**פקודה:**
```
> search Position
```

**פלט:**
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

### דוגמה 5: כל הטיפוסים הזמינים

**פקודה:**
```
> list
```

**פלט:**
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

### דוגמה 6: כל שדות ה-double

**פקודה:**
```
> findtype double
```

**פלט:**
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

### דוגמה 7: איפה enum בשימוש

**פקודה:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**פלט:**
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

### דוגמה 8: ייצוא טיפוס ל-JSON

**פקודה:**
```
> export PositionInfo
```

**פלט:**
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

### דוגמה 9: סטטיסטיקה

**פקודה:**
```
> stats
```

**פלט:**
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

### דוגמה 10: רק טיפוסי Request

**פקודה:**
```
> list --request
```

**פלט:**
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

## 📦 תרחישי שימוש נפוצים

### תרחיש 1: «שגיאת field not found»

**בעיה:** הקוד קורא ל-`position.balance` וזה לא עובד

**פתרון:**
```
> field balance
```

**תוצאה:** מראה באילו טיפוסים באמת יש שדה balance
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**תיקון:** יתרה שייכת לחשבון, לא לפוזיציה — קראו `AccountSummaryData.account_balance` (דרך `MT5Service.get_account_summary()` או `MT5Sugar.balance`).

---

### תרחיש 2: «אילו שדות יש ב-X?»

**בעיה:** לא ברור מה יש ב-`PositionInfo`

**פתרון:**
```
> PositionInfo
```

**תוצאה:** מציג את כל 20 השדות (ticket, type, symbol, profit וכו׳)

---

### תרחיש 3: «מה ערכי ה-enum התקפים?»

**בעיה:** לא יודעים איזה ערך לשים ב-`order_type`

**פתרון:**
```
> enum ENUM_ORDER_TYPE_TF
```

**תוצאה:** מציג את כל הערכים:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### תרחיש 4: «למצוא טיפוסים הקשורים לפוזיציה»

**בעיה:** חוקרים את ה-API ורוצים את כל המבנים של Position

**פתרון:**
```
> search Position
```

**תוצאה:** מציג את כל 16 הטיפוסים עם "Position" בשם

---

### תרחיש 5: «לדפדף במה שזמין»

**בעיה:** חדשים ב-API ורוצים לחקור

**פתרון:**
```
> list
```

**תוצאה:** כל הטיפוסים הזמינים, מקובצים לפי קטגוריה

---

### תרחיש 6: «כל שדות המחיר»

**בעיה:** רוצים למצוא שדות הקשורים למחיר ב-API

**פתרון:**
```
> findtype double
```

**תוצאה:** כל שדות ה-double (מחירים, נפחים, רווחים וכו׳), לפי טיפוס

---

### תרחיש 7: «איפה enum הזה בשימוש?»

**בעיה:** יש enum וצריך לדעת אילו טיפוסים משתמשים בו

**פתרון:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**תוצאה:** כל הטיפוסים והשדות שמשתמשים ב-enum

---

### תרחיש 8: «לייצר תיעוד»

**בעיה:** צריך לתעד מבנה טיפוס לצוות או לכלים חיצוניים

**פתרון:**
```
> export PositionInfo
```

**תוצאה:** מבנה JSON מלא עם מספרי שדות, טיפוסים וערכי enum

---

## ℹ️ סטטיסטיקה

בהרצת ה-Inspector מתקבל כיסוי מלא של חבילת ה-protobuf הנוכחית:

- **סה״כ טיפוסי הודעות:** 216 (כל טיפוסי protobuf של MT5 gRPC)
- **סה״כ enums:** 60 (עם 644 ערכי enum)
- **סה״כ שדות:** 945 (בכל הטיפוסים)
- **סוגי שדות:** 167 טיפוסי protobuf שונים
- **כיסוי:** 100% מהמודולים שנסרקו של MT5 gRPC

---

## Enums חשובים (לשימוש תכוף)

| שם enum | תיאור | ערכים נפוצים |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | סוגי הוראה (פונקציות מסחר) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 ערכים) |
| `TMT5_ENUM_ORDER_TYPE` | סוגי הוראה (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT וכו׳ (9 ערכים) |
| `SUB_ENUM_ORDER_TYPE` | סוגי הוראה (אירועי streaming) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL וכו׳ (9 ערכים) |
| `BMT5_ENUM_POSITION_TYPE` | כיוון פוזיציה | BMT5_POSITION_TYPE_BUY, …_SELL (2 ערכים) |
| `BMT5_ENUM_ORDER_STATE` | מצבי הוראה | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 ערכים) |
| `SUB_ENUM_DEAL_TYPE` | סוגי deal (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL וכו׳ (18 ערכים) |
| `BMT5_ENUM_DEAL_REASON` | סיבת ביצוע deal | Client, Expert, SL, TP, Mobile (11 ערכים) |
| `BMT5_ENUM_POSITION_REASON` | למה נפתחה פוזיציה | Client, Mobile, Web, Expert, SL, TP, SO (7 ערכים) |
| `SymbolInfoDoubleProperty` | מאפייני מחיר לסימבול | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 ערכים) |
| `SymbolInfoIntegerProperty` | מאפיינים שלמים לסימבול | DIGITS, SPREAD, TRADE_MODE וכו׳ (37 ערכים) |
| `AccountInfoDoublePropertyType` | מאפייני חשבון מסוג double | BALANCE, EQUITY, MARGIN וכו׳ (14 ערכים) |

**הערה:** קידומות בשם ה-enum מציינות הקשר שימוש:

- `TMT5_*` / `ENUM_*_TF` — enums של פונקציות מסחר (order_send, order_calc_*)
- `BMT5_*` — enums בסיסיים של MT5 (פוזיציות, הוראות, היסטוריה, סיבות)
- `SUB_*` — enums של מנויים/streaming (אירועים בזמן אמת)

---

## יכולות

| יכולת | תיאור |
|---------|-------------|
| **חיפוש ללא רגישות לרישיות** | `search Order` = `search order` |
| **התאמה חלקית לשדה** | `field profit` מוצא גם `profit` וגם `take_profit` |
| **קטגוריזציה של טיפוסים** | תגיות `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **סינון לפי קטגוריה** | `list --request`, `list --reply` וכו׳ |
| **חיפוש לפי סוג שדה** | `findtype double` מוצא את כל שדות ה-double |
| **מעקב שימוש ב-enum** | `whereenum <name>` מראה איפה enum בשימוש |
| **ייצוא JSON** | `export <TypeName>` מפיק JSON מובנה |
| **סטטיסטיקה מפורטת** | `stats` מציג מדדים מקיפים |
| **סימון מערכים** | סיומת `[]` לשדות חוזרים/מערכים |
| **מספרי שדה protobuf** | מציג `#N` לכל שדה |
| **הודעות שגיאה חכמות** | מציע חלופות כשהטיפוס לא נמצא |

---

## דוגמת סשן אינטראקטיבי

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

## פרטי יישום

ה-Protobuf Inspector משתמש ברפלקסיה של Python כדי:

1. לרשום את כל טיפוסי ה-protobuf בעת ההפעלה
2. לבנות אינדקסים בזיכרון עבור:
   - מיפוי שמות שדות → טיפוסים
   - מיפוי סוגי שדות → שדות
   - מיפוי שמות enum → שימוש
3. לאפשר חיפוש ושליפה מיידיים
4. לעצב פלט ברור ומסודר
5. לייצא ל-JSON עם מטא-דאטה מלא

**קובץ מקור:** `examples/0_common/16_protobuf_inspector.py`

**מודולים שנסרקים:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (אירועי streaming, enums מסוג SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (ניהול חיבור)

---

## הערות טכניות

- **לא נדרש חיבור ל-MT5** — כלי offline טהור לבדיקת הגדרות טיפוסים
- **כיסוי מלא** — כל הטיפוסים וה-enums מהמודולים שנסרקו של MT5 gRPC
- **חיפוש מיידי** — אינדקסים בזיכרון לשליפה מהירה
- **לפיתוח בלבד** — לא מיועד ל-production
- **רפלקסיה ב-Python** — משתמש ב-DESCRIPTOR API של protobuf לאינטרוספקציה
- **ייצוא JSON** — תואם לכלי תיעוד חיצוניים

---

## מתי להשתמש בכלי

**השתמשו ב-Inspector כש:**

- לומדים את מבנה ה-MT5 gRPC API
- מנפים שגיאות «field not found»
- חוקרים טיפוסי protobuf זמינים
- מחפשים ערכי enum
- מוצאים את טיפוסי request/response הנכונים לקריאות API
- מבינים מבני הודעות לפני כתיבת קוד
- מזהים את כל השדות של טיפוס מסוים (למשל כל שדות double)
- עוקבים אחר שימוש ב-enum ב-API
- מייצרים תיעוד לטיפוסים
- מנתחים סטטיסטיקת API

**אל תשתמשו ל:**

- בדיקת נתוני ריצה (השתמשו ב-debugger)
- קוד production (זה כלי פיתוח)
- בדיקת קישוריות ל-API (השתמשו בחיבורי demo)

---

## טיפים וקיצורי דרך

1. **התחילו בחיפוש** — אם אתם יודעים את התחום, `search <keyword>` קודם
2. **חיפוש לפי שדה** — רואים שם שדה ולא יודעים טיפוס? `field <name>`
3. **חקור enums מוקדם** — הבנת ערכי enum חוסכת זמן דיבוג
4. **`list` הוא חבר** — תקועים? `list` לדפדוף בטיפוסים
5. **רישיות לא משנה** — פקודות באותיות קטנות, מהיר יותר
6. **השתמשו במסננים** — `list --request` רק מה שצריך
7. **חיפוש לפי סוג** — `findtype double` לכל שדות מחיר/נפח
8. **מעקב enum** — `whereenum` מראה קשרים בין טיפוסים
9. **ייצוא לתיעוד** — `export` ל-JSON לצוות
10. **בדקו stats** — `stats` לתמונת מבנה ה-API

---

## זרימת עבודה להתחלה מהירה

**זרימה למתחילים בחקירת ה-API:**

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

## דוגמת סשן למידה

**מטרה:** «אני רוצה לסגור פוזיציה — מה צריך?»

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

# עכשיו יודעים:
# - סגירה דרך OrderCloseRequest (ticket, נפח חלקי אופציונלי, slippage)
# - מתקבל OrderCloseReply — בדקו returned_code == 10009 להצלחה
#   (ראו RETURN_CODES_REFERENCE.md)
# - בפועל MT5Sugar.close_position(ticket) עוטף את כל זה בשבילכם
```

---

## פתרון תקלות

**ש: טיפוס לא נמצא**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**ת:** חפשו בשם חלקי כדי למצוא טיפוסים דומים

---

**ש: מתאימים כמה טיפוסים**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**ת:** בחרו את הטיפוס הספציפי (למשל `OpenedOrderInfo` להוראה פתוחה/ממתינה חיה).

---

**ש: מה ההבדל בין OpenedOrderInfo ל-OrderSendRequest?**

**ת:** השתמשו ב-Inspector:

- `OpenedOrderInfo` — מידע על הוראה קיימת (24 שדות: state, times, type וכו׳)
- `OrderSendRequest` — בקשה ליצירת הוראה חדשה (13 שדות פרמטרים)

כלל:

- `*Request` — קלט למתודת API (מה ששולחים)
- `*Reply` — פלט ממתודת API (מה שמקבלים)
- `*Info` — נתונים מובנים על ישויות (פוזיציה, הוראה, deal, סימבול)
- `*Data` — מבני payload בתוך תשובות

---

**ש: אילו שדות double ואילו int64?**

**ת:** חיפוש לפי סוג שדה:

```
> findtype double    # All price/volume/profit fields
> findtype int64     # All ID/magic/ticket fields
> findtype string    # All text fields (symbol, comment, etc.)
```

---

**ש: איפה enum X בשימוש?**

**ת:** חיפוש שימוש ב-enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# Shows all types and fields that use this enum
```

---

## מדריך פקודות מהיר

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

**המשך:**

- הריצו `python main.py inspect` וחקרו!
- [סקירת MT5Account](../MT5Account/MT5Account.Master.Overview.md) — תיעוד API מלא
- נסו את הדוגמאות ב-`examples/`
- [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) — קודי שגיאה
- [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) — דוגמאות קוד
