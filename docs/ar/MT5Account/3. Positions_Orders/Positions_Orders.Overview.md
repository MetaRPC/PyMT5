# MT5Account — المراكز والأوامر — نظرة عامة

> إدارة المراكز المفتوحة والأوامر المعلقة وبيانات التداول التاريخية. استعلام عن قيم النقطة وتحليل أداء التداول.

## 📁 محتويات هذا القسم

* **[positions_total](./positions_total.md)** — **عدد المراكز المفتوحة فقط** (فحص خفيف).
* **[opened_orders](./opened_orders.md)** — **التفاصيل الكاملة** لجميع الأوامر المعلقة والمراكز المفتوحة.
* **[opened_orders_tickets](./opened_orders_tickets.md)** — **معرّفات التذاكر فقط** للأوامر والمراكز المفتوحة (حمولة أخف من التفاصيل الكاملة).
* **[order_history](./order_history.md)** — **الأوامر والصفقات التاريخية** ضمن نطاق زمني، مع دعم ترقيم الصفحات.
* **[positions_history](./positions_history.md)** — **المراكز المغلقة تاريخيًا** مع التصفية حسب وقت الفتح.
* **[tick_value_with_size](./tick_value_with_size.md)** — **قيم النقطة وأحجام العقود** لعدة رموز (لحساب الربح والخسارة).

---

## 📚 شروحات خطوة بخطوة

للحصول على شرح مفصل مع توضيح الكود سطرًا بسطر، راجع الأدلة التالية:

* **[positions_total — آلية العمل](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders — آلية العمل](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets — آلية العمل](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history — آلية العمل](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history — آلية العمل](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size — آلية العمل](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 شرح مبسّط

* **positions_total** — جلب **عدد** المراكز المفتوحة بسرعة، من دون تفاصيل.
* **opened_orders** — جلب **لقطة كاملة** بجميع الأوامر المعلقة والمراكز المفتوحة.
* **opened_orders_tickets** — جلب **معرّفات التذاكر فقط** بكفاءة أكبر من جلب التفاصيل الكاملة.
* **order_history** — جلب **الأوامر والصفقات السابقة** ضمن نطاق زمني.
* **positions_history** — جلب **المراكز المغلقة** مع بيانات الربح والخسارة.
* **tick_value_with_size** — جلب **قيم النقطة** لحساب الربح لكل نقطة.

> قاعدة عامة: للحصول على **العدد فقط** استخدم `positions_total()`؛ ولمعرّفات التذاكر استخدم `opened_orders_tickets()`؛ وللتفاصيل الكاملة استخدم `opened_orders()`؛ وللسجل التاريخي استخدم `order_history()` أو `positions_history()`.

---

## اختيار سريع

| ما تحتاج إليه | الطريقة | ما تعيده | أهم المدخلات |
| --- | --- | --- | --- |
| عدد المراكز المفتوحة | `positions_total` | PositionsTotalData (العدد) | *(لا شيء)* |
| التفاصيل الكاملة للأوامر والمراكز المفتوحة | `opened_orders` | OpenedOrdersData (قوائم) | نمط الترتيب (اختياري) |
| معرّفات تذاكر العناصر المفتوحة فقط | `opened_orders_tickets` | قوائم بمعرّفات التذاكر | *(لا شيء)* |
| الأوامر التاريخية ضمن نطاق زمني | `order_history` | OrdersHistoryData | from_dt وto_dt ونمط الترتيب والصفحة |
| المراكز المغلقة تاريخيًا | `positions_history` | PositionsHistoryData | sort_type ونطاق وقت الفتح والصفحة |
| قيم النقطة وأحجام العقود | `tick_value_with_size` | TickValueWithSizeData | قائمة بأسماء الرموز |

---

## ℹ️ مراجع متقاطعة وملاحظات مهمة

* **positions_total** — أسرع طريقة للتحقق من وجود مراكز؛ فهي تعيد العدد فقط من دون تفاصيل.
* **opened_orders مقابل opened_orders_tickets** — استخدم طريقة التذاكر لتقليل حجم البيانات عندما تحتاج إلى المعرّفات فقط.
* **order_history مقابل positions_history** — تعيد order_history الأوامر والصفقات؛ أما positions_history فتعيد المراكز المغلقة.
* **ترقيم الصفحات** — تدعم order_history وpositions_history ترقيم الصفحات لمجموعات البيانات الكبيرة؛ استخدم معاملي الصفحة والحجم.
* **مرشحات الوقت** — تعتمد order_history على وقت الإغلاق، بينما تعتمد positions_history على وقت الفتح.
* **قيمة النقطة** — تلزم لحساب الربح أو الخسارة لكل نقطة أو حركة سعرية؛ اضربها في مقدار الحركة وحجم اللوت.
* **حجم العقد** — يكون عادةً 100,000 لأزواج الفوركس الرئيسية و100 للمعادن، لكنه يختلف حسب الرمز.

---

## 🟢 أمثلة مختصرة

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# جلب عدد المراكز المفتوحة
data = await account.positions_total()
print(f"المراكز المفتوحة: {data.total_positions}")
```

```python
# جلب جميع الأوامر والمراكز المفتوحة
data = await account.opened_orders()

print(f"الأوامر المعلقة: {len(data.opened_orders)}")
print(f"المراكز المفتوحة: {len(data.position_infos)}")

# عرض المراكز
for pos in data.position_infos:
    print(f"المركز #{pos.ticket} {pos.symbol}: {pos.profit:+.2f}")
```

```python
# جلب معرّفات التذاكر فقط (بحمولة خفيفة)
data = await account.opened_orders_tickets()

print(f"تذاكر الأوامر: {data.opened_orders_tickets}")
print(f"تذاكر المراكز: {data.opened_position_tickets}")
```

```python
# جلب سجل الأوامر خلال الأيام السبعة الماضية
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)
print(f"إجمالي الأوامر: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"الصفقة: {item.history_deal.profit:.2f}")
```

```python
# جلب المراكز المغلقة خلال الأيام الثلاثين الماضية
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
total_profit = sum(pos.profit for pos in data.history_positions)
print(f"المراكز المغلقة: {len(data.history_positions)}")
print(f"إجمالي الربح: {total_profit:+.2f}")
```

```python
# جلب قيم النقطة للرموز
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)
for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: قيمة النقطة={info.TradeTickValue:.2f}, "
          f"حجم العقد={info.TradeContractSize:.0f}")
```

```python
# التحقق مما إذا كان بالإمكان فتح مركز جديد (حدّ المراكز)
data = await account.positions_total()
max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] تم بلوغ حد المراكز!")
else:
    print(f"[OK] يمكن فتح {max_positions - data.total_positions} مراكز أخرى")
```

```python
# حساب إجمالي الربح/الخسارة العائمة
data = await account.opened_orders()
total_profit = sum(pos.profit for pos in data.position_infos)
print(f"إجمالي الربح/الخسارة العائمة: {total_profit:+.2f}")
if total_profit < 0:
    print("[WARNING] الحساب في حالة تراجع")
```

```python
# متابعة المراكز الجديدة
async def monitor_positions(interval: float = 5.0):
    """متابعة التغييرات في المراكز"""
    previous_tickets = set()
    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)
        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets
        for ticket in new:
            print(f"[+] مركز جديد: #{ticket}")
        for ticket in closed:
            print(f"[-] أُغلق المركز: #{ticket}")
        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# مثال تشغيل متابعة المراكز: await monitor_positions()
```

```python
# تحليل أداء التداول
async def analyze_performance(days: int = 30):
    """تحليل أداء التداول خلال آخر عدد محدد من الأيام"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )
    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)
    print(f"الأداء (آخر {days} يومًا):")
    print(f"  إجمالي الصفقات: {total}")
    print(f"  الصفقات الرابحة: {wins} ({win_rate:.1f}%)")
    print(f"  الصفقات الخاسرة: {losses}")
    print(f"  صافي الربح: {total_profit:+.2f}")

# مثال تحليل الأداء خلال 30 يومًا: await analyze_performance(days=30)
```

```python
# حساب الربح لكل نقطة لتحديد حجم المركز
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """حساب حجم المركز بناءً على مقدار المخاطرة"""
    # جلب قيمة النقطة
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"الرمز {symbol} غير موجود")
    info = data.symbol_tick_size_infos[0]
    # افتراض استخدام lots واحد
    profit_per_pip = info.TradeTickValue * 10  # 10 وحدات تغير سعري لكل نقطة تداولية
    # حساب حجم الlots
    lots = risk_amount / (sl_pips * profit_per_pip)
    print(f"تحديد حجم المركز للرمز {symbol}:")
    print(f"  المخاطرة: {risk_amount:.2f}")
    print(f"  وقف الخسارة: {sl_pips} نقطة")
    print(f"  حجم الlots: {lots:.2f}")
    return lots

# مثال الاستخدام:
# مثال حساب حجم الlots: lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 راجع أيضًا

* **معلومات الحساب:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) — جلب رصيد الحساب والقيمة المالية والرافعة المالية
* **معلومات الرمز:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) — جلب أسعار الرموز ومعلماتها
* **عمليات التداول:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) — إرسال الصفقات وإدارتها


