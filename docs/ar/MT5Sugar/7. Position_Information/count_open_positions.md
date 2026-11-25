# حساب عدد المراكز المفتوحة (`count_open_positions`)

> **طريقة Sugar:** تعيد عدد المراكز المفتوحة، مع إمكانية التصفية حسب الرمز.

**معلومات API:**

* **الطريقة:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **القيمة المعادة:** عدد المراكز بصيغة عدد صحيح
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | لا | `None` | التصفية حسب الرمز (`None` = حساب جميع المراكز) |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `int` | عدد المراكز المفتوحة (0 إذا لم توجد مراكز) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تحسب عدد المراكز المفتوحة
- يمكنها التصفية حسب الرمز
- تعيد العدد بصيغة عدد صحيح
- تعيد 0 إذا لم توجد مراكز

**السلوكيات الأساسية:**

- من دون تحديد رمز: تحسب جميع المراكز
- عند تحديد رمز: تحسب مراكز ذلك الرمز فقط
- مطابقة الرمز حساسة لحالة الأحرف
- تعيد دائمًا عددًا صحيحًا (ولا تعيد None مطلقًا)

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة Service.get_opened_orders()
2. إذا لم يُحدد رمز، تعيد len(position_infos)
3. إذا تم تحديد رمز، تحسب المراكز المطابقة
4. تعيد العدد كعدد صحيح

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## متى تستخدمها

**استخدم `count_open_positions()` في الحالات التالية:**

- تحتاج إلى معرفة عدد المراكز
- تريد تحديد الحد الأقصى لعدد المراكز
- تريد مراقبة عدد المراكز
- تريد إعداد الإحصاءات والتقارير

**لا تستخدمها في الحالات التالية:**

- تريد التحقق من وجود مركز فقط (استخدم `has_open_position()`)
- تحتاج إلى تفاصيل المراكز (استخدم `get_open_positions()`)
- تحتاج إلى مركز محدد (استخدم `get_position_by_ticket()`)

---

## 🔗 أمثلة

### المثال 1: حساب عدد المراكز

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # احسب عدد جميع المراكز
    total = await sugar.count_open_positions()
    print(f"إجمالي المراكز المفتوحة: {total}")

    # احسب العدد حسب الرمز
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### المثال 2: فرض حد أقصى لعدد المراكز

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # تحقق قبل فتح مركز جديد
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"تم فتح المركز رقم #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"تم بلوغ الحد الأقصى لعدد المراكز ({max_positions})")
```

### المثال 3: حدود خاصة بكل رمز

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # احسب عدد مراكز EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"تم فتح مركز {symbol} ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"تم بلوغ الحد الأقصى لمراكز {symbol}")
```

---

## الأخطاء الشائعة

**الخطأ 1: حساسية حالة الأحرف في الرمز**
```python
# خطأ: حالة الأحرف في الرمز مهمة
count = await sugar.count_open_positions("eurusd")
# تعيد 0 إذا كانت الرموز في المراكز هي "EURUSD"
```

**الحل:** استخدم الرموز بأحرف كبيرة
```python
count = await sugar.count_open_positions("EURUSD")
```

**الخطأ 2: توقع None بدلًا من 0**
```python
# تعيد count_open_positions القيمة 0 وليس None
count = await sugar.count_open_positions()

if count:  # هذا يعمل (لأن 0 تُقيّم على أنها False)
    print("توجد مراكز")
```

**الحل:** قارن القيمة صراحةً أو استخدم تقييم القيمة المنطقية
```python
# كلا الأسلوبين صحيح
if count > 0:
    print("توجد مراكز")

if count:
    print("توجد مراكز")
```

**الخطأ 3: عدم تخزين العدد مؤقتًا**
```python
# غير فعّال: إعادة الحساب في كل دورة
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # تجلب جميع المراكز في كل دورة
        pass
```

**الحل:** خزّن العدد مؤقتًا إذا كنت ستتحقق منه عدة مرات
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # استخدم القيمة المخزنة مؤقتًا
        pass
```

---

## نصائح احترافية

**النصيحة 1: التحقق من السعة المتبقية للمراكز**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """احسب عدد المراكز الإضافية التي يمكن فتحها."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# طريقة الاستخدام
remaining = await get_remaining_capacity(sugar)
print(f"يمكن فتح {remaining} مركزًا إضافيًا")
```

**النصيحة 2: تحليل توزيع المراكز حسب الرمز**
```python
# حلّل توزيع المراكز على الرموز المختلفة
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: عدد المراكز {count}")
```

**النصيحة 3: انتظر حتى يبلغ العدد القيمة المستهدفة**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """انتظر حتى يصل عدد المراكز إلى العدد المتوقع."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"بلغ العدد {current} من المراكز")
            break

        print(f"جارٍ الانتظار... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 انظر أيضًا

- [has_open_position](has_open_position.md) - التحقق من وجود مراكز
- [get_open_positions](get_open_positions.md) - جلب جميع المراكز
- [get_positions_by_symbol](get_positions_by_symbol.md) - جلب مراكز رمز معين
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - إغلاق جميع المراكز
