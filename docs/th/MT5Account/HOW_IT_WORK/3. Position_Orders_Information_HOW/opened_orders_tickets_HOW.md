## opened_orders_tickets — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `opened_orders_tickets()` เพื่อติดตาม **การเปลี่ยนแปลงสถานะบัญชีผ่านตัวระบุ (Ticket ID)**

เมธอดนี้ออกแบบมาสำหรับ **ติดตามการเปลี่ยนแปลงโดยใช้ข้อมูลน้อย** ต่างจาก `opened_orders()` ที่ส่งกลับรายละเอียด:

* มี Order หรือ Position ใหม่
* มีการปิดรายการที่เปิดอยู่

เหมาะอย่างยิ่งสำหรับการติดตามเบื้องหลังและตรรกะที่ตอบสนองต่อเหตุการณ์

---

## ลายเซ็นเมธอด

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* ไม่รับพารามิเตอร์สำหรับกรองข้อมูล
* ส่งกลับเฉพาะตัวระบุ (Ticket)
* ไม่มีรายละเอียดของ Order หรือ Position

---

## 🧩 ตัวอย่างโค้ด — ติดตามการเปลี่ยนแปลงด้วย Ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] พบ Ticket ใหม่: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket ถูกปิดแล้ว: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

ตัวอย่างนี้สร้าง loop สำหรับติดตามการเปลี่ยนแปลงสถานะการเทรดอย่างง่าย

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ เก็บสถานะก่อนหน้า

```python
previous_tickets = set()
```

* ใช้ `set` เพื่อเปรียบเทียบได้รวดเร็ว
* เก็บ Ticket จากรอบก่อนหน้า

---

### 2️⃣ ดึงรายการ Ticket ปัจจุบัน

```python
data = await account.opened_orders_tickets()
```

ในขั้นตอนนี้:

* เรียก asynchronous call หนึ่งครั้ง
* server ส่งข้อมูลต่อไปนี้กลับมา:

  * `opened_orders_tickets`
  * `opened_position_tickets`

ทั้งสองรายการเป็นชุดตัวระบุตัวเลขที่แยกจากกัน

---

### 3️⃣ รวม Order และ Position

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

ในส่วนนี้:

* รวมรายการเข้าด้วยกัน
* แปลงเป็น `set`
* สร้างสถานะ Ticket ปัจจุบันของบัญชี

---

### 4️⃣ เปรียบเทียบสถานะ

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

ใช้การทำงานมาตรฐานของ set:

* `new` — Ticket ที่เพิ่มเข้ามาตั้งแต่การตรวจรอบก่อน
* `closed` — Ticket ที่หายไปจากรายการ

---

### 5️⃣ ตอบสนองต่อการเปลี่ยนแปลง

```python
for ticket in new:
    print(f"[+] พบ Ticket ใหม่: #{ticket}")
```

โค้ดของผู้ใช้:

* กำหนดวิธีตอบสนองเอง
* บันทึก log, อัปเดต UI หรือเรียกใช้ตรรกะได้

เมธอด API ไม่ได้ตีความการเปลี่ยนแปลง

---

### 6️⃣ อัปเดตสถานะ

```python
previous_tickets = current_tickets
```

บันทึกสถานะปัจจุบันไว้ใช้ใน loop รอบถัดไป

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`opened_orders_tickets()`**:

* ส่งกลับเฉพาะตัวระบุ Order และ Position
* ไม่มีข้อมูลราคา ปริมาณ หรือกำไร
* ไม่ติดตามการเปลี่ยนแปลงตามเวลา

**`monitor_tickets()`**:

* ทำงานใน polling loop
* เปรียบเทียบสถานะ
* ระบุว่ามีรายการใดเพิ่มเข้ามาหรือหายไป
* ตัดสินใจ

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบ **การติดตามสถานะแบบใช้ข้อมูลน้อย**:

> **ดึงตัวระบุ → เปรียบเทียบสถานะ → ตอบสนองต่อการเปลี่ยนแปลง**

เมธอด `opened_orders_tickets()` ให้ข้อมูลเท่าที่จำเป็นสำหรับติดตามการเปลี่ยนแปลง ส่วนตรรกะสำหรับติดตามและตีความทั้งหมดอยู่ในโค้ดของผู้ใช้
