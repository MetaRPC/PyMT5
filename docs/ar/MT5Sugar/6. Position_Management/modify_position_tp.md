# تعديل جني الأرباح للمركز فقط (`modify_position_tp`)

> **طريقة Sugar:** طريقة مختصرة لتعديل جني الأرباح للمركز فقط.

**معلومات API:**

* **الطريقة:** `sugar.modify_position_tp(ticket, tp)`
* **القيمة المعادة:** `True` عند نجاح التعديل، و`False` خلاف ذلك
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | نعم | - | رقم تذكرة المركز |
| `tp` | `float` | نعم | - | سعر جني الأرباح الجديد |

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

- تعدّل سعر جني الأرباح فقط
- تُبقي وقف الخسارة دون تغيير
- واجهة مختصرة لاستدعاء `modify_position_sltp()`
- صياغة أبسط لتعديلات جني الأرباح وحده

**السلوكيات الأساسية:**

- تبقى قيمة وقف الخسارة دون تغيير
- يجب الالتزام بالحد الأدنى لمسافة الوقف التي يحددها الوسيط
- يجب أن يكون موضع TP مناسبًا لاتجاه المركز
- تستدعي داخليًا `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة modify_position_sltp() مع معامل tp و`sl=None`
2. راجع [modify_position_sltp](modify_position_sltp.md) للاطلاع على تسلسل الاستدعاءات كاملًا
3. تحتفظ الطريقة بقيمة وقف الخسارة الحالية للمركز

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- الاستدعاء الداخلي: `src/pymt5/mt5_sugar.py:1196`

---

## متى تستخدمها

**استخدم `modify_position_tp()` في الحالات التالية:**

- تحتاج إلى تغيير جني الأرباح فقط
- تريد تمديد هدف الربح
- تريد إضافة TP إلى مركز لا يحتوي عليه
- تريد إبقاء وقف الخسارة دون تغيير

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى تعديل SL وTP معًا (استخدم `modify_position_sltp()`)
- تريد تعديل SL فقط (استخدم `modify_position_sl()`)

---

## 🔗 أمثلة

### المثال 1: إضافة TP إلى المركز

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركزًا من دون TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # من دون TP في البداية
    )

    print(f"تم فتح المركز: #{ticket} مع SL فقط")

    # أضف جني الأرباح لاحقًا
    entry = 1.0850
    tp_price = entry + 0.0100  # جني أرباح على بُعد 100 نقطة

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"أُضيف TP عند {tp_price}")

```

### المثال 2: تمديد هدف الربح

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركزًا مع هدف ربح محافظ
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # نسبة مخاطرة إلى عائد محافظة 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"قيمة TP الأولية: {initial_tp} (50 نقطة)")

    # إذا استمر الاتجاه، مدّد TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # مدّد TP إلى 100 نقطة
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"مُدّد TP إلى {new_tp} (100 نقطة)")

```

### المثال 3: تحديد TP متغير بناءً على التقلب

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركزًا
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # احسب TP وفقًا لحركة السعر الأخيرة (مثال مبسط)
    # في التطبيق الفعلي، استخدم ATR أو مقياسًا آخر للتقلب
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # عيّن TP عند ثلاثة أضعاف السبريد الحالي
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"تم تعيين TP المتغير عند {tp_price}")
        print(f"مسافة TP: {tp_distance:.5f}")

```

---

## الأخطاء الشائعة

**الخطأ 1: نسيان أن SL يبقى دون تغيير**
```python
# إذا كان SL للمركز عند 1.0800، فسيبقى عند 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# ما زالت قيمة SL هي 1.0800 ولم تُزل
```

**الحل:** لتعديل SL أيضًا، استخدم modify_position_sltp()
```python
# عدّل كليهما
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**الخطأ 2: اختيار اتجاه غير صحيح لـ TP**
```python
# مركز BUY عند 1.0850
ticket = await sugar.buy_market()

# خطأ: TP أدنى من سعر الدخول
await sugar.modify_position_tp(ticket, tp=1.0800)  # اتجاه غير صحيح
```

**الحل:** تذكّر أن TP في مركز BUY يجب أن يكون أعلى من سعر الدخول
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # صحيح
```

**الخطأ 3: تعيين TP قريبًا أكثر من اللازم**
```python
# يشترط الوسيط مسافة دنيا
bid = await sugar.get_bid()  # 1.0850

# خطأ: يبعد TP نقطتين فقط (الحد الأدنى لدى الوسيط 10 نقاط)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# تعيد False
```

**الحل:** التزم بالحد الأدنى لمسافة الوقف التي يحددها الوسيط
```python
bid = await sugar.get_bid()

# استخدم مسافة لا تقل عن الحد الأدنى لدى الوسيط (مثلًا 10 نقاط)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## نصائح احترافية

**النصيحة 1: أزل TP بتعيين قيمته إلى 0**
```python
# أزل جني الأرباح (وأبقِ SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**النصيحة 2: حدّد TP بحسب حجم المركز**
```python
# المراكز الأكبر = TP أقرب (مخاطر أقل)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # مركز كبير: هدف ربح محافظ (50 نقطة)
        tp = pos.price_open + 0.0050
    else:
        # مركز صغير: هدف ربح أكثر طموحًا (100 نقطة)
        tp = pos.price_open + 0.0100

    # لمراكز BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**النصيحة 3: عدّل TP تدريجيًا**
```python
# مدّد TP كلما تحرك المركز نحو الربح
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # أهداف متدرجة

for new_tp in tps:
    # انتظر حتى يقترب السعر من TP الحالي
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"مُدّد TP إلى {new_tp}")
```

---

## 📚 انظر أيضًا

- [modify_position_sl](modify_position_sl.md) - تعديل وقف الخسارة فقط
- [modify_position_sltp](modify_position_sltp.md) - تعديل SL وTP معًا
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - فتح مركز مع SL/TP
- [close_position](close_position.md) - إغلاق مركز
