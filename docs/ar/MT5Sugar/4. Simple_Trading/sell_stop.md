# وضع أمر SELL STOP (`sell_stop`)

> **طريقة MT5Sugar:** تضع أمر SELL STOP معلّقًا للبيع بسعر أقل من السعر الحالي (دخول عند الكسر الهابط).

**معلومات API:**

* **الطريقة:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **القيمة المُعادة:** رقم تذكرة الأمر (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def sell_stop(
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
| `price` | `float` | Yes | `0.0` | سعر الإيقاف (يجب أن يكون أقل من BID الحالي) |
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

- تنشئ أمر SELL STOP معلّقًا
- يُفعّل الأمر عندما ينخفض سعر BID إلى المستوى المحدد
- يتحول تلقائيًا إلى صفقة بيع عند تفعيله
- يبقى الأمر معلّقًا حتى تفعيله أو إلغائه

**السلوكيات الرئيسية:**

- يجب أن يكون سعر SELL STOP أقل من BID الحالي
- يُستخدم لتداول الكسر الهابط (البيع عند كسر السعر للدعم)
- يُنفذ بسعر السوق عند بلوغ سعر الإيقاف (وليس بالضرورة عند السعر المحدد نفسه)
- مفيد لاستراتيجيات تتبع الاتجاه وكسر الدعم

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.الأمرSend()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تنشئ Sugar طلب OrderSendRequest باستخدام TMT5_ORDER_TYPE_SELL_STOP
2. تستدعي Sugar الدالة Service.place_order() مع الطلب
3. تمرر Service الطلب إلى Account.order_send()
4. ترسل Account طلب gRPC إلى الطرفية
5. تتحقق Sugar من أن returned_code == 10009 (TRADE_RETCODE_DONE)
6. تُعيد الطريقة رقم تذكرة الأمر الموجود في `result.order`.
7. يبقى الأمر معلقًا حتى يصل السعر إلى مستوى الإيقاف

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `sell_stop()` في الحالات التالية:**

- تداول الكسور الهابطة أسفل الدعم
- اتباع اتجاه هابط (البيع مع الزخم)
- تريد الدخول فقط إذا أكد السعر الاتجاه
- تطبيق استراتيجيات الكسر الهابط

**لا تستخدمها في الحالات التالية:**

- يلزم تنفيذ الصفقة فورًا (استخدم `sell_market()`)
- تريد البيع بسعر أعلى (استخدم `sell_limit()`)
- قد ينعكس السعر قبل بلوغ مستوى الإيقاف
- في سوق عرضي (كسور هابطة كاذبة)

---

## 🔗 أمثلة

### المثال 1: دخول أساسي عند الكسر الهابط

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # سعر BID الحالي: 1.0850
    # Support عند 1.0830
    # ضع SELL STOP أسفل الدعم
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell عند 1.0825"
    )

    print(f"تم وضع أمر SELL STOP: #{ticket}")

# الناتج:
# تم وضع أمر SELL STOP: #123456794
```

### المثال 2: مستويات دعم متعددة

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # السعر الحالي: 1.0850
# مستويات الدعم الرئيسية
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # ضع SELL STOP أسفل قليلًا من كل مستوى دعم
        stop_price = support - 0.0005  # 5 نقطة أسفل

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP عند {stop_price}: #{ticket}")

    print(f"إجمالي أوامر الكسر الهابط: {len(tickets)}")
```

### المثال 3: تتبع الاتجاه باستخدام SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

# جلب أدنى سعر حالي
    bid = await sugar.get_bid()

    # وضع SELL STOP على بُعد 20 نقطة أسفل السعر الحالي
    # (يُنفّذ فقط إذا استمر الاتجاه الهابط)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 نقطة أسفل

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP عند {stop_price} (يؤكد الاتجاه الهابط)")
    print(f"الأمر: #{ticket}")
```

---

## أخطاء شائعة

**الخطأ 1: السعر أعلى من BID الحالي**
```python
# خطأ: يجب أن يكون SELL STOP أقل من السعر الحالي
# سعر BID الحالي: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # أعلى السعر الحالي
except RuntimeError as e:
    print(e)  # "فشل الأمر: سعر غير صالح لأمر SELL STOP"
```

**الحل:** تأكد من أن سعر الإيقاف أقل من BID الحالي
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (below current)
ticket = await sugar.sell_stop(price=stop_price)
```

**الخطأ 2: الخلط بين SELL STOP وSELL LIMIT**
```python
# SELL LIMIT: البيع أعلى السعر الحالي (بسعر أفضل)
# SELL STOP: البيع أسفل السعر الحالي (كسر هابط)

# السعر الحالي: 1.0850

# LIMIT: البيع إذا ارتفع السعر إلى 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: البيع إذا انخفض السعر إلى 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**الخطأ 3: الكسور الهابطة الكاذبة**
```python
# يلامس السعر مستوى الإيقاف ثم ينعكس
# الأمر gets triggered عند 1.0830, then price rises to 1.0850
# النتيجة: خسارة فورية

# تم وضع أمر الإيقاف عند 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# يقفز السعر إلى 1.0829 (triggers order)
# يرتفع السعر back to 1.0850 (loss)
```

**الحل:** ضع أمر الإيقاف بعد مستوى مهم مع ترك هامش مناسب
```python
# أضف هامشًا أسفل مستوى الدعم
support = 1.0830
buffer = 0.0005  # 5 pips buffer

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## نصائح مفيدة

**النصيحة 1: استخدمها مع أدنى سعر يومي**
```python
# استراتيجية الكسر الهابط: البيع أسفل قاع الأمس
yesterday_low = 1.0835

# ضع SELL STOP على بُعد 5 نقاط أسفل
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**النصيحة 2: ادمجه مع أطر زمنية متعددة**
```python
# ضع SELL STOP أسفل الدعم on multiple timeframes
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# استخدم أقوى مستويات الدعم (أدناها)
main_support = min(h4_support, h1_support, m15_support)

# ضع الأمر أسفل أقوى مستوى دعم
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 انظر أيضًا

- [buy_stop](buy_stop.md) - وضع أمر BUY STOP معلّق
- [sell_limit](sell_limit.md) - وضع أمر SELL LIMIT معلّق
- [sell_market](sell_market.md) - فتح صفقة بيع فورًا

