# فتح صفقة بيع بسعر السوق (`sell_market`)

> **طريقة MT5Sugar:** تفتح صفقة بيع بسعر السوق الحالي في استدعاء واحد.

**معلومات API:**

* **الطريقة:** `sugar.sell_market(symbol, volume, comment, magic)`
* **القيمة المُعادة:** رقم تذكرة الصفقة (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 معلمات الإدخال

| المعلمة | النوع | مطلوب | الافتراضي | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | رمز التداول (يُستخدم الرمز الافتراضي إذا لم تحدده) |
| `volume` | `float` | No | `0.01` | حجم الصفقة باللوت |
| `comment` | `str` | No | `""` | تعليق الأمر (يظهر في الطرفية) |
| `magic` | `int` | No | `0` | رقم سحري لتعريف الأمر |

---

## القيمة المُعادة

| النوع | الوصف |
|------|-------------|
| `int` | رقم تذكرة الصفقة (معرّف فريد) |

**الاستثناءات:**

- `ValueError` إذا لم يُحدد الرمز ولم يُعيّن رمز افتراضي
- `RuntimeError` إذا فشل تنفيذ الأمر (returned_code != 10009)

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب سعر BID الحالي من الطرفية
- تنشئ طلب أمر بيع فوري
- تنفذ الأمر مع سماحية انزلاق قدرها 10 نقاط
- القيمة المُعادة رقم التذكرة عند النجاح

**السلوكيات الرئيسية:**

- SELL = ربح عند انخفاض السعر
- تستخدم سعر BID (السعر الأقل)
- الافتراضي الانزلاق: 10 نقاط
- ترفع استثناءً إذا فشل الأمر
- تُفتح الصفقة فورًا بسعر السوق

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.sell_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.الأمرSend()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تجلب Sugar بيانات tick الحالية عبر طبقة Service
2. تنشئ Sugar طلب OrderSendRequest باستخدام TMT5_ORDER_TYPE_SELL
3. تستدعي Sugar الدالة Service.place_order() مع الطلب
4. تحيل Service الطلب إلى Account.order_send()
5. ترسل Account طلب gRPC إلى الطرفية
6. تتحقق Sugar من أن returned_code == 10009 (TRADE_RETCODE_DONE)
7. تُعيد الطريقة رقم التذكرة الموجود في `result.order`.

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `sell_market()` في الحالات التالية:**

- تتوقع انخفاض السعر
- تحتاج إلى تنفيذ الصفقة فورًا
- لا تحتاج إلى وقف الخسارة أو جني الأرباح (دخول بسيط)
- تنشئ استراتيجيات تداول أساسية

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى SL/TP عند الدخول (استخدم `sell_market_with_sltp()`)
- تريد الدخول عند سعر محدد (استخدم `sell_limit()` أو `sell_stop()`)
- السوق مغلق أو السيولة منخفضة
- السعر يتحرك بسرعة كبيرة (فكر في استخدام الأوامر المعلقة)

---

## 🔗 أمثلة

### المثال 1: صفقة بيع أساسية

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # فتح صفقة بيع بحجم افتراضي (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"تم فتح الصفقة: #{ticket}")

# الناتج:
# تم فتح الصفقة: #123456790
```

### المثال 2: SELL مع معلمات مخصصة

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # فتح 0.1 lot صفقة بيع على GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"بيع GBPUSD: رقم التذكرة #{ticket}")
```

### المثال 3: استراتيجية التحوط (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # فتح صفقات متعاكسة للتحوط
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"تم فتح التحوط: BUY #{buy_ticket}، SELL #{sell_ticket}")

        # مراقبة الجانب الرابح وإغلاقه لاحقًا
        balance = await sugar.get_balance()
        print(f"الرصيد: ${balance}")

    except RuntimeError as e:
        print(f"فشل التحوط: {e}")
```

---

## أخطاء شائعة

**الخطأ 1: الخلط بين BUY وSELL**
```python
# خطأ: الاعتقاد بأن SELL تعني البيع لإغلاق الصفقة
# تفتح SELL صفقة جديدة تحقق ربحًا عند انخفاض السعر
ticket = await sugar.sell_market()  # Opens new صفقة بيع

# لإغلاق المركز، استخدم `close_position()` بدلًا من ذلك
await sugar.close_position(ticket)
```

**الحل:** تذكر أن SELL تفتح صفقة بيع
```python
# فتح صفقة بيع (SELL)
sell_ticket = await sugar.sell_market()  # Profit if price drops

# إغلاق تلك الصفقة
await sugar.close_position(sell_ticket)
```

**الخطأ 2: الخلط ذهنيًا بين ASK وBID**
```python
# تستخدم SELL سعر BID (الأقل)
# إذا كانت الأسعار الحالية: BID=1.08430 وASK=1.08445
# تفتح SELL عند 1.08430 (BID)
# تحقق ربحًا إذا انخفض السعر دون 1.08430
```

**الحل:** تذكر: تستخدم SELL سعر BID وBUY سعر ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# تفتح SELL بسعر BID
sell_ticket = await sugar.sell_market()  # Opens عند 1.08430
```

**الخطأ 3: توقع اتجاه خاطئ للربح**
```python
# خطأ: توقع الربح عند ارتفاع السعر
ticket = await sugar.sell_market()
# تحرك السعر من 1.0843 → 1.0850
# النتيجة: خسارة (وليست ربحًا)

# صحيح: تحقق الربح عند انخفاض السعر
ticket = await sugar.sell_market()
# تحرك السعر من 1.0843 → 1.0835
# النتيجة: ربح
```

---

## نصائح مفيدة

**النصيحة 1: Check trend before SELL**
```python
# تقاطع المتوسط المتحرك البسيط لتحديد الاتجاه
current_price = await sugar.get_bid()

# استخدم SELL عندما يكون السعر دون المتوسط المتحرك (اتجاه هابط)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**النصيحة 2: ادمج ذلك مع مراقبة الصفقات**
```python
import asyncio

# افتح صفقة SELL وراقب الربح
ticket = await sugar.sell_market(volume=0.1)

# تابع ربح الصفقة حتى بلوغ الهدف
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # position no longer open
    print(f"الربح الحالي: ${pos.profit:.2f}")

    # أغلق الصفقة عند بلوغ هدف الربح
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**النصيحة 3: تحقّق من Spread قبل SELL**
```python
# تحقق من انخفاض الفارق السعري قبل البيع
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips for EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"الفارق السعري واسع جدًا للبيع: {spread}")
```

---

## 📚 انظر أيضًا

- [buy_market](buy_market.md) - فتح صفقة شراء عند market
- [sell_limit](sell_limit.md) - وضع أمر SELL LIMIT معلّق
- [sell_stop](sell_stop.md) - وضع أمر SELL STOP معلّق
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - فتح SELL مع SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - إغلاق الصفقة باستخدام رقم التذكرة
