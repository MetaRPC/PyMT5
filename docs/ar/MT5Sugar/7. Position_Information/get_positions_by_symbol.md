# جلب المراكز حسب الرمز (`get_positions_by_symbol`)

> **طريقة Sugar:** تعيد جميع المراكز الخاصة برمز محدد.

**معلومات API:**

* **الطريقة:** `sugar.get_positions_by_symbol(symbol)`
* **القيمة المعادة:** قائمة بمراكز الرمز (وقد تكون فارغة)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | نعم | - | رمز التداول (مثل "EURUSD") |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `list[PositionInfo]` | قائمة بمراكز الرمز (قائمة فارغة إذا لم توجد مراكز) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تصفّي جميع المراكز المفتوحة حسب الرمز
- تعيد قائمة بالمراكز المطابقة
- تعيد قائمة فارغة إذا لم توجد نتائج مطابقة
- مطابقة الرمز حساسة لحالة الأحرف

**السلوكيات الأساسية:**

- تعيد قائمة (وقد تكون فارغة)
- تتطلب تطابق الرمز تمامًا
- تشمل مراكز BUY وSELL
- تدعم وجود عدة مراكز للرمز نفسه

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة Service.get_opened_orders()
2. تصفّي Sugar عناصر position_infos حسب الرمز
3. تعيد قائمة بالمراكز المطابقة
4. تعيد قائمة فارغة إذا لم توجد نتائج مطابقة

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## متى تستخدمها

**استخدم `get_positions_by_symbol()` في الحالات التالية:**

- تريد إدارة المراكز الخاصة برمز محدد
- تريد حساب التعرض الخاص برمز معين
- تريد إغلاق جميع المراكز الخاصة بالرمز
- تطبق استراتيجيات تركز على رمز معين

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى جميع المراكز (استخدم `get_open_positions()`)
- تحتاج إلى العدد فقط (استخدم `count_open_positions(symbol)`)
- تريد التحقق من وجود مركز فقط (استخدم `has_open_position(symbol)`)

---

## 🔗 أمثلة

### المثال 1: جلب مراكز EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب جميع مراكز EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("لا توجد مراكز EURUSD")
    else:
        print(f"مراكز EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots، "
                  f"${pos.profit:.2f}")

# الناتج:
# مراكز EURUSD: 2
#   #123456: BUY 0.1 lots، $12.50
#   #123457: SELL، الحجم 0.05 lots، الربح -$3.20
```

### المثال 2: إغلاق جميع مراكز رمز معين

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # اجلب جميع مراكز GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"جارٍ إغلاق {len(positions)} مركزًا على {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"أُغلق المركز رقم #{pos.ticket}")

    print(f"أُغلق {closed} من أصل {len(positions)} مركزًا")
```

### المثال 3: تحليل التعرض حسب الرمز

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # احسب صافي التعرض
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # احسب الربح والخسارة
        total_profit = sum(p.profit for p in positions)

        print(f"التعرض على {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  الصافي: {net_volume:+.2f} lots")
        print(f"  الربح والخسارة: ${total_profit:.2f}")
```

---

## الأخطاء الشائعة

**الخطأ 1: حساسية حالة الأحرف**
```python
# خطأ: حالة الأحرف في الرمز مهمة
positions = await sugar.get_positions_by_symbol("eurusd")
# تعيد [] إذا كان الرمز في المراكز هو "EURUSD"
```

**الحل:** استخدم أسماء الرموز بأحرف كبيرة
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# أو
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**الخطأ 2: افتراض أن القائمة لا تكون فارغة أبدًا**
```python
# خطأ: يحدث استثناء إذا لم توجد مراكز
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError if empty
```

**الحل:** تحقق مما إذا كانت القائمة فارغة
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("لا توجد مراكز EURUSD")
```

**الخطأ 3: تعديل القائمة أثناء المرور على عناصرها**
```python
# خطأ: إغلاق المراكز أثناء المرور على عناصر القائمة
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # لن تتحدث القائمة أثناء المرور على عناصرها
```

**الحل:** اجمع أرقام التذاكر أولًا
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## نصائح احترافية

**النصيحة 1: احسب صافي المركز**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# احسب صافي التعرض (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"صافي مراكز LONG: {net} lots")
elif net < 0:
    print(f"صافي مراكز SHORT: {abs(net)} lots")
else:
    print("متوازن (تحوط)")
```

**النصيحة 2: اعثر على أكبر مركز**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"أكبر مركز: #{largest.ticket} (حجمه {largest.volume} lots)")
```

**النصيحة 3: افحص جميع الرموز دفعة واحدة**
```python
async def analyze_all_symbols(sugar):
    """حلّل التعرض لجميع رموز التداول."""
    all_positions = await sugar.get_open_positions()

    # جمّع حسب الرمز
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: عدد المراكز {len(symbol_positions)}، "
              f"{total_volume} lots، ${total_profit:.2f}")
```

---

## 📚 انظر أيضًا

- [get_open_positions](get_open_positions.md) - جلب جميع المراكز
- [get_position_by_ticket](get_position_by_ticket.md) - جلب مركز محدد
- [count_open_positions](count_open_positions.md) - حساب عدد المراكز حسب الرمز
- [get_profit_by_symbol](get_profit_by_symbol.md) - ربح الرمز
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - إغلاق جميع مراكز الرمز
