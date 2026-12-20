## on_trade — วิธีการทำงาน

---

## 📌 ภาพรวม

`on_trade()` เป็น streaming method ระดับ low-level สำหรับสมัครรับ **เหตุการณ์การซื้อขายทั้งหมดของบัญชี** แบบเรียลไทม์

เมธอดนี้ให้ stream รวมของการเปลี่ยนแปลงที่เกี่ยวข้องกับ:

* positions
* orders
* deals

เมธอดนี้ไม่ได้แยกเหตุการณ์ออกเป็น stream หลายชุด และไม่ได้ประมวลผลตรรกะทางธุรกิจ หน้าที่ของมันมีเพียง **บันทึกว่ามีการเปลี่ยนแปลงสถานะการซื้อขายเกิดขึ้น** ส่วนการตีความและการตอบสนองเป็นหน้าที่ของโค้ดฝั่งผู้ใช้ทั้งหมด

ในตัวอย่างนี้ใช้ `on_trade()` เป็น **ตัวบันทึกเหตุการณ์การซื้อขายแบบรวม** เพื่อติดตามและแสดงเหตุการณ์การซื้อขายทุกประเภท

---

## รูปแบบเมธอด

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

คุณสมบัติหลัก:

* เป็น streaming method แบบ asynchronous (`async for`)
* ส่งคืน stream ของเหตุการณ์การซื้อขายในบัญชี
* รวมข้อมูล positions, orders และ deals
* ไม่มี timeout ในตัว
* หยุดได้ด้วย `cancellation_event` หรือการขัดจังหวะจากภายนอก

---

## 🧩 ตัวอย่างโค้ด — ตัวบันทึกเหตุการณ์การซื้อขาย

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | ดัชนี: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | ดัชนี: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | ดัชนี: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | ดัชนี: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | ดัชนี: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | ดัชนี: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- บันทึกเหตุการณ์แล้วทั้งหมด: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nกำลังหยุดตัวบันทึก จำนวนเหตุการณ์ทั้งหมด: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ สมัครรับเหตุการณ์การซื้อขาย

```python
async for trade_data in account.on_trade():
```

คำสั่งนี้จะสมัครรับ stream การเปลี่ยนแปลงการซื้อขาย:

* server ส่งการอัปเดตเมื่อเกิดเหตุการณ์การซื้อขายใด ๆ
* stream ทำงานต่อเนื่อง
* ในแต่ละรอบจะได้รับ **ชุดการเปลี่ยนแปลง** ไม่ใช่เหตุการณ์เดียว

---

### 2️⃣ คอนเทนเนอร์เหตุการณ์ `event_data`

```python
event = trade_data.event_data
```

`event_data` มีรายการการเปลี่ยนแปลงที่จัดกลุ่มตามประเภท:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

แต่ละรายการอาจว่างเปล่าหรือมีหลายรายการก็ได้

---

### 3️⃣ ประมวลผลเหตุการณ์ในรูปแบบรายการ

```python
for pos in event.new_positions:
```

การอัปเดตการซื้อขายหนึ่งครั้งอาจมี **หลายเหตุการณ์ประเภทเดียวกัน**

ดังนั้น:

* ให้ประมวลผลผ่าน loop เสมอ
* อย่าสมมติว่าการอัปเดตแต่ละครั้งมีอ็อบเจ็กต์เพียงรายการเดียว
* โค้ดจึงรองรับช่วงที่มีกิจกรรมการซื้อขายหนาแน่นได้

---

### 4️⃣ บันทึกข้อมูลของเหตุการณ์

สำหรับแต่ละเหตุการณ์ที่ตรวจพบ:

* บันทึกเวลาตามเครื่องฝั่งผู้ใช้
* เพิ่มตัวนับเหตุการณ์
* แสดงประเภทเหตุการณ์และดัชนีของรายการ

ตัวอย่าง log:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ ตัวนับเหตุการณ์

```python
event_count += 1
```

ตัวนับนี้ใช้สำหรับ:

* ติดตามกิจกรรมของ stream
* ตรวจสอบสถิติขณะ debug
* แสดงสถานะของตัวบันทึกเป็นระยะ

```python
if event_count % 10 == 0:
```

ระบบจะแสดงสรุประหว่างทางทุก ๆ 10 เหตุการณ์

---

### 6️⃣ การหยุด stream

ในตัวอย่างนี้ถือว่า stream ทำงานไม่สิ้นสุด:

* ผู้ใช้หยุดเอง (`Ctrl+C`)
* มีการดักจับ `KeyboardInterrupt` ไว้โดยตรง
* ปิดการเชื่อมต่ออย่างถูกต้อง

---

## ขอบเขตความรับผิดชอบ

**`on_trade()`**:

* ส่งเหตุการณ์การซื้อขาย
* รวมข้อมูล positions, orders และ deals
* ไม่ตีความการเปลี่ยนแปลง
* ไม่ตัดสินใจซื้อขาย

**โค้ดฝั่งผู้ใช้**:

* เลือกเหตุการณ์ที่จะประมวลผล
* กำหนดตรรกะสำหรับตอบสนองหรือบันทึกข้อมูล
* จัดการระยะเวลาการทำงานของ stream

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบการรับ stream ของเหตุการณ์การซื้อขายแบบรวม:

**สมัครรับ → รับเหตุการณ์การซื้อขาย → จัดประเภท → ประมวลผลแต่ละหมวด**

ประเด็นสำคัญ:

* `on_trade()` ส่ง stream รวมของกิจกรรมการซื้อขายทั้งหมด (positions, orders และ deals)
* การอัปเดตแต่ละครั้งอาจมีเหตุการณ์หลายประเภทพร้อมกัน
* โค้ดฝั่งผู้ใช้รับผิดชอบ:
  * วนอ่านรายการเหตุการณ์ (`new_positions`, `disappeared_positions` และรายการอื่น ๆ)
  * จัดประเภทเหตุการณ์
  * กำหนดตรรกะทางธุรกิจ สำหรับแต่ละประเภท
  * บันทึกหรือตอบสนองต่อการเปลี่ยนแปลง

API ทำหน้าที่เป็นแหล่งข้อมูลเหตุการณ์การซื้อขายแบบรวม โดยรวม positions, orders และ deals ไว้ใน stream เดียว ส่วนการจัดการเหตุการณ์และตรรกะทางธุรกิจทั้งหมดเป็นหน้าที่ของโค้ดฝั่งผู้ใช้
