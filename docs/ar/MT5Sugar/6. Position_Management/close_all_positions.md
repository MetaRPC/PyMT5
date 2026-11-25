# إغلاق جميع المراكز (`close_all_positions`)

> **طريقة Sugar:** تغلق جميع المراكز المفتوحة، مع إمكانية التصفية حسب الرمز.

**معلومات API:**

* **الطريقة:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **القيمة المعادة:** عدد المراكز التي أُغلقت (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | لا | `None` | عند تحديده، تُغلق المراكز الخاصة بهذا الرمز فقط |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `int` | عدد المراكز التي أُغلقت بنجاح |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب جميع المراكز المفتوحة من المنصة
- تغلق المراكز واحدًا تلو الآخر
- يمكنها التصفية حسب الرمز
- تواصل الإغلاق حتى إذا فشل إغلاق بعض المراكز

**السلوكيات الأساسية:**

- تعيد عدد المراكز التي أُغلقت بنجاح
- تصفي النتائج حسب الرمز إذا تم تحديده
- تتابع عند فشل إغلاق مركز منفرد (ويُسجَّل الخطأ)
- تعمل بأمان إذا كانت قائمة المراكز فارغة (وتعيد 0)

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة `Service.get_opened_orders()` لجلب جميع المراكز
2. تمر Sugar على عناصر القائمة `position_infos`
3. إذا تم تحديد رمز للتصفية، تتجاوز المراكز التي لا تطابقه
4. تستدعي `close_position()` داخليًا لكل مركز
5. تحصي عمليات الإغلاق الناجحة (أي التي أعادت فيها `close_position()` القيمة `True`)
6. تتابع حتى إذا فشل إغلاق بعض المراكز (مع تسجيل الخطأ)
7. تعيد العدد الإجمالي للمراكز التي أُغلقت بنجاح

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- الإغلاق الداخلي: `src/pymt5/mt5_sugar.py:1141`

---

## متى تستخدمها

**استخدم `close_all_positions()` في الحالات التالية:**

- إغلاق المراكز في نهاية يوم أو جلسة التداول
- الخروج من جميع المراكز في حالات الطوارئ
- إعادة ضبط الاستراتيجية أو تشغيلها من جديد
- إدارة المخاطر على مستوى الحساب

**لا تستخدمها في الحالات التالية:**

- إذا أردت إغلاق مركز محدد (استخدم `close_position()`)
- إذا احتجت إلى إغلاق جزئي (استخدم `close_position_partial()`)
- إذا أردت إبقاء بعض المراكز مفتوحة

---

## 🔗 أمثلة

### المثال 1: إغلاق جميع المراكز (من دون تصفية)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح عدة مراكز
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"تم فتح المراكز: #{ticket1}, #{ticket2}, #{ticket3}")

    # أغلق جميع المراكز
    closed_count = await sugar.close_all_positions()

    print(f"تم إغلاق {closed_count} مركزًا")

# الناتج:
# تم فتح المراكز: #123456, #123457, #123458
# تم إغلاق 3 مراكز
```

### المثال 2: إغلاق مراكز رمز محدد

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مراكز على رموز مختلفة
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # أغلق مراكز EURUSD فقط
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"تم إغلاق {eurusd_closed} مركزًا على EURUSD")
    print("ما زال مركز GBPUSD مفتوحًا")

# الناتج:
# تم إغلاق مركزين على EURUSD
# ما زال مركز GBPUSD مفتوحًا
```

### المثال 3: إغلاق المراكز في نهاية اليوم

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # منطق التداول خلال اليوم...
    # (فتح المراكز ومراقبتها، وغير ذلك)

    # عند الساعة الخامسة مساءً، أغلق جميع المراكز
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("نهاية اليوم - جارٍ إغلاق جميع المراكز")

            closed_count = await sugar.close_all_positions()
            print(f"تم إغلاق {closed_count} مركزًا")

            # اعرض الرصيد النهائي
            balance = await sugar.get_balance()
            print(f"الرصيد النهائي: ${balance}")

            break

        await asyncio.sleep(60)  # تحقق كل دقيقة
```

---

## الأخطاء الشائعة

**الخطأ 1: توقع إغلاق جميع المراكز بنجاح**
```python
# قد يفشل إغلاق بعض المراكز
closed = await sugar.close_all_positions()

# إذا كان لديك 5 مراكز، فقد يكون عدد المراكز المغلقة 4 أو 3
# (قد يفشل بعضها بسبب ظروف السوق أو غير ذلك)
```

**الحل:** افحص القيمة المعادة وتحقق من النتيجة
```python
# احصل على العدد قبل الإغلاق
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# أغلقها جميعًا
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"تحذير: أُغلق {closed_count} فقط من أصل {initial_count}")
    # أعد المحاولة أو تحقق من السبب
```

**الخطأ 2: الخلط بين المراكز وأوامر التداول المعلقة**
```python
# تغلق close_all_positions() المراكز فقط، ولا تغلق الأوامر المعلقة
await sugar.buy_limit(price=1.0840)  # Pending order
await sugar.buy_market()              # Open position

closed = await sugar.close_all_positions()  # Only closes position
# ما زال الأمر المعلق نشطًا!
```

**الحل:** ألغِ الأوامر المعلقة على نحو منفصل
```python
# أغلق المراكز
await sugar.close_all_positions()

# ملاحظة: تغلق close_all_positions() المراكز المفتوحة فقط؛ أما الأوامر المعلقة
# فلا تتأثر ويجب إلغاؤها من خلال طبقة الخدمة أو الحساب.
```

**الخطأ 3: عدم التعامل مع حالات الفشل الجزئي**
```python
# قد لا تلاحظ فشل إغلاق مركز واحد من أصل خمسة
closed = await sugar.close_all_positions()
# تتابع الطريقة بصمت وتعيد 4 بدلًا من 5
```

**الحل:** سجّل النتائج وتحقق منها
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"تعذر إغلاق {initial - closed} مركزًا")

    # تحقق من المراكز التي ما زالت مفتوحة
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"ما زال المركز رقم #{pos.ticket} مفتوحًا")
```

---

## نصائح احترافية

**النصيحة 1: احسب إجمالي الربح قبل الإغلاق**
```python
# افحص إجمالي الربح أو الخسارة قبل إغلاق جميع المراكز
total_profit = await sugar.get_floating_profit()

print(f"إجمالي الربح والخسارة: ${total_profit:.2f}")

# أغلق جميع المراكز
closed = await sugar.close_all_positions()

print(f"أُغلق {closed} مركزًا؛ الربح والخسارة ${total_profit:.2f}")
```

**النصيحة 2: أغلق المراكز بالتتابع حسب الرمز**
```python
# أغلق المراكز حسب الرمز لمزيد من التحكم
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: أُغلق {count} مركزًا")
    total_closed += count

print(f"إجمالي المراكز المغلقة: {total_closed}")
```

**النصيحة 3: أعد المحاولة عند الفشل الجزئي**
```python
# أعد محاولة إغلاق المراكز المتبقية
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("تم إغلاق جميع المراكز")
        break

    print(f"المحاولة {attempt + 1}: جارٍ إغلاق {remaining} مركزًا")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("تم إغلاق جميع المراكز")
        break

    await asyncio.sleep(2)  # انتظر قبل إعادة المحاولة
```

---

## 📚 انظر أيضًا

- [close_position](close_position.md) - إغلاق مركز محدد باستخدام رقم التذكرة
- [close_position_partial](close_position_partial.md) - إغلاق جزء من المركز
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - الحصول على إجمالي الربح العائم غير المحقق
