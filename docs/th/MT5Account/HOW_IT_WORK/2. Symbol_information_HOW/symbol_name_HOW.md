## symbol_name — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีดึง **ชื่อ Symbol สำหรับเทรดตาม index** ด้วยเมธอด asynchronous ระดับ low-level `symbol_name()` และใช้เมธอดนี้สร้างรายการ Symbol พร้อมจัดการ error อย่างปลอดภัย

เมธอด `symbol_name()` ทำงานง่าย ๆ คือส่งกลับชื่อ Symbol ตาม index ที่ระบุ แต่ในการใช้งานจริงมักใช้ **คู่กับ `symbols_total()`** ภายใน loop

---

## ลายเซ็นเมธอด

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* `index` — index ของ Symbol (เริ่มนับจาก `0`)
* `selected` กำหนดว่าจะดึงรายชื่อ Symbol จากที่ใด:

  * `True` — เฉพาะ Symbol ใน Market Watch
  * `False` — Symbol ทั้งหมดที่มี
* เมธอดส่งกลับ object ที่มีชื่อ Symbol

---

## 🧩 ตัวอย่างโค้ด — ดึงรายชื่อ Symbol อย่างปลอดภัย

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"เกิด error ขณะดึง Symbol ที่ index {i}: {e}")
                continue

        print(f"ดึง Symbol สำเร็จ {len(symbols)} จากทั้งหมด {total} รายการ")

    except Exception as e:
        print(f"เกิด error ขณะดึงจำนวน Symbol: {e}")

    return symbols
```

ตัวอย่างนี้แสดงวิธีวนดูรายชื่อ Symbol ที่รองรับ error ได้อย่างปลอดภัย

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ดึงจำนวน Symbol

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

ในขั้นตอนนี้:

* เรียก low-level call แยกต่างหาก
* server ส่งจำนวน Symbol ทั้งหมดกลับมา
* ใช้ค่านี้เป็นขอบเขตของ loop

หากไม่มีขั้นตอนนี้ จะใช้ `symbol_name()` ได้ไม่ถูกต้อง

---

### 2️⃣ วนดู index

```python
for i in range(total):
```

โค้ดวนดู index ที่เป็นไปได้ทั้งหมด:

* แต่ละ index ตรงกับ Symbol หนึ่งรายการ
* server เป็นผู้กำหนดลำดับ

index ไม่ใช่ตัวระบุ Symbol ที่คงที่

---

### 3️⃣ ดึงชื่อ Symbol ตาม Index

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

ในขั้นตอนนี้:

* เรียก asynchronous call หนึ่งครั้ง
* server ส่งชื่อ Symbol ตาม index ที่ระบุกลับมา
* ชื่ออยู่ใน field `symbol_data.name`

เมธอดไม่ได้ส่งข้อมูลอื่นของ Symbol กลับมา

---

### 4️⃣ จัดการ Error ในฝั่ง Local

```python
except Exception as e:
    print(f"เกิด error ขณะดึง Symbol ที่ index {i}: {e}")
    continue
```

ส่วนนี้มีตรรกะสำคัญสำหรับป้องกันปัญหา:

* error ขณะดึง Symbol รายการหนึ่งจะไม่ทำให้กระบวนการทั้งหมดหยุด
* ข้าม index ที่มีปัญหาไป
* loop ทำงานต่อ

เรื่องนี้สำคัญเป็นพิเศษเมื่อทำงานกับรายชื่อ Symbol จำนวนมาก

---

### 5️⃣ จัดการ Error ขณะดึงจำนวน Symbol

```python
except Exception as e:
    print(f"เกิด error ขณะดึงจำนวน Symbol: {e}")
```

หากดึงจำนวน Symbol ทั้งหมดไม่สำเร็จ:

* จะวนดูรายการต่อไม่ได้
* ฟังก์ชันส่งกลับรายการว่าง

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`symbol_name()`**:

* ส่งกลับชื่อ Symbol ตาม index
* ไม่ทราบจำนวน Symbol ทั้งหมด
* ไม่จัดการการวนดูรายการ
* ไม่จัดการ error ระหว่างวนดูรายการ

**`get_symbols_safe()`**:

* ดึงจำนวน Symbol
* จัดการ loop
* จัดการ error
* สร้างรายการผลลัพธ์สุดท้าย

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบมาตรฐานในการใช้เมธอดระดับ low-level ที่อ้างอิงด้วย index:

> **ดึงจำนวนรายการ → วนดู → จัดการ error → รวบรวมผลลัพธ์**

เมธอด `symbol_name()` ให้การเข้าถึงข้อมูลเท่าที่จำเป็น ส่วนตรรกะสำหรับวนดูรายการและรองรับ error อยู่ในโค้ดของผู้ใช้ทั้งหมด
