## symbol_info_margin_rate — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีดึง **ข้อกำหนด Margin ของ Symbol สำหรับเทรด** ตามทิศทางการเทรด ด้วยเมธอด asynchronous ระดับ low-level `symbol_info_margin_rate()`

คุณสมบัติของ Symbol บางอย่างไม่ขึ้นกับทิศทาง เช่น จำนวนหลักทศนิยม spread และ swap แต่ข้อกำหนด Margin อาจ **แตกต่างกันระหว่าง BUY กับ SELL**

ใช้เมธอดนี้เมื่อต้องการทราบว่า:

* ต้องใช้ Margin เท่าใดในการเปิด Position
* เงื่อนไขการซื้อและขายเหมือนกันหรือไม่
* ประเภทบัญชีหรือสินทรัพย์มีผลต่อการคำนวณ Margin อย่างไร

---

## ลายเซ็นเมธอด

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และต้องเรียกด้วย `await`
* `symbol` — ชื่อ Symbol สำหรับเทรด (เช่น `"XAUUSD"`)
* `order_type` ระบุทิศทางการเทรด (`BUY`, `SELL` เป็นต้น)
* `deadline` และ `cancellation_event` ใช้ควบคุมระยะเวลาการทำงาน
* เมธอดส่งกลับ object ที่มีค่า coefficient ของ Margin

---

## 🧩 ตัวอย่างโค้ด — เปรียบเทียบ Margin ของ BUY และ SELL

```python
# ดึงอัตรา Margin สำหรับ BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# ดึงอัตรา Margin สำหรับ SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"อัตรา Margin ของ XAUUSD:")
print(f"  BUY  - Margin เริ่มต้น: {buy_rates.initial_margin_rate}, Margin รักษาสถานะ: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Margin เริ่มต้น: {sell_rates.initial_margin_rate}, Margin รักษาสถานะ: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  อัตรา Margin เท่ากันทั้งสองทิศทาง (บัญชี hedge)")
else:
    print("  อัตรา Margin ต่างกัน (ตรวจสอบประเภทบัญชี)")
```

ตัวอย่างนี้เรียกเมธอดสองครั้งสำหรับ Symbol เดิม แต่ระบุทิศทางการเทรดต่างกัน

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ Request พารามิเตอร์ Margin สำหรับ BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

ในขั้นตอนนี้:

* เรียก asynchronous call หนึ่งครั้ง
* ส่งชื่อ Symbol และ order type เป็น BUY ไปยัง terminal
* ส่งกลับ object ที่มีพารามิเตอร์ Margin สำหรับการซื้อ

object ที่ส่งกลับมีค่า coefficient ที่ terminal ใช้คำนวณ Margin สำหรับ Position ฝั่ง BUY

---

### 2️⃣ Request พารามิเตอร์ Margin สำหรับ SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

เรียกเมธอดอีกครั้ง โดย:

* ใช้ Symbol เดิม
* ใช้เมธอดเดิม
* เปลี่ยนทิศทางการเทรด

ผลลัพธ์เป็น object พารามิเตอร์ Margin ตัวที่สอง สำหรับ Position ฝั่ง SELL

แต่ละ call:

* ทำงานแยกจากกัน
* ส่ง request แยกกัน
* ส่งกลับข้อมูลเฉพาะทิศทางที่ระบุ

---

### 3️⃣ ใช้ข้อมูลที่ดึงมา

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

object ทั้งสอง (`buy_rates` และ `sell_rates`) มี field เหมือนกัน:

* `initial_margin_rate` — coefficient ของ initial margin
* `maintenance_margin_rate` — coefficient ของ maintenance margin

ค่าเหล่านี้เป็นตัวเลขที่สามารถนำไป:

* เปรียบเทียบ
* บันทึก log
* ใช้ในการคำนวณของคุณเอง

---

### 4️⃣ เปรียบเทียบข้อกำหนด Margin

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

จากจุดนี้จะเริ่มใช้ ตรรกะของแอปพลิเคชัน

ในตัวอย่างนี้เปรียบเทียบ **initial margin** ของ BUY และ SELL:

* หากค่าเท่ากัน — เงื่อนไข Margin สมมาตรกัน
* หากค่าต่างกัน — ข้อกำหนดขึ้นกับทิศทางการเทรด

การเปรียบเทียบนี้ไม่ใช่ส่วนหนึ่งของ API แต่เป็นการตัดสินใจในโค้ดของผู้ใช้

---

### 5️⃣ ตีความผลลัพธ์

```python
print("อัตรา Margin เท่ากันทั้งสองทิศทาง (บัญชี hedge)")
```

เมื่อค่าเท่ากัน โดยทั่วไปอาจสรุปได้ว่า:

* บัญชีทำงานใน hedge mode
* ข้อกำหนด Margin สำหรับ BUY และ SELL เหมือนกัน

---

```python
print("อัตรา Margin ต่างกัน (ตรวจสอบประเภทบัญชี)")
```

หากค่าแตกต่างกัน:

* Margin ขึ้นกับทิศทางของ Position
* ความแตกต่างนี้อาจเกี่ยวข้องกับประเภทบัญชีหรือสินทรัพย์

โค้ดไม่ได้ตั้งสมมติฐานใด ๆ แต่บันทึกไว้เพียงว่าค่าต่างกัน

---

## สรุป

ตัวอย่างนี้ใช้ `symbol_info_margin_rate()` ดึงและเปรียบเทียบข้อกำหนด Margin ของ Symbol หนึ่งตัวในทิศทางการเทรดที่ต่างกัน

เมธอดส่งกลับค่า coefficient ของ Margin ตาม Symbol และ order type ที่ระบุ ส่วนตรรกะสำหรับวิเคราะห์และตีความทั้งหมดอยู่ในโค้ดที่เรียกใช้เมธอดนี้
