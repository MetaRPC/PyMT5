## `order_history` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `order_history()` لجلب **بيانات التداول التاريخية ضمن نطاق زمني محدد** وإجراء **تحليل مخصص للصفقات** من جانب العميل.

في هذا السيناريو، تُستخدم الطريقة مصدرًا للبيانات الخام لحساب ما يلي:

* عدد الصفقات الرابحة
* عدد الصفقات الخاسرة
* نسبة الصفقات الرابحة
* إجمالي الربح والخسارة

يُنفذ منطق التحليل بالكامل في كود المستخدم.

---

## توقيع الطريقة

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* `from_dt` / `to_dt` يحددان النطاق الزمني لجلب السجل
* `items_per_page=0` يعطل تقسيم الصفحات ويعيد البيانات كلها دفعة واحدة
* تعيد الطريقة السجلات التاريخية دون تحليل

---

## 🧩 مثال برمجي — تحليل الصفقات الرابحة والخاسرة

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """حلل الصفقات الرابحة والخاسرة"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("إحصاءات التداول:")
    print(f"  إجمالي الصفقات: {total_trades}")
    print(f"  الرابحة: {wins} ({win_rate:.1f}%)")
    print(f"  الخاسرة: {losses}")
    print(f"  أرباح الصفقات الرابحة: ${total_win_profit:.2f}")
    print(f"  خسائر الصفقات: ${total_loss_profit:.2f}")
    print(f"  صافي الربح: ${result['net_profit']:+.2f}")

    return result
```

يوضح هذا المثال سير عمل كاملًا للتحليل من جانب المستخدم اعتمادًا على البيانات التاريخية الخام.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ استدعاء طريقة order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

في هذه الخطوة:

* يُنفذ طلب واحد غير متزامن
* يعيد الخادم جميع السجلات التاريخية ضمن النطاق الزمني المحدد
* لا تُطبق أي تصفية أو تجميع أو تصنيف

تمثل النتيجة **بيانات تداول تاريخية خامًا**.

---

### 2️⃣ تهيئة العدادات والمجاميع

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

تندرج هذه المتغيرات ضمن منطق المستخدم:

* لا تتتبع API إحصاءات الربح والخسارة
* تُهيأ جميع العدادات يدويًا

---

### 3️⃣ المرور على السجلات التاريخية

```python
for item in data.history_data:
```

`history_data` قائمة بالسجلات التاريخية.

قد يمثل كل سجل كيانات مختلفة (أوامر أو صفقات وغيرها)، لذلك يحدد كود المستخدم ما ينبغي معالجته.

---

### 4️⃣ تصفية الصفقات المنفذة فقط

```python
if item.history_deal:
```

في هذا المثال:

* تُحلل الصفقات المنفذة فقط
* تُتجاوز السجلات التي لا تتضمن صفقة

يحدد المستخدم قاعدة التصفية هذه بالكامل.

---

### 5️⃣ تصنيف الصفقات حسب الربح

```python
profit = item.history_deal.profit
```

ثم تُصنف قيمة الربح:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

لا تحدد API ما الذي يُعد ربحًا أو خسارة.

---

### 6️⃣ حساب الإحصاءات النهائية

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

تُجرى جميع الحسابات الإحصائية في كود المستخدم، بما في ذلك معالجة الحالات الاستثنائية.

---

### 7️⃣ إنشاء كائن النتيجة

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

النتيجة التحليلية النهائية تُنشأ بالكامل من جانب العميل.

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`order_history()`**:

* تجلب سجلات التداول التاريخية
* تُجري التصفية حسب النطاق الزمني
* تدعم الترتيب وتقسيم الصفحات
* لا تحلل البيانات ولا تجمعها

**User code**:

* تحدد السجلات التي ستعالجها
* تعرف منطق الربح والخسارة
* تحسب الإحصاءات
* تنتج المخرجات التحليلية

---

## الخلاصة

يوضح هذا المثال النمط المعتاد للتعامل مع البيانات التاريخية:

> **جلب السجل الخام ← تصفية السجلات ← تحليل النتائج ← إنشاء الإحصاءات**

تتيح `order_history()` الوصول إلى البيانات التاريخية، بينما يبقى منطق التحليل واتخاذ القرار بالكامل لدى المستخدم.
