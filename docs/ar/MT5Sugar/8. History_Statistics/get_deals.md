# جلب الصفقات التاريخية (`get_deals`)

> **طريقة Sugar:** تجلب المراكز المغلقة (الصفقات) للفترة الزمنية المحددة.

**معلومات API:**

* **الطريقة:** `sugar.get_deals(period, from_date, to_date)`
* **القيمة المعادة:** قائمة بكائنات المراكز المغلقة
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | قائمة بكائنات المراكز المغلقة (قائمة فارغة إذا لم توجد صفقات) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب المراكز المغلقة من السجل
- تدعم الفترات المحددة مسبقًا عبر تعداد Period
- تعيد تفاصيل المركز كاملة (التذكرة والرمز والربح والعمولة والسواب وغير ذلك)
- تجلب ما يصل إلى 10,000 مركز لكل طلب

**السلوكيات الأساسية:**

- تستخدم positions_history (وتشمل الربح والعمولة والسواب)
- تُرتب تصاعديًا حسب وقت الفتح
- تعيد قائمة فارغة إذا لم توجد صفقات
- تتطلب الفترة CUSTOM تحديد from_date وto_date

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_deals()
    ↓ converts period to datetime range
MT5Sugar._get_period_range()
    ↓ calls
MT5Service.get_positions_history()
    ↓ calls
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تحوّل Sugar قيمة Period إلى نطاق datetime
2. تستدعي Sugar Service.get_positions_history() مع نطاق التاريخ
3. تمرر Service الطلب إلى Account.positions_history()
4. يرسل Account طلب gRPC إلى المنصة
5. تعيد قائمة history_positions (بحد أقصى 10,000 عنصر)

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## الطرق المختصرة

تستدعي جميع هذه الطرق `get_deals()` داخليًا مع فترات مختلفة:

```python
# صفقات اليوم
deals = await sugar.get_deals_today()
# مكافئة لـ: await sugar.get_deals(Period.TODAY)

# صفقات الأمس
deals = await sugar.get_deals_yesterday()
# مكافئة لـ: await sugar.get_deals(Period.YESTERDAY)

# صفقات هذا الأسبوع (من الاثنين حتى اليوم)
deals = await sugar.get_deals_this_week()
# مكافئة لـ: await sugar.get_deals(Period.THIS_WEEK)

# صفقات هذا الشهر
deals = await sugar.get_deals_this_month()
# مكافئة لـ: await sugar.get_deals(Period.THIS_MONTH)

# نطاق زمني مخصص
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# مكافئة لـ: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## متى تستخدمها

**استخدم `get_deals()` في الحالات التالية:**

- تريد تحليل سجل التداول
- تريد حساب الإحصاءات (نسبة الصفقات الرابحة ومتوسط الربح وغير ذلك)
- تريد مراجعة الصفقات السابقة
- تريد إنشاء سجل للتداول

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى إجمالي الربح فقط (استخدم `get_profit()`)
- تحتاج إلى المراكز المفتوحة حاليًا (استخدم `get_open_positions()`)
- تحتاج إلى بيانات آنية (فهذه بيانات تاريخية)

---

## 🔗 أمثلة

### المثال 1: صفقات اليوم

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب صفقات اليوم
    deals = await sugar.get_deals(Period.TODAY)
    # أو: deals = await sugar.get_deals_today()

    print(f"صفقات اليوم: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots، "
              f"الربح: ${deal.profit:.2f}")

# الناتج:
# صفقات اليوم: 5
# #123456: EURUSD 0.1 lots، الربح: $12.50
# #123457: GBPUSD 0.05 lots، الربح: -$3.20
```

### المثال 2: أداء هذا الأسبوع

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب صفقات هذا الأسبوع
    deals = await sugar.get_deals_this_week()

    if deals:
        # احسب الإحصاءات
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"أداء هذا الأسبوع:")
        print(f"  إجمالي الصفقات: {total_trades}")
        print(f"  نسبة الصفقات الرابحة: {win_rate:.1f}%")
        print(f"  إجمالي الربح والخسارة: ${total_profit:.2f}")
```

### المثال 3: تحليل نطاق زمني مخصص

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب صفقات يناير 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # أو: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # حلّل حسب الرمز
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("صفقات يناير 2024 حسب الرمز:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} صفقات، ${profit:.2f}")
```

---

## الأخطاء الشائعة

**الخطأ 1: عدم تحديد from_date وto_date للفترة CUSTOM**
```python
# خطأ: يتطلب CUSTOM تحديد التاريخين
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "يجب تحديد from_date وto_date للفترة CUSTOM"
```

**الحل:** حدّد التاريخين دائمًا للفترة CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**الخطأ 2: افتراض أن القائمة لا تكون فارغة أبدًا**
```python
# خطأ: يحدث استثناء إذا لم توجد صفقات
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError if empty
```

**الحل:** تحقق مما إذا كانت القائمة فارغة
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("لا توجد صفقات اليوم")
```

**الخطأ 3: تجاوز حد 10,000 مركز**
```python
# اجلب صفقات سنة كاملة
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# تعيد 10,000 مركز كحد أقصى
```

**الحل:** قسّم النطاقات الزمنية الطويلة
```python
# اجلب الصفقات شهريًا للنطاقات الطويلة
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## نصائح احترافية

**النصيحة 1: احسب نسبة الصفقات الرابحة**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"نسبة الصفقات الرابحة: {win_rate:.1f}%")
```

**النصيحة 2: اعثر على أفضل وأسوأ صفقة**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"أفضل صفقة: #{best.ticket} ${best.profit:.2f}")
    print(f"أسوأ صفقة: #{worst.ticket} ${worst.profit:.2f}")
```

**النصيحة 3: احسب متوسط الربح لكل صفقة**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"المتوسط لكل صفقة: ${avg_profit:.2f}")
```

---

## 📚 انظر أيضًا

- [get_profit](get_profit.md) - جلب إجمالي الربح للفترة
- [get_daily_stats](get_daily_stats.md) - إحصاءات يومية شاملة
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - المراكز الحالية
