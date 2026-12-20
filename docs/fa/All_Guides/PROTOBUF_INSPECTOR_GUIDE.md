# Protobuf Inspector - کاوشگر تعاملی Type

> **ابزار کاربردی تعاملی توسعه‌دهنده برای کاوش typeها، fieldها، enumها و ساختارهای داده protobuf مربوط به MT5 از MT5 gRPC API**

---

## 🏛️ این ابزار چه کاری انجام می‌دهد

Protobuf Inspector یک **ابزار خط‌فرمان تعاملی** است که به شما کمک می‌کند ساختار MT5 gRPC API را کاوش کنید:

- جست‌وجوی تعاملی برای typeها، fieldها و enumها
- بازرسی بلادرنگ ساختارهای message در protobuf
- کشف در سطح field - پیدا کردن اینکه کدام typeها field‌های مشخصی را دارند
- کشف type مربوط به field - پیدا کردن fieldها بر اساس نوع داده‌شان (double، string، enum و غیره)
- کاوش مقادیر enum - دیدن همه مقادیر ممکن enum
- ردیابی کاربرد enum - پیدا کردن جایی که enumهای مشخص استفاده می‌شوند
- مرور typeها با فیلترها - فهرست‌کردن typeها بر اساس دسته
- خروجی JSON - خروجی گرفتن ساختار typeها برای مستندسازی
- تحلیل آماری - typeهای field، شمارش enumها، معیارهای جامع

!!! note "اعداد این راهنما یک عکس لحظه‌ای زنده هستند"
    شمارش‌ها و خروجی‌های نمونه زیر از بسته protobuf فعلی `MetaRpcMT5` گرفته شده‌اند. آن‌ها **با تکامل API رشد می‌کنند**، پس اجرای شما ممکن است مجموع‌های متفاوتی نشان دهد — `stats` و دستورات را خودتان برای مقادیر زنده اجرا کنید. دستورات و روند کار یکسان می‌مانند.

---

## 🏁 شروع به کار

### اجرای Inspector

```bash
cd examples
python main.py inspect
```

یک پرامپت تعاملی خواهید دید:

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

## 🧰 دستورات در دسترس

| دستور | توضیح | مثال |
|---------|-------------|---------|
| `list` or `ls` | نمایش همه typeهای protobuf در دسترس | `list` |
| `list --request` | نمایش فقط typeهای Request | `list --request` |
| `list --reply` | نمایش فقط typeهای Reply | `list --reply` |
| `list --data` | نمایش فقط typeهای Data | `list --data` |
| `list --info` | نمایش فقط typeهای Info | `list --info` |
| `<TypeName>` | بازرسی ساختار یک type مشخص | `PositionInfo` |
| `search <text>` or `find <text>` | جست‌وجوی typeهای حاوی متن | `search Order` |
| `field <name>` | پیدا کردن همه typeها با یک field مشخص | `field ticket` |
| `findtype <type>` | پیدا کردن همه fieldهای یک type مشخص | `findtype double` |
| `enum <name>` | نمایش همه مقادیر enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | پیدا کردن جایی که enum استفاده می‌شود | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | خروجی گرفتن ساختار type به JSON | `export PositionInfo` |
| `stats` | نمایش آمار مفصل | `stats` |
| `help` or `?` | نمایش پیام راهنما | `help` |
| `exit` or `quit` | خروج از inspector | `exit` |

---

## نمونه‌های عملی

### مثال ۱: بفهمید PositionInfo چه fieldهایی دارد

**دستور:**
```
> PositionInfo
```

**خروجی:**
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

### مثال ۲: پیدا کنید کدام typeها field "ticket" را دارند

**دستور:**
```
> field ticket
```

**خروجی:**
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

### مثال ۳: دیدن همه مقادیر enum مربوط به ORDER_TYPE

**دستور:**
```
> enum ENUM_ORDER_TYPE_TF
```

**خروجی:**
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

### مثال ۳الف: دیدن enum مربوط به ORDER_TYPE در رویداد استریم

**دستور:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**خروجی:**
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

**نکته:** برای رویدادهای استریم (on_trade، on_trade_transaction و غیره) از enumهای `SUB_ENUM_*` و برای توابع معاملاتی (order_send، order_modify و غیره) از enumهای `ENUM_*_TF` استفاده کنید.

---

### مثال ۴: پیدا کردن همه typeهای مرتبط با "Position"

**دستور:**
```
> search Position
```

**خروجی:**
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

### مثال ۵: نمایش همه typeهای در دسترس

**دستور:**
```
> list
```

**خروجی:**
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

### مثال ۶: پیدا کردن همه fieldهای double

**دستور:**
```
> findtype double
```

**خروجی:**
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

### مثال ۷: پیدا کردن جایی که enum استفاده می‌شود

**دستور:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**خروجی:**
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

### مثال ۸: خروجی گرفتن type به JSON

**دستور:**
```
> export PositionInfo
```

**خروجی:**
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

### مثال ۹: نمایش آمار

**دستور:**
```
> stats
```

**خروجی:**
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

### مثال ۱۰: فهرست‌کردن فقط typeهای Request

**دستور:**
```
> list --request
```

**خروجی:**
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

## 📦 موارد کاربرد رایج

### مورد کاربرد ۱: «دریافت خطای "field not found"»

**مشکل:** کد شما `position.balance` را می‌خواند اما کار نمی‌کند

**راه‌حل:**
```
> field balance
```

**نتیجه:** نشان می‌دهد کدام typeها واقعاً یک field به نام balance دارند
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**رفع:** موجودی روی حساب است، نه روی یک موقعیت — `AccountSummaryData.account_balance` را بخوانید (از طریق `MT5Service.get_account_summary()` یا `MT5Sugar.balance`).

---

### مورد کاربرد ۲: «X چه fieldهایی دارد؟»

**مشکل:** نمی‌دانید چه داده‌ای در `PositionInfo` است

**راه‌حل:**
```
> PositionInfo
```

**نتیجه:** همه ۲۰ field را نشان می‌دهد (ticket، type، symbol، profit و غیره)

---

### مورد کاربرد ۳: «مقادیر معتبر enum کدام‌اند؟»

**مشکل:** نمی‌دانید چه مقداری برای `order_type` استفاده کنید

**راه‌حل:**
```
> enum ENUM_ORDER_TYPE_TF
```

**نتیجه:** همه مقادیر را نشان می‌دهد:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### مورد کاربرد ۴: «نیاز به پیدا کردن typeهای مرتبط با position»

**مشکل:** در حال کاوش API، نیاز به دیدن همه ساختارهای مرتبط با position

**راه‌حل:**
```
> search Position
```

**نتیجه:** همه ۱۶ type با "Position" در نام را نشان می‌دهد

---

### مورد کاربرد ۵: «می‌خواهم آنچه در دسترس است را مرور کنم»

**مشکل:** تازه‌وارد به API، می‌خواهم کاوش کنم

**راه‌حل:**
```
> list
```

**نتیجه:** همه typeهای در دسترس را، گروه‌بندی‌شده بر اساس دسته، نشان می‌دهد

---

### مورد کاربرد ۶: «نیاز به همه fieldهای قیمت»

**مشکل:** می‌خواهم همه fieldهای مرتبط با قیمت در API را پیدا کنم

**راه‌حل:**
```
> findtype double
```

**نتیجه:** همه fieldهای double (قیمت‌ها، حجم‌ها، سودها و غیره) را گروه‌بندی‌شده بر اساس type نشان می‌دهد

---

### مورد کاربرد ۷: «این enum کجا استفاده می‌شود؟»

**مشکل:** یک enum دارید، نیاز دارید بدانید کدام typeها از آن استفاده می‌کنند

**راه‌حل:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**نتیجه:** همه typeها و fieldهایی که از این enum استفاده می‌کنند را نشان می‌دهد

---

### مورد کاربرد ۸: «تولید مستندات»

**مشکل:** نیاز به مستندسازی ساختار type برای تیم یا ابزارهای خارجی

**راه‌حل:**
```
> export PositionInfo
```

**نتیجه:** ساختار کامل JSON با شماره fieldها، typeها و مقادیر enum را دریافت می‌کنید

---

## ℹ️ آمار

وقتی inspector را اجرا می‌کنید، پوشش کامل بسته protobuf فعلی را ارائه می‌دهد:

- **کل typeهای Message:** ۲۱۶ (همه typeهای message مربوط به MT5 gRPC protobuf)
- **کل Enumها:** ۶۰ (با ۶۴۴ مقدار enum)
- **کل Fieldها:** ۹۴۵ (در همه typeها)
- **typeهای Field:** ۱۶۷ نوع protobuf متمایز
- **پوشش:** ۱۰۰٪ از ماژول‌های MT5 gRPC اسکن‌شده

---

## Enumهای مهم (پراستفاده)

| نام Enum | توضیح | مقادیر رایج |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | انواع order (توابع معاملاتی) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (۹ مقدار) |
| `TMT5_ENUM_ORDER_TYPE` | انواع order (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT و غیره (۹ مقدار) |
| `SUB_ENUM_ORDER_TYPE` | انواع order (رویدادهای استریم) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL و غیره (۹ مقدار) |
| `BMT5_ENUM_POSITION_TYPE` | جهت موقعیت | BMT5_POSITION_TYPE_BUY, …_SELL (۲ مقدار) |
| `BMT5_ENUM_ORDER_STATE` | وضعیت‌های order | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (۱۰ مقدار) |
| `SUB_ENUM_DEAL_TYPE` | انواع deal (استریم) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL و غیره (۱۸ مقدار) |
| `BMT5_ENUM_DEAL_REASON` | دلیل اجرای deal | Client, Expert, SL, TP, Mobile (۱۱ مقدار) |
| `BMT5_ENUM_POSITION_REASON` | چرایی باز شدن موقعیت | Client, Mobile, Web, Expert, SL, TP, SO (۷ مقدار) |
| `SymbolInfoDoubleProperty` | ویژگی‌های قیمتی نماد | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (۶۰ مقدار) |
| `SymbolInfoIntegerProperty` | ویژگی‌های صحیح نماد | DIGITS, SPREAD, TRADE_MODE و غیره (۳۷ مقدار) |
| `AccountInfoDoublePropertyType` | ویژگی‌های double حساب | BALANCE, EQUITY, MARGIN و غیره (۱۴ مقدار) |

**نکته:** پیشوندهای نام enum زمینه کاربرد آن‌ها را نشان می‌دهند:

- `TMT5_*` / `ENUM_*_TF` - enumهای توابع معاملاتی (order_send، order_calc_*)
- `BMT5_*` - enumهای پایه MT5 (موقعیت‌ها، سفارش‌ها، داده‌های تاریخی، دلایل)
- `SUB_*` - enumهای اشتراک/استریم (رویدادهای بلادرنگ)

---

## امکانات

| امکان | توضیح |
|---------|-------------|
| **جست‌وجوی غیرحساس به حروف** | `search Order` = `search order` |
| **تطبیق جزئی field** | `field profit` هر دو `profit` و `take_profit` را پیدا می‌کند |
| **دسته‌بندی type** | برچسب‌های `[Request]`، `[Reply]`، `[Data]`، `[Info]` را نشان می‌دهد |
| **فیلتر بر اساس دسته** | `list --request`، `list --reply` و غیره |
| **جست‌وجوی type مربوط به field** | `findtype double` همه fieldهای double را پیدا می‌کند |
| **ردیابی کاربرد enum** | `whereenum <name>` نشان می‌دهد enum کجا استفاده می‌شود |
| **خروجی JSON** | `export <TypeName>` خروجی JSON ساختارمند می‌دهد |
| **آمار مفصل** | `stats` معیارهای جامع را نشان می‌دهد |
| **نشانگرهای آرایه** | پسوند `[]` برای fieldهای تکراری/آرایه |
| **شماره field در protobuf** | برای هر field، `#N` را نشان می‌دهد |
| **پیام‌های خطای هوشمند** | وقتی type پیدا نشود، جایگزین‌ها را پیشنهاد می‌دهد |

---

## نمونه جلسه تعاملی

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

## جزئیات پیاده‌سازی

Protobuf Inspector از بازتاب (reflection) پایتون برای این موارد استفاده می‌کند:

1. ثبت همه typeهای protobuf در هنگام راه‌اندازی
2. ساخت ایندکس‌های درون‌حافظه‌ای برای:
   - نگاشت نام fieldها → typeها
   - نگاشت typeهای field → fieldها
   - نگاشت نام enumها → کاربرد
3. فراهم‌کردن جست‌وجو و lookup آنی
4. قالب‌بندی خروجی با ساختار و شفافیت
5. خروجی گرفتن به JSON با فراداده کامل

**فایل منبع:** `examples/0_common/16_protobuf_inspector.py`

**ماژول‌های اسکن‌شده:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (رویدادهای استریم، enumهای SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (مدیریت اتصال)

---

## نکات فنی

- **نیازی به اتصال MT5 نیست** - این یک ابزار کاملاً آفلاین است که تعاریف type را بازرسی می‌کند
- **پوشش کامل** - همه typeها و enumها از ماژول‌های MT5 gRPC اسکن‌شده
- **جست‌وجوی آنی** - ایندکس‌های درون‌حافظه‌ای برای lookup سریع
- **فقط برای توسعه** - برای استفاده در محیط تولید در نظر گرفته نشده است
- **بازتاب پایتون** - از DESCRIPTOR API مربوط به protobuf برای درون‌نگری استفاده می‌کند
- **خروجی JSON** - سازگار با ابزارهای مستندسازی خارجی

---

## چه زمانی از این ابزار استفاده کنیم

**از inspector استفاده کنید وقتی:**

- در حال یادگیری ساختار MT5 gRPC API هستید
- در حال اشکال‌زدایی خطاهای "field not found" هستید
- در حال کاوش typeهای protobuf در دسترس هستید
- در حال جست‌وجوی مقادیر enum هستید
- در حال پیدا کردن typeهای صحیح request/response برای فراخوانی‌های API هستید
- در حال درک ساختارهای message پیش از نوشتن کد هستید
- در حال شناسایی همه fieldهای یک type مشخص هستید (مثلاً همه fieldهای double)
- در حال ردیابی کاربرد enum در سراسر API هستید
- در حال تولید مستندات برای typeها هستید
- در حال تحلیل آمار API هستید

**برای این موارد استفاده نکنید:**

- بازرسی داده‌های زمان اجرا (به‌جای آن از دیباگر استفاده کنید)
- کد تولید (این یک ابزار توسعه است)
- آزمایش اتصال‌پذیری API (به‌جای آن از اتصال‌های دمو استفاده کنید)

---

## نکات و ترفندها

1. **با search شروع کنید** - اگر حوزه کلی را می‌دانید، ابتدا از `search <keyword>` استفاده کنید
2. **از جست‌وجوی field استفاده کنید** - وقتی یک نام field می‌بینید اما نمی‌دانید کدام type است، از `field <name>` استفاده کنید
3. **enumها را زود کاوش کنید** - درک مقادیر enum زمان اشکال‌زدایی را بعداً صرفه‌جویی می‌کند
4. **list دوست شماست** - وقتی گیر کردید، از `list` برای مرور typeهای در دسترس استفاده کنید
5. **حروف مهم نیستند** - دستورات را با حروف کوچک تایپ کنید، سریع‌تر است
6. **از فیلترها استفاده کنید** - `list --request` فقط آنچه نیاز دارید را نشان می‌دهد
7. **بر اساس type پیدا کنید** - `findtype double` برای دیدن همه fieldهای قیمت/حجم
8. **کاربرد enum را ردیابی کنید** - `whereenum` روابط بین typeها را نشان می‌دهد
9. **برای مستندات خروجی بگیرید** - از `export` برای تولید JSON برای مستندسازی تیم استفاده کنید
10. **آمار را بررسی کنید** - از `stats` برای درک مرور کلی ساختار API استفاده کنید

---

## روند کار شروع سریع

**روند کار مبتدی برای کاوش API:**

```bash
# 1. inspector را اجرا کنید
cd examples
python main.py inspect

# 2. آنچه در دسترس است را مرور کنید
> list

# 3. آنچه نیاز دارید را جست‌وجو کنید
> search Position

# 4. یک type را بازرسی کنید
> PositionInfo

# 5. مقادیر enum را بررسی کنید
> enum ENUM_ORDER_TYPE_TF

# 6. typeهای مرتبط را پیدا کنید
> field ticket

# 7. fieldها را بر اساس type پیدا کنید
> findtype double

# 8. کاربرد enum را بررسی کنید
> whereenum ENUM_ORDER_TYPE_TF

# 9. آمار مفصل را دریافت کنید
> stats

# 10. به JSON خروجی بگیرید
> export PositionInfo
```

---

## نمونه جلسه یادگیری

**هدف:** «می‌خواهم یک موقعیت را ببندم، به چه چیزی نیاز دارم؟»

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

# حالا می‌دانید:
# - بستن از طریق OrderCloseRequest (ticket، حجم جزئی اختیاری، slippage)
# - یک OrderCloseReply دریافت می‌کنید — برای موفقیت returned_code == 10009 را بررسی کنید
#   (نگاه کنید به RETURN_CODES_REFERENCE.md)
# - در عمل، MT5Sugar.close_position(ticket) همه این‌ها را برای شما بسته‌بندی می‌کند
```

---

## عیب‌یابی

**پ: Type پیدا نشد**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**پاسخ:** از search با یک نام جزئی برای پیدا کردن typeهای مشابه استفاده کنید

---

**پ: چند type تطبیق دارند**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**پاسخ:** مورد خاصی را که منظور دارید انتخاب کنید (مثلاً `OpenedOrderInfo` برای یک سفارش معلق/باز زنده).

---

**پ: تفاوت بین OpenedOrderInfo و OrderSendRequest چیست؟**

**پاسخ:** از inspector استفاده کنید:

- `OpenedOrderInfo` - اطلاعات درباره یک سفارش موجود (۲۴ field: state، زمان‌ها، type و غیره)
- `OrderSendRequest` - درخواست ساخت یک سفارش جدید (۱۳ field از پارامترهای سفارش)

قاعده:

- `*Request` - ورودی برای یک متد API (آنچه می‌فرستید)
- `*Reply` - خروجی از یک متد API (آنچه دریافت می‌کنید)
- `*Info` - داده ساختارمند درباره موجودیت‌ها (موقعیت، سفارش، معامله، نماد)
- `*Data` - ساختارهای داده payload که درون replyها بازگردانده می‌شوند

---

**پ: کدام fieldها double هستند و کدام int64؟**

**پاسخ:** از جست‌وجوی type مربوط به field استفاده کنید:

```
> findtype double    # همه fieldهای قیمت/حجم/سود
> findtype int64     # همه fieldهای ID/magic/ticket
> findtype string    # همه fieldهای متنی (symbol، comment و غیره)
```

---

**پ: enum X کجا استفاده می‌شود؟**

**پاسخ:** از جست‌وجوی کاربرد enum استفاده کنید:

```
> whereenum ENUM_ORDER_TYPE_TF
# همه typeها و fieldهایی که از این enum استفاده می‌کنند را نشان می‌دهد
```

---

## مرجع سریع دستورات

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

**گام‌های بعدی:**

- `python main.py inspect` را اجرا کنید و کاوش کنید!
- برای مستندات کامل API [مرور کلی Master مربوط به MT5Account](../MT5Account/MT5Account.Master.Overview.md) را بررسی کنید
- نمونه‌های دمو را در `examples/` امتحان کنید
- برای کدهای خطا نگاه کنید به [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- برای نمونه‌های کدنویسی نگاه کنید به [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md)
