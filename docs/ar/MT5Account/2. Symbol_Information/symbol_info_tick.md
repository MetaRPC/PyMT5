# الحصول على tick الحالي للرمز (`symbol_info_tick`)

> **الطلب:** استرجاع بيانات tick الحالية للرمز، مثل bid وask وآخر سعر والحجم والوقت.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.symbol_info_tick(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolInfoTick` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع أحدث لقطة tick للرمز مع أسعار bid/ask والحجم والطوابع الزمنية.
- **لماذا تُستخدم؟** لجلب بيانات الأسعار الفورية لعرض الأسعار وحساب السبريد والتحقق من حداثة البيانات قبل التداول.
- **متى تُستخدم؟** للاستعلام عن tick واحد. للتحديث المستمر، استخدم طريقة البث `on_symbol_tick()`.

---

## الغرض

استخدمها للحصول على بيانات السوق الحالية:

- عرض سعري bid/ask المباشرين في واجهة المستخدم.
- حساب السبريد الحالي.
- التحقق من حداثة السعر (عمر tick).
- الحصول على سعر آخر صفقة وأحجام التداول.
- التحقق من بيانات السوق قبل إرسال الأمر.
- مراقبة الطوابع الزمنية لـtick وقياس زمن الاستجابة.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_info_tick — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**رسالة الطلب:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**رسالة الرد:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `symbol` | `str` (مطلوب) | اسم الرمز |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

---

## المخرجات

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `time` | `int64` | `int` | وقت tick بتوقيت خادم الوسيط كطابع Unix بالثواني |
| `time_utc` | `int64` | `int` | اللحظة نفسها التي يمثلها `time`، بتوقيت UTC |
| `bid` | `double` | `float` | أفضل سعر bid حالي |
| `ask` | `double` | `float` | أفضل سعر ask حالي |
| `last` | `double` | `float` | سعر آخر صفقة، إن توفر |
| `volume` | `uint64` | `int` | حجم tick (عدد ticks) |
| `time_msc` | `int64` | `int` | وقت tick بتوقيت خادم الوسيط، بالمللي ثانية |
| `time_msc_utc` | `int64` | `int` | اللحظة نفسها التي يمثلها `time_msc`، بتوقيت UTC |
| `flags` | `uint32` | `int` | قناع أعلام tick في MT5 |
| `volume_real` | `double` | `float` | حجم التداول الفعلي، إذا وفره الوسيط |

**القيمة المعادة:** كائن `MrpcMqlTick` يحتوي على جميع حقول بيانات tick.

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة وإعادة الاتصال عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **مزامنة الرمز:** يجب تحديد الرمز ومزامنته للحصول على بيانات صالحة. إذا كانت قيم bid/ask صفرًا، فاستدعِ `symbol_select()` و`symbol_is_synchronized()` أولًا.
- **حقول الوقت:** `time` بالثواني و`time_msc` بالمللي ثانية هما طابعان بنظام Unix حسب توقيت خادم الوسيط. استخدم `time_utc` و`time_msc_utc` للحظة نفسها بتوقيت UTC.
- **حساب السبريد:** السبريد = `ask - bid`. السعر المتوسط = `(ask + bid) / 2`.
- **حقول الحجم:** `volume` عدد ticks من نوع `uint64`، أما `volume_real` فهو حجم التداول الفعلي من نوع `double`.
- **حقل الأعلام:** قناع بتّي يحدد خصائص tick، مثل تغير bid أو ask أو last أو الحجم.
- **التحقق من الحداثة:** قارن `time` بالطابع الزمني الحالي لاكتشاف البيانات القديمة.
- **القيم الصفرية:** قد تعني بيانات tick الصفرية أن الرمز غير متزامن أو غير محدد.

---

## أمثلة الاستخدام

### 1) الحصول على bid وask والسبريد الحالي

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب بيانات tick الحالية
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"الرمز: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  الوسط: {(tick.bid + tick.ask) / 2}")
```

### 2) التحقق من حداثة tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# جلب بيانات tick and check age
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"عمر التيك: {age_seconds} ثانية")

    if age_seconds > 5:
        print("تحذير: قد تكون بيانات التيك قديمة!")
    else:
        print("بيانات التيك حديثة")
else:
    print("لا يتوفر وقت تيك")
```

### 3) مزامنة الرمز قبل الحصول على tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# التحقق مما إذا كان الرمز متزامنًا
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"الرمز {symbol} غير متزامن، جارٍ التحديد...")

    # تحديد الرمز
    await account.symbol_select(symbol, True)

    # انتظار اكتمال المزامنة
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"متزامن: {sync_status.is_synchronized}")

# جلب بيانات tick الآن
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) عرض معلومات الحجم

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب بيانات tick with volume data
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"معلومات الحجم:")
print(f"  حجم التيك (العدد): {tick.volume}")
print(f"  الحجم الحقيقي: {tick.volume_real}")
print(f"  سعر آخر صفقة: {tick.last}")
```

### 5) تحويل الطوابع الزمنية إلى تنسيق مقروء

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# جلب بيانات tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# تحويل الطوابع الزمنية
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"وقت التيك: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"وقت التيك (ms): {time_msc_dt.isoformat()}")
    print(f"دقة الميلي ثانية: {tick.time_msc_utc % 1000}ms")
```

### 6) الحصول على tick مع مهلة زمنية

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# إنشاء حدث للإلغاء
cancel_event = asyncio.Event()

# تحديد الموعد النهائي
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"تم جلب التيك: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"انتهت المهلة أو حدث خطأ: {e}")
```

### 7) التحقق من بيانات tick قبل التداول

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """التحقق من حداثة بيانات tick وصلاحيتها للتداول"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # التحقق من أن سعري bid وask غير صفريين
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"أسعار غير صالحة: bid={tick.bid}, ask={tick.ask}")
            return False

        # التحقق من أن السبريد معقول (ليس صفرًا ولا واسعًا جدًا)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"فارق غير صالح: {spread}")
            return False

        # التحقق من حداثة tick (عمره أقل من 10 ثوانٍ)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"التيك قديم جدًا: {age} ثانية")
                return False

        print(f"نجح التحقق من التيك")
        return True

    except Exception as e:
        print(f"خطأ في التحقق: {e}")
        return False

# مثال الاستخدام
if await validate_tick(account, "EURUSD"):
    print("جاهز لوضع الأمر")
else:
    print("فشل التحقق من التيك، لا يمكن التداول")
```

---

## انظر أيضًا

- [symbol_is_synchronized](./symbol_is_synchronized.md) — التحقق من حالة مزامنة الرمز
- [symbol_select](./symbol_select.md) — تحديد الرمز في Market Watch أو إلغاء تحديده
- [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) — الاشتراك في تحديثات tick الفورية
- [symbol_info_double](./symbol_info_double.md) — الحصول على خصائص الرمز الرقمية

