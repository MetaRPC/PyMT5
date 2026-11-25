# التحقق من إتاحة الرمز (`is_symbol_available`)

> **طريقة Sugar:** تتحقق مما إذا كان رمز التداول موجودًا ومتاحًا.

**معلومات API:**

* **الطريقة:** `sugar.is_symbol_available(symbol)`
* **القيمة المعادة:** قيمة منطقية توضح ما إذا كان الرمز موجودًا
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | نعم | - | رمز التداول المطلوب التحقق منه (مثل "EURUSD") |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `bool` | `True` إذا كان الرمز موجودًا ومتاحًا، و`False` خلاف ذلك |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تتحقق مما إذا كان الرمز موجودًا لدى الوسيط
- تتحقق مما إذا كان الرمز متاحًا حاليًا
- تتيح التحقق السريع قبل التداول
- تعيد قيمة منطقية (`True` أو `False`)

**السلوكيات الأساسية:**

- تعيد False إذا لم يكن الرمز موجودًا
- تعيد False إذا كان الرمز معطلًا
- اسم الرمز حساس لحالة الأحرف
- تنفذ استعلامًا واحدًا سريعًا لا استعلامًا مجمعًا
- لا تتحقق مما إذا كان الرمز قابلًا للتداول، بل تتحقق من وجوده فقط

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar Service.symbol_exist() مع اسم الرمز
2. تمرر Service الطلب إلى Account.symbol_exist()
3. يرسل Account طلب gRPC إلى المنصة
4. تتحقق المنصة من وجود الرمز
5. تعيد tuple بالشكل (exists: bool, unknown)
6. تستخرج Sugar القيمة المنطقية exists وتعيدها

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## متى تستخدمها

**استخدم `is_symbol_available()` في الحالات التالية:**

- تريد التحقق من إدخال المستخدم قبل التداول
- تريد التحقق من وجود الرمز قبل جلب معلوماته
- تريد منع الأخطاء في حلقات التداول
- تريد التحقق من الرموز ضمن الإعدادات
- تريد إنشاء تطبيقات تداول أكثر أمانًا

**لا تستخدمها في الحالات التالية:**

- تعرف أن الرمز موجود بالفعل (تجاوز التحقق)
- تحتاج إلى معلومات الرمز كاملة (استخدم `get_symbol_info()`)
- تريد عرض جميع الرموز (استخدم `get_all_symbols()`)
- الرمز ثابت في الكود ومعروف بصحته

---

## 🔗 أمثلة

### المثال 1: التحقق من الرمز قبل التداول

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # تحقق من وجود الرمز
    if await sugar.is_symbol_available(symbol):
        print(f"الرمز {symbol} متاح")

        # التداول آمن
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"تم إرسال الأمر: {ticket}")
    else:
        print(f"الرمز {symbol} غير متاح لدى هذا الوسيط")

# الناتج:
# الرمز EURUSD متاح
# تم إرسال الأمر: 123456789
```

### المثال 2: التحقق من إدخال المستخدم

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # يُدخل المستخدم الرمز
    user_symbol = input("أدخل الرمز: ").upper()

    # تحقّق من الرمز
    if not await sugar.is_symbol_available(user_symbol):
        print(f"خطأ: الرمز '{user_symbol}' غير متاح")
        print("تحقق من اسم الرمز وحاول مرة أخرى")
        return

    # تابع باستخدام الرمز الصحيح
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# مثال على التفاعل:
# أدخل الرمز: FAKEUSD
# خطأ: الرمز 'FAKEUSD' غير متاح
# تحقق من اسم الرمز وحاول مرة أخرى
```

### المثال 3: التحقق من قائمة الرموز

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # قائمة الرموز التي يتابعها المستخدم
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # تحقّق من جميع الرموز
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"الرموز المتاحة ({len(valid_symbols)}): {valid_symbols}")
    print(f"الرموز غير المتاحة ({len(invalid_symbols)}): {invalid_symbols}")

# الناتج:
# الرموز المتاحة (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# الرموز غير المتاحة (1): ['FAKEUSD']
```

---

## الأخطاء الشائعة

**الخطأ 1: حساسية حالة الأحرف**
```python
# خطأ: حالة الأحرف في الرمز مهمة
exists = await sugar.is_symbol_available("eurusd")
# تعيد False إذا كان الوسيط يستخدم الرمز "EURUSD"
```

**الحل:** استخدم الأحرف الكبيرة دائمًا
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**الخطأ 2: افتراض أن إتاحة الرمز تعني إمكانية التداول عليه**
```python
# الرمز موجود، لكن قد لا يكون قابلًا للتداول حاليًا
if await sugar.is_symbol_available("EURUSD"):
    # الرمز موجود، لكن قد تكون الحالة كما يلي:
    # - السوق مغلق
    # - Trading disabled
    # - الهامش غير كافٍ
    await sugar.buy_market("EURUSD", volume=0.1)  # قد يفشل رغم ذلك
```

**الحل:** تعامل مع أخطاء التداول على نحو منفصل
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"فشل التداول: {e}")
```

**الخطأ 3: التحقق قبل كل عملية**
```python
# عمليات تحقق زائدة
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # يتحقق من ذلك بالفعل

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # يتحقق من ذلك أيضًا
```

**الحل:** تحقق مرة واحدة ثم تابع
```python
# تحقق واحد
if await sugar.is_symbol_available("EURUSD"):
    # ستنجح جميع الاستدعاءات اللاحقة
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## نصائح احترافية

**النصيحة 1: تحقّق مع استخدام بديل عند الحاجة**
```python
async def get_symbol_with_fallback(primary, fallback):
    """جرّب الرمز الأساسي وانتقل إلى البديل إذا لم يكن متاحًا."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"الرمز {primary} غير متاح؛ سيُستخدم البديل {fallback}")
        return fallback
    else:
        raise ValueError(f"لا الرمز {primary} ولا البديل {fallback} متاح")

# طريقة الاستخدام
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**النصيحة 2: أنشئ دالة مساعدة للتحقق المجمع**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """تحقق من عدة رموز بكفاءة."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# طريقة الاستخدام
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"المتاحة: {valid}")
print(f"غير المتاحة: {invalid}")
```

**النصيحة 3: أنشئ طريقة آمنة لجلب معلومات الرمز**
```python
async def get_symbol_info_safe(symbol: str):
    """اجلب معلومات الرمز بعد التحقق من وجوده."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# طريقة الاستخدام
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"تم جلب المعلومات: {info.name}")
except ValueError as e:
    print(f"خطأ: {e}")
```

---

## 📚 انظر أيضًا

- [get_symbol_info](get_symbol_info.md) - جلب معلومات الرمز كاملة
- [get_all_symbols](get_all_symbols.md) - عرض جميع الرموز المتاحة
- [get_symbol_digits](get_symbol_digits.md) - جلب عدد المنازل العشرية
