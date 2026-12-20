## market_book_add / market_book_get / market_book_release — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال **ڈیپتھ آف مارکیٹ (DOM) کے ساتھ کام کرنے کا مکمل لائف سائیکل دکھاتی ہے**:

1. سمبل کے لیے DOM کو سبسکرائب کرنا
2. وقتاً فوقتاً موجودہ آرڈر بک کی حالت کو بازیافت کرنا
3. آرڈر کی سطح کی نمائش
4. سبسکرپشن کو صحیح طریقے سے بند کرنا

یہاں DOM کو **ایک لائیو مارکیٹ اسٹیٹ** کے طور پر استعمال کیا جاتا ہے جو وقت کے ساتھ ساتھ اپ ڈیٹ ہوتی رہتی ہے، جبکہ کم سطح کے طریقے ڈیٹا کے ذرائع اور کنٹرول آپریشنز کے طور پر کام کرتے ہیں۔

---

## استعمال شدہ طریقے

یہ مثال تین کم سطح کے طریقے استعمال کرتی ہے:```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)

```

ان کے کردار:

* `market_book_add` — DOM کھولتا ہے اور سبسکرپشن رجسٹر کرتا ہے۔
* `market_book_get` — موجودہ آرڈر بک کا سنیپ شاٹ لوٹاتا ہے۔
* `market_book_release` — DOM کو بند کرتا ہے اور وسائل جاری کرتا ہے۔

---

## 🧩 کوڈ کی مثال — سبسکرائب کریں اور DOM کی نگرانی کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Subscribe and monitor DOM for specified duration"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. Subscribe to DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Could not subscribe to {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Monitoring {symbol} DOM for {duration} seconds\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Periodically read DOM snapshot
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # clear screen

            print(f"=== {symbol} Market Depth ===")
            print(f"Total levels: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Unsubscribe from DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Stopped monitoring {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))

```

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ DOM کو سبسکرائب کرنا```python
result = await account.market_book_add(symbol)

```

اس مرحلے پر:

* ٹرمینل سمبل کے لیے آرڈر بک کھولتا ہے۔
* سرور DOM حالت کو برقرار رکھنا شروع کرتا ہے۔
* آپریشن کی کامیابی کا جھنڈا واپس آ گیا ہے۔

اس قدم کے بغیر، `market_book_get` کام نہیں کرے گا۔

---

### 2️⃣ مانیٹرنگ لوپ```python
while (asyncio.get_event_loop().time() - start_time) < duration:

```

لوپ:

* مخصوص وقت کے لیے چلتا ہے۔
* باقاعدگی سے موجودہ DOM حالت کی درخواست کرتا ہے۔
* تاریخ ذخیرہ نہیں کرتا — صرف موجودہ سنیپ شاٹ

---

### 3️⃣ موجودہ آرڈر بک اسٹیٹ حاصل کرنا```python
dom_data = await account.market_book_get(symbol)

```

میتھڈ واپس آتا ہے:

* آرڈر کی سطح کی فہرست
* ہر سطح قیمت، حجم اور قسم پر مشتمل ہے۔

یہ **موجودہ وقت میں مارکیٹ کی حالت کا ایک سنیپ شاٹ ہے**۔

---

### 4️⃣ ڈسپلے لیولز```python
for book_entry in dom_data.mql_book_infos[:10]:

```

صارف کوڈ:

* منتخب کرتا ہے کہ کتنے درجے دکھائے جائیں۔
* آرڈر کی قسم کی تشریح کرتا ہے (خرید / فروخت)
* آؤٹ پٹ کو فارمیٹ کرتا ہے۔

API تصور میں حصہ نہیں لیتا ہے۔

---

### 5️⃣ بند رکنیت```python
await account.market_book_release(symbol)

```

اہم:

* DOM کو واضح طور پر بند ہونا چاہیے۔
* یہ سرور اور ٹرمینل پر وسائل جاری کرتا ہے۔
* اس کے بغیر، سبسکرپشن فعال رہے گی۔

---

## کم درجے کے طریقوں کا کردار

ذمہ داری کی واضح حد:

**`market_book_add`**:

* DOM کھولتا ہے۔
* سبسکرپشن رجسٹر کرتا ہے۔

**`market_book_get`**:

* موجودہ آرڈر بک کا سنیپ شاٹ لوٹاتا ہے۔
* ڈیٹا کو اسٹریم نہیں کرتا ہے۔

**`market_book_release`**:

* DOM کو بند کرتا ہے۔
* وسائل جاری کرتا ہے۔

**صارف کوڈ**:

* پولنگ فریکوئنسی کا تعین کرتا ہے۔
* ڈیٹا فارمیٹس
* فیصلہ کرتا ہے کہ کب تک مارکیٹ کی نگرانی کرنی ہے۔

---

## خلاصہ

یہ مثال معیاری DOM پیٹرن کی وضاحت کرتی ہے:

> **سبسکرائب کریں → باقاعدگی سے حالت بازیافت کریں → عمل → مناسب طریقے سے ان سبسکرائب کریں**

کم سطح کے طریقے DOM تک رسائی کو کنٹرول کرتے ہیں، جبکہ تمام نگرانی اور ڈیٹا کے استعمال کی منطق صارف کی طرف رہتی ہے۔