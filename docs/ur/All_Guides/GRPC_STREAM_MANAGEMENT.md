# gRPC Streaming اور Subscription Management گائیڈ

> PyMT5 میں **real-time subscriptions** پر **مکمل گائیڈ**

یہ دستاویز:

- ✅ market data streams پر **صحیح subscribe** کیسے کریں
- ✅ **subscriptions بند** کیسے کریں بغیر resource leaks
- ✅ **عام patterns** سادہ سے جدید تک
- ✅ **architecture** اور built-in safety
- ✅ **troubleshooting** اور best practices

---

## فہرست

1. [فوری آغاز — سادہ subscription](#quick-start-simple-subscription)
2. [دستیاب streaming methods](#available-streaming-methods)
3. [مکمل patterns (سادہ → جدید)](#complete-patterns-simple-advanced)
4. [مسئلہ: streams کو management کیوں چاہیے](#problem-why-streams-need-management)
5. [حل اور best practices](#solutions-and-best-practices)
6. [Enums کے ساتھ جدید examples](#advanced-examples-with-enums)
7. [ایک ساتھ متعدد streams](#multiple-concurrent-streams)
8. [Architecture اور safety](#architecture-notes)
9. [Troubleshooting](#troubleshooting-and-async-task-leaks)

---

## فوری آغاز — سادہ subscription

### 1️⃣ سب سے سادہ pattern (auto-timeout)

**`asyncio.wait_for` استعمال کریں** — وقت ختم ہونے پر خود بند:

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

**کب استعمال کریں:** تیز examples، testing، چھوٹی monitoring sessions

---

### 2️⃣ Manual control pattern

**مکمل control** — آپ decide کریں کب بند:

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

**کب استعمال کریں:** طویل مدتی monitoring، پس‌منظر services، production applications

---

## دستیاب streaming methods

### MT5Account (کم سطح streams)

تمام streaming methods **async generators** لوٹاتے ہیں جو data objects yield کرتے ہیں۔

| Method | تفصیل | واپسی (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | symbols کے لیے real-time price ticks | `OnSymbolTickData` |
| `on_trade()` | trade events (execute، modify، وغیرہ) | `OnTradeData` |
| `on_position_profit()` | position P&L updates | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | order/position tickets | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | کم سطح trade transaction events | `OnTradeTransactionData` |

**سب `cancellation_event` parameter سے graceful stop سپورٹ کرتے ہیں!**

**Documentation:**

- [Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Examples:**

- `examples/1_lowlevel/03_streaming_methods.py` — کم سطح streaming examples

- `examples/2_service/05_service_streaming.py` — درمیانی streaming examples

---

## مکمل patterns (سادہ → جدید)

### Pattern 1: تیز مثال (5-10 سیکنڈ)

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

### Pattern 2: تعداد محدود streaming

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

### Pattern 3: شرط پر رکنا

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

### Pattern 4: پس‌منظر سروس، دستی کنٹرول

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

## مسئلہ: streams کو management کیوں چاہیے

PyMT5 میں gRPC streaming پر stream lifecycle سمجھنا ضروری ہے:

**Stream subscriptions** (`on_symbol_tick`, `on_trade`, وغیرہ) **فعال async tasks ہیں network connections کے ساتھ** — صریح روکنے تک چلتے رہتے ہیں۔

---

## مسئلے کی وضاحت

### صحیح cleanup کے بغیر کیا ہوتا ہے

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

**نتیجہ:**

- background async task resources کھاتا رہے
- MT5 ٹرمینل updates بھیجتا رہے
- **Async task leak** — event loop میں tasks جمع
- network connection کھلا رہے
- کئی چھوڑے streams = **سنگین resource leak**

---

## حل اور best practices

## حل 1: ہمیشہ cancellation_event ✅

### Pattern 1: شروع میں cancellation_event بنائیں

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

### Pattern 2: `asyncio.wait_for` کے ساتھ timeout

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

## حل 2: ہمیشہ `finally` میں cleanup ✅

**انتہائی اہم:** stream cleanup کا انتظار کریں اور `disconnect()` ضرور کریں۔

### ✅ درست — مناسب cleanup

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

## streaming میں عام غلطیاں

### ❌ غلطی 1: `cancellation_event` نہیں

```python
# ❌ WRONG: No way to stop stream gracefully
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # If you want to stop - YOU CAN'T stop gracefully!
```

**اصلاح:**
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

### ❌ غلطی 2: `break` بغیر cleanup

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

**اصلاح:**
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

### ❌ غلطی 3: `disconnect` نہیں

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

**اصلاح:**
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

## enums کے ساتھ جدید مثالیں

### مثال 1: trade events کو type سے فلٹر کرنا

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

### مثال 2: positions کو منافع کے لحاظ سے sort کرنا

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

### مثال 3: orders کو state اور type سے فلٹر کرنا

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

### مثال 4: متعدد symbols — tick aggregate اور spread sort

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

## ایک ساتھ متعدد streams

### مثال: کئی streams بیک وقت چلانا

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

## تعمیراتی نوٹس

### MT5Account میں Python streaming کیسے کام کرتی ہے

**🔑 بنیادی سمجھ:**

**تمام streaming methods** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) اندرونی طور پر **ایک ہی پوشیدہ mechanism** استعمال کرتی ہیں: `execute_stream_with_reconnect`.

اس لیے:
- while loop والا رویہ **ہر** streaming operation پر لاگو ہے
- `cancellation_event` mechanism **تمام** streaming methods کے لیے ضروری ہے
- resource cleanup کے اصول **سب** streaming operations میں یکساں ہیں

**صارف کو یہ براہِ راست نظر نہیں آتا** — جب آپ `account.on_symbol_tick()` بلاتے ہیں، اندر سے `execute_stream_with_reconnect` چلتا ہے جس میں infinite reconnection loop ہوتا ہے۔

**Data flow:**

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

**Cancellation کا بہاؤ:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**جب آپ `cancellation_event` set کرتے ہیں:**

1. آپ کے کوڈ میں `cancel_event.set()` چلتا ہے
2. اگلی iteration پر while loop شرط چیک کرتا ہے:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # After .set() → both conditions False → loop STOPS
   ```
3. موجودہ iteration مکمل (async for آخری ڈیٹا yield کر سکتا ہے)
4. `finally` block → `stream.cancel()` gRPC stream بند ✅
5. loop ٹوٹ جاتا ہے (نئی streams نہیں بنتیں)
6. network connection بند
7. resources آزاد ✅

**اہم بات:** while loop **ہر iteration** پر `cancellation_event.is_set()` چیک کرتا ہے۔ `.set()` کے بعد موجودہ stream ختم ہونے پر loop باہر نکل جاتا ہے۔

### MT5Account cleanup mechanism

⚠️ **اہم:** یہ mechanism **تمام streaming methods** کا اندرونی حصہ ہے۔ کوئی بھی streaming method (`on_symbol_tick`, `on_trade`, وغیرہ) بلانے پر پیچھے `execute_stream_with_reconnect` چل رہا ہوتا ہے۔

`execute_stream_with_reconnect` میں automatic stream cleanup کے ساتھ reconnection logic ہے:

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

**اس کا مطلب:**

✅ **یہ کرتا ہے:**
- موجودہ gRPC stream خود بند (`finally` میں)
- network errors پر automatic reconnection
- ہر stream کے resources صاف

⚠️ **یہ نہیں کرتا:**
- `cancellation_event` کے بغیر **reconnection loop روکنا**
- **نئی streams بننے سے روکنا**

**ضروری سمجھ:**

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

**خلاصہ:**

- ✅ `stream.cancel()` صرف **موجودہ** stream صاف کرتا ہے
- ❌ **reconnection while loop** روکنے کے لیے **`cancellation_event.set()`** ضروری ہے
- 🔑 ہر iteration: `while cancellation_event is None or not cancellation_event.is_set()`
- 🔴 **`cancellation_event` نہیں** → شرط ہمیشہ True → loop ہمیشہ → **LEAK**
- 🔴 **event ہے مگر `.set()` نہیں** → شرط True رہے → **LEAK**
- ✅ **`.set()` کے ساتھ** → شرط False → loop رکے → **CLEAN**
- ✅ gRPC channel بند کرنے کے لیے **`disconnect()`** ضرور

---

## تجاویز

### ✅ کریں:

1. streaming methods کے ساتھ **ہمیشہ `cancellation_event`**
2. باہر نکلنے سے پہلے **`cancel_event.set()`**
3. cleanup کے لیے **`try/finally`**
4. `cancellation_event` set کے بعد **0.5–1.0 سیکنڈ انتظار**
5. finally میں **`await account.disconnect()`**
6. خودکار timeout کے لیے **`asyncio.wait_for()`**
7. متعدد streams کے لیے **`asyncio.gather()`**

### ❌ نہ کریں:

1. **`cancellation_event` کے بغیر** streaming شروع
2. loop سے **`break` بغیر `cancel_event.set()`**
3. cleanup والے **finally** بھولنا
4. cancellation کے بعد **انتظار کا مرحلہ چھوڑنا**
5. streaming کے بعد **channel کھلا چھوڑنا**
6. streams کی **exceptions نظرانداز**

---

## troubleshooting اور async task leaks

### task leaks کی جانچ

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
    # مناسب cleanup پر عام طور پر 0–1 ہونا چاہیے

asyncio.run(check_task_leaks())
```

### pending tasks کی ڈیبگنگ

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

### عام leak patterns

1. **`cancellation_event` استعمال نہیں:**
   ```python
   # ❌ Leak: stream never stops
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Forgot cancellation_event parameter
       pass
   ```

2. **`cancellation_event.set()` نہیں:**
   ```python
   # ❌ Leak: stream keeps running after break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Forgot cancel_event.set()
   ```

3. **channel بند نہیں:**
   ```python
   # ❌ Leak: connection stays open
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Forgot await account.disconnect()
   ```

---

## مزید دیکھیں

* **[Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)** — streaming methods کی مکمل دستاویز
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** — tick streaming حوالہ
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** — trade events حوالہ
* **[Python asyncio documentation](https://docs.python.org/3/library/asyncio.html)** — سرکاری asyncio گائیڈ
* **[gRPC Python](https://grpc.io/docs/languages/python/)** — سرکاری gRPC Python گائیڈ

---

**یاد رکھیں:** streams real-time مارکیٹ ڈیٹا کے لیے طاقتور ہیں، مگر lifecycle کی مناسب management چاہیے۔ `cancellation_event` سمجھیں، `finally` میں cleanup کریں — streaming کوڈ مضبوط اور leak-free رہے گا۔ خوش streaming! 🚀
