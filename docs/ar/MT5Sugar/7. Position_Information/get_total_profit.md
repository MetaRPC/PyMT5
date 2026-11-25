# جلب إجمالي الربح العائم (`get_total_profit`)

> **طريقة Sugar:** تعيد إجمالي الربح أو الخسارة غير المحققة لجميع المراكز المفتوحة.

**معلومات API:**

* **الطريقة:** `sugar.get_total_profit()`
* **القيمة المعادة:** إجمالي الربح والخسارة العائمين بصيغة float
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_total_profit(self) -> float
```

---

## 🔽 معاملات الإدخال

None

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `float` | إجمالي الربح والخسارة العائمين بعملة الحساب (القيمة الموجبة ربح، والسالبة خسارة) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجمع الربح أو الخسارة من جميع المراكز المفتوحة
- تعيد إجمالي الربح والخسارة غير المحققين
- تعيد 0.0 إذا لم توجد مراكز
- تُحسب بعملة الحساب (USD وEUR وغيرهما)

**السلوكيات الأساسية:**

- تشمل جميع المراكز المفتوحة
- القيمة الموجبة تعني إجمالي الربح
- القيمة السالبة تعني إجمالي الخسارة
- تعيد 0.0 إذا لم توجد مراكز (not None)
- تعيد الربح والخسارة العائمين (غير المحققين) فقط

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة Service.get_opened_orders()
2. تمر Sugar على عناصر position_infos
3. تجمع قيمة pos.profit لكل مركز
4. تعيد المجموع الكلي

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## متى تستخدمها

**استخدم `get_total_profit()` في الحالات التالية:**

- تريد مراقبة الأداء الإجمالي للحساب
- تريد إدارة المخاطر (إغلاق الجميع إذا تجاوزت الخسارة حدًا معينًا)
- تريد تتبع الربح والخسارة يوميًا
- تريد تحديد حدود الربح والخسارة للحساب كله

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى ربح رمز محدد (استخدم `get_profit_by_symbol()`)
- تحتاج إلى الربح المحقق (استخدم طرق السجل)
- تحتاج إلى خاصية الربح العائم (استخدم `get_floating_profit()`)

---

## 🔗 أمثلة

### المثال 1: التحقق الأساسي من الربح والخسارة

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب إجمالي الربح
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"إجمالي الربح: ${total:.2f}")
    elif total < 0:
        print(f"إجمالي الخسارة: ${abs(total):.2f}")
    else:
        print("نقطة التعادل أو لا توجد مراكز")
```

### المثال 2: إغلاق جميع المراكز عند حد الخسارة

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Close all if loss exceeds $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"الربح والخسارة الحالية: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"تم بلوغ الحد الأقصى للخسارة (${total_profit:.2f})، جارٍ إغلاق جميع المراكز")
            closed = await sugar.close_all_positions()
            print(f"أُغلق {closed} مركزًا")
            break

        await asyncio.sleep(5)
```

### المثال 3: هدف الربح

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # افتح عدة مراكز
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"تجري المراقبة حتى بلوغ إجمالي الربح ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"تم بلوغ الهدف: ${total:.2f}")

            # أغلق جميع المراكز وثبّت الربح
            await sugar.close_all_positions()
            break

        print(f"الحالي: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## الأخطاء الشائعة

**الخطأ 1: الخلط بينها وبين خاصية floating_profit**
```python
# تؤدي الطريقتان الغرض نفسه بصياغة مختلفة
total1 = await sugar.get_total_profit()      # طريقة
total2 = await sugar.get_floating_profit()   # الطريقة أيضًا (Account_Properties)

# استخدم get_floating_profit() من مجموعة Account_Properties
```

**الخطأ 2: توقع None بدلًا من 0**
```python
# تعيد 0.0 إذا لم توجد مراكز، وليس None
profit = await sugar.get_total_profit()

if profit:  # تُقيّم 0.0 على أنها False، لكنها قيمة صحيحة
    print("يوجد ربح أو خسارة")
```

**الحل:** قارن القيمة صراحةً
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"الربح والخسارة: ${profit:.2f}")
else:
    print("لا يوجد ربح أو خسارة أو لا توجد مراكز")
```

**الخطأ 3: استخدام الطريقة للحصول على الربح المحقق**
```python
# خطأ: تعرض get_total_profit() المراكز المفتوحة فقط
# لا يشمل ربح المراكز المغلقة
profit = await sugar.get_total_profit()
# هذا هو الربح العائم (غير المحقق) فقط
```

**الحل:** استخدم طرق السجل للحصول على الربح المحقق
```python
# الربح العائم (المراكز المفتوحة)
floating = await sugar.get_total_profit()

# الربح المحقق (المراكز المغلقة اليوم)
# realized = await sugar.get_profit_today()

print(f"العائم: ${floating:.2f}")
# print(f"المحقق: ${realized:.2f}")
```

---

## نصائح احترافية

**النصيحة 1: احسب نسبة الربح**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"الربح والخسارة العائمان: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**النصيحة 2: قارن الربح بالهامش المستخدم**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"العائد على الهامش: {return_on_margin:+.2f}%")
```

**النصيحة 3: سجّل تغيرات الربح**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # سجّل التغير إذا بلغ دولارًا واحدًا أو أكثر
            print(f"تغير الربح والخسارة: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 انظر أيضًا

- [get_profit_by_symbol](get_profit_by_symbol.md) - الربح لرمز محدد
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - مكافئة لـ get_total_profit
- [get_open_positions](get_open_positions.md) - جلب جميع المراكز
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - إغلاق جميع المراكز
