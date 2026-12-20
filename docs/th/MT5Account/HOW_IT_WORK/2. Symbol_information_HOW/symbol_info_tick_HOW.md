## symbol_info_tick — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `symbol_info_tick()` เพื่อดึง Tick ปัจจุบันของ Symbol และ **ตรวจสอบความถูกต้องของข้อมูลตลาดก่อนเทรดตามเงื่อนไขที่กำหนดเอง**

Tick คือข้อมูลตลาดล่าสุดที่มีอยู่ (Bid, Ask, เวลา ฯลฯ) แต่ข้อมูลดังกล่าวไม่ได้ยืนยันด้วยตัวเองว่าเหมาะสำหรับเทรด ตัวอย่างนี้จึงแสดงวิธีตรวจสอบข้อมูลในฝั่งผู้ใช้

---

## ลายเซ็นเมธอด

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* `symbol` — ชื่อ Symbol สำหรับเทรด
* เมธอดส่งกลับ object ที่มี Tick ล่าสุดที่ทราบ
* เมธอดไม่ได้ตรวจสอบความถูกต้องของข้อมูล

---

## 🧩 ตัวอย่างโค้ด — ตรวจสอบ Tick ก่อนเทรด

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"ราคาไม่ถูกต้อง: Bid={tick.bid}, Ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread ไม่ถูกต้อง: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick เก่าเกินไป: {age} วินาที")
                return False

        print("ตรวจสอบ Tick ผ่าน")
        return True

    except Exception as e:
        print(f"เกิด error ระหว่างตรวจสอบ: {e}")
        return False
```

ตัวอย่างนี้แสดงการตรวจสอบความปลอดภัยทั่วไปที่ทำ **ก่อนส่งคำสั่งเทรด**

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ดึง Tick ล่าสุด

```python
tick = await account.symbol_info_tick(symbol)
```

ในขั้นตอนนี้:

* เรียก asynchronous call หนึ่งครั้ง
* terminal ส่ง Tick ล่าสุดที่มีของ Symbol กลับมา
* object `tick` มีข้อมูลราคาและเวลา

เมธอดส่งกลับข้อมูล "ตามที่ได้รับ" โดยไม่มีการตีความ

---

### 2️⃣ ตรวจสอบราคา Bid และ Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

ตรวจสอบว่ามีราคาที่ถูกต้องหรือไม่:

* ค่า `<= 0` หมายถึงไม่มีราคาเสนอที่ใช้ได้
* ไม่สามารถใช้ข้อมูลลักษณะนี้ในการเทรดได้

---

### 3️⃣ ตรวจสอบ Spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

ในขั้นตอนนี้จะตรวจสอบความสัมพันธ์ของราคา:

* Ask ต้องสูงกว่า Bid
* Spread ต้องเป็นค่าบวก

---

### 4️⃣ ตรวจสอบความใหม่ของ Tick

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

เปรียบเทียบเวลา Tick กับเวลาปัจจุบัน:

* `tick.time_utc` — Unix timestamp
* คำนวณอายุของ Tick เป็นวินาที

---

```python
if age > 10:
```

ตัวอย่างนี้กำหนดเงื่อนไขขึ้นเอง:

* หาก Tick เก่ากว่า 10 วินาที จะถือว่าไม่เหมาะสำหรับเทรด

นี่ไม่ใช่กฎของ API แต่เป็นการตัดสินใจที่กำหนดในโค้ดแอปพลิเคชัน

---

### 5️⃣ เมื่อตรวจสอบผ่าน

```python
print("ตรวจสอบ Tick ผ่าน")
return True
```

หากผ่านการตรวจสอบทั้งหมด จะถือว่า Tick ใช้งานได้

---

### 6️⃣ การจัดการ Error

```python
except Exception:
    return False
```

หากเกิด error ขณะดึงหรือตรวจสอบ Tick จะไม่อนุญาตให้เทรด

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`symbol_info_tick()`**:

* ส่งกลับ Tick ล่าสุด
* ไม่ตรวจสอบความถูกต้องของ Tick
* ไม่ประเมินความใหม่ของข้อมูล

**`validate_tick()`**:

* ตรวจสอบราคา
* ตรวจสอบ Spread
* ตรวจสอบอายุของ Tick
* ตัดสินใจว่าจะอนุญาตให้เทรดหรือไม่

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบพื้นฐานของการใช้ low-level API:

> **ข้อมูลจาก low-level → ตรวจสอบตามเงื่อนไขที่กำหนดเอง → ตัดสินใจเทรด**

เมธอด `symbol_info_tick()` ให้ข้อมูลตลาดดิบ ส่วนตรรกะสำหรับตีความและตรวจสอบข้อมูลทั้งหมดอยู่ในโค้ดของผู้ใช้
