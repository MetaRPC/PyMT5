## opened_orders — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `opened_orders()` เพื่อดึง **snapshot สถานะบัญชีเทรดปัจจุบัน** ซึ่งประกอบด้วย:

* รายการ Pending Order
* รายการ Position ที่เปิดอยู่

ใช้เมธอดนี้เพื่อติดตามบัญชี แสดงสถานะการเทรด และนำข้อมูลไปใช้ตัดสินใจในขั้นตอนถัดไป

---

## ลายเซ็นเมธอด

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* `sort_mode` มีผล **เฉพาะลำดับของ Pending Order**
* Position จะส่งกลับมาโดยไม่เรียงลำดับ
* เมธอดส่งกลับ object ที่รวมสถานะไว้หนึ่งชุด

---

## 🧩 ตัวอย่างโค้ด — ดึง Order และ Position ที่เปิดอยู่

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"คำสั่ง pending: {len(data.opened_orders)}")
print(f"Position ที่เปิดอยู่: {len(data.position_infos)}")

# แสดง Position
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# แสดง คำสั่ง
for order in data.opened_orders:
    print(
        f"คำสั่ง #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

ตัวอย่างนี้แสดงการใช้ผลลัพธ์โดยไม่กรองหรือแปลงข้อมูลเพิ่มเติม

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ เรียกใช้เมธอด opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

ในขั้นตอนนี้:

* ส่ง asynchronous request หนึ่งครั้ง
* server สร้างสถานะการเทรดปัจจุบันของบัญชี
* ส่งข้อมูลกลับมาเป็น object เดียว

object นี้เป็น **snapshot ของสถานะ ณ ช่วงเวลาหนึ่ง**

---

### 2️⃣ โครงสร้างผลลัพธ์

response ประกอบด้วยรายการสองชุดที่แยกจากกัน:

```python
data.opened_orders     # คำสั่ง pending
data.position_infos    # Position ที่เปิดอยู่
```

ข้อมูลทั้งสองประเภทนี้แตกต่างกันโดยพื้นฐาน:

* Position — ออร์เดอร์ที่เปิดแล้ว
* Order — คำสั่งที่รอการดำเนินการ

ส่งกลับมาพร้อมกันเพราะทั้งสองรายการสะท้อนสถานะบัญชีเดียวกัน

---

### 3️⃣ นับ Order และ Position

```python
len(data.opened_orders)
len(data.position_infos)
```

ในส่วนนี้:

* server สร้างรายการทั้งสองไว้แล้ว
* client เพียงนับจำนวนรายการ

เมธอดไม่ได้กรองหรือซ่อนข้อมูล

---

### 4️⃣ วนดู Position ที่เปิดอยู่

```python
for pos in data.position_infos:
```

แต่ละรายการใน positions มี field หลายค่า เช่น:

* `ticket` — ตัวระบุ Position
* `symbol` — สินทรัพย์ที่เทรด
* `volume` — ปริมาณของ Position
* `price_open` — ราคาเปิด
* `profit` — กำไรหรือขาดทุนปัจจุบัน

โค้ดของผู้ใช้:

* เลือก field ที่ต้องการ
* จัดรูปแบบผลลัพธ์
* กำหนดว่าข้อมูลใดสำคัญ

---

### 5️⃣ วนดู Pending Order

```python
for order in data.opened_orders:
```

Pending Order:

* ไม่มีค่ากำไรปัจจุบัน
* ใช้ `volume_initial` แทน `volume`
* แยกจาก Position

นี่แสดงให้เห็นว่าเหตุใดเมธอดจึงส่งกลับรายการสองชุดที่แตกต่างกัน

---

### 6️⃣ บทบาทของพารามิเตอร์ sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

ข้อควรทราบ:

* การเรียงลำดับมีผล **เฉพาะ Pending Order**
* ไม่มีการเรียงลำดับ Position
* server เป็นผู้เรียงลำดับ

client ได้รับรายการ Order ที่เรียงไว้แล้ว

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`opened_orders()`**:

* ส่งกลับสถานะปัจจุบันของ Order และ Position
* รวมข้อมูลที่ฝั่ง server
* ไม่กรองหรือวิเคราะห์ข้อมูล
* ไม่ตัดสินใจเรื่องการเทรด

**โค้ดของผู้ใช้**:

* เลือกว่าจะใช้ field ใด
* กำหนดวิธีแสดงข้อมูล
* กำหนดว่าจะดำเนินการอะไรต่อ

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบพื้นฐานของการใช้เมธอด low-level ที่รวมข้อมูล:

> **ดึง snapshot สถานะ → อ่านข้อมูล → ตัดสินใจ**

เมธอด `opened_orders()` ให้สถานะการเทรดปัจจุบัน ส่วนตรรกะสำหรับวิเคราะห์และดำเนินการต่ออยู่ในโค้ดของผู้ใช้ทั้งหมด
