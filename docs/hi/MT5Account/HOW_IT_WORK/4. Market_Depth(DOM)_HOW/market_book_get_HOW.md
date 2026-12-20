## market_book_get — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `market_book_get()` से **Depth of Market (DOM) का मौजूदा snapshot** लेकर BUY और SELL sides की **अपनी liquidity calculations** कैसे करें।

इस उदाहरण में DOM मौजूदा market state का data source है; analysis और उसका अर्थ निकालने का काम client side पर होता है।

---

## Method का signature

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* Method asynchronous है और इसे `await` के साथ call किया जाता है
* Updates के stream के बजाय **मौजूदा DOM snapshot** लौटाता है
* Data aggregate या analyze नहीं करता
* मानता है कि DOM subscription पहले से खुला है

---

## 🧩 Code Example — कुल liquidity निकालना

```python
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

        # 1. DOM खोलें
        await account.market_book_add(symbol)

        # 2. मौजूदा DOM snapshot लें
        dom_data = await account.market_book_get(symbol)

        # 3. दोनों sides का कुल मात्रा निकालें
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM के कुल स्तर: {len(dom_data.mql_book_infos)}")
        print(f"  BUY side की मात्रा: {buy_volume:.2f} lots")
        print(f"  SELL side की मात्रा: {sell_volume:.2f} lots")
        print(f"  कुल मात्रा: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY side पर पर्याप्त liquidity")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL side पर पर्याप्त liquidity")
            else:
                print("  [SIGNAL] Liquidity संतुलित है")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

इस उदाहरण में DOM data के आधार पर liquidity की पूरी calculation user code में दिखाई गई है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ DOM खोलना

```python
await account.market_book_add(symbol)
```

इस चरण में:

* Terminal symbol का order book बनाए रखना शुरू करता है
* यह call न हो तो `market_book_get` खाली data लौटा सकता है

---

### 2️⃣ DOM snapshot लेना

```python
dom_data = await account.market_book_get(symbol)
```

Method लौटाता है:

* Order levels की list `mql_book_infos`
* हर element order book के एक level को दर्शाता है

यह **एक पल का snapshot** है, stream नहीं।

---

### 3️⃣ Orders को sides के अनुसार अलग करना

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Order type से market side तय होती है:

* SELL — उपलब्ध liquidity की पेशकश
* BUY — liquidity की माँग

Type का अर्थ user code तय करता है।

---

### 4️⃣ Volume जोड़ना

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

इस चरण में:

* दोनों sides के volumes जोड़े जाते हैं
* API aggregation नहीं करती

---

### 5️⃣ User code में analysis

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

सीमा तय करने वाली values:

* User इन्हें तय करता है
* API में इनकी कोई तय value नहीं है

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`market_book_get()`**:

* मौजूदा order book state लौटाता है
* History store नहीं करता
* Liquidity calculate नहीं करता
* Signals generate नहीं करता

**आपका code**:

* Volumes जोड़ता है
* Percentages निकालता है
* Supply और demand के balance का अर्थ निकालता है

---

## सारांश

यह उदाहरण DOM analysis का तरीका दिखाता है:

> **order book snapshot लें → levels जोड़ें → liquidity का आकलन करें → निष्कर्ष निकालें**

`market_book_get()` method raw DOM data देता है; analysis और signals पूरी तरह user code में तैयार होते हैं।
