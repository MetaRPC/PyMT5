# انتظار تحديث السعر (`wait_for_price`)

> **طريقة MT5Sugar:** تنتظر تحديثًا صالحًا للسعر مع مهلة قابلة للضبط.

**معلومات API:**

* **الطريقة:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **القيمة المُعادة:** dataclass من النوع `PriceInfo` عند وصول السعر
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 معلمات الإدخال

| المعلمة | النوع | مطلوب | الافتراضي | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | اسم الرمز (يُستخدم الرمز الافتراضي إذا لم تحدده) |
| `timeout` | `float` | No | `5.0` | أقصى مدة انتظار بالثواني |

---

## القيمة المُعادة

| الحقل | النوع | الوصف |
|-------|------|-------------|
| `symbol` | `str` | اسم الرمز |
| `bid` | `float` | سعر BID الحالي (sell price) |
| `ask` | `float` | سعر ASK الحالي (buy price) |
| `spread` | `float` | الفارق السعري الحالي (ask - bid) |
| `time` | `datetime` | الطابع الزمني للسعر |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تحاول جلب السعر ضمن المهلة المحددة
- تستخدم asyncio.timeout لتحديد مدة العملية
- ترفع TimeoutError إذا لم يصل السعر ضمن المهلة
- تعيد PriceInfo عند النجاح

**السلوكيات الرئيسية:**

- ترفع `ValueError` إذا لم تحدد رمزًا ولم تعيّن رمزًا افتراضيًا
- ترفع `TimeoutError` إذا انتهت المهلة قبل وصول السعر
- المهلة الافتراضية 5 ثوانٍ
- تستدعي `get_price_info()` داخليًا

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تُحيط Sugar استدعاء get_price_info() بسياق asyncio.timeout
2. تعيد PriceInfo إذا وصل السعر ضمن المهلة
3. ترفع TimeoutError برسالة توضيحية عند انتهاء المهلة
4. تمنع آلية المهلة الانتظار إلى أجل غير مسمى

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- الاستدعاء الداخلي لـ`get_price_info()`: `src/pymt5/mt5_sugar.py:530`

---

## متى تستخدمها

**استخدم `wait_for_price()` في الحالات التالية:**

- عند بدء التشغيل والحاجة إلى التأكد من الاتصال بالسوق
- للتحقق من وجود أسعار مباشرة للرمز
- عند الحاجة إلى سعر ضمن مهلة محددة
- لإنشاء خطوات بدء تشغيل موثوقة

**لا تستخدمها في الحالات التالية:**

- تعرف أن السوق مفتوح (استخدم `get_price_info()`)
- تحتاج إلى تحديثات متدفقة (استخدم تدفق أرباح الصفقات)
- المهلة غير مهمة (استخدم `get_price_info()`)

---

## 🔗 أمثلة

### المثال 1: بدء اتصال آمن

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # الانتظار حتى 10 ثوانٍ لوصول سعر صالح
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"تم التحقق من الاتصال! BID: {price.bid}")

    except TimeoutError as e:
        print(f"تعذر جلب السعر: {e}")
        await sugar.disconnect()
        return

    # متابعة منطق التداول
    await sugar.disconnect()
```

### المثال 2: التحقق من عدة رموز

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: سليم (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: لا تتوفر أسعار")

    await sugar.disconnect()
```

### المثال 3: إعادة المحاولة مع زيادة المهلة أُسّيًا

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"نجحت المحاولة رقم {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"المحاولة {attempt + 1} فشلت، جارٍ إعادة المحاولة...")
            timeout *= 2  # Exponential backoff

            if attempt == max_attempts - 1:
                print("فشلت جميع المحاولات")

    await sugar.disconnect()
```

---

## أخطاء شائعة

**الخطأ 1: المهلة قصيرة جدًا**
```python
# خطأ: Timeout too short for slow connections
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # قد يفشل رغم أن الاتصال سليم
    pass
```

**الحل:** استخدم مهلة مناسبة (من 5 إلى 10 ثوانٍ)
```python
# منح الشبكة والطرفية وقتًا كافيًا
price = await sugar.wait_for_price(timeout=10.0)
```

**الخطأ 2: الاستخدام أثناء إغلاق السوق**
```python
# السوق مغلق؛ ستنتهي المهلة دائمًا
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # هذا متوقع خلال عطلات نهاية الأسبوع والعطلات الرسمية
    pass
```

**الحل:** تحقق من ساعات السوق أولًا أو تعامل مع انتهاء المهلة بطريقة مناسبة
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("قد يكون السوق مغلقًا أو الرمز غير متاح")
```

**الخطأ 3: عدم معالجة TimeoutError**
```python
# خطأ: Unhandled exception crashes program
price = await sugar.wait_for_price(timeout=3.0)  # May raise!
```

**الحل:** Always wrap in try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # معالجة انتهاء المهلة بطريقة مناسبة
    logger.error(f"Price timeout: {e}")
```

---

## نصائح مفيدة

**النصيحة 1: التحقق من الاتصال بعد إنشائه**
```python
await sugar.quick_connect("YourBroker-Demo")

# التأكد من أن الاتصال يعمل بالكامل
try:
    await sugar.wait_for_price(timeout=10.0)
    print("الاتصال جاهز")
except TimeoutError:
    print("تم إنشاء الاتصال لكن لا توجد بيانات سوق")
```

**النصيحة 2: استخدامها لمعرفة ما إذا كان السوق مفتوحًا**
```python
# فحص سريع لتوفر السوق
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"السوق {'مفتوح' if market_open else 'مغلق'}")
```

**النصيحة 3: دمجها مع تحديد الرمز**
```python
# التأكد من تحديد الرمز ووصول الأسعار إليه
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# انتظار السعر للتأكد من نجاح التحديد
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"تم تحديد {symbol} واستقبال أسعاره")
except TimeoutError:
    print(f"فشل تحديد {symbol} أو لا تتوفر أسعار")
```

---

## 📚 انظر أيضًا

- [get_price_info](get_price_info.md) - جلب السعر دون مهلة انتظار
- [get_bid](get_bid.md) - جلب سعر BID فقط
- [get_ask](get_ask.md) - جلب سعر ASK فقط
- [get_spread](get_spread.md) - جلب الفارق السعري فقط
