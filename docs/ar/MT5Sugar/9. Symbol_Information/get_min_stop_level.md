# جلب الحد الأدنى لمسافة الوقف (`get_min_stop_level`)

> **طريقة Sugar:** تعيد أقل مسافة مسموح بها لوقف الخسارة وجني الأرباح بالنقاط.

**معلومات API:**

* **الطريقة:** `sugar.get_min_stop_level(symbol)`
* **القيمة المعادة:** الحد الأدنى لمسافة الوقف بالنقاط (عدد صحيح)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | نعم | - | رمز التداول (مثل "EURUSD") |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `int` | الحد الأدنى لمسافة الوقف بالنقاط (0 يعني عدم وجود قيود) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب أقل مسافة مسموح بها بين السعر وSL/TP
- تعيد القيمة بالنقاط لا بالبيب
- تُستخدم للتحقق من موضع SL/TP
- قيد يحدده الوسيط

**السلوكيات الأساسية:**

- تعيد 0 إذا لم يوجد حد أدنى
- القيمة بالنقاط (في EURUSD: النقطة الواحدة = 0.00001)
- ينطبق الحد الأدنى نفسه على SL وTP
- تُقاس المسافة من السعر الحالي، لا سعر الفتح
- يؤدي عدم الالتزام بهذا الحد إلى رفض الصفقة

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة Service.get_symbol_integer() مع الخاصية SYMBOL_TRADE_STOPS_LEVEL
2. تمرر Service الطلب إلى Account.symbol_info_integer()
3. يرسل Account طلب gRPC متضمنًا تعداد الخاصية
4. تجلب المنصة الحد الأدنى لمسافة الوقف للرمز
5. تعيد قيمة صحيحة بالنقاط

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## متى تستخدمها

**استخدم `get_min_stop_level()` في الحالات التالية:**

- تريد التحقق من SL/TP قبل إرسال الأمر
- تريد حساب مسافات آمنة لـ SL/TP
- تريد إنشاء منطق للتحقق من الأوامر
- تريد منع الأخطاء في التداول الآلي
- تريد ضبط SL/TP وفق متطلبات الوسيط

**لا تستخدمها في الحالات التالية:**

- لا يفرض الوسيط قيودًا (فستعيد الطريقة 0 على أي حال)
- تعرف الحد الأدنى مسبقًا
- لا تستخدم SL/TP في الأوامر
- ترسل أوامر سوق من دون SL/TP فقط

---

## 🔗 أمثلة

### المثال 1: التحقق من الحد الأدنى لمسافة الوقف

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # اجلب الحد الأدنى لمسافة الوقف
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: لا يوجد حد أدنى لمسافة الوقف")
    else:
        print(f"{symbol}: الحد الأدنى لمسافة الوقف = {min_level} نقطة")

        # اجلب معلومات الرمز لتحويل النقاط إلى سعر
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"الحد الأدنى لمسافة SL/TP: {min_distance:.{info.digits}f}")

# الناتج:
# EURUSD: الحد الأدنى لمسافة الوقف = 20 نقطة
# الحد الأدنى لمسافة SL/TP: 0.00020
```

### المثال 2: التحقق من SL/TP قبل إرسال الأمر

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # اجلب السعر الحالي والحد الأدنى
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # اجعل SL المطلوب على بُعد 10 نقاط من السعر
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # تحقّق من المسافة
    if min_level > 0 and desired_sl_points < min_level:
        print(f"خطأ: SL قريب جدًا من السعر")
        print(f"المطلوب: {desired_sl_points} نقطة")
        print(f"الحد الأدنى: {min_level} نقطة")

        # اضبط المسافة إلى الحد الأدنى
        adjusted_sl = bid - (min_level * info.point)
        print(f"قيمة SL بعد الضبط: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"اجتاز SL التحقق")

        # أصبح إرسال الأمر آمنًا
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# الناتج:
# خطأ: SL قريب جدًا من السعر
# القيمة المطلوبة: 10 نقاط
# الحد الأدنى: 20 نقطة
# قيمة SL بعد الضبط: 1.08412
```

### المثال 3: حاسبة آمنة لـ SL/TP

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # اجلب المتطلبات
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # المطلوب SL/TP على بُعد 50 بيب
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # قارن بالحد الأدنى
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"تم تعديل المسافة من {desired_pips} إلى {actual_points/10} بيب (الحد الأدنى لدى الوسيط)")

    # احسب SL/TP لأمر BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"الدخول: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} نقطة)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} نقطة)")

    # أرسل الأمر
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"تم إرسال الأمر: {ticket}")
```

---

## الأخطاء الشائعة

**الخطأ 1: الخلط بين النقاط والبيب**
```python
# خطأ: قيمة min_level بالنقاط لا بالبيب
min_level = await sugar.get_min_stop_level("EURUSD")
# تعيد 20 نقطة، لا نقطتين من البيب

# تعيين SL على بُعد 20 بيب بدلًا من 20 نقطة
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # غير صحيح! المسافة كبيرة جدًا
```

**الحل:** استخدم قيمة النقاط مباشرةً
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# صحيح: قيمة min_level معبّر عنها بالنقاط بالفعل
sl = bid - (min_level * info.point)
```

**الخطأ 2: عدم التحقق من القيمة صفر**
```python
# افتراض وجود حد أدنى دائمًا
min_level = await sugar.get_min_stop_level("EURUSD")

# إذا أعادت 0، فلا يوجد حد أدنى مطلوب
# قد يفشل منطق التحقق لديك
if desired_points < min_level:  # تكون False دائمًا إذا كانت min_level=0
    print("قريب جدًا")
```

**الحل:** تحقق صراحةً مما إذا كانت القيمة صفرًا
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"قريب جدًا؛ الحد الأدنى هو {min_level} نقطة")
```

**الخطأ 3: استخدام سعر الفتح بدلًا من السعر الحالي**
```python
# خطأ: تُحسب المسافة من السعر الحالي لا سعر الفتح
open_price = 1.08500
sl = open_price - (min_level * info.point)

# إذا تحرك السعر الحالي، فقد يخالف SL هذا الحد الأدنى
```

**الحل:** استخدم دائمًا سعر السوق الحالي
```python
# لمركز BUY (تحقق مقارنةً بـ BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# لمركز SELL (تحقق مقارنةً بـ ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## نصائح احترافية

**النصيحة 1: دالة مساعدة للتحقق من SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """تحقق من استيفاء SL/TP للحد الأدنى للمسافة."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # لا توجد قيود

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # تحقق من SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL قريب جدًا: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # تحقق من TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP قريب جدًا: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# طريقة الاستخدام
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**النصيحة 2: الضبط التلقائي إلى الحد الأدنى**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """تأكد من استيفاء SL/TP للحد الأدنى المطلوب."""
    min_level = await sugar.get_min_stop_level(symbol)

    # استخدم الأكبر بين المسافة المطلوبة والحد الأدنى
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"تم تعديل المسافة من {desired_points} إلى {actual_points} نقطة (الحد الأدنى لدى الوسيط)")

    return actual_points

# طريقة الاستخدام
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**النصيحة 3: دالة مساعدة لتحويل النقاط إلى سعر**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """احسب أسعار SL/TP مع ضمان الحد الأدنى للمسافة."""
    # اجلب الحد الأدنى واضبط المسافة
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # مركز SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# طريقة الاستخدام
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"الدخول: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 انظر أيضًا

- [get_symbol_info](get_symbol_info.md) - جلب معلمات الرمز بما فيها قيمة النقطة
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - فتح مركز BUY مع SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - تعديل SL/TP للمركز
