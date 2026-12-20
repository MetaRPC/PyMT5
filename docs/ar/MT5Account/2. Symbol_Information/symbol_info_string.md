# الحصول على خاصية نصية للرمز (`symbol_info_string`)

> **الطلب:** استرجاع قيمة خاصية نصية لرمز معين.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.symbol_info_string(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolInfoString` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع خاصية نصية واحدة للرمز، مثل DESCRIPTION أو CURRENCY_BASE أو PATH.
- **لماذا تُستخدم؟** لجلب معلومات نصية محددة، مثل رموز العملات والأوصاف والبيانات الوصفية.
- **متى تُستخدم؟** استخدم `symbol_params_many()` لعدة خصائص، وهذه الطريقة لخاصية واحدة.

---

## الغرض

تُستخدم للاستعلام عن خصائص الرمز النصية، مثل:

- الحصول على وصف الرمز واسمه المعروض.
- استرجاع رموز العملات (الأساس والربح والهامش).
- التحقق من مسار الرمز وتصنيفه.
- الحصول على معلومات البورصة ورمز ISIN.
- الاستعلام عن صيغة الرمز وبياناته الوصفية.
- التحقق من معلومات البنك والبلد.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_info_string — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**رسالة الطلب:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**رسالة الرد:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `symbol` | `str` (مطلوب) | اسم الرمز |
| `property` | `SymbolInfoStringProperty` (تعداد) | الخاصية المطلوب استرجاعها، مثل DESCRIPTION أو PATH |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

---

## المخرجات

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `value` | `string` | `str` | القيمة النصية للخاصية |

**القيمة المعادة:** تعيد الطريقة كائن `SymbolInfoStringData`، ويحتوي الحقل `value` على الخاصية المطلوبة.

---

## التعدادات ذات الصلة (من Proto)

> استخدم في Python مسار التعداد الكامل من وحدة `market_info`.

### `SymbolInfoStringProperty`

مُعرّف في `mt5-term-api-market-info.proto`.

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_BASIS` | 0 | أساس الرمز |
| `SYMBOL_CATEGORY` | 1 | فئة الرمز |
| `SYMBOL_COUNTRY` | 2 | بلد الرمز |
| `SYMBOL_SECTOR_NAME` | 3 | اسم القطاع |
| `SYMBOL_INDUSTRY_NAME` | 4 | اسم المجال الصناعي |
| `SYMBOL_CURRENCY_BASE` | 5 | عملة الأساس |
| `SYMBOL_CURRENCY_PROFIT` | 6 | عملة الربح |
| `SYMBOL_CURRENCY_MARGIN` | 7 | عملة الهامش |
| `SYMBOL_BANK` | 8 | البنك المزوّد |
| `SYMBOL_DESCRIPTION` | 9 | وصف الرمز |
| `SYMBOL_EXCHANGE` | 10 | اسم البورصة |
| `SYMBOL_FORMULA` | 11 | صيغة الرمز المخصص |
| `SYMBOL_ISIN` | 12 | رمز ISIN |
| `SYMBOL_PAGE` | 13 | رابط صفحة الويب |
| `SYMBOL_PATH` | 14 | مسار الرمز في شجرة الرموز |

**الاستخدام في Python:**

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# الحصول على وصف الرمز
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"الوصف: {desc.value}")

# الحصول على زوج العملات
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"الزوج: {base.value}/{profit.value}")
```

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة وإعادة الاتصال عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **الوصول إلى القيمة:** يحتوي الكائن المعاد `SymbolInfoStringData` على الحقل `.value` الذي يحمل النص.
- **خصائص العملات:** تعد `CURRENCY_BASE` و`CURRENCY_PROFIT` و`CURRENCY_MARGIN` أساسية لحساب الهامش والربح.
- **تنسيق المسار:** يستخدم `SYMBOL_PATH` الشرطة المائلة العكسية للفصل، مثل `Forex\\Majors\\EURUSD`.
- **القيم الفارغة:** قد تعيد بعض الخصائص نصًا فارغًا إذا لم يحددها الوسيط.
- **رموز ISIN:** تتوفر هذه الرموز للأوراق المالية، مثل الأسهم والسندات فقط.

---

## أمثلة الاستخدام

### 1) الحصول على وصف الرمز

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# الحصول على وصف الرمز
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"الوصف: {result.value}")  # Output: Description: Euro vs US Dollar
```

### 2) الحصول على عملات الأساس والربح والهامش

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب رموز العملات الثلاثة
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"عملات XAUUSD:")
print(f"  الأساس: {base.value}")      # XAU (الذهب)
print(f"  الربح: {profit.value}")  # USD
print(f"  الهامش: {margin.value}")  # USD
```

### 3) الحصول على مسار الرمز وتحليل هيكله

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# تحليل تسلسل المسار
path = result.value
folders = path.split("\\")

print(f"مسار الرمز: {path}")
print(f"التسلسل الهرمي: {' > '.join(folders)}")
# الناتج: التسلسل الهرمي: Forex > Majors > EURUSD
```

### 4) الحصول على رمز ISIN للأسهم

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN غير متاح")
```

### 5) الحصول على اسم البورصة

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"البورصة: {result.value}")
```

### 6) عرض البيانات الوصفية للرمز

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """عرض البيانات الوصفية النصية الشاملة للرمز"""

    # جلب الوصف
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # جلب المسار
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # جلب العملات
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"بيانات وصفية للرمز: {symbol}")
    print(f"  الوصف: {desc.value}")
    print(f"  المسار: {path.value}")
    print(f"  العملة الأساسية: {base_curr.value}")
    print(f"  عملة الربح: {profit_curr.value}")

# مثال الاستخدام
await display_symbol_metadata(account, "EURUSD")
```

### 7) الحصول على الرمز مع تحديد مهلة

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"الوصف: {result.value}")
except Exception as e:
    print(f"انتهت المهلة أو حدث خطأ: {e}")
```

---

## انظر أيضًا

- [symbol_info_double](./symbol_info_double.md) — الحصول على الخصائص الرقمية
- [symbol_info_integer](./symbol_info_integer.md) — الحصول على الخصائص الصحيحة
- [symbol_params_many](./symbol_params_many.md) — الحصول على جميع معلمات الرمز دفعة واحدة

