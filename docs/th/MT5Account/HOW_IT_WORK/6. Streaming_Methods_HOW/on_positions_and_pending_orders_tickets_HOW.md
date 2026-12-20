## on_positions_and_pending_orders_tickets — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดง **สถานการณ์ใช้งานแบบครบวงจร** ของเมธอด streaming ระดับ low-level `on_positions_and_pending_orders_tickets()` เพื่อติดตามการเปลี่ยนแปลงสถานะการเทรดของบัญชี และแปลงการเปลี่ยนแปลงเหล่านั้นเป็น event ที่ผู้ใช้กำหนด

แนวคิดหลักของตัวอย่างนี้:

> server **ไม่ได้แจ้งว่าเกิดเหตุการณ์อะไรขึ้นโดยตรง** แต่ส่งกลับเฉพาะสถานะปัจจุบัน
> การตีความทั้งหมดทำในฝั่ง client

---

## ลายเซ็นเมธอด

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 ตัวอย่างโค้ด — บันทึกการเปลี่ยนแปลง Ticket ลงไฟล์

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 คำอธิบายทีละขั้นตอนโดยละเอียด

---

### 1️⃣ เริ่มต้น state ของผู้ใช้

```python
prev_positions = set()
prev_orders = set()
```

โค้ดของผู้ใช้สร้าง **state ในเครื่อง** ไว้ล่วงหน้าเพื่อใช้เปรียบเทียบ

เมธอด API **ไม่เก็บประวัติ** และไม่ทราบข้อมูลจาก call ก่อนหน้า

---

### 2️⃣ เปิดไฟล์ Log

```python
with open('ticket_changes.log', 'w') as logfile:
```

ส่วนนี้เป็นความรับผิดชอบของผู้ใช้ทั้งหมด:

* รูปแบบไฟล์
* วิธีจัดเก็บ
* เงื่อนไขการเขียนข้อมูล

API ไม่มีส่วนในขั้นตอนนี้

---

### 3️⃣ สมัครรับ Update จาก Stream

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

ในขั้นตอนนี้:

* เริ่ม stream ที่ทำงานต่อเนื่อง
* server ส่ง **snapshot ทั้งหมด** มาเป็นระยะ
* loop ทำงานต่อจนกว่าจะยกเลิก

---

### 4️⃣ รับ Snapshot ปัจจุบัน

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

แต่ละ update ประกอบด้วย:

* รายการ Ticket ID ของ Position ทั้งหมด
* รายการ Ticket ID ของ Pending Order ทั้งหมด

ข้อมูลนี้คือ **state** ไม่ใช่ event

---

### 5️⃣ ใช้ตรรกะฝั่งผู้ใช้เปรียบเทียบความเปลี่ยนแปลง

```python
current_positions - prev_positions
prev_positions - current_positions
```

ขั้นตอนสำคัญที่ผู้ใช้ต้องทำอยู่ตรงนี้:

* ระบุว่ามีรายการใดเพิ่มเข้ามา
* ระบุว่ามีรายการใดหายไป

API **ตั้งใจ** ไม่ทำขั้นตอนนี้แทนผู้ใช้

---

### 6️⃣ ตีความความเปลี่ยนแปลงเป็น Event

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

ในขั้นตอนนี้ ผู้ใช้จะ:

* กำหนดความหมายให้กับการเปลี่ยนแปลง
* กำหนดประเภท event เอง
* ตัดสินใจว่าข้อมูลใดสำคัญ

---

### 7️⃣ บันทึกผลลัพธ์

```python
logfile.write(...)
logfile.flush()
```

ผลจากการประมวลผล:

* ถูกบันทึกไว้
* ส่งต่อไปใช้ในขั้นตอนถัดไปได้
* ใช้ตรวจสอบย้อนหลังได้

---

### 8️⃣ อัปเดต State ตั้งต้น

```python
prev_positions = current_positions
prev_orders = current_orders
```

ขั้นตอนนี้ปิดรอบการประมวลผลและเตรียมโค้ดให้พร้อมรับ snapshot ถัดไป

---

## บทบาทของเมธอดระดับ low-level

**`on_positions_and_pending_orders_tickets()`**:

* ส่งกลับ state ปัจจุบันของ Ticket ID
* ไม่วิเคราะห์การเปลี่ยนแปลง
* ไม่จัดประเภท event

**ตรรกะของผู้ใช้**:

* เก็บ state
* คำนวณความเปลี่ยนแปลง
* ตีความ event
* ตัดสินใจว่าจะดำเนินการอย่างไรกับ event

---

## สรุป

เมธอดนี้เป็นพื้นฐานสำหรับสร้าง **ตรรกะที่ทำงานตาม state** เช่น:

* ระบบบันทึก Log
* การตรวจสอบย้อนหลัง
* การแจ้งเตือน
* การ synchronize กับระบบภายนอก

เมธอดนี้คงการทำงานไว้ในระดับ low-level โดยตั้งใจ และให้ผู้ใช้เป็นผู้กำหนดความหมายทั้งหมด
