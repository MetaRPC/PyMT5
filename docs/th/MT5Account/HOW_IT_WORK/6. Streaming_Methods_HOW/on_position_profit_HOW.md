## on_position_profit — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด streaming ระดับ low-level `on_position_profit()` เพื่อ **ตอบสนองต่อการเปลี่ยนแปลงกำไรของ Position ที่เปิดอยู่แบบเรียลไทม์** และดำเนินการเทรดอัตโนมัติเมื่อเป็นไปตามเงื่อนไขที่กำหนด

ตัวอย่างนี้ใช้เงื่อนไข take-profit ที่กำหนดในโค้ด:

> หากกำไรของ Position ถึงค่าที่กำหนด ระบบจะปิด Position โดยอัตโนมัติ

ข้อควรทราบ: นี่ **ไม่ใช่ TP ที่ตั้งไว้บน server** แต่เป็น ตรรกะของผู้ใช้ที่ทำงานจาก update stream

---

## ลายเซ็นเมธอด

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และ streaming (`async for`)
* ทำงานต่อเนื่อง ไม่ใช่ call เพียงครั้งเดียว
* ส่งกลับ **update** ไม่ใช่ snapshot สถานะทั้งหมด
* ไม่ตัดสินใจเรื่องการเทรด

---

## 🧩 ตัวอย่างโค้ด — ทำ Take-profit อัตโนมัติเมื่อถึงเป้ากำไร

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] ปิด Position #{pos.ticket} แล้ว")
            else:
                print(f"[FAILED] รหัส: {result.returned_code}")
                print(f"คำอธิบาย: {result.returned_code_description}")
```

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ สมัครรับ Stream อัปเดตกำไร

```python
async for update in account.on_position_profit(...):
```

ในขั้นตอนนี้:

* เริ่ม subscription เพื่อรับ update กำไร
* server ส่งข้อมูลเป็นระยะ
* loop ทำงานต่อจนกว่าจะสั่งหยุดอย่างชัดเจน

นี่คือ **stream** ไม่ใช่ request ทั่วไป

---

### 2️⃣ ช่วงเวลา Update

```python
interval_ms=500
```

พารามิเตอร์นี้กำหนด:

* ความถี่ polling ของ server
* ความสมดุลระหว่างความใหม่ของข้อมูลกับภาระการทำงาน

เมธอดนี้ไม่ได้ทำงาน "ตามเหตุการณ์ตลาด" แต่ทำงานตามช่วงเวลาที่กำหนด

---

### 3️⃣ กรอง Update ที่ไม่มีข้อมูล

```python
ignore_empty=True
```

เมื่อเปิดใช้งาน:

* ข้าม frame ที่ไม่มีการเปลี่ยนแปลง
* โค้ดของผู้ใช้จะได้รับเฉพาะ event ที่มีความหมาย

ช่วยให้ประมวลผลได้ง่ายขึ้นและลดข้อมูลรบกวน

---

### 4️⃣ ทำงานเฉพาะกับ Position ที่เปลี่ยนแปลง

```python
for pos in update.updated_positions:
```

ข้อควรทราบ:

* แต่ละ update ไม่ได้มี Position ทั้งหมด
* มีเฉพาะ Position ที่กำไรเปลี่ยนแปลง
* นี่เป็นรูปแบบ event-driven ทั่วไป

---

### 5️⃣ ตรวจสอบเงื่อนไขของผู้ใช้

```python
if pos.profit >= target_profit:
```

ส่วนนี้จะทำงานตาม **ตรรกะทางธุรกิจของผู้ใช้**:

* API ไม่ทราบว่าเป้ากำไรคือเท่าใด
* API ไม่เปรียบเทียบค่า
* API รายงานเฉพาะข้อมูลที่เกิดขึ้น

---

### 6️⃣ เริ่มดำเนินการเทรด

```python
result = await account.order_close(close_req)
```

เมื่อเป็นไปตามเงื่อนไข:

* ส่งคำสั่งปิด Position
* สถานะบัญชีอาจเปลี่ยนแปลง
* ดำเนินการเทรดจริง

---

### 7️⃣ ตรวจสอบผลการปิด Position

```python
if result.returned_code == 10009:
```

แม้จะปิดโดยอัตโนมัติ:

* ก็ไม่ได้ถือว่าสำเร็จโดยอัตโนมัติ
* ต้องตรวจสอบผลลัพธ์ (code 10009 = ดำเนินการสำเร็จ)
* server อาจปฏิเสธคำสั่ง

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`on_position_profit()`**:

* ส่ง stream update กำไร
* ไม่ตัดสินใจ
* ไม่ปิด Position

**`order_close()`**:

* ดำเนินการเทรด
* พยายามปิด Position
* ส่งกลับผลลัพธ์

**โค้ดของผู้ใช้**:

* กำหนดเป้ากำไร
* ตัดสินใจว่าจะปิด Position หรือไม่
* เชื่อมโยง event กับการดำเนินการ

---

## รูปแบบสถาปัตยกรรม

ตัวอย่างนี้แสดงรูปแบบพื้นฐาน:

> **stream → เงื่อนไข → การดำเนินการ**

หรือหากอธิบายตาม Strategy การเทรด:

> **สังเกตการณ์ → trigger → ดำเนินการ**

---

## สรุป

เมธอด `on_position_profit()` ออกแบบมาสำหรับ **ควบคุมสถานะ Position โดยตอบสนองต่อการเปลี่ยนแปลง**

เมธอดนี้ช่วยให้สร้าง Strategy การจัดการตามต้องการได้ เช่น:

* take-profit
* ตรรกะสำหรับ trailing
* การออกจากตลาดตามระดับความเสี่ยง

โดยเมธอดยังคงทำหน้าที่เป็นแหล่งข้อมูลระดับ low-level เท่านั้น ไม่ได้เป็นกลไกตัดสินใจ
