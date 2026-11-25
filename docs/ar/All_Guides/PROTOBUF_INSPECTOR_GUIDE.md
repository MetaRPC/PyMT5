# مستكشف Protobuf — أداة تفاعلية لاستكشاف الأنواع

> **أداة تفاعلية للمطورين لاستكشاف أنواع protobuf وحقولها وENUMs وهياكل بيانات MT5 gRPC API**

---

## 🏛️ ما وظيفة هذه الأداة؟

مستكشف Protobuf هو **أداة تفاعلية لسطر الأوامر** تساعدك على استكشاف بنية MT5 gRPC API:

- البحث التفاعلي عن الأنواع والحقول وENUMs
- فحص بنية رسائل protobuf مباشرةً
- البحث عن الحقول لمعرفة الأنواع التي تحتوي على حقل محدد
- البحث حسب نوع الحقل، مثل `double` و`string` وENUM وغيرها
- استعراض جميع القيم الممكنة لـ ENUM
- تتبّع استخدام ENUM لمعرفة مواضع استخدامه
- تصفح الأنواع باستخدام عوامل التصفية وعرضها حسب الفئة
- التصدير إلى JSON لتوثيق بنية الأنواع
- تحليل الإحصاءات: أنواع الحقول وعدد ENUMs ومقاييس شاملة

!!! note "الأعداد في هذا الدليل لقطة وقتية"
    تم الحصول على الأعداد ونماذج الإخراج أدناه من حزمة protobuf الحالية `MetaRpcMT5`. وهي **تزداد مع تطور API**؛ لذلك قد تعرض نسختك أعدادًا مختلفة. شغّل `stats` والأوامر بنفسك للاطلاع على القيم الحالية. تبقى الأوامر وسير العمل كما هما.

---

## 🏁 البدء

### تشغيل المستكشف

```bash
cd examples
python main.py inspect
```

ستظهر لك مطالبة تفاعلية:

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

## 🧰 الأوامر المتاحة

| الأمر | الوصف | مثال |
|---------|-------------|---------|
| `list` أو `ls` | عرض جميع أنواع protobuf المتاحة | `list` |
| `list --request` | عرض أنواع Request فقط | `list --request` |
| `list --reply` | عرض أنواع Reply فقط | `list --reply` |
| `list --data` | عرض أنواع Data فقط | `list --data` |
| `list --info` | عرض أنواع Info فقط | `list --info` |
| `<TypeName>` | فحص بنية نوع محدد | `PositionInfo` |
| `search <text>` أو `find <text>` | البحث عن أنواع يتضمن اسمها النص المحدد | `search Order` |
| `field <name>` | العثور على جميع الأنواع التي تحتوي على حقل محدد | `field ticket` |
| `findtype <type>` | العثور على جميع الحقول من نوع محدد | `findtype double` |
| `enum <name>` | عرض جميع قيم ENUM | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | معرفة مواضع استخدام ENUM | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | تصدير بنية النوع إلى JSON | `export PositionInfo` |
| `stats` | عرض الإحصاءات التفصيلية | `stats` |
| `help` أو `?` | عرض رسالة المساعدة | `help` |
| `exit` أو `quit` | إنهاء المستكشف | `exit` |

---

## أمثلة عملية

### المثال 1: معرفة الحقول الموجودة في `PositionInfo`

**الأمر:**
```
> PositionInfo
```

**الإخراج:**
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

### المثال 2: معرفة الأنواع التي تحتوي على الحقل `ticket`

**الأمر:**
```
> field ticket
```

**الإخراج:**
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

### المثال 3: استعراض جميع قيم ENUM الخاصة بـ ORDER_TYPE

**الأمر:**
```
> enum ENUM_ORDER_TYPE_TF
```

**الإخراج:**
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

### المثال 3أ: استعراض ENUM الخاص بأحداث ORDER_TYPE المتدفقة

**الأمر:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**الإخراج:**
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

**ملاحظة:** استخدم ENUMs من النمط `SUB_ENUM_*` لأحداث البث مثل `on_trade` و`on_trade_transaction`، واستخدم `ENUM_*_TF` لدوال التداول مثل `order_send` و`order_modify`.

---

### المثال 4: العثور على الأنواع المرتبطة بـ `Position`

**الأمر:**
```
> search Position
```

**الإخراج:**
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

### المثال 5: عرض جميع الأنواع المتاحة

**الأمر:**
```
> list
```

**الإخراج:**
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

### المثال 6: العثور على جميع حقول `double`

**الأمر:**
```
> findtype double
```

**الإخراج:**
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

### المثال 7: معرفة مواضع استخدام ENUM

**الأمر:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**الإخراج:**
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

### المثال 8: تصدير نوع إلى JSON

**الأمر:**
```
> export PositionInfo
```

**الإخراج:**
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

### المثال 9: عرض الإحصاءات

**الأمر:**
```
> stats
```

**الإخراج:**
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

### المثال 10: عرض أنواع Request فقط

**الأمر:**
```
> list --request
```

**الإخراج:**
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

## 📦 حالات الاستخدام الشائعة

### حالة الاستخدام 1: ظهور الخطأ «field not found»

**المشكلة:** يحاول برنامجك قراءة `position.balance` لكن ذلك لا يعمل.

**الحل:**
```
> field balance
```

**النتيجة:** يوضح هذا الأمر الأنواع التي تحتوي فعليًا على حقل الرصيد.
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**التصحيح:** الرصيد خاص بالحساب وليس بالمركز؛ اقرأ `AccountSummaryData.account_balance` عبر `MT5Service.get_account_summary()` أو `MT5Sugar.balance`.

---

### حالة الاستخدام 2: «ما الحقول الموجودة في النوع X؟»

**المشكلة:** لا تعرف البيانات التي يحتوي عليها `PositionInfo`.

**الحل:**
```
> PositionInfo
```

**النتيجة:** يعرض الحقول العشرين كلها، مثل `ticket` و`type` و`symbol` و`profit`.

---

### حالة الاستخدام 3: «ما قيم ENUM الصالحة؟»

**المشكلة:** لا تعرف القيمة المناسبة لـ `order_type`.

**الحل:**
```
> enum ENUM_ORDER_TYPE_TF
```

**النتيجة:** يعرض جميع القيم:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### حالة الاستخدام 4: «أحتاج إلى العثور على الأنواع المتعلقة بالمراكز»

**المشكلة:** تستكشف API وتحتاج إلى رؤية جميع البنى المتعلقة بالمراكز.

**الحل:**
```
> search Position
```

**النتيجة:** يعرض الأنواع الستة عشر التي تتضمن أسماؤها `Position`.

---

### حالة الاستخدام 5: «أريد استعراض الأنواع المتاحة»

**المشكلة:** بدأت استخدام API حديثًا وتريد استكشافها.

**الحل:**
```
> list
```

**النتيجة:** يعرض جميع الأنواع المتاحة مجمّعةً حسب الفئة.

---

### حالة الاستخدام 6: «أحتاج إلى جميع حقول الأسعار»

**المشكلة:** تريد العثور على جميع الحقول المتعلقة بالأسعار في API.

**الحل:**
```
> findtype double
```

**النتيجة:** يعرض جميع حقول `double`، مثل الأسعار والأحجام والأرباح، مجمّعةً حسب النوع.

---

### حالة الاستخدام 7: «أين يُستخدم ENUM هذا؟»

**المشكلة:** لديك ENUM وتريد معرفة الأنواع التي تستخدمه.

**الحل:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**النتيجة:** يعرض جميع الأنواع والحقول التي تستخدم ENUM هذا.

---

### حالة الاستخدام 8: «إنشاء التوثيق»

**المشكلة:** تحتاج إلى توثيق بنية النوع لفريقك أو لأدوات خارجية.

**الحل:**
```
> export PositionInfo
```

**النتيجة:** تحصل على بنية JSON كاملة تتضمن أرقام الحقول وأنواعها وقيم ENUM.

---

## ℹ️ الإحصاءات

عند تشغيل المستكشف، يعرض إحصاءات شاملة عن حزمة protobuf الحالية:

- **إجمالي أنواع الرسائل:** 216 (جميع أنواع رسائل protobuf الخاصة بـ MT5 gRPC)
- **إجمالي ENUMs:** 60 (تتضمن 644 قيمة)
- **إجمالي الحقول:** 945 (ضمن جميع الأنواع)
- **أنواع الحقول:** 167 نوعًا مختلفًا من protobuf
- **التغطية:** 100% من وحدات MT5 gRPC التي جرى فحصها

---

## ENUMs مهمة (شائعة الاستخدام)

| اسم ENUM | الوصف | القيم الشائعة |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | أنواع الأوامر (دوال التداول) | BUY وSELL وBUY_LIMIT وSELL_LIMIT وBUY_STOP وSELL_STOP (9 قيم) |
| `TMT5_ENUM_ORDER_TYPE` | أنواع الأوامر (`order_send`) | `TMT5_ORDER_TYPE_BUY` و`…_SELL` و`…_BUY_LIMIT` وغيرها (9 قيم) |
| `SUB_ENUM_ORDER_TYPE` | أنواع الأوامر (أحداث البث) | `SUB_ORDER_TYPE_BUY` و`SUB_ORDER_TYPE_SELL` وغيرها (9 قيم) |
| `BMT5_ENUM_POSITION_TYPE` | اتجاه المركز | `BMT5_POSITION_TYPE_BUY` و`…_SELL` (قيمتان) |
| `BMT5_ENUM_ORDER_STATE` | حالات الأمر | STARTED وPLACED وCANCELED وPARTIAL وFILLED وREJECTED (10 قيم) |
| `SUB_ENUM_DEAL_TYPE` | أنواع الصفقات (البث) | `SUB_DEAL_TYPE_BUY` و`SUB_DEAL_TYPE_SELL` وغيرها (18 قيمة) |
| `BMT5_ENUM_DEAL_REASON` | سبب تنفيذ الصفقة | Client وExpert وSL وTP وMobile (11 قيمة) |
| `BMT5_ENUM_POSITION_REASON` | سبب فتح المركز | Client وMobile وWeb وExpert وSL وTP وSO (7 قيم) |
| `SymbolInfoDoubleProperty` | خصائص أسعار الرمز | BID وASK وPOINT وSWAP_LONG وSWAP_SHORT (60 قيمة) |
| `SymbolInfoIntegerProperty` | خصائص الرمز الصحيحة | DIGITS وSPREAD وTRADE_MODE وغيرها (37 قيمة) |
| `AccountInfoDoublePropertyType` | خصائص الحساب من نوع double | BALANCE وEQUITY وMARGIN وغيرها (14 قيمة) |

**ملاحظة:** تشير بادئات أسماء ENUM إلى سياق استخدامها:

- `TMT5_*` / `ENUM_*_TF` — ENUMs الخاصة بدوال التداول مثل `order_send` و`order_calc_*`
- `BMT5_*` — ENUMs الأساسية في MT5 (المراكز والأوامر والبيانات التاريخية والأسباب)
- `SUB_*` — ENUMs الخاصة بالاشتراكات والبث (الأحداث الفورية)

---

## الميزات

| الميزة | الوصف |
|---------|-------------|
| **البحث دون حساسية لحالة الأحرف** | `search Order` = `search order` |
| **مطابقة جزئية للحقول** | يعثر `field profit` على `profit` و`take_profit` معًا |
| **تصنيف الأنواع** | يعرض وسوم `[Request]` و`[Reply]` و`[Data]` و`[Info]` |
| **التصفية حسب الفئة** | `list --request` و`list --reply` وغيرها |
| **البحث حسب نوع الحقل** | يعثر `findtype double` على جميع حقول `double` |
| **تتبّع استخدام ENUM** | يعرض `whereenum <name>` مواضع استخدام ENUM |
| **تصدير JSON** | يُخرج `export <TypeName>` بيانات JSON منظّمة |
| **إحصاءات تفصيلية** | يعرض `stats` مقاييس شاملة |
| **مؤشرات المصفوفات** | تشير اللاحقة `[]` إلى الحقول المتكررة أو المصفوفات |
| **أرقام حقول protobuf** | يعرض رقم `#N` لكل حقل |
| **رسائل أخطاء مفيدة** | تقترح بدائل عند تعذّر العثور على النوع |

---

## مثال على جلسة تفاعلية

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

## تفاصيل التنفيذ

يستخدم مستكشف Protobuf آلية الانعكاس في Python من أجل:

1. تسجيل جميع أنواع protobuf عند بدء التشغيل
2. إنشاء فهارس في الذاكرة لـ:
   - ربط أسماء الحقول بالأنواع
   - ربط أنواع الحقول بالحقول
   - ربط أسماء ENUM بمواضع استخدامها
3. توفير البحث والاستعلام الفوريين
4. تنسيق الإخراج بوضوح وبنية منظمة
5. التصدير إلى JSON مع بيانات وصفية كاملة

**ملف المصدر:** `examples/0_common/16_protobuf_inspector.py`

**الوحدات التي يجري فحصها:**

- وحدة `mt5_term_api_account_helper_pb2`
- وحدة `mt5_term_api_account_information_pb2`
- وحدة `mt5_term_api_market_info_pb2`
- وحدة `mt5_term_api_trade_functions_pb2`
- وحدة `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (أحداث البث وENUMs من النمط `SUB_ENUM_*`)
- `mt5_term_api_connection_pb2` (إدارة الاتصال)

---

## ملاحظات تقنية

- **لا يتطلب الاتصال بـ MT5** — تعمل الأداة دون اتصال وتفحص تعريفات الأنواع فقط
- **تغطية كاملة** — تشمل جميع الأنواع وENUMs في وحدات MT5 gRPC المحددة للفحص
- **بحث فوري** — تستخدم فهارس الذاكرة للوصول السريع
- **للتطوير فقط** — ليست مخصصة للاستخدام الإنتاجي
- **انعكاس Python** — تستخدم protobuf `DESCRIPTOR` API لفحص البنية
- **تصدير JSON** — متوافق مع أدوات التوثيق الخارجية

---

## متى تستخدم هذه الأداة؟

**استخدم المستكشف في الحالات التالية:**

- تعلّم بنية MT5 gRPC API
- تصحيح أخطاء «field not found»
- استكشاف أنواع protobuf المتاحة
- البحث عن قيم ENUM
- العثور على أنواع الطلب والاستجابة المناسبة لاستدعاءات API
- فهم بنية الرسائل قبل كتابة الشيفرة
- تحديد جميع الحقول من نوع معين، مثل حقول `double`
- تتبّع استخدام ENUM في API
- إنشاء توثيق للأنواع
- تحليل إحصاءات API

**لا تستخدمه في الحالات التالية:**

- فحص بيانات وقت التشغيل (استخدم أداة تصحيح الأخطاء بدلًا من ذلك)
- الشيفرة الإنتاجية (هذه أداة تطوير)
- اختبار الاتصال بـ API (استخدم اتصالًا تجريبيًا بدلًا من ذلك)

---

## نصائح وحيل

1. **ابدأ بالبحث** — إذا كنت تعرف المجال العام، فاستخدم `search <keyword>` أولًا
2. **ابحث عن الحقل** — إذا عرفت اسم الحقل ولم تعرف نوعه، فاستخدم `field <name>`
3. **استكشف ENUMs مبكرًا** — فهم قيمها يوفر وقت تصحيح الأخطاء لاحقًا
4. **استخدم list عند الحاجة** — إذا تعثرت، استعمل `list` لتصفح الأنواع المتاحة
5. **حالة الأحرف لا تهم** — اكتب الأوامر بأحرف صغيرة لتكون أسرع
6. **استخدم عوامل التصفية** — يعرض `list --request` ما تحتاج إليه فقط
7. **ابحث حسب النوع** — استخدم `findtype double` لرؤية حقول الأسعار والأحجام
8. **تتبّع استخدام ENUM** — يوضح `whereenum` العلاقات بين الأنواع
9. **صدّر للتوثيق** — استخدم `export` لإنشاء JSON لتوثيق الفريق
10. **راجع الإحصاءات** — استخدم `stats` لفهم البنية العامة لـ API

---

## سير عمل البدء السريع

**سير عمل للمبتدئين لاستكشاف API:**

```bash
# 1. تشغيل المستكشف
cd examples
python main.py inspect

# 2. تصفح الأنواع المتاحة
> list

# 3. ابحث عما تحتاج إليه
> search Position

# 4. افحص نوعًا
> PositionInfo

# 5. تحقق من قيم ENUM
> enum ENUM_ORDER_TYPE_TF

# 6. اعثر على الأنواع ذات الصلة
> field ticket

# 7. ابحث عن الحقول حسب النوع
> findtype double

# 8. تحقق من استخدام ENUM
> whereenum ENUM_ORDER_TYPE_TF

# 9. اعرض الإحصاءات التفصيلية
> stats

# 10. صدّر إلى JSON
> export PositionInfo
```

---

## مثال لجلسة تعلّم

**الهدف:** «أريد إغلاق مركز؛ ما الذي أحتاج إليه؟»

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

# أصبحت تعرف الآن:
# - أغلق المركز عبر OrderCloseRequest باستخدام ticket، ويمكن تحديد حجم جزئي وslippage اختياريًا
# - ستتلقى OrderCloseReply؛ تحقّق من أن returned_code == 10009 للتأكد من النجاح
#   (راجع RETURN_CODES_REFERENCE.md)
# - عمليًا، تنفّذ MT5Sugar.close_position(ticket) هذه الخطوات نيابةً عنك
```

---

## استكشاف الأخطاء وإصلاحها

**س: لم يُعثر على النوع**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**ج:** ابحث باستخدام جزء من الاسم للعثور على أنواع مشابهة.

---

**س: توجد عدة أنواع متطابقة**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**ج:** اختر النوع المقصود تحديدًا؛ مثل `OpenedOrderInfo` لأمر مفتوح أو معلّق حاليًا.

---

**س: ما الفرق بين `OpenedOrderInfo` و`OrderSendRequest`؟**

**ج:** استخدم المستكشف:

- `OpenedOrderInfo` — معلومات عن أمر موجود (24 حقلًا تشمل الحالة والأوقات والنوع وغيرها).
- `OrderSendRequest` — طلب إنشاء أمر جديد (13 حقلًا لمعلمات الأمر).

القاعدة:

- `*Request` — مدخل لطريقة API (ما ترسله).
- `*Reply` — ناتج طريقة API (ما تستلمه).
- `*Info` — بيانات منظّمة عن الكيانات (مركز أو أمر أو صفقة أو رمز).
- `*Data` — بنى بيانات الحمولة التي تُعاد ضمن الاستجابات.

---

**س: أي الحقول من نوع `double` وأيها من نوع `int64`؟**

**ج:** استخدم البحث حسب نوع الحقل:

```
> findtype double    # All price/volume/profit fields
> findtype int64     # All ID/magic/ticket fields
> findtype string    # All text fields (symbol, comment, etc.)
```

---

**س: أين يُستخدم ENUM محدد؟**

**ج:** استخدم البحث عن مواضع استخدام ENUM:

```
> whereenum ENUM_ORDER_TYPE_TF
# يعرض جميع الأنواع والحقول التي تستخدم ENUM هذا
```

---

## مرجع الأوامر السريع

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

**الخطوات التالية:**

- شغّل `python main.py inspect` وابدأ الاستكشاف.
- راجع [النظرة العامة الرئيسية لـ MT5Account](../MT5Account/MT5Account.Master.Overview.md) للاطلاع على توثيق API الكامل
- جرّب أمثلة العرض التوضيحية في `examples/`
- راجع [مرجع رموز الإرجاع](RETURN_CODES_REFERENCE.md) لرموز الأخطاء
- راجع [دليل بيئة UserCode](USERCODE_SANDBOX_GUIDE.md) لأمثلة البرمجة
