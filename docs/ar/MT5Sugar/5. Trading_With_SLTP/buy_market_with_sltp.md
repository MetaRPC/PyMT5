# فتح صفقة شراء مع SL/TP (`buy_market_with_sltp`)

> **طريقة MT5Sugar:** تفتح صفقة شراء بسعر السوق وتعيّن Stop Loss وTake Profit في استدعاء واحد.

**معلومات API:**

* **الطريقة:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **القيمة المُعادة:** رقم تذكرة الصفقة (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def buy_market_with_sltp(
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

- تفتح صفقة شراء بسعر ASK الحالي
- تعيّن Stop Loss وTake Profit تلقائيًا
- تدعم تحديد الأسعار المطلقة أو المسافة بالنقاط
- تحسب SL/TP من النقاط باستخدام قيمة point للرمز

**السلوكيات الرئيسية:**

- في BUY: يكون SL أسفل الدخول وTP أعلاه
- يمكن استخدام الأسعار المطلقة (sl وtp) أو المسافات بالنقاط (sl_pips وtp_pips)
- حساب النقاط: `price ± (نقاط × point × 10)`
- تجلب معلومات الرمز عند استخدام النقاط
- الافتراضي الانزلاق: 10 نقاط

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.buy_market_with_sltp()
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

1. تجلب Sugar بيانات tick الحالية (سعر ASK)
2. إذا تم تحديد sl_pips أو tp_pips، تجلب معلومات الرمز لمعرفة قيمة point
3. تحسب أسعار SL/TP: SL = ask - (نقاط × point × 10), TP = ask + (نقاط × point × 10)
4. تنشئ OrderSendRequest مع حقلي stop_loss وtake_profit
5. ترسل الأمر عبر Service ثم Account ثم gRPC
6. تعيد رقم التذكرة عند النجاح

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `buy_market_with_sltp()` في الحالات التالية:**

- تحتاج إلى إدارة المخاطر منذ الدخول (SL/TP مطلوبان)
- تريد تحديد SL/TP بالنقاط (أسهل من حساب الأسعار)
- تطبق استراتيجيات آلية بنسبة ثابتة للمخاطرة إلى العائد
- تريد فتح الصفقة مع حمايتها فورًا

**لا تستخدمها في الحالات التالية:**

- تريد إضافة SL/TP لاحقًا (استخدم `buy_market()` ثم `modify_position_sltp()`)
- تحتاج إلى منطق معقد لتعديل الأمر
- لا تحتاج إلى SL/TP عند فتح الصفقة

---

## 🔗 أمثلة

### المثال 1: استخدام النقاط (موصى به)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # فتح صفقة BUY مع SL بمقدار 50 نقطة وTP بمقدار 100 نقطة
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 نقطة أسفل الدخول
        tp_pips=100,  # Take Profit 100 نقطة أعلى الدخول
        comment="1:2 risk/reward"
    )

    print(f"تم فتح صفقة BUY: #{ticket}")
    print(f"SL: 50 نقاط, TP: 100 نقاط (1:2 م/ع)")

# الناتج:
# تم فتح صفقة BUY: #123456795
# SL: 50 نقاط, TP: 100 نقاط (1:2 م/ع)
```

### المثال 2: استخدام الأسعار المطلقة

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Get السعر الحالي
    ask = await sugar.get_ask()  # 1.0850

    # فتح صفقة BUY بأسعار محددة لـ SL/TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss عند 1.0800
        tp=1.0950,  # Take Profit عند 1.0950
        comment="Support/Resistance levels"
    )

    print(f"شراء بسعر {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### المثال 3: استراتيجية إدارة المخاطر

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # مخاطرة ثابتة: 1% من رصيد الحساب
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # مخاطرة 1%

    # حساب الحجم بناءً على SL بمقدار 50 نقطة
    # لزوج EURUSD: النقطة الواحدة ≈ 1 دولار لكل 0.1 lots
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Simplified

    # فتح الصفقة بنسبة مخاطرة إلى عائد 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # عائد يعادل ضعفي المخاطرة
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"الصفقة: #{ticket}")
    print(f"المخاطرة: ${risk_amount:.2f} (1% من ${balance})")
    print(f"الحجم: {volume:.2f} lots")
```

---

## أخطاء شائعة

**الخطأ 1: الخلط بين النقاط والأسعار**
```python
# خطأ: لا تخلط بين sl/tp وsl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolute price
    tp_pips=100     # النقاط
)
# سيتم استخدام القيمتين، وستحل tp_pips محل tp
```

**الحل:** استخدم الأسعار المطلقة أو النقاط، وليس كليهما معًا
```python
# الخيار 1: All نقاط
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# الخيار 2: استخدام الأسعار المطلقة لكل القيم
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**الخطأ 2: اتجاه SL/TP غير صحيح لصفقة BUY**
```python
# خطأ: SL أعلى الدخول وTP أسفله (الاتجاه معكوس!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # خطأ: SL above الدخول
    tp=1.0800   # خطأ: TP below الدخول
)
# من المرجح أن يفشل الأمر أو يُفعّل فورًا
```

**الحل:** تذكّر أن SL في BUY يكون أسفل الدخول وTP أعلاه
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # صحيح: SL below الدخول (50 نقاط)
    tp=1.0950   # صحيح: TP above الدخول (100 نقاط)
)
```

**الخطأ 3: SL/TP قريبان جدًا من سعر الدخول**
```python
# خطأ: لم تتم مراعاة الحد الأدنى لمسافة الإيقاف التي يحددها الوسيط
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # قريب جدًا (broker min is 10 نقاط)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "فشل الأمر: مستويات إيقاف غير صالحة"
```

**الحل:** تحقق من الحد الأدنى لمسافة الإيقاف لدى الوسيط
```python
# استخدام مسافات مناسبة لـ SL/TP
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Above broker minimum
    tp_pips=40
)
```

---

## نصائح مفيدة

**النصيحة 1: Quick 1:2 نسبة المخاطرة إلى العائد**
```python
# تعيين TP إلى ضعفي SL لتحقيق نسبة مخاطرة إلى عائد 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 نقاط

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 م/ع"
)
```

**النصيحة 2: استخدم النقاط للحفاظ على مستوى مخاطرة متسق بين الرموز**
```python
# تعمل قيم النقاط نفسها مع رموز مختلفة
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"صفقة {symbol}: #{ticket}")
```

**النصيحة 3: احسب مبلغ المخاطرة الفعلي**
```python
# التحقق من مبلغ المخاطرة الفعلي بالدولار قبل التداول
sl_pips = 50
volume = 0.1

# لزوج EURUSD: النقطة الواحدة ≈ 1 دولار لكل 0.1 lots
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"المخاطرة: ${risk_dollars} لحجم {volume} lots مع SL بمقدار {sl_pips} نقطة")

if risk_dollars <= 100:  # فحص الحد الأقصى للمخاطرة
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 انظر أيضًا

- [sell_market_with_sltp](sell_market_with_sltp.md) - Open SELL مع SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT مع SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - فتح BUY دون SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - تعديل SL/TP بعد فتح الصفقة
