## order_modify — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด low-level `order_modify()` เพื่อ **แก้ไขพารามิเตอร์ของ Order ที่มีอยู่แล้ว** โดยเฉพาะการ **เปลี่ยนราคา entry ของ Pending Order**

สิ่งสำคัญที่ควรเข้าใจ:

* มี Order นี้อยู่แล้ว
* Order มี `ticket`
* เมธอดนี้ **ไม่สร้าง Order ใหม่**
* เมธอดนี้ **ไม่เปิด Position**

ใช้เมธอดนี้เมื่อต้องการปรับ Order ที่ส่งไปก่อนหน้าให้สอดคล้องกับสภาวะตลาดปัจจุบัน

---

## ลายเซ็นเมธอด

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous
* ดำเนินการเทรดจริง
* ทำงานกับ Order ที่มีอยู่โดยใช้ `ticket`
* แก้ไข **เฉพาะพารามิเตอร์ที่ระบุไว้อย่างชัดเจน**

---

## 🧩 ตัวอย่างโค้ด — แก้ไขราคา Pending Order

```python
# ดึงราคาปัจจุบันของสินทรัพย์
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# คำนวณราคาใหม่ (ต่ำกว่าราคาตลาด 15 pip)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# สร้าง request สำหรับแก้ไข คำสั่ง
request = OrderModifyRequest(
    ticket=789012,      # ticket ของ คำสั่ง pending ที่มีอยู่
    stop_loss=0,        # ไม่เปลี่ยน SL
    take_profit=0,      # ไม่เปลี่ยน TP
    price=new_price     # ราคา Entry ใหม่
)

result = await account.order_modify(request)
```

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ดึงราคาตลาดปัจจุบัน

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

ในขั้นตอนนี้:

* request Tick ล่าสุดของ Symbol
* ใช้ราคา Bid ปัจจุบัน
* API ส่งกลับเฉพาะข้อมูลตลาด ไม่มี ตรรกะการเทรด

ใช้ราคานี้เป็นฐานในการคำนวณราคา Order ใหม่

---

### 2️⃣ คำนวณราคาใหม่ของ Pending Order

```python
new_price = current_bid - (15 * pip_size)
```

ส่วนนี้เป็น ตรรกะการเทรดของผู้ใช้:

* เลื่อน Order ลงไปต่ำกว่าราคาปัจจุบัน
* เป็นสถานการณ์ทั่วไปสำหรับ BUY LIMIT
* Strategy กำหนดระยะเลื่อน (15 pip)

API ไม่มีส่วนในขั้นตอนนี้

---

### 3️⃣ สร้าง OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

ประเด็นสำคัญ:

* `ticket` — ตัวระบุ Order ที่กำลังแก้ไข
* **เปลี่ยนเฉพาะพารามิเตอร์ `price` เท่านั้น**
* ระบุอย่างชัดเจนว่าพารามิเตอร์ SL และ TP ไม่มีการเปลี่ยนแปลง

เมธอด `order_modify()` ไม่ตั้งสมมติฐานเอง และไม่เปลี่ยนพารามิเตอร์ที่ไม่ได้ส่งไป

---

### 4️⃣ ส่งคำสั่งแก้ไข

```python
result = await account.order_modify(request)
```

ในขั้นตอนนี้:

* ส่งคำสั่งเทรดไปยัง server
* server ตรวจสอบว่าราคาใหม่ถูกต้องหรือไม่
* คำนึงถึงข้อจำกัดของ Broker และกฎการเทรด

Order จะถูกแก้ไขหรือการดำเนินการจะถูกปฏิเสธ

---

### 5️⃣ ผลการดำเนินการ

response ประกอบด้วย:

* code ผลการดำเนินการ
* คำอธิบายผลลัพธ์
* ข้อมูล Order ที่อัปเดตแล้ว

โค้ดของผู้ใช้ **ต้องตรวจสอบผลลัพธ์**

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`order_modify()`**:

* รับ request สำหรับแก้ไข Order
* พยายามใช้การเปลี่ยนแปลงที่ server
* ส่งกลับผลลัพธ์ทางเทคนิค
* ไม่คำนวณ ตรรกะการเทรด

**โค้ดของผู้ใช้**:

* ตัดสินใจว่าจะเปลี่ยน Order เมื่อใดและเพราะเหตุใด
* คำนวณราคาใหม่
* เลือกพารามิเตอร์ที่จะแก้ไข
* วิเคราะห์ผลการดำเนินการ

---

## สรุป

เมธอด `order_modify()` ใช้สำหรับ **แก้ไขพารามิเตอร์ของ Order ที่มีอยู่ให้ตรงตามต้องการ**

รูปแบบการใช้ที่ถูกต้อง:

> **ดึงข้อมูลตลาด → คำนวณพารามิเตอร์ใหม่ → ส่งคำสั่งแก้ไข → ตรวจสอบผลลัพธ์**

เมธอดนี้เป็นเครื่องมือสำคัญสำหรับจัดการ Pending Order แบบไดนามิกใน กลยุทธ์เทรดอัตโนมัติ
