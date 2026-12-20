## on_trade — यह कैसे काम करता है

---

## 📌 परिचय

`on_trade()` एक low-level streaming method है, जिससे account के **सभी trading events** के लिए real time में subscribe किया जाता है।

यह इनसे जुड़े बदलावों का एक साझा stream देता है:

* Positions
* Orders
* Deals

यह method events को अलग-अलग streams में नहीं बाँटता और business logic नहीं चलाता। यह केवल **trading state में बदलाव दर्ज करता है**; उसका अर्थ निकालना और प्रतिक्रिया देना user code की ज़िम्मेदारी है।

इस उदाहरण में `on_trade()` को **सार्वभौमिक trading logger** की तरह इस्तेमाल किया गया है, जो सभी प्रकार के trading events track करके दिखाता है।

---

## Method का signature

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

मुख्य विशेषताएँ:

* Asynchronous streaming method (`async for`)
* Account के trading events का stream लौटाता है
* Positions, orders और deals को एक साथ देता है
* इसमें built-in timeout नहीं है
* इसे `cancellation_event` या बाहरी interruption से रोका जा सकता है

---

## 🧩 Code Example — Trade events log करना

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
                print(f"[{timestamp}] नई स्थिति | क्रमांक: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] बंद स्थिति | क्रमांक: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] अपडेट हुई स्थिति | क्रमांक: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] नया ऑर्डर | क्रमांक: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ऑर्डर की स्थिति बदली | क्रमांक: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] नई डील | क्रमांक: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- कुल दर्ज घटनाएँ: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nलॉगर बंद हो रहा है। कुल घटनाएँ: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Trading events के लिए subscribe करना

```python
async for trade_data in account.on_trade():
```

Trading बदलावों के stream के लिए subscription शुरू होता है:

* Server हर trading event पर update भेजता है
* Stream लगातार चलता रहता है
* हर iteration में **बदलावों का batch** होता है, एक event नहीं

---

### 2️⃣ `event_data` event container

```python
event = trade_data.event_data
```

`event_data` में type के अनुसार बाँटे गए बदलावों की lists होती हैं:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

हर list खाली हो सकती है या उसमें कई elements हो सकते हैं।

---

### 3️⃣ Events को lists के रूप में process करना

```python
for pos in event.new_positions:
```

एक trading update में **एक ही type के कई events** हो सकते हैं।

इसलिए:

* Processing हमेशा loops के ज़रिए होती है
* यह न मानें कि हर update में केवल एक object होगा
* Code अधिक trading activity में भी काम करता है

---

### 4️⃣ Event की जानकारी log करना

हर पहचाने गए event के लिए:

* Local time दर्ज किया जाता है
* Event counter बढ़ाया जाता है
* Event type और उसका index दिखाया जाता है

Log का उदाहरण:

```
[2026-02-05 12:01:22] नई स्थिति | क्रमांक: 123456
```

---

### 5️⃣ Event counter

```python
event_count += 1
```

Counter का उपयोग होता है:

* Stream activity देखने के लिए
* Debugging statistics के लिए
* Logger की स्थिति समय-समय पर दिखाने के लिए

```python
if event_count % 10 == 0:
```

हर 10 events के बाद बीच का summary दिखाया जाता है।

---

### 6️⃣ Stream रोकना

इस उदाहरण में stream को अनंत माना गया है:

* इसे manually रोका जाता है (`Ctrl+C`)
* `KeyboardInterrupt` को स्पष्ट रूप से पकड़ा जाता है
* Connection सही ढंग से बंद किया जाता है

---

## ज़िम्मेदारियों का अंतिम बँटवारा

**`on_trade()`**:

* Trading events देता है
* Positions, orders और deals को एक साथ देता है
* बदलावों का अर्थ नहीं निकालता
* Trading के फैसले नहीं लेता

**आपका code**:

* तय करता है कि कौन-से events process करने हैं
* प्रतिक्रिया या logging का logic लागू करता है
* Stream कितनी देर चलेगा, यह manage करता है

---

## सारांश

यह उदाहरण unified trading event stream का तरीका दिखाता है:

**subscribe करें → trade events लें → type के अनुसार बाँटें → हर category process करें**

मुख्य बातें:

* `on_trade()` सभी trading activity (positions, orders, deals) का एक साझा stream देता है
* हर update में एक साथ कई प्रकार के events हो सकते हैं
* इन कामों की ज़िम्मेदारी user code की है:
  * Event lists (`new_positions`, `disappeared_positions` आदि) पर क्रम से जाना
  * Event types को वर्गीकृत करना
  * हर event type के लिए business logic लागू करना
  * बदलाव log करना या उन पर प्रतिक्रिया देना

API positions, orders और deals को एक stream में जोड़कर trading events का पूरा data source देती है; events संभालने और business logic का सारा काम user code में होता है।
