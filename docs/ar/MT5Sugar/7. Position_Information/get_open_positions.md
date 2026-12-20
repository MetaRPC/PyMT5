# جلب جميع المراكز المفتوحة (`get_open_positions`)

> **طريقة Sugar:** تعيد قائمة بجميع المراكز المفتوحة حاليًا.

**معلومات API:**

* **الطريقة:** `sugar.get_open_positions()`
* **القيمة المعادة:** قائمة بكائنات المراكز
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_open_positions(self)
```

---

## 🔽 معاملات الإدخال

None

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `list[PositionInfo]` | قائمة بجميع المراكز المفتوحة (قائمة فارغة إذا لم توجد مراكز) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب جميع المراكز المفتوحة حاليًا من المنصة
- تعيد النتائج في قائمة Python
- يحتوي كل مركز على معلومات كاملة (التذكرة والرمز والحجم والربح وغير ذلك)
- تعيد قائمة فارغة إذا لم تكن هناك مراكز مفتوحة

**السلوكيات الأساسية:**

- تعيد كائنات المراكز الفعلية، لا ملخصًا عنها
- قد تكون القائمة فارغة إذا لم توجد مراكز
- يتضمن كل مركز: ticket وsymbol وtype وvolume وprice_open وprofit وsl وtp وغير ذلك
- تُرتب النتائج وفق وضع الفرز الافتراضي (0)

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة Service.get_opened_orders() مع sort_mode=0
2. تمرر Service الطلب إلى Account.opened_orders()
3. يرسل Account طلب gRPC إلى المنصة
4. تعيد المنصة جميع المراكز المفتوحة
5. تحوّل Sugar القائمة position_infos إلى قائمة Python
6. تعيد القائمة (وقد تكون فارغة)

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## متى تستخدمها

**استخدم `get_open_positions()` في الحالات التالية:**

- تحتاج إلى المرور على جميع المراكز
- تريد التحقق من تفاصيل المراكز
- تريد إنشاء عوامل تصفية مخصصة للمراكز
- تريد مراقبة جميع الصفقات النشطة

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى عدد المراكز فقط (استخدم `count_open_positions()`)
- تريد التحقق من وجود مراكز فقط (استخدم `has_open_position()`)
- تحتاج إلى مركز محدد فقط (استخدم `get_position_by_ticket()`)

---

## 🔗 أمثلة

### المثال 1: عرض قائمة بجميع المراكز

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب جميع المراكز
    positions = await sugar.get_open_positions()

    if not positions:
        print("لا توجد مراكز مفتوحة")
    else:
        print(f"المراكز المفتوحة: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol}، الحجم {pos.volume} lots، "
                  f"الربح: ${pos.profit:.2f}")

# الناتج:
# المراكز المفتوحة: 3
# #123456: EURUSD، الحجم 0.1 lots، الربح: $12.50
# #123457: GBPUSD، الحجم 0.05 lots، الربح: -$5.30
# #123458: USDJPY، الحجم 0.2 lots، الربح: $25.80
```

### المثال 2: حساب الإحصاءات

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # احسب الإحصاءات
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"إجمالي المراكز: {len(positions)}")
        print(f"إجمالي الحجم: {total_volume} lots")
        print(f"إجمالي الربح: ${total_profit:.2f}")
        print(f"الرابحة: {profitable}, الخاسرة: {losing}")
```

### المثال 3: إغلاق جميع المراكز الرابحة

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"أُغلق المركز رقم #{pos.ticket} بربح ${pos.profit:.2f}")

    print(f"أُغلق {closed_count} مركزًا رابحًا")
```

---

## الأخطاء الشائعة

**الخطأ 1: افتراض أن قائمة المراكز لا تكون فارغة أبدًا**
```python
# خطأ: يحدث استثناء إذا لم توجد مراكز
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError if empty
```

**الحل:** تحقق دائمًا مما إذا كانت القائمة فارغة
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("لا توجد مراكز مفتوحة")
```

**الخطأ 2: تعديل القائمة أثناء المرور على عناصرها**
```python
# خطأ: تعديل القائمة أثناء المرور على عناصرها
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # قد تتغير القائمة أثناء المرور عليها
```

**الحل:** مرّ على نسخة من القائمة أو اجمع أرقام التذاكر أولًا
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**الخطأ 3: عدم التعامل مع أنواع المراكز**
```python
# التعامل مع جميع المراكز على أنها BUY
for pos in positions:
    # قد يكون pos.type هو SELL
    pass
```

**الحل:** تحقق من نوع المركز
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"مركز BUY: {pos.symbol}")
    else:  # SELL
        print(f"مركز SELL: {pos.symbol}")
```

---

## نصائح احترافية

**النصيحة 1: صفِّ النتائج وفق معايير متعددة**
```python
positions = await sugar.get_open_positions()

# اجلب مراكز EUR الرابحة ذات الحجم الكبير
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"عُثر على {len(eur_profitable)} مركز EUR رابح كبير")
```

**النصيحة 2: جمّع النتائج حسب الرمز**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# جمّع المراكز حسب الرمز
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: عدد المراكز {len(symbol_positions)}، "
          f"{total_volume} lots، ${total_profit:.2f}")
```

**النصيحة 3: رتّب حسب الربح**

```python
positions = await sugar.get_open_positions()

# رتّب حسب الربح (تنازليًا)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("أفضل المراكز أداءً:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 انظر أيضًا

- [get_position_by_ticket](get_position_by_ticket.md) - جلب مركز محدد
- [get_positions_by_symbol](get_positions_by_symbol.md) - التصفية حسب الرمز
- [count_open_positions](count_open_positions.md) - حساب عدد المراكز
- [has_open_position](has_open_position.md) - التحقق من وجود مراكز
