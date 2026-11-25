# جلب معلومات الأسعار كاملةً (`get_price_info`)

> **طريقة MT5Sugar:** تعيد بيانات الأسعار كاملةً (BID وASK والفارق السعري والطابع الزمني) في استدعاء واحد.

**معلومات API:**

* **الطريقة:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **القيمة المُعادة:** dataclass من النوع `PriceInfo` وتضم bid وask وspread وtime وsymbol
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 معلمات الإدخال

| المعلمة | النوع | مطلوب | الافتراضي | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | اسم الرمز (يُستخدم الرمز الافتراضي إذا لم تحدده) |

---

## القيمة المُعادة

| الحقل | النوع | الوصف |
|-------|------|-------------|
| `symbol` | `str` | اسم الرمز |
| `bid` | `float` | سعر BID الحالي (sell price) |
| `ask` | `float` | سعر ASK الحالي (buy price) |
| `spread` | `float` | الفارق السعري الحالي (ask - bid) |
| `time` | `datetime` | الطابع الزمني للسعر |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب بيانات tick كاملةً من طرفية MT5
- تحسب الفارق السعري تلقائيًا
- القيمة المُعادة dataclass منظّمة من النوع PriceInfo
- تستخدم الرمز الافتراضي إذا لم تحدده

**السلوكيات الرئيسية:**

- ترفع `ValueError` إذا لم تحدد رمزًا ولم تعيّن رمزًا افتراضيًا
- القيمة المُعادة real-time market data
- تحسب الفارق السعري (ولا تأخذه من حقل الفارق في الطرفية)

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تتحقق Sugar من الرمز (تستخدم الرمز الافتراضي أو ترفع خطأً)
2. تجلب Service بيانات tick عبر طبقة Account
3. ترسل Account طلب gRPC إلى الطرفية
4. تضع Sugar النتيجة في dataclass من النوع PriceInfo مع الفارق السعري المحسوب

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## متى تستخدمها

**استخدم `get_price_info()` في الحالات التالية:**

- تحتاج إلى لقطة كاملة للسعر مع الطابع الزمني
- تنشئ أنظمة لمراقبة الأسعار
- تحتاج إلى تسجيل بيانات السعر مع الوقت الدقيق
- تريد بيانات منظّمة بدلًا من عدة استدعاءات منفصلة

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى BID أو ASK فقط (استخدم `get_bid()` أو `get_ask()`)
- تحتاج إلى الفارق السعري فقط (استخدم `get_spread()`)
- تحتاج إلى تحديثات متدفقة (استخدم تدفق أرباح الصفقات بدلًا من ذلك)

---

## 🔗 أمثلة

### المثال 1: معلومات السعر الأساسية

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # جلب معلومات السعر كاملةً
    price = await sugar.get_price_info()

    print(f"الرمز: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"الفارق السعري: {price.spread}")
    print(f"الوقت: {price.time}")

    await sugar.disconnect()

# الإخراج:
# الرمز: EURUSD
# BID: 1.08432
# ASK: 1.08445
# الفارق السعري: 0.00013
# الوقت: 2026-02-03 14:23:15
```

### المثال 2: سعر رمز محدد

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # جلب أسعار عدة رموز
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"الفارق السعري لزوج EURUSD: {eurusd.spread:.5f}")
    print(f"الفارق السعري لزوج GBPUSD: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### المثال 3: نظام تسجيل الأسعار

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # تسجيل الأسعار كل 5 ثوانٍ
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"الفارق السعري: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## أخطاء شائعة

**الخطأ 1: لم يتم تعيين رمز افتراضي**
```python
# خطأ: لم يتم تحديد رمز
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Raises ValueError
```

**الحل:** حدد الرمز دائمًا أو عيّن رمزًا افتراضيًا
```python
# الخيار 1: تعيين قيمة افتراضية
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# الخيار 2: تمرير الرمز صراحةً
price = await sugar.get_price_info("EURUSD")
```

**الخطأ 2: استخدام بيانات سعر قديمة**
```python
# السعر لقطة ثابتة ولا يتحدث تلقائيًا
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Shows old price from 60 seconds ago
```

**الحل:** Always fetch fresh data before using
```python
# جلب لقطة جديدة عند الحاجة
price = await sugar.get_price_info()
print(price.bid)  # Current price
```

---

## نصائح مفيدة

**النصيحة 1: استخدام البيانات المنظّمة لتسهيل الوصول**

```python
price = await sugar.get_price_info()

# وصول واضح إلى جميع الحقول
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**النصيحة 2: استخدامها للتحقق من السعر**

```python
price = await sugar.get_price_info()

# التحقق مما إذا كان الفارق السعري واسعًا جدًا
if price.spread > 0.0005:  # 5 نقاط pip for EURUSD
    print(f"تحذير: تم رصد فارق سعري واسع ({price.spread})")
```

**النصيحة 3: دمجها مع معلومات الرمز**

```python
# جلب السعر وإجراء الحساب بعملة الحساب
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# استخدام عدد خانات الرمز لتنسيق السعر بدقة
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 انظر أيضًا

- [get_bid](get_bid.md) - جلب سعر BID فقط
- [get_ask](get_ask.md) - جلب سعر ASK فقط
- [get_spread](get_spread.md) - جلب الفارق السعري فقط
- [wait_for_price](wait_for_price.md) - انتظار تحديث السعر ضمن مهلة محددة
