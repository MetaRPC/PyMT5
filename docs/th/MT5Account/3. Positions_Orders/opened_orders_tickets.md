# ดึง Ticket ID ของ คำสั่ง และ Position ที่เปิดอยู่

> **request:** ดึง ticket ID ของ order และ position ที่เปิดอยู่ทั้งหมด (ทางเลือกที่มี payload เล็กกว่าการดึงรายละเอียดเต็ม)

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.opened_orders_tickets(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.AccountHelper`
* **นิยาม Proto:** `OpenedOrdersTickets` (ประกาศไว้ใน `mt5-term-api-account-helper.proto`)

### RPC

* **บริการ:** `mt5_term_api.AccountHelper`
* **เมธอด:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดึงเฉพาะ ticket ID ของ order และ position ที่เปิดอยู่ โดยไม่ดึงรายละเอียดทั้งหมด
* **ใช้ทำไม** ใช้ตรวจสอบอย่างรวดเร็วว่ามี order หรือ position ใดอยู่บ้าง และมีประสิทธิภาพกว่า `opened_orders()`
* **ควรใช้เมื่อใด** ใช้เมื่อต้องการเฉพาะ ticket ID หากต้องการรายละเอียดทั้งหมดให้ใช้ `opened_orders()`

---

## 🎯 จุดประสงค์

ใช้ดึงเฉพาะ ticket ID เพื่อ:

* ตรวจสอบว่า order หรือ position ใดเปิดอยู่
* เก็บ ticket ID ไว้ใช้เรียกดูข้อมูลภายหลัง
* ติดตาม order ที่เปิดหรือปิดใหม่อย่างมีประสิทธิภาพ
* ใช้ payload น้อยกว่า `opened_orders()` แบบเต็ม
* ตรวจสอบว่ามีรายการอยู่หรือไม่ ก่อนดึงรายละเอียดทั้งหมด

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [opened_orders_tickets - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## รูปแบบเมธอด

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**ข้อความ request:**

```protobuf
message OpenedOrdersTicketsRequest {
  // ว่างเปล่า - ไม่ต้องระบุพารามิเตอร์
}
```

**ข้อความ Reply:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์     | ประเภท                    | คำอธิบาย                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | กำหนดเวลาสิ้นสุดของการเรียก gRPC (เวลา UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน                    |

**ไม่มีพารามิเตอร์เพิ่มเติม** — เมธอดนี้ส่งกลับเฉพาะ ticket ID

**ตัวเลือก deadline:**

```python
from datetime import datetime, timedelta, timezone

# กำหนด deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# ไม่กำหนด deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ ข้อมูลขาออก - `OpenedOrdersTicketsData`

| ฟิลด์                       | ประเภท                | Python Type    | คำอธิบาย                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | รายการ ticket ID ของ pending order                 |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | รายการ ticket ID ของ position ที่เปิดอยู่                 |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `OpenedOrdersTicketsData` ออบเจ็กต์ที่เข้าถึงรายการทั้งสองได้ผ่านแอตทริบิวต์

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

เมธอดนี้ไม่ได้ใช้ enum

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** เมธอด `MT5Account` มีระบบป้องกัน error จาก gRPC ที่เกิดขึ้นชั่วคราวในตัว
* **ใช้ payload น้อย:** ส่งกลับเฉพาะ ticket ID ซึ่งมีขนาดเล็กกว่า `opened_orders()` มาก
* **แยกเป็นสองรายการ:** ticket ของ order และ position จะอยู่คนละรายการ
* **ต้องเชื่อมต่อก่อน:** ต้องเรียก `connect_by_host_port()` หรือ `connect_by_server_name()` first.
* **รองรับการเรียกพร้อมกัน:** เรียกพร้อมกันจาก asyncio task หลายรายการได้อย่างปลอดภัย
* **การจัดการ UUID:** หากไม่ได้ระบุ UUID ของ terminal instance ไว้ server จะสร้าง UUID ให้อัตโนมัติ หากต้องการกำหนดเอง เช่น ในกรณี streaming ให้ส่ง `id_=uuid4()` ไปยัง constructor

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดึง Ticket ID ทั้งหมด

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Ticket ของ order: {data.opened_orders_tickets}")
        print(f"Ticket ของ position: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ตรวจสอบว่ามี Ticket นี้หรือไม่

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """ตรวจสอบว่า ticket ID อยู่ใน order/position ที่เปิดอยู่หรือไม่"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] พบ Ticket #{ticket}")
    else:
        print(f"[INFO] ไม่พบ Ticket #{ticket}")

    return exists

# ตัวอย่างการใช้งาน:
if await ticket_exists(account, 123456):
    print("คำสั่ง/position ยังเปิดอยู่")
```

### 3) ติดตามการเปลี่ยนแปลงของ Ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """ติดตามการเปลี่ยนแปลงของ ticket ID"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Ticket ใหม่: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket ที่ปิดแล้ว: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ตัวอย่างการใช้งาน:
# await monitor_tickets(account, interval=5.0)
```

### 4) รวม Ticket ทั้งหมดไว้ด้วยกัน

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """รวม ticket ของ order และ position ทั้งหมด"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Ticket ทั้งหมด: {len(all_tickets)} รายการ")
    return all_tickets

# ตัวอย่างการใช้งาน:
tickets = await get_all_tickets(account)
print(f"Ticket ทั้งหมด: {tickets}")
```

### 5) เปรียบเทียบกับภาพรวมครั้งก่อน

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """เปรียบเทียบ ticket ปัจจุบันกับภาพรวมครั้งก่อน"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] order ใหม่: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] คำสั่งที่ปิดแล้ว: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Position ใหม่: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Position ที่ปิดแล้ว: {result['closed_positions']}")

    return result

# ตัวอย่างการใช้งาน:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## รูปแบบการใช้งานทั่วไป

### ตรวจจำนวนอย่างรวดเร็ว

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """นับจำนวน order และ position"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### การดำเนินการกับชุด Ticket

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """แปลง ticket ID เป็น set เพื่อให้ง่ายต่อการเปรียบเทียบ"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 ดูเพิ่มเติม

* [opened_orders](./opened_orders.md) - ดูรายละเอียดทั้งหมดของคำสั่งและ position
* [positions_total](./positions_total.md) - ดูเฉพาะจำนวน (ใช้ข้อมูลน้อยกว่า)
* [positions_history](./positions_history.md) - ดึงประวัติ position ที่ปิดแล้ว
