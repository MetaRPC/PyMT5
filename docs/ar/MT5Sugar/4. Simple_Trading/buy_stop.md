# وضع أمر BUY STOP (`buy_stop`)

> **طريقة MT5Sugar:** تضع أمر BUY STOP معلّقًا للشراء بسعر أعلى من السعر الحالي (دخول عند الاختراق).

**معلومات API:**

* **الطريقة:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **القيمة المُعادة:** رقم تذكرة الأمر (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def buy_stop(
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
| `price` | `float` | Yes | `0.0` | سعر الإيقاف (يجب أن يكون أعلى من ASK الحالي) |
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

- تنشئ أمر BUY STOP معلّقًا
- يُفعّل الأمر عندما يرتفع سعر ASK إلى المستوى المحدد
- يتحول تلقائيًا إلى صفقة شراء عند تفعيله
- يبقى الأمر معلّقًا حتى تفعيله أو إلغائه

**السلوكيات الرئيسية:**

- يجب أن يكون سعر BUY STOP أعلى من ASK الحالي
- يُستخدم لتداول الاختراق (الشراء عند اختراق السعر للمقاومة)
- يُنفذ بسعر السوق عند بلوغ سعر الإيقاف (وليس بالضرورة عند السعر المحدد نفسه)
- مفيد لاستراتيجيات تتبع الاتجاه

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.الأمرSend()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تنشئ Sugar طلب OrderSendRequest باستخدام TMT5_ORDER_TYPE_BUY_STOP
2. تستدعي Sugar الدالة Service.place_order() مع الطلب
3. تمرر Service الطلب إلى Account.order_send()
4. ترسل Account طلب gRPC إلى الطرفية
5. تتحقق Sugar من أن returned_code == 10009 (TRADE_RETCODE_DONE)
6. تُعيد الطريقة رقم تذكرة الأمر الموجود في `result.order`.
7. يبقى الأمر معلقًا حتى يصل السعر إلى مستوى الإيقاف

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `buy_stop()` في الحالات التالية:**

- تداول الاختراقات فوق المقاومة
- اتباع اتجاه صاعد (الشراء مع الزخم)
- تريد الدخول فقط إذا أكد السعر الاتجاه
- تطبيق استراتيجيات الاختراق

**لا تستخدمها في الحالات التالية:**

- يلزم تنفيذ الصفقة فورًا (استخدم `buy_market()`)
- تريد الشراء بسعر أقل (استخدم `buy_limit()`)
- قد ينعكس السعر قبل بلوغ مستوى الإيقاف
- في سوق عرضي (اختراقات كاذبة)

---

## 🔗 أمثلة

### المثال 1: دخول أساسي عند الاختراق

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # سعر ASK الحالي: 1.0850
    # المقاومة عند 1.0870
    # ضع BUY STOP أعلى المقاومة
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy عند 1.0875"
    )

    print(f"تم وضع أمر BUY STOP: #{ticket}")

# الناتج:
# تم وضع أمر BUY STOP: #123456793
```

### المثال 2: مستويات اختراق متعددة

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # السعر الحالي: 1.0850
# مستويات المقاومة الرئيسية
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # ضع BUY STOP أعلى قليلًا من كل مستوى مقاومة
        stop_price = resistance + 0.0005  # 5 نقطة أعلى

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP عند {stop_price}: #{ticket}")

    print(f"إجمالي أوامر الاختراق: {len(tickets)}")
```

### المثال 3: تتبع الاتجاه باستخدام BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

# جلب أعلى سعر حالي
    ask = await sugar.get_ask()

    # وضع BUY STOP على بُعد 20 نقطة أعلى السعر الحالي
    # (يُنفّذ فقط إذا استمر الاتجاه الصاعد)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 نقطة أعلى

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP عند {stop_price} (يؤكد الاتجاه الصاعد)")
    print(f"الأمر: #{ticket}")
```

---

## أخطاء شائعة

**الخطأ 1: السعر أقل من ASK الحالي**
```python
# خطأ: يجب أن يكون BUY STOP أعلى من السعر الحالي
# سعر ASK الحالي: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # أقل من السعر الحالي
except RuntimeError as e:
    print(e)  # "فشل الأمر: سعر غير صالح لأمر BUY STOP"
```

**الحل:** تأكد من أن سعر الإيقاف أعلى من ASK الحالي
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (above current)
ticket = await sugar.buy_stop(price=stop_price)
```

**الخطأ 2: الخلط بين BUY STOP وBUY LIMIT**
```python
# BUY LIMIT: الشراء بسعر أقل من السعر الحالي (سعر أفضل)
# BUY STOP: الشراء بسعر أعلى من السعر الحالي (اختراق)

# السعر الحالي: 1.0850

# LIMIT: الشراء إذا انخفض السعر إلى 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: الشراء إذا ارتفع السعر إلى 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**الخطأ 3: الاختراقات الكاذبة**
```python
# يلامس السعر مستوى الإيقاف ثم ينعكس
# الأمر gets triggered عند 1.0870, then price falls to 1.0850
# النتيجة: خسارة فورية

# تم وضع أمر الإيقاف عند 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# يقفز السعر إلى 1.0871 (triggers order)
# ينخفض السعر back to 1.0850 (loss)
```

**الحل:** ضع أمر الإيقاف بعد مستوى مهم مع ترك هامش مناسب
```python
# أضف هامشًا فوق مستوى المقاومة
resistance = 1.0870
buffer = 0.0005  # 5 pips buffer

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## نصائح مفيدة

**النصيحة 1: ادمج الأمر مع وقف الخسارة**
```python
# وضع BUY STOP مع خطة لإضافة SL فورًا
stop_price = 1.0870
stop_loss = 1.0850  # 20 نقطة أسفل entry

# وضع الأمر
ticket = await sugar.buy_stop(price=stop_price)

# بعد تنفيذ الأمر (وتحوله إلى صفقة)، أضف SL
# راقب الصفقة وعدّلها بعد فتحها
```

**النصيحة 2: استخدمها مع أعلى سعر يومي**
```python
# استراتيجية الاختراق: الشراء أعلى قمة الأمس
yesterday_high = 1.0865

# ضع BUY STOP على بُعد 5 نقاط أعلى
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 انظر أيضًا

- [sell_stop](sell_stop.md) - وضع أمر SELL STOP معلّق
- [buy_limit](buy_limit.md) - وضع أمر BUY LIMIT معلّق
- [buy_market](buy_market.md) - فتح صفقة شراء فورًا
