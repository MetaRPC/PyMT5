# الحصول على خاصية صحيحة للرمز (`symbol_info_integer`)

> **الطلب:** استرجاع قيمة خاصية من نوع عدد صحيح لرمز معين.

## معلومات API

- **واجهة المستوى المنخفض:** `MT5Account.symbol_info_integer(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolInfoInteger` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع قيمة خاصية صحيحة واحدة للرمز، مثل DIGITS أو SPREAD أو TRADE_MODE.
- **لماذا تُستخدم؟** لجلب خصائص صحيحة محددة دون استرجاع جميع بيانات الرمز.
- **متى تُستخدم؟** استخدم `symbol_params_many()` لعدة خصائص، وهذه الطريقة لخاصية واحدة.

---

## الغرض

تُستخدم للاستعلام عن خصائص الرمز الصحيحة، مثل:

- معرفة عدد المنازل العشرية لسعر الرمز.
- التحقق من السبريد الحالي بالنقاط.
- الاستعلام عن أنماط التداول والتنفيذ.
- الحصول على الطوابع الزمنية، مثل وقت البدء والانتهاء.
- التحقق من معلمات الحجم.
- معرفة مستويات الإيقاف والتجميد للتداول.
- الاستعلام عن إعدادات ترحيل رسوم التبييت.
- مراقبة أنماط الأوامر والتعبئة.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_info_integer — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**رسالة الطلب:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**رسالة الرد:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `symbol` | `str` (مطلوب) | اسم الرمز |
| `property` | `SymbolInfoIntegerProperty` (تعداد) | الخاصية المطلوب استرجاعها، مثل DIGITS أو SPREAD |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

---

## المخرجات

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `value` | `int64` | `int` | القيمة الصحيحة للخاصية |

**القيمة المعادة:** تعيد الطريقة كائن `SymbolInfoIntegerData`، ويحتوي الحقل `value` على الخاصية المطلوبة.

---

## التعدادات ذات الصلة (من Proto)

> استخدم في Python مسار التعداد الكامل من وحدة `market_info`.

### `SymbolInfoIntegerProperty`

مُعرّف في `mt5-term-api-market-info.proto`.

#### حالة الرمز والعرض

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_EXIST` | 6 | مؤشر يوضح وجود الرمز |
| `SYMBOL_SELECT` | 7 | الرمز محدد في Market Watch |
| `SYMBOL_VISIBLE` | 8 | الرمز ظاهر في Market Watch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | تأخير الاشتراك |
| `SYMBOL_CUSTOM` | 3 | مؤشر الرمز المخصص |
| `SYMBOL_BACKGROUND_COLOR` | 4 | لون الخلفية |
| `SYMBOL_CHART_MODE` | 5 | نمط الرسم البياني |

#### التصنيف

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_SECTOR` | 1 | القطاع |
| `SYMBOL_INDUSTRY` | 2 | المجال الصناعي |

#### الوقت والدقة

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_TIME` | 15 | وقت آخر سعر مُسجل |
| `SYMBOL_TIME_MSC` | 16 | وقت آخر سعر بالمللي ثانية |
| `SYMBOL_DIGITS` | 17 | عدد المنازل بعد الفاصلة العشرية |
| `SYMBOL_START_TIME` | 23 | وقت بدء الرمز |
| `SYMBOL_EXPIRATION_TIME` | 24 | وقت انتهاء صلاحية الرمز |

#### السبريد والحجم

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_SPREAD` | 19 | قيمة السبريد بالنقاط |
| `SYMBOL_SPREAD_FLOAT` | 18 | مؤشر السبريد المتغير |
| `SYMBOL_VOLUME` | 12 | حجم آخر صفقة |
| `SYMBOL_VOLUMEHIGH` | 13 | أكبر حجم لليوم |
| `SYMBOL_VOLUMELOW` | 14 | أصغر حجم لليوم |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | الحد الأقصى لعدد الطلبات المعروضة في DOM |

#### بيانات الجلسة

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_SESSION_DEALS` | 9 | عدد الصفقات في الجلسة الحالية |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | عدد أوامر الشراء |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | عدد أوامر البيع |

#### خصائص التداول

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_TRADE_CALC_MODE` | 21 | طريقة حساب سعر العقد |
| `SYMBOL_TRADE_MODE` | 22 | نمط التداول المسموح به للرمز |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | أقل مسافة لمستويات الوقف |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | المسافة التي تُجمّد عندها عمليات التداول |
| `SYMBOL_TRADE_EXEMODE` | 27 | نمط تنفيذ الصفقة |

#### أنماط الأوامر وانتهاء الصلاحية

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_EXPIRATION_MODE` | 31 | أعلام أنماط انتهاء الصلاحية المسموح بها |
| `SYMBOL_FILLING_MODE` | 32 | أعلام أنماط التعبئة المسموح بها |
| `SYMBOL_ORDER_MODE` | 33 | أعلام أنواع الأوامر المسموح بها |
| `SYMBOL_ORDER_GTC_MODE` | 34 | نمط انتهاء صلاحية أوامر GTC المعلقة |

#### رسوم التبييت والهامش

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_SWAP_MODE` | 28 | طريقة حساب رسوم التبييت |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | يوم الأسبوع الذي تُحتسب فيه رسوم تبييت ثلاثة أيام |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | احتساب هامش التحوط باستخدام المركز الأكبر |

#### الخيارات

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_OPTION_MODE` | 35 | نوع الخيار |
| `SYMBOL_OPTION_RIGHT` | 36 | نوع حق الخيار (Call أو Put) |

**الاستخدام في Python:**

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# الحصول على عدد المنازل العشرية للرمز
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"المنازل العشرية: {digits_data.value}")

# التحقق من السبريد
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة وإعادة الاتصال عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **الوصول إلى القيمة:** يحتوي الكائن المعاد `SymbolInfoIntegerData` على الحقل `.value` الذي يحمل القيمة الصحيحة.
- **أنماط التداول:** تعيد خصائص الأنماط أعلامًا صحيحة؛ راجع وثائق MT5 لمعرفة دلالة كل علم.
- **الطوابع الزمنية:** تعيد الخاصيتان TIME وTIME_MSC طوابع Unix الزمنية بالثواني أو بالمللي ثانية.
- **وحدات السبريد:** تعيد `SYMBOL_SPREAD` السبريد بالنقاط وليس بالـpip.
- **الأعلام المنطقية:** تعيد خصائص مثل `SYMBOL_EXIST` و`SYMBOL_SELECT` و`SYMBOL_VISIBLE` القيمة 0 أو 1.

---

## أمثلة الاستخدام

### 1) الحصول على عدد المنازل والسبريد

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب عدد المنازل العشرية
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"المنازل العشرية: {result.value}")  # Output: Digits: 5

# Get spread in points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) التحقق مما إذا كان الرمز محددًا في Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("الرمز موجود في MarketWatch")
else:
    print("الرمز ليس في MarketWatch")
```

### 3) الحصول على نمط التداول

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# تحويل القيم إلى أسماء أنماط التداول
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"وضع التداول: {mode_name} (القيمة: {result.value})")
```

### 4) الحصول على الطابع الزمني لآخر سعر

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# جلب الطابع الزمني بالثواني
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# التحويل إلى datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"وقت آخر عرض سعر: {quote_time}")

# أو جلب الطابع الزمني بالمللي ثانية
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"وقت آخر عرض سعر (دقة ms): {quote_time_msc}")
```

### 5) التحقق من مستوى الوقف قبل إرسال الأمر

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"الحد الأدنى لمستوى الإيقاف: {stops_level} points")
print(f"يجب أن يبعد SL/TP مسافة {stops_level} points على الأقل عن السعر الحالي")
```

### 6) الحصول على مستوى التجميد

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"مستوى التجميد: {freeze_level} points")
    print(f"لا يمكن تعديل الأوامر عندما يكون السعر ضمن {freeze_level} points")
else:
    print("لم يُحدد مستوى تجميد")
```

### 7) التحقق من أنواع الأوامر المسموح بها

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE حقل أعلام بتّي
order_flags = result.value

# Check specific order types (example flag values)
if order_flags & 1:
    print("أوامر Market مسموحة")
if order_flags & 2:
    print("أوامر Limit مسموحة")
if order_flags & 4:
    print("أوامر Stop مسموحة")
if order_flags & 8:
    print("أوامر Stop Limit مسموحة")
```

---

## انظر أيضًا

- [symbol_info_double](./symbol_info_double.md) — الحصول على الخصائص الرقمية
- [symbol_info_string](./symbol_info_string.md) — الحصول على الخصائص النصية
- [symbol_params_many](./symbol_params_many.md) — الحصول على جميع معلمات الرمز دفعة واحدة

