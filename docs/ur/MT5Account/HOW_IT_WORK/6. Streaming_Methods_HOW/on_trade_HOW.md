## on_trade — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`on_trade()` کم سطح کی streaming method ہے جو **اکاؤنٹ کے تمام ٹریڈنگ ایونٹس** کی رئیل ٹائم سبسکرپشن دیتی ہے۔

یہ ان سے متعلق تبدیلیوں کا متحد سٹریم فراہم کرتی ہے:

* positions
* orders
* deals

method ایونٹس کو الگ سٹریمز میں تقسیم نہیں کرتی اور کوئی business منطق نہیں چلاتی۔ یہ صرف **ٹریڈنگ state میں تبدیلی کے حقائق** ریکارڈ کرتی ہے؛ تشریح اور ردعمل پوری طرح user code پر ہے۔

اس مثال میں `on_trade()` کو **عام ٹریڈنگ logger** کے طور پر استعمال کیا گیا ہے جو ہر قسم کے trade ایونٹس ٹریک اور دکھاتا ہے۔

---

## طریقہ دستخط

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

اہم خصوصیات:

* asynchronous streaming method (`async for`)
* اکاؤنٹ ٹریڈنگ ایونٹس کا سٹریم لوٹاتی ہے
* positions، orders اور deals اکٹھے
* built-in timeout نہیں
* `cancellation_event` یا بیرونی رکاؤ سے بند ہو سکتی ہے

---

## 🧩 کوڈ کی مثال — trade event logger

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Total events logged: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStopping logger. Total events: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ ٹریڈنگ ایونٹس کی سبسکرپشن

```python
async for trade_data in account.on_trade():
```

ٹریڈنگ تبدیلیوں کی stream کی سبسکرپشن بنتی ہے:

* سرور کسی بھی ٹریڈنگ ایونٹ پر اپڈیٹس بھیجتا ہے
* stream مسلسل چلتی ہے
* ہر iteration **تبدیلیوں کا batch** ہے، ایک ایونٹ نہیں

---

### 2️⃣ ایونٹ کنٹینر `event_data`

```python
event = trade_data.event_data
```

`event_data` اقسام کے حساب سے گروپ شدہ تبدیلیوں کی فہرستیں رکھتا ہے:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

ہر فہرست خالی یا متعدد عناصر والی ہو سکتی ہے۔

---

### 3️⃣ ایونٹس کو فہرستوں کے طور پر پروسیس کرنا

```python
for pos in event.new_positions:
```

ایک ٹریڈنگ اپڈیٹ میں **ایک ہی قسم کے متعدد ایونٹس** ہو سکتے ہیں۔

اس لیے:

* پروسیسنگ ہمیشہ loops سے ہوتی ہے
* فی اپڈیٹ ایک آبجیکٹ فرض نہیں کیا جا سکتا
* تیز ٹریڈنگ سرگرمی پر کوڈ مضبوط رہتا ہے

---

### 4️⃣ ایونٹ حقائق لاگ کرنا

ہر پائے گئے ایونٹ پر:

* مقامی وقت ریکارڈ ہوتا ہے
* ایونٹ کاؤنٹر بڑھتا ہے
* ایونٹ کی قسم اور index دکھائی جاتی ہے

لاگ مثال:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ ایونٹ کاؤنٹر

```python
event_count += 1
```

کاؤنٹر استعمال ہوتا ہے:

* stream سرگرمی مانیٹر کرنے کے لیے
* debugging اعدادوشمار کے لیے
* وقفے وقفے سے logger حالت دکھانے کے لیے

```python
if event_count % 10 == 0:
```

ہر 10 ایونٹس پر درمیانی خلاصہ دکھتا ہے۔

---

### 6️⃣ Stream بندش

اس مثال میں stream لامحدود سمجھی جاتی ہے:

* بندش دستی (`Ctrl+C`)
* `KeyboardInterrupt` واضح طور پر catch ہوتا ہے
* کنکشن درست بند ہوتا ہے

---

## ذمہ داری کا ماڈل

**`on_trade()`**:

* ٹریڈنگ ایونٹس بھیجتی ہے
* positions، orders اور deals اکٹھے کرتی ہے
* تبدیلیوں کی تشریح نہیں کرتی
* ٹریڈنگ فیصلے نہیں کرتی

**یوزر کوڈ**:

* فیصلہ کرتا ہے کون سے ایونٹس پروسیس ہوں
* ردعمل یا logging منطق بناتا ہے
* stream کی عمر مینج کرتا ہے

---

## خلاصہ

یہ مثال متحد ٹریڈنگ ایونٹ streaming پیٹرن دکھاتی ہے:

**سبسکرپشن → trade ایونٹس → قسم سے درجہ بندی → ہر زمرہ پروسیس کریں**

اہم نکات:

* `on_trade()` تمام ٹریڈنگ سرگرمی (positions، orders، deals) کی متحد stream دیتی ہے
* ہر اپڈیٹ میں بیک وقت متعدد ایونٹ اقسام ہو سکتی ہیں
* یوزر کوڈ ذمہ دار ہے:
  * ایونٹ فہرستوں پر iteration (`new_positions`، `disappeared_positions` وغیرہ)
  * ایونٹ اقسام کی درجہ بندی
  * ہر قسم کی business منطق
  * تبدیلیوں پر logging یا ردعمل

API جامع ٹریڈنگ ایونٹ ذریعہ ہے؛ تمام handling اور business منطق یوزر سائیڈ پر رہتی ہے۔
