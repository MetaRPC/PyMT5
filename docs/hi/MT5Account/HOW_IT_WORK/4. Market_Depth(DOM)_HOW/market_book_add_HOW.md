## market_book_add / market_book_get / market_book_release — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण **Depth of Market (DOM) के साथ काम करने का पूरा lifecycle** दिखाता है:

1. किसी symbol के DOM के लिए subscribe करना
2. मौजूदा order book state नियमित रूप से लेना
3. Order levels दिखाना
4. Subscription को ठीक से बंद करना

यहाँ DOM को समय के साथ बदलने वाली **live market state** के रूप में इस्तेमाल किया गया है; low-level methods data देने और control करने का काम करते हैं।

---

## इस्तेमाल किए गए methods

इस उदाहरण में तीन low-level methods इस्तेमाल किए गए हैं:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

इनकी भूमिकाएँ:

* `market_book_add` — DOM खोलता है और subscription दर्ज करता है
* `market_book_get` — मौजूदा order book snapshot लौटाता है
* `market_book_release` — DOM बंद करता है और resources मुक्त करता है

---

## 🧩 Code Example — DOM को subscribe करके monitor करना

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """तय समय तक DOM को subscribe करके उस पर नज़र रखें।"""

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
        # 1. DOM के लिए subscribe करें
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} DOM के लिए subscribe नहीं कर सके")
            return

        print(f"[SUBSCRIBED] {symbol} DOM को {duration} सेकंड तक निगरानी कर रहे हैं\n")

        start_time = asyncio.get_event_loop().time()

        # 2. DOM snapshot नियमित रूप से लें
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # स्क्रीन साफ करें

            print(f"=== {symbol} का Market Depth ===")
            print(f"कुल levels: {len(dom_data.mql_book_infos)}\n")

            print(f"{'प्रकार':<10} {'मूल्य':<15} {'मात्रा':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. DOM से unsubscribe करें
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} के DOM की निगरानी रोक दी गई")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ DOM के लिए subscribe करना

```python
result = await account.market_book_add(symbol)
```

इस चरण में:

* Terminal symbol का order book खोलता है
* Server DOM state बनाए रखना शुरू करता है
* Operation की सफलता बताने वाला flag लौटता है

यह चरण न हो तो `market_book_get` काम नहीं करेगा।

---

### 2️⃣ Monitoring loop

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Loop:

* तय समय तक चलता है
* मौजूदा DOM state नियमित रूप से माँगता है
* History store नहीं करता — केवल मौजूदा snapshot रखता है

---

### 3️⃣ मौजूदा order book state लेना

```python
dom_data = await account.market_book_get(symbol)
```

Method लौटाता है:

* Order levels की list
* हर level में price, volume और type होता है

यह **इस समय की market state का snapshot** है।

---

### 4️⃣ Levels दिखाना

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

आपका code:

* तय करता है कि कितने levels दिखाने हैं
* Order type (BUY / SELL) का अर्थ तय करता है
* Output को format करता है

API data को दिखाने के तरीके में दखल नहीं देती।

---

### 5️⃣ Subscription बंद करना

```python
await account.market_book_release(symbol)
```

ध्यान दें:

* DOM को स्पष्ट रूप से बंद करना ज़रूरी है
* इससे server और terminal के resources मुक्त होते हैं
* ऐसा न करने पर subscription सक्रिय रहेगा

---

## Low-level methods की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`market_book_add`**:

* DOM खोलता है
* Subscription दर्ज करता है

**`market_book_get`**:

* मौजूदा order book snapshot लौटाता है
* Data stream नहीं करता

**`market_book_release`**:

* DOM बंद करता है
* Resources मुक्त करता है

**आपका code**:

* Polling frequency तय करता है
* Data को format करता है
* तय करता है कि market को कितनी देर monitor करना है

---

## सारांश

यह उदाहरण DOM के साथ काम करने का सामान्य तरीका दिखाता है:

> **subscribe करें → state नियमित रूप से लें → process करें → ठीक से unsubscribe करें**

Low-level methods DOM access को control करते हैं; निगरानी और data इस्तेमाल करने का पूरा logic user code में रहता है।
