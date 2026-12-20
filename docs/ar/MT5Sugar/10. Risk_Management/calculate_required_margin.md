# حساب الهامش المطلوب (`calculate_required_margin`)

> **طريقة Sugar:** تحسب الهامش اللازم لفتح مركز بالمعلمات المحددة.

**معلومات API:**

* **الطريقة:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **القيمة المعادة:** الهامش المطلوب بعملة الحساب (float)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | نعم | - | رمز التداول (مثل "EURUSD") |
| `volume` | `float` | نعم | - | حجم المركز باللوت |
| `order_type` | `Optional[int]` | لا | `None` | تعداد نوع الأمر (افتراضيًا BUY) |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `float` | الهامش المطلوب بعملة الحساب (مثل USD) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تحسب الهامش اللازم لفتح المركز
- تستخدم حساب الهامش المدمج في MT5
- تأخذ الرافعة المالية ومواصفات الرمز في الحسبان
- تعيد القيمة بعملة الحساب

**السلوكيات الأساسية:**

- تستخدم أمر BUY افتراضيًا إذا لم يُحدد النوع
- تستخدم سعر السوق الحالي (ASK لأمر BUY وBID لأمر SELL)
- المعادلة: `margin = (volume × contract_size × price) / leverage`
- تتجاوز طبقة Service وتستدعي Account مباشرةً
- تعيد متطلبات الهامش الفعلية من MT5

**المعادلة:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar Service.get_symbol_tick() للحصول على السعر الحالي
2. تحدد Sugar السعر حسب order_type (ASK لأمر BUY وBID لأمر SELL)
3. تنشئ Sugar طلب OrderCalcMarginRequest متضمنًا الرمز والنوع والحجم والسعر
4. تحصل Sugar على كائن Account من Service
5. تستدعي Sugar Account.order_calc_margin() مباشرةً
6. يرسل Account طلب gRPC لحساب الهامش
7. تحسب المنصة متطلبات الهامش بدقة
8. تعيد قيمة الهامش بصيغة float

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## متى تستخدمها

**استخدم `calculate_required_margin()` في الحالات التالية:**

- تريد التحقق من كفاية الهامش قبل التداول
- تريد حساب أكبر حجم مركز يمكن تمويله
- تريد إجراء حسابات إدارة المخاطر
- تريد التحقق قبل التداول
- تريد مراقبة مستوى الهامش

**لا تستخدمها في الحالات التالية:**

- لا تحتاج إلى قيمة دقيقة للهامش (استخدم تقديرًا)
- تعرف قيمة تقريبية للهامش بالفعل
- لا تواجه قيدًا متعلقًا بالهامش
- يكون الأداء بالغ الأهمية

---

## 🔗 أمثلة

### المثال 1: التحقق من الهامش قبل التداول

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # احسب الهامش المطلوب
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # اجلب الهامش المتاح
    free_margin = await sugar.get_free_margin()

    print(f"الهامش المطلوب: ${margin_needed:.2f}")
    print(f"الهامش المتاح: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("الهامش كافٍ - جارٍ فتح المركز")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"تم فتح الأمر: {ticket}")
    else:
        print("الهامش غير كافٍ")
        shortage = margin_needed - free_margin
        print(f"العجز: ${shortage:.2f}")

# الناتج:
# الهامش المطلوب: $1084.32
# الهامش المتاح: $5000.00
# الهامش كافٍ - جارٍ فتح المركز
# تم فتح الأمر: 123456789
```

### المثال 2: حساب أكبر حجم يمكن تمويله

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # اجلب الهامش المتاح
    free_margin = await sugar.get_free_margin()

    print(f"الهامش المتاح: ${free_margin:.2f}")

    # استخدم البحث الثنائي لإيجاد أكبر حجم
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # قرّب الحجم إلى خطوة الرمز
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"أكبر حجم يمكن تمويله: {best_volume} lots")
    print(f"الهامش المطلوب: ${margin_for_best:.2f}")

# الناتج:
# الهامش المتاح: $5000.00
# أكبر حجم يمكن تمويله: 4.61 lots
# الهامش المطلوب: $4998.23
```

### المثال 3: مقارنة الهامش لرموز مختلفة

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"الهامش المطلوب لحجم {volume} lots:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # اجلب الهامش المتاح
    free_margin = await sugar.get_free_margin()
    print(f"\nالهامش المتاح: ${free_margin:.2f}")

    # اعثر على الرمز الأقل تكلفة
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nالأقل تكلفة للتداول: {cheapest} (${margins[cheapest]:.2f})")

# الناتج:
# الهامش المطلوب لحجم 1.0 lots:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# الهامش المتاح: $5000.00
#
# الأقل تكلفة للتداول: EURUSD ($1084.32)
```

---

## الأخطاء الشائعة

**الخطأ 1: عدم أخذ المراكز الحالية في الحسبان**
```python
# خطأ: الهامش المتاح يأخذ المراكز المفتوحة في الحسبان بالفعل
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# هذا صحيح؛ فقد انخفض free_margin بالفعل بسبب المراكز المفتوحة
if margin_needed <= free_margin:
    # يمكن فتح المركز بأمان
```

**الخطأ 2: استخدام حساب هامش قديم**
```python
# خطأ: يتغير الهامش بتغير السعر
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# أصبح حساب الهامش قديمًا الآن
if margin <= free_margin:  # قيمة الهامش القديمة
    await sugar.buy_market("EURUSD", volume=1.0)
```

**الحل:** Calculate immediately before trading
```python
# أعد حساب الهامش قبل التداول مباشرةً
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # نفّذ الأمر فورًا
    await sugar.buy_market("EURUSD", volume=1.0)
```

**الخطأ 3: تجاهل معامل order_type**
```python
# في معظم الحالات، يكون هامش BUY وSELL متساويًا
# لكن قد تختلف متطلبات الهامش حسب اتجاه الأمر لبعض الرموز

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# النوع الافتراضي BUY
```

**الحل:** حدّد نوع الأمر عند الحاجة.
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# لأمر BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# لأمر SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## نصائح احترافية

**النصيحة 1: دالة مساعدة للتحقق من الهامش**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """تحقق من كفاية الهامش للمركز."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"الهامش غير كافٍ: need ${margin_needed:.2f}, "
            f"المتاح ${free_margin:.2f}، والعجز ${shortage:.2f}"
        )

    return True

# طريقة الاستخدام
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"تعذّر الفتح: {e}")
```

**النصيحة 2: احسب مستوى الهامش بعد الصفقة**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """اعرض التغير المتوقع في مستوى الهامش بعد الصفقة."""
    # الحالة الحالية
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # احسب الهامش الإضافي المطلوب
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # الحالة المحاكاة بعد الصفقة
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("الحالة الحالية:")
    print(f"  الهامش: ${margin:.2f}")
    print(f"  الهامش المتاح: ${free_margin:.2f}")
    print(f"  مستوى الهامش: {margin_level:.2f}%")

    print(f"\nبعد فتح {volume} lots من {symbol}:")
    print(f"  الهامش: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  الهامش المتاح: ${new_free_margin:.2f}")
    print(f"  مستوى الهامش: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nتحذير: سينخفض مستوى الهامش إلى أقل من 100%!")

# طريقة الاستخدام
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**النصيحة 3: اعثر على الحجم الأمثل لمستوى الهامش المستهدف**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """احسب الحجم الذي يحافظ على مستوى الهامش المستهدف."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # احسب الحد الأقصى للهامش الإضافي المسموح
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"مستوى الهامش الحالي أدنى من المستوى المستهدف بالفعل")
        return 0.0

    # استخدم البحث الثنائي لإيجاد الحجم
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # قرّب الحجم إلى خطوة الرمز
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# طريقة الاستخدام
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"الحجم الآمن للحفاظ على مستوى هامش 200%: {volume} lots")
```

---

## 📚 انظر أيضًا

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - جلب الهامش المتاح
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - جلب نسبة مستوى الهامش
- [can_open_position](can_open_position.md) - التحقق من إمكانية فتح المركز
- [calculate_position_size](calculate_position_size.md) - حساب حجم المركز وفق المخاطرة
