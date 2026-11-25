# جلب الربح التاريخي (`get_profit`)

> **طريقة Sugar:** تحسب إجمالي الربح أو الخسارة المحققة للفترة الزمنية المحددة.

**معلومات API:**

* **الطريقة:** `sugar.get_profit(period, from_date, to_date)`
* **القيمة المعادة:** إجمالي الربح بصيغة float
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | لا | `Period.TODAY` | تعداد الفترة الزمنية (TODAY وYESTERDAY وTHIS_WEEK وTHIS_MONTH وCUSTOM) |
| `from_date` | `Optional[date]` | لا | `None` | تاريخ البداية (مطلوب إذا كانت period=CUSTOM) |
| `to_date` | `Optional[date]` | لا | `None` | تاريخ النهاية (مطلوب إذا كانت period=CUSTOM) |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `float` | إجمالي الربح والخسارة المحققين بعملة الحساب (الموجب ربح، والسالب خسارة) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب المراكز المغلقة للفترة المحددة
- تجمع قيمة profit من جميع الصفقات
- تعيد إجمالي الربح والخسارة المحققين
- تعيد 0.0 إذا لم توجد صفقات

**السلوكيات الأساسية:**

- تشمل المراكز المغلقة فقط (الأرباح المحققة)
- تشمل الأرباح والخسائر معًا
- لا تطرح العمولة أو السواب (استخدم `get_daily_stats` لحساب الصافي)
- تعيد 0.0 إذا لم توجد صفقات (not None)

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة get_deals() لجلب المراكز
2. تجمع Sugar قيمة order.profit لجميع المراكز
3. تعيد المجموع الكلي

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- استدعاء get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## الطرق المختصرة

تستدعي جميع هذه الطرق `get_profit()` داخليًا مع فترات مختلفة:

```python
# ربح اليوم
profit = await sugar.get_profit_today()
# مكافئة لـ: await sugar.get_profit(Period.TODAY)

# ربح هذا الأسبوع (من الاثنين إلى اليوم)
profit = await sugar.get_profit_this_week()
# مكافئة لـ: await sugar.get_profit(Period.THIS_WEEK)

# ربح هذا الشهر
profit = await sugar.get_profit_this_month()
# مكافئة لـ: await sugar.get_profit(Period.THIS_MONTH)

# نطاق زمني مخصص
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## متى تستخدمها

**استخدم `get_profit()` في الحالات التالية:**

- تريد التحقق سريعًا من ربح فترة معينة
- تريد تتبع الأداء اليومي أو الأسبوعي أو الشهري
- تريد مقارنة الربحية بين الفترات
- تريد إعداد تقارير الأداء

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى تفاصيل الصفقات (استخدم `get_deals()`)
- تحتاج إلى تفصيل العمولة والسواب (استخدم `get_daily_stats()`)
- تحتاج إلى الربح العائم (استخدم `get_total_profit()`)

---

## 🔗 أمثلة

### المثال 1: أداء اليوم

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب ربح اليوم
    profit = await sugar.get_profit(Period.TODAY)
    # أو: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"ربح اليوم: ${profit:.2f}")
    elif profit < 0:
        print(f"خسارة اليوم: ${abs(profit):.2f}")
    else:
        print("نقطة التعادل أو لا توجد صفقات اليوم")

# الناتج:
# ربح اليوم: $125.50
```

### المثال 2: تتبع الأداء الأسبوعي

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب ربح هذا الأسبوع
    weekly = await sugar.get_profit_this_week()

    # اجلب الرصيد لحساب النسبة
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"أداء هذا الأسبوع:")
    print(f"  الربح: ${weekly:.2f}")
    print(f"  العائد: {weekly_pct:+.2f}%")
```

### المثال 3: مقارنة شهرية

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # قارن الأشهر الثلاثة الماضية
    months = [
        ("يناير", date(2024, 1, 1), date(2024, 1, 31)),
        ("فبراير", date(2024, 2, 1), date(2024, 2, 29)),
        ("مارس", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("الأداء الشهري:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# الناتج:
# الأداء الشهري:
#   يناير: $+250.30
#   فبراير: $-45.20
#   مارس: $+180.50
```

---

## الأخطاء الشائعة

**الخطأ 1: الخلط بين الربح المحقق والعائم**
```python
# get_profit() = الربح المحقق (المراكز المغلقة)
realized = await sugar.get_profit_today()

# get_total_profit() = الربح العائم (المراكز المفتوحة)
floating = await sugar.get_total_profit()

# الطريقتان مختلفتان!
print(f"المحقق: ${realized:.2f}")
print(f"العائم: ${floating:.2f}")
```

**الخطأ 2: توقع None بدلًا من 0**
```python
# تعيد 0.0 إذا لم توجد صفقات، وليس None
profit = await sugar.get_profit_today()

if profit:  # تُقيّم 0.0 على أنها False، لكنها قيمة صحيحة
    print("تحقق ربح أو خسارة")
```

**الحل:** قارن القيمة صراحةً
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"الربح: ${profit:.2f}")
elif profit < 0:
    print(f"الخسارة: ${abs(profit):.2f}")
else:
    print("لا توجد صفقات أو الحساب عند نقطة التعادل")
```

**الخطأ 3: عدم احتساب العمولة والسواب**
```python
# تجمع get_profit() قيمة order.profit فقط
# لا تطرح العمولة والسواب كلًا على حدة
profit = await sugar.get_profit_today()
# هذا هو الربح الإجمالي وليس الصافي
```

**الحل:** استخدم get_daily_stats للحصول على التفاصيل
```python
stats = await sugar.get_daily_stats()
print(f"الربح الإجمالي: ${stats.total_profit:.2f}")
print(f"العمولة: ${stats.total_commission:.2f}")
print(f"السواب: ${stats.total_swap:.2f}")
print(f"صافي الربح: ${stats.net_profit:.2f}")
```

---

## نصائح احترافية

**النصيحة 1: تحديد هدف ربح يومي**
```python
# عيّن هدف الربح اليومي
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"تم بلوغ الهدف: ${profit:.2f}")

    # أوقف التداول لهذا اليوم
    await sugar.close_all_positions()
```

**النصيحة 2: مقارنة اليوم بالأمس**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"اليوم: ${today:.2f}")
print(f"الأمس: ${yesterday:.2f}")
print(f"التغير: ${change:+.2f}")
```

**النصيحة 3: حساب الربح حسب يوم الأسبوع**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """احسب متوسط الربح لكل يوم من أيام الأسبوع."""
    from collections import defaultdict

    # اجلب بيانات الشهر الماضي
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=الاثنين، 6=الأحد
        by_weekday[weekday].append(deal.profit)

    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} متوسط")
```

---

## 📚 انظر أيضًا

- [get_deals](get_deals.md) - جلب الصفقات التاريخية (المراكز)
- [get_daily_stats](get_daily_stats.md) - إحصاءات يومية شاملة مع العمولة والسواب
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - الربح العائم (المراكز المفتوحة)
