## market_book_release — วิธีทำงาน

---

## 📌 ภาพรวม

เมธอด `market_book_release()` ใช้สำหรับ **สั่งยุติการทำงานกับ Depth of Market (DOM) ของ Symbol อย่างชัดเจน**

เมธอดนี้ไม่ได้ใช้ดึงข้อมูลหรือวิเคราะห์ตลาด แต่ใช้ **จัดการวงจรการใช้งานของ DOM ในฐานะ resource ให้ถูกต้อง**

เมื่อทำงานกับ Order Book เสร็จแล้ว ต้องเรียกเมธอดนี้ **ทุกครั้ง**

---

## เหตุใดจึงมี market_book_release

DOM **ไม่ใช่ request ที่ทำครั้งเดียวแล้วจบ** แต่เป็น resource ที่ทำงานอยู่:

* เปิดด้วยการเรียก `market_book_add()`
* server และ terminal ดูแลสถานะไว้
* ใช้ resource
* ทำงานต่อเนื่องตามเวลา

ต้องเรียก `market_book_release()` เพื่อ **แจ้งระบบอย่างชัดเจน** ว่า:

> "ไม่ต้องใช้ Order Book นี้แล้ว สามารถคืน resource ได้"

หากไม่เรียกเมธอดนี้ ระบบจะถือว่า DOM ยังทำงานอยู่

---

## ลายเซ็นเมธอด

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous
* ทำงานผ่าน connection ที่เชื่อมต่อไว้แล้ว
* ไม่ส่งกลับข้อมูลตลาด
* ไม่ปิด connection กับ server

---

## 🧩 ตัวอย่างโค้ด — ยกเลิก Subscription ให้แน่นอนด้วย Context Manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] DOM ของ {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] คืน resource ของ DOM สำหรับ {symbol} แล้ว")
```

ตัวอย่างนี้แสดงรูปแบบการใช้ `market_book_release()` ที่ถูกต้อง

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ เปิด DOM

```python
await account.market_book_add(symbol)
```

เปลี่ยน DOM ให้อยู่ในสถานะทำงาน:

* terminal เริ่มดูแล Order Book
* สามารถดึงข้อมูลผ่าน `market_book_get()` ได้

---

### 2️⃣ ทำงานกับ Order Book ภายใน Context

```python
yield
```

ภายในบล็อกนี้:

* รับประกันว่า DOM จะเปิดอยู่
* สามารถ request สถานะได้อย่างปลอดภัย
* โค้ดของผู้ใช้อาจจบการทำงานได้ทุกกรณี

---

### 3️⃣ ยกเลิก Subscription โดยอัตโนมัติ

```python
await account.market_book_release(symbol)
```

โค้ดส่วนนี้จะทำงาน **ทุกกรณี**:

* เมื่อจบการทำงานตามปกติ
* เมื่อเจอ `return`
* เมื่อเกิด exception

นี่คือหลักประกันสำคัญว่าระบบจะคืน resource ได้ถูกต้อง

---

## สิ่งที่ market_book_release ทำและไม่ได้ทำ

**ทำหน้าที่:**

* ปิด DOM ของ Symbol
* คืน resource ของ terminal และ server
* ยุติ subscription ของ Order Book

**ไม่ได้ทำหน้าที่:**

* ไม่ปิด connection
* ไม่ยุติ trading session
* ไม่กระทบ Symbol อื่น
* ไม่ส่งกลับข้อมูล

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`market_book_release()`**:

* จัดการวงจรการใช้งาน DOM
* ยุติการใช้ resource

**โค้ดของผู้ใช้**:

* ตัดสินใจว่าเมื่อใดไม่ต้องใช้ DOM แล้ว
* รับประกันว่าจะเรียกเมธอด release
* กำหนดรูปแบบการจัดการ (try/finally, context manager เป็นต้น)

---

## สรุป

เมธอด `market_book_release()` มีไว้เพื่อวัตถุประสงค์เฉพาะอย่างหนึ่ง:

> **ยุติการทำงานกับ Order Book อย่างชัดเจนและปลอดภัย**

การเรียกเมธอดนี้ไม่ใช่ทางเลือก แต่ควรถือเป็น **ขั้นตอนบังคับ** ทุกครั้งที่ทำงานกับ DOM

รูปแบบการใช้ที่ถูกต้อง:

> **เปิด DOM → ทำงาน → คืน resource ทุกครั้ง**
