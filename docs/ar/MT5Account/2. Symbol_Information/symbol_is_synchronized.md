# التحقق من مزامنة الرمز (`symbol_is_synchronized`)

> **الطلب:** التحقق من مزامنة بيانات الرمز مع الخادم.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.symbol_is_synchronized(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolIsSynchronized` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تتحقق مما إذا كانت بيانات السوق للرمز متزامنة حاليًا مع خادم الوسيط.
- **لماذا تُستخدم؟** لضمان توفر بيانات صحيحة ومحدّثة قبل طلب الأسعار أو إرسال الأوامر.
- **متى تُستخدم؟** بعد تحديد الرمز، وقبل قراءة بيانات tick، أو عند التحقق من توفر الرمز.

---

## الغرض

استخدمها للتحقق من توفر بيانات الرمز:

- التحقق من حالة المزامنة قبل التداول.
- التحقق من بيانات الرمز بعد استدعاء `symbol_select()`.
- التأكد من حداثة بيانات tick وصلاحيتها.
- تشخيص بيانات السوق المفقودة أو القديمة.
- تنفيذ منطق إعادة المحاولة عند تحديد الرمز.
- التحقق من اتصال الرمز قبل إجراء العمليات.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_is_synchronized — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**رسالة الطلب:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**رسالة الرد:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `symbol` | `str` (مطلوب) | اسم الرمز المطلوب التحقق منه |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

---

## المخرجات

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `synchronized` | `bool` | `bool` | `True` إذا كانت بيانات الرمز متزامنة |

**القيمة المعادة:** كائن `SymbolIsSynchronizedData`، ويحتوي الحقل المنطقي `synchronized` على نتيجة الفحص.

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة وإعادة الاتصال عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **الوصول إلى النتيجة:** يحتوي الكائن المعاد على `.synchronized` وليس `.is_synchronized`.
- **تحديد الرمز:** إذا كانت النتيجة `False`، فاستدعِ `symbol_select(symbol, True)` لإضافة الرمز إلى Market Watch.
- **تأخر المزامنة:** قد يستغرق تزامن الرمز ثانية أو ثانيتين بعد تحديده.
- **إعادة المحاولة:** استخدم الاستقصاء المتكرر مع فواصل زمنية عند انتظار المزامنة.
- **اعتماد بيانات tick:** إذا لم تتم المزامنة، فقد تعيد `symbol_info_tick()` قيمًا صفرية أو قديمة.
- **ليست حالة خطأ:** إرجاع `False` حالة طبيعية ولا يعني وقوع خطأ.

---

## أمثلة الاستخدام

### 1) التحقق من مزامنة الرمز

```python

# التحقق من المزامنة status
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("الرمز متزامن")
else:
    print("الرمز غير متزامن")
```

### 2) ضمان المزامنة قبل الحصول على tick

```python

async def get_synchronized_tick(account, symbol: str):
    """جلب بيانات tick فقط إذا كان الرمز متزامنًا"""

    # التحقق من المزامنة
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"الرمز {symbol} غير متزامن، جارٍ التحديد...")

        # تحديد الرمز
        await account.symbol_select(symbol, True)

        # الانتظار قليلًا حتى تتم المزامنة
        import asyncio
        await asyncio.sleep(1)

        # إعادة التحقق
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Failed to synchronize {symbol}")

    # أصبح من الآمن الآن جلب بيانات tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# مثال الاستخدام
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) انتظار المزامنة مع تحديد مهلة

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """انتظار مزامنة الرمز مع تحديد مهلة زمنية"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # التحقق من الحالة الحالية
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} متزامن")
            return True

        # التحقق من انتهاء المهلة
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"انتهت المهلة أثناء انتظار مزامنة {symbol}")
            return False

        # الانتظار قبل الفحص التالي
        await asyncio.sleep(check_interval)

# مثال الاستخدام
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("جاهز للتداول")
else:
    print("الرمز غير متاح")
```

### 4) التحقق من مزامنة عدة رموز دفعة واحدة

```python

async def check_symbols_sync(account, symbols: list[str]):
    """التحقق من حالة مزامنة عدة رموز"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"خطأ في فحص {symbol}: {e}")
            results[symbol] = False

    # عرض النتائج
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronized" if is_synced else "Not synced"
        print(f"{symbol:<10} {status:<15}")

    return results

# مثال الاستخدام
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) تحديد الرمز وانتظار مزامنته

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """تحديد الرمز وانتظار مزامنته"""

    # التحقق أولًا مما إذا كان الرمز متزامنًا بالفعل
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} متزامن بالفعل")
        return True

    # تحديد الرمز
    print(f"جارٍ تحديد {symbol}...")
    await account.symbol_select(symbol, True)

    # إعادة المحاولة مع زيادة فترة الانتظار تدريجيًا
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} تمت مزامنته بعد {attempt + 1} محاولة")
            return True

        print(f"المحاولة {attempt + 1}/{max_retries}: لا يزال قيد الانتظار...")

    print(f"فشل في مزامنة {symbol} بعد {max_retries} محاولات")
    return False

# مثال الاستخدام
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"التيك: {tick.bid}/{tick.ask}")
```

### 6) التحقق من المزامنة مع تحديد موعد نهائي للاستدعاء

```python
from datetime import datetime, timedelta, timezone

# تحديد موعد نهائي للاستدعاء
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("الرمز متزامن")
    else:
        print("الرمز يحتاج إلى مزامنة")
except Exception as e:
    print(f"انتهت المهلة أو حدث خطأ: {e}")
```

### 7) التحقق من جاهزية الرمز قبل التداول

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    فحص شامل للتأكد من جاهزية الرمز للتداول.
    تعيد True فقط إذا كان الرمز موجودًا ومحددًا ومتزامنًا.
    """

    # الخطوة 1: التحقق من وجود الرمز
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"الرمز {symbol} غير موجود")
        return False
    print(f"الرمز موجود")

    # الخطوة 2: التحقق من تحديد الرمز
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"الرمز غير محدد، جارٍ الإضافة إلى Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # الخطوة 3: التحقق من المزامنة
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"في انتظار المزامنة...")

        # الانتظار مدة تصل إلى 5 ثوانٍ
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"فشل الرمز {symbol} في المزامنة")
            return False

    print(f"الرمز {symbol} جاهز للتداول")
    return True

# مثال الاستخدام
if await validate_symbol_ready(account, "EURUSD"):
    # أصبح إرسال الأوامر آمنًا
    print("جارٍ متابعة التداول...")
else:
    print("لا يمكن التداول - الرمز غير جاهز")
```

---

## انظر أيضًا

- [symbol_select](./symbol_select.md) — تحديد الرمز في Market Watch أو إلغاء تحديده
- [symbol_exist](./symbol_exist.md) — التحقق من وجود الرمز
- [symbol_info_tick](./symbol_info_tick.md) — الحصول على بيانات tick الحالية (يتطلب مزامنة الرمز)
- [symbol_info_integer](./symbol_info_integer.md) — الحصول على خصائص الرمز الصحيحة

