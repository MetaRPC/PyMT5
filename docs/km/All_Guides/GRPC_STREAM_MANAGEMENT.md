# មគ្គុទេសក៍ gRPC Streaming និងការគ្រប់គ្រងការជាវ

> **មគ្គុទេសក៍ពេញ** សម្រាប់ការជាវទិន្នន័យពេលវេលាពិតក្នុង PyMT5

ឯកសារនេះគ្របដណ្តប់៖

- ✅ **របៀបជាវឱ្យត្រឹមត្រូវ** ទៅ stream ទិន្នន័យទីផ្សារ
- ✅ **របៀបបញ្ឈប់ការជាវ** ដោយមិនលេចធនធាន
- ✅ **លំនាំញឹកញាប់** ពីសាមញ្ញទៅកម្រិតខ្ពស់
- ✅ **ស្ថាបត្យកម្ម** និងយន្តការសុវត្ថិភាពដែលមានស្រាប់
- ✅ **ដោះស្រាយបញ្ហា** និងទម្លាប់ល្អ

---

## មាតិកា

1. [ចាប់ផ្តើមរហ័ស — ការជាវសាមញ្ញ](#quick-start-simple-subscription)
2. [វិធី streaming ដែលមាន](#available-streaming-methods)
3. [លំនាំពេញ (សាមញ្ញ → កម្រិតខ្ពស់)](#complete-patterns-simple-advanced)
4. [បញ្ហា៖ ហេតុអ្វី stream ត្រូវគ្រប់គ្រង](#problem-why-streams-need-management)
5. [ដំណោះស្រាយ និងទម្លាប់ល្អ](#solutions-and-best-practices)
6. [ឧទាហរណ៍កម្រិតខ្ពស់ជាមួយ enum](#advanced-examples-with-enums)
7. [stream ច្រើនក្នុងពេលតែមួយ](#multiple-concurrent-streams)
8. [ស្ថាបត្យកម្ម និងសុវត្ថិភាព](#architecture-notes)
9. [ដោះស្រាយបញ្ហា](#troubleshooting-and-async-task-leaks)

---

## ចាប់ផ្តើមរហ័ស — ការជាវសាមញ្ញ {#quick-start-simple-subscription}

### 1️⃣ លំនាំសាមញ្ញបំផុត (ឈប់តាមពេល)

**ប្រើ `asyncio.wait_for`** — ឈប់ដោយស្វ័យប្រវត្តិពេលអស់ម៉ោង៖

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Setup connection
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Stream for 10 seconds - stops automatically!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream finished")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(main())
```

**ពេលណាគួរប្រើ៖** ឧទាហរណ៍រហ័ស, ការសាក, វគ្គតាមដានខ្លី

---

### 2️⃣ លំនាំគ្រប់គ្រងដោយដៃ

**សម្រាប់ការគ្រប់គ្រងពេញ** — អ្នកសម្រេចថាពេលណាឈប់៖

```python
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

    # ✅ Create cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Price: {tick.bid:.5f}")

    # Start monitoring in background
    monitor_task = asyncio.create_task(monitor_prices())

    # ... do other work ...

    # Stop when needed
    await asyncio.sleep(5)
    cancel_event.set()  # Signal stream to stop
    await asyncio.sleep(0.5)  # Give stream time to cleanup

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Disconnect warning: {e}")

asyncio.run(main())
```

**ពេលណាគួរប្រើ៖** ការតាមដានយូរ, សេវាផ្ទៃខាងក្រោយ, កម្មវិធីផលិតកម្ម

---

## វិធី streaming ដែលមាន {#available-streaming-methods}

### MT5Account (stream កម្រិតទាប)

វិធី streaming ទាំងអស់ត្រឡប់ **async generator** ដែលផ្តល់វត្ថុទិន្នន័យ។

| វិធី | ការពិពណ៌នា | ត្រឡប់ (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | tick តម្លៃពេលវេលាពិតសម្រាប់និមិត្តសញ្ញា | `OnSymbolTickData` |
| `on_trade()` | ព្រឹត្តិការណ៍ជួញ (ពាក្យបញ្ជាប្រតិបត្តិ, កែ ។ល។) | `OnTradeData` |
| `on_position_profit()` | បច្ចុប្បន្នភាព P&L ទីតាំង | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | ticket ពាក្យបញ្ជា/ទីតាំង | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | ព្រឹត្តិការណ៍ប្រតិបត្តិការជួញកម្រិតទាប | `OnTradeTransactionData` |

**ទាំងអស់គាំទ្រប៉ារ៉ាម៉ែត្រ `cancellation_event` ដើម្បីឈប់ដោយរៀបរយ!**

**ឯកសារ៖**

- [ទិដ្ឋភាពទូទៅវិធី streaming](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**ឧទាហរណ៍៖**

- `examples/1_lowlevel/03_streaming_methods.py` — ឧទាហរណ៍ streaming កម្រិតទាប

- `examples/2_service/05_service_streaming.py` — ឧទាហរណ៍ streaming កម្រិតកណ្តាល

---

## លំនាំពេញ (សាមញ្ញ → កម្រិតខ្ពស់) {#complete-patterns-simple-advanced}

### លំនាំ 1៖ ឧទាហរណ៍រហ័ស (5–10 វិនាទី)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Auto-timeout - perfect for testing
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(quick_stream_example())
# Stops after 5 ticks or 10 seconds automatically ✅
```

---

### លំនាំ 2៖ streaming កំណត់ចំនួនព្រឹត្តិការណ៍

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Max events ({max_events}) reached - stopping")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Wait for graceful cleanup
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(event_limited_streaming())
```

---

### លំនាំ 3៖ ឈប់តាមលក្ខខណ្ឌ

```python
async def condition_based_stop():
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

    try:
        # ✅ Stop when specific condition is met
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Price: {tick.bid:.5f}")

            # Stop if price crosses threshold
            if tick.bid > 1.10000:
                print("Target price reached!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(condition_based_stop())
```

---

### លំនាំ 4៖ សេវាផ្ទៃខាងក្រោយ គ្រប់គ្រងដោយដៃ

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Start monitoring in background"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Internal monitoring loop"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Process each tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Your logic here...

    async def stop(self):
        """Stop monitoring gracefully"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Give time to cleanup
            await self.task

# Usage:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Monitoring... Press Ctrl+C to stop")
    await asyncio.sleep(30)  # Monitor for 30 seconds

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Disconnect warning: {e}")

asyncio.run(main())
```

---

## បញ្ហា៖ ហេតុអ្វី stream ត្រូវគ្រប់គ្រង {#problem-why-streams-need-management}

ពេលធ្វើការជាមួយ gRPC streaming ក្នុង PyMT5 ត្រូវយល់វដ្តជីវិតរបស់ stream៖

**ការជាវ stream** (`on_symbol_tick`, `on_trade` ។ល។) គឺជា **task async សកម្មដែលមានការតភ្ជាប់បណ្តាញ**។ ពួកវារត់បន្តរហូតដល់អ្នកបញ្ឈប់ច្បាស់ៗ។

---

## ការពន្យល់បញ្ហា

### អ្វីកើតឡើងបើមិនសម្អាតឱ្យត្រឹមត្រូវ

```python
# ❌ BAD: Stream continues running forever
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEM: Stream still running in background!
                   # ❌ PROBLEM: gRPC connection not closed!

    # ❌ Stream continues consuming resources
    # ❌ Network connection stays open
    # ❌ Memory gradually accumulates
```

**លទ្ធផល៖**

- task async ផ្ទៃខាងក្រោយបន្តស៊ីធនធាន
- terminal MT5 បន្តផ្ញើបច្ចុប្បន្នភាព
- **task លេច** — task កកកុញក្នុង event loop
- ការតភ្ជាប់បណ្តាញនៅបើក
- stream ដែលគេបោះបង់ច្រើន = **ការលេចធនធានធ្ងន់ធ្ងរ**

---

## ដំណោះស្រាយ និងទម្លាប់ល្អ {#solutions-and-best-practices}

## ដំណោះស្រាយ 1៖ ប្រើ `cancellation_event` ជានិច្ច ✅

### លំនាំ 1៖ បង្កើត `cancellation_event` ឱ្យបានឆាប់

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ CRITICAL: Create cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Pass to stream
        ):
            tick = tick_data.symbol_tick
            print(f"Price: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ CORRECT: Signal to stop
                break

    finally:
        # ✅ CRITICAL: Give stream time to cleanup
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(proper_cancellation())
```

### លំនាំ 2៖ កំណត់ពេលដោយ `asyncio.wait_for`

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Price: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Automatically stops after 30 seconds
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream reached timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(timeout_pattern())
```

---

## ដំណោះស្រាយ 2៖ សម្អាតក្នុងប្លុក `finally` ជានិច្ច ✅

**សំខាន់៖** ផ្តាច់ជានិច្ច ហើយរង់ចាំឱ្យ stream សម្អាតចប់

### ✅ ត្រឹមត្រូវ — សម្អាតគ្រប់ជំហាន

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Process data...
            pass

    finally:
        # ✅ CRITICAL: Proper cleanup sequence
        # Step 1: Signal all streams to stop
        cancel_event.set()

        # Step 2: Wait for graceful cleanup (0.5-1.0 seconds)
        await asyncio.sleep(0.5)

        # Step 3: Close gRPC channel
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(proper_cleanup())
```

---

## កំហុស streaming ញឹកញាប់

### ❌ កំហុស 1៖ គ្មាន cancellation event

```python
# ❌ WRONG: No way to stop stream gracefully
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # If you want to stop - YOU CAN'T stop gracefully!
```

**កែ៖**
```python
# ✅ CORRECT: Can stop gracefully anytime
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Now can call cancel_event.set() to stop
```

---

### ❌ កំហុស 2៖ break ដោយមិនសម្អាត

```python
# ❌ WRONG: Break doesn't cleanup resources
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream still running!

    # ❌ No cleanup - resources leak!
```

**កែ៖**
```python
# ✅ CORRECT: Proper cleanup in finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Cleanup time
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")
```

---

### ❌ កំហុស 3៖ មិនផ្តាច់

```python
# ❌ WRONG: Channel never closed
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Process...
        pass

    # ❌ Forgot to disconnect - connection leak!
```

**កែ៖**
```python
# ✅ CORRECT: Always disconnect in finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Process...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ CRITICAL: closes the gRPC channel
```

---

## ឧទាហរណ៍កម្រិតខ្ពស់ជាមួយ enum {#advanced-examples-with-enums}

### ឧទាហរណ៍ 1៖ ចម្រោះព្រឹត្តិការណ៍ជួញតាមប្រភេទ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Monitor trade events and filter by type using protobuf enums.
    Shows how to work with SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Using protobuf enums for filtering
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Monitoring trade transactions (filtered by type)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filter by transaction type using enums
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(filter_trade_events())
```

---

### ឧទាហរណ៍ 2៖ តម្រៀប និងចម្រោះទីតាំងតាមចំណេញ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Monitor position profits and sort by P&L.
    Shows advanced data processing with streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Monitoring positions (sorted by profit)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Collect all updated positions
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Sort by profit (descending - winners first)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Total positions: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Show top 5 winners and top 5 losers
            for pos in positions_sorted[:5]:  # Top 5 winners
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... middle positions omitted ...")

            for pos in positions_sorted[-5:]:  # Top 5 losers
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Calculate statistics
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Total P&L: {total_profit:+.2f} | Winners: {winners} | Losers: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### ឧទាហរណ៍ 3៖ ចម្រោះពាក្យបញ្ជាតាមស្ថានភាព និងប្រភេទ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Monitor trade events and filter orders by state and type.
    Shows complex filtering using multiple enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Define enum values for filtering
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Monitoring pending orders (filtered by state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Process new orders - filter pending limit orders only
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Process state changed orders - show only filled or cancelled
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Order #{current.ticket} was filled: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Order #{current.ticket} was cancelled: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(filter_orders_by_state())
```

---

### ឧទាហរណ៍ 4៖ ប្រមូល tick ច្រើននិមិត្តសញ្ញា ហើយតម្រៀប

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Aggregate ticks from multiple symbols and sort by spread.
    Shows advanced data processing with multiple symbols.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Track latest tick for each symbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Monitoring {len(symbols)} symbols, sorting by spread...")
        print("-" * 80)

        update_interval = 5  # Print sorted results every 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Update latest tick for symbol
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Every N ticks, show sorted summary
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick Summary (sorted by spread):")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Calculate spreads and sort
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Sort by spread (ascending - tightest first)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Display sorted results
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # For 4-digit pairs
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Total ticks received: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## stream ច្រើនក្នុងពេលតែមួយ {#multiple-concurrent-streams}

### ឧទាហរណ៍៖ រត់ stream ច្រើនស្របគ្នា

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Run multiple streaming methods concurrently.
    Shows proper management of multiple streams.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Single cancellation event for ALL streams
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Monitor tick data"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Monitor trade events"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Event received: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Monitor position profits"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} positions updated")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Auto-stop after duration"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Auto-stopping after {duration} seconds...")
        cancel_event.set()

    try:
        print("Starting multiple concurrent streams...")
        print("-" * 60)

        # ✅ Run all streams concurrently
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Stop all after 30 seconds
        )

    finally:
        # ✅ Ensure cancellation event is set
        cancel_event.set()

        # ✅ Wait for all streams to cleanup
        await asyncio.sleep(0.5)

        # ✅ Disconnect (closes the channel)
        try:
            await account.disconnect()
            print("[DONE] All streams stopped gracefully")
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## កំណត់សម្គាល់ស្ថាបត្យកម្ម {#architecture-notes}

### របៀប streaming Python ដំណើរការក្នុង MT5Account

**🔑 ចំណុចត្រូវចាប់៖**

**វិធី streaming ទាំងអស់** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) ប្រើ **យន្តការលាក់ដូចគ្នា** នៅខាងក្នុង៖ `execute_stream_with_reconnect`។

ហេតុនេះហើយ៖

- ឥរិយាបថ while loop អនុវត្តចំពោះ **ប្រតិបត្តិការ streaming ទាំងអស់**
- យន្តការ `cancellation_event` ត្រូវការសម្រាប់ **វិធី streaming ទាំងអស់**
- ច្បាប់សម្អាតធនធាន **ដូចគ្នា** សម្រាប់ប្រតិបត្តិការ streaming ទាំងអស់

**អ្នកប្រើមិនឃើញវាផ្ទាល់ទេ** — ពេលហៅ `account.on_symbol_tick()` ខាងក្នុងវាហៅ `execute_stream_with_reconnect` ដែលមានរង្វិលជុំភ្ជាប់ឡើងវិញមិនចប់។

**លំហូរទិន្នន័យ៖**

```
User code (async for loop)
    ↓
Async generator (yields data)
    ↓
execute_stream_with_reconnect (background async task)
    ↓
gRPC ClientStream
    ↓
Network (to MT5 terminal)
```

**ការបញ្ជូនការបោះបង់៖**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**ពេលអ្នកកំណត់ `cancellation_event`៖**

1. អ្នកហៅ `cancel_event.set()` ក្នុងកូដ
2. while loop ពិនិត្យលក្ខខណ្ឌនៅជុំបន្ទាប់៖
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # After .set() → both conditions False → loop STOPS
   ```
3. ជុំបច្ចុប្បន្នចប់ (async for ផ្តល់ទិន្នន័យចុងក្រោយ)
4. ប្លុក `finally` រត់ → `stream.cancel()` បិទ gRPC stream ✅
5. រង្វិលជុំឈប់ (មិនបង្កើត stream ថ្មី)
6. ការតភ្ជាប់បណ្តាញបិទ
7. ធនធានត្រូវបានដោះ ✅

**ចំណុចសំខាន់៖** while loop ពិនិត្យ `cancellation_event.is_set()` **រាល់ជុំ**។ ការហៅ `.set()` ធ្វើឱ្យរង្វិលជុំចេញ បន្ទាប់ពី stream បច្ចុប្បន្នចប់។

### យន្តការសម្អាតរបស់ MT5Account

⚠️ **សំខាន់៖** យន្តការនេះ **នៅខាងក្នុងវិធី streaming ទាំងអស់**។ ពេលហៅវិធី streaming ណាមួយ (`on_symbol_tick`, `on_trade` ។ល។) អ្នកកំពុងប្រើ `execute_stream_with_reconnect` នៅពីក្រោយ។

វិធី `execute_stream_with_reconnect` មានតក្កភ្ជាប់ឡើងវិញ និងសម្អាត stream ដោយស្វ័យប្រវត្តិ៖

```python
# In MT5Account (real structure)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ CRITICAL: Infinite reconnection loop
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Yield data to user
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Network error → try reconnect
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ ALWAYS closes current gRPC stream

        # Reconnection logic
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Loop continues → creates NEW stream
        else:
            break  # Exit only here
```

**នេះមានន័យថា៖**

✅ **អ្វីដែលវាធ្វើ៖**

- បិទ gRPC stream បច្ចុប្បន្នដោយស្វ័យប្រវត្តិ (ក្នុងប្លុក `finally`)
- ដោះស្រាយកំហុសបណ្តាញដោយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ
- សម្អាតធនធានសម្រាប់ stream នីមួយៗ

⚠️ **អ្វីដែលវាមិនធ្វើ៖**

- **បញ្ឈប់រង្វិលជុំភ្ជាប់ឡើងវិញ** បើគ្មាន `cancellation_event`
- **រារាំង stream ថ្មី** មិនឱ្យបង្កើត

**ចំណុចត្រូវចាប់៖**

```python
# ❌ WITHOUT cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # No cancellation_event!
    if count >= 10:
        break  # User breaks → current stream closes ✅
                # BUT while loop continues → creates NEW stream ❌
                # → LEAK: orphaned stream keeps running

# ✅ WITH cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Stops while loop ✅
        break               # Current stream closes ✅
                            # → CLEAN: no new streams created
```

**សរុប៖**

- ✅ `stream.cancel()` សម្អាត stream **បច្ចុប្បន្ន**
- ❌ **មានតែ** `cancellation_event.set()` ទេដែលបញ្ឈប់ **while loop ភ្ជាប់ឡើងវិញ**
- 🔑 **របៀបដំណើរការ**៖ `while cancellation_event is None or not cancellation_event.is_set()` ពិនិត្យរាល់ជុំ
- 🔴 **គ្មាន `cancellation_event`** → លក្ខខណ្ឌ while ពិតជានិច្ច → រង្វិលជុំរត់មិនចប់ → **លេច**
- 🔴 **មាន `cancellation_event` ប៉ុន្តែមិនហៅ `.set()`** → លក្ខខណ្ឌ while នៅពិត → រង្វិលជុំរត់មិនចប់ → **លេច**
- ✅ **ហៅ `cancellation_event.set()`** → លក្ខខណ្ឌ while ក្លាយជាមិនពិត → រង្វិលជុំឈប់ → **ស្អាត**
- ✅ **ត្រូវហៅ `disconnect()`** ដើម្បីដោះការតភ្ជាប់ gRPC (វាបិទ channel)

---

## អនុសាសន៍

### ✅ គួរធ្វើ៖

1. **ប្រើ `cancellation_event` ជានិច្ច** ជាមួយវិធី streaming
2. **ហៅ `cancel_event.set()` ជានិច្ច** មុនចេញ
3. **ប្រើប្លុក `try/finally` ជានិច្ច** សម្រាប់សម្អាត
4. **រង់ចាំ 0.5–1.0 វិនាទី ជានិច្ច** បន្ទាប់ពីកំណត់ cancellation_event
5. **ផ្តាច់ជានិច្ច** ក្នុងប្លុក finally៖ `await account.disconnect()`
6. **ប្រើ `asyncio.wait_for()`** សម្រាប់កំណត់ពេលស្វ័យប្រវត្តិ
7. **ប្រើ `asyncio.gather()`** ដើម្បីរត់ stream ច្រើនស្របគ្នា

### ❌ កុំធ្វើ៖

1. **កុំចាប់ផ្តើម streaming ដោយគ្មាន `cancellation_event`**
2. **កុំ break ចេញពីរង្វិលជុំដោយមិនកំណត់ `cancellation_event`**
3. **កុំភ្លេចប្លុក finally** ដែលមានកូដសម្អាត
4. **កុំរំលងពេលរង់ចាំ** បន្ទាប់ពីបោះបង់
5. **កុំទុក channel បើក** បន្ទាប់ពី streaming
6. **កុំមិនអើពើ exception** ពី stream

---

## ដោះស្រាយបញ្ហា និង task ដែលលេច {#troubleshooting-and-async-task-leaks}

### ពិនិត្យ task ដែលលេច

```python
import asyncio

async def check_task_leaks():
    # Before streaming
    before = len(asyncio.all_tasks())
    print(f"Tasks before: {before}")

    # Your streaming code here...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

    # After streaming (wait a bit for cleanup)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tasks after: {after}")
    print(f"Leaked tasks: {after - before}")
    # Should be 0-1 if properly cleaned up

asyncio.run(check_task_leaks())
```

### បំបាត់កំហុស task ដែលនៅសល់

```python
import asyncio

async def debug_pending_tasks():
    # Get all tasks
    tasks = asyncio.all_tasks()

    print(f"Total pending tasks: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Done: {task.done()}")
        if not task.done():
            print(f"  ⚠️  STILL RUNNING!")
        print()
```

### លំនាំលេចញឹកញាប់

1. **មិនប្រើ `cancellation_event`៖**
   ```python
   # ❌ Leak: stream never stops
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Forgot cancellation_event parameter
       pass
   ```

2. **មិនកំណត់ `cancellation_event`៖**
   ```python
   # ❌ Leak: stream keeps running after break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Forgot cancel_event.set()
   ```

3. **មិនបិទ channel៖**
   ```python
   # ❌ Leak: connection stays open
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Forgot await account.disconnect()
   ```

---

## មើលផងដែរ

* **[ទិដ្ឋភាពទូទៅវិធី streaming](../MT5Account/MT5Account.Master.Overview.md)** — ឯកសារវិធី streaming ពេញ
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** — ឯកសារយោង stream tick
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** — ឯកសារយោងព្រឹត្តិការណ៍ជួញ
* **[ឯកសារ Python asyncio](https://docs.python.org/3/library/asyncio.html)** — មគ្គុទេសក៍ asyncio ផ្លូវការ
* **[gRPC Python](https://grpc.io/docs/languages/python/)** — មគ្គុទេសក៍ gRPC Python ផ្លូវការ

---

**ចងចាំ៖** stream ជាឧបករណ៍ខ្លាំងសម្រាប់ទិន្នន័យទីផ្សារពេលវេលាពិត ប៉ុន្តែត្រូវគ្រប់គ្រងវដ្តជីវិតឱ្យត្រឹមត្រូវ។ ប្រើ `cancellation_event` ឱ្យច្បាស់ សម្អាតក្នុង `finally` ជានិច្ច ហើយកូដ streaming របស់អ្នកនឹងធន់ និងមិនលេចធនធាន។ សូម streaming ដោយរីករាយ! 🚀
