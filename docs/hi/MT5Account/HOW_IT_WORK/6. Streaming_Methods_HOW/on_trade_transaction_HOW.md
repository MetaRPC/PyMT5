## on_trade_transaction — यह कैसे काम करता है

---

## 📌 परिचय

`on_trade_transaction()` एक low-level streaming method है, जिससे **एकल trading transactions** real time में मिलते हैं।

हर transaction **किसी एक trading action या state transition** को दर्शाता है, जैसे:

* नया order आना
* Order की state बदलना
* Execute होना
* बंद होना

Aggregated trading streams से अलग, यह method **audit, debugging और events का पूरा history फिर से बनाने** के लिए है।

इस उदाहरण में `on_trade_transaction()` से **order lifecycle track** किया जाता है और हर state `order_ticket` के आधार पर दर्ज होती है।

---

## Method का signature

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

मुख्य विशेषताएँ:

* Asynchronous stream (`async for`)
* एकल trading transactions लौटाता है
* Events को aggregate नहीं करता
* History store नहीं करता
* Trading processes के विस्तृत analysis के लिए बनाया गया है

---

## 🧩 Code Example — Order lifecycle track करना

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
                    print(f"   {i}. स्थिति: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nलाइफसाइकल ट्रैकर बंद हो रहा है...")
        print(f"\n{len(order_states)} orders track किए गए")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Trade transaction stream के लिए subscribe करना

```python
async for tx_data in account.on_trade_transaction():
```

Low-level trading stream के लिए subscription शुरू होता है:

* Server हर trading transaction भेजता है
* Events होते ही मिलते हैं
* Stream data को aggregate या filter नहीं करता

Loop का हर iteration **एक अलग event** होता है।

---

### 2️⃣ Transaction से जानकारी निकालना

```python
tx = tx_data.trade_transaction
```

`trade_transaction` एक trading action का विवरण देता है और इसमें शामिल हैं:

* Order identifier (`order_ticket`)
* Order की मौजूदा state (`order_state`)
* Operation का type
* Price और volume

यह trading history की सबसे छोटी इकाई है।

---

### 3️⃣ Order transactions को filter करना

```python
if tx.order_ticket > 0:
```

हर trading transaction order से जुड़ा नहीं होता।

Filtering से:

* Service और गैर-ज़रूरी events हटाए जा सकते हैं
* Order lifecycle पर ध्यान दिया जा सकता है
* अलग-अलग trading entities को आपस में मिलाने से बच सकते हैं

---

### 4️⃣ Order history शुरू करना

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

`order_ticket` पहली बार दिखने पर:

* नया record बनाया जाता है
* State history इकट्ठा करना शुरू होता है
* बाद के events क्रम से जोड़े जाते हैं

---

### 5️⃣ Order की state दर्ज करना

```python
order_states[tx.order_ticket].append({...})
```

हर transaction को lifecycle के एक चरण के रूप में save किया जाता है:

* Order की state
* Operation का type
* Deal के parameters

`on_trade_transaction()` method history store नहीं करता; यह user की ज़िम्मेदारी है।

---

### 6️⃣ Lifecycle फिर से बनाना

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

हर नए event पर order history पूरी दिखाई जाती है:

* बदलावों का क्रम देखा जा सकता है
* Order के व्यवहार का analysis करना आसान होता है
* Diagnostics और audit के लिए उपयोगी है

यह diagnostics की एक तकनीक है, अनिवार्य तरीका नहीं।

---

### 7️⃣ Stream रोकना

इस उदाहरण में stream अनिश्चित समय तक चलता है:

* इसे manually रोका जाता है (`Ctrl+C`)
* `KeyboardInterrupt` पकड़ा जाता है
* Connection सही ढंग से बंद किया जाता है

---

## ज़िम्मेदारियों का अंतिम बँटवारा

**`on_trade_transaction()`**:

* एकल trading transactions देता है
* Trading process का हर चरण दिखाता है
* Events को aggregate नहीं करता और उनका अर्थ नहीं निकालता
* History store नहीं करता

**आपका code**:

* Transactions को समूहों में बाँटता है
* Lifecycles फिर से बनाता है
* Audit और analysis करता है
* Diagnostic tools बनाता है

---

## सारांश

यह उदाहरण transaction-level event sourcing का तरीका दिखाता है:

**subscribe करें → एकल events लें → entity के अनुसार समूह बनाएँ → lifecycle फिर से बनाएँ**

मुख्य बातें:

* `on_trade_transaction()` एकल trade events देता है, aggregated state नहीं
* हर event trading process के एक चरण को दर्शाता है
* इन कामों की ज़िम्मेदारी user code की है:
  * Events को (`order_ticket` के अनुसार) समूह में बाँटना
  * उनका क्रम बनाए रखना
  * उनका बड़ा अर्थ (order lifecycle) फिर से बनाना

API केवल तथ्य उपलब्ध कराती है; उनका अर्थ निकालने, history बनाने और analysis का पूरा काम user code में होता है।
