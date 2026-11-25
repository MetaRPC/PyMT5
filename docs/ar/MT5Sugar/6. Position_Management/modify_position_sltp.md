# تعديل SL/TP للمركز (`modify_position_sltp`)

> **طريقة Sugar:** تعدّل وقف الخسارة و/أو جني الأرباح لمركز مفتوح.

**معلومات API:**

* **الطريقة:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **القيمة المعادة:** `True` عند نجاح التعديل، و`False` خلاف ذلك
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | نعم | - | رقم تذكرة المركز |
| `sl` | `Optional[float]` | لا | `None` | سعر وقف الخسارة الجديد (`None` للإبقاء على السعر الحالي) |
| `tp` | `Optional[float]` | لا | `None` | سعر جني الأرباح الجديد (`None` للإبقاء على السعر الحالي) |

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

- تجلب المركز الحالي باستخدام رقم التذكرة
- تعدّل وقف الخسارة و/أو جني الأرباح
- تحتفظ بالقيم التي لم يتم تعديلها
- تتحقق المنصة من صحة التعديل

**السلوكيات الأساسية:**

- مرّر `None` للإبقاء على قيمة SL أو TP الحالية دون تغيير
- يجب الالتزام بالحد الأدنى لمسافة الوقف التي يحددها الوسيط
- يجب أن يكون موضع SL/TP مناسبًا لاتجاه المركز
- تعيد False إذا فشل التعديل

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تجلب Sugar جميع المراكز عبر Service.get_opened_orders()
2. تبحث Sugar عن المركز ذي رقم التذكرة المطابق
3. إذا لم تعثر عليه، تطلق ValueError
4. تحتفظ Sugar بقيمتي SL/TP الحاليتين إذا كانت القيم الجديدة None
5. تنشئ Sugar طلب OrderModifyRequest متضمنًا رقم التذكرة وقيمتي SL/TP الجديدتين
6. تستدعي Sugar الطريقة Service.modify_order()
7. تمرر Service الطلب إلى Account.order_modify()
8. تعيد True إذا كانت returned_code == 10009، وإلا تعيد False

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## متى تستخدمها

**استخدم `modify_position_sltp()` في الحالات التالية:**

- تريد تعديل وقف الخسارة بعد تحرك المركز نحو الربح
- تريد تعيين جني الأرباح بعد فتح المركز
- تطبّق استراتيجيات الوقف المتحرك
- تريد إجراء تعديلات لإدارة المخاطر

**لا تستخدمها في الحالات التالية:**

- تريد تعديل SL فقط (استخدم `modify_position_sl()` لوضوح أكبر)
- تريد تعديل TP فقط (استخدم `modify_position_tp()` لوضوح أكبر)
- يكون المركز مغلقًا بالفعل

---

## 🔗 أمثلة

### المثال 1: إضافة SL/TP إلى مركز موجود

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركزًا من دون SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"تم فتح المركز: #{ticket}")

    # أضف SL/TP بعد فتح المركز
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # وقف الخسارة عند 1.0800
        tp=1.0950   # جني الأرباح عند 1.0950
    )

    if success:
        print("تمت إضافة SL/TP بنجاح")
    else:
        print("تعذرت إضافة SL/TP")

```

### المثال 2: نقل وقف الخسارة إلى نقطة التعادل

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركز BUY عند 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # وقف الخسارة الأولي 50 نقطة
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # راقب المركز
    while True:
        current_price = await sugar.get_bid()

        # انقل SL إلى نقطة التعادل عند ربح 30 نقطة
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # انقل SL إلى سعر الدخول (نقطة التعادل)
                tp=None          # أبقِ TP دون تغيير
            )

            if success:
                print("نُقل وقف الخسارة إلى نقطة التعادل")
                break

        await asyncio.sleep(5)

```

### المثال 3: وقف متحرك

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركز BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 نقطة

    best_price = entry_price
    current_sl = entry_price - 0.0050  # وقف الخسارة الأولي 50 نقطة

    # عيّن SL الأولي
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # حرّك الوقف تدريجيًا
    while True:
        current_price = await sugar.get_bid()

        # حدّث أفضل سعر
        if current_price > best_price:
            best_price = current_price

            # احسب قيمة SL الجديدة
            new_sl = best_price - trailing_distance

            # حرّك SL إلى الأعلى فقط، ولا تخفضه أبدًا
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"تحرك SL إلى {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## الأخطاء الشائعة

**الخطأ 1: اختيار اتجاه غير صحيح لـ SL/TP**
```python
# فُتح مركز BUY عند 1.0850
ticket = await sugar.buy_market()

# خطأ: SL أعلى من سعر الدخول وTP أدنى منه (الاتجاه معكوس!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # خطأ: SL أعلى من سعر الدخول
    tp=1.0800   # خطأ: TP أدنى من سعر الدخول
)
# من المرجح أن يفشل التعديل
```

**الحل:** تذكّر أن SL في مركز BUY يكون أدنى من سعر الدخول، وأن TP يكون أعلاه
```python
# مركز BUY عند 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # صحيح: SL أدنى من سعر الدخول
    tp=1.0950   # صحيح: TP أعلى من سعر الدخول
)
```

**الخطأ 2: عدم التعامل مع حالة عدم العثور على المركز**
```python
# المركز مغلق بالفعل أو رقم التذكرة غير صالح
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "لم يُعثر على المركز 999999"
```

**الحل:** تحقق أولًا من وجود المركز
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"لم يُعثر على المركز {ticket}")
```

**الخطأ 3: قرب SL/TP أكثر من اللازم من السعر الحالي**
```python
# يشترط الوسيط حدًا أدنى لمسافة الوقف قدره 10 نقاط
bid = await sugar.get_bid()  # 1.0850

# خطأ: يبعد SL نقطتين فقط (الحد الأدنى لدى الوسيط 10 نقاط)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # قريب أكثر من اللازم!
)
# تعيد False
```

**الحل:** التزم بالحد الأدنى لمسافة الوقف التي يحددها الوسيط
```python
bid = await sugar.get_bid()

# استخدم مسافة لا تقل عن الحد الأدنى لدى الوسيط (مثلًا 10 نقاط)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # على بُعد 10 نقاط
)
```

---

## نصائح احترافية

**النصيحة 1: عدّل ما تحتاج إليه فقط**
```python
# عدّل SL فقط وأبقِ TP دون تغيير
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# عدّل TP فقط وأبقِ SL دون تغيير
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# عدّل كليهما
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**النصيحة 2: أزل SL/TP بتعيين القيمة إلى 0**
```python
# أزل وقف الخسارة وجني الأرباح
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**النصيحة 3: عدّل عدة مراكز دفعة واحدة**
```python
# عدّل SL لجميع المراكز
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # انقل SL إلى نقطة التعادل لجميع المراكز الرابحة
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # سعر الدخول
            tp=None
        )
        print(f"نُقل المركز رقم #{pos.ticket} إلى نقطة التعادل")
```

---

## 📚 انظر أيضًا

- [modify_position_sl](modify_position_sl.md) - تعديل وقف الخسارة فقط
- [modify_position_tp](modify_position_tp.md) - تعديل جني الأرباح فقط
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - فتح مركز مع SL/TP
- [close_position](close_position.md) - إغلاق المركز بالكامل
