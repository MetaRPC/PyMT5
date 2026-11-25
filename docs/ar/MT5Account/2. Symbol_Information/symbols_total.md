# العدد الإجمالي للرموز (`symbols_total`)

> **الطلب:** معرفة العدد الإجمالي للرموز المتاحة على منصة التداول.

## معلومات API

- **واجهة المستوى المنخفض:** `MT5Account.symbols_total(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolsTotal` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تعيد العدد الإجمالي للرموز المتاحة على المنصة.
- **لماذا تُستخدم؟** لمعرفة عدد الرموز المتاحة، سواء جميع الرموز أو رموز Market Watch فقط.
- **متى تُستخدم؟** لفحص العدد بسرعة. لاستعراض الرموز، يُفضّل `symbol_params_many()` في استدعاء واحد بدل استدعاءات `symbol_name()` المتعددة.

---

## الغرض

استخدمها لمعرفة عدد الرموز:

- التحقق من العدد الإجمالي للرموز على المنصة.
- عدّ الرموز الموجودة في Market Watch.
- التحقق من توفر الرموز.
- إجراء فحص سريع قبل استعراض الرموز.
- مراقبة التغييرات في قائمة الرموز.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbols_total — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbols_total_HOW.md)**

---

## توقيع الطريقة

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**رسالة الطلب:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**رسالة الرد:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**ربط المعاملات:** يرتبط معامل Python `selected_only` بحقل protobuf `mode`.

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `selected_only` | `bool` (مطلوب) | `True` لعدّ رموز Market Watch فقط، و`False` لعدّ جميع الرموز |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

**الاستخدام:**

```python
from datetime import datetime, timedelta

# عدّ جميع الرموز
data = await account.symbols_total(selected_only=False)

# عدّ رموز Market Watch فقط
data = await account.symbols_total(selected_only=True)
```

---

## المخرجات — `SymbolsTotalData`

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `total` | `int32` | `int` | العدد الإجمالي للرموز |

**القيمة المعادة:** كائن `SymbolsTotalData` يحتوي على الحقل `total`.

---

## التعدادات ذات الصلة (من Proto)

لا تستخدم هذه الطريقة أي تعداد.

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة.
- **Market Watch أو جميع الرموز:** يحسب `selected_only=True` الرموز الظاهرة في Market Watch فقط؛ أما `False` فيحسب جميع الرموز المتاحة.
- **يلزم الاتصال:** استدعِ `connect_by_host_port()` أو `connect_by_server_name()` أولًا.
- **سلامة التزامن:** يمكن استدعاء الطريقة بأمان وبالتوازي من مهام `asyncio` متعددة.
- **الأداء:** هذا استدعاء خفيف؛ استخدمه عند الحاجة إلى التحقق قبل العمليات.
- **نوع الإرجاع:** تعيد الطريقة كائن protobuf من النوع `SymbolsTotalData`، وتطابق أنواع Python أنواع حقوله.

---

## أمثلة الاستخدام

### 1) معرفة العدد الإجمالي للرموز

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # عدّ جميع الرموز
        data_all = await account.symbols_total(selected_only=False)
        print(f"إجمالي الرموز المتاحة: {data_all.total}")

        # Count Market Watch symbols
        data_mw = await account.symbols_total(selected_only=True)
        print(f"رموز Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) مقارنة عدد رموز Market Watch بعدد جميع الرموز

```python
async def compare_symbol_counts(account: MT5Account):
    """مقارنة رموز Market Watch بجميع الرموز المتاحة"""
    # جلب الأعداد
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nإحصاءات الرمز:")
    print(f"  جميع المتاحة: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  ليست في Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# مثال الاستخدام:
stats = await compare_symbol_counts(account)
```

### 3) التحقق من توفر الرموز

```python
async def has_symbols(account: MT5Account) -> bool:
    """التحقق من توفر أي رموز"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} رمز متاح")
        return True
    else:
        print("[WARNING] لا توجد رموز متاحة")
        return False

# مثال الاستخدام:
if await has_symbols(account):
    print("جاهز للتداول")
```

### 4) مراقبة التغييرات في عدد الرموز

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """مراقبة التغيرات في عدد الرموز"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] تمت إضافة الرمز إلى Market Watch: {count} إجمالي")
                else:
                    print(f"[-] تمت إزالة الرمز من Market Watch: {count} إجمالي")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} رمز")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# مثال الاستخدام:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) التحقق قبل استعراض الرموز

```python
async def iterate_symbols_safe(account: MT5Account):
    """استعراض الرموز بأمان مع التحقق منها"""
    # التحقق من العدد أولًا
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] لا توجد رموز في Market Watch")
        return []

    print(f"[OK] تم العثور على {data.total} رمز")

    # أصبح الاستعراض آمنًا الآن
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# مثال الاستخدام:
symbols = await iterate_symbols_safe(account)
print(f"الرموز: {symbols}")
```

### 6) حساب نسبة استخدام Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """حساب إحصاءات استخدام Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nاستخدام Market Watch:")
    print(f"  استخدام {used} من {total} رمز ({usage_pct:.1f}%)")

    return result

# مثال الاستخدام:
usage = await calculate_mw_usage(account)
```

### 7) انتظار تحميل الرموز

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """الانتظار حتى يتوفر الحد الأدنى من الرموز"""
    import time
    start_time = time.time()

    print(f"في انتظار {min_symbols} رمز على الأقل...")

    while True:
        # التحقق من انتهاء المهلة
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbols not loaded after {timeout_seconds}s")

        # التحقق من عدد الرموز
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] تم تحميل {count} رمز")
            return count

        print(f"[INFO] في الانتظار... ({count} رمز)")
        await asyncio.sleep(check_interval)

# مثال الاستخدام:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) تسجيل إحصاءات الرموز

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """تسجيل إحصاءات الرموز الشاملة"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOL STATISTICS")
    logging.info("=" * 60)
    logging.info(f"Total symbols available: {all_data.total}")
    logging.info(f"Market Watch symbols: {mw_data.total}")
    logging.info(f"Hidden symbols: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# مثال الاستخدام:
await log_symbol_statistics(account)
```

---

## أنماط شائعة

### فحص سريع للعدد

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """الحصول على عدد رموز Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### التحقق من تحميل الرموز

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """التحقق من تحميل الرموز"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## انظر أيضًا

- [symbol_params_many](./symbol_params_many.md) — الحصول على معلمات شاملة لجميع الرموز (موصى به للاستعراض)
- [symbol_name](./symbol_name.md) — الحصول على اسم الرمز حسب الفهرس
- [symbol_exist](./symbol_exist.md) — التحقق من وجود رمز محدد
- [symbol_select](./symbol_select.md) — إضافة رمز إلى Market Watch أو إزالته منها

