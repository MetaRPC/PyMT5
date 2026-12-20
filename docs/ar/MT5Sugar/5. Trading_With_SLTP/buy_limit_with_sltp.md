# وضع BUY LIMIT مع SL/TP (`buy_limit_with_sltp`)

> **طريقة MT5Sugar:** تضع أمر BUY LIMIT معلّقًا مع Stop Loss وTake Profit.

**معلومات API:**

* **الطريقة:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **القيمة المُعادة:** رقم تذكرة الأمر (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | نعم | `0.0` | سعر الحد (يجب أن يكون أقل من ASK الحالي) |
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

- تضع أمر BUY LIMIT بسعر أقل من السعر الحالي
- تعيّن SL/TP على الأمر المعلق
- عند تنفيذ الأمر، يصبح SL/TP نشطًا تلقائيًا
- تدعم الأسعار المطلقة والمسافات بالنقاط من سعر الدخول

**السلوكيات الرئيسية:**

- يجب أن يكون سعر BUY LIMIT أقل من ASK الحالي
- يُحسب SL/TP من سعر الدخول (وليس السعر الحالي)
- في BUY: يكون SL أسفل الدخول وTP أعلاه
- يستخدم حساب المسافة بالنقاط سعر الدخول مرجعًا
- يبقى الأمر معلقًا حتى يصل السعر إلى المستوى المحدد

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.buy_limit_with_sltp()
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
3. تحسب SL/TP انطلاقًا من سعر الدخول: SL = price - (نقاط × point × 10), TP = price + (نقاط × point × 10)
4. تنشئ OrderSendRequest باستخدام TMT5_ORDER_TYPE_BUY_LIMIT وSL/TP
5. ترسل الأمر عبر Service ثم Account ثم gRPC
6. تعيد تذكرة الأمر، ويبقى الأمر معلقًا

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `buy_limit_with_sltp()` في الحالات التالية:**

- تريد الشراء بسعر أقل مع إدارة مخاطر تلقائية
- تخطط للدخول مع SL/TP محددين مسبقًا
- استراتيجية الشراء عند الانخفاض مع الحماية
- تجهز الأوامر قبل تحرك السوق

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى دخول فوري (استخدم `buy_market_with_sltp()`)
- تريد تعديل SL/TP بعد تنفيذ الأمر
- قد لا يصل السعر إلى مستوى الحد

---

## 🔗 أمثلة

### المثال 1: الشراء عند الانخفاض مع حماية بالنقاط

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # سعر ASK الحالي: 1.0850
    # وضع BUY LIMIT عند 1.0840 مع SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 نقطة أسفل 1.0840 الدخول
        tp_pips=100,  # 100 نقطة أعلى 1.0840 الدخول
        comment="شراء عند الانخفاض مع الحماية"
    )

    print(f"أمر BUY LIMIT: #{ticket} عند 1.0840")
    print(f"عند التنفيذ: SL=1.0790, TP=1.0940")
```

### المثال 2: الدخول عند مستوى الدعم

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # الدعم عند 1.0820
    support = 1.0820

    # وضع BUY LIMIT عند الدعم مع أسعار مطلقة لـ SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 نقطة أسفل support
        tp=support + 0.0100,  # TP 100 نقطة أعلى
        comment="ارتداد من الدعم"
    )

    print(f"الأمر عند الدعم {support}: #{ticket}")
```

### المثال 3: تداول الشبكة مع الحماية

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # سعر ASK الحالي: 1.0850
    # وضع شبكة من أوامر BUY LIMIT أسفل السعر الحالي
    base_price = 1.0840
    grid_step = 0.0010  # 10 نقاط

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} عند {entry_price}"
        )
        tickets.append(ticket)
        print(f"أمر الشبكة #{ticket} عند {entry_price}")

    print(f"إجمالي أوامر الشبكة: {len(tickets)}")
```

---

## أخطاء شائعة

**الخطأ 1: استخدام السعر الحالي لحساب SL/TP**
```python
# خطأ: حساب SL/TP انطلاقًا من السعر الحالي
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# خطأ: يجب حساب SL/TP نسبةً إلى الدخول (1.0840)، وليس السعر الحالي (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # خطأ: Based on السعر الحالي
    tp=ask + 0.0100   # خطأ: Based on السعر الحالي
)
```

**الحل:** احسب SL/TP انطلاقًا من سعر الدخول أو استخدم النقاط
```python
entry_price = 1.0840

# الخيار 1: استخدام النقاط (حساب تلقائي انطلاقًا من سعر الدخول)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# الخيار 2: الحساب انطلاقًا من سعر الدخول
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # انطلاقًا من سعر الدخول
    tp=entry_price + 0.0100   # انطلاقًا من سعر الدخول
)
```

**الخطأ 2: سعر الدخول أعلى من ASK الحالي**
```python
# خطأ: يجب أن يكون BUY LIMIT أقل من السعر الحالي
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Above ASK الحالي
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "فشل الأمر: سعر غير صالح"
```

**الحل:** Ensure limit price below ASK الحالي
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (below)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**الخطأ 3: نسيان اتجاه SL/TP**
```python
# خطأ: SL أعلى الدخول وTP أسفله (الاتجاه معكوس!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # خطأ: أعلى سعر الدخول
    tp=1.0830   # خطأ: أسفل سعر الدخول
)
```

**الحل:** BUY = SL below, TP above
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # أسفل سعر الدخول
    tp=entry + 0.0100   # أعلى سعر الدخول
)
```

---

## نصائح مفيدة

**النصيحة 1: استخدم النقاط لضبط الأوامر بدقة**
```python
# تحسب النقاط قيم SL/TP الصحيحة تلقائيًا انطلاقًا من سعر الدخول
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # ستكون القيمة 1.0790
    tp_pips=100,  # ستكون القيمة 1.0940
    comment="إعداد واضح"
)
```

**النصيحة 2: وضع الأوامر مسبقًا عند مستويات معروفة**
```python
# التقويم الاقتصادي: الدعم عند 1.0820
# وضع الأمر قبل وصول السوق إلى المستوى
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="موضوع مسبقًا عند الدعم"
)
# ينتظر الأمر حتى ينخفض السعر to 1.0820
```

**النصيحة 3: التحقق من حالة الأمر لاحقًا**
```python
# وضع الأمر
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# لاحقًا: التحقق مما إذا تم تنفيذ الأمر
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"تم تنفيذ الأمر {ticket} وأصبح الآن صفقة")
        break

if not filled:
    print(f"لا يزال الأمر {ticket} معلقًا")
```

---

## 📚 انظر أيضًا

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT مع SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY بسعر السوق مع SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - أمر BUY LIMIT دون SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - تعديل SL/TP بعد التنفيذ
