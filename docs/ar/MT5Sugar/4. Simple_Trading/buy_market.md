# فتح صفقة شراء بسعر السوق (`buy_market`)

> **طريقة MT5Sugar:** تفتح صفقة شراء بسعر السوق الحالي في استدعاء واحد.

**معلومات API:**

* **الطريقة:** `sugar.buy_market(symbol, volume, comment, magic)`
* **القيمة المُعادة:** رقم تذكرة الصفقة (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def buy_market(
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

- تجلب سعر ASK الحالي من الطرفية
- تنشئ طلب أمر شراء فوري
- تنفذ الأمر مع سماحية انزلاق قدرها 10 نقاط
- القيمة المُعادة رقم التذكرة عند النجاح

**السلوكيات الرئيسية:**

- BUY = ربح عند ارتفاع السعر
- تستخدم سعر ASK (السعر الأعلى)
- الافتراضي الانزلاق: 10 نقاط
- ترفع استثناءً إذا فشل الأمر
- تُفتح الصفقة فورًا بسعر السوق

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.buy_market()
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
2. تنشئ Sugar طلب OrderSendRequest باستخدام TMT5_ORDER_TYPE_BUY
3. تستدعي Sugar الدالة Service.place_order() مع الطلب
4. تحيل Service الطلب إلى Account.order_send()
5. ترسل Account طلب gRPC إلى الطرفية
6. تتحقق Sugar من أن returned_code == 10009 (TRADE_RETCODE_DONE)
7. تُعيد الطريقة رقم التذكرة الموجود في `result.order`.

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `buy_market()` في الحالات التالية:**

- تتوقع ارتفاع السعر
- تحتاج إلى تنفيذ الصفقة فورًا
- لا تحتاج إلى وقف الخسارة أو جني الأرباح (دخول بسيط)
- تنشئ استراتيجيات تداول أساسية

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى SL/TP عند الدخول (استخدم `buy_market_with_sltp()`)
- تريد الدخول عند سعر محدد (استخدم `buy_limit()` أو `buy_stop()`)
- السوق مغلق أو السيولة منخفضة
- السعر يتحرك بسرعة كبيرة (فكر في استخدام الأوامر المعلقة)

---

## 🔗 أمثلة

### المثال 1: صفقة شراء أساسية

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # فتح صفقة شراء بحجم افتراضي (0.01 lots)
    ticket = await sugar.buy_market()
    print(f"تم فتح الصفقة: #{ticket}")

# الناتج:
# تم فتح الصفقة: #123456789
```

### المثال 2: BUY مع معلمات مخصصة

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # فتح صفقة شراء بحجم 0.1 lots على GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"شراء GBPUSD: التذكرة #{ticket}")
```

### المثال 3: معالجة الأخطاء

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"نجاح! رقم التذكرة: {ticket}")

        # جلب الرصيد الحالي بعد الصفقة
        balance = await sugar.get_balance()
        print(f"الرصيد الجديد: ${balance}")

    except RuntimeError as e:
        print(f"فشل الأمر: {e}")
        # معالجة الفشل (مثل عدم كفاية الهامش أو إغلاق السوق)
```

---

## أخطاء شائعة

**الخطأ 1: لم يتم تحديد الرمز**
```python
# خطأ: لم يتم تعيين رمز افتراضي
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Raises ValueError
```

**الحل:** عيّن رمزًا افتراضيًا دائمًا أو مرر الرمز صراحةً
```python
# الخيار 1: تعيين رمز افتراضي
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# الخيار 2: تمرير الرمز صراحةً
ticket = await sugar.buy_market(symbol="EURUSD")
```

**الخطأ 2: الهامش غير كافٍ**
```python
# خطأ: محاولة فتح صفقة أكبر مما يسمح به هامش الحساب
try:
    ticket = await sugar.buy_market(volume=10.0)  # Too large
except RuntimeError as e:
    print(e)  # "فشل الأمر: code=10019, comment=الهامش غير كافٍ"
```

**الحل:** تحقق من الهامش الحر قبل التداول
```python
free_margin = await sugar.get_free_margin()
# حساب حجم آمن بناءً على الهامش الحر
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**الخطأ 3: السوق مغلق**
```python
# خطأ: محاولة التداول خلال عطلة نهاية الأسبوع أو العطلات الرسمية
try:
    ticket = await sugar.buy_market()  # السوق مغلق
except RuntimeError as e:
    print(e)  # "فشل الأمر: code=10018, comment=السوق مغلق"
```

**الحل:** تحقق من ساعات السوق أو عالج الحالة بطريقة مناسبة
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "السوق مغلق" in str(e):
        print("السوق مغلق, ستتم إعادة المحاولة لاحقًا")
    else:
        raise
```

---

## نصائح مفيدة

**النصيحة 1: احفظ رقم التذكرة لاستخدامه لاحقًا**
```python
# فتح صفقة وحفظ رقم تذكرتها
ticket = await sugar.buy_market(volume=0.1)

# لاحقًا: إغلاق هذه الصفقة المحددة
await sugar.close_position(ticket)
```

**النصيحة 2: استخدم الأرقام السحرية لتجميع الصفقات**
```python
# تستخدم صفقات الاستراتيجية 1 الرقم السحري 1000
ticket1 = await sugar.buy_market(magic=1000)

# تستخدم صفقات الاستراتيجية 2 الرقم السحري 2000
ticket2 = await sugar.buy_market(magic=2000)

# أغلق صفقات الاستراتيجية 1 فقط عبر التصفية باستخدام الرقم السحري
```

**النصيحة 3: تحقق من السعر قبل فتح الصفقة**
```python
# التحقق من أن سعر الدخول مناسب
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# التداول فقط إذا كان الفارق السعري مناسبًا
if spread < 0.0005:  # 5 pips for EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"الفارق السعري واسع جدًا: {spread}")
```

---

## 📚 انظر أيضًا

- [sell_market](sell_market.md) - فتح صفقة بيع عند market
- [buy_limit](buy_limit.md) - وضع أمر BUY LIMIT معلّق
- [buy_stop](buy_stop.md) - وضع أمر BUY STOP معلّق
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - فتح BUY مع SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - إغلاق الصفقة باستخدام رقم التذكرة
