## order_check — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด low-level `order_check()` เพื่อ **ตรวจสอบว่า request การเทรดสามารถดำเนินการได้หรือไม่** ก่อนส่งไปยัง server จริง

ใช้เมธอดนี้ในขั้นตอน *ตรวจสอบก่อนเทรด* เพื่อตอบคำถามสำคัญว่า:

> "ภายใต้เงื่อนไขปัจจุบัน server จะรับคำสั่งเทรดลักษณะนี้หรือไม่?"

ข้อควรทราบ: `order_check()` **ไม่เปิดออร์เดอร์** และ **ไม่เปลี่ยนสถานะบัญชี** ใช้สำหรับตรวจสอบเท่านั้น

---

## ลายเซ็นเมธอด

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous
* รับ trade request ที่มีพารามิเตอร์เกือบครบ
* ตรวจสอบความถูกต้องที่ฝั่ง server
* ไม่สร้าง Order และไม่กันเงินไว้

---

## 🧩 ตัวอย่างโค้ด — ตรวจสอบ volume หลายค่า

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("กำลังตรวจสอบ volume ของ EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lot - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Free Margin ที่เหลือ: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lot - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ วนตรวจสอบ volume ที่เป็นไปได้

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

ในส่วนนี้ โค้ดของผู้ใช้จะ:

* กำหนดขนาด Position ที่เป็นไปได้
* ยังไม่ทราบล่วงหน้าว่าขนาดใดยอมรับได้
* ใช้ `order_check()` เป็นเครื่องมือตรวจสอบ

---

### 2️⃣ สร้าง Trade Request

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

ข้อควรทราบ:

* โครงสร้าง request เหมือนกับ Order จริง
* กำหนดพารามิเตอร์สำคัญที่จำเป็นครบแล้ว
* นี่เป็นรายการเทรดที่ *วางแผนไว้* ไม่ใช่การเทรดจริง

---

### 3️⃣ ตรวจสอบ Order ที่ฝั่ง Server

```python
result = await account.order_check(request)
```

ในขั้นตอนนี้ server จะตรวจสอบ:

* ความถูกต้องของพารามิเตอร์
* เงินทุนเพียงพอหรือไม่
* ข้อจำกัดการเทรดของ Broker
* สภาวะตลาดปัจจุบัน
* ความเป็นไปได้ในการดำเนินการ (filling, deviation)

ไม่มีการเปลี่ยนสถานะบัญชี

---

### 4️⃣ วิเคราะห์ผลการตรวจสอบ

```python
result.mql_trade_check_result.returned_code
```

การตีความผลลัพธ์:

* `0` — สามารถดำเนินการ Order ได้
* ค่าอื่นที่ไม่ใช่ศูนย์ — Order จะถูกปฏิเสธ

นอกจากนี้ยังส่งกลับ:

* Margin ที่คำนวณได้
* Free Margin หลังทำรายการ
* ข้อความอธิบายสาเหตุที่ถูกปฏิเสธ

---

### 5️⃣ ระบุช่วง volume ที่ยอมรับได้

เมื่อวนตรวจสอบ volume หลายค่า โค้ดของผู้ใช้จะ:

* หา volume สูงสุดที่ยอมรับได้
* ระบุจุดที่เริ่มถูกปฏิเสธ
* ทราบสาเหตุที่แน่ชัดของข้อจำกัด

นี่คือขั้นตอนสุดท้ายก่อนเทรดจริง

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`order_check()`**:

* ตรวจสอบ trade request ที่ server
* ส่งกลับผลการตรวจสอบทางเทคนิค
* ไม่ตัดสินใจเรื่องการเทรด

**โค้ดของผู้ใช้**:

* กำหนดพารามิเตอร์การเทรด
* วนตรวจสอบ volume
* ตีความผลลัพธ์
* ตัดสินใจว่าจะส่ง Order หรือไม่

---

## สรุป

ตัวอย่างนี้แสดงขั้นตอนที่ปลอดภัยขั้นสุดท้ายก่อนเทรด:

> **ตรวจสอบว่าส่งคำสั่งได้หรือไม่ → วิเคราะห์ผล → ตัดสินใจ**

เมธอด `order_check()` ออกแบบมาสำหรับตรวจสอบก่อนเทรดอย่างเข้มงวด ควรใช้ **ก่อน `order_send()`** โดยเฉพาะเมื่อต้องเลือก volume แบบไดนามิกหรือทำ Automated Trading
