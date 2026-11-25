# اختبار اتصال خادم MT5 (`ping`)

> **طريقة MT5Sugar:** تختبر استجابة الخادم باستخدام طلب خفيف.

**معلومات API:**

* **الطريقة:** `sugar.ping(timeout: float = 5.0)`
* **القيمة المُعادة:** `True` إذا استجاب الخادم و`False` خلاف ذلك
* **الطبقة:** عالية (MT5Sugar)

---

## توقيع الطريقة

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 معلمات الإدخال

| المعلمة | النوع | مطلوب | الافتراضي | الوصف |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | لا | `5.0` | مهلة اختبار ping بالثواني |

---

## القيمة المُعادة

| النوع | الوصف |
|------|-------------|
| `bool` | `True` إذا استجاب الخادم ضمن المهلة، و`False` خلاف ذلك |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- ترسل طلبًا خفيفًا إلى خادم MT5
- تنتظر وصول الاستجابة ضمن المهلة المحددة
- تختبر حالة الخادم الفعلية، وليس حالة القناة فقط
- القيمة المُعادة False عند انتهاء المهلة أو وقوع أي خطأ

**السلوكيات الرئيسية:**

- تستخدم get_symbols_total() كطلب ping
- الافتراضي مهلة قدرها 5 ثوانٍ
- تعالج TimeoutError وجميع الاستثناءات
- لا تغيّر أي حالة

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.ping()
    ↓ wraps with asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ calls
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تُحيط Sugar الطلب بسياق asyncio.timeout
2. تستدعي Service.get_symbols_total() مع selected_only=True
3. تمرر Service الطلب إلى Account.symbols_total()
4. يرسل Account طلب gRPC إلى الطرفية
5. تعيد True إذا وصلت الاستجابة ضمن المهلة
6. تعيد False عند انتهاء المهلة أو وقوع استثناء

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## متى تستخدمها

**استخدم `ping()` في الحالات التالية:**

- اختبار استجابة الخادم فعليًا
- التحقق من الاتصال بعد انتهاء المهلة
- فحوصات الصحة في أنظمة المراقبة
- قبل العمليات المهمة

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى حالة القناة فقط (استخدم `is_connected()`)
- تنفذ عمليات فعلية (لا حاجة إلى ping قبلها)
- تجري فحوصات متكررة جدًا (لأن ذلك يضيف عبئًا زائدًا)

---

## 🔗 أمثلة

### مثال 1: اختبار استجابة الخادم الأساسي

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اختبر استجابة الخادم
    responsive = await sugar.ping()

    if responsive:
        print("الخادم يستجيب")
    else:
        print("الخادم لا يستجيب")

# الناتج:
# الخادم يستجيب
```

### مثال 2: اختبار ping بمهلة مخصصة

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اختبار ping سريع بمهلة ثانيتين
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("استجاب الخادم خلال ثانيتين")
    else:
        print("الخادم بطيء أو لا يستجيب")
```

### مثال 3: مراقبة صحة الاتصال

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # تحقق من القناة والخادم معًا
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("حالة الاتصال: سليمة")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"حالة الاتصال: فشل ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("جارٍ إعادة الاتصال...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## أخطاء شائعة

**الخطأ 1: استخدام ping قبل كل عملية**
```python
# سيئ: اختبار ping قبل كل عملية
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # هذا يضيف عبئًا زائدًا!
```

**الحل:** اختبر ping دوريًا، وليس قبل كل عملية
```python
# اختبر ping مرة واحدة عند البدء
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# ثم نفّذ العمليات دون تكرار ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**الخطأ 2: ضبط مهلة قصيرة جدًا**
```python
# خطأ: مهلة 0.1 ثانية قصيرة جدًا
responsive = await sugar.ping(timeout=0.1)
# قد يفشل الاختبار حتى مع اتصال جيد
```

**الحل:** استخدم مهلة معقولة (من ثانيتين إلى 5 ثوانٍ)
```python
# امنح الشبكة وقتًا كافيًا للذهاب والإياب
responsive = await sugar.ping(timeout=3.0)
```

**الخطأ 3: عدم التعامل مع النتيجة False**
```python
# لا يوجد إجراء عند فشل ping
if not await sugar.ping():
    pass  # ما الخطوة التالية؟
```

**الحل:** نفّذ منطقًا للتعافي
```python
if not await sugar.ping():
    print("فشل ping، جارٍ محاولة إعادة الاتصال")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"فشلت إعادة الاتصال: {e}")
```

---

## نصائح مفيدة

**النصيحة 1: دمجها مع is_connected لإجراء فحص كامل**

```python
# فحص اتصال كامل
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # فحص سريع للقناة
    server_ok = await sugar.ping()     # اختبار الخادم فعليًا

    return channel_ok and server_ok

# استخدمها قبل العمليات المهمة
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**النصيحة 2: استخدام مهلات متدرجة**
```python
# جرّب ping سريعًا أولًا، ثم زد المهلة
async def smart_ping(sugar):
    # محاولة سريعة (ثانية واحدة)
    if await sugar.ping(timeout=1.0):
        return True

    # محاولة أطول (5 ثوانٍ)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**النصيحة 3: تسجيل زمن استجابة ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: انتهت المهلة")

    return responsive
```

---

## 📚 انظر أيضًا

- [is_connected](is_connected.md) - تحقق من حالة القناة
- [quick_connect](quick_connect.md) - الاتصال بمجموعة MT5
