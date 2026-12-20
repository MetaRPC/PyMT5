# position மற்றும் pending order ticket-களை stream செய்தல்

> வர்த்தக நிலைகள் மற்றும் நிலுவை ஆர்டர்களின் ticket ID பட்டியலைக் குறிப்பிட்ட இடைவெளியில் பெறலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.SubscriptionService`
* **Protobuf வரையறை:** `OnPositionsAndPendingOrdersTickets` (`mt5-term-api-subscriptions.proto`-இல் வரையறுக்கப்பட்டுள்ளது)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Method:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** திறந்த வர்த்தக நிலைகளுக்கும் நிலுவை ஆர்டர்களுக்கும் உரிய ticket எண்களைக் குறிப்பிட்ட இடைவெளியில் வழங்குகிறது.
* **எதற்கு?** முழுத் தரவைப் பெறாமல் position/order-களை இலகுவாகக் கண்காணித்து மாற்றங்களைக் கண்டறிய.
* **குறிப்பிட்ட இடைவெளிப் புதுப்பிப்புகள்:** நிர்ணயிக்கப்பட்ட இடைவெளியில் snapshot அனுப்பப்படும் (எ.கா., ஒவ்வொரு 1000ms-க்கும்).

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* position மற்றும் order எண்ணிக்கை மாற்றங்களைக் கண்காணித்தல்
* புதிய position திறக்கப்படும்போது கண்டறிதல் (புதிய ticket தோன்றும்)
* position மூடப்படும்போது கண்டறிதல் (ticket மறையும்)
* ticket ID-கள் மட்டும் தேவைப்பட்டால் `on_trade`-க்கு மாற்றாக இதைப் பயன்படுத்தலாம்; resource பயன்பாடு குறைவு
* முழு position data-ஐப் பெறாமல் ticket lifecycle-ஐப் பின்தொடர்தல்
* மாற்றங்களைக் கண்டறியும் திறமையான அமைப்புகளை உருவாக்குதல்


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
        Position மற்றும் pending order ticket IDs மாற்றங்களுக்கு subscribe செய்கிறது.

        வழங்கும் மதிப்பு:
            OnPositionsAndPendingOrdersTicketsData: Tickets-இன் snapshot.
        """
```

**Request செய்தி:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // server-ஐ poll செய்யும் இடைவெளி (மில்லி விநாடிகளில்)
}
```

---

## 🔽 உள்ளீடு

| அளவுரு            | வகை                           | விளக்கம்                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | server-ஐ poll செய்யும் இடைவெளி (மில்லி விநாடிகளில்)              |
| `cancellation_event` | `Optional[asyncio.Event]`      | தரவோடையை நிறுத்தும் நிகழ்வு (விருப்பம்)          |

---

## ⬆️ வெளியீடு - Async Generator

`OnPositionsAndPendingOrdersTicketsData` object-களை வழங்கும் async generator-ஐத் திருப்புகிறது.

**OnPositionsAndPendingOrdersTicketsData புலங்கள்:**

| புலம்                         | வகை                          | விளக்கம்                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | திறந்திருக்கும் position ticket ID-களின் பட்டியல்     |
| `pending_order_tickets`       | `repeated uint64`             | pending order ticket ID-களின் பட்டியல்     |
| `server_time`                 | `google.protobuf.Timestamp`   | server நேரமுத்திரை                     |
| `terminal_instance_guid_id`   | `str`                         | terminal instance அடையாளம்         |


---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OnPositionsAndPendingOrdersTickets - செயல்படும் விதம்](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழையால் தரவோடை துண்டிக்கப்பட்டால், `MT5Account` ஸ்ட்ரீமிங் செயல்முறைகள் `execute_stream_with_reconnect` மூலம் மீண்டும் இணைக்க முயலும்.
* **Async generator:** இந்த method async generator-ஐ வழங்கும்; data-ஐப் பெற `async for` பயன்படுத்தவும்.
* **அவ்வப்போதைய snapshot-கள்:** ஒவ்வொரு update-மும் முழுமையான snapshot; incremental மாற்றங்கள் மட்டும் அல்ல.
* **குறைந்த resource பயன்பாடு:** ticket ID-களை மட்டும் வழங்கும்; position/order முழுத் தரவு தேவையில்லாதபோது இதைப் பயன்படுத்தவும்.
* **மாற்றங்களைக் கண்டறிதல்:** புதிய/மூடப்பட்ட position-களைக் கண்டறிய update-களுக்கு இடையே ticket பட்டியல்களை ஒப்பிடவும்.
* **Polling interval:** தேவைக்கேற்ப interval-ஐத் தேர்ந்தெடுக்கவும்; குறுகிய interval என்றால் அதிக புதுப்பிப்புகள் வரும்.
* **Resource பயன்பாடு குறைவு:** `on_trade` அல்லது `on_position_profit`-ஐவிட மிகவும் இலகுவானது.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) ticket மாற்றங்களைக் கண்காணித்தல்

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
        # ஒவ்வொரு விநாடியும் poll செய்தல்
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # புதிய position-களைக் கண்டறிதல்
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Position-கள்: {new_positions}")

            # மூடப்பட்ட position-களைக் கண்டறிதல்
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[மூடப்பட்டது] Position-கள்: {closed_positions}")

            # புதிய pending order-களைக் கண்டறிதல்
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Order-கள்: {new_orders}")

            # நீக்கப்பட்ட pending order-களைக் கண்டறிதல்
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Order-கள்: {removed_orders}")

            # தற்போதைய நிலையைப் பார்க்குதல்
            print(f"[STATUS] Position-கள்: {len(current_positions)}, "
                  f"Order-கள்: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("கண்காணிப்பு நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) position எண்ணிக்கை மாறும்போது எச்சரிக்கை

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

            # மாற்றங்கள் குறித்து எச்சரித்தல்
            if current_count > prev_count:
                print(f"\n[எச்சரிக்கை] {current_count - prev_count} திறக்கப்பட்ட position-கள்")
                print(f"   மொத்த position-கள்: {current_count}")
                print(f"   Ticket-கள்: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[எச்சரிக்கை] {prev_count - current_count} மூடப்பட்ட position-கள்")
                print(f"   மீதமுள்ள position-கள்: {current_count}")
                print(f"   Ticket-கள்: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nஎச்சரிக்கைகள் நிறுத்தப்படுகின்றன...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) position/order புள்ளிவிவரங்களைக் கண்காணித்தல்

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

            # அதிகபட்ச எண்ணிக்கைகளைப் புதுப்பித்தல்
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # திறக்கப்பட்ட/மூடப்பட்டவற்றை எண்ணுதல்
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # புள்ளிவிவரங்களை அச்சிடுதல்
        print("\n" + "=" * 60)
        print("TICKET புள்ளிவிவர அறிக்கை")
        print("=" * 60)
        print(f"கால அளவு:          {duration_seconds} விநாடிகள்")
        print(f"பெறப்பட்ட update-கள்:  {stats['updates']}")
        print(f"அதிகபட்ச position-கள்:     {stats['max_positions']}")
        print(f"அதிகபட்ச order-கள்:        {stats['max_orders']}")
        print(f"மொத்தம் திறக்கப்பட்டது:      {stats['total_opened']}")
        print(f"மொத்தம் மூடப்பட்டது:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5 நிமிடங்கள் கண்காணித்தல்
asyncio.run(track_ticket_statistics(300))
```

### 4) position எண்ணிக்கை வரம்பு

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
                print(f"\n[எச்சரிக்கை] Position எண்ணிக்கை வரம்பை எட்டிவிட்டது!")
                print(f"   தற்போதைய position-கள்: {position_count}/{max_positions}")
                print(f"   Ticket-கள்: {list(update.position_tickets)}")
                print(f"   [BLOCK] புதிய position-களைத் தடுக்கவும்\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Position-கள்: {position_count}/{max_positions} "
                      f"({available} slots available)")

    except KeyboardInterrupt:
        print("\nவரம்புக் கட்டுப்பாடு நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

# 5 அல்லது அதற்கு மேற்பட்ட position-கள் திறந்திருக்கும் போது எச்சரித்தல்
asyncio.run(position_count_limiter(5))
```

### 5) ticket மாற்றங்களை file-இல் பதிவு செய்தல்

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

                # புதிய position-களைப் பதிவு செய்தல்
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position திறக்கப்பட்டது: {ticket}")

                # மூடப்பட்ட position-களைப் பதிவு செய்தல்
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position மூடப்பட்டது: {ticket}")

                # புதிய order-களைப் பதிவு செய்தல்
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order உருவாக்கப்பட்டது: {ticket}")

                # நீக்கப்பட்ட order-களைப் பதிவு செய்தல்
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order நீக்கப்பட்டது: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nபதிவாளர் நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) இலகுவான position கண்காணிப்பு dashboard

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
            # திரையைத் துடைத்தல்
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"POSITIONS கண்காணிப்பு பலகை")
            print("=" * 70)
            print(f"Runtime:     {runtime}")
            print(f"Server நேரம்: {server_time}")
            print(f"கடைசிப் புதுப்பிப்பு: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nதிறந்திருக்கும் position-கள்: {len(update.position_tickets)}")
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
            print("நிறுத்த Ctrl+C அழுத்தவும்")

    except KeyboardInterrupt:
        print("\n\nDashboard நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - ticket snapshot-ஐப் பெறுதல் (ஒருமுறை)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - முழு position data-ஐப் பெறுதல் (ஒருமுறை)
* [OnTrade](./on_trade.md) - விரிவான trade event-களை stream செய்தல்
* [OnPositionProfit](./on_position_profit.md) - position profit புதுப்பிப்புகளை stream செய்தல்
