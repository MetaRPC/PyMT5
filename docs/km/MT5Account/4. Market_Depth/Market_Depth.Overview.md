# MT5Account - ជម្រៅទីផ្សារ (DOM) - ទិដ្ឋភាពទូទៅ

> ជាវ យក និងគ្រប់គ្រងទិន្នន័យជម្រៅទីផ្សារ (DOM)៖ តាមដាន order book ហើយវិភាគបរិមាណជួញដូរ និងតាមដានកម្រិត bid/ask។

## 📁 អ្វីនៅទីនេះ

### ប្រតិបត្តិការ DOM

* **[market_book_add](./market_book_add.md)** - ជាវបច្ចុប្បន្នភាព DOM សម្រាប់ symbol។
* **[market_book_get](./market_book_get.md)** - យកទិន្នន័យ DOM ពេលនេះ។
* **[market_book_release](./market_book_release.md)** - ឈប់ជាវបច្ចុប្បន្នភាព DOM។

---

## 📚 មេរៀនម្តងមួយជំហាន

**កំណត់សម្គាល់៖** វិធី DOM ទាំងអស់ជា async។ មើលទំព័រវិធីនីមួយៗសម្រាប់ឧទាហរណ៍លម្អិត។

* **[market_book_add](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_add_HOW.md)** - ឧទាហរណ៍ការជាវ
* **[market_book_get](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_get_HOW.md)** - លំនាំវិភាគ DOM
* **[market_book_release](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_release_HOW.md)** - ឧទាហរណ៍សម្អាតធនធាន

---

## 🧭 ពន្យល់ឱ្យងាយ

* **market_book_add** -> **ជាវ** ទិន្នន័យទីផ្សារ Level 2 (order book)។
* **market_book_get** -> **យក** ស្ថានភាពពេលនេះនៃ DOM ព្រមកម្រិត bid/ask។
* **market_book_release** -> **ឈប់ជាវ** និងដោះធនធានពេលរួច។

> គោលការណ៍៖ **ជាវម្ដង** ដោយ `market_book_add` រួច **សួរម្តងហើយម្តងទៀត** ដោយ `market_book_get` ហើយ **សម្អាត** ដោយ `market_book_release`។

---

## ជ្រើសរហ័ស

| បើអ្នកត្រូវការ | ប្រើ | ត្រឡប់ | បញ្ចូលសំខាន់ |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| ជាវបច្ចុប្បន្នភាព DOM | `market_book_add` | MarketBookAddData | symbol |
| យកស្ថានភាពពេលនេះនៃ order book | `market_book_get` | MarketBookGetData | symbol |
| ឈប់ជាវ DOM | `market_book_release` | MarketBookReleaseData | symbol |
| វិភាគបរិមាណជួញដូរ bid/ask | `market_book_get` | MarketBookGetData | symbol |
| តាមដានលំហូរ order | `market_book_get` | MarketBookGetData | symbol (ក្នុងរង្វិល) |
| រកកម្រិត support/resistance | `market_book_get` | MarketBookGetData | symbol |

---

## ℹ️ តំណពាក់ព័ន្ធ និងចំណុចប្រុង

* **DOM ពី broker៖** broker មិនមែនទាំងអស់ផ្តល់ទិន្នន័យ DOM។ សួរ broker របស់អ្នក។
* **ត្រូវជាវមុន៖** ត្រូវហៅ `market_book_add` មុន `market_book_get`។
* **symbol ត្រូវបានជ្រើស៖** symbol ត្រូវនៅក្នុង Market Watch មុនជាវ។
* **ត្រូវដោះជានិច្ច៖** ហៅ `market_book_release` ពេលរួច ដើម្បីដោះធនធាន។
* **ទិន្នន័យទទេ៖** ត្រឡប់បញ្ជីទទេ បើគ្មានទិន្នន័យ DOM ឬមិនទាន់ជាវ។
* **វិធី async៖** ប្រតិបត្តិការ DOM ទាំងអស់ជា async។ ប្រើ `await`។
* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធីទាំងអស់ភ្ជាប់ឡើងវិញតាម `execute_with_reconnect`។
* **តាម symbol៖** ជាវ និងឈប់ជាវ symbol នីមួយៗដាច់ពីគ្នា។
* **enum ប្រភេទ៖** ក្នុង `MrpcMqlBookInfo` ប្រភេទ 0 និង 2 = order SELL ហើយប្រភេទ 1 និង 3 = order BUY។
* **វាល volume៖** ប្រើ `volume_real` (double) ជំនួស `volume` (int64)។
* **ទិន្នន័យភ្លាមៗ៖** DOM ធ្វើបច្ចុប្បន្នភាពភ្លាមៗ។ ហៅ `market_book_get` ម្តងហើយម្តងទៀតដើម្បីតាមដាន។

---

## 🟢 កូដខ្លី

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Subscribe to DOM
async def subscribe_dom():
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
        # Subscribe to EURUSD DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Subscribed to EURUSD DOM")
        else:
            print(f"[FAILED] Could not subscribe")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Get DOM data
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
        # Subscribe first
        await account.market_book_add("EURUSD")

        # Get DOM snapshot
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD has {len(dom_data.mql_book_infos)} levels")

        for entry in dom_data.mql_book_infos[:5]:  # Show first 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Unsubscribe from DOM
async def unsubscribe_dom():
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
        # Subscribe
        await account.market_book_add("EURUSD")

        # Do analysis...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} levels")

        # Unsubscribe when done
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM released")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Complete DOM workflow
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. Subscribe to DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Could not subscribe to {symbol}")
            return

        print(f"[1] Subscribed to {symbol} DOM")

        # 2. Monitor DOM for 10 seconds
        print(f"[2] Monitoring DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Calculate liquidity
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Levels: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Unsubscribe
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM released successfully")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analyze bid/ask spread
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

        # Separate buy and sell orders
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f}")
            print(f"  Best Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Cleanup
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Monitor multiple symbols
async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Subscribe to all symbols
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Monitor all symbols
        print("\n[MONITORING] DOM for all symbols:")

        for _ in range(5):  # Monitor for 5 iterations
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Levels: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Unsubscribe from all symbols
        print("\n[RELEASING] All subscriptions...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager for automatic cleanup
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager for automatic DOM subscription cleanup"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)

async def main():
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
        # DOM is automatically released on exit
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} levels")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Find key liquidity levels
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
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - Top 5 volume levels:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Cleanup
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 មើលផងដែរ

* **Symbol៖** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - បន្ថែម symbol ទៅ Market Watch មុនជាវ
* **តម្លៃ៖** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - យកតម្លៃ tick ពេលនេះ
* **Streaming៖** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - stream tick ភ្លាមៗ
