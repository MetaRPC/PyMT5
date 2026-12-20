# پوزیشن اور pending order tickets کا سٹریم

> **درخواست:** پوزیشن اور pending order ticket IDs کے وقفے وقفے سے اپڈیٹس کی سبسکرپشن۔

**API معلومات:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.SubscriptionService`
* **پروٹو تعریف:** `OnPositionsAndPendingOrdersTickets` (`mt5-term-api-subscriptions.proto` میں بیان کیا گیا ہے)

### RPC

* **سروس:** `mt5_term_api.SubscriptionService`
* **طریقہ:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **نچلی سطح کا کلائنٹ (جنریٹڈ):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 صرف ضروری چیزیں

* **یہ کیا ہے۔** کھلی پوزیشنز اور pending orders کے ticket IDs کا وقفے وقفے سے سٹریم۔
* **آپ کو اس کی ضرورت کیوں ہے۔** پوزیشن/آرڈر کی ہلکی نگرانی؛ مکمل ڈیٹا کے بغیر تبدیلیاں پکڑیں۔
* **وقفے وقفے سے اپڈیٹ۔** مقررہ وقفوں پر سنیپ شاٹ (مثلاً ہر 1000ms)۔

---

## 🎯 مقصد

یہاں استعمال کریں:

* پوزیشن اور آرڈر کی گنتی میں تبدیلی مانیٹر کریں
* نئی پوزیشنیں کھلنے پر پتہ لگائیں (نئے tickets ظاہر ہوں)
* پوزیشن بند ہونے پر پتہ لگائیں (tickets غائب ہوں)
* جب صرف ticket IDs چاہیں تو `on_trade` کا ہلکا متبادل
* مکمل پوزیشن ڈیٹا لوڈ کیے بغیر ticket lifecycle ٹریک کریں
* تبدیلی پتہ لگانے کے efficient systems بنائیں


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to updates of position and pending order ticket IDs.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Snapshot of tickets.
        """
```

**درخواست کا پیغام:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 ان پٹ

| پیرامیٹر | قسم | تفصیل |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms` | `int` | polling وقفہ (milliseconds) |
| `cancellation_event` | `Optional[asyncio.Event]` | سٹریم منسوخ کرنے کا event (اختیاری) |

---

## ⬆️ آؤٹ پٹ — async generator

async generator لوٹاتا ہے جو `OnPositionsAndPendingOrdersTicketsData` آبجیکٹس yield کرتا ہے۔

**OnPositionsAndPendingOrdersTicketsData فیلڈز:**

| فیلڈ | قسم | تفصیل |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets` | `repeated uint64` | کھلی پوزیشنز کے ticket IDs |
| `pending_order_tickets` | `repeated uint64` | pending orders کے ticket IDs |
| `server_time` | `google.protobuf.Timestamp` | سرور timestamp |
| `terminal_instance_guid_id` | `str` | Terminal instance شناخت کنندہ |


---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**[OnPositionsAndPendingOrdersTickets - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 نوٹس و تجاویز

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` streaming methods میں عارضی gRPC خرابیوں کے خلاف built‑in حفاظت؛ `execute_stream_with_reconnect` سے reconnection۔
* **Async generator:** method async generator لوٹاتا ہے — `async for` سے ڈیٹا consume کریں۔
* **وقفے وقفے سے سنیپ شاٹ:** ہر اپڈیٹ مکمل سنیپ شاٹ ہے (incremental نہیں)۔
* **ہلکا:** صرف ticket IDs — جب مکمل پوزیشن/آرڈر ڈیٹا نہ چاہیں۔
* **تبدیلی کی پہچان:** اپڈیٹس کے درمیان ticket فہرستوں کا موازنہ کریں۔
* **Polling interval:** ضرورت کے مطابق وقفہ — چھوٹا = زیادہ تعدد۔
* **وسائل میں کفایت:** `on_trade` یا `on_position_profit` سے کہیں ہلکا۔

---

## 🔗 استعمال کی مثالیں

### 1) ticket تبدیلیاں مانیٹر کریں

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # Poll every second
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Detect new positions
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Positions: {new_positions}")

            # Detect closed positions
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Positions: {closed_positions}")

            # Detect new pending orders
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Orders: {new_orders}")

            # Detect removed pending orders
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Orders: {removed_orders}")

            # Show current state
            print(f"[STATUS] Positions: {len(current_positions)}, "
                  f"Orders: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Stopping monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) پوزیشن گنتی تبدیل پر الرٹ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # Alert on changes
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} position(s) OPENED")
                print(f"   Total positions: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} position(s) CLOSED")
                print(f"   Remaining positions: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nStopping alerts...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) پوزیشن/آرڈر کے اعداد و شمار

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Update max counts
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Count opened/closed
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Print statistics
        print("\n" + "=" * 60)
        print("TICKET STATISTICS REPORT")
        print("=" * 60)
        print(f"Duration:          {duration_seconds} seconds")
        print(f"Updates received:  {stats['updates']}")
        print(f"Max positions:     {stats['max_positions']}")
        print(f"Max orders:        {stats['max_orders']}")
        print(f"Total opened:      {stats['total_opened']}")
        print(f"Total closed:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Track for 5 minutes
asyncio.run(track_ticket_statistics(300))
```

### 4) پوزیشن گنتی کی حد

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] Position limit reached!")
                print(f"   Current positions: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOCK] New positions should be blocked\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Positions: {position_count}/{max_positions} "
                      f"({available} slots available)")

    except KeyboardInterrupt:
        print("\nStopping limiter...")

    finally:
        await account.channel.close()

# Alert when 5 or more positions are open
asyncio.run(position_count_limiter(5))
```

### 5) ticket تبدیلی logger (فائل)

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # Log new positions
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position opened: {ticket}")

                # Log closed positions
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position closed: {ticket}")

                # Log new orders
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order created: {ticket}")

                # Log removed orders
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order removed: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nStopping logger...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) ہلکا پوزیشن مانیٹر dashboard

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # Clear screen
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"POSITION MONITOR DASHBOARD")
            print("=" * 70)
            print(f"Runtime:     {runtime}")
            print(f"Server time: {server_time}")
            print(f"Last update: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nOpen Positions: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (none)")

            print(f"\nPending Orders: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (none)")

            print("\n" + "=" * 70)
            print("Press Ctrl+C to stop")

    except KeyboardInterrupt:
        print("\n\nStopping dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 مزید دیکھیں

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Get ticket snapshot (one-time)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Get full position data (one-time)
* [OnTrade](./on_trade.md) - Stream detailed trade events
* [OnPositionProfit](./on_position_profit.md) - Stream position profit updates
