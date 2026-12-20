# إضافة رمز إلى Market Watch أو إزالته (`symbol_select`)

> **الطلب:** إضافة رمز إلى نافذة Market Watch أو إزالته منها ليصبح متاحًا للتداول والاشتراك في البيانات.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.symbol_select(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolSelect` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تضيف رمزًا إلى Market Watch أو تزيله منها، وبذلك تجعله متاحًا أو غير متاح للتداول والاشتراكات.
- **لماذا تُستخدم؟** يلزم وجود الرمز في Market Watch قبل تداوله أو الاشتراك في بياناته؛ إذ تقصر MT5 العمليات على الرموز الموجودة فيها.
- **متى تُستخدم؟** قبل عمليات التداول أو الاشتراك في بيانات الرمز، وكذلك عند تنظيف الرموز غير المستخدمة.

---

## الغرض

استخدمها لإدارة Market Watch:

- إضافة الرمز إلى Market Watch قبل التداول.
- تفعيل الرمز للاشتراك في الأسعار.
- إزالة الرموز غير المستخدمة لتقليل الحمل.
- إعداد بيئة التداول برمجيًا.
- تنظيف Market Watch بعد جلسة التداول.
- التحقق من توفر الرمز للعمليات.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_select — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_select_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**رسالة الطلب:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**رسالة الرد:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `symbol` | `str` (مطلوب) | اسم الرمز، مثل `EURUSD` أو `BTCUSD` |
| `select` | `bool` (مطلوب) | `True` للإضافة إلى Market Watch، و`False` للإزالة منها |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

---

## المخرجات

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `success` | `bool` | `bool` | `True` عند نجاح العملية و`False` عند فشلها |

**القيمة المعادة:** كائن `SymbolSelectData` يتضمن حالة النجاح.

---

## التعدادات ذات الصلة

لا تستخدم هذه الطريقة أي تعداد.

---

## ملاحظات ونصائح

- **مطلوب قبل التداول:** يجب أن يكون الرمز في Market Watch قبل تداوله أو الاشتراك في بياناته.
- **عملية قابلة للتكرار:** إضافة رمز محدد بالفعل أو إزالة رمز غير محدد تعيد النجاح.
- **الرموز غير الموجودة:** تؤدي محاولة تحديد رمز غير موجود إلى `success=False`.
- **إدارة Market Watch:** استخدم هذه الطريقة برمجيًا لإدارة الرموز الظاهرة في MT5.
- **الأداء:** قد تؤدي إزالة الرموز غير المستخدمة إلى تحسين الأداء وتقليل حركة الشبكة.
- **مجموعات الرموز:** ينظم بعض الوسطاء الرموز في مجموعات؛ استخدم الاسم الدقيق بما فيه اللواحق.
- **حساسية حالة الأحرف:** أسماء الرموز حساسة لحالة الأحرف، وعادةً ما تكون مكتوبة بأحرف كبيرة.
- **التحقق من النجاح:** افحص `data.success` دائمًا للتأكد من اكتمال العملية.

---

## أمثلة الاستخدام

### 1) إضافة رمز إلى Market Watch (موصى به)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """إضافة الرمز إلى Market Watch قبل التداول"""

    # إضافة الرمز
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"تمت إضافة {symbol} إلى Market Watch")
        return True
    else:
        print(f"فشل في إضافة {symbol} إلى Market Watch")
        return False

# مثال الاستخدام
success = await add_to_market_watch(account, "EURUSD")
```

### 2) إزالة رمز من Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """إزالة الرمز من Market Watch للتنظيف"""

    # إزالة الرمز
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"تمت إزالة {symbol} من Market Watch")
        return True
    else:
        print(f"فشل في إزالة {symbol}")
        return False

# مثال الاستخدام
await remove_from_market_watch(account, "GBPJPY")
```

### 3) إضافة عدة رموز مع معالجة الأخطاء

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """إضافة عدة رموز إلى Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nتمت الإضافة: {len(results['added'])}، فشل: {len(results['failed'])}")
    return results

# مثال الاستخدام
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) إعداد بيئة التداول

```python
async def setup_trading_symbols(account: MT5Account):
    """إعداد الرموز قبل جلسة التداول"""

    # تحديد الرموز المطلوبة
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("جارٍ إعداد بيئة التداول...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} جاهز")
        else:
            print(f"  {symbol} فشل - تحقق من اسم الرمز")
            return False

    print("جميع الرموز جاهزة للتداول!")
    return True

# مثال الاستخدام
if await setup_trading_symbols(account):
    print("جارٍ بدء استراتيجية التداول...")
```

### 5) تنظيف الرموز غير المستخدمة

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """إزالة جميع الرموز باستثناء الرموز المحددة"""

    # جلب جميع الرموز الموجودة حاليًا في Market Watch

    # جلب العدد الإجمالي للرموز
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # جمع جميع الأسماء أولًا: تتغير الفهارس عند إزالة الرموز،
    # لذلك لا تزل الرموز أثناء استعراض القائمة حسب الفهرس.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # ثم أزل في حلقة منفصلة الرموز غير الموجودة في قائمة الاحتفاظ
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"تمت الإزالة: {symbol}")

    print(f"\nتمت إزالة {len(removed)} رمز من Market Watch")
    return removed

# مثال الاستخدام
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) التحقق من تحديد الرمز مع مهلة زمنية

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """تحديد الرمز مع مهلة زمنية"""

    # حساب الموعد النهائي
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "added to" if select else "removed from"
        verb = "add" if select else "remove"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"فشل في {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"انتهت المهلة أو حدث خطأ أثناء تحديد {symbol}: {e}")
        return False

# مثال الاستخدام
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) إعداد الرموز للاستراتيجية

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Prepare Market Watch for trading strategy

    المعاملات:
        strategy_symbols: قاموس من الشكل {symbol: should_select}
    """

    print("تهيئة Market Watch للاستراتيجية...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Adding" if should_select else "Removing"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "to" if should_select else "from"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nالنتائج: {success_count} نجح، {fail_count} فشل")

    if fail_count > 0:
        print("تحذير: فشلت بعض الرموز - تحقق من أسماء الرموز")
        return False

    return True

# مثال الاستخدام
strategy_config = {
    "EURUSD": True,   # Add
    "GBPUSD": True,   # Add
    "USDJPY": True,   # Add
    "XAUUSD": False,  # Remove
    "BTCUSD": False   # Remove
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("تم تكوين Market Watch بنجاح!")
```

---

## انظر أيضًا

- [symbol_exist](./symbol_exist.md) — التحقق من وجود الرمز على الخادم
- [symbol_name](./symbol_name.md) — الحصول على اسم الرمز حسب الفهرس
- [symbols_total](./symbols_total.md) — معرفة العدد الإجمالي للرموز
- [symbol_info_tick](./symbol_info_tick.md) — الحصول على بيانات tick (يتطلب تحديد الرمز أولًا)

