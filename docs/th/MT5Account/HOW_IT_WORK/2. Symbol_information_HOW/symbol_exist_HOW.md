## symbol_exist — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีตรวจสอบว่า **มี Symbol สำหรับเทรดอยู่ใน terminal หรือไม่** ด้วยเมธอด asynchronous ระดับ low-level `symbol_exist()`

เมธอดนี้ใช้ตรวจสอบข้อมูลนำเข้าเบื้องต้น เช่น ก่อนสมัครรับข้อมูล ก่อนเทรด หรือก่อนโหลดพารามิเตอร์ของ Symbol

เมธอดนี้ตอบคำถามเพียงข้อเดียว:

> *terminal รู้จัก Symbol ชื่อนี้หรือไม่?*

---

## ลายเซ็นเมธอด

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และต้องเรียกด้วย `await`
* `symbol` — ชื่อ Symbol ในรูปแบบ string (เช่น `"EURUSD"`)
* `deadline` และ `cancellation_event` ใช้ควบคุมระยะเวลาการทำงาน
* เมธอดส่งกลับ object ที่ระบุว่ามี Symbol นี้อยู่หรือไม่

---

## 🧩 ตัวอย่างโค้ด — ตรวจสอบหลาย Symbol

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'พบแล้ว' if exists else 'ไม่พบ'}")

    return results
```

ตัวอย่างนี้ใช้ `symbol_exist()` ตรวจสอบรายชื่อ Symbol ทีละรายการตามลำดับ

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ วนดูรายการ Symbol

```python
for symbol in symbols:
```

ฟังก์ชันวนดูรายการ string ซึ่งแต่ละรายการเป็นชื่อ Symbol สำหรับเทรด

ระบบตรวจสอบ **ทีละรายการตามลำดับ** โดยแยกตรวจแต่ละ Symbol

---

### 2️⃣ ตรวจสอบว่ามี Symbol หรือไม่

```python
data = await account.symbol_exist(symbol=symbol)
```

ในขั้นตอนนี้จะเรียก asynchronous call หนึ่งครั้ง

* ส่งชื่อ Symbol ให้เมธอด
* terminal ตรวจสอบว่ารู้จัก Symbol ดังกล่าวหรือไม่
* ส่งผลลัพธ์กลับมาเป็น response object

หากไม่พบ Symbol เมธอดจะไม่ทำให้เกิด error แต่จะส่งข้อมูลนี้กลับมาใน response

---

### 3️⃣ อ่านผลการตรวจสอบ

```python
results[symbol] = data.exists
```

response object มี field `exists`

* `True` — มี Symbol นี้อยู่
* `False` — ไม่พบ Symbol

บันทึกเฉพาะผลว่ามีหรือไม่มี Symbol ลงใน dictionary โดยไม่เก็บข้อมูลอื่นของ Symbol

---

### 4️⃣ ประมวลผลลัพธ์

```python
for symbol, exists in results.items():
```

เมื่อตรวจสอบครบแล้ว จึงนำผลลัพธ์มาประมวลผลแยกต่างหาก

วิธีนี้ช่วยให้:

* รวบรวมข้อมูลก่อน
* จากนั้นจึงตัดสินใจหรือแสดงข้อมูล

---

### 5️⃣ แสดงข้อมูล

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'พบแล้ว' if exists else 'ไม่พบ'}")
```

ส่วนนี้ใช้ ตรรกะของแอปพลิเคชัน ทั่วไป:

* สร้างสถานะที่อ่านเข้าใจง่าย
* แสดงชื่อ Symbol และผลการตรวจสอบ

โค้ดส่วนนี้ไม่ส่งผลต่อการตรวจสอบ ใช้เพื่อความสะดวกในการแสดงผลเท่านั้น

---

## สรุป

ตัวอย่างนี้ใช้ `symbol_exist()` เพื่อตรวจสอบความถูกต้องของชื่อ Symbol อย่างง่าย

เรียกเมธอดแยกสำหรับแต่ละ Symbol เพื่อรับข้อมูลว่ามี Symbol นั้นหรือไม่ ส่วนตรรกะสำหรับประมวลผลผลลัพธ์ทั้งหมดอยู่ในโค้ดที่เรียกใช้เมธอดนี้
