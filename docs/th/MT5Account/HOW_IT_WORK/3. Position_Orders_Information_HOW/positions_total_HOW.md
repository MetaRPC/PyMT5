## positions_total — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `positions_total()` เพื่อดึง **จำนวน Position ที่เปิดอยู่ในบัญชีขณะนี้** แล้วเปรียบเทียบกับค่าเป้าหมายที่กำหนด

สถานการณ์นี้มักใช้ในการจัดการความเสี่ยงและควบคุมสถานะการเทรด:

* จำกัดจำนวน Position สูงสุด
* รักษาจำนวนรายการเทรดให้เป็นไปตามที่กำหนด
* ควบคุมไม่ให้บัญชีมีภาระมากเกินไป

ใช้เมธอดนี้เป็นแหล่งข้อมูลสถานะจริงเท่านั้น

---

## ลายเซ็นเมธอด

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* ไม่รับ filter หรือพารามิเตอร์
* ส่งกลับ **เฉพาะจำนวน Position ที่เปิดอยู่**
* ไม่ตรวจสอบหรือเปรียบเทียบค่า

---

## 🧩 ตัวอย่างโค้ด — เปรียบเทียบจำนวน Position กับค่าเป้าหมาย

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] จำนวนตรงตามเป้าหมาย: {current} Position")
    elif difference > 0:
        print(f"[INFO] เกินเป้าหมาย {abs(difference)} Position ({current}/{target_positions})")
    else:
        print(f"[INFO] ต่ำกว่าเป้าหมาย {abs(difference)} Position ({current}/{target_positions})")

    return result
```

ตัวอย่างนี้แสดงวิธีตรวจสอบสถานะการเทรดเทียบกับขีดจำกัดที่กำหนด

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ดึงจำนวน Position ปัจจุบัน

```python
data = await account.positions_total()
current = data.total_positions
```

ในขั้นตอนนี้:

* ส่ง asynchronous request หนึ่งครั้ง
* server ส่งจำนวน Position ที่ **เปิดอยู่** กลับมา
* ไม่มีการส่งข้อมูลอื่นเพิ่มเติม

เมธอดส่งกลับสถานะปัจจุบัน ไม่ใช่ประวัติ

---

### 2️⃣ เปรียบเทียบกับค่าเป้าหมาย

```python
difference = current - target_positions
```

เริ่มใช้ ตรรกะของผู้ใช้ตรงนี้:

* คำนวณส่วนต่างจากค่าเป้าหมาย
* ค่าบวกหมายถึงเกินขีดจำกัด
* ค่าลบหมายถึงมี Position ไม่ถึงจำนวนที่ต้องการ

---

### 3️⃣ กำหนดสถานะ

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

ผู้ใช้กำหนดสถานะได้เองทั้งหมด:

* `exact` — จำนวนปัจจุบันตรงกับเป้าหมาย
* `above` — มี Position มากกว่าที่ต้องการ
* `below` — มี Position น้อยกว่าที่กำหนด

API ไม่ได้ตีความผลลัพธ์

---

### 4️⃣ ตอบสนองต่อผลลัพธ์

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

ในขั้นตอนนี้:

* ตัดสินใจ
* บันทึก log
* หากจำเป็น สามารถใส่ ตรรกะการเทรดได้ตรงนี้ (ปิดหรือเปิด Position)

---

### 5️⃣ ส่งผลลัพธ์ที่ประมวลผลแล้วกลับ

```python
return result
```

ฟังก์ชันส่งกลับโครงสร้างที่มีสถานะซึ่งตีความไว้แล้ว

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`positions_total()`**:

* ส่งกลับเฉพาะจำนวน Position ที่เปิดอยู่
* ไม่ทราบความหมายของ "target" หรือ "limit"
* ไม่ตัดสินใจ

**โค้ดของผู้ใช้**:

* กำหนดค่าเป้าหมาย
* เปรียบเทียบสถานะปัจจุบันกับเป้าหมาย
* ตีความผลลัพธ์
* ดำเนินการขั้นต่อไป

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบควบคุม state ที่เรียบง่ายแต่สำคัญ:

> **ดึงค่าปัจจุบัน → เปรียบเทียบกับเป้าหมาย → ตัดสินใจ**

เมธอด `positions_total()` ให้สถานะจริงของบัญชี ส่วนตรรกะสำหรับควบคุมและจัดการทั้งหมดอยู่ในโค้ดของผู้ใช้
