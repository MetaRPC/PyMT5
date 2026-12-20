## on_trade_transaction — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`on_trade_transaction()` کم سطح کا streaming میتھڈ ہے جو ریئل ٹائم میں **جوہری ٹریڈنگ transactions** وصول کرنے کے لیے ہے۔

ہر transaction **ایک مخصوص ٹریڈنگ ایکشن یا state transition** ظاہر کرتی ہے، مثلاً:

* آرڈر ظاہر ہونا
* آرڈر state کی تبدیلی
* execution
* بندش

مجموعی ٹریڈنگ streams کے برعکس یہ میتھڈ **audit، debugging اور مکمل ایونٹ history بحال** کرنے کے لیے ہے۔

اس مثال میں `on_trade_transaction()` کو **آرڈر lifecycle ٹریک** کرنے کے لیے استعمال کیا گیا ہے — تمام states `order_ticket` کے حساب سے ریکارڈ۔

---

## طریقہ دستخط

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

اہم خصوصیات:

* async stream (`async for`)
* جوہری ٹریڈنگ transactions واپس کرتی ہے
* ایونٹس aggregate نہیں کرتی
* history محفوظ نہیں کرتی
* ٹریڈنگ عمل کے تفصیلی تجزیے کے لیے

---

## 🧩 کوڈ مثال — آرڈر lifecycle tracker

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nStopping lifecycle tracker...")
        print(f"\nTracked {len(order_states)} orders")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ Trade Transaction Stream کی سبسکرپشن

```python
async for tx_data in account.on_trade_transaction():
```

کم سطح کی ٹریڈنگ stream کی سبسکرپشن بنتی ہے:

* سرور ہر ٹریڈنگ transaction بھیجتا ہے
* ایونٹس وقوع کے ساتھ آتے ہیں
* stream ڈیٹا aggregate یا filter نہیں کرتی

ہر loop iteration **ایک جوہری ایونٹ** ہے۔

---

### 2️⃣ Transaction نکالنا

```python
tx = tx_data.trade_transaction
```

`trade_transaction` ایک ٹریڈنگ ایکشن بیان کرتی ہے اور رکھتی ہے:

* آرڈر شناخت (`order_ticket`)
* موجودہ آرڈر state (`order_state`)
* آپریشن کی قسم
* قیمت اور volume

یہ ٹریڈنگ history کی کم از کم اکائی ہے۔

---

### 3️⃣ آرڈر Transactions فلٹر کرنا

```python
if tx.order_ticket > 0:
```

ہر ٹریڈنگ transaction آرڈرز سے متعلق نہیں ہوتی۔

فلٹرنگ سے:

* سروس اور غیر متعلق ایونٹس الگ ہوتے ہیں
* آرڈر lifecycle پر توجہ رہتی ہے
* مختلف ٹریڈنگ entities نہیں ملتے

---

### 4️⃣ آرڈر History شروع کرنا

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

`order_ticket` پہلی بار آنے پر:

* نیا ریکارڈ بنتا ہے
* state history جمع ہونا شروع ہوتا ہے
* اگلے ایونٹس ترتیب سے جڑتے ہیں

---

### 5️⃣ آرڈر State ریکارڈ کرنا

```python
order_states[tx.order_ticket].append({...})
```

ہر transaction lifecycle کا ایک قدم محفوظ ہوتی ہے:

* آرڈر state
* آپریشن کی قسم
* deal پیرامیٹرز

`on_trade_transaction()` history محفوظ نہیں کرتی — یہ یوزر کی ذمہ داری ہے۔

---

### 6️⃣ Lifecycle دوبارہ بنانا

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

ہر نئے ایونٹ پر آرڈر history مکمل دکھائی جاتی ہے:

* transition کی ترتیب نظر آتی ہے
* آرڈر رویے کے تجزیے میں آسان
* diagnostics اور audit کے لیے مفید

یہ diagnostic تکنیک ہے، لازمی پیٹرن نہیں۔

---

### 7️⃣ Stream بندش

اس مثال میں stream لامحدود چلتی ہے:

* بندش دستی (`Ctrl+C`)
* `KeyboardInterrupt` catch ہوتا ہے
* کنکشن درست بند ہوتا ہے

---

## ذمہ داری کا ماڈل

**`on_trade_transaction()`**:

* جوہری ٹریڈنگ transactions بھیجتی ہے
* ٹریڈنگ عمل کا ہر قدم ظاہر کرتی ہے
* ایونٹس aggregate یا تشریح نہیں کرتی
* history محفوظ نہیں کرتی

**یوزر کوڈ**:

* transactions گروپ کرتا ہے
* lifecycles دوبارہ بناتا ہے
* audit اور تجزیہ کرتا ہے
* diagnostic ٹولز بناتا ہے

---

## خلاصہ

یہ مثال transaction-level event sourcing پیٹرن دکھاتی ہے:

**سبسکرپشن → جوہری ایونٹس → entity سے گروپ → lifecycle دوبارہ بنائیں**

اہم نکات:

* `on_trade_transaction()` جوہری trade ایونٹس دیتی ہے، مجموعی state نہیں
* ہر ایونٹ ٹریڈنگ عمل کا ایک قدم ہے
* یوزر کوڈ ذمہ دار ہے:
  * ایونٹس گروپ کرنے کا (`order_ticket` سے)
  * ان کی ترتیب محفوظ رکھنے کا
  * اعلیٰ معنی دوبارہ بنانے کا (آرڈر lifecycle)

API صرف حقائق کا ذریعہ ہے؛ تشریح، history اور تجزیہ یوزر سائیڈ پر رہتے ہیں۔
