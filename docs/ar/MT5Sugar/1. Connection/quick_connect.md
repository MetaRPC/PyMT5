# الاتصال السريع بمجموعة MT5 (`quick_connect`)

> **طريقة MT5Sugar:** أسهل طريقة للاتصال بخادم MT5 باستخدام اسم المجموعة.

**معلومات API:**

* **الطريقة:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **القيمة المُعادة:** لا تعيد قيمة (ترفع استثناءً عند الفشل)
* **الطبقة:** عالية (MT5Sugar)

---

## توقيع الطريقة

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 معلمات الإدخال

| المعلمة | النوع | مطلوب | الافتراضي | الوصف |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | نعم | - | معرّف مجموعة MT5 (مثل "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | لا | `30` | عدد الثواني لانتظار جاهزية الطرفية |
| `**kwargs` | - | لا | - | محجوزة لخيارات اتصال متوافقة مع الإصدارات المستقبلية |

---

## القيمة المُعادة

| النوع | الوصف |
|------|-------------|
| `None` | لا تعيد شيئًا عند النجاح، وترفع استثناءً عند الفشل |

**الاستثناءات:**

- `RuntimeError` إذا تعذّر الوصول إلى بيانات الاعتماد في MT5Account
- `Exception` إذا فشل الاتصال بالمجموعة

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تتصل بخادم MT5 باستخدام اسم المجموعة
- تستخدم بيانات الاعتماد من MT5Account
- تتحقق من الاتصال بالطرفية
- تنتظر حتى 30 ثانية إلى أن تصبح الطرفية جاهزة
- تحدّث GUID الجلسة من الخادم

**السلوكيات الرئيسية:**

- أبسط طريقة للاتصال (تحتاج إلى اسم المجموعة فقط)
- تستخدم connect_by_server_name داخليًا
- تنتظر حتى تصبح الطرفية جاهزة أو تنتهي المهلة
- مناسبة لإعادة الاتصال أو التبديل بين الحسابات

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.quick_connect()
    ↓ validates credentials
    ↓ calls
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ waits for terminal ready (30s timeout)
    ↓ updates session GUID
```

**تسلسل الاستدعاءات:**

1. تصل Sugar إلى MT5Account الأساسي
2. تتحقق من وجود خصيصتي user وpassword
3. تستدعي Account.connect_by_server_name() مع اسم المجموعة
4. يرسل Account طلب gRPC من النوع ConnectEx إلى الطرفية
5. تتحقق الطرفية من بيانات الاعتماد وتنشئ الاتصال
6. تنتظر terminal_is_alive بمهلة قدرها 30 ثانية
7. تحدّث GUID الجلسة استنادًا إلى استجابة الخادم
8. القيمة المُعادة عند النجاح، أو ترفع استثناءً عند الفشل

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## متى تستخدمها

**استخدم `quick_connect()` في الحالات التالية:**

- الاتصال الأول بخادم MT5
- إعادة الاتصال بعد انقطاعه
- التبديل بين مجموعات الحساب التجريبي والحقيقي
- إنشاء اتصال بسيط دون إعدادات معقدة

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى معلمات اتصال مخصصة
- لا تعرف اسم المجموعة
- تريد اتصالًا غير حاجب

---

## 🔗 أمثلة

### مثال 1: اتصال أساسي

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # أنشئ account باستخدام بيانات الاعتماد
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # اتصل بمجموعة FxPro التجريبية
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("تم الاتصال بنجاح")

    # تحقق من الاتصال
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"الرصيد: ${balance}")
```

### مثال 2: الاتصال بمهلة مخصصة

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # الانتظار حتى 60 ثانية إلى أن تصبح الطرفية جاهزة
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("تم الاتصال")
```

### مثال 3: إعادة الاتصال تلقائيًا عند الفشل

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"محاولة الاتصال {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("تم الاتصال بنجاح")
            break

        except Exception as e:
            print(f"المحاولة {attempt} فشلت: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 ثوانٍ
                print(f"إعادة المحاولة بعد {wait_time} ثوانٍ...")
                await asyncio.sleep(wait_time)
            else:
                print("فشلت جميع محاولات الاتصال")
                raise

    # التحقق من الاتصال
    if await sugar.ping():
        print("الخادم يستجيب")
```

---

## أخطاء شائعة

**الخطأ 1: اسم المجموعة غير صحيح**
```python
# خطأ: اسم المجموعة غير موجود أو يحتوي على خطأ إملائي
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # شرطة غير صحيحة
except Exception as e:
    print(e)  # Connection فشلت
```

**الحل:** استخدم اسم المجموعة كما يورده الوسيط تمامًا
```python
# احصل على اسم المجموعة من وثائق الوسيط
await sugar.quick_connect("FxPro-MT5 Demo")  # الصحيح
```

**الخطأ 2: بيانات الاعتماد غير محددة**
```python
# خطأ: تم إنشاء MT5Account دون بيانات اعتماد
account = MT5Account(id_=uuid4())  # لا يوجد user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "تعذّر الاتصال: بيانات الاعتماد غير متاحة"
```

**الحل:** استخدم `create()` دائمًا مع بيانات الاعتماد
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**الخطأ 3: عدم معالجة فشل الاتصال**

```python
# لا توجد معالجة للأخطاء
await sugar.quick_connect("FxPro-MT5 Demo")
# إذا فشل الاتصال فسيتوقف البرنامج
```

**الحل:** أحط الاستدعاء بكتلة `try-except`
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("تم الاتصال")
except Exception as e:
    print(f"فشل الاتصال: {e}")
    # عالج الخطأ بطريقة مناسبة
```

---

## نصائح مفيدة

**النصيحة 1: تخزين اسم المجموعة في ملف الإعدادات**
```python
# ملف config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# ملف main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**النصيحة 2: التحقق من الاتصال بعد إنشائه**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# التحقق من القناة والخادم معًا
assert sugar.is_connected(), "Channel غير متصل"
assert await sugar.ping(), "الخادم لا يستجيب"

print("اكتمل الاتصال وتم التحقق منه")
```

**النصيحة 3: التبديل بين الحساب التجريبي والحقيقي**
```python
# اتصل بالحساب التجريبي
await sugar.quick_connect("FxPro-MT5 Demo")
print("التداول على الحساب التجريبي")

# لاحقًا: انتقل إلى الحساب الحقيقي (إذا كنت تستخدم حسابًا مختلفًا)
# ملاحظة: يجب إنشاء MT5Account جديد ببيانات اعتماد الحساب الحقيقي
# تستخدم quick_connect() بيانات الاعتماد الحالية
```

**النصيحة 4: استخدم السياق لإجراء التنظيف تلقائيًا**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # نفّذ عمليات التداول
        balance = await sugar.get_balance()
        print(f"الرصيد: ${balance}")

    finally:
        # نفّذ التنظيف عند الحاجة
        print("انتهت الجلسة")
```

---

## 📚 انظر أيضًا

- [is_connected](is_connected.md) - التحقق من حالة الاتصال
- [ping](ping.md) - اختبار استجابة الخادم
