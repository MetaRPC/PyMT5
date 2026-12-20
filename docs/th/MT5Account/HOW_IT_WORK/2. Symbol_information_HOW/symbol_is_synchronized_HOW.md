## symbol_is_synchronized — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `symbol_is_synchronized()` เพื่อตรวจสอบว่า **Symbol พร้อมใช้งานหรือยัง** และนำผลไปใช้รอให้ Symbol synchronize กับ server

การ synchronize ของ Symbol หมายถึง:

* terminal โหลดข้อมูลของสินทรัพย์แล้ว
* Symbol พร้อมให้ดึงราคาเสนอ session และ Tick

ก่อน synchronize เสร็จ เมธอดตลาดหลายรายการอาจส่งกลับข้อมูลว่างหรือไม่ถูกต้อง

---

## ลายเซ็นเมธอด

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* `symbol` — ชื่อ Symbol สำหรับเทรด
* เมธอดส่งกลับ object ที่มี flag ระบุสถานะ synchronization
* เมธอดไม่ได้เริ่ม synchronization แต่รายงานสถานะปัจจุบันเท่านั้น

---

## 🧩 ตัวอย่างโค้ด — รอให้ Symbol ซิงโครไนซ์

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} synchronize แล้ว")
        return True

    print(f"กำลังเลือก {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronize แล้วหลังลอง {attempt + 1} ครั้ง")
            return True

        print(f"ครั้งที่ {attempt + 1}/{max_retries}: ยังคงรอ...")

    print(f"ไม่สามารถ synchronize {symbol} ได้หลังลอง {max_retries} ครั้ง")
    return False
```

ตัวอย่างนี้แสดงรูปแบบการทำงานทั่วไป: **ตรวจสอบ → เริ่มดำเนินการ → รอ → ตรวจสอบอีกครั้ง**

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ตรวจสอบสถานะ Synchronization ปัจจุบัน

```python
result = await account.symbol_is_synchronized(symbol)
```

ในขั้นตอนนี้:

* เรียก asynchronous call หนึ่งครั้ง
* server แจ้งว่า Symbol synchronize แล้วหรือไม่
* ผลลัพธ์อยู่ใน field `result.synchronized`

หากค่าเป็น `True` ก็ไม่ต้องดำเนินการเพิ่มเติม

---

### 2️⃣ เลือก Symbol ใน Terminal

```python
await account.symbol_select(symbol, True)
```

หาก Symbol ยัง synchronize ไม่เสร็จ:

* บังคับเลือก (เพิ่ม) Symbol เข้า Market Watch
* เพื่อเริ่มกระบวนการโหลดข้อมูลของ Symbol

ข้อควรทราบ: synchronization ไม่ได้เกิดขึ้นทันที

---

### 3️⃣ ตรวจสอบซ้ำพร้อมรอ

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

มีการรอโดยเพิ่มระยะเวลาหน่วงขึ้นเรื่อย ๆ:

* ครั้งแรก — รอ 0.5 วินาที
* หลังจากนั้นจะค่อย ๆ เพิ่มเวลาหน่วง

วิธีนี้เปิดโอกาสให้ server โหลดข้อมูลจนเสร็จ

---

### 4️⃣ ตรวจสอบผลหลังรอ

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

หลังจากหยุดรอแต่ละครั้ง:

* ตรวจสอบซ้ำ
* หาก synchronize เสร็จแล้ว ฟังก์ชันจะส่งกลับ `True`

---

### 5️⃣ จัดการเมื่อ Synchronization ไม่สำเร็จ

```python
print(f"ไม่สามารถ synchronize {symbol} ได้หลังลอง {max_retries} ครั้ง")
return False
```

หากลองครบทุกครั้งแล้ว Symbol ยัง synchronize ไม่สำเร็จ:

* ถือว่า Symbol ยังไม่พร้อมใช้งาน
* จะไม่ดำเนินการกับ Symbol นี้ต่อ

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`symbol_is_synchronized()`**:

* รายงานสถานะ synchronization ปัจจุบันของ Symbol
* ไม่เริ่มโหลดข้อมูล
* ไม่รอให้ synchronization เสร็จ

**`ensure_symbol_synchronized()`**:

* ตัดสินใจว่าจะทำอย่างไรเมื่อยังไม่ synchronize
* เริ่มเลือก Symbol
* จัดการการรอและลองใหม่
* ตัดสินใจขั้นสุดท้าย

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบทั่วไปของการจัดการ state ด้วย low-level API:

> **ตรวจสอบ state → เริ่มดำเนินการ → ตรวจสอบซ้ำ → ตัดสินใจ**

เมธอด `symbol_is_synchronized()` ให้ข้อมูลสถานะปัจจุบันเท่านั้น ส่วนตรรกะสำหรับรอและจัดการกระบวนการ synchronization อยู่ในโค้ดของผู้ใช้ทั้งหมด
