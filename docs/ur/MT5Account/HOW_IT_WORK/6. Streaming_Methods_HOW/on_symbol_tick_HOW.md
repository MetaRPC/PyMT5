## on_symbol_tick — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`on_symbol_tick()` ایک کم سطح کا streaming میتھڈ ہے جو ایک یا متعدد سمبلز کے لیے **ریئل ٹائم خام tick ڈیٹا** دیتا ہے۔

میتھڈ ہر مارکیٹ tick (bid / ask) تک رسائی دیتا ہے، مگر **کوئی حساب نہیں کرتا اور state نہیں رکھتا**۔ مشتق میٹرکس، analytics اور ٹریڈنگ منطق صرف یوزر سائیڈ پر بنتی ہے۔

اس مثال میں tick stream کو مقررہ مدت میں **bid-ask spread کے اعدادوشمار** جمع کرنے کے لیے استعمال کیا گیا ہے۔

---

## طریقہ دستخط

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

اہم خصوصیات:

* async streaming میتھڈ (`async for`)
* tick اپڈیٹس کی stream واپس کرتی ہے
* اندرونی stop میکانزم نہیں
* عمر پوری طرح یوزر کے کنٹرول میں

---

## 🧩 کوڈ مثال — bid-ask spread کے اعدادوشمار

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread Statistics ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Ticks received: {len(values)}")
            print(f"  Average spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min(values) * 10000:.1f} pips")
            print(f"  Max spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ ڈیٹا اسٹوریج کی تیاری

```python
spreads = defaultdict(list)
```

یوزر ڈیٹا جمع کرنے کے لیے ڈھانچہ بنتا ہے:

* key — ٹریڈنگ سمبل کا نام
* value — ریکارڈ شدہ spread ویلیوز کی فہرست

`on_symbol_tick()` **aggregate یا history محفوظ نہیں کرتا**، اس لیے تمام اعدادوشمار دستی طور پر جمع ہوتے ہیں۔

---

### 2️⃣ Stream کی عمر کا انتظام

```python
cancel_event = asyncio.Event()
```

Stream میں اندرونی termination میکانزم نہیں۔

عمر پوری طرح یوزر `cancellation_event` سے کنٹرول کرتا ہے۔

---

### 3️⃣ ٹائمر پر مبنی async بندش

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Helper coroutine:

* tick پروسیسنگ کے متوازی چلتی ہے
* مقررہ وقفہ انتظار کرتی ہے
* بغیر exception کے stream درست طریقے سے بند کرتی ہے

---

### 4️⃣ Tick Stream کی سبسکرپشن

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

اس مرحلے پر:

* مخصوص سمبلز کے لیے سبسکرپشن بنتی ہے
* سرور tick اپڈیٹس بھیجنا شروع کرتا ہے
* ہر loop iteration ایک مارکیٹ tick ہے

میتھڈ **event stream** واپس کرتی ہے، مارکیٹ state نہیں۔

---

### 5️⃣ یوزر سائیڈ Tick پروسیسنگ

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

یہاں تمام business منطق چلتی ہے:

* مشتق ویلیوز کا حساب
* ڈیٹا aggregation
* analytics کی تیاری

اس عمل میں API صرف ڈیٹا سورس ہے۔

---

### 6️⃣ Stream بندش اور بعد کی پروسیسنگ

`cancel_event` سیٹ ہونے کے بعد:

* ڈیٹا stream درست طریقے سے رکتی ہے
* یوزر کوڈ تجزیے کی طرف بڑھتا ہے
* مطلوبہ حساب لگائے جاتے ہیں

---

### 7️⃣ بعد کی پروسیسنگ اور اعدادوشمار کا آؤٹ پٹ

```python
print("\n=== Spread Statistics ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Ticks received: {len(values)}")
    print(f"  Average spread: {avg_spread * 10000:.1f} pips")
    print(f"  Min spread: {min(values) * 10000:.1f} pips")
    print(f"  Max spread: {max(values) * 10000:.1f} pips")
```

اس مرحلے پر stream پہلے ہی مکمل ہے؛ کوڈ **صرف جمع شدہ ڈیٹا** پر کام کرتا ہے۔

یہاں ہوتا ہے:

* جن سمبلز کے ticks ملے ان پر iteration
* جمع شدہ spread ویلیوز کا تجزیہ
* مجموعی میٹرکس کا حساب

---

#### موصولہ Ticks کی تعداد

```python
len(values)
```

دکھاتا ہے:

* کتنے مارکیٹ ایونٹس ملے
* حقیقی stream کثافت
* منتخب مدت میں سمبل liquidity کا بالواسطہ اندازہ

---

#### اوسط Spread

```python
avg_spread = sum(values) / len(values)
```

اوسط ویلیو **stream مکمل ہونے کے بعد** نکلتی ہے:

* API تیار aggregates نہیں دیتا
* حساب یوزر سائیڈ پر ہوتا ہے
* فارمولا ضرورت کے مطابق بدلا جا سکتا ہے

pips میں تبدیلی:

```python
avg_spread * 10000
```

— یہ یوزر کنونشن ہے، API کا حصہ نہیں۔

---

#### کم از کم اور زیادہ سے زیادہ Spread

```python
min(values)
max(values)
```

اجازت دیتا ہے:

* spread اتار چڑھاؤ کی رینج کا اندازہ
* انتہائی ویلیوز کی شناخت
* مختلف سمبلز کے رویے کا موازنہ

---

## ذمہ داری کا ماڈل

**`on_symbol_tick()`**:

* خام مارکیٹ ایونٹس بھیجتا ہے
* ڈیٹا کی تشریح نہیں کرتا
* عمر کا انتظام نہیں کرتا
* history محفوظ نہیں کرتا

**یوزر کوڈ**:

* سبسکرپشن مینج کرتا ہے
* پروسیسنگ کی مدت طے کرتا ہے
* میٹرکس حساب کرتا ہے
* analytics یا strategies بناتا ہے

---

## خلاصہ

یہ مثال خام ڈیٹا streaming کا پیٹرن دکھاتی ہے:

**سبسکرپشن → خام ticks حاصل کریں → ڈیٹا جمع کریں → اعدادوشمار نکالیں**

اہم نکات:

* `on_symbol_tick()` خام مارکیٹ ticks (bid/ask) دیتا ہے، مشتق میٹرکس نہیں
* ہر tick ایک جوہری مارکیٹ ایونٹ ہے
* یوزر کوڈ ذمہ دار ہے:
  * tick history محفوظ کرنے کا
  * مشتق ویلیوز (spread، اوسط، min/max) کے حساب کا
  * stream کی عمر طے کرنے کا
  * جمع شدہ ڈیٹا کی بعد کی پروسیسنگ کا

API صرف ڈیٹا سورس ہے؛ تمام analytics، aggregation اور تشریح یوزر سائیڈ پر رہتی ہے۔
