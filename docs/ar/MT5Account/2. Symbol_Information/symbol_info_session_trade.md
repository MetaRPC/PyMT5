# أوقات جلسة التداول للرمز (`symbol_info_session_trade`)

> **الطلب:** استرجاع وقتي بدء جلسة التداول وانتهائها لرمز معين.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.symbol_info_session_trade(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolInfoSessionTrade` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع وقت بدء جلسة التداول وانتهائها للرمز في يوم محدد من الأسبوع.
- **لماذا تُستخدم؟** لمعرفة متى يمكن إرسال أوامر التداول وفهم الفرق بين ساعات التداول وساعات الأسعار.
- **متى تُستخدم؟** للتحقق من أوقات السماح بالتداول، والتحقق من أوقات إرسال الأوامر، وتخطيط جداول التداول الآلي.

---

## الغرض

استخدمها للاستعلام عن جداول جلسات التداول:

- معرفة ساعات جلسة التداول لكل يوم.
- التحقق من الأوقات التي يُسمح فيها بإرسال الأوامر.
- مقارنة ساعات التداول بساعات الأسعار.
- تخطيط جداول التداول الآلي.
- معرفة فترات الاستراحة بين الجلسات.
- التنسيق مع ساعات السوق.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_info_session_trade — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**رسالة الطلب:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**رسالة الرد:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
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

**القيمة المعادة:** كائن `SymbolInfoSessionTradeData` يحتوي على حقلي `from` و`to` من نوع `Timestamp`.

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

# جلب جلسة التداول ليوم الاثنين
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"ساعات التداول: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة وإعادة الاتصال عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **تنسيق الطابع الزمني:** الحقلان `from` و`to` كائنان من `google.protobuf.Timestamp` ولهما الخاصيتان `seconds` و`nanos`.
- **تفسير الوقت:** تمثل الأوقات عدد الثواني منذ منتصف الليل (00:00) في اليوم المحدد.
- **فهرس الجلسة:** لمعظم الرموز جلسة رئيسية واحدة (فهرس 0)، وقد يكون لبعضها جلسات متعددة، مثل فترات استراحة الغداء.
- **الجلسات المتعددة:** إذا كان للرمز أكثر من جلسة تداول في اليوم، فاستخدم قيمًا مختلفة لـ`session_index` مثل 0 و1 و2.
- **المنطقة الزمنية:** الأوقات حسب المنطقة الزمنية لخادم الوسيط وليست بتوقيت UTC.
- **عدم وجود جلسة:** إذا لم توجد جلسة، فقد تعيد الطريقة خطأ أو طوابع زمنية صفرية.
- **جلسات التداول والأسعار:** قد تختلف جلسات التداول (الأوقات التي يمكن فيها إرسال الأوامر) عن جلسات الأسعار (الأوقات التي تتجدد فيها الأسعار). استخدم الطريقتين لفهم جدول السوق كاملًا.

---

## أمثلة الاستخدام

### 1) الحصول على جلسة التداول ليوم الاثنين

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب جلسة التداول ليوم الاثنين
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"جلسة تداول يوم الاثنين:")
print(f"  من: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  إلى: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) الحصول على جلسات التداول للأسبوع كله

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

print("جلسات تداول EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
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

### 3) مقارنة جلسات التداول بجلسات الأسعار

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب جلسة التداول
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# جلب جلسة التسعير
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"جلسات XAUUSD ليوم الاثنين:")
print(f"  التداول: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  عرض السعر: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  جلسات التداول وعروض الأسعار مختلفة!")
```

### 4) التحقق مما إذا كان التداول مسموحًا الآن

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """التحقق مما إذا كان التداول مسموحًا في الوقت الحالي"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # الاثنين=1 في datetime، والاثنين=1 في التعداد
    if day_of_week == 7:  # الأحد
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # الوقت الحالي بالثواني منذ منتصف الليل
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # التحقق مما إذا كان الوقت ضمن جلسة التداول
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# مثال الاستخدام
if await is_trading_allowed(account, "EURUSD"):
    print("التداول مسموح")
else:
    print("التداول مغلق")
```

### 5) الحصول على جميع جلسات اليوم

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """الحصول على جميع جلسات تداول الرمز في يوم محدد"""
    sessions = []
    session_index = 0

    while session_index < 10:  # الحد الأقصى 10 جلسات
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"تم العثور على {len(sessions)} جلسة تداول:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  الجلسة {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) الحصول على الجلسة مع تحديد مهلة زمنية

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"تم جلب الجلسة بنجاح")
except Exception as e:
    print(f"انتهت المهلة أو حدث خطأ: {e}")
```

---

## انظر أيضًا

- [symbol_info_session_quote](./symbol_info_session_quote.md) — الحصول على أوقات جلسات الأسعار
- [symbol_info_integer](./symbol_info_integer.md) — الحصول على خصائص الرمز الصحيحة الأخرى
- [symbol_info_double](./symbol_info_double.md) — الحصول على خصائص الرمز الرقمية

