# وضع SELL LIMIT مع SL/TP (`sell_limit_with_sltp`)

> **طريقة MT5Sugar:** تضع أمر SELL LIMIT معلّقًا مع Stop Loss وTake Profit.

**معلومات API:**

* **الطريقة:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **القيمة المُعادة:** رقم تذكرة الأمر (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 معلمات الإدخال

| المعلمة | النوع | مطلوب | الافتراضي | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | لا | `None` | رمز التداول (يُستخدم الافتراضي إذا لم تحدده) |
| `volume` | `float` | لا | `0.01` | حجم الأمر باللوت |
| `price` | `float` | نعم | `0.0` | سعر الحد (يجب أن يكون أعلى من BID الحالي) |
| `sl` | `Optional[float]` | لا | `None` | سعر Stop Loss (سعر مطلق) |
| `tp` | `Optional[float]` | لا | `None` | سعر Take Profit (سعر مطلق) |
| `sl_pips` | `Optional[float]` | لا | `None` | Stop Loss بالنقاط من سعر الدخول (بديل للمعلمة sl) |
| `tp_pips` | `Optional[float]` | لا | `None` | Take Profit بالنقاط من سعر الدخول (بديل للمعلمة tp) |
| `comment` | `str` | لا | `""` | تعليق الأمر (يظهر في الطرفية) |
| `magic` | `int` | لا | `0` | رقم سحري لتعريف الأمر |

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

- تضع أمر SELL LIMIT بسعر أعلى من السعر الحالي
- تعيّن SL/TP على الأمر المعلق
- عند تنفيذ الأمر، يصبح SL/TP نشطًا تلقائيًا
- تدعم الأسعار المطلقة والمسافات بالنقاط من سعر الدخول

**السلوكيات الرئيسية:**

- يجب أن يكون سعر SELL LIMIT أعلى من BID الحالي
- يُحسب SL/TP من سعر الدخول (وليس السعر الحالي)
- في SELL: يكون SL أعلى الدخول وTP أسفله
- يستخدم حساب المسافة بالنقاط سعر الدخول مرجعًا
- يبقى الأمر معلقًا حتى يصل السعر إلى المستوى المحدد

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.sell_limit_with_sltp()
    ↓ if نقاط provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from سعر الدخول
    ↓ builds OrderSendRequest مع SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تتحقق Sugar من معلمة سعر الدخول
2. إذا تم تحديد sl_pips أو tp_pips، تجلب معلومات الرمز لمعرفة قيمة point
3. تحسب SL/TP انطلاقًا من سعر الدخول: SL = price + (نقاط × point × 10), TP = price - (نقاط × point × 10)
4. تنشئ OrderSendRequest باستخدام TMT5_ORDER_TYPE_SELL_LIMIT وSL/TP
5. ترسل الأمر عبر Service ثم Account ثم gRPC
6. تعيد تذكرة الأمر، ويبقى الأمر معلقًا

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `sell_limit_with_sltp()` في الحالات التالية:**

- تريد البيع بسعر أعلى مع إدارة تلقائية للمخاطر
- تخطط للدخول مع SL/TP محددين مسبقًا
- استراتيجية البيع عند الارتفاع مع الحماية
- تجهز الأوامر قبل تحرك السوق

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى دخول فوري (استخدم `sell_market_with_sltp()`)
- تريد تعديل SL/TP بعد تنفيذ الأمر
- قد لا يصل السعر إلى مستوى الحد

---

## 🔗 أمثلة

### المثال 1: البيع عند الارتفاع مع الحماية بالنقاط

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # سعر BID الحالي: 1.0850
    # وضع SELL LIMIT عند 1.0870 مع SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 نقطة أعلى 1.0870 الدخول
        tp_pips=100,  # 100 نقطة أسفل 1.0870 الدخول
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT order: #{ticket} عند 1.0870")
    print(f"عند التنفيذ: SL=1.0920, TP=1.0770")
```

### المثال 2: الدخول عند مستوى المقاومة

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

    # المقاومة عند 1.0900
    resistance = 1.0900

    # وضع SELL LIMIT عند المقاومة مع أسعار مطلقة لـ SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 نقطة أعلى resistance
        tp=resistance - 0.0100,  # TP أسفل سعر الدخول بـ 100 نقطة
        comment="Resistance rejection"
    )

    print(f"الأمر عند المقاومة {resistance}: #{ticket}")
```

### المثال 3: سُلّم أهداف الربح

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # فتح صفقة SELL أولًا
    sell_ticket = await sugar.sell_market(volume=0.3)

    # ثم وضع أوامر SELL LIMIT كأهداف للربح
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 نقاط: close 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 نقاط: close 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 نقاط: close 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"الهدف عند {entry}"
        )
        tickets.append(ticket)
        print(f"هدف الربح رقم {ticket} عند {entry}")
```

---

## أخطاء شائعة

**الخطأ 1: Entry price below BID الحالي**
```python
# خطأ: يجب أن يكون SELL LIMIT أعلى من السعر الحالي
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Below BID الحالي
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "فشل الأمر: سعر غير صالح"
```

**الحل:** Ensure limit price above BID الحالي
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (above)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**الخطأ 2: اتجاه SL/TP غير صحيح لصفقة SELL**
```python
# خطأ: SL أسفل الدخول وTP أعلاه (الاتجاه معكوس!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # خطأ: أسفل سعر الدخول
    tp=1.0900   # خطأ: أعلى سعر الدخول
)
```

**الحل:** SELL = SL above, TP below
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # أعلى سعر الدخول (1.0920)
    tp=entry - 0.0100   # أسفل سعر الدخول (1.0770)
)
```

**الخطأ 3: الحساب انطلاقًا من السعر الحالي بدلًا من سعر الدخول**
```python
# خطأ: يجب حساب SL/TP نسبةً إلى سعر الدخول وليس السعر الحالي
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # خطأ: From current (1.0900)
    tp=bid - 0.0100   # خطأ: From current (1.0750)
)
# عند تنفيذ الأمر عند 1.0870، لن يبعد SL سوى 30 نقطة!
```

**الحل:** استخدم النقاط أو احسب انطلاقًا من سعر الدخول
```python
entry = 1.0870

# الخيار 1: استخدام النقاط (حساب تلقائي)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 نقاط من سعر الدخول
    tp_pips=100   # 100 نقاط من سعر الدخول
)

# الخيار 2: الحساب انطلاقًا من سعر الدخول
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # انطلاقًا من سعر الدخول
    tp=entry - 0.0100   # انطلاقًا من سعر الدخول
)
```

---

## نصائح مفيدة

**النصيحة 1: Pre-place orders عند key levels**
```python
# وضع الأوامر قبل وصول السوق إلى المقاومة
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R عند {resistance}"
    )
    tickets.append(ticket)

print(f"تم وضع {len(tickets)} أمر مقاومة")
```

**النصيحة 2: SL متغير بناءً على المسافة من سعر الدخول**
```python
# SL أقرب للأهداف الأقرب
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Close target = tight SL
    (1.0880, 40),  # Medium target = medium SL
    (1.0900, 50)   # Far target = wider SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**النصيحة 3: الدمج مع زيادة حجم الصفقة تدريجيًا**
```python
# فتح صفقة صغيرة وإضافة صفقات أخرى بأوامر LIMIT
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# إضافة صفقات إذا ارتفع السعر إلى المقاومة
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 نقطة أعلى
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"الأولى: #{initial}, الإضافية: #{add_on}")
```

---

## 📚 انظر أيضًا

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT مع SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL بسعر السوق مع SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - أمر SELL LIMIT دون SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - تعديل SL/TP بعد التنفيذ
