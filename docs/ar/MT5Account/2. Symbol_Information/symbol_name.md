# الحصول على اسم الرمز حسب الفهرس (`symbol_name`)

> **الطلب:** استرجاع اسم الرمز وفق موضعه في الفهرس.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.symbol_name(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolName` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع اسم الرمز حسب موضعه الرقمي في قائمة الرموز.
- **لماذا تُستخدم؟** لاستعراض الرموز بالتتابع والتكرار برمجيًا على الرموز المتاحة.
- **متى تُستخدم؟** استخدمها مع `symbols_total()` لاستعراض جميع الرموز أو رموز Market Watch.

---

## الغرض

استخدمها لاستعراض الرموز:

- التكرار على جميع الرموز المتاحة.
- جلب رموز Market Watch حسب موضعها.
- إنشاء قوائم الرموز برمجيًا.
- تنفيذ واجهة لاختيار الرموز.
- اكتشاف أدوات التداول المتاحة.
- ربط مواضع الفهرس بأسماء الرموز.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_name — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_name_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**رسالة الطلب:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**رسالة الرد:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `index` | `int` (مطلوب) | فهرس الرمز، يبدأ من الصفر |
| `selected` | `bool` (مطلوب) | `True` لرموز Market Watch فقط، و`False` لجميع الرموز المتاحة |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

---

## المخرجات

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `name` | `string` | `str` | اسم الرمز عند الفهرس المحدد |

**القيمة المعادة:** كائن `SymbolNameData`؛ يحتوي الحقل `name` على اسم الرمز.

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة وإعادة الاتصال عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **الوصول إلى القيمة:** يحتوي الكائن المعاد على الحقل `.name` الذي يحمل اسم الرمز كنص.
- **نطاق الفهرس:** الفهارس الصالحة من 0 إلى `symbols_total() - 1`. تؤدي الفهارس خارج النطاق إلى خطأ.
- **الرموز المحددة أو جميع الرموز:** استخدم `selected=True` لرموز Market Watch و`selected=False` لجميع رموز الوسيط.
- **ترتيب الرموز:** قد يتغير الترتيب بين الاستدعاءات إذا عُدّلت قائمة Market Watch.
- **الفهرسة تبدأ من الصفر:** فهرس أول رمز هو 0 وليس 1.
- **استخدم `symbols_total`:** استدعِ `symbols_total()` أولًا لمعرفة نطاق الفهرس الصالح.

---

## أمثلة الاستخدام

### 1) الحصول على جميع رموز Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """الحصول على قائمة بجميع الرموز في Market Watch"""

    # جلب العدد الإجمالي لرموز Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"تم العثور على {total} رمز في Market Watch")

    # التكرار لجمع أسماء الرموز كلها
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# مثال الاستخدام
mw_symbols = await get_all_market_watch_symbols(account)
print(f"رموز Market Watch: {mw_symbols}")
```

### 2) الحصول على جميع الرموز المتاحة لدى الوسيط

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """الحصول على جميع الرموز المتاحة لدى الوسيط"""

    # جلب العدد الإجمالي of all symbols
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"تم العثور على {total} رمز إجمالي من الوسيط")

    # التكرار لجمع أسماء الرموز كلها
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# مثال الاستخدام
all_symbols = await get_all_broker_symbols(account)
print(f"إجمالي الرموز المتاحة: {len(all_symbols)}")
```

### 3) طباعة أول 10 رموز في Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """عرض أول N رمزًا من Market Watch"""

    print(f"أول {count} رمز في Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] الفهرس {i}: {e}")
            break

# مثال الاستخدام
await print_first_symbols(account, count=10)
```

### 4) البحث عن رموز تطابق نمطًا نصيًا

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """البحث عن الرموز المطابقة لنمط نصي"""

    # جلب العدد الإجمالي
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # البحث عن الرموز المطابقة
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# مثال الاستخدام
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"تم العثور على {len(usd_symbols)} رمز يحتوي على 'USD': {usd_symbols}")
```

### 5) مقارنة رموز Market Watch بجميع الرموز المتاحة

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """مقارنة رموز Market Watch بجميع الرموز المتاحة"""

    # جلب رموز Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # جلب جميع رموز الوسيط
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"إحصاءات الرمز:")
    print(f"  Market Watch: {mw_total} رمز")
    print(f"  المتاح من الوسيط: {all_total} رمز")
    print(f"  ليست في Market Watch: {all_total - mw_total} رمز")

# مثال الاستخدام
await compare_symbol_lists(account)
```

### 6) الحصول على الرموز مع معالجة الأخطاء

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """الحصول على الرموز مع معالجة متينة للأخطاء"""

    symbols = []

    try:
        # جلب العدد الإجمالي
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # التكرار مع معالجة الأخطاء
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"خطأ في جلب الرمز عند الفهرس {i}: {e}")
                # المتابعة إلى الرمز التالي
                continue

        print(f"تم جلب {len(symbols)} من أصل {total} رمز بنجاح")

    except Exception as e:
        print(f"خطأ في جلب عدد الرموز: {e}")

    return symbols

# مثال الاستخدام
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) الحصول على اسم الرمز مع تحديد مهلة زمنية

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# تحديد الموعد النهائي
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"الرمز الأول: {symbol_data.name}")
except Exception as e:
    print(f"انتهت المهلة أو حدث خطأ: {e}")
```

### 8) إنشاء قاموس للرموز مع بياناتها الوصفية

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """إنشاء قاموس يربط الفهارس بمعلومات الرموز"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # جلب معلومات إضافية
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# مثال الاستخدام
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## انظر أيضًا

- [symbols_total](./symbols_total.md) — معرفة العدد الإجمالي للرموز (استدعها قبل `symbol_name`)
- [symbol_exist](./symbol_exist.md) — التحقق من وجود رمز محدد
- [symbol_select](./symbol_select.md) — إضافة الرموز إلى Market Watch أو إزالتها منها

