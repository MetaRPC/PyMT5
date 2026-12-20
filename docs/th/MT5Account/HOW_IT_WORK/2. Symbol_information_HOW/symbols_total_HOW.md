## symbols_total — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `symbols_total()` เพื่อดึง **จำนวน Symbol สำหรับเทรด** และคำนวณการใช้งาน Market Watch จากข้อมูลนี้

เมธอด `symbols_total()` ส่งกลับเฉพาะตัวเลข คือจำนวน Symbol ทั้งหมด การวิเคราะห์และตีความทั้งหมดทำในโค้ดของผู้ใช้

---

## ลายเซ็นเมธอด

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* `selected_only=True` — นับเฉพาะ Symbol ใน Market Watch
* `selected_only=False` — นับ Symbol ทั้งหมดที่มีบน server
* เมธอดส่งกลับ object ที่มีค่าตัวเลขใน `total`

---

## 🧩 ตัวอย่างโค้ด — คำนวณการใช้งาน Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"การใช้งาน Market Watch:")
    print(f"  ใช้อยู่ {used} จากทั้งหมด {total} Symbol ({usage_pct:.1f}%)")

    return result
```

ตัวอย่างนี้เรียกเมธอดสองครั้งด้วยพารามิเตอร์ต่างกัน เพื่อเปรียบเทียบจำนวน Symbol ทั้งหมดกับจำนวน Symbol ที่เพิ่มไว้ใน Market Watch

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ดึงจำนวน Symbol ทั้งหมด

```python
all_data = await account.symbols_total(selected_only=False)
```

ในขั้นตอนนี้:

* เรียก asynchronous call หนึ่งครั้ง
* server ส่งจำนวน Symbol ทั้งหมดที่มีบนแพลตฟอร์มกลับมา
* ค่านี้อยู่ใน field `all_data.total`

---

### 2️⃣ ดึงจำนวน Symbol ใน Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

เรียกเมธอดอีกครั้งเพื่อดึงข้อมูลคนละส่วน:

* นับเฉพาะ Symbol ที่เพิ่มไว้ใน Market Watch
* ผลลัพธ์อยู่ใน field `mw_data.total` เช่นกัน

---

### 3️⃣ อ่านค่าตัวเลข

```python
total = all_data.total
used = mw_data.total
```

ในขั้นตอนนี้:

* ไม่ได้เรียก API เพิ่ม
* จากนั้นทำงานกับตัวเลขตามปกติใน Python

---

### 4️⃣ คำนวณเปอร์เซ็นต์การใช้งาน

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

โค้ดของผู้ใช้:

* ป้องกันการหารด้วยศูนย์
* คำนวณเปอร์เซ็นต์ของ Symbol ที่เพิ่มไว้ใน Market Watch

---

### 5️⃣ สร้างผลลัพธ์

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

เมธอด `symbols_total()` ส่งกลับเฉพาะตัวเลข ส่วนโครงสร้างผลลัพธ์สร้างขึ้นในโค้ดของผู้ใช้ทั้งหมด

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`symbols_total()`**:

* ส่งกลับจำนวน Symbol
* ไม่เปรียบเทียบค่า
* ไม่คำนวณเปอร์เซ็นต์
* ไม่สรุปผล

**`calculate_mw_usage()`**:

* เรียกเมธอดด้วยพารามิเตอร์ต่างกัน
* เปรียบเทียบผลลัพธ์
* คำนวณค่า
* สร้างสถิติ

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบการใช้ low-level API ที่เรียบง่ายแต่สำคัญ:

> **ดึงค่าตัวเลข → คำนวณ → ตีความผลลัพธ์**

เมธอด `symbols_total()` ให้ข้อมูลพื้นฐาน ส่วนการวิเคราะห์และสรุปผลทั้งหมดอยู่ในโค้ดของผู้ใช้
