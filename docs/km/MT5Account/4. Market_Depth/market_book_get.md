# យកទិន្នន័យជម្រៅទីផ្សារ

> **ស្នើ៖** យកទិន្នន័យជម្រៅទីផ្សារ (order book) ពេលនេះ សម្រាប់ symbol ដែលបានជាវ។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.market_book_get(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `MarketBookGet` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)
* **enum ក្នុងវិធីនេះ៖** 1 enum សរុប 4 ថេរ (លទ្ធផល 1)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        Gets the current Depth of Market (DOM) data for a symbol.

        Returns:
            MarketBookGetData: A list of book entries for the symbol's DOM.
        """
```

**សារស្នើ៖**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | ឈ្មោះ symbol (ឧ. "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | deadline សម្រាប់ប្រតិបត្តិការ (ស្រេចចិត្ត)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | event សម្រាប់បោះបង់សំណើ (ស្រេចចិត្ត)        |

---

## ⬆️ លទ្ធផល

ត្រឡប់ object `MarketBookGetData`។

**វាល `MarketBookGetData`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | បញ្ជីធាតុក្នុង order book           |

**វាល `MrpcMqlBookInfo`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | ប្រភេទ order (enum)                   |
| `price`                | `double`  | កម្រិតតម្លៃ                          |
| `volume`               | `int64`   | volume គិតជា lot (ចាស់)              |
| `volume_real`          | `double`  | volume ពិតគិតជា lot                  |

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

### `BookType`

ប្រើក្នុង `MrpcMqlBookInfo` ដើម្បីបង្ហាញប្រភេទធាតុក្នុង order book។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | order លក់                           |
| `BOOK_TYPE_BUY`         | 1     | order ទិញ                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | order លក់តាមតម្លៃទីផ្សារ           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | order ទិញតាមតម្លៃទីផ្សារ            |

**របៀបប្រើ៖**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Access enum values
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** យកទិន្នន័យទីផ្សារ Level 2 ពេលនេះ (order book) សម្រាប់ symbol។
* **ហេតុអ្វីត្រូវការ។** វិភាគជម្រៅទីផ្សារ បរិមាណជួញដូរ bid/ask និងលំហូរ order។
* **ត្រូវជាវមុន។** ត្រូវហៅ `market_book_add` សិន។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* យកស្ថានភាពពេលនេះនៃ DOM
* វិភាគកម្រិតបរិមាណជួញដូរ bid/ask
* តាមដានជម្រៅ order book
* រកតំបន់ support/resistance
* គណនា volume តាមកម្រិតតម្លៃ
* រក order ធំ (iceberg)
* វិភាគ microstructure ទីផ្សារ

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**[MarketBookGet - របៀបដំណើរការ](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_get_HOW.md)**

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន និងភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **ត្រូវជាវមុន៖** ត្រូវហៅ `market_book_add` មុនវិធីនេះ។
* **ទិន្នន័យទទេ៖** ត្រឡប់បញ្ជីទទេ បើគ្មានទិន្នន័យ DOM។
* **DOM ពី broker៖** broker មិនមែនទាំងអស់ផ្តល់ទិន្នន័យ DOM។
* **ពេលស្នើ៖** ត្រឡប់ស្ថានភាពពេលស្នើ។
* **វាល volume៖** ប្រើ `volume_real` (double) ជំនួស `volume` (int64)។
* **កម្រិតតម្លៃ៖** តម្រៀបតាមតម្លៃ (bid/ask ល្អបំផុតមុន)។

---

## 🔗 ឧទាហរណ៍

### 1) យកទិន្នន័យ DOM ពេលនេះ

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
        # First, subscribe to DOM
        await account.market_book_add("EURUSD")

        # Get DOM data
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD Market Depth:")
        print(f"Total levels: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Show first 10 levels
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) វិភាគ spread bid/ask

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

        # Subscribe and get DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] No DOM data available for {symbol}")
            return

        # Separate buy and sell orders
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f} (Volume: {best_bid.volume_real:.2f})")
            print(f"  Best Ask: {best_ask.price:.5f} (Volume: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) គណនាបរិមាណជួញដូរសរុប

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

        # Calculate total volume by side
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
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

### 4) រកកម្រិត support/resistance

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

        # Find top 5 volume levels
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - Highest Volume Levels:\n")
        print(f"{'Rank':<6} {'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Large volume clusters may act as support/resistance")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) តាមដានអតុល្យភាព DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Monitor DOM imbalance for specified duration"""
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
        print(f"[MONITORING] {symbol} DOM imbalance for {duration} seconds\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Calculate imbalance
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Clear screen
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM Imbalance ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nImbalance: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Strong BUY pressure")
                elif imbalance < -20:
                    print("\n[SIGNAL] Strong SELL pressure")
                else:
                    print("\n[SIGNAL] Balanced market")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Monitoring ended")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) វិភាគ volume តាមតម្លៃ (VAP)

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

        # Group volume by price bins (e.g., 5 pip ranges)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Round price to nearest bin
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Sort by price
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range} pip bins)\n")
        print(f"{'Price Range':<20} {'Volume':<15} {'Bar':<30}")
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

## 📚 មើលផងដែរ

* [MarketBookAdd](./market_book_add.md) - ជាវបច្ចុប្បន្នភាព DOM
* [MarketBookRelease](./market_book_release.md) - ឈប់ជាវ DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - យកតម្លៃ tick ពេលនេះ
