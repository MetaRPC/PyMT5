## on_symbol_tick — यह कैसे काम करता है

---

## 📌 परिचय

`on_symbol_tick()` एक low-level streaming method है, जिससे एक या अधिक symbols का **raw tick data real time में** मिलता है।

इस method से हर market tick (Bid/Ask) मिलता है, लेकिन यह **calculation नहीं करता और state बनाए नहीं रखता**। Derived metrics, analysis और trading logic का पूरा implementation user code में होता है।

इस उदाहरण में तय समयावधि के **Bid-Ask spread के statistics इकट्ठा करने** के लिए tick stream का उपयोग किया गया है।

---

## Method का signature

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

मुख्य विशेषताएँ:

* Asynchronous streaming method (`async for`)
* Tick updates का stream लौटाता है
* इसमें stream रोकने का built-in तरीका नहीं है
* Stream कितनी देर चलेगा, यह पूरी तरह user तय करता है

---

## 🧩 Code Example — Bid-Ask spread के statistics track करना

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

        print("\n=== Spread के आँकड़े ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  मिले ticks: {len(values)}")
            print(f"  औसत Spread: {avg_spread * 10000:.1f} pips")
            print(f"  न्यूनतम Spread: {min(values) * 10000:.1f} pips")
            print(f"  अधिकतम Spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Data store करने की तैयारी

```python
spreads = defaultdict(list)
```

User data इकट्ठा करने के लिए एक structure बनाई जाती है:

* Key — trading symbol का नाम
* Value — दर्ज किए गए spread values की list

`on_symbol_tick()` method **aggregation नहीं करता और history store नहीं करता**; इसलिए सभी statistics खुद इकट्ठा करने होते हैं।

---

### 2️⃣ Stream कितनी देर चलेगा, इसे manage करना

```python
cancel_event = asyncio.Event()
```

Stream रोकने का built-in तरीका नहीं है।

`cancellation_event` के ज़रिए stream कितनी देर चलेगा, यह user पूरी तरह नियंत्रित करता है।

---

### 3️⃣ Timer से asynchronous रूप से stream रोकना

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

सहायक coroutine:

* Tick processing के साथ-साथ चलती है
* तय समयावधि तक इंतज़ार करती है
* बिना exception के stream को सही ढंग से रोकती है

---

### 4️⃣ Tick stream के लिए subscribe करना

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

इस चरण में:

* चुने हुए symbols के लिए subscription शुरू होता है
* Server tick updates भेजना शुरू करता है
* Loop का हर iteration एक market tick से जुड़ा है

Method market state के बजाय **event stream** लौटाता है।

---

### 5️⃣ User code में tick process करना

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

यहाँ पूरा business logic चलता है:

* Derived values की calculation
* Data aggregation
* Analysis की तैयारी

इस प्रक्रिया में API केवल data source का काम करती है।

---

### 6️⃣ Stream रोकना और बाद में data process करना

`cancel_event` set होने के बाद:

* Data stream सही ढंग से बंद होता है
* आपका code analysis शुरू करता है
* ज़रूरी calculations की जाती हैं

---

### 7️⃣ Data process करना और statistics दिखाना

```python
print("\n=== Spread के आँकड़े ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  मिले ticks: {len(values)}")
    print(f"  औसत Spread: {avg_spread * 10000:.1f} pips")
    print(f"  न्यूनतम Spread: {min(values) * 10000:.1f} pips")
    print(f"  अधिकतम Spread: {max(values) * 10000:.1f} pips")
```

इस समय stream बंद हो चुका होता है और code **केवल इकट्ठे किए गए data** के साथ काम करता है।

यहाँ ये काम होते हैं:

* उन सभी symbols पर क्रम से जाना जिनके ticks मिले
* इकट्ठे किए गए spread values का analysis
* Aggregated metrics की calculation

---

#### मिले हुए ticks की संख्या

```python
len(values)
```

इससे पता चलता है:

* कितने market events मिले
* Stream में updates की वास्तविक आवृत्ति
* चुनी हुई अवधि में symbol की liquidity का अनुमान

---

#### औसत spread

```python
avg_spread = sum(values) / len(values)
```

औसत value की calculation **stream बंद होने के बाद** होती है:

* API पहले से तैयार aggregate values नहीं देती
* Calculations user code में होती हैं
* ज़रूरत के अनुसार formula बदला जा सकता है

Pips में conversion:

```python
avg_spread * 10000
```

— यह user का तय किया हुआ तरीका है, API का हिस्सा नहीं।

---

#### न्यूनतम और अधिकतम spread

```python
min(values)
max(values)
```

इससे आप:

* Spread में उतार-चढ़ाव की सीमा देख सकते हैं
* बहुत बड़ी या छोटी values पहचान सकते हैं
* अलग-अलग symbols के व्यवहार की तुलना कर सकते हैं

---

## ज़िम्मेदारियों का अंतिम बँटवारा

**`on_symbol_tick()`**:

* Raw market events देता है
* Data का अर्थ नहीं निकालता
* Stream कितनी देर चलेगा, यह manage नहीं करता
* History store नहीं करता

**आपका code**:

* Subscription manage करता है
* तय करता है कि कितनी देर process करना है
* Metrics calculate करता है
* Analysis या strategies बनाता है

---

## सारांश

यह उदाहरण raw data streaming का तरीका दिखाता है:

**subscribe करें → raw ticks लें → data इकट्ठा करें → statistics निकालें**

मुख्य बातें:

* `on_symbol_tick()` raw market ticks (Bid/Ask) देता है, derived metrics नहीं
* हर tick एक अलग market event है
* इन कामों की ज़िम्मेदारी user code की है:
  * Tick history store करना
  * Derived values (spread, average, min/max) निकालना
  * Stream कितनी देर चलेगा, यह तय करना
  * इकट्ठे data को बाद में process करना

API केवल data source का काम करती है; analysis, aggregation और अर्थ निकालने का पूरा काम user code में होता है।
