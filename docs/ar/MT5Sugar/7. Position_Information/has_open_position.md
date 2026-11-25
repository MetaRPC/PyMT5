# التحقق من وجود مراكز (`has_open_position`)

> **طريقة Sugar:** تتحقق سريعًا مما إذا كانت هناك مراكز مفتوحة، مع إمكانية التصفية حسب الرمز.

**معلومات API:**

* **الطريقة:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **القيمة المعادة:** `True` إذا وُجدت مراكز، و`False` خلاف ذلك
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | لا | `None` | التصفية حسب الرمز (`None` = التحقق من أي رمز) |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `bool` | `True` إذا وُجدت مراكز مطابقة للتصفية، و`False` خلاف ذلك |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تتحقق من وجود مراكز مفتوحة
- يمكنها التصفية حسب الرمز
- تعيد قيمة منطقية (`True` أو `False`)
- تتحقق بكفاءة من دون جلب التفاصيل كاملة

**السلوكيات الأساسية:**

- من دون تحديد رمز: تتحقق من وجود أي مركز مفتوح
- عند تحديد رمز: تتحقق من مراكز ذلك الرمز فقط
- مطابقة الرمز حساسة لحالة الأحرف
- تعيد False إذا لم توجد مراكز

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة Service.get_opened_orders()
2. إذا لم يُحدد رمز، تتحقق مما إذا كان طول position_infos أكبر من 0
3. إذا تم تحديد رمز، تتحقق من وجود مركز يطابقه
4. تعيد True إذا عثرت على مركز، وإلا تعيد False

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## متى تستخدمها

**استخدم `has_open_position()` في الحالات التالية:**

- تريد التحقق سريعًا من وجود مراكز قبل تنفيذ العمليات
- تريد التأكد من عدم وجود مراكز قبل إجراء ما
- تريد تنفيذ منطق شرطي بناءً على المراكز
- تريد إجراء فحوصات تمهيدية

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى عدد المراكز (استخدم `count_open_positions()`)
- تحتاج إلى تفاصيل المراكز (استخدم `get_open_positions()`)
- تحتاج إلى مركز محدد (استخدم `get_position_by_ticket()`)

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

    # افتح مركزًا فقط إذا لم توجد مراكز
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"تم فتح المركز رقم #{ticket}")
    else:
        print("توجد مراكز مفتوحة بالفعل، سيتم تخطي العملية")
```

### المثال 2: التحقق من رمز محدد

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # تحقق من رمز محدد
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"مراكز EURUSD: {'نعم' if has_eurusd else 'لا'}")
    print(f"مراكز GBPUSD: {'نعم' if has_gbpusd else 'لا'}")

    # افتح مركزًا فقط إذا لم توجد مراكز EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### المثال 3: الانتظار حتى إغلاق جميع المراكز

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # أغلق جميع المراكز
    await sugar.close_all_positions()

    print("جارٍ انتظار إغلاق جميع المراكز...")

    # انتظر حتى لا تبقى أي مراكز
    while await sugar.has_open_position():
        print("ما زالت هناك مراكز مفتوحة...")
        await asyncio.sleep(2)

    print("أُغلقت جميع المراكز")
```

---

## الأخطاء الشائعة

**الخطأ 1: حساسية حالة الأحرف في الرمز**
```python
# خطأ: حالة الأحرف في الرمز مهمة
has_pos = await sugar.has_open_position("eurusd")
# تعيد False إذا كان الرمز في المراكز هو "EURUSD"
```

**الحل:** استخدم الرموز بأحرف كبيرة
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**الخطأ 2: الخلط بينها وبين العدد**
```python
# تعيد has_open_position قيمة منطقية لا عددًا
if await sugar.has_open_position():
    # لا تعرف عدد المراكز
    pass
```

**الحل:** استخدم طريقة العدد إذا احتجت إلى معرفة عدد المراكز
```python
count = await sugar.count_open_positions()
print(f"يوجد {count} مركزًا")
```

**الخطأ 3: عدم انتظار النتيجة (الطريقة غير متزامنة)**
```python
# خطأ: نسيان await
if sugar.has_open_position():  # await مفقود
    pass
```

**الحل:** استخدم await دائمًا مع الطرق غير المتزامنة
```python
if await sugar.has_open_position():
    pass
```

---

## نصائح احترافية

**النصيحة 1: نمط التحقق السريع قبل التنفيذ**
```python
# نمط شائع: تحقق قبل تنفيذ الإجراء
if await sugar.has_open_position("EURUSD"):
    print("يجري التداول على EURUSD بالفعل")
else:
    # أصبح فتح مركز جديد آمنًا
    await sugar.buy_market("EURUSD", volume=0.1)
```

**النصيحة 2: التحقق من عدة رموز**
```python
# تحقق من عدة رموز بكفاءة
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: يوجد تداول")
    else:
        print(f"{symbol}: لا توجد مراكز")
```

**النصيحة 3: استخدم الطريقة ضمن تأكيد**
```python
# تأكد من عدم وجود مراكز قبل الاختبار
assert not await sugar.has_open_position(), "Must start with no positions"

# نفّذ منطق الاختبار
ticket = await sugar.buy_market(volume=0.01)

# تحقق من فتح المركز
assert await sugar.has_open_position(), "يجب أن يكون المركز مفتوحًا"
```

---

## 📚 انظر أيضًا

- [count_open_positions](count_open_positions.md) - حساب عدد المراكز
- [get_open_positions](get_open_positions.md) - جلب جميع المراكز
- [get_positions_by_symbol](get_positions_by_symbol.md) - جلب مراكز الرمز
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - إغلاق جميع المراكز
