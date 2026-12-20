# وضع أمر BUY LIMIT (`buy_limit`)

> **طريقة MT5Sugar:** تضع أمر BUY LIMIT معلّقًا للشراء بسعر أقل من السعر الحالي.

**معلومات API:**

* **الطريقة:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **القيمة المُعادة:** رقم تذكرة الأمر (`int`)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def buy_limit(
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
| `price` | `float` | Yes | `0.0` | سعر الحد (يجب أن يكون أقل من ASK الحالي) |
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

- تنشئ أمر BUY LIMIT معلّقًا
- يُفعّل الأمر عندما ينخفض سعر ASK إلى المستوى المحدد
- يتحول تلقائيًا إلى صفقة شراء عند تفعيله
- يبقى الأمر معلّقًا حتى تفعيله أو إلغائه

**السلوكيات الرئيسية:**

- يجب أن يكون سعر BUY LIMIT أقل من ASK الحالي
- لا يُنفذ الأمر إلا عند السعر المحدد أو بسعر أفضل
- يُستخدم للشراء بسعر أقل (الشراء عند الانخفاض)
- لا يستخدم الانزلاق السعري (يُنفذ أمر الحد عند السعر المحدد)

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.الأمرSend()
    ↓ MT5 Terminal
```

**تسلسل الاستدعاءات:**

1. تنشئ Sugar طلب OrderSendRequest باستخدام TMT5_ORDER_TYPE_BUY_LIMIT
2. تستدعي Sugar الدالة Service.place_order() مع الطلب
3. تمرر Service الطلب إلى Account.order_send()
4. ترسل Account طلب gRPC إلى الطرفية
5. تتحقق Sugar من أن returned_code == 10009 (TRADE_RETCODE_DONE)
6. تُعيد الطريقة رقم تذكرة الأمر الموجود في `result.order`.
7. يبقى الأمر معلّقًا في الطرفية حتى بلوغ السعر المحدد

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## متى تستخدمها

**استخدم `buy_limit()` في الحالات التالية:**

- تريد الشراء بسعر أقل (انتظر تراجع السعر)
- تخطط للدخول قبل وصول السعر إلى المستوى
- تريد تجنب تكلفة الفارق السعري للتنفيذ الفوري
- تطبق استراتيجية الشراء عند الانخفاض

**لا تستخدمها في الحالات التالية:**

- يلزم تنفيذ الصفقة فورًا (استخدم `buy_market()`)
- تريد الشراء بسعر أعلى من السعر الحالي (استخدم `buy_stop()`)
- قد لا يصل السعر أبدًا إلى مستوى الحد (فكر في أمر سوق)

---

## 🔗 أمثلة

### المثال 1: أمر BUY LIMIT أساسي

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # سعر ASK الحالي: 1.0850
    # وضع BUY LIMIT عند 1.0840 (أقل من السعر الحالي)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip عند 1.0840"
    )

    print(f"تم وضع أمر BUY LIMIT: #{ticket}")

# الناتج:
# تم وضع أمر BUY LIMIT: #123456791
```

### المثال 2: أوامر LIMIT متعددة (تداول الشبكة)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # السعر الحالي: 1.0850
    # وضع أوامر BUY LIMIT عند مستويات متعددة
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy عند {price}"
        )
        tickets.append(ticket)
        print(f"الأمر #{ticket} عند {price}")

    print(f"إجمالي الأوامر الموضوعة: {len(tickets)}")
```

### المثال 3: أمر LIMIT مشروط

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # جلب السعر الحالي
    ask = await sugar.get_ask()

    # وضع أمر LIMIT على بُعد 20 نقطة أسفل السعر الحالي
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 نقطة أسفل

    # التأكد من ملاءمة السعر
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 نقطة أسفل"
        )
        print(f"تم تعيين BUY LIMIT عند {limit_price}")
    else:
        print("تم حساب سعر حد غير صالح")
```

---

## أخطاء شائعة

**الخطأ 1: السعر أعلى من ASK الحالي**
```python
# خطأ: يجب أن يكون BUY LIMIT أقل من السعر الحالي
# سعر ASK الحالي: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # أعلى السعر الحالي
except RuntimeError as e:
    print(e)  # "فشل الأمر: سعر غير صالح لأمر BUY LIMIT"
```

**الحل:** تأكد من أن سعر الحد أقل من ASK الحالي
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (below current)
ticket = await sugar.buy_limit(price=limit_price)
```

**الخطأ 2: تنسيق السعر غير صحيح**
```python
# خطأ: استخدام النقاط بدلًا من السعر
ticket = await sugar.buy_limit(price=20)  # خطأ: 20 ليست سعرًا
```

**الحل:** استخدم السعر الفعلي وليس النقاط
```python
# جلب السعر الحالي first
ask = await sugar.get_ask()  # 1.0850

# حساب السعر المستهدف
target = ask - 0.0020  # 20 نقطة أسفل for EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## نصائح مفيدة

**النصيحة 1: استخدم عدد الخانات العشرية للرمز لضبط دقة السعر**
```python
# التأكد من أن السعر يتضمن عدد الخانات العشرية الصحيح
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# تقريب سعر الحد إلى عدد الخانات العشرية للرمز
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**النصيحة 2: راقب الأوامر المعلقة**
```python
# وضع أمر LIMIT
ticket = await sugar.buy_limit(price=1.0840)

# التحقق مما إذا كان الأمر لا يزال معلقًا أم نُفذ
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"الأمر {ticket} لا يزال معلقًا")
        break
else:
    print(f"الأمر {ticket} نُفذ (وأصبح صفقة)")
```

**النصيحة 3: ادمج الأمر مع وقف الخسارة**
```python
# وضع أمر LIMIT, then modify with SL once filled
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# انتظار تنفيذ الأمر (ليتحول إلى صفقة)
# ثم إضافة وقف الخسارة
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("لم يُنفذ الأمر بعد")
```

---

## 📚 انظر أيضًا

- [sell_limit](sell_limit.md) - وضع أمر SELL LIMIT معلّق
- [buy_stop](buy_stop.md) - وضع أمر BUY STOP معلّق
- [buy_market](buy_market.md) - فتح صفقة شراء فورًا
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT مع SL/TP
