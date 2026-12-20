## market_book_get — یہ کیسے کام کرتا ہے۔

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ **موجودہ ڈیپتھ آف مارکیٹ (DOM) کا اسنیپ شاٹ**حاصل کرنے کے لیے کم سطح کے asynchronous میتھڈ `market_book_get()` کو کیسے استعمال کیا جائے اور **خریدنے اور بیچنے والے اطراف سے **کسٹم لیکویڈیٹی کیلکولیشنز** انجام دیں۔

اس منظر نامے میں، DOM کو فوری طور پر مارکیٹ کی حالت کے ذریعہ کے طور پر استعمال کیا جاتا ہے، جبکہ تمام تجزیات اور تشریح کلائنٹ کی طرف سے کی جاتی ہے۔

---

## میتھڈ کا دستخط

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):

```

اہم نکات:

* میتھڈ asyncکرونس ہے اور اسے `await` کے ساتھ پکارا جاتا ہے
* **موجودہ DOM سنیپ شاٹ** لوٹاتا ہے، اپ ڈیٹس کا سلسلہ نہیں۔
* ڈیٹا کو جمع یا تجزیہ نہیں کرتا ہے۔
* فرض کرتا ہے کہ DOM سبسکرپشن پہلے ہی کھلا ہوا ہے۔

---

## 🧩 کوڈ کی مثال — کل لیکویڈیٹی کا حساب لگانا```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. Open DOM
        await account.market_book_add(symbol)

        # 2. Get current DOM snapshot
        dom_data = await account.market_book_get(symbol)

        # 3. Calculate total volume by side
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Total DOM levels: {len(dom_data.mql_book_infos)}")
        print(f"  BUY side volume: {buy_volume:.2f} lots")
        print(f"  SELL side volume: {sell_volume:.2f} lots")
        print(f"  Total volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Strong BUY side liquidity")
            elif sell_percent > 60:
                print("  [SIGNAL] Strong SELL side liquidity")
            else:
                print("  [SIGNAL] Balanced liquidity")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())

```

یہ مثال DOM ڈیٹا کی بنیاد پر صارف کی سطح کی لیکویڈیٹی کے مکمل حساب کتاب کو ظاہر کرتی ہے۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ DOM کھولنا```python
await account.market_book_add(symbol)

```

اس مرحلے پر:

* ٹرمینل سمبل کے لیے آرڈر بک کو برقرار رکھنا شروع کر دیتا ہے۔
* اس کال کے بغیر، `market_book_get` خالی ڈیٹا واپس کر سکتا ہے۔

---

### 2️⃣ DOM سنیپ شاٹ حاصل کرنا```python
dom_data = await account.market_book_get(symbol)

```

میتھڈ واپس آتا ہے:

* آرڈر لیولز کی فہرست `mql_book_infos`
* ہر عنصر ایک آرڈر بک کی سطح کی نمائندگی کرتا ہے۔

یہ **ایک فوری اسنیپ شاٹ** ہے، کوئی سلسلہ نہیں۔

---

### 3️⃣ اطراف سے الگ الگ آرڈر```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY

```آرڈر کی قسم مارکیٹ کی طرف متعین کرتی ہے:

* فروخت کریں - لیکویڈیٹی آفرز
* خریدیں - لیکویڈیٹی ڈیمانڈ

قسم کی تشریح صارف کے ذریعہ کی جاتی ہے۔

---

### 4️⃣ حجم کا مجموعہ```python
sell_volume = sum(...)
buy_volume = sum(...)

```

اس مرحلے پر:

* جلدوں کو اطراف سے جمع کیا جاتا ہے۔
* API جمع نہیں کرتا ہے۔

---

### 5️⃣ صارف کی سطح کے تجزیات```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...

```

حد کی قدریں:

* صارف کے ذریعہ منتخب کیا جاتا ہے۔
* API میں مقررہ اقدار نہیں ہیں۔

---

## کم درجے کے میتھڈ کار کا کردار

ذمہ داری کی واضح حد:

**`market_book_get()`**:

* موجودہ آرڈر بک کی حالت لوٹاتا ہے۔
* تاریخ کو ذخیرہ نہیں کرتا ہے۔
* لیکویڈیٹی کا حساب نہیں لگاتا
* سگنل پیدا نہیں کرتا

**صارف کوڈ**:

* مجموعی حجم
* فیصد کا حساب لگاتا ہے۔
* طلب اور رسد کے توازن کی تشریح کرتا ہے۔

---

## خلاصہ

یہ مثال DOM تجزیہ پیٹرن کی وضاحت کرتی ہے:

> **آرڈر بک کا سنیپ شاٹ حاصل کریں → مجموعی سطحیں → لیکویڈیٹی کا اندازہ کریں → نتیجہ اخذ کریں**

`market_book_get()` میتھڈ خام DOM ڈیٹا فراہم کرتا ہے، جب کہ تمام تجزیات اور سگنل مکمل طور پر صارف کی طرف سے بنتے ہیں۔