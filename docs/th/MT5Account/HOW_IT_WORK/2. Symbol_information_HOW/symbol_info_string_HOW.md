## symbol_info_string — วิธีทำงาน (SYMBOL_PATH)

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `symbol_info_string()` เพื่อดึงคุณสมบัติชนิด string ของ Symbol แล้วนำมาแยกวิเคราะห์ในระดับ ตรรกะของแอปพลิเคชัน

ตัวอย่างนี้ใช้ property `SYMBOL_PATH` ซึ่งบอกตำแหน่งของ Symbol ในลำดับชั้น Market Watch ของ terminal MetaTrader

---

## ลายเซ็นเมธอด

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* `symbol` — ชื่อ Symbol สำหรับเทรด
* `property` ระบุคุณสมบัติชนิด string ของ Symbol ที่ต้องการดึง
* เมธอดส่งกลับ object ที่มีค่าคุณสมบัติชนิด string

---

## 🧩 ตัวอย่างโค้ด — ดึงและแยกวิเคราะห์ path ของ Symbol

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"เส้นทาง ของ Symbol: {path}")
print(f"ลำดับชั้น: {' > '.join(folders)}")
```

ตัวอย่างนี้ใช้เมธอด `symbol_info_string()` ดึง path ของ Symbol จากนั้นแยก string ออกเป็นแต่ละระดับ

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ Request คุณสมบัติ String ของ Symbol

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

ในขั้นตอนนี้:

* เรียก asynchronous call หนึ่งครั้ง
* ส่งชื่อ Symbol และชนิดคุณสมบัติ string ไปยัง terminal
* ส่งกลับ response object

ตัวเมธอดไม่ตีความค่า แต่ส่งกลับ string ที่เชื่อมโยงกับ Symbol เท่านั้น

---

### 2️⃣ อ่านค่า

```python
path = result.value
```

ในส่วนนี้:

* `result.value` — string ปกติของ Python
* ตัวอย่างค่า:

```
Forex\\Majors\\EURUSD
```

หลังบรรทัดนี้ การทำงานกับ API เสร็จแล้ว ขั้นตอนต่อไปจะใช้ค่าในเครื่องเท่านั้น

---

### 3️⃣ แยก String ออกเป็นระดับต่าง ๆ

```python
folders = path.split("\\")
```

ตัวคั่นระหว่างระดับคืออักขระ `\`

ผลลัพธ์เป็นรายการ string:

```python
["Forex", "Majors", "EURUSD"]
```

การแยก string ทั้งหมดทำในโค้ดของผู้ใช้

---

### 4️⃣ จัดรูปแบบให้อ่านเข้าใจง่าย

```python
print(f"ลำดับชั้น: {' > '.join(folders)}")
```

ขั้นตอนนี้ไม่เกี่ยวข้องกับ API

มีไว้เพื่อ:

* แสดงลำดับชั้นให้อ่านง่าย
* debug
* แสดงผลใน interface

---

## SYMBOL_PATH หมายถึงอะไร

`SYMBOL_PATH` เป็น string ที่อธิบายว่า **Symbol อยู่ตรงตำแหน่งใดในโครงสร้าง Market Watch** ของ terminal MetaTrader

ส่วนสุดท้ายของ path คือ Symbol เอง ส่วนก่อนหน้านั้นคือกลุ่มต่าง ๆ ที่ใช้แสดง Symbol

ตัวอย่าง:

```
Forex\\Majors\\EURUSD
```

หมายความว่า:

> Symbol `EURUSD` อยู่ในกลุ่ม `Majors` ซึ่งอยู่ภายในกลุ่ม `Forex`

---

## ข้อควรทราบ

โครงสร้าง `SYMBOL_PATH` มีลักษณะดังนี้:

* ไม่มีรูปแบบมาตรฐานตายตัว
* อาจแตกต่างกันในแต่ละ Broker
* อาจมีจำนวนระดับไม่เท่ากัน

ดังนั้นควรมอง path เป็น **metadata สำหรับอธิบายตำแหน่ง** ไม่ใช่รูปแบบที่ตายตัว

---

## สรุป

ตัวอย่างนี้ใช้ `symbol_info_string()` ดึงคุณสมบัติชนิด string ของ Symbol แล้วแยกวิเคราะห์ในโค้ดแอปพลิเคชัน

เมธอดส่งกลับ string โดยไม่ตีความ ส่วนตรรกะสำหรับวิเคราะห์และนำค่าไปใช้ทั้งหมดอยู่ในโค้ดของผู้ใช้
