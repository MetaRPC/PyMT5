# Stream tick របស់ symbol ភ្លាមៗ

> **ស្នើ៖** ជាវទិន្នន័យ tick ភ្លាមៗសម្រាប់ symbol ដែលកំណត់។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.on_symbol_tick(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.SubscriptionService`
* **និយមន័យ proto៖** `OnSymbolTick` (កំណត់ក្នុង `mt5-term-api-subscriptions.proto`)

### RPC

* **សេវា៖** `mt5_term_api.SubscriptionService`
* **វិធី៖** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** Stream tick តម្លៃភ្លាមៗសម្រាប់ symbol ដែលកំណត់។
* **ហេតុអ្វីត្រូវការ។** តាមដានតម្លៃផ្ទាល់ ធ្វើយុទ្ធសាស្ត្រផ្អែកលើ tick និងតាមដានចលនាទីផ្សារ។
* **ប្រេកង់ខ្ពស់។** អាចបង្កើតបច្ចុប្បន្នភាពច្រើនក្នុងមួយវិនាទី ពេលទីផ្សារសកម្ម។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* តាមដានការប្រែប្រួលតម្លៃភ្លាមៗសម្រាប់ symbol
* ធ្វើយុទ្ធសាស្ត្រជួញដូរផ្អែកលើ tick
* តាមដាន spread bid/ask ភ្លាមៗ
* សរសេរផ្ទាំងតម្លៃផ្ទាល់
* ចាប់ចលនាតម្លៃភ្លាម
* ប្រមូលទិន្នន័យ tick សម្រាប់វិភាគ


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time tick data for specified symbols.

        Yields:
            OnSymbolTickData: Async stream of tick data responses.
        """
```

**សារស្នើ៖**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | ឈ្មោះ symbol ដែលត្រូវជាវ (ឧ. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | ព្រឹត្តិការណ៍សម្រាប់បោះបង់ stream (ស្រេចចិត្ត) |

---

## ⬆️ លទ្ធផល - async generator

ត្រឡប់ async generator ដែលផ្តល់ object `OnSymbolTickData`។

**វាល `OnSymbolTickData`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | ទិន្នន័យ tick (មើលខាងក្រោម) |
| `terminal_instance_guid_id`   | `str`                     | អត្តសញ្ញាណ instance terminal |

**វាល `MrpcSubscriptionMqlTick`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | ឈ្មោះ symbol |
| `time`        | `google.protobuf.Timestamp`   | ពេលបច្ចុប្បន្នភាពតម្លៃចុងក្រោយ |
| `time_msc`    | `int64`                       | ពេលបច្ចុប្បន្នភាពតម្លៃចុងក្រោយ (មិល្លីវិនាទី) |
| `bid`         | `float64`| តម្លៃ bid បច្ចុប្បន្ន |
| `ask`         | `float64`| តម្លៃ ask បច្ចុប្បន្ន |
| `last`        | `float64`| តម្លៃ deal ចុងក្រោយ (Last) |
| `volume`      | `uint64` | volume សម្រាប់តម្លៃ Last បច្ចុប្បន្ន |
| `volume_real` | `float64`| volume សម្រាប់តម្លៃ Last បច្ចុប្បន្ន (ពិត) |
| `flags`       | `uint32` | ទង់ tick (បង្ហាញ buy/sell) |


---

## 📚 មេរៀន

ពន្យល់ម្តងមួយបន្ទាត់ ព្រមឧទាហរណ៍ មើល៖
**[OnSymbolTick - របៀបដំណើរការ](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី streaming របស់ `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_stream_with_reconnect`។
* **Async generator៖** វិធីនេះត្រឡប់ async generator។ ប្រើ `async for` ដើម្បីទទួលទិន្នន័យ។
* **symbol ច្រើន៖** អ្នកអាចជាវ symbol ច្រើនក្នុង stream តែមួយ។
* **ការបោះបង់៖** ដាក់ `asyncio.Event` ហើយហៅ `event.set()` ដើម្បីបញ្ឈប់ stream ដោយរលូន។
* **ប្រេកង់ខ្ពស់៖** Stream tick អាចប្រេកង់ខ្ពស់ណាស់។ ធ្វើការដំណើរការឱ្យស្រាល។
* **គ្រប់គ្រងធនធាន៖** តែងតែបោះបង់ stream ពេលរួច ដើម្បីដោះធនធាន។
* **ដោះស្រាយកំហុស៖** កំហុសត្រូវបានលើកជា exception។ រុំក្នុង try/except ដើម្បីដោះស្រាយកំហុស។
* **ការដោះស្រាយ UUID៖** server បង្កើត UUID របស់ instance terminal ដោយស្វ័យប្រវត្តិ បើអ្នកមិនដាក់។
  បើចង់គ្រប់គ្រងផ្ទាល់ (ឧ. ក្នុង streaming) ដាក់ `id_=uuid4()` ទៅ constructor។

---

## 🔗 ឧទាហរណ៍

### 1) តាមដាន tick ផ្ទាល់សម្រាប់ EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Subscribe to EURUSD ticks
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Stopping tick stream...")

    finally:
        await account.channel.close()

# Run
asyncio.run(monitor_ticks())
```

### 2) តាមដាន symbol ច្រើន ព្រមការបោះបង់

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

    # Create cancellation event
    cancel_event = asyncio.Event()

    # Stop after 30 seconds
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nStopping stream...")

    try:
        # Start auto-cancel task
        cancel_task = asyncio.create_task(auto_cancel())

        # Subscribe to multiple symbols
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # for 4-digit pairs

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) តាមដានស្ថិតិ spread bid-ask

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

    # Statistics storage
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Stop after 60 seconds
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # Print statistics
        print("\n=== Spread Statistics ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Ticks received: {len(spread_list)}")
            print(f"  Average spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min_spread * 10000:.1f} pips")
            print(f"  Max spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) ប្រព័ន្ធដាស់តឿនតម្លៃ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Set price alerts
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Check above threshold
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"is ABOVE {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Check below threshold
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"is BELOW {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Stop if all alerts triggered
            if len(triggered) == len(alerts) * 2:
                print("\nAll alerts triggered. Stopping...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) កត់ត្រា tick ភ្លាមៗទៅ CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    # Stop after 5 minutes
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Open CSV file
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Write to CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"Logged {tick_count} ticks...")
                    csvfile.flush()  # Flush to disk

        await stop_task
        print(f"\nTotal ticks logged: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) តាមដាន tick ស្របគ្នាដោយ task

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Process EURUSD ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Throttle output

async def process_gbpusd_ticks(account):
    """Process GBPUSD ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Throttle output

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
        # Run multiple streams concurrently
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nStopping streams...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 មើលផងដែរ

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - យក tick ពេលនេះ (ម្ដង)
* [OnTrade](./on_trade.md) - Stream ព្រឹត្តិការណ៍ជួញដូរ
* [OnPositionProfit](./on_position_profit.md) - Stream បច្ចុប្បន្នភាពចំណេញទីតាំង
