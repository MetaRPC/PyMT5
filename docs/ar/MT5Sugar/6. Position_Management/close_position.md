# إغلاق المركز بالكامل (`close_position`)

> **طريقة Sugar:** تغلق مركزًا مفتوحًا باستخدام رقم تذكرته في استدعاء واحد.

**معلومات API:**

* **الطريقة:** `sugar.close_position(ticket: int)`
* **القيمة المعادة:** `True` عند نجاح الإغلاق، و`False` خلاف ذلك
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | نعم | - | رقم تذكرة المركز المراد إغلاقه |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `bool` | `True` إذا أُغلق المركز (`return_code == 10009`)، و`False` خلاف ذلك |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تغلق المركز بالكامل باستخدام رقم تذكرته
- تنشئ تلقائيًا أمر سوق معاكسًا (BUY→SELL، وSELL→BUY)
- تعيد قيمة منطقية توضّح نجاح العملية
- تتحقق من رمز النتيجة الوارد من المنصة

**السلوكيات الأساسية:**

- تُغلق مراكز BUY بأمر SELL بسعر BID
- تُغلق مراكز SELL بأمر BUY بسعر ASK
- تعيد False إذا فشل الإغلاق (من دون إطلاق استثناء)
- تُزال بيانات المركز من المنصة عند نجاح الإغلاق

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تنشئ Sugar طلب OrderCloseRequest متضمنًا رقم التذكرة
2. تستدعي Sugar الطريقة Service.close_order()
3. تمرر Service الطلب إلى Account.order_close()
4. يرسل Account طلب gRPC إلى المنصة
5. تنشئ المنصة أمر سوق معاكسًا لإغلاق المركز
6. تتحقق Sugar من أن return_code == 10009 (TRADE_RETCODE_DONE)
7. تعيد True عند النجاح وFalse عند الفشل

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## متى تستخدمها

**استخدم `close_position()` في الحالات التالية:**

- تحتاج إلى الخروج من المركز بالكامل
- تريد جني الأرباح أو الحد من الخسائر يدويًا
- تحتاج إلى إغلاق المركز في حالة طارئة
- تريد إغلاق المراكز في نهاية جلسة التداول

**لا تستخدمها في الحالات التالية:**

- تريد إغلاق جزء من المركز (استخدم `close_position_partial()`)
- تريد إغلاق جميع المراكز (استخدم `close_all_positions()`)
- المركز مغلق بالفعل

---

## 🔗 أمثلة

### المثال 1: إغلاق مركز أساسي

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"تم فتح المركز: #{ticket}")

    # أغلق المركز
    success = await sugar.close_position(ticket)

    if success:
        print(f"تم إغلاق المركز رقم #{ticket} بنجاح")
    else:
        print(f"تعذر إغلاق المركز رقم #{ticket}")
```

### المثال 2: الإغلاق بعد التحقق من الربح

```python
async def close_with_profit_check():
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

    # راقب الربح
    while True:
        profit = await sugar.get_floating_profit()
        print(f"الربح الحالي: ${profit:.2f}")

        # أغلق المركز إذا بلغ الربح 50 دولارًا أو بلغت الخسارة 20 دولارًا أو أكثر
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"أُغلق المركز عند ربح قدره ${profit:.2f}")
                break
            else:
                print("فشل الإغلاق، جارٍ إعادة المحاولة...")

        await asyncio.sleep(5)
```

### المثال 3: إغلاق عدة مراكز

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # افتح عدة مراكز
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"المركز {i+1}: #{ticket}")

    # أغلق كل مركز
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"أُغلق المركز رقم #{ticket}")
        else:
            print(f"تعذر إغلاق المركز رقم #{ticket}")
```

---

## الأخطاء الشائعة

**الخطأ 1: عدم التحقق من القيمة المعادة**
```python
# خطأ: افتراض أن الإغلاق ينجح دائمًا
await sugar.close_position(ticket)
# قد يظل المركز مفتوحًا إذا فشل الإغلاق!
```

**الحل:** تحقق دائمًا من القيمة المعادة
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"تعذر إغلاق المركز {ticket}")
    # تعامل مع الفشل (أعد المحاولة أو أرسل تنبيهًا، إلخ)
```

**الخطأ 2: محاولة إغلاق مركز مغلق مسبقًا**
```python
# أغلق المركز
await sugar.close_position(ticket)

# خطأ: محاولة الإغلاق مرة أخرى
await sugar.close_position(ticket)  # Returns False
```

**الحل:** تتبع المراكز التي أُغلقت
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# لاحقًا: تحقق قبل الإغلاق
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**الخطأ 3: تجاهل ظروف السوق**
```python
# السوق مغلق خلال عطلة نهاية الأسبوع
success = await sugar.close_position(ticket)  # Returns False
```

**الحل:** تحقق من ساعات السوق أو تعامل مع الحالة بطريقة مناسبة
```python
success = await sugar.close_position(ticket)

if not success:
    # قد يكون السوق مغلقًا أو توجد مشكلة في الاتصال أو غير ذلك
    print("فشل الإغلاق - تحقق من حالة السوق")
```

---

## نصائح احترافية

**النصيحة 1: استخدم try-except لزيادة موثوقية التنفيذ**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("تم إغلاق المركز")
    else:
        print("أعادت عملية الإغلاق False")

except Exception as e:
    print(f"استثناء أثناء الإغلاق: {e}")
```

**النصيحة 2: ادمج الإغلاق مع التحقق من ربح المركز**
```python
# احصل على الربح النهائي قبل الإغلاق
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"أُغلق المركز بربح: ${profit:.2f}")
```

**النصيحة 3: أغلق المراكز باستخدام رقم magic**
```python
# احصل على جميع المراكز
positions_data = await sugar._service.get_opened_orders()

# أغلق المراكز التي تحمل رقم magic محددًا
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"أُغلق المركز ذو رقم magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 انظر أيضًا

- [close_all_positions](close_all_positions.md) - إغلاق جميع المراكز المفتوحة
- [close_position_partial](close_position_partial.md) - إغلاق جزء من المركز
- [buy_market](../4.%20Simple_Trading/buy_market.md) - فتح مركز BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - فتح مركز SELL
