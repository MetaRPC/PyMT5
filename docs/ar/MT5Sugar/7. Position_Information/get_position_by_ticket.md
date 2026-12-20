# جلب مركز باستخدام رقم التذكرة (`get_position_by_ticket`)

> **طريقة Sugar:** تعيد مركزًا محددًا باستخدام رقم تذكرته.

**معلومات API:**

* **الطريقة:** `sugar.get_position_by_ticket(ticket)`
* **القيمة المعادة:** كائن المركز أو `None` إذا لم يُعثر عليه
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | نعم | - | رقم تذكرة المركز المطلوب العثور عليه |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `PositionInfo \| None` | كائن المركز إذا عُثر عليه، و`None` إذا لم يُعثر عليه |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تبحث عن المركز ذي رقم التذكرة المحدد
- تعيد معلومات المركز كاملة إذا عثرت عليه
- تعيد `None` إذا لم يُعثر على المركز
- تبحث ضمن جميع المراكز المفتوحة

**السلوكيات الأساسية:**

- تعيد None إذا لم يُعثر على المركز (ولا تطلق استثناءً)
- تبحث في المراكز المفتوحة فقط، لا المغلقة
- تعيد أول نتيجة مطابقة (أرقام التذاكر فريدة)
- تعيد كائن المركز كاملًا بجميع حقوله

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة Service.get_opened_orders()
2. تمر Sugar على عناصر القائمة position_infos
3. تقارن pos.ticket لكل مركز برقم التذكرة المطلوب
4. تعيد كائن المركز عند العثور على تطابق
5. تعيد None إذا لم تعثر على تطابق

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## متى تستخدمها

**استخدم `get_position_by_ticket()` في الحالات التالية:**

- تحتاج إلى تفاصيل مركز محدد
- لديك رقم تذكرة من عملية سابقة
- تريد التحقق مما إذا كان مركز محدد لا يزال مفتوحًا
- تريد مراقبة صفقة محددة

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى جميع المراكز (استخدم `get_open_positions()`)
- تريد التحقق من الوجود فقط (استخدم `has_open_position()`)
- تحتاج إلى المراكز حسب الرمز (استخدم `get_positions_by_symbol()`)

---

## 🔗 أمثلة

### المثال 1: التحقق من حالة المركز

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # افتح مركزًا
    ticket = await sugar.buy_market(volume=0.1)
    print(f"تم فتح المركز رقم #{ticket}")

    # لاحقًا: اجلب تفاصيل المركز
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"تم العثور على المركز:")
        print(f"  الرمز: {position.symbol}")
        print(f"  الحجم: {position.volume}")
        print(f"  الربح: ${position.profit:.2f}")
    else:
        print(f"لم يُعثر على المركز رقم #{ticket} (هل أُغلق بالفعل؟)")
```

### المثال 2: مراقبة المركز حتى بلوغ الهدف

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # افتح مركزًا
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"تجري مراقبة المركز رقم #{ticket} حتى بلوغ ربح ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("أُغلق المركز (تم بلوغ SL/TP أو أُغلق يدويًا)")
            break

        print(f"الربح الحالي: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("تم بلوغ الهدف، جارٍ إغلاق المركز")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### المثال 3: التحقق من عدة مراكز

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # افتح عدة مراكز
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # لاحقًا: تحقق مما إذا كانت جميع المراكز ما زالت مفتوحة
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"ما زال مفتوحًا: {len(still_open)}")
    print(f"مغلق: {len(closed)}")
```

---

## الأخطاء الشائعة

**الخطأ 1: عدم التحقق من None**
```python
# خطأ: يحدث استثناء إذا كان المركز مغلقًا
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError if None
```

**الحل:** تحقق دائمًا من None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("لم يُعثر على المركز")
```

**الخطأ 2: استخدام رقم تذكرة غير صحيح**
```python
# رقم تذكرة ناتج عن وضع أمر (أمر معلق)
order_ticket = await sugar.buy_limit(price=1.0840)

# خطأ: تذكرة الأمر المعلق لا تساوي تذكرة المركز
position = await sugar.get_position_by_ticket(order_ticket)
# تعيد None حتى يُنفذ الأمر
```

**الحل:** ميّز بين تذكرة الأمر وتذكرة المركز
```python
# عند تنفيذ الأمر المحدد، يتحول إلى مركز يحمل رقم التذكرة نفسه
order_ticket = await sugar.buy_limit(price=1.0840)

# انتظر تنفيذ الأمر...
# عندها يتحول إلى مركز
position = await sugar.get_position_by_ticket(order_ticket)
```

**الخطأ 3: تكرار الاستدعاءات ضمن حلقة سريعة جدًا**
```python
# غير فعّال: جلب جميع المراكز مرارًا
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # يجلب جميع المراكز في كل دورة
    await asyncio.sleep(0.1)  # 10 times per second!
```

**الحل:** استخدم فترة استقصاء مناسبة
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # مرة كل 5 ثوانٍ
```

---

## نصائح احترافية

**النصيحة 1: خزّن بيانات المركز مؤقتًا**

```python
# تجنب عمليات البحث المتكررة
position = await sugar.get_position_by_ticket(ticket)

if position:
    # استخدم البيانات المخزنة لعمليات متعددة
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: الحجم {volume} lots = ${profit:.2f}")
```

**النصيحة 2: تتبع المركز عبر العمليات**
```python
# افتح مركزًا وتتبعه
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# بعد مرور بعض الوقت
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"تحرك {pips_moved:.1f} نقطة من سعر الدخول")
```

**النصيحة 3: تحقق من عدة تذاكر دفعة واحدة**

```python
async def check_tickets(sugar, tickets):
    """تحقق من عدة تذاكر بكفاءة."""
    # اجلب جميع المراكز مرة واحدة
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # صفِّ النتائج في الذاكرة
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# طريقة الاستخدام
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"عُثر على {len(positions)} مركزًا من أصل {len(tickets)}")
```

---

## 📚 انظر أيضًا

- [get_open_positions](get_open_positions.md) - جلب جميع المراكز
- [get_positions_by_symbol](get_positions_by_symbol.md) - التصفية حسب الرمز
- [has_open_position](has_open_position.md) - التحقق من وجود مراكز
- [close_position](../6.%20Position_Management/close_position.md) - إغلاق المركز
