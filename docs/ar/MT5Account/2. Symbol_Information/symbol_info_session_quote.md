# أوقات جلسة الأسعار للرمز (`symbol_info_session_quote`)

> **الطلب:** استرجاع وقتي بدء جلسة الأسعار وانتهائها لرمز معين.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.symbol_info_session_quote(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolInfoSessionQuote` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع وقت بدء جلسة الأسعار وانتهائها للرمز في يوم محدد من الأسبوع.
- **لماذا تُستخدم؟** لمعرفة مواعيد توفر أسعار الرمز وفهم ساعات السوق.
- **متى تُستخدم؟** للتحقق من توفر الأسعار، وتخطيط جداول التداول الآلي، والتحقق من أوقات فتح السوق.

---

## الغرض

استخدمها للاستعلام عن جداول جلسات الأسعار:

- معرفة ساعات جلسات الأسعار لكل يوم.
- التحقق من أوقات توفر تحديثات الأسعار.
- التحقق من أوقات فتح السوق وإغلاقه.
- تخطيط جداول مراقبة الأسعار.
- معرفة فترات الاستراحة بين الجلسات.
- التنسيق مع جلسات التداول.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_info_session_quote — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**رسالة الطلب:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**رسالة الرد:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `symbol` | `str` (مطلوب) | اسم الرمز |
| `day_of_week` | `DayOfWeek` (تعداد) | يوم الأسبوع، مثل SUNDAY أو MONDAY |
| `session_index` | `int` (مطلوب) | فهرس الجلسة، وغالبًا ما يكون 0 للجلسة الرئيسية |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

---

## المخرجات

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `from` | `Timestamp` | `Timestamp` | وقت بدء الجلسة، من نوع `google.protobuf.Timestamp` |
| `to` | `Timestamp` | `Timestamp` | وقت انتهاء الجلسة، من نوع `google.protobuf.Timestamp` |

**القيمة المعادة:** كائن `SymbolInfoSessionQuoteData` يحتوي على حقلي `from` و`to` من نوع `Timestamp`.

---

## التعدادات ذات الصلة (من Proto)

> استخدم في Python الثوابت مباشرةً من وحدة `market_info`.

### `DayOfWeek`

مُعرّف في `mt5-term-api-market-info.proto`.

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SUNDAY` | 0 | الأحد |
| `MONDAY` | 1 | الاثنين |
| `TUESDAY` | 2 | الثلاثاء |
| `WEDNESDAY` | 3 | الأربعاء |
| `THURSDAY` | 4 | الخميس |
| `FRIDAY` | 5 | الجمعة |
| `SATURDAY` | 6 | السبت |

**الاستخدام في Python:**

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب جلسة الأسعار ليوم الاثنين
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"من: {getattr(session, 'from').seconds}s، إلى: {session.to.seconds}s")
```

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة وإعادة الاتصال عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **تنسيق الطابع الزمني:** الحقلان `from` و`to` كائنان من `google.protobuf.Timestamp` ولهما الخاصيتان `seconds` و`nanos`.
- **تفسير الوقت:** تمثل الأوقات عدد الثواني منذ منتصف الليل (00:00) في اليوم المحدد.
- **فهرس الجلسة:** لمعظم الرموز جلسة رئيسية واحدة (فهرس 0)، وقد يكون لبعضها جلسات متعددة، مثل فترات استراحة الغداء.
- **الجلسات المتعددة:** إذا كان للرمز أكثر من جلسة أسعار في اليوم، فاستخدم قيمًا مختلفة لـ`session_index` مثل 0 و1 و2.
- **المنطقة الزمنية:** الأوقات حسب المنطقة الزمنية لخادم الوسيط وليست بتوقيت UTC.
- **عدم وجود جلسة:** إذا لم توجد جلسة، فقد تعيد الطريقة خطأ أو طوابع زمنية صفرية.

---

## أمثلة الاستخدام

### 1) الحصول على جلسة الأسعار ليوم الاثنين

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب جلسة الأسعار ليوم الاثنين
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"جلسة عروض الأسعار ليوم الاثنين:")
print(f"  من: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  إلى: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) الحصول على جلسات الأسعار للأسبوع كله

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("جلسات عروض أسعار EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} لا توجد جلسة")
```

### 3) تحويل الطابع الزمني إلى وقت مقروء

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """تحويل طابع protobuf الزمني إلى datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# جلب الجلسة
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# التحويل إلى كائنات وقت
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"جلسة عروض الأسعار: {from_time} - {to_time}")
# الناتج: جلسة الأسعار: 00:00:00 - 23:59:59
```

### 4) التحقق من وجود جلسة أسعار لرمز في يوم محدد

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """التحقق من وجود جلسة أسعار للرمز في اليوم المحدد"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # التحقق من أن أوقات الجلسة صالحة وليست صفرية
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# مثال الاستخدام
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD يملك عروض أسعار يوم السبت")
else:
    print("EURUSD لا يملك عروض أسعار يوم السبت")
```

### 5) الحصول على الجلسة مع تحديد مهلة زمنية

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"تم جلب الجلسة بنجاح")
except Exception as e:
    print(f"انتهت المهلة أو حدث خطأ: {e}")
```

### 6) التحقق من وجود عدة جلسات (فترات الاستراحة)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """الحصول على جميع جلسات الأسعار للرمز في يوم محدد"""
    sessions = []
    session_index = 0

    while session_index < 10:  # الحد الأقصى 10 جلسات
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # التحقق من صلاحية الجلسة
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# مثال الاستخدام
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"تم العثور على {len(sessions)} جلسة عروض أسعار:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  الجلسة {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## انظر أيضًا

- [symbol_info_session_trade](./symbol_info_session_trade.md) — الحصول على أوقات جلسات التداول
- [symbol_info_integer](./symbol_info_integer.md) — الحصول على خصائص الرمز الصحيحة الأخرى
- [symbol_info_double](./symbol_info_double.md) — الحصول على خصائص الرمز الرقمية

