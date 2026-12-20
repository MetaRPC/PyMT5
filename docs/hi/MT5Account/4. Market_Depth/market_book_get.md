# Market Depth का data प्राप्त करें

> **Request:** जिस symbol की subscription ली गई है, उसका मौजूदा Depth of Market (order book) data प्राप्त करें।

**API जानकारी:**

* **Python API:** `MT5Account.market_book_get(...)` (में परिभाषित `package/MetaRpcMT5/mt5_account.py`)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `MarketBookGet` (`mt5-term-api-market-info.proto` में परिभाषित)
* **इस method में enums:** 1 enum 4 constants के साथ (1 output)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **बनाया गया low-level client:** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        किसी symbol का मौजूदा Depth of Market (DOM) data प्राप्त करता है।

        लौटाता है:
            MarketBookGetData: symbol के DOM की book entries की सूची।
        """
```

**Request का message:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // symbol का नाम
}
```

---

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | symbol का नाम (जैसे, "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | operation की समय-सीमा (वैकल्पिक)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request रद्द करने का event (वैकल्पिक)        |

---

## ⬆️ आउटपुट

`MarketBookGetData` object लौटाता है।

**MarketBookGetData के fields:**

| फ़ील्ड                  | प्रकार                     | विवरण                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | order book entries की सूची           |

**MrpcMqlBookInfo के fields:**

| फ़ील्ड                  | प्रकार      | विवरण                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | order का type (enum)                   |
| `price`                | `double`  | कीमत का level                          |
| `volume`               | `int64`   | lots में volume (पुराना field)              |
| `volume_real`          | `double`  | lots में वास्तविक volume                  |

---

## 🧱 संबंधित enums (proto से)

### `BookType`

`MrpcMqlBookInfo` में order book entry का type बताने के लिए उपयोग किया जाता है।

| Constant का नाम           | Value | विवरण                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | SELL order                           |
| `BOOK_TYPE_BUY`         | 1     | BUY order                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | market price पर SELL order           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | market price पर BUY order            |

**उपयोग:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# enum values देखें
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 मुख्य बातें

* **यह क्या करता है।** किसी symbol का मौजूदा Level 2 market data (order book) प्राप्त करता है।
* **इसकी ज़रूरत क्यों पड़ती है।** Market Depth, Bid/Ask liquidity और order flow का विश्लेषण करने के लिए।
* **सदस्यता ज़रूरी है।** पहले `market_book_add` call करें।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* DOM का मौजूदा snapshot पाने के लिए
* Bid/Ask liquidity का विश्लेषण करने के लिए
* order book की गहराई पर नज़र रखने के लिए
* support/resistance zones पहचानने के लिए
* अलग-अलग price levels पर volume की गणना करने के लिए
* बड़े orders पहचानने के लिए (iceberg detection)
* market microstructure का विश्लेषण करने के लिए

---

## 📚 ट्यूटोरियल

हर चरण की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[MarketBookGet - यह कैसे काम करता है](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से सुरक्षा और `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **सदस्यता ज़रूरी है:** इस method से पहले `market_book_add` call करें।
* **खाली data:** DOM data उपलब्ध न होने पर खाली list लौटती है।
* **Broker support:** सभी brokers DOM data नहीं देते।
* **Real-time snapshot:** request के समय की स्थिति लौटाता है।
* **Volume fields:** `volume` (int64) की जगह `volume_real` (double) का उपयोग करें।
* **price levels:** कीमत के अनुसार क्रमबद्ध होते हैं; सबसे अच्छा Bid/Ask level पहले आता है।

---

## 🔗 उपयोग के उदाहरण

### 1) मौजूदा DOM data प्राप्त करें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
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
        # पहले DOM subscribe करें
        await account.market_book_add("EURUSD")

        # DOM data प्राप्त करें
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD का Market Depth:")
        print(f"कुल स्तर: {len(dom_data.mql_book_infos)}\n")

        print(f"{'प्रकार':<10} {'price':<15} {'volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Show first 10 levels
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Bid/Ask spread का विश्लेषण करें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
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

        # DOM subscribe करें और data लें
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] {symbol} के लिए DOM data उपलब्ध नहीं है")
            return

        # BUY और SELL orders अलग करें
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  सबसे अच्छा Bid: {best_bid.price:.5f} (volume: {best_bid.volume_real:.2f})")
            print(f"  सबसे अच्छा Ask: {best_ask.price:.5f} (volume: {best_ask.volume_real:.2f})")
            print(f"  spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) कुल liquidity की गणना करें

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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # हर side का कुल volume निकालें
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM के कुल स्तर: {len(dom_data.mql_book_infos)}")
        print(f"  BUY side का volume: {buy_volume:.2f} lots")
        print(f"  SELL side का volume: {sell_volume:.2f} lots")
        print(f"  कुल volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY side पर मज़बूत liquidity")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL side पर मज़बूत liquidity")
            else:
                print("  [SIGNAL] liquidity संतुलित है")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) support/resistance levels ढूँढ़ें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # सबसे अधिक volume वाले 5 levels ढूँढ़ें
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} के सबसे अधिक volume वाले स्तर:\n")
        print(f"{'क्रम':<6} {'प्रकार':<10} {'price':<15} {'volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] ज़्यादा volume वाले समूह support/resistance levels की तरह काम कर सकते हैं")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) DOM imbalance पर नज़र रखें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """तय समय तक DOM के imbalance पर नज़र रखें।"""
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

        await account.market_book_add(symbol)
        print(f"[MONITORING] {duration} सेकंड तक {symbol} के DOM imbalance पर नज़र रख रहे हैं\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # imbalance की गणना करें
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # स्क्रीन साफ़ करें
                print("\033[2J\033[H")

                print(f"=== {symbol} का DOM imbalance ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nअसंतुलन: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] BUY का मज़बूत दबाव")
                elif imbalance < -20:
                    print("\n[SIGNAL] SELL का मज़बूत दबाव")
                else:
                    print("\n[SIGNAL] market संतुलित है")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] निगरानी समाप्त हुई")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Volume at Price (VAP) का विश्लेषण करें

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # price bins के अनुसार volume को समूहित करें (जैसे, 5 pip की सीमाएँ)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # price को निकटतम bin तक round करें
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # price के अनुसार क्रमबद्ध करें
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range} pip के price ranges)\n")
        print(f"{'price की सीमा':<20} {'volume':<15} {'बार':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Show top 15 bins
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 यह भी देखें

* [MarketBookAdd](./market_book_add.md) - DOM updates subscribe करें
* [MarketBookRelease](./market_book_release.md) - DOM unsubscribe करें
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - मौजूदा tick prices प्राप्त करें
