## order_modify — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level method `order_modify()` से **पहले से मौजूद order के parameters**, खास तौर पर **pending order की entry price**, कैसे बदलें।

ध्यान दें:

* Order **पहले से मौजूद है**
* उसका `ticket` है
* Method **नया order नहीं बनाता**
* Method **position नहीं खोलता**

पहले लगाए गए order को मौजूदा market situation के अनुसार बदलने के लिए इसका उपयोग करें।

---

## Method का signature

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

मुख्य बातें:

* Method asynchronous है
* वास्तविक trading कार्रवाई करता है
* `ticket` से मौजूदा order पर काम करता है
* **केवल स्पष्ट रूप से दिए गए parameters** बदलता है

---

## 🧩 Code Example — Pending order की price बदलना

```python
# मौजूदा instrument price लें
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# नई price निकालें (market price से 15 pips नीचे)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Order बदलने का request तैयार करें
request = OrderModifyRequest(
    ticket=789012,      # ticket of existing pending order
    stop_loss=0,        # SL is not changed
    take_profit=0,      # TP is not changed
    price=new_price     # new entry price
)

result = await account.order_modify(request)
```

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ मौजूदा market price लेना

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

इस चरण में:

* Symbol का आखिरी tick माँगा जाता है
* मौजूदा Bid price इस्तेमाल होती है
* API केवल market data लौटाती है, trading logic नहीं

नई order price निकालने के लिए इसी price को आधार बनाया जाता है।

---

### 2️⃣ Pending order की नई price निकालना

```python
new_price = current_bid - (15 * pip_size)
```

यह user का trading logic है:

* Order को मौजूदा price से नीचे किया जाता है
* BUY LIMIT का आम scenario
* कितनी दूरी रखनी है (15 pips), यह strategy तय करती है

API इस चरण में शामिल नहीं होती।

---

### 3️⃣ OrderModifyRequest तैयार करना

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

मुख्य बातें:

* `ticket` — बदले जा रहे order का identifier
* **केवल `price` parameter बदला जा रहा है**
* SL और TP parameters को स्पष्ट रूप से अपरिवर्तित रखा गया है

`order_modify()` method कोई अनुमान नहीं लगाता और दिए नहीं गए parameters को नहीं बदलता।

---

### 4️⃣ बदलाव का command भेजना

```python
result = await account.order_modify(request)
```

इस चरण में:

* Server को trading command भेजा जाता है
* Server नई price की वैधता जाँचता है
* Broker restrictions और trading rules को ध्यान में रखा जाता है

Order संशोधित हो जाता है या operation reject हो जाता है।

---

### 5️⃣ Operation का result

Response में शामिल हैं:

* Operation का execution code
* Result का description
* Updated order की जानकारी

आपके code को result **ज़रूर जाँचना चाहिए**।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`order_modify()`**:

* Order बदलने का request लेता है
* Server पर बदलाव लागू करने की कोशिश करता है
* Technical result लौटाता है
* Trading logic calculate नहीं करता

**आपका code**:

* तय करता है कि order कब और क्यों बदलना है
* नई price निकालता है
* बदलने वाले parameters चुनता है
* Operation का result analyze करता है

---

## Summary

`order_modify()` method का उपयोग **मौजूदा order के parameters को सटीक रूप से बदलने** के लिए होता है।

सही उपयोग का तरीका:

> **market data लें → नए parameters निकालें → बदलाव भेजें → result जाँचें**

Automated trading strategies में pending orders को dynamic रूप से manage करने के लिए यह अहम tool है।
