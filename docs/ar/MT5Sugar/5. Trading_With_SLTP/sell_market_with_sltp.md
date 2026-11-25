# فتح صفقة بيع مع SL/TP (`sell_market_with_sltp`)

> **طريقة MT5Sugar:** تفتح صفقة بيع بسعر السوق وتعيّن Stop Loss وTake Profit في استدعاء واحد.

**معلومات API:**

* **الطريقة:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **القيمة المُعادة:** رقم تذكرة الصفقة (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | لا | `0.01` | حجم الصفقة باللوت |
| `sl` | `Optional[float]` | لا | `None` | سعر Stop Loss (سعر مطلق) |
| `tp` | `Optional[float]` | لا | `None` | سعر Take Profit (سعر مطلق) |
| `sl_pips` | `Optional[float]` | لا | `None` | Stop Loss بالنقاط (بديل للمعلمة sl) |
| `tp_pips` | `Optional[float]` | لا | `None` | Take Profit بالنقاط (بديل للمعلمة tp) |
| `comment` | `str` | لا | `""` | تعليق الأمر (يظهر في الطرفية) |
| `magic` | `int` | لا | `0` | رقم سحري لتعريف الأمر |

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

- تفتح صفقة بيع بسعر BID الحالي
- تعيّن Stop Loss وTake Profit تلقائيًا
- تدعم تحديد الأسعار المطلقة أو المسافة بالنقاط
- تحسب SL/TP من النقاط باستخدام قيمة point للرمز

**السلوكيات الرئيسية:**

- في SELL: يكون SL أعلى الدخول وTP أسفله
- يمكن استخدام الأسعار المطلقة (sl وtp) أو المسافات بالنقاط (sl_pips وtp_pips)
- حساب النقاط: SL = bid + (نقاط × point × 10), TP = bid - (نقاط × point × 10)
- تجلب معلومات الرمز عند استخدام النقاط
- الافتراضي الانزلاق: 10 نقاط

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.sell_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if نقاط provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest مع SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تجلب Sugar بيانات tick الحالية (سعر BID)
2. إذا تم تحديد sl_pips أو tp_pips، تجلب معلومات الرمز لمعرفة قيمة point
3. تحسب أسعار SL/TP: SL = bid + (نقاط × point × 10), TP = bid - (نقاط × point × 10)
4. تنشئ OrderSendRequest مع حقلي stop_loss وtake_profit
5. ترسل الأمر عبر Service ثم Account ثم gRPC
6. تعيد رقم التذكرة عند النجاح

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `sell_market_with_sltp()` في الحالات التالية:**

- تحتاج إلى إدارة المخاطر منذ الدخول (SL/TP مطلوبان)
- تريد تحديد SL/TP بالنقاط (أسهل من حساب الأسعار)
- تطبق استراتيجيات آلية بنسبة ثابتة للمخاطرة إلى العائد
- توقع انخفاض السعر مع مخاطرة محددة

**لا تستخدمها في الحالات التالية:**

- تريد إضافة SL/TP لاحقًا (استخدم `sell_market()` ثم `modify_position_sltp()`)
- تحتاج إلى منطق معقد لتعديل الأمر
- لا تحتاج إلى SL/TP عند فتح الصفقة

---

## 🔗 أمثلة

### المثال 1: استخدام النقاط (موصى به)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # فتح صفقة SELL مع SL بمقدار 50 نقطة وTP بمقدار 100 نقطة
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 نقطة أعلى الدخول
        tp_pips=100,  # Take Profit 100 نقطة أسفل الدخول
        comment="1:2 risk/reward"
    )

    print(f"تم فتح صفقة SELL: #{ticket}")
    print(f"SL: 50 نقاط, TP: 100 نقاط (1:2 م/ع)")

# الناتج:
# تم فتح صفقة SELL: #123456796
# SL: 50 نقاط, TP: 100 نقاط (1:2 م/ع)
```

### المثال 2: استخدام الأسعار المطلقة

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Get السعر الحالي
    bid = await sugar.get_bid()  # 1.0850

    # فتح صفقة SELL بأسعار محددة لـ SL/TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss عند 1.0900 (above الدخول)
        tp=1.0750,  # Take Profit عند 1.0750 (below الدخول)
        comment="Resistance/Support levels"
    )

    print(f"بيع بسعر {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### المثال 3: استراتيجية الاتجاه الهابط

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # التحقق مما إذا كان الاتجاه هابطًا (بشكل مبسط)
    bid = await sugar.get_bid()

    # فتح SELL مع توقع استمرار الاتجاه
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Tight stop
        tp_pips=120,  # 3x reward
        comment="Downtrend continuation"
    )

    print(f"صفقة SELL: #{ticket}")
    print(f"المخاطرة/العائد: 1:3")

    # مراقبة الصفقة
    floating_profit = await sugar.get_floating_profit()
    print(f"الربح/الخسارة الحالية: ${floating_profit:.2f}")
```

---

## أخطاء شائعة

**الخطأ 1: اتجاه SL/TP غير صحيح لصفقة SELL**
```python
# خطأ: SL أسفل الدخول وTP أعلاه (الاتجاه معكوس!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # خطأ: SL below الدخول
    tp=1.0900   # خطأ: TP above الدخول
)
# من المرجح أن يفشل الأمر أو يُفعّل فورًا
```

**الحل:** تذكر أن SL في SELL يكون أعلى الدخول وTP أسفله
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # صحيح: SL above الدخول (50 نقاط)
    tp=1.0750   # صحيح: TP below الدخول (100 نقاط)
)
```

**الخطأ 2: الخلط بين منطق SL/TP في BUY وSELL**
```python
# في BUY: يكون SL أسفل الدخول وTP أعلاه
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 نقاط BELOW الدخول
    tp_pips=100  # 100 نقاط ABOVE الدخول
)

# في SELL: يكون SL أعلى الدخول وTP أسفله (عكس BUY!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 نقاط ABOVE الدخول
    tp_pips=100  # 100 نقاط BELOW الدخول
)
```

**الخطأ 3: استخدام الأسعار المطلقة نفسها لصفقات متعددة**
```python
# خطأ: تحرك السوق وأصبحت أسعار SL/TP القديمة غير صالحة
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# بعد ساعة، أصبح السعر 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Still valid but very far (100 نقاط!)
    tp=1.0750   # Already hit! Order fails
)
```

**الحل:** استخدم النقاط للحصول على سلوك متسق
```python
# يعمل بغض النظر عن السعر الحالي
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# يظل يعمل بشكل صحيح لاحقًا
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## نصائح مفيدة

**النصيحة 1: تحريك وقف SELL مع تحسن سعر الدخول**
```python
# إذا كان السعر ينخفض، فانتظر سعر دخول أفضل
initial_bid = await sugar.get_bid()  # 1.0850

# الانتظار 60 ثانية
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# سعر دخول أفضل (انخفض السعر)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="تحسن سعر الدخول"
    )
```

**النصيحة 2: الدمج مع مستويات المقاومة**
```python
# البيع عند المقاومة مع SL أعلى المقاومة
resistance = 1.0900
bid = await sugar.get_bid()

# التداول فقط عندما يكون السعر قريبًا من المقاومة
if abs(bid - resistance) < 0.0010:  # ضمن مسافة 10 نقاط
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL أعلى المقاومة بـ 10 نقاط
        tp=resistance - 0.0100,  # TP أسفل سعر الدخول بـ 100 نقطة
        comment="بيع عند المقاومة"
    )
```

**النصيحة 3: زيادة التعرض تدريجيًا عبر عدة صفقات**
```python
# فتح عدة صفقات SELL بمستويات TP مختلفة
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 نقاط TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"تم فتح {len(tickets)} صفقات تدريجيًا")
```

---

## 📚 انظر أيضًا

- [buy_market_with_sltp](buy_market_with_sltp.md) - Open BUY مع SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT مع SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - فتح SELL دون SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - تعديل SL/TP بعد فتح الصفقة
