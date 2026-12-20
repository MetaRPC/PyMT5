# מדריך ניהול streaming ומנויים ב-gRPC

> **מדריך מלא** לעבודה עם מנויי זמן אמת ב-PyMT5

במסמך הזה:

- ✅ **איך נרשמים נכון** ל-streams של נתוני שוק
- ✅ **איך עוצרים מנויים** בלי דליפות משאבים
- ✅ **דפוסים נפוצים** מפשוט ועד מתקדם
- ✅ **ארכיטקטורה** ומנגנוני בטיחות מובנים
- ✅ **פתרון תקלות** ושיטות עבודה מומלצות

---

## תוכן עניינים

1. [התחלה מהירה — מנוי פשוט](#quick-start-simple-subscription)
2. [מתודות streaming זמינות](#available-streaming-methods)
3. [דפוסים מלאים (פשוט → מתקדם)](#complete-patterns-simple-advanced)
4. [הבעיה: למה צריך לנהל streams](#problem-why-streams-need-management)
5. [פתרונות ושיטות עבודה מומלצות](#solutions-and-best-practices)
6. [דוגמאות מתקדמות עם Enums](#advanced-examples-with-enums)
7. [מספר streams במקביל](#multiple-concurrent-streams)
8. [ארכיטקטורה ובטיחות](#architecture-notes)
9. [פתרון תקלות](#troubleshooting-and-async-task-leaks)

---

## התחלה מהירה — מנוי פשוט

### 1️⃣ הדפוס הפשוט ביותר (timeout אוטומטי)

**השתמשו ב-`asyncio.wait_for`** — העצירה אוטומטית כשהזמן נגמר:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # הגדרת חיבור
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ streaming ל-10 שניות — נעצר לבד!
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
        print("הזרם הסתיים")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  אזהרה בניתוק: {e}")

asyncio.run(main())
```

**מתי להשתמש:** דוגמאות קצרות, בדיקות, מוניטורינג לטווח קצר

---

### 2️⃣ שליטה ידנית

**לשליטה מלאה** — אתם מחליטים מתי לעצור:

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

    # ✅ ליצור אירוע ביטול
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Price: {tick.bid:.5f}")

    # להפעיל מוניטורינג ברקע
    monitor_task = asyncio.create_task(monitor_prices())

    # ... עבודה אחרת ...

    # לעצור כשצריך
    await asyncio.sleep(5)
    cancel_event.set()  # סימון לזרם להפסיק
    await asyncio.sleep(0.5)  # זמן לניקוי

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  אזהרה בניתוק: {e}")

asyncio.run(main())
```

**מתי להשתמש:** מוניטורינג ארוך טווח, שירותי רקע, יישומי production

---

## מתודות streaming זמינות

### MT5Account (זרמים ברמה נמוכה)

כל מתודות ה-streaming מחזירות **async generators** שמעבירים אובייקטי נתונים.

| מתודה | תיאור | מחזיר (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | ticks מחיר בזמן אמת לסימבולים | `OnSymbolTickData` |
| `on_trade()` | אירועי מסחר (הוראות שבוצעו, שונו וכו׳) | `OnTradeData` |
| `on_position_profit()` | עדכוני רווח/הפסד לפוזיציות | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | tickets של הוראות/פוזיציות | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | אירועי עסקה ברמה נמוכה | `OnTradeTransactionData` |

**כולן תומכות בפרמטר `cancellation_event` לעצירה מסודרת!**

**תיעוד:**

- [סקירת מתודות streaming](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**דוגמאות:**

- `examples/1_lowlevel/03_streaming_methods.py` — דוגמאות streaming ברמה נמוכה

- `examples/2_service/05_service_streaming.py` — דוגמאות streaming ברמת אמצע

---

## דפוסים מלאים (פשוט → מתקדם)

### דפוס 1: דוגמה מהירה (5–10 שניות)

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

### דפוס 2: streaming עם הגבלת אירועים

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

### דפוס 3: עצירה לפי תנאי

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

### דפוס 4: שירות רקע עם שליטה ידנית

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

## הבעיה: למה צריך לנהל streams

בעבודה עם gRPC streaming ב-PyMT5, חשוב להבין את מחזור החיים של ה-stream:

**מנויי stream** (`on_symbol_tick`, `on_trade` וכו׳) הם **משימות async פעילות עם חיבורי רשת** שממשיכות לרוץ עד שעוצרים אותן במפורש.

---

## הסבר הבעיה

### מה קורה בלי ניקוי נכון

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

**התוצאה:**

- משימת async ברקע ממשיכה לצרוך משאבים
- טרמינל MT5 ממשיך לשלוח עדכונים
- **דליפת משימות async** — משימות מצטברות ב-event loop
- חיבור הרשת נשאר פתוח
- כמה streams נטושים = **דליפת משאבים חמורה**

---

## פתרונות ושיטות עבודה מומלצות

## פתרון 1: תמיד להשתמש ב-`cancellation_event` ✅

### דפוס 1: ליצור `cancellation_event` מראש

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

### דפוס 2: timeout עם `asyncio.wait_for`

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

## פתרון 2: תמיד לנקות בבלוק `finally` ✅

**קריטי:** תמיד לנתק ולהמתין לניקוי הזרם

### ✅ נכון — ניקוי מסודר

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

## טעויות נפוצות ב-streaming

### ❌ טעות 1: אין `cancellation_event`

```python
# ❌ WRONG: No way to stop stream gracefully
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # If you want to stop - YOU CAN'T stop gracefully!
```

**תיקון:**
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

### ❌ טעות 2: `break` בלי ניקוי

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

**תיקון:**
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

### ❌ טעות 3: אין `disconnect`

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

**תיקון:**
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

## דוגמאות מתקדמות עם enums

### דוגמה 1: סינון אירועי מסחר לפי סוג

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

### דוגמה 2: מיון וסינון פוזיציות לפי רווח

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

### דוגמה 3: סינון הוראות לפי מצב וסוג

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

### דוגמה 4: איגום ticks מרובי סימבולים עם מיון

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

## מספר streams במקביל

### דוגמה: הרצת מספר streams בו-זמנית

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

## הערות ארכיטקטורה

### איך streaming ב-Python עובד ב-MT5Account

**🔑 להבין לעומק:**

**כל מתודות ה-streaming** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) משתמשות בפנים **באותו מנגנון נסתר**: `execute_stream_with_reconnect`.

לכן:
- התנהגות לולאת ה-`while` חלה על **כל** פעולות ה-streaming
- מנגנון `cancellation_event` נדרש **לכל** מתודות ה-streaming
- כללי ניקוי המשאבים **זהים** לכל פעולות ה-streaming

**משתמשים לא רואים את זה ישירות** — כשקוראים ל-`account.on_symbol_tick()`, בפנים מופעל `execute_stream_with_reconnect` עם לולאת התחברות מחדש אינסופית.

**זרימת נתונים:**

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

**התפשטות ביטול:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**כשמגדירים `cancellation_event`:**

1. הקוד קורא ל-`cancel_event.set()`
2. לולאת ה-`while` בודקת את התנאי באיטרציה הבאה:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # אחרי .set() → שני התנאים False → הלולאה נעצרת
   ```
3. האיטרציה הנוכחית מסתיימת (`async for` מעביר את הנתונים האחרונים)
4. בלוק `finally` רץ → `stream.cancel()` סוגר את הזרם ב-gRPC ✅
5. הלולאה נשברת (לא נוצרים streams חדשים)
6. חיבור הרשת נסגר
7. משאבים משוחררים ✅

**עיקרון מפתח:** הלולאה בודקת `cancellation_event.is_set()` **בכל איטרציה**. קריאה ל-`.set()` גורמת ליציאה אחרי שהזרם הנוכחי מסתיים.

### מנגנון הניקוי ב-MT5Account

⚠️ **חשוב:** המנגנון **פנימי לכל מתודות ה-streaming**. בכל קריאה ל-streaming (`on_symbol_tick`, `on_trade` וכו׳) משתמשים בפועל ב-`execute_stream_with_reconnect` מאחורי הקלעים.

ל-`execute_stream_with_reconnect` יש לוגיקת התחברות מחדש מובנית עם ניקוי אוטומטי של הזרם:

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

**מה זה אומר בפועל:**

✅ **מה כן עושה:**
- סוגר אוטומטית את הזרם הנוכחי ב-gRPC (בבלוק `finally`)
- מטפל בשגיאות רשת עם התחברות מחדש אוטומטית
- מנקה משאבים לכל זרם בנפרד

⚠️ **מה לא עושה:**
- **לא עוצר** את לולאת ההתחברות מחדש בלי `cancellation_event`
- **לא מונע** יצירת streams חדשים

**הבנה קריטית:**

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

**בקצרה:**

- ✅ `stream.cancel()` מנקה את הזרם **הנוכחי**
- ❌ **רק** `cancellation_event.set()` עוצר את **לולאת ה-while** של התחברות מחדש
- 🔑 **איך זה עובד**: `while cancellation_event is None or not cancellation_event.is_set()` נבדק בכל איטרציה
- 🔴 **בלי `cancellation_event`** → תנאי ה-while תמיד True → לולאה אינסופית → **דליפה**
- 🔴 **עם `cancellation_event` בלי `.set()`** → התנאי נשאר True → לולאה אינסופית → **דליפה**
- ✅ **עם `cancellation_event.set()`** → התנאי הופך ל-False → הלולאה נעצרת → **נקי**
- ✅ **חובה לקרוא ל-`disconnect()`** כדי לשחרר את חיבור ה-gRPC (סגירת הערוץ)

---

## המלצות

### ✅ כדאי:

1. **תמיד להשתמש ב-`cancellation_event`** עם מתודות streaming
2. **תמיד לקרוא ל-`cancel_event.set()`** לפני יציאה
3. **תמיד להשתמש ב-`try/finally`** לניקוי
4. **תמיד להמתין 0.5–1.0 שניות** אחרי הגדרת `cancellation_event`
5. **תמיד לנתק** ב-`finally`: `await account.disconnect()`
6. **להשתמש ב-`asyncio.wait_for()`** ל-timeout אוטומטי
7. **להשתמש ב-`asyncio.gather()`** להרצת מספר streams במקביל

### ❌ לא כדאי:

1. **לא להתחיל streaming בלי `cancellation_event`**
2. **לא לצאת מהלולאה בלי `cancel_event.set()`**
3. **לא לשכוח בלוק `finally`** עם קוד ניקוי
4. **לא לדלג על ההמתנה** אחרי ביטול
5. **לא להשאיר ערוץ פתוח** אחרי streaming
6. **לא להתעלם מחריגות** מהזרמים

---

## פתרון תקלות ודליפות משימות async

### בדיקת דליפות משימות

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

### ניפוי משימות ממתינות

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

### דפוסי דליפה נפוצים

1. **לא משתמשים ב-`cancellation_event`:**
   ```python
   # ❌ Leak: stream never stops
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Forgot cancellation_event parameter
       pass
   ```

2. **לא קוראים ל-`cancel_event.set()`:**
   ```python
   # ❌ Leak: stream keeps running after break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Forgot cancel_event.set()
   ```

3. **לא סוגרים את הערוץ:**
   ```python
   # ❌ Leak: connection stays open
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Forgot await account.disconnect()
   ```

---

## ראו גם

* **[סקירת מתודות streaming](../MT5Account/MT5Account.Master.Overview.md)** — תיעוד מלא למתודות streaming
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** — מדריך ל-streaming של ticks
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** — מדריך לאירועי מסחר
* **[תיעוד Python asyncio](https://docs.python.org/3/library/asyncio.html)** — המדריך הרשמי ל-asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** — המדריך הרשמי ל-gRPC ב-Python

---

**לסיכום:** streams הם כלי עוצמתי לנתוני שוק בזמן אמת, אבל דורשים ניהול מחזור חיים נכון. שלוטו ב-`cancellation_event`, נקו תמיד ב-`finally` — והקוד יהיה יציב בלי דליפות. streaming מהנה! 🚀
