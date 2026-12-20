# جلب الإحصاءات اليومية (`get_daily_stats`)

> **طريقة Sugar:** تعيد إحصاءات تداول شاملة ليوم محدد.

**معلومات API:**

* **الطريقة:** `sugar.get_daily_stats(target_date)`
* **القيمة المعادة:** كائن dataclass من النوع `DailyStats` يتضمن الإحصاءات كاملة
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | لا | `None` | التاريخ المطلوب (None = اليوم) |

---

## القيمة المعادة

كائن dataclass من النوع `DailyStats` يتضمن الحقول التالية:

| الحقل | النوع | الوصف |
|-------|------|-------------|
| `date` | `date` | تاريخ هذه الإحصاءات |
| `deals_count` | `int` | عدد المراكز المغلقة |
| `profit` | `float` | إجمالي الربح أو الخسارة الإجمالية |
| `commission` | `float` | إجمالي العمولة المدفوعة |
| `swap` | `float` | إجمالي السواب (رسوم التبييت) |
| `volume` | `float` | إجمالي حجم التداول باللوت |

**حقل يُحسب يدويًا:**

- `net_profit = profit + commission + swap` (يُحسب يدويًا)

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب جميع المراكز المغلقة في اليوم المحدد
- تحسب إحصاءات شاملة
- تعيد كائن DailyStats منظمًا
- تتضمن تفصيل العمولة والسواب

**السلوكيات الأساسية:**

- تستخدم تاريخ اليوم افتراضيًا إذا لم يُحدد تاريخ
- تجلب ما يصل إلى 10,000 مركز
- تكون العمولة سالبة عادةً
- قد تكون قيمة السواب موجبة أو سالبة
- تعيد الإحصاءات حتى إذا لم توجد صفقات (وتكون القيم كلها صفرًا)

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**تسلسل الاستدعاءات:**

1. تحوّل Sugar التاريخ إلى نطاق datetime من 00:00:00 إلى 23:59:59
2. تستدعي Sugar الطريقة Service.get_positions_history() لليوم المحدد
3. تمر Sugar على عناصر history_positions
4. تجمع Sugar القيم profit وcommission وswap وvolume
5. تعيد كائن DailyStats بالنتائج

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## متى تستخدمها

**استخدم `get_daily_stats()` في الحالات التالية:**

- تحتاج إلى تفصيل يومي كامل
- تريد تتبع تكاليف العمولات
- تريد تحليل صافي الربح بعد الرسوم
- تريد إعداد تقارير الأداء اليومية
- تريد تحليل أحجام التداول

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى الربح الإجمالي فقط (استخدم `get_profit()`)
- تحتاج إلى تفاصيل الصفقات (استخدم `get_deals()`)
- تحتاج إلى إحصاءات لعدة أيام (استدعِ الطريقة عدة مرات)

---

## 🔗 أمثلة

### المثال 1: إحصاءات اليوم كاملة

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب إحصاءات اليوم
    stats = await sugar.get_daily_stats()

    # احسب صافي الربح
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"التقرير اليومي بتاريخ {stats.date}:")
    print(f"  الصفقات: {stats.deals_count}")
    print(f"  الحجم: {stats.volume} lots")
    print(f"  الربح الإجمالي: ${stats.profit:.2f}")
    print(f"  العمولة: ${stats.commission:.2f}")
    print(f"  السواب: ${stats.swap:.2f}")
    print(f"  صافي الربح: ${net_profit:.2f}")

# الناتج:
# التقرير اليومي بتاريخ 2026-02-03:
#   الصفقات: 12
#   الحجم: 1.5 lots
#   الربح الإجمالي: $180.50
#   العمولة: $-15.30
#   السواب: $-2.10
#   صافي الربح: $163.10
```

### المثال 2: مقارنة عدة أيام

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب بيانات آخر 5 أيام
    print("أداء آخر 5 أيام:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} صفقات، "
              f"${net:+.2f} صافي الربح والخسارة")

# الناتج:
# أداء آخر 5 أيام:
# 2026-02-03: 12 صفقات، $+163.10 صافي الربح والخسارة
# 2026-02-02: 8 صفقات، $-45.20 صافي الربح والخسارة
# 2026-02-01: 15 صفقات، $+220.50 صافي الربح والخسارة
```

### المثال 3: تحليل التكاليف

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # احسب التكاليف لكل صفقة
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"تحليل التكاليف:")
        print(f"  متوسط العمولة لكل صفقة: ${avg_commission:.2f}")
        print(f"  إجمالي تكاليف التداول: ${total_costs:.2f}")
        print(f"  التكاليف كنسبة من الربح الإجمالي: {costs_pct:.1f}%")
```

---

## الأخطاء الشائعة

**الخطأ 1: نسيان أن العمولة سالبة**
```python
stats = await sugar.get_daily_stats()

# خطأ: العمولة سالبة بالفعل، فلا تطرحها مرة أخرى
net_profit = stats.profit - stats.commission  # غير صحيح!

# صحيح: العمولة سالبة، لذا أضفها إلى المجموع
net_profit = stats.profit + stats.commission  # صحيح
```

**الخطأ 2: عدم التحقق من deals_count**
```python
stats = await sugar.get_daily_stats()

# حساب المتوسط من دون التحقق من عدم كون العدد صفرًا
avg_profit = stats.profit / stats.deals_count  # يحدث ZeroDivisionError إذا لم توجد صفقات
```

**الحل:** تحقق دائمًا من deals_count أولًا
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**الخطأ 3: افتراض توفر بيانات تاريخية**
```python
# طلب بيانات تاريخ يسبق إنشاء الحساب
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# تعيد أصفارًا، ولا يحدث خطأ
```

**الحل:** تحقق من وجود بيانات
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("لا توجد صفقات في هذا التاريخ")
```

---

## نصائح احترافية

**النصيحة 1: أنشئ دالة مساعدة لحساب صافي الربح**
```python
def calculate_net(stats):
    """Calculate net profit from DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"صافي الربح: ${net:.2f}")
```

**النصيحة 2: إعداد ملخص أسبوعي**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Aggregate weekly statistics."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # اجلب بيانات آخر 7 أيام
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"الملخص الأسبوعي:")
    print(f"  إجمالي الصفقات: {total_deals}")
    print(f"  إجمالي الحجم: {total_volume} lots")
    print(f"  صافي الربح: ${net_profit:.2f}")
```

**النصيحة 3: حساب معامل الربح**
```python
async def profit_factor():
    """Calculate profit factor (gross profit / gross loss)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # اجلب بيانات هذا الشهر
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"معامل الربح: {pf:.2f}")
    else:
        print("لا توجد صفقات خاسرة")
```

---

## 📚 انظر أيضًا

- [get_deals](get_deals.md) - جلب الصفقات التاريخية
- [get_profit](get_profit.md) - جلب إجمالي الربح لفترة
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - الربح العائم
