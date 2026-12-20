# stream ticket ຂອງ position ແລະ order ທີ່ລໍຖ້າ

> **Request:** ສະໝັກຮັບການອັບເດດ ID ticket ຂອງ position ແລະ order ທີ່ລໍຖ້າເປັນໄລຍະ.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.SubscriptionService`
* **ຄຳນິຍາມ proto:** `OnPositionsAndPendingOrdersTickets` (ກຳນົດໄວ້ໃນ `mt5-term-api-subscriptions.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.SubscriptionService`
* **method:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 ສະຫຼຸບໂດຍຫຍໍ້

* **ເຮັດຫຍັງໄດ້.** stream ID ticket ຂອງ position ແລະ order ທີ່ລໍຖ້າເປັນໄລຍະ.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ຕິດຕາມ position/order ແບບເບົາໆ ແລະກວດກາການປ່ຽນແປງໂດຍບໍ່ຕ້ອງດຶງຂໍ້ມູນທັງໝົດ.
* **ອັບເດດເປັນໄລຍະ.** ລະບົບສົ່ງ snapshot ຕາມໄລຍະຫ່າງທີ່ກຳນົດ (ຕົວຢ່າງ ທຸກ 1000ms).

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ຕິດຕາມການປ່ຽນຈຳນວນ position ແລະ order
* ກວດພົບເມື່ອມີການເປີດ position ໃໝ່ (ມີ ticket ໃໝ່ປາກົດ)
* ກວດພົບເມື່ອ position ຖືກປິດ (ticket ຫາຍໄປ)
* ໃຊ້ແທນ `on_trade` ແບບເບົາໆ ເມື່ອຕ້ອງການພຽງ ID ticket
* ຕິດຕາມວົງຈອນຂອງ ticket ໂດຍບໍ່ຕ້ອງດຶງຂໍ້ມູນ position ທັງໝົດ
* ສ້າງລະບົບກວດຈັບການປ່ຽນແປງທີ່ມີປະສິດທິພາບ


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
        ສະໝັກຮັບການອັບເດດ ID ticket ຂອງ position ແລະ order ທີ່ລໍຖ້າ.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: snapshot ຂອງ ticket.
        """
```

**message ຂອງ request:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // ໄລຍະຫ່າງໃນການກວດຂໍ້ມູນ ເປັນ milliseconds
}
```

---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| ພາຣາມິເຕີ            | ປະເພດ                         | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | ໄລຍະຫ່າງເປັນ milliseconds ໃນການກວດຂໍ້ມູນ       |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ stream (ບໍ່ບັງຄັບ)          |

---

## ⬆️ ຜົນທີ່ໄດ້ຮັບ - async generator

ຄືນຄ່າເປັນ async generator ທີ່ສົ່ງອັອບເຈັກ `OnPositionsAndPendingOrdersTicketsData` ອອກມາ.

**field ໃນ OnPositionsAndPendingOrdersTicketsData:**

| field                         | ປະເພດ                        | ຄຳອະທິບາຍ                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | ລາຍການ ID ticket ຂອງ position ທີ່ເປີດຢູ່ |
| `pending_order_tickets`       | `repeated uint64`             | ລາຍການ ID ticket ຂອງ order ທີ່ລໍຖ້າ   |
| `server_time`                 | `google.protobuf.Timestamp`   | timestamp ຈາກ server                 |
| `terminal_instance_guid_id`   | `str`                         | ຕົວລະບຸ instance ຂອງ terminal             |


---

## 📚 ບົດສອນ

ສຳລັບຄຳອະທິບາຍລະອຽດທີລະແຖວພ້ອມຕົວຢ່າງ, ເບິ່ງໄດ້ທີ່:
**[OnPositionsAndPendingOrdersTickets - ວິທີເຮັດວຽກ](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** streaming method ທັງໝົດຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC error ທີ່ເກີດຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_stream_with_reconnect` ໂດຍອັດຕະໂນມັດ.
* **async generator:** method ຄືນຄ່າເປັນ async generator. ໃຊ້ `async for` ເພື່ອຮັບຂໍ້ມູນ.
* **snapshot ແບບເປັນໄລຍະ:** ການອັບເດດແຕ່ລະຄັ້ງຈະມີ snapshot ຄົບຊຸດ (ບໍ່ແມ່ນສະເພາະລາຍການທີ່ປ່ຽນ).
* **ເບົາ:** ຄືນມາສະເພາະ ID ticket. ໃຊ້ເມື່ອບໍ່ຈຳເປັນຕ້ອງໄດ້ຂໍ້ມູນ position/order ທັງໝົດ.
* **ກວດຈັບການປ່ຽນແປງ:** ປຽບທຽບລາຍການ ticket ລະຫວ່າງການອັບເດດເພື່ອກວດພົບ position ໃໝ່ ຫຼືທີ່ປິດໄປ.
* **ໄລຍະຫ່າງໃນການກວດ:** ເລືອກຕາມການໃຊ້ງານ. ໄລຍະຫ່າງສັ້ນຈະໄດ້ຮັບຂໍ້ມູນຖີ່ຂຶ້ນ.
* **ປະຫຍັດ resource:** ໃຊ້ resource ໜ້ອຍກວ່າ `on_trade` ຫຼື `on_position_profit` ຫຼາຍ.

---

## 🔗 ຕົວຢ່າງການໃຊ້ງານ

### 1) ຕິດຕາມການປ່ຽນ ticket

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
        # ກວດຂໍ້ມູນທຸກ 1 ວິນາທີ
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # ກວດພົບ position ໃໝ່
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] ຈຳນວນ position ໃໝ່: {new_positions}")

            # ກວດພົບ position ທີ່ປິດແລ້ວ
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] ຈຳນວນ position ທີ່ປິດ: {closed_positions}")

            # ກວດພົບ order ລໍຖ້າລາຍການໃໝ່
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] ຈຳນວນ order ໃໝ່: {new_orders}")

            # ກວດພົບ order ລໍຖ້າທີ່ຖືກລຶບ
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] ຈຳນວນ order ທີ່ລຶບ: {removed_orders}")

            # ສະແດງ state ປັດຈຸບັນ
            print(f"[STATUS] Positions: {len(current_positions)}, "
                  f"Orders: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("ກຳລັງຢຸດການຕິດຕາມ...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) ແຈ້ງເຕືອນເມື່ອຈຳນວນ position ປ່ຽນ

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

            # ແຈ້ງເຕືອນເມື່ອມີການປ່ຽນແປງ
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} position(s) OPENED")
                print(f"   ຈຳນວນ position ທັງໝົດ: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} position(s) CLOSED")
                print(f"   position ທີ່ເຫຼືອ: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດການແຈ້ງເຕືອນ...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) ຕິດຕາມສະຖິຕິ position/order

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

            # ອັບເດດຈຳນວນສູງສຸດ
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # ນັບລາຍການທີ່ເປີດ/ປິດ
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # ສະແດງສະຖິຕິ
        print("\n" + "=" * 60)
        print("ລາຍງານສະຖິຕິ TICKET")
        print("=" * 60)
        print(f"ໄລຍະເວລາ:          {duration_seconds} ວິນາທີ")
        print(f"ຈຳນວນການອັບເດດທີ່ຮັບ: {stats['updates']}")
        print(f"ຈຳນວນ position ສູງສຸດ: {stats['max_positions']}")
        print(f"ຈຳນວນ order ສູງສຸດ:    {stats['max_orders']}")
        print(f"ຈຳນວນທີ່ເປີດທັງໝົດ: {stats['total_opened']}")
        print(f"ຈຳນວນທີ່ປິດທັງໝົດ: {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# ຕິດຕາມເປັນເວລາ 5 ນາທີ
asyncio.run(track_ticket_statistics(300))
```

### 4) ຈຳກັດຈຳນວນ position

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
                print(f"\n[WARNING] ຮອດຂີດຈຳກັດຈຳນວນ position ແລ້ວ!")
                print(f"   ຈຳນວນ position ປັດຈຸບັນ: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOCK] ຄວນບລັອກການເປີດ position ໃໝ່\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Positions: {position_count}/{max_positions} "
                      f"({available} slots available)")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດຕົວຈຳກັດ...")

    finally:
        await account.channel.close()

# ແຈ້ງເຕືອນເມື່ອມີ position ເປີດຢູ່ຕັ້ງແຕ່ 5 ລາຍການຂຶ້ນໄປ
asyncio.run(position_count_limiter(5))
```

### 5) ບັນທຶກການປ່ຽນ ticket ລົງໄຟລ໌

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

                # ບັນທຶກ position ໃໝ່
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] ເປີດ position: {ticket}")

                # ບັນທຶກ position ທີ່ປິດ
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] ປິດ position: {ticket}")

                # ບັນທຶກ order ໃໝ່
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] ສ້າງ order: {ticket}")

                # ບັນທຶກ order ທີ່ຖືກລຶບ
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] ລຶບ order: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດຕົວບັນທຶກ...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) dashboard ຕິດຕາມ position ແບບເບົາໆ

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
            # ລ້າງໜ້າຈໍ
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"DASHBOARD ຕິດຕາມ POSITION")
            print("=" * 70)
            print(f"Runtime:     {runtime}")
            print(f"ເວລາ server: {server_time}")
            print(f"ອັບເດດຄັ້ງລ່າສຸດ: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nposition ທີ່ເປີດຢູ່: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (none)")

            print(f"\norder ທີ່ລໍຖ້າ: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (none)")

            print("\n" + "=" * 70)
            print("ກົດ Ctrl+C ເພື່ອຢຸດ")

    except KeyboardInterrupt:
        print("\n\nກຳລັງຢຸດ dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - ອ່ານ snapshot ticket ຄັ້ງດຽວ
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ອ່ານຂໍ້ມູນ position ຄົບຖ້ວນຄັ້ງດຽວ
* [OnTrade](./on_trade.md) - stream ເຫດການຊື້ຂາຍແບບລະອຽດ
* [OnPositionProfit](./on_position_profit.md) - stream ຂໍ້ມູນກຳໄລຂອງ position
