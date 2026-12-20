# إغلاق جزء من المركز (`close_position_partial`)

> **طريقة Sugar:** تغلق جزءًا من المركز بحسب الحجم المحدد.

**معلومات API:**

* **الطريقة:** `sugar.close_position_partial(ticket, volume)`
* **القيمة المعادة:** `True` إذا نجح الإغلاق الجزئي، و`False` خلاف ذلك
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | نعم | - | رقم تذكرة المركز |
| `volume` | `float` | نعم | - | الحجم المراد إغلاقه (يجب أن يكون أقل من حجم المركز) |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `bool` | `True` إذا نجح الإغلاق الجزئي (`return_code == 10009`)، و`False` خلاف ذلك |

**الاستثناءات المحتملة:**

- `ValueError` إذا لم يُعثر على المركز
- `ValueError` إذا كان الحجم أكبر من حجم المركز أو مساويًا له

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تغلق الحجم المحدد من مركز مفتوح
- يبقى الحجم المتبقي ضمن المركز الأصلي
- تنشئ أمر سوق معاكسًا بالحجم المحدد
- تبقى تذكرة المركز الأصلي بعد خفض حجمه

**السلوكيات الأساسية:**

- يجب أن يكون الحجم أقل من حجم المركز
- مراكز BUY: تُغلق بأمر SELL بسعر BID
- مراكز SELL: تُغلق بأمر BUY بسعر ASK
- يحتفظ المركز المتبقي برقم التذكرة نفسه
- تستخدم انزلاقًا سعريًا افتراضيًا قدره 10 نقاط

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تجلب Sugar جميع المراكز للعثور على التذكرة المطابقة
2. تطلق ValueError إذا لم يُعثر على المركز
3. تتحقق من أن volume < position.volume (وتطلق استثناءً إذا كان الحجم مساويًا أو أكبر)
4. تحدد نوع الأمر المعاكس (BUY→SELL، وSELL→BUY)
5. تجلب سعر الـ tick الحالي (BID لأمر SELL، وASK لأمر BUY)
6. تنشئ OrderSendRequest بالعملية المعاكسة والحجم الجزئي
7. ترسل الأمر عبر Service.place_order()
8. تعيد True إذا كانت returned_code == 10009

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `close_position_partial()` في الحالات التالية:**

- تريد جني جزء من الأرباح عند بلوغ الأهداف
- تريد تخفيض حجم المركز تدريجيًا
- تريد خفض التعرض مع إبقاء المركز مفتوحًا
- تريد تطبيق استراتيجية خروج على مراحل

**لا تستخدمها في الحالات التالية:**

- تريد إغلاق المركز بالكامل (استخدم `close_position()`)
- يكون الحجم مساويًا لحجم المركز أو أكبر منه
- يكون المركز مغلقًا بالفعل

---

## 🔗 أمثلة

### المثال 1: جني نصف الربح

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركزًا بحجم 0.1 lots
    ticket = await sugar.buy_market(volume=0.10)
    print(f"تم فتح المركز: #{ticket}, 0.10 lots")

    # انتظر تحقق الربح (مثال مبسط)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # أغلق نصف المركز
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("أُغلق 0.05 lots وبقي 0.05 lots")
    else:
        print("فشل الإغلاق الجزئي")

```

### المثال 2: استراتيجية خروج على مراحل

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركزًا بحجم 0.3 lots
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"المركز: #{ticket}، حجمه 0.30 lots عند السعر {entry_price}")

    # اخرج من المركز على 3 مراحل
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # انتظر وصول السعر إلى الهدف
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - أُغلق {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("تحققت جميع الأهداف وأُغلق المركز بالكامل")

```

### المثال 3: خفض المخاطر عند تحقق الربح

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح مركزًا
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # أغلق 75% عند تحقيق ربح قدره 50 نقطة، واترك 25% من المركز مفتوحًا
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # أغلق 0.15 lots (75%) وأبقِ 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("أُغلق 75% وتُرك 25% مفتوحًا مع وقف متحرك")

                # انقل الحجم المتبقي، 0.05 lots، إلى نقطة التعادل
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## الأخطاء الشائعة

**الخطأ 1: حجم الإغلاق أكبر من اللازم**
```python
# حجم المركز 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# خطأ: لا يمكن إغلاق 0.10 lots أو أكثر
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "يجب أن يكون حجم الإغلاق الجزئي أقل من حجم المركز"
```

**الحل:** أغلق دائمًا حجمًا أقل من حجم المركز
```python
# أغلق جزءًا من المركز، لا كله
await sugar.close_position_partial(ticket, volume=0.05)  # صحيح
await sugar.close_position_partial(ticket, volume=0.09)  # صحيح
```

**الخطأ 2: عدم تتبع الحجم المتبقي**
```python
# افتح مركزًا بحجم 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# أغلق 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# خطأ: لا يمكن إغلاق 0.06 lots (المتبقي 0.05 lots فقط)
await sugar.close_position_partial(ticket, volume=0.06)
```

**الحل:** تتبع الحجم المتبقي أو تحقّق منه
```python
# تحقق من حجم المركز قبل الإغلاق
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"الحجم المتبقي: {remaining}")

        # أغلق ما تبقى فقط
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**الخطأ 3: عدم تحديث الحجم بعد عمليات الإغلاق الجزئي المتكررة**
```python
# افتح مركزًا بحجم 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# أغلق المركز على مراحل
await sugar.close_position_partial(ticket, 0.10)  # المتبقي 0.20
await sugar.close_position_partial(ticket, 0.10)  # المتبقي 0.10
await sugar.close_position_partial(ticket, 0.10)  # المتبقي 0.00

# خطأ: أُغلق المركز بالكامل وأصبحت التذكرة غير صالحة لعمليات الإغلاق الجزئي التالية
await sugar.close_position_partial(ticket, 0.05)
```

**الحل:** تحقق مما إذا كان المركز لا يزال موجودًا
```python
# تحقق من وجود المركز بعد كل إغلاق جزئي
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # تحقق مما إذا كان المركز لا يزال موجودًا
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("أُغلق المركز بالكامل")
```

---

## نصائح احترافية

**النصيحة 1: خفّض حجم المركز بنسبة مئوية**
```python
# احصل على حجم المركز الحالي
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # أغلق 50% من المركز
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"أُغلق 50%: {close_volume} lots")
```

**النصيحة 2: اجمع الإغلاق الجزئي مع تعديل SL**
```python
# أغلق جزءًا من المركز وانقل SL إلى نقطة التعادل
entry_price = 1.0850

# أغلق 50%
await sugar.close_position_partial(ticket, volume=0.05)

# انقل SL إلى نقطة التعادل للمركز المتبقي
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**النصيحة 3: استراتيجية خروج هرمية**
```python
# اخرج تدريجيًا بطريقة هرمية، بدءًا بالأحجام الأكبر
total_volume = 0.30

exits = [
    (0.15, "50%"),  # أغلق النصف
    (0.10, "33%"),  # أغلق ثلث الحجم المتبقي
    (0.05, "17%")   # اترك حجمًا صغيرًا مفتوحًا
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"أُغلق {label}: {volume} lots")

    await asyncio.sleep(60)  # انتظر بين عمليات الخروج
```

---

## 📚 انظر أيضًا

- [close_position](close_position.md) - إغلاق المركز بالكامل
- [close_all_positions](close_all_positions.md) - إغلاق جميع المراكز
- [modify_position_sltp](modify_position_sltp.md) - تعديل SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - فتح مركز BUY
