# gRPC Streaming और Subscription Management गाइड

> PyMT5 में real-time subscriptions के साथ काम करने की **पूरी गाइड**

इस दस्तावेज़ में शामिल है:

- ✅ Market data streams को सही तरीके से **subscribe कैसे करें**
- ✅ Resource leaks के बिना **subscriptions कैसे रोकें**
- ✅ सरल से advanced तक के **आम patterns**
- ✅ **Architecture** और built-in सुरक्षा के तरीके
- ✅ **समस्याओं का हल** और अच्छे तरीके

---

## विषय सूची

1. [जल्दी शुरुआत — सरल subscription](#quick-start-simple-subscription)
2. [उपलब्ध Streaming methods](#available-streaming-methods)
3. [पूरे patterns (सरल → advanced)](#complete-patterns-simple-advanced)
4. [समस्या: Streams को manage करना क्यों ज़रूरी है](#problem-why-streams-need-management)
5. [समाधान और अच्छे तरीके](#solutions-and-best-practices)
6. [Enums के साथ advanced examples](#advanced-examples-with-enums)
7. [एक साथ कई streams](#multiple-concurrent-streams)
8. [Architecture और सुरक्षा](#architecture-notes)
9. [समस्याओं का हल](#troubleshooting-and-async-task-leaks)

---

## जल्दी शुरुआत — सरल subscription

### 1️⃣ सबसे सरल pattern (अपने-आप timeout)

**asyncio.wait_for इस्तेमाल करें** — तय समय पूरा होने पर यह अपने-आप रुक जाता है:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Connection setup करें
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ 10 seconds तक stream करें — यह अपने-आप रुक जाएगी!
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
        print("Stream समाप्त हुई")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(main())
```

**कब इस्तेमाल करें:** छोटे examples, testing और थोड़े समय की monitoring के लिए

---

### 2️⃣ Manual control वाला pattern

**पूरे control के लिए** — कब रोकना है, यह आप तय करते हैं:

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

    # ✅ cancellation event बनाएँ
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"कीमत: {tick.bid:.5f}")

    # Background में monitoring शुरू करें
    monitor_task = asyncio.create_task(monitor_prices())

    # ... बाकी काम करें ...

    # ज़रूरत पड़ने पर रोकें
    await asyncio.sleep(5)
    cancel_event.set()  # Stream को रुकने का signal दें
    await asyncio.sleep(0.5)  # Stream को cleanup का समय दें

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(main())
```

**कब इस्तेमाल करें:** लंबे समय की monitoring, background services और production applications के लिए

---

## उपलब्ध Streaming methods

### MT5Account (low-level streams)

सभी streaming methods **async generators** लौटाते हैं, जो data objects देते हैं।

| Method | विवरण | क्या लौटाता है (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | सिम्बल के real-time price ticks | `OnSymbolTickData` |
| `on_trade()` | Trade events (orders execute या modify होना आदि) | `OnTradeData` |
| `on_position_profit()` | Position के P&L updates | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | order/position tickets | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | low-level trade transaction की घटनाएँ | `OnTradeTransactionData` |

**सभी methods सही तरीके से रोकने के लिए `cancellation_event` parameter support करते हैं!**

**दस्तावेज़:**

- [Streaming methods का परिचय](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick method](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**उदाहरण:**

- `examples/1_lowlevel/03_streaming_methods.py` — low-level streaming के examples

- `examples/2_service/05_service_streaming.py` — mid-level streaming के examples

---

## पूरे patterns (सरल → advanced)

### Pattern 1: छोटा example (5–10 seconds)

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
        # ✅ अपने-आप timeout — testing के लिए बढ़िया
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
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(quick_stream_example())
# 5 ticks या 10 seconds बाद अपने-आप रुकती है ✅
```

---

### Pattern 2: Events की संख्या सीमित करना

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
                print(f"अधिकतम events ({max_events}) पूरे हुए — रोक रहे हैं")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Wait for graceful cleanup
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(event_limited_streaming())
```

---

### Pattern 3: Condition के आधार पर रोकना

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
        # ✅ तय condition पूरी होने पर रोकें
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"कीमत: {tick.bid:.5f}")

            # Price तय सीमा पार करे तो रोकें
            if tick.bid > 1.10000:
                print("Target price पहुँच गई!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(condition_based_stop())
```

---

### Pattern 4: Manual control वाली background service

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Background में monitoring शुरू करें"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """अंदरूनी monitoring loop"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """हर tick process करें"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # अपनी logic यहाँ लिखें...

    async def stop(self):
        """Monitoring को सही तरीके से रोकें"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Cleanup के लिए समय दें
            await self.task

# इस्तेमाल:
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

    print("Monitoring चल रही है... रोकने के लिए Ctrl+C दबाएँ")
    await asyncio.sleep(30)  # 30 seconds तक monitor करें

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(main())
```

---

## समस्या: Streams को manage करना क्यों ज़रूरी है

PyMT5 में gRPC streaming करते समय stream का lifecycle समझना बेहद ज़रूरी है:

**Stream subscriptions** (`on_symbol_tick`, `on_trade` आदि) **network connections वाले active async tasks** हैं, जो स्पष्ट रूप से रोके जाने तक चलते रहते हैं।

---

## समस्या का कारण

### सही cleanup न करने पर क्या होता है

```python
# ❌ गलत: Stream हमेशा चलती रहती है
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ समस्या: Stream अब भी background में चल रही है!
                   # ❌ समस्या: gRPC connection बंद नहीं हुआ!

    # ❌ Stream resources इस्तेमाल करती रहती है
    # ❌ Network connection खुला रहता है
    # ❌ Memory धीरे-धीरे जमा होती रहती है
```

**नतीजा:**

- Background async task resources इस्तेमाल करता रहता है
- MT5 terminal updates भेजता रहता है
- **Async task leak** — event loop में tasks जमा होते रहते हैं
- Network connection खुला रहता है
- कई छोड़ी हुई streams = **गंभीर resource leak**

---

## समाधान और अच्छे तरीके

## समाधान 1: हमेशा cancellation_event इस्तेमाल करें ✅

### Pattern 1: cancellation_event पहले बनाएँ

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ बहुत ज़रूरी: cancellation event बनाएँ
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Stream को दें
        ):
            tick = tick_data.symbol_tick
            print(f"कीमत: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ सही: रोकने का signal दें
                break

    finally:
        # ✅ बहुत ज़रूरी: Stream को cleanup का समय दें
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(proper_cancellation())
```

### Pattern 2: asyncio.wait_for के साथ timeout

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
                print(f"कीमत: {tick_data.symbol_tick.bid:.5f}")

        # ✅ 30 seconds बाद अपने-आप रुकती है
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream timeout पर पहुँच गई")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(timeout_pattern())
```

---

## समाधान 2: finally block में हमेशा cleanup करें ✅

**बहुत ज़रूरी:** हमेशा disconnect करें और stream cleanup पूरा होने का इंतज़ार करें

### ✅ सही तरीका — Proper cleanup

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
            # Data process करें...
            pass

    finally:
        # ✅ बहुत ज़रूरी: Cleanup सही क्रम में करें
        # Step 1: सभी streams को रुकने का signal दें
        cancel_event.set()

        # Step 2: सही cleanup के लिए प्रतीक्षा करें (0.5–1.0 seconds)
        await asyncio.sleep(0.5)

        # Step 3: gRPC channel बंद करें
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(proper_cleanup())
```

---

## Streaming में आम गलतियाँ

### ❌ गलती 1: Cancellation event नहीं देना

```python
# ❌ गलत: Stream को सही तरीके से रोकने का कोई तरीका नहीं
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # रोकना चाहें तो — इसे सही तरीके से रोक नहीं सकते!
```

**समाधान:**
```python
# ✅ सही: ज़रूरत पड़ने पर सही तरीके से रोक सकते हैं
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # अब रोकने के लिए cancel_event.set() call कर सकते हैं
```

---

### ❌ गलती 2: Cleanup किए बिना break करना

```python
# ❌ गलत: break से resources cleanup नहीं होते
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream still running!

    # ❌ Cleanup नहीं हुआ — resources leak हो रहे हैं!
```

**समाधान:**
```python
# ✅ सही: finally में proper cleanup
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
            print(f"⚠️  Disconnect की चेतावनी: {e}")
```

---

### ❌ गलती 3: Disconnect न करना

```python
# ❌ गलत: Channel कभी बंद नहीं हुआ
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Process करें...
        pass

    # ❌ Disconnect करना भूल गए — connection leak!
```

**समाधान:**
```python
# ✅ सही: finally में हमेशा disconnect करें
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Process करें...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ CRITICAL: closes the gRPC channel
```

---

## Enums के साथ advanced examples

### Example 1: Type के आधार पर trade events छाँटें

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

    # ✅ Filter करने के लिए protobuf enums इस्तेमाल करें
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Trade transactions monitor हो रहे हैं (type के आधार पर filter)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Enums से transaction type के आधार पर filter करें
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
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(filter_trade_events())
```

---

### Example 2: Profit के आधार पर positions sort और filter करें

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
        print("Positions monitor हो रही हैं (profit के अनुसार sort)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ सभी updated positions इकट्ठा करें
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Profit के अनुसार sort करें (बड़े से छोटे — winners पहले)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] कुल positions: {len(positions_sorted)}")
            print(f"{'सिम्बल':<10} {'Ticket':<10} {'Profit':<12} {'स्थिति':<10}")
            print("-" * 60)

            # ✅ सबसे ज़्यादा profit वाली 5 और सबसे ज़्यादा loss वाली 5 positions दिखाएँ
            for pos in positions_sorted[:5]:  # Top 5 winners
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... बीच की positions छोड़ दी गईं ...")

            for pos in positions_sorted[-5:]:  # Top 5 losers
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ आँकड़ों की गणना करें
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"कुल P&L: {total_profit:+.2f} | Winners: {winners} | Losers: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Example 3: State और type के आधार पर orders छाँटें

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

    # ✅ Filter के लिए enum values तय करें
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Pending orders monitor हो रहे हैं (state के आधार पर filter)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ नए orders process करें — केवल pending limit orders filter करें
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ State बदले हुए orders process करें — केवल filled या cancelled दिखाएँ
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Order #{current.ticket} भर गया: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Order #{current.ticket} रद्द कर दिया गया: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Example 4: कई symbols के ticks को जोड़ें और sort करें

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    कई symbols के ticks को aggregate करके spread के अनुसार sort करें।
    यह कई symbols पर advanced data processing दिखाता है।
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ हर symbol का सबसे नया tick track करें
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"{len(symbols)} symbols monitor हो रहे हैं; spread के अनुसार sort कर रहे हैं...")
        print("-" * 80)

        update_interval = 5  # Print sorted results every 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Symbol का latest tick update करें
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ हर N ticks के बाद sorted summary दिखाएँ
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick summary (spread के अनुसार sort):")
                print("-" * 80)
                print(f"{'क्रम':<6} {'सिम्बल':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Spreads की गणना करके sort करें
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Spread के अनुसार बढ़ते क्रम में sort करें (सबसे कम पहले)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Sorted नतीजे दिखाएँ
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # For 4-digit pairs
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"कुल ticks मिले: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## एक साथ कई streams

### उदाहरण: कई streams एक साथ चलाएँ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    कई streaming methods एक साथ चलाएँ।
    यह कई streams को सही ढंग से manage करना दिखाता है।
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ सभी streams के लिए एक ही cancellation event
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Tick data monitor करें"""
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
        """Trade events monitor करें"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Event मिला: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Position का profit monitor करें"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} positions update हुईं")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """तय समय के बाद अपने-आप रोकें"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] {duration} seconds बाद अपने-आप रोक रहे हैं...")
        cancel_event.set()

    try:
        print("कई streams एक साथ शुरू हो रही हैं...")
        print("-" * 60)

        # ✅ सभी streams एक साथ चलाएँ
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # 30 seconds बाद सभी को रोकें
        )

    finally:
        # ✅ सुनिश्चित करें कि cancellation event set है
        cancel_event.set()

        # ✅ सभी streams का cleanup होने तक प्रतीक्षा करें
        await asyncio.sleep(0.5)

        # ✅ Disconnect करें (channel बंद होता है)
        try:
            await account.disconnect()
            print("[DONE] सभी streams सही तरीके से रुक गईं")
        except Exception as e:
            print(f"⚠️  Disconnect की चेतावनी: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Architecture संबंधी जानकारी

### MT5Account में Python streaming कैसे काम करती है

**🔑 अहम बात:**

**सभी streaming methods** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) अंदरूनी तौर पर **एक ही छिपे mechanism** `execute_stream_with_reconnect` का इस्तेमाल करते हैं।

इसी वजह से:
- while loop का व्यवहार **सभी** streaming operations पर लागू होता है
- **सभी** streaming methods में `cancellation_event` mechanism ज़रूरी है
- सभी streaming operations के लिए resource cleanup के नियम **एक जैसे** हैं

**यह अंदरूनी प्रक्रिया users को सीधे नहीं दिखती** — `account.on_symbol_tick()` call करने पर पर्दे के पीछे `execute_stream_with_reconnect` चलता है, जिसमें अनंत reconnection loop होता है।

**Data का प्रवाह:**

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

**Cancellation कैसे आगे पहुँचता है:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**cancellation_event set करने पर:**

1. User अपने code में `cancel_event.set()` call करता है
2. अगली iteration में while loop condition जाँचता है:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # .set() के बाद → दोनों conditions False → loop रुक जाता है
   ```
3. मौजूदा iteration पूरी होती है (`async for` आखिरी data देता है)
4. `finally` block चलता है → `stream.cancel()` gRPC stream बंद करता है ✅
5. Loop रुक जाता है (नई streams नहीं बनतीं)
6. Network connection बंद हो जाता है
7. Resources मुक्त हो जाते हैं ✅

**मुख्य बात:** while loop हर iteration में `cancellation_event.is_set()` जाँचता है। `.set()` call करने पर मौजूदा stream पूरी होते ही loop बंद हो जाता है।

### MT5Account का cleanup mechanism

⚠️ **ज़रूरी:** यह mechanism **सभी streaming methods के अंदरूनी हिस्से** में काम करता है। कोई भी streaming method (`on_symbol_tick`, `on_trade` आदि) call करने पर पर्दे के पीछे `execute_stream_with_reconnect` इस्तेमाल होता है।

`execute_stream_with_reconnect` method में built-in reconnection logic और stream cleanup की सुविधा है:

```python
# MT5Account में (वास्तविक structure)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ बहुत ज़रूरी: अनंत reconnection loop
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # User को data दें
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Network error → try reconnect
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ ALWAYS closes current gRPC stream

        # Connection दोबारा बनाने का logic
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Loop चलती रहती है → नई stream बनती है
        else:
            break  # Exit only here
```

**इसका मतलब:**

✅ **यह क्या करता है:**
- मौजूदा gRPC stream को (`finally` block में) अपने-आप बंद करता है
- automatic reconnection से network errors संभालता है
- हर stream के resources साफ़ करता है

⚠️ **यह क्या नहीं करता:**
- `cancellation_event` के बिना **reconnection loop नहीं रोकता**
- **नई streams बनने से नहीं रोकता**

**यह बात ज़रूर समझें:**

```python
# ❌ cancellation_event के बिना:
async for tick in account.on_symbol_tick(["EURUSD"]):  # No cancellation_event!
    if count >= 10:
        break  # User breaks → current stream closes ✅
                # लेकिन while loop चलती रहती है → नई stream बनती है ❌
                # → LEAK: छोड़ी हुई stream चलती रहती है

# ✅ cancellation_event के साथ:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Stops while loop ✅
        break               # Current stream closes ✅
                            # → साफ़ cleanup: नई streams नहीं बनतीं
```

**निष्कर्ष:**

- ✅ `stream.cancel()` **मौजूदा** stream का cleanup करता है
- ❌ **सिर्फ़** `cancellation_event.set()` ही **reconnection while loop** रोकता है
- 🔑 **यह ऐसे काम करता है**: `while cancellation_event is None or not cancellation_event.is_set()` हर iteration में जाँचा जाता है
- 🔴 **cancellation_event के बिना** → while condition हमेशा True → loop हमेशा चलता है → **LEAK**
- 🔴 **cancellation_event हो, लेकिन .set() न किया जाए** → while condition True रहती है → loop हमेशा चलता है → **LEAK**
- ✅ **cancellation_event.set() करने पर** → while condition False होती है → loop रुक जाता है → **साफ़ cleanup**
- ✅ gRPC connection मुक्त करने के लिए **`disconnect()` call करना ज़रूरी है** (यह channel बंद करता है)

---

## सुझाव

### ✅ करें:

1. Streaming methods के साथ **हमेशा `cancellation_event` इस्तेमाल करें**
2. बाहर निकलने से पहले **हमेशा `cancel_event.set()` call करें**
3. Cleanup के लिए **हमेशा `try/finally` blocks इस्तेमाल करें**
4. cancellation_event set करने के बाद **हमेशा 0.5–1.0 seconds प्रतीक्षा करें**
5. finally block में **हमेशा disconnect करें**: `await account.disconnect()`
6. Automatic timeout के लिए **`asyncio.wait_for()` इस्तेमाल करें**
7. कई streams एक साथ चलाने के लिए **`asyncio.gather()` इस्तेमाल करें**

### ❌ न करें:

1. **cancellation_event के बिना streaming कभी शुरू न करें**
2. cancellation_event set किए बिना **loop से कभी break न करें**
3. Cleanup code वाला finally block **कभी न भूलें**
4. Cancellation के बाद प्रतीक्षा का समय **कभी न छोड़ें**
5. Streaming के बाद channel **कभी खुला न छोड़ें**
6. Streams से आए exceptions **कभी अनदेखे न करें**

---

## समस्याओं का हल और Async task leaks

### Task leaks की जाँच

```python
import asyncio

async def check_task_leaks():
    # Streaming से पहले
    before = len(asyncio.all_tasks())
    print(f"पहले tasks: {before}")

    # अपना streaming code यहाँ लिखें...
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
            print(f"⚠️  Disconnect की चेतावनी: {e}")

    # Streaming के बाद (cleanup के लिए थोड़ा इंतज़ार करें)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"बाद के tasks: {after}")
    print(f"Leak हुए tasks: {after - before}")
    # सही cleanup हुआ हो तो संख्या 0–1 होनी चाहिए

asyncio.run(check_task_leaks())
```

### Pending tasks को debug करें

```python
import asyncio

async def debug_pending_tasks():
    # सभी tasks पाएँ
    tasks = asyncio.all_tasks()

    print(f"कुल pending tasks: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coroutine: {task.get_coro()}")
        print(f"  पूरा हुआ: {task.done()}")
        if not task.done():
            print(f"  ⚠️  अभी भी चल रहा है!")
        print()
```

### Leak के आम patterns

1. **cancellation_event इस्तेमाल न करना:**
   ```python
   # ❌ Leak: stream कभी नहीं रुकती
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # cancellation_event parameter देना भूल गए
       pass
   ```

2. **cancellation_event set न करना:**
   ```python
   # ❌ Leak: break के बाद भी stream चलती रहती है
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # cancel_event.set() करना भूल गए
   ```

3. **Channel बंद न करना:**
   ```python
   # ❌ Leak: connection खुला रहता है
   cancel_event.set()
   await asyncio.sleep(0.5)
   # await account.disconnect() करना भूल गए
   ```

---

## यह भी देखें

* **[Streaming methods का परिचय](../MT5Account/MT5Account.Master.Overview.md)** — सभी streaming methods का documentation
* **[on_symbol_tick method](../MT5Account/MT5Account.Master.Overview.md)** — tick streaming का संदर्भ
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** — trade events का संदर्भ
* **[Python asyncio दस्तावेज़](https://docs.python.org/3/library/asyncio.html)** — asyncio की official guide
* **[gRPC Python](https://grpc.io/docs/languages/python/)** — gRPC Python की official guide

---

**याद रखें:** Streams real-time market data के लिए शक्तिशाली tools हैं, लेकिन उनके lifecycle को सही तरीके से manage करना ज़रूरी है। cancellation_event का सही इस्तेमाल करें और finally blocks में cleanup करें, तो आपकी streaming मज़बूत रहेगी और leaks नहीं होंगे। Happy streaming! 🚀
