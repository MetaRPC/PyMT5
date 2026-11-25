# جلب عدد منازل الرمز (`get_symbol_digits`)

> **طريقة Sugar:** تعيد عدد المنازل العشرية في سعر الرمز.

**معلومات API:**

* **الطريقة:** `sugar.get_symbol_digits(symbol)`
* **القيمة المعادة:** عدد المنازل بعد الفاصلة العشرية (عدد صحيح)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | عدد المنازل العشرية (مثل 5 لـ EURUSD و3 لـ USDJPY و2 لـ XAUUSD) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب دقة المنازل العشرية لأسعار الرمز
- ضرورية لتنسيق الأسعار
- تُستخدم في حسابات الأسعار
- تختلف قيمتها حسب الوسيط

**السلوكيات الأساسية:**

- غالبًا ما تحتوي أزواج الفوركس الرئيسية على 5 منازل (EURUSD: 1.08432)
- غالبًا ما تحتوي أزواج الين على 3 منازل (USDJPY: 149.385)
- غالبًا ما تحتوي المعادن على منزلتين (XAUUSD: 2043.50)
- ضرورية لعرض السعر على نحو صحيح
- تُستخدم في عمليات التقريب

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_symbol_digits()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar Service.get_symbol_integer() مع الخاصية SYMBOL_DIGITS
2. تمرر Service الطلب إلى Account.symbol_info_integer()
3. يرسل Account طلب gRPC مع تعداد الخاصية
4. تجلب المنصة عدد المنازل للرمز
5. تعيد عددًا صحيحًا (عدد المنازل العشرية)

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## متى تستخدمها

**استخدم `get_symbol_digits()` في الحالات التالية:**

- تريد تنسيق الأسعار للعرض
- تريد تقريب الأسعار إلى الدقة الصحيحة
- تريد حساب فروق الأسعار
- تريد تسجيل قيم الأسعار
- تريد إنشاء تحقق من الأسعار المُدخلة

**لا تستخدمها في الحالات التالية:**

- لديك SymbolInfo بالفعل (استخدم info.digits)
- تستخدم رموزًا ثابتة ومنازلها معروفة
- لا تحتاج إلى تنسيق دقيق
- تتعامل مع الأحجام لا الأسعار

---

## 🔗 أمثلة

### المثال 1: تنسيق الأسعار بشكل صحيح

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # اجلب عدد المنازل
        digits = await sugar.get_symbol_digits(symbol)

        # اجلب السعر الحالي
        bid = await sugar.get_bid(symbol)

        # نسّق السعر بالدقة الصحيحة
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} منازل)")

# الناتج:
# EURUSD: 1.08432 (5 منازل)
# USDJPY: 149.385 (3 منازل)
# XAUUSD: 2043.50 (منزلتان)
```

### المثال 2: تقريب السعر إلى الدقة الصحيحة

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # يحسب المستخدم سعرًا مخصصًا
    calculated_price = 1.084567890123  # عدد المنازل العشرية كبير جدًا

    # اجلب الدقة الصحيحة
    digits = await sugar.get_symbol_digits(symbol)

    # قرّب إلى الدقة الصحيحة
    valid_price = round(calculated_price, digits)

    print(f"المحسوب: {calculated_price}")
    print(f"بعد التقريب ({digits} منازل): {valid_price:.{digits}f}")

    # أصبح السعر صالحًا للاستخدام في الأمر
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# الناتج:
# المحسوب: 1.084567890123
# بعد التقريب (5 منازل): 1.08457
```

### المثال 3: حساب قيمة البيب

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # اجلب سعرين
    price1 = 1.08432
    price2 = 1.08567

    # اجلب عدد المنازل to determine pip size
    digits = await sugar.get_symbol_digits(symbol)

    # احسب الفرق
    diff = abs(price2 - price1)

    # حوّل الفرق إلى بيب حسب عدد المنازل
    if digits == 5 or digits == 3:
        # التسعير بخمس منازل: البيب الواحد = 10 نقاط
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # التسعير بأربع منازل: البيب الواحد = نقطة واحدة
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} منازل):")
    print(f"السعر 1: {price1:.{digits}f}")
    print(f"السعر 2: {price2:.{digits}f}")
    print(f"الفرق: {pips:.1f} بيب")

# الناتج:
# EURUSD (5 منازل):
# السعر 1: 1.08432
# السعر 2: 1.08567
# الفرق: 13.5 بيب
```

---

## الأخطاء الشائعة

**الخطأ 1: تثبيت عدد المنازل في الكود**
```python
# خطأ: قد يختلف عدد المنازل حسب الوسيط
price = 1.08432
formatted = f"{price:.5f}"  # يفترض وجود 5 منازل

# ينجح مع بعض الوسطاء وقد يفشل مع غيرهم
```

**الحل:** اجلب القيمة ديناميكيًا دائمًا
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**الخطأ 2: الخلط بين عدد المنازل وقيمة النقطة**
```python
# خطأ: digits لا تساوي قيمة point
digits = await sugar.get_symbol_digits("EURUSD")  # Returns 5

# هذه ليست قيمة point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**الحل:** استخدم SymbolInfo للحصول على قيمة النقطة
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**الخطأ 3: استخدام فاصل عشري غير صحيح**
```python
# قد تستخدم إعدادات اللغة في النظام الفاصلة
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # قد تعرض "1,08432" في بعض الإعدادات المحلية

# يتطلب MT5 نقطة لا فاصلة
```

**الحل:** استخدم النقطة كفاصل عشري
```python
# استخدم النقطة دائمًا مع MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# أو استخدم تنسيقًا صريحًا
formatted = "{:.{}f}".format(price, digits)
```

---

## نصائح احترافية

**النصيحة 1: دالة مساعدة لتنسيق السعر**
```python
async def format_price(sugar, symbol, price):
    """نسّق السعر بالدقة المناسبة للرمز."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# طريقة الاستخدام
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"سعر BID: {formatted}")
```

**النصيحة 2: التحقق من صحة السعر**
```python
async def validate_price_precision(sugar, symbol, price):
    """تحقق من أن السعر يستخدم الدقة المناسبة."""
    digits = await sugar.get_symbol_digits(symbol)

    # قرّب إلى الدقة الصحيحة
    rounded = round(price, digits)

    # تحقق مما إذا كانت القيمة قد تغيرت
    if rounded != price:
        print(f"تحذير: تم تقريب السعر {price} إلى {rounded:.{digits}f}")
        return rounded

    return price

# طريقة الاستخدام
price = 1.084567890  # عدد المنازل العشرية كبير جدًا
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**النصيحة 3: جدول أسعار لعدة رموز**
```python
async def price_table(sugar, symbols):
    """اعرض أسعارًا منسقة لعدة رموز."""
    print(f"{'الرمز':<10} {'BID':<12} {'ASK':<12} {'السبريد'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# طريقة الاستخدام
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# الناتج:
# الرمز     BID          ASK          السبريد
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 انظر أيضًا

- [get_symbol_info](get_symbol_info.md) - جلب معلومات الرمز كاملة (بما فيها عدد المنازل)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - جلب سعر BID الحالي
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - جلب سعر ASK الحالي
