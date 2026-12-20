## symbol_info_integer — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีดึง **คุณสมบัติชนิดจำนวนเต็มของ Symbol สำหรับเทรด** ด้วยเมธอด asynchronous ระดับ low-level `symbol_info_integer()`

เมธอดนี้ใช้ดึงพารามิเตอร์ของ Symbol ที่ MetaTrader แสดงเป็นจำนวนเต็ม เช่น จำนวนหลักทศนิยม spread โหมดการเทรด และคุณลักษณะเชิงตัวเลขอื่น ๆ

แต่ละ call จะ request **คุณสมบัติชนิดจำนวนเต็มที่ระบุไว้หนึ่งรายการของ Symbol หนึ่งตัว**

---

## ลายเซ็นเมธอด

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และต้องเรียกด้วย `await`
* `symbol` — ชื่อ Symbol สำหรับเทรด (เช่น `"EURUSD"`)
* `property` ระบุ **คุณสมบัติชนิดจำนวนเต็มของ Symbol ที่ต้องการดึง**
* `deadline` และ `cancellation_event` ใช้ควบคุมระยะเวลาการทำงาน
* เมธอดส่งกลับ object ที่มีค่าคุณสมบัติชนิดจำนวนเต็ม

---

## 🧩 ตัวอย่างโค้ด — ดึงจำนวนหลักทศนิยมและ Spread

```python
# ดึงจำนวนหลักทศนิยม
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"จำนวนหลักทศนิยม: {result.value}")

# ดึงค่า spread หน่วยเป็น points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} จุด")
```

ตัวอย่างนี้ใช้ `symbol_info_integer()` ดึงพารามิเตอร์ที่มีผลโดยตรงต่อการคำนวณราคาและเงื่อนไขการเทรดของ Symbol

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ Request จำนวนหลักทศนิยม

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

ในขั้นตอนนี้จะเรียก asynchronous call หนึ่งครั้ง

* ส่งชื่อ Symbol ให้เมธอด
* อาร์กิวเมนต์ตัวที่สองระบุชนิดคุณสมบัติจำนวนเต็ม (`SYMBOL_DIGITS`)
* terminal ส่ง response object ที่มีผลลัพธ์กลับมา

ค่าตัวเลขอยู่ใน field `result.value`

---

### 2️⃣ ใช้ค่าที่ดึงมา

```python
print(f"จำนวนหลักทศนิยม: {result.value}")
```

* `result.value` — จำนวนหลักทศนิยม
* ชนิดของค่า — `int`
* นำค่านี้ไปใช้คำนวณราคาได้โดยตรง

ขั้นตอนนี้ไม่มีการเรียก API เพิ่ม

---

### 3️⃣ Request ค่า Spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

เรียกเมธอดอีกครั้งสำหรับ Symbol เดิม แต่ใช้ property คนละรายการ

ข้อควรทราบ:

* แต่ละ call ดึง **คุณสมบัติเพียงหนึ่งรายการเท่านั้น**
* ไม่มีการ cache ค่าโดยอัตโนมัติ
* Request แต่ละ property แยกเป็นคนละ call

---

### 4️⃣ ใช้ค่า Spread

```python
print(f"Spread: {spread_result.value} จุด")
```

* `spread_result.value` — ค่า spread หน่วยเป็น points
* ค่านี้เป็นจำนวนเต็ม
* ใช้ได้โดยตรงโดยไม่ต้องแปลงค่า

---

## สรุป

ตัวอย่างนี้ใช้ `symbol_info_integer()` เป็นแหล่งข้อมูลพารามิเตอร์ชนิดจำนวนเต็มของ Symbol สำหรับเทรด

เรียกเมธอดแยกสำหรับแต่ละ property ที่ต้องการ ส่วนตรรกะในการใช้ค่าที่ดึงมาจะอยู่ในโค้ดที่เรียกใช้
