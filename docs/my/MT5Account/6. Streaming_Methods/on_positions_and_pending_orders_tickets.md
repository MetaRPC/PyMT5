# position နဲ့ စောင့်နေတဲ့ order ticket stream

> **တောင်းဆိုမှု:** position နဲ့ စောင့်နေတဲ့ order ticket ID ရဲ့ အချိန်ပိုင်း အပ်ဒိတ် ကို စာရင်းသွင်း။

**API အချက်အလက်:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **proto သတ်မှတ်ချက်:** `OnPositionsAndPendingOrdersTickets` (`mt5-term-api-subscriptions.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.SubscriptionService`
* **မက်သဒ်:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 အဓိက အချက်

* **ဘာလဲ.** ဖွင့်ထားတဲ့ position နဲ့ စောင့်နေတဲ့ order ရဲ့ ticket ID ကို အချိန်ပိုင်း stream။
* **ဘာလို့ လိုသလဲ.** position/order ကို ပေါ့ပေါ့ စောင့်ကြည့်၊ အချက် အပြည့် မယူဘဲ ပြောင်းလဲမှု သိ။
* **အချိန်ပိုင်း အပ်ဒိတ်.** သတ်မှတ် ကြားအချိန် မှာ လက်ရှိ အခြေအနေ ပို့တယ် (ဥပမာ 1000ms တိုင်း)။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* position နဲ့ order အရေအတွက် ပြောင်းလဲမှု စောင့်ကြည့်
* position အသစ် ဖွင့်တာ သိ (ticket အသစ် ပေါ်လာ)
* position ပိတ်တာ သိ (ticket ပျောက်)
* ticket ID ပဲ လိုရင် `on_trade` အစား ပေါ့တဲ့ နည်း
* position အချက် အပြည့် မယူဘဲ ticket အဆင့်ဆင့် ခြေရာခံ
* ပြောင်းလဲမှု ရှာတဲ့ စနစ် ထိရောက်အောင် ရေး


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
        position နဲ့ pending order ticket ID update ကို subscribe လုပ်တယ်။

        Yields:
            OnPositionsAndPendingOrdersTicketsData: ticket အခြေအနေ လက်ရှိပုံ။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | မီလီစက္ကန့် နဲ့ မေးမြန်း ကြားအချိန် |
| `cancellation_event` | `Optional[asyncio.Event]`      | stream ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

---

## ⬆️ ရလဒ် - async generator

`OnPositionsAndPendingOrdersTicketsData` object တွေ ထုတ်ပေးတဲ့ async generator ပြန်တယ်။

**OnPositionsAndPendingOrdersTicketsData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | ဖွင့်ထားတဲ့ position ticket ID စာရင်း |
| `pending_order_tickets`       | `repeated uint64`             | စောင့်နေတဲ့ order ticket ID စာရင်း |
| `server_time`                 | `google.protobuf.Timestamp`   | server အချိန် |
| `terminal_instance_guid_id`   | `str`                         | terminal instance မှတ်ပုံ |


---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OnPositionsAndPendingOrdersTickets - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` stream မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_stream_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **async generator:** မက်သဒ် က async generator ပြန်တယ် — ဒေတာ ဖတ်ဖို့ `async for` သုံးပါ။
* **အချိန်ပိုင်း လက်ရှိ အခြေအနေ:** အပ်ဒိတ် တစ်ခုချင်း က အပြည့် လက်ရှိ အခြေအနေ (တိုးလာတာ တစ်ခုချင်း မဟုတ်)။
* **ပေါ့တယ်:** ticket ID ပဲ ပြန်တယ် — position/order အချက် အပြည့် မလိုရင် ဒါ သုံးပါ။
* **ပြောင်းလဲမှု ရှာ:** position အသစ်/ပိတ်တာ သိဖို့ အပ်ဒိတ် တွေ ကြား ticket စာရင်း နှိုင်းပါ။
* **မေးမြန်း ကြားအချိန်:** လိုအပ်ချက် အလိုက် ကြားအချိန် ရွေးပါ — တိုရင် အပ်ဒိတ် ပို မကြာ။
* **အရင်းအမြစ် သက်သာ:** `on_trade` သို့မဟုတ် `on_position_profit` ထက် အများကြီး ပေါ့တယ်။

---

## 🔗 ဥပမာ

### 1) ticket ပြောင်းလဲမှု စောင့်ကြည့်ခြင်း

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
        # စက္ကန့် တစ်ခု ခြား ပြီး စစ်
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # position အသစ် ရှာ
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Positions: {new_positions}")

            # ပိတ်သွားတဲ့ position ရှာ
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Positions: {closed_positions}")

            # စောင့်နေတဲ့ order အသစ် ရှာ
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Orders: {new_orders}")

            # ဖယ်ထားတဲ့ စောင့်နေတဲ့ order ရှာ
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Orders: {removed_orders}")

            # လက်ရှိ အခြေအနေ ပြ
            print(f"[STATUS] Positions: {len(current_positions)}, "
                  f"Orders: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("monitor ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) position အရေအတွက် ပြောင်းရင် သတိပေးခြင်း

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

            # ပြောင်းရင် သတိပေး
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} position ဖွင့်လိုက်တယ်")
                print(f"   position စုစုပေါင်း: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} position ပိတ်လိုက်တယ်")
                print(f"   ကျန်တဲ့ position: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nသတိပေးချက် ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) position/order စာရင်းအင်း ခြေရာခံခြင်း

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

            # အများဆုံး အရေအတွက် အပ်ဒိတ်
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # ဖွင့်/ပိတ် အရေအတွက် ရေ
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # စာရင်းအင်း ထုတ်
        print("\n" + "=" * 60)
        print("ticket စာရင်း အစီရင်ခံစာ")
        print("=" * 60)
        print(f"ကြာချိန်:          {duration_seconds} စက္ကန့်")
        print(f"update ရထားတဲ့:  {stats['updates']}")
        print(f"အများဆုံး position:     {stats['max_positions']}")
        print(f"အများဆုံး order:        {stats['max_orders']}")
        print(f"ဖွင့်ထားတာ စုစုပေါင်း:      {stats['total_opened']}")
        print(f"ပိတ်ထားတာ စုစုပေါင်း:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# ၅ မိနစ် ခြေရာခံ
asyncio.run(track_ticket_statistics(300))
```

### 4) position အရေအတွက် ကန့်သတ်ချက်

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
                print(f"\n[WARNING] position ကန့်သတ်ချက် ရောက်ပြီး!")
                print(f"   လက်ရှိ position: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOCK] position အသစ် ကို ပိတ်သင့်တယ်\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Positions: {position_count}/{max_positions} "
                      f"({available} နေရာ ရနိုင်တယ်)")

    except KeyboardInterrupt:
        print("\nlimiter ရပ်နေတယ်...")

    finally:
        await account.channel.close()

# position 5 ခု နဲ့ အထက် ဖွင့်ထားရင် သတိပေး
asyncio.run(position_count_limiter(5))
```

### 5) ticket ပြောင်းလဲမှု ကို ဖိုင် ထဲ မှတ်ခြင်း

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

                # position အသစ် မှတ်
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] position ဖွင့်ပြီး: {ticket}")

                # ပိတ်ပြီးသား position မှတ်
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] position ပိတ်ပြီးပြီ: {ticket}")

                # order အသစ် မှတ်
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] order ဖန်တီးပြီး: {ticket}")

                # ဖယ်ထားတဲ့ order မှတ်
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] order ဖယ်ပြီး: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nlogger ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) ပေါ့တဲ့ position စောင့်ကြည့် ပြား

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
            # မျက်နှာပြင် ရှင်း
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"position စောင့်ကြည့် dashboard")
            print("=" * 70)
            print(f"လည်ပတ်ချိန်:     {runtime}")
            print(f"server အချိန်: {server_time}")
            print(f"နောက်ဆုံး update: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nဖွင့်ထားတဲ့ position: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (မရှိ)")

            print(f"\npending order: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (မရှိ)")

            print("\n" + "=" * 70)
            print("ရပ်ဖို့ Ctrl+C နှိပ်ပါ")

    except KeyboardInterrupt:
        print("\n\ndashboard ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - ticket လက်ရှိ အခြေအနေ ယူ (တစ်ကြိမ်)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - position အချက် အပြည့် ယူ (တစ်ကြိမ်)
* [OnTrade](./on_trade.md) - အသေးစိတ် အရောင်းအဝယ် ဖြစ်ရပ် stream
* [OnPositionProfit](./on_position_profit.md) - position အမြတ် အပ်ဒိတ် stream
