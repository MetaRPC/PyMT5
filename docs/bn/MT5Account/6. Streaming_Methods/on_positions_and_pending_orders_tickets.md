# পজিশন এবং পেন্ডিং অর্ডারের টিকিট স্ট্রিম করা

> **Request:** পজিশন এবং পেন্ডিং অর্ডারের টিকিট ID-এর পর্যায়ক্রমিক আপডেটে সাবস্ক্রাইব করা।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **Proto সংজ্ঞা:** `OnPositionsAndPendingOrdersTickets` (`mt5-term-api-subscriptions.proto`-এ সংজ্ঞায়িত)

### RPC

* **service:** `mt5_term_api.SubscriptionService`
* **method:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **নিম্ন-স্তরের client (জেনারেট করা):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** খোলা পজিশন এবং পেন্ডিং অর্ডারের টিকিট ID-এর পর্যায়ক্রমিক স্ট্রিম।
* **কেন এটি প্রয়োজন।** কম resource ব্যবহার করে পজিশন/অর্ডার পর্যবেক্ষণ করতে এবং সম্পূর্ণ ডেটা ছাড়াই পরিবর্তন শনাক্ত করতে।
* **পর্যায়ক্রমিক আপডেট।** নির্দিষ্ট সময়ের ব্যবধানে snapshot পাঠানো হয় (যেমন, প্রতি 1000ms-এ)।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* পজিশন এবং অর্ডারের সংখ্যার পরিবর্তন পর্যবেক্ষণ করতে
* নতুন পজিশন কখন খোলা হয় তা শনাক্ত করতে (নতুন টিকিট দেখা যায়)
* পজিশন কখন বন্ধ হয় তা শনাক্ত করতে (টিকিট অদৃশ্য হয়ে যায়)
* শুধু টিকিট ID প্রয়োজন হলে `on_trade`-এর হালকা বিকল্প হিসেবে
* পজিশনের সম্পূর্ণ ডেটা না নিয়েই টিকিটের জীবনচক্র ট্র্যাক করতে
* দক্ষ পরিবর্তন শনাক্তকরণ সিস্টেম তৈরি করতে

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
        পজিশন এবং পেন্ডিং অর্ডারের টিকিট ID-এর আপডেটে সাবস্ক্রাইব করে।

        Yields:
            OnPositionsAndPendingOrdersTicketsData: টিকিটগুলোর snapshot।
        """
```

**Request message:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // মিলিসেকেন্ডে polling interval
}
```

---

## 🔽 ইনপুট

| parameter | type | বিবরণ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms` | `int` | মিলিসেকেন্ডে polling interval |
| `cancellation_event` | `Optional[asyncio.Event]` | স্ট্রিমিং বাতিল করার জন্য event (ঐচ্ছিক) |

---

## ⬆️ আউটপুট - Async Generator

একটি async generator ফেরত দেয়, যা `OnPositionsAndPendingOrdersTicketsData` object yield করে।

**OnPositionsAndPendingOrdersTicketsData-এর field-সমূহ:**

| field | type | বিবরণ |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets` | `repeated uint64` | খোলা পজিশনের টিকিট ID-এর তালিকা |
| `pending_order_tickets` | `repeated uint64` | পেন্ডিং অর্ডারের টিকিট ID-এর তালিকা |
| `server_time` | `google.protobuf.Timestamp` | সার্ভারের timestamp |
| `terminal_instance_guid_id` | `str` | টার্মিনাল instance-এর identifier |

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[OnPositionsAndPendingOrdersTickets - এটি কীভাবে কাজ করে](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` স্ট্রিমিং method-ে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_stream_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **Async generator:** method-টি একটি async generator ফেরত দেয় - ডেটা গ্রহণ করতে `async for` ব্যবহার করুন।
* **পর্যায়ক্রমিক snapshot:** প্রতিটি আপডেট একটি সম্পূর্ণ snapshot (শুধু নতুন পরিবর্তনগুলো নয়)।
* **হালকা:** শুধু টিকিট ID ফেরত দেয় - পজিশন/অর্ডারের সম্পূর্ণ ডেটা প্রয়োজন না হলে এটি ব্যবহার করুন।
* **পরিবর্তন শনাক্তকরণ:** নতুন বা বন্ধ হওয়া পজিশন শনাক্ত করতে বিভিন্ন আপডেটের টিকিটের তালিকা তুলনা করুন।
* **Polling interval:** আপনার প্রয়োজন অনুযায়ী সময়ের ব্যবধান নির্বাচন করুন - কম ব্যবধান = আরও ঘন ঘন আপডেট।
* **Resource ব্যবহারে দক্ষ:** `on_trade` অথবা `on_position_profit`-এর তুলনায় অনেক হালকা।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) টিকিটের পরিবর্তন পর্যবেক্ষণ করুন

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
        # প্রতি সেকেন্ডে polling করুন
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # নতুন পজিশন শনাক্ত করুন
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] পজিশন: {new_positions}")

            # বন্ধ হওয়া পজিশন শনাক্ত করুন
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] পজিশন: {closed_positions}")

            # নতুন পেন্ডিং অর্ডার শনাক্ত করুন
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] অর্ডার: {new_orders}")

            # অপসারণ করা পেন্ডিং অর্ডার শনাক্ত করুন
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] অর্ডার: {removed_orders}")

            # বর্তমান state প্রদর্শন করুন
            print(f"[STATUS] পজিশন: {len(current_positions)}, "
                  f"অর্ডার: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("পর্যবেক্ষণ বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) পজিশনের সংখ্যা পরিবর্তিত হলে অ্যালার্ট দিন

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

            # পরিবর্তন হলে অ্যালার্ট দিন
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count}টি পজিশন খোলা হয়েছে")
                print(f"   মোট পজিশন: {current_count}")
                print(f"   টিকিট: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count}টি পজিশন বন্ধ হয়েছে")
                print(f"   অবশিষ্ট পজিশন: {current_count}")
                print(f"   টিকিট: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nঅ্যালার্ট বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) পজিশন/অর্ডারের পরিসংখ্যান ট্র্যাক করুন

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

            # সর্বাধিক সংখ্যা আপডেট করুন
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # খোলা/বন্ধ হওয়া পজিশনের সংখ্যা গণনা করুন
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # পরিসংখ্যান প্রদর্শন করুন
        print("\n" + "=" * 60)
        print("টিকিটের পরিসংখ্যান রিপোর্ট")
        print("=" * 60)
        print(f"সময়কাল:             {duration_seconds} সেকেন্ড")
        print(f"প্রাপ্ত আপডেট:       {stats['updates']}")
        print(f"সর্বাধিক পজিশন:      {stats['max_positions']}")
        print(f"সর্বাধিক অর্ডার:     {stats['max_orders']}")
        print(f"মোট খোলা হয়েছে:     {stats['total_opened']}")
        print(f"মোট বন্ধ হয়েছে:     {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5 মিনিটের জন্য ট্র্যাক করুন
asyncio.run(track_ticket_statistics(300))
```

### 4) পজিশনের সংখ্যা সীমিত করার ব্যবস্থা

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
                print(f"\n[WARNING] পজিশনের সীমায় পৌঁছেছে!")
                print(f"   বর্তমান পজিশন: {position_count}/{max_positions}")
                print(f"   টিকিট: {list(update.position_tickets)}")
                print(f"   [BLOCK] নতুন পজিশন খোলা ব্লক করা উচিত\n")
            else:
                available = max_positions - position_count
                print(f"[OK] পজিশন: {position_count}/{max_positions} "
                      f"({available}টি slot উপলব্ধ)")

    except KeyboardInterrupt:
        print("\nসীমা নিয়ন্ত্রণ ব্যবস্থা বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

# 5 বা তার বেশি পজিশন খোলা থাকলে অ্যালার্ট দিন
asyncio.run(position_count_limiter(5))
```

### 5) টিকিটের পরিবর্তন ফাইলে লগ করা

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

                # নতুন পজিশন লগ করুন
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] পজিশন খোলা হয়েছে: {ticket}")

                # বন্ধ হওয়া পজিশন লগ করুন
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] পজিশন বন্ধ হয়েছে: {ticket}")

                # নতুন অর্ডার লগ করুন
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] অর্ডার তৈরি হয়েছে: {ticket}")

                # অপসারণ করা অর্ডার লগ করুন
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] অর্ডার অপসারণ করা হয়েছে: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nLogger বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) হালকা পজিশন পর্যবেক্ষণ ড্যাশবোর্ড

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
            # স্ক্রিন পরিষ্কার করুন
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"পজিশন পর্যবেক্ষণ ড্যাশবোর্ড")
            print("=" * 70)
            print(f"চলার সময়:          {runtime}")
            print(f"সার্ভারের সময়:     {server_time}")
            print(f"সর্বশেষ আপডেট:      {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nখোলা পজিশন: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. টিকিট #{ticket}")
            else:
                print("  (কোনোটি নেই)")

            print(f"\nপেন্ডিং অর্ডার: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. টিকিট #{ticket}")
            else:
                print("  (কোনোটি নেই)")

            print("\n" + "=" * 70)
            print("বন্ধ করতে Ctrl+C চাপুন")

    except KeyboardInterrupt:
        print("\n\nড্যাশবোর্ড বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 আরও দেখুন

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - টিকিটের snapshot পান (একবার)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - পজিশনের সম্পূর্ণ ডেটা পান (একবার)
* [OnTrade](./on_trade.md) - বিস্তারিত ট্রেড event স্ট্রিম করুন
* [OnPositionProfit](./on_position_profit.md) - পজিশনের লাভের আপডেট স্ট্রিম করুন
