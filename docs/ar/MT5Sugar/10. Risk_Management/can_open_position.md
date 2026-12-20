# التحقق من إمكانية فتح مركز (`can_open_position`)

> **طريقة Sugar:** تتحقق مما إذا كان يمكن فتح مركز باستخدام المعلمات المحددة.

**معلومات API:**

* **الطريقة:** `sugar.can_open_position(symbol, volume)`
* **القيمة المعادة:** زوج (can_open: bool, reason: str)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | نعم | - | رمز التداول (مثل "EURUSD") |
| `volume` | `float` | نعم | - | حجم المركز باللوت |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `Tuple[bool, str]` | العنصر الأول: True إذا أمكن الفتح، وإلا False. العنصر الثاني: نص يوضح السبب ("OK" أو وصف الخطأ) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تتحقق من الأمر قبل إرساله فعليًا
- تتحقق من متطلبات الهامش
- تتحقق من إتاحة الرمز
- تتحقق من قيود الحجم
- تعيد نتيجة التحقق مع السبب

**السلوكيات الأساسية:**

- تحاكي أمر BUY بسعر ASK الحالي
- لا ترسل الأمر فعليًا
- تستخدم الدالة order_check في MT5
- تعيد زوجًا (success, message)
- رمز الإرجاع 0 = OK
- الرمز غير الصفري = فشل التحقق

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar Service.get_symbol_tick() للحصول على السعر الحالي
2. تنشئ Sugar طلب MrpcMqlTradeRequest لأمر BUY
3. تضع Sugar الطلب ضمن OrderCheckRequest
4. تستدعي Sugar Service.check_order()
5. تمرر Service الطلب إلى Account.order_check()
6. يرسل Account طلب gRPC للتحقق من الأمر
7. تتحقق المنصة من معلمات الأمر
8. تعيد النتيجة مع الرمز والتعليق
9. تعيد Sugar زوجًا (success: bool, reason: str)

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## متى تستخدمها

**استخدم `can_open_position()` في الحالات التالية:**
- تريد التحقق من الأوامر قبل إرسالها
- تريد التحقق من توفر الهامش
- تريد إجراء فحوصات تمهيدية في أنظمة التداول
- تريد منع الأخطاء
- تريد إنشاء تطبيقات تداول أكثر أمانًا

**لا تستخدمها في الحالات التالية:**
- كنت واثقًا بالفعل من نجاح الأمر
- يكون الأداء بالغ الأهمية (إذ تضيف استدعاءً آخر)
- يكون التحقق من الأمر زائدًا عن الحاجة
- تختبر باستخدام حساب تجريبي

---

## 🔗 أمثلة

### المثال 1: التحقق قبل فتح مركز

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # تحقق من إمكانية الفتح
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"اجتاز التحقق: {reason}")

        # يمكن الفتح بأمان
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"تم فتح الأمر: {ticket}")
    else:
        print(f"تعذّر فتح المركز: {reason}")

# الناتج:
# اجتاز التحقق: OK
# تم فتح الأمر: 123456789
```

### المثال 2: التحقق من الهامش قبل التداول

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # نريد فتح مركز كبير
    desired_volume = 10.0

    # تحقق من إمكانية الفتح
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"تعذّر فتح {desired_volume} lots: {reason}")

        # جرّب حجمًا أصغر
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"يمكن فتح {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"تم الفتح: {ticket}")
                break
    else:
        print(f"يمكن فتح الحجم الكامل {desired_volume} lots")

# الناتج:
# تعذّر فتح 10.0 lots: فشل التحقق: code=1
# يمكن فتح 2.0 lots
# تم الفتح: 123456789
```

### المثال 3: التحقق من عدة رموز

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

    # تحقق من عدة رموز
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("جارٍ التحقق من الرموز القابلة للتداول:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: صالح")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nالقابلة للتداول ({len(tradable)}): {tradable}")
    print(f"غير القابلة للتداول ({len(not_tradable)}): {not_tradable}")
```

---

## الأخطاء الشائعة

**الخطأ 1: توقع رسائل خطأ مفصلة**
```python
# خطأ: قد لا يكون نص السبب واضحًا بما يكفي
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # قد يكون النص ببساطة "فشل التحقق: code=1"
```

**الحل:** تحقق من الشروط المحددة على نحو منفصل
```python
# تحقق من الهامش على نحو منفصل
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"الهامش غير كافٍ: المطلوب ${margin_needed:.2f}، والمتاح ${free_margin:.2f}")
```

**الخطأ 2: افتراض أن نجاح التحقق يضمن نجاح الأمر**
```python
# اجتاز الأمر التحقق لكنه قد يفشل مع ذلك
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # قد تتغير ظروف السوق بين التحقق والتنفيذ
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # قد يفشل مع ذلك
```

**الحل:** تعامل مع أخطاء الأوامر
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"فشل الأمر رغم اجتيازه التحقق: {e}")
```

**الخطأ 3: التحقق من أوامر BUY فقط**
```python
# تتحقق can_open_position من أوامر BUY فقط
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# لكن قد ترغب في فتح أمر SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**الحل:** لا يعتمد التحقق من الهامش على اتجاه الأمر
```python
# لأغراض الهامش، يتشابه التحقق من BUY وSELL
# متطلبات الحجم والهامش متشابهة
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # يفترض أن ينجح أي من الاتجاهين
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## نصائح احترافية

**النصيحة 1: غلاف آمن للتداول**
```python
async def safe_buy_market(sugar, symbol, volume):
    """افتح مركز BUY بعد التحقق."""
    # تحقّق أولًا
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"تعذّر فتح المركز: {reason}")

    # افتح المركز
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# طريقة الاستخدام
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"تم الفتح: {ticket}")
except ValueError as e:
    print(f"خطأ: {e}")
```

**النصيحة 2: اعثر على أكبر حجم قابل للتداول**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """اعثر على أكبر حجم يمكن فتحه."""
    volume = start_volume

    # استخدم البحث الثنائي لإيجاد الحد الأقصى
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # جرّب نصف الحجم
        volume = volume / 2

    return 0.01  # الحد الأدنى

# طريقة الاستخدام
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"أقصى حجم: {max_vol} lots")
```

**النصيحة 3: قائمة تحقق قبل التداول**
```python
async def validate_trade(sugar, symbol, volume):
    """تحقق من جميع متطلبات الصفقة."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # التحقق 1: وجود الرمز
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "الرمز غير متاح"

    # التحقق 2: إمكانية فتح المركز
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"فشل التحقق: {reason}"

    # التحقق 3: فحص الهامش
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"الهامش غير كافٍ: المطلوب ${margin_needed:.2f}، والمتاح ${free_margin:.2f}"

    return checks, "اجتازت جميع الفحوصات"

# طريقة الاستخدام
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"التحقق: {message}")
print(f"الفحوصات: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 انظر أيضًا

- [calculate_required_margin](calculate_required_margin.md) - حساب الهامش المطلوب
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - التحقق من الهامش المتاح
- [buy_market](../4.%20Simple_Trading/buy_market.md) - فتح مركز BUY
- [calculate_position_size](calculate_position_size.md) - حساب حجم مركز آمن
