## symbol_select — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `symbol_select()` เพื่อ **จัดการรายการใน Market Watch** โดยเพิ่มหรือนำ Symbol ออก

ตัวอย่างนี้ทำงานที่ใช้ได้จริง คือเอา Symbol ทั้งหมดออกจาก Market Watch ยกเว้นรายการที่กำหนดไว้

---

## ลายเซ็นเมธอด

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* `symbol` — ชื่อ Symbol สำหรับเทรด
* `select=True` เพิ่ม Symbol เข้า Market Watch
* `select=False` นำ Symbol ออกจาก Market Watch
* เมธอดส่งกลับผลการดำเนินการ

---

## 🧩 ตัวอย่างโค้ด — ล้างรายการใน Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"นำออกแล้ว: {symbol}")

    print(f"นำ Symbol {len(removed)} รายการออกจาก Market Watch")
    return removed
```

ตัวอย่างนี้แสดงการใช้ `symbol_select()` เพื่อจัดการรายการ Symbol ที่แสดงอยู่

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ดึงจำนวน Symbol ที่เลือกไว้

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

ในขั้นตอนนี้:

* request จำนวน Symbol ใน Market Watch
* ใช้ค่านี้เป็นขอบเขตในการวนดูรายการ

---

### 2️⃣ วนดู Symbol ตาม Index

```python
for i in range(total):
```

โค้ดวนดู Symbol ทั้งหมดที่อยู่ใน Market Watch ขณะนั้นตามลำดับ

---

### 3️⃣ ดึงชื่อ Symbol

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

ในขั้นตอนนี้:

* ดึงชื่อ Symbol ตาม index
* ใช้ชื่อนี้ตัดสินใจว่าจะนำ Symbol ออกหรือไม่

---

### 4️⃣ นำ Symbol ออกจาก Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

หากไม่มี Symbol นี้ในรายการ `keep_symbols`:

* เรียก `symbol_select()` โดยกำหนด `select=False`
* ส่งคำสั่งไปยัง terminal ให้นำ Symbol ออกจาก Market Watch

---

### 5️⃣ ตรวจสอบผลการดำเนินการ

```python
if data.success:
```

เมธอดส่งกลับ object ที่มี flag `success`:

* `True` — ดำเนินการสำเร็จ
* `False` — ดำเนินการไม่สำเร็จ

โค้ดของผู้ใช้เป็นผู้กำหนดวิธีตีความผลลัพธ์

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`symbol_select()`**:

* เพิ่มหรือนำ Symbol ออกจาก Market Watch
* ดำเนินการที่ระบุหนึ่งอย่าง
* ส่งกลับผลการดำเนินการ

**`cleanup_market_watch()`**:

* กำหนดว่าจะเก็บ Symbol ใดไว้
* จัดการการวนดูรายการ
* ตัดสินใจว่าจะนำรายการใดออก
* รวบรวมผลลัพธ์

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบการจัดการ state ผ่าน low-level API:

> **ดึง state ปัจจุบัน → ตัดสินใจ → เปลี่ยน state → ตรวจสอบผลลัพธ์**

เมธอด `symbol_select()` ทำงานแบบ atomic เพื่อเพิ่มหรือนำ Symbol ออก ส่วนตรรกะสำหรับจัดการ Market Watch ทั้งหมดอยู่ในโค้ดของผู้ใช้
