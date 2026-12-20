# وضع أمر SELL LIMIT (`sell_limit`)

> **طريقة MT5Sugar:** تضع أمر SELL LIMIT معلّقًا للبيع بسعر أعلى من السعر الحالي.

**معلومات API:**

* **الطريقة:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **القيمة المُعادة:** رقم تذكرة الأمر (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 معلمات الإدخال

| المعلمة | النوع | مطلوب | الافتراضي | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | رمز التداول (يُستخدم الرمز الافتراضي إذا لم تحدده) |
| `volume` | `float` | No | `0.01` | حجم الأمر باللوت |
| `price` | `float` | Yes | `0.0` | سعر الحد (يجب أن يكون أعلى من BID الحالي) |
| `comment` | `str` | No | `""` | تعليق الأمر (يظهر في الطرفية) |
| `magic` | `int` | No | `0` | رقم سحري لتعريف الأمر |

---

## القيمة المُعادة

| النوع | الوصف |
|------|-------------|
| `int` | رقم تذكرة الأمر (معرّف فريد) |

**الاستثناءات:**

- `ValueError` إذا لم يُحدد الرمز ولم يُعيّن رمز افتراضي
- `RuntimeError` إذا فشل وضع الأمر (returned_code != 10009)

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تنشئ أمر SELL LIMIT معلّقًا
- يُفعّل الأمر عندما يرتفع سعر BID إلى المستوى المحدد
- يتحول تلقائيًا إلى صفقة بيع عند تفعيله
- يبقى الأمر معلّقًا حتى تفعيله أو إلغائه

**السلوكيات الرئيسية:**

- يجب أن يكون سعر SELL LIMIT أعلى من BID الحالي
- لا يُنفذ الأمر إلا عند السعر المحدد أو بسعر أفضل
- يُستخدم للبيع بسعر أعلى (البيع عند الارتفاع)
- لا يستخدم الانزلاق السعري (يُنفذ أمر الحد عند السعر المحدد)

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.الأمرSend()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تنشئ Sugar طلب OrderSendRequest باستخدام TMT5_ORDER_TYPE_SELL_LIMIT
2. تستدعي Sugar الدالة Service.place_order() مع الطلب
3. تمرر Service الطلب إلى Account.order_send()
4. ترسل Account طلب gRPC إلى الطرفية
5. تتحقق Sugar من أن returned_code == 10009 (TRADE_RETCODE_DONE)
6. تُعيد الطريقة رقم تذكرة الأمر الموجود في `result.order`.
7. يبقى الأمر معلّقًا في الطرفية حتى بلوغ السعر المحدد

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `sell_limit()` في الحالات التالية:**

- تريد البيع بسعر أعلى (انتظر ارتفاع السعر)
- تخطط للدخول قبل وصول السعر إلى المستوى
- توقع ارتفاع السعر ثم انخفاضه (البيع عند القمة)
- تطبق استراتيجية البيع عند الارتفاع

**لا تستخدمها في الحالات التالية:**

- يلزم تنفيذ الصفقة فورًا (استخدم `sell_market()`)
- تريد البيع بسعر أقل من السعر الحالي (استخدم `sell_stop()`)
- قد لا يصل السعر أبدًا إلى مستوى الحد (فكر في أمر سوق)

---

## 🔗 أمثلة

### المثال 1: Basic Sell Limit الأمر

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # سعر BID الحالي: 1.0850
    # وضع SELL LIMIT عند 1.0860 (أعلى من السعر الحالي)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally عند 1.0860"
    )

    print(f"تم وضع أمر SELL LIMIT: #{ticket}")

# الناتج:
# تم وضع أمر SELL LIMIT: #123456792
```

### المثال 2: أهداف جني الأرباح

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # فتح صفقة شراء أولًا
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"صفقة شراء: #{buy_ticket}")

# استخدم أوامر SELL LIMIT لتحديد أهداف جني الربح
    # السعر الحالي: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # جني الأرباح 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # جني الأرباح 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # جني الأرباح 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP عند {price}"
        )
        print(f"هدف الربح #{ticket} عند {price}")
```

### المثال 3: البيع عند مستوى المقاومة

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # مستوى مقاومة معروف
    resistance = 1.0900

    # السعر الحالي
    bid = await sugar.get_bid()

    # ضع الأمر فقط إذا كان السعر دون المقاومة
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell عند resistance"
        )
        print(f"SELL LIMIT عند المقاومة {resistance}: #{ticket}")

        # المسافة إلى المقاومة
        pips_away = (resistance - bid) / 0.0001
        print(f"المسافة إلى المقاومة: {pips_away:.1f} نقطة")
    else:
        print("السعر تجاوز مستوى المقاومة بالفعل")
```

---

## أخطاء شائعة

**الخطأ 1: السعر أقل من BID الحالي**
```python
# خطأ: يجب أن يكون SELL LIMIT أعلى من السعر الحالي
# سعر BID الحالي: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # أقل من السعر الحالي
except RuntimeError as e:
    print(e)  # "فشل الأمر: سعر غير صالح لأمر SELL LIMIT"
```

**الحل:** تأكد من أن سعر الحد أعلى من BID الحالي
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (above current)
ticket = await sugar.sell_limit(price=limit_price)
```

**الخطأ 2: الخلط بين SELL LIMIT وإغلاق صفقة BUY**
```python
# خطأ: Thinking SELL LIMIT will close a صفقة شراء
buy_ticket = await sugar.buy_market()

# هذا لا يغلق صفقة الشراء
# ينشئ هذا أمر SELL LIMIT معلّقًا جديدًا
sell_ticket = await sugar.sell_limit(price=1.0870)

# To close صفقة شراء, use:
await sugar.close_position(buy_ticket)
```

**الخطأ 3: اختيار سعر بعيد جدًا عن السعر الحالي**
```python
# الأمر may never fill if price too far away
bid = await sugar.get_bid()  # 1.0850

# وضع الأمر على بُعد 500 نقطة أعلى السعر (قد لا يصل إليه أبدًا)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# الأمر sits pending indefinitely
```

**الحل:** استخدم أهدافًا سعرية واقعية
```python
bid = await sugar.get_bid()

# هدف معقول: من 20 إلى 50 نقطة أعلى السعر
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## نصائح مفيدة

**النصيحة 1: استراتيجية البيع الشبكي**
```python
# وضع عدة أوامر SELL LIMIT أعلى السعر الحالي
bid = await sugar.get_bid()

# أنشئ شبكة بفواصل 10 نقاط
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"مستوى الشبكة {i}: {price}")
```

**النصيحة 2: ادمجه مع مستويات الدعم والمقاومة**
```python
# التحليل الفني: وضع الأمر عند المقاومة
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# وضع SELL LIMIT عند nearest resistance above
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance عند {level}"
        )
        print(f"تم وضع الأمر عند المقاومة: {level}")
        break
```

---

## 📚 انظر أيضًا

- [buy_limit](buy_limit.md) - وضع أمر BUY LIMIT معلّق
- [sell_stop](sell_stop.md) - وضع أمر SELL STOP معلّق
- [sell_market](sell_market.md) - فتح صفقة بيع فورًا
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT مع SL/TP
