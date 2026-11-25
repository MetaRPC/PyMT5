# تعديل وقف الخسارة للمركز فقط (`modify_position_sl`)

> **طريقة Sugar:** طريقة مختصرة لتعديل وقف الخسارة للمركز فقط.

**معلومات API:**

* **الطريقة:** `sugar.modify_position_sl(ticket, sl)`
* **القيمة المعادة:** `True` عند نجاح التعديل، و`False` خلاف ذلك
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | نعم | - | رقم تذكرة المركز |
| `sl` | `float` | نعم | - | سعر وقف الخسارة الجديد |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `bool` | `True` إذا نجح التعديل (`return_code == 10009`)، و`False` خلاف ذلك |

**الاستثناءات المحتملة:**
- `ValueError` إذا لم يُعثر على مركز يحمل رقم التذكرة المحدد

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تعدّل سعر وقف الخسارة فقط
- تُبقي جني الأرباح دون تغيير
- واجهة مختصرة لاستدعاء `modify_position_sltp()`
- صياغة أبسط لتعديلات وقف الخسارة وحده

**السلوكيات الأساسية:**

- تبقى قيمة جني الأرباح دون تغيير
- يجب الالتزام بالحد الأدنى لمسافة الوقف التي يحددها الوسيط
- يجب أن يكون موضع SL مناسبًا لاتجاه المركز
- تستدعي داخليًا `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة modify_position_sltp() مع معامل sl و`tp=None`
2. راجع [modify_position_sltp](modify_position_sltp.md) للاطلاع على تسلسل الاستدعاءات كاملًا
3. تحتفظ الطريقة بقيمة جني الأرباح الحالية للمركز

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- الاستدعاء الداخلي: `src/pymt5/mt5_sugar.py:1196`

---

## متى تستخدمها

**استخدم `modify_position_sl()` في الحالات التالية:**

- تحتاج إلى تغيير وقف الخسارة فقط
- تطبّق وقفًا متحركًا
- تنقل SL إلى نقطة التعادل
- تريد إبقاء جني الأرباح دون تغيير

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى تعديل SL وTP معًا (استخدم `modify_position_sltp()`)
- تريد تعديل TP فقط (استخدم `modify_position_tp()`)

---

## 🔗 أمثلة

### المثال 1: نقل SL إلى نقطة التعادل

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركزًا عند السعر 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # انتظر حتى يصل الربح إلى 30 نقطة
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # انقل SL إلى نقطة التعادل (مع إبقاء TP عند الهدف الأصلي)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"نُقل SL إلى نقطة التعادل: {entry_price}")
                break

        await asyncio.sleep(5)

```

### المثال 2: تقريب وقف الخسارة

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركزًا مع SL يبعد 50 نقطة
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 نقطة

    print(f"قيمة SL الأولية: {initial_sl}")

    # بعد مرور بعض الوقت، قرّب SL ليبعد 30 نقطة
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 نقطة
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"قُرّب SL إلى: {new_sl}")

```

### المثال 3: وقف متحرك بسيط

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركزًا
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 نقطة

    current_sl = entry - 0.0050  # وقف الخسارة الأولي
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # حرّك الوقف تدريجيًا
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # حرّك SL إلى الأعلى فقط
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"تحرك SL إلى: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## الأخطاء الشائعة

**الخطأ 1: نسيان أن TP يبقى دون تغيير**
```python
# إذا كان TP للمركز عند 1.0950، فسيبقى عند 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# ما زالت قيمة TP هي 1.0950 ولم تُزل
```

**الحل:** لتعديل TP أيضًا، استخدم modify_position_sltp()
```python
# عدّل كليهما
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**الخطأ 2: اختيار اتجاه غير صحيح لـ SL**
```python
# مركز BUY عند 1.0850
ticket = await sugar.buy_market()

# خطأ: SL أعلى من سعر الدخول
await sugar.modify_position_sl(ticket, sl=1.0900)  # اتجاه غير صحيح
```

**الحل:** تذكّر أن SL في مركز BUY يجب أن يكون أدنى من سعر الدخول
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # صحيح
```

**الخطأ 3: عدم التحقق من القيمة المعادة**
```python
# قد يفشل التعديل بسبب حدود الوسيط أو غير ذلك
await sugar.modify_position_sl(ticket, sl=1.0800)
# قد لا تتغير قيمة SL إذا فشل التعديل
```

**الحل:** تحقق من القيمة المعادة
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("فشل تعديل SL")
```

---

## نصائح احترافية

**النصيحة 1: أزل SL بتعيين قيمته إلى 0**
```python
# أزل وقف الخسارة (وأبقِ TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**النصيحة 2: عدّل SL لجميع المراكز دفعة واحدة**
```python
# انقل جميع المراكز إلى نقطة التعادل
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # انقل SL إلى سعر الدخول
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"نُقل المركز رقم #{pos.ticket} إلى نقطة التعادل")
```

**النصيحة 3: قرّب SL تدريجيًا**
```python
# قرّب SL تدريجيًا مع تحرك السعر
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # مستويات أكثر تقاربًا تدريجيًا

for new_sl in stops:
    # انتظر تحرك السعر بما يبرر تقريب SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"قُرّب SL إلى {new_sl}")
```

---

## 📚 انظر أيضًا

- [modify_position_tp](modify_position_tp.md) - تعديل جني الأرباح فقط
- [modify_position_sltp](modify_position_sltp.md) - تعديل SL وTP معًا
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - فتح مركز مع SL/TP
- [close_position](close_position.md) - إغلاق مركز
