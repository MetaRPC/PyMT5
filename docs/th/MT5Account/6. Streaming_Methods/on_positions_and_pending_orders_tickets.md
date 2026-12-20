# สตรีม Ticket ของ Position และ Pending Order

> **request:** สมัครรับข้อมูลอัปเดตเป็นระยะของ Ticket ID สำหรับ Position และ Pending Order

**ข้อมูล API:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.SubscriptionService`
* **นิยาม Proto:** `OnPositionsAndPendingOrdersTickets` (ประกาศไว้ใน `mt5-term-api-subscriptions.proto`)

### RPC

* **บริการ:** `mt5_term_api.SubscriptionService`
* **เมธอด:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 สรุปสั้น ๆ

* **คืออะไร:** สตรีม Ticket ID ของ Position ที่เปิดอยู่และ Pending Order เป็นระยะ
* **ใช้ทำไม:** ติดตาม Position/Order โดยใช้ข้อมูลน้อย และตรวจจับความเปลี่ยนแปลงได้โดยไม่ต้องดึงรายละเอียดทั้งหมด
* **อัปเดตเป็นระยะ:** ส่ง snapshot ตามช่วงเวลาที่กำหนด (เช่น ทุก 1000 ms)

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* ติดตามการเปลี่ยนแปลงของจำนวน Position และ Order
* ตรวจจับเมื่อเปิด Position ใหม่ (มี Ticket ใหม่ปรากฏขึ้น)
* ตรวจจับเมื่อปิด Position (Ticket หายไป)
* เป็นทางเลือกที่ใช้ข้อมูลน้อยกว่า `on_trade` เมื่อคุณต้องการเพียง Ticket ID
* ติดตามวงจรของ Ticket โดยไม่ต้องดึงข้อมูล Position ทั้งหมด
* สร้างระบบตรวจจับการเปลี่ยนแปลงที่มีประสิทธิภาพ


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
        สมัครรับข้อมูลอัปเดต Ticket ID ของ Position และ คำสั่ง pending

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Snapshot ของ Ticket
        """
```

**ข้อความ request:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // ช่วงเวลา Polling หน่วยเป็นมิลลิวินาที
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | ช่วงเวลา Polling หน่วยเป็นมิลลิวินาที              |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิกการสตรีม (ไม่บังคับ)          |

---

## ⬆️ ข้อมูลขาออก - Async Generator

เมธอดนี้ส่งคืน async generator ที่สร้างออบเจ็กต์ `OnPositionsAndPendingOrdersTicketsData`

**ฟิลด์ของ `OnPositionsAndPendingOrdersTicketsData`:**

| ฟิลด์                         | ประเภท                          | คำอธิบาย                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | รายการ Ticket ID ของ Position ที่เปิดอยู่     |
| `pending_order_tickets`       | `repeated uint64`             | รายการ Ticket ID ของ Pending Order     |
| `server_time`                 | `google.protobuf.Timestamp`   | Timestamp จาก Server                     |
| `terminal_instance_guid_id`   | `str`                         | ตัวระบุ terminal instance         |


---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OnPositionsAndPendingOrdersTickets - วิธีทำงาน](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดสตรีมของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_stream_with_reconnect` โดยอัตโนมัติ
* **Async generator:** เมธอดนี้ส่งคืน async generator ให้ใช้ `async for` เพื่อรับข้อมูล
* **Snapshot เป็นระยะ:** การอัปเดตแต่ละครั้งเป็น snapshot ที่สมบูรณ์ ไม่ใช่เฉพาะข้อมูลที่เปลี่ยน
* **ใช้ข้อมูลน้อย:** ส่งคืนเฉพาะ Ticket ID ใช้เมธอดนี้เมื่อไม่ต้องการรายละเอียด Position/Order ทั้งหมด
* **ตรวจจับความเปลี่ยนแปลง:** เปรียบเทียบรายการ Ticket ระหว่างการอัปเดตเพื่อดูว่ามี Position ใหม่หรือปิดไป
* **ช่วงเวลา Polling:** เลือกช่วงเวลาตามต้องการ ช่วงที่สั้นลงจะได้ข้อมูลอัปเดตถี่ขึ้น
* **ประหยัด resource:** ใช้ resource น้อยกว่า `on_trade` หรือ `on_position_profit` มาก

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ติดตามการเปลี่ยนแปลงของ Ticket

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
        # Poll ทุกวินาที
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # ตรวจจับ Position ใหม่
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Position ใหม่: {new_positions}")

            # ตรวจจับ Position ที่ปิดแล้ว
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] ตรวจพบการปิด Position: {closed_positions}")

            # ตรวจจับ คำสั่ง pending ใหม่
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] คำสั่ง ใหม่: {new_orders}")

            # ตรวจจับ คำสั่ง pending ที่ถูกลบ
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] คำสั่งที่นำออก: {removed_orders}")

            # แสดงสถานะปัจจุบัน
            print(f"[STATUS] จำนวน Position: {len(current_positions)}, "
                  f"จำนวนคำสั่ง: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("กำลังหยุดการติดตาม...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) แจ้งเตือนเมื่อจำนวน Position เปลี่ยนแปลง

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

            # แจ้งเตือนเมื่อมีการเปลี่ยนแปลง
            if current_count > prev_count:
                print(f"\n[ALERT] เปิด Position ใหม่แล้ว {current_count - prev_count} รายการ")
                print(f"   จำนวน Position ทั้งหมด: {current_count}")
                print(f"   Ticket: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] ปิด Position แล้ว {prev_count - current_count} รายการ")
                print(f"   Position คงเหลือ: {current_count}")
                print(f"   Ticket: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nกำลังหยุดระบบแจ้งเตือน...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) ติดตามสถิติ Position/Order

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

            # อัปเดตจำนวนสูงสุด
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # นับรายการที่เปิด/ปิด
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # แสดงสถิติ
        print("\n" + "=" * 60)
        print("รายงานสถิติ Ticket")
        print("=" * 60)
        print(f"ระยะเวลา:          {duration_seconds} วินาที")
        print(f"จำนวนข้อมูลอัปเดตที่ได้รับ:  {stats['updates']}")
        print(f"จำนวน Position สูงสุด:     {stats['max_positions']}")
        print(f"จำนวนคำสั่ง สูงสุด:        {stats['max_orders']}")
        print(f"เปิดทั้งหมด:      {stats['total_opened']}")
        print(f"ปิดทั้งหมด:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# ติดตามเป็นเวลา 5 นาที
asyncio.run(track_ticket_statistics(300))
```

### 4) จำกัดจำนวน Position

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
                print(f"\n[WARNING] ถึงขีดจำกัดจำนวน Position แล้ว!")
                print(f"   Position ปัจจุบัน: {position_count}/{max_positions}")
                print(f"   Ticket: {list(update.position_tickets)}")
                print(f"   [BLOCK] ควรบล็อกการเปิด Position ใหม่\n")
            else:
                available = max_positions - position_count
                print(f"[OK] จำนวน Position: {position_count}/{max_positions} "
                      f"(ยังมีช่องว่าง {available} ช่อง)")

    except KeyboardInterrupt:
        print("\nกำลังหยุดตัวจำกัด...")

    finally:
        await account.channel.close()

# แจ้งเตือนเมื่อมี Position เปิดอยู่ตั้งแต่ 5 รายการขึ้นไป
asyncio.run(position_count_limiter(5))
```

### 5) บันทึกการเปลี่ยนแปลง Ticket ลงไฟล์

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

                # บันทึก Position ใหม่
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] เปิด Position แล้ว: {ticket}")

                # บันทึก Position ที่ปิดแล้ว
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] ปิด Position แล้ว: {ticket}")

                # บันทึก คำสั่ง ใหม่
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] สร้างคำสั่งแล้ว: {ticket}")

                # บันทึกคำสั่งที่ถูกลบ
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] นำ คำสั่ง ออกแล้ว: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nกำลังหยุดตัวบันทึก...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Dashboard ติดตาม Position แบบใช้ข้อมูลน้อย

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
            # ล้างหน้าจอ
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"แดชบอร์ดติดตาม Position")
            print("=" * 70)
            print(f"เวลาทำงาน:     {runtime}")
            print(f"เวลา Server: {server_time}")
            print(f"อัปเดตล่าสุด: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nPosition ที่เปิดอยู่: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (ไม่มี)")

            print(f"\nคำสั่ง pending: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (ไม่มี)")

            print("\n" + "=" * 70)
            print("กด Ctrl+C เพื่อหยุด")

    except KeyboardInterrupt:
        print("\n\nกำลังหยุด Dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 ดูเพิ่มเติม

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - ดึง snapshot ของ Ticket (ครั้งเดียว)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ดึงข้อมูล Position ทั้งหมด (ครั้งเดียว)
* [OnTrade](./on_trade.md) - สตรีมเหตุการณ์การเทรดโดยละเอียด
* [OnPositionProfit](./on_position_profit.md) - สตรีมข้อมูลกำไรของ Position
