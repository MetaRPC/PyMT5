# Positions और pending orders के ticket stream करें

> **Request:** positions और pending orders के ticket IDs के नियमित updates पाने के लिए subscribe करें।

**API जानकारी:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित है)
* **gRPC सेवा:** `mt5_term_api.SubscriptionService`
* **Proto परिभाषा:** `OnPositionsAndPendingOrdersTickets` (defined in `mt5-term-api-subscriptions.proto`)

### RPC

* **सेवा:** `mt5_term_api.SubscriptionService`
* **विधि:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **बनाया गया low-level client:** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 संक्षेप में

* **यह क्या है।** खुली positions और pending orders के ticket IDs का नियमित stream।
* **यह क्यों उपयोगी है।** Positions/orders की हल्की निगरानी करें और पूरा data लिए बिना बदलाव पहचानें।
* **नियमित updates।** Snapshot sent at specified intervals (e.g., every 1000ms).

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* Positions और orders की संख्या में बदलाव देखें
* नई position खुलने पर पहचानें (नए tickets दिखेंगे)
* Position बंद होने पर पहचानें (ticket सूची से हटेगा)
* केवल ticket IDs चाहिए हों तो `on_trade` का हल्का विकल्प
* Position का पूरा data लिए बिना ticket का lifecycle track करें
* बदलाव पहचानने वाली कुशल प्रणाली बनाएँ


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

**Request संदेश:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Milliseconds में polling interval              |
| `cancellation_event` | `Optional[asyncio.Event]`      | Stream रोकने वाला event (optional)          |

---

## ⬆️ आउटपुट - Async Generator

यह एक async generator लौटाता है, जो `OnPositionsAndPendingOrdersTicketsData` objects देता है.

**OnPositionsAndPendingOrdersTicketsData के fields:**

| फ़ील्ड                         | प्रकार                          | विवरण                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | खुली positions के ticket IDs की सूची     |
| `pending_order_tickets`       | `repeated uint64`             | Pending orders के ticket IDs की सूची     |
| `server_time`                 | `google.protobuf.Timestamp`   | Server का timestamp                     |
| `terminal_instance_guid_id`   | `str`                         | Terminal instance की पहचान         |


---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OnPositionsAndPendingOrdersTickets - कैसे काम करता है](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` streaming methods में अस्थायी gRPC errors से बचाव और `execute_stream_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Async generator:** यह method async generator लौटाता है; data पाने के लिए `async for` का उपयोग करें।
* **Periodic snapshots:** हर update में पूरा snapshot होता है, केवल बदलाव नहीं।
* **Lightweight:** यह केवल ticket IDs लौटाता है; जब पूरा position/order data ज़रूरी न हो, तब इसका उपयोग करें।
* **Change detection:** नई या बंद positions पहचानने के लिए अलग-अलग updates की ticket lists की तुलना करें।
* **Polling interval:** अपनी ज़रूरत के अनुसार interval चुनें। छोटा interval रखने पर updates ज़्यादा बार मिलेंगे।
* **Resource efficient:** यह `on_trade` या `on_position_profit` की तुलना में काफी हल्का है।

---

## 🔗 उपयोग के उदाहरण

### 1) Ticket में बदलाव देखें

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
        # हर सेकंड polling करें
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # नई positions पहचानें
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] नई positions: {new_positions}")

            # बंद हुई positions पहचानें
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] बंद positions: {closed_positions}")

            # नए pending orders पहचानें
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] नए orders: {new_orders}")

            # हटाए गए pending orders पहचानें
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] हटाए गए orders: {removed_orders}")

            # मौजूदा स्थिति दिखाएँ
            print(f"[STATUS] खुली positions: {len(current_positions)}, "
                  f"Orders: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("निगरानी रोकी जा रही है...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Position की संख्या बदलने पर alert दें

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

            # बदलाव होने पर alert दें
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} positions खुलीं")
                print(f"   कुल positions: {current_count}")
                print(f"   Ticket IDs: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} positions बंद हुईं")
                print(f"   बाकी positions: {current_count}")
                print(f"   Ticket IDs: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nAlerts रोक रहे हैं...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Position/order के statistics track करें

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

            # अधिकतम counts अपडेट करें
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # खुली/बंद हुई positions की गिनती करें
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Statistics दिखाएँ
        print("\n" + "=" * 60)
        print("ticket के आँकड़ों की रिपोर्ट")
        print("=" * 60)
        print(f"अवधि:          {duration_seconds} seconds")
        print(f"मिले updates:  {stats['updates']}")
        print(f"अधिकतम positions:     {stats['max_positions']}")
        print(f"अधिकतम orders:        {stats['max_orders']}")
        print(f"कुल खोली गईं:      {stats['total_opened']}")
        print(f"कुल बंद हुईं:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5 मिनट तक track करें
asyncio.run(track_ticket_statistics(300))
```

### 4) Position की संख्या सीमित करें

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
                print(f"\n[WARNING] positions की सीमा पूरी हो गई!")
                print(f"   मौजूदा positions: {position_count}/{max_positions}")
                print(f"   Ticket IDs: {list(update.position_tickets)}")
                print(f"   [BLOCK] नई positions रोकनी चाहिए\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Positions: {position_count}/{max_positions} "
                      f"({available} slots available)")

    except KeyboardInterrupt:
        print("\nLimiter रोका जा रहा है...")

    finally:
        await account.channel.close()

# 5 या अधिक positions खुली होने पर alert दें
asyncio.run(position_count_limiter(5))
```

### 5) Ticket बदलावों को file में log करें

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

                # नई positions log करें
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] position खुली: {ticket}")

                # बंद positions log करें
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] position बंद हुई: {ticket}")

                # नए orders log करें
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] order बनाया गया: {ticket}")

                # हटाए गए orders log करें
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] order हटाया गया: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nLogger रोका जा रहा है...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) हल्का position monitor dashboard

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
            # स्क्रीन साफ करें
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"positions की निगरानी का dashboard")
            print("=" * 70)
            print(f"चलने का समय:     {runtime}")
            print(f"Server का समय: {server_time}")
            print(f"आखिरी update: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nखुली Positions: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (कोई नहीं)")

            print(f"\nलंबित Orders: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (कोई नहीं)")

            print("\n" + "=" * 70)
            print("रोकने के लिए Ctrl+C दबाएँ")

    except KeyboardInterrupt:
        print("\n\nDashboard बंद किया जा रहा है...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 यह भी देखें

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Ticket का एक बार snapshot प्राप्त करें
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Position का पूरा data एक बार प्राप्त करें
* [OnTrade](./on_trade.md) - विस्तृत trade events stream करें
* [OnPositionProfit](./on_position_profit.md) - Position के profit updates stream करें
