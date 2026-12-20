## on_trade_transaction — วิธีการทำงาน

---

## 📌 ภาพรวม

`on_trade_transaction()` เป็น streaming method ระดับ low-level สำหรับรับ **ธุรกรรมการซื้อขายแต่ละรายการ** แบบเรียลไทม์

แต่ละ transaction แสดงการกระทำหรือการเปลี่ยนสถานะเฉพาะหนึ่งอย่าง เช่น:

* มี order เข้ามา
* สถานะของ order เปลี่ยน
* มีการ execute
* ปิดรายการ

เมธอดนี้ออกแบบมาสำหรับ **การตรวจสอบย้อนหลัง การ debug และการสร้างประวัติเหตุการณ์ให้ครบถ้วน** ซึ่งต่างจาก stream การซื้อขายแบบรวม

ในตัวอย่างนี้ใช้ `on_trade_transaction()` เพื่อติดตาม **ลำดับสถานะตลอดอายุของ order** โดยบันทึกสถานะทั้งหมดแยกตาม `order_ticket`

---

## รูปแบบเมธอด

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

คุณสมบัติหลัก:

* เป็น stream แบบ asynchronous (`async for`)
* ส่งคืน transaction การซื้อขายทีละรายการ
* ไม่รวมเหตุการณ์หลายรายการเข้าด้วยกัน
* ไม่เก็บประวัติไว้ให้
* เหมาะกับการวิเคราะห์กระบวนการซื้อขายอย่างละเอียด

---

## 🧩 ตัวอย่างโค้ด — ตัวติดตามลำดับสถานะของ order

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> รายการสถานะ

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] คำสั่ง #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. สถานะ: {state['state']}, "
                          f"ประเภท: {state['type']}, "
                          f"ราคา: {state['price']}")

    except KeyboardInterrupt:
        print("\nกำลังหยุดตัวติดตามลำดับสถานะ...")
        print(f"\nติดตาม order แล้ว {len(order_states)} รายการ")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ สมัครรับ stream ของ trade transaction

```python
async for tx_data in account.on_trade_transaction():
```

คำสั่งนี้จะสมัครรับ stream การซื้อขายระดับ low-level:

* server ส่ง transaction การซื้อขายแต่ละรายการ
* เหตุการณ์จะมาถึงทันทีที่เกิดขึ้น
* stream ไม่รวมเหตุการณ์และไม่กรองข้อมูล

การวน loop แต่ละรอบจึงเป็น **เหตุการณ์หนึ่งรายการ**

---

### 2️⃣ ดึงข้อมูล transaction

```python
tx = tx_data.trade_transaction
```

`trade_transaction` อธิบายการกระทำในการซื้อขายหนึ่งรายการ และมีข้อมูลต่อไปนี้:

* ตัวระบุ order (`order_ticket`)
* สถานะปัจจุบันของ order (`order_state`)
* ประเภทการดำเนินการ
* ราคาและ volume

นี่คือหน่วยข้อมูลที่เล็กที่สุดของประวัติการซื้อขาย

---

### 3️⃣ กรอง transaction ที่เกี่ยวข้องกับ order

```python
if tx.order_ticket > 0:
```

transaction การซื้อขายบางรายการไม่ได้เกี่ยวข้องกับ order

การกรองช่วยให้:

* ตัดเหตุการณ์ของระบบและเหตุการณ์ที่ไม่เกี่ยวข้องออก
* มุ่งติดตามลำดับสถานะของ order
* ไม่ปะปนข้อมูลของรายการซื้อขายคนละประเภท

---

### 4️⃣ เตรียมประวัติของ order

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

เมื่อพบ `order_ticket` เป็นครั้งแรก:

* สร้างระเบียนใหม่
* เริ่มเก็บประวัติสถานะ
* เพิ่มเหตุการณ์ถัดไปตามลำดับที่ได้รับ

---

### 5️⃣ บันทึกสถานะของ order

```python
order_states[tx.order_ticket].append({...})
```

บันทึก transaction แต่ละรายการเป็นหนึ่งขั้นของลำดับสถานะ โดยเก็บ:

* สถานะของ order
* ประเภทการดำเนินการ
* พารามิเตอร์ของ deal

เมธอด `on_trade_transaction()` ไม่ได้เก็บประวัติให้ ผู้ใช้ต้องจัดการส่วนนี้เอง

---

### 6️⃣ สร้างลำดับสถานะย้อนหลัง

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

เมื่อมีเหตุการณ์ใหม่ โค้ดจะแสดงประวัติของ order ทั้งหมด:

* มองเห็นลำดับการเปลี่ยนสถานะ
* ช่วยวิเคราะห์พฤติกรรมของ order
* ใช้ตรวจสอบปัญหาและ audit ได้

นี่เป็นเทคนิคสำหรับการวินิจฉัย ไม่ใช่รูปแบบที่จำเป็นต้องใช้เสมอ

---

### 7️⃣ การหยุด stream

ในตัวอย่างนี้ stream ทำงานต่อเนื่องไม่มีกำหนด:

* ผู้ใช้หยุดเอง (`Ctrl+C`)
* มีการดักจับ `KeyboardInterrupt`
* ปิดการเชื่อมต่ออย่างถูกต้อง

---

## ขอบเขตความรับผิดชอบ

**`on_trade_transaction()`**:

* ส่ง transaction การซื้อขายทีละรายการ
* แสดงแต่ละขั้นของกระบวนการซื้อขาย
* ไม่รวมเหตุการณ์และไม่ตีความข้อมูล
* ไม่เก็บประวัติ

**โค้ดฝั่งผู้ใช้**:

* จัดกลุ่ม transaction
* สร้างลำดับสถานะของรายการซื้อขาย
* ตรวจสอบย้อนหลังและวิเคราะห์ข้อมูล
* สร้างเครื่องมือสำหรับวินิจฉัยปัญหา

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบ event sourcing ในระดับ transaction:

**สมัครรับ → รับเหตุการณ์ทีละรายการ → จัดกลุ่มตามรายการ → สร้างลำดับสถานะย้อนหลัง**

ประเด็นสำคัญ:

* `on_trade_transaction()` ส่งเหตุการณ์การซื้อขายทีละรายการ ไม่ใช่สถานะที่รวมไว้แล้ว
* แต่ละเหตุการณ์แทนขั้นตอนหนึ่งของกระบวนการซื้อขาย
* โค้ดฝั่งผู้ใช้รับผิดชอบ:
  * จัดกลุ่มเหตุการณ์ (ตาม `order_ticket`)
  * รักษาลำดับของเหตุการณ์
  * ตีความข้อมูลเพื่อสร้างภาพรวมระดับสูงขึ้น (ลำดับสถานะของ order)

API ทำหน้าที่เป็นแหล่งข้อมูลเหตุการณ์เท่านั้น ส่วนการตีความ การสร้างประวัติ และการวิเคราะห์เป็นหน้าที่ของโค้ดฝั่งผู้ใช้ทั้งหมด
