## positions_history — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `positions_history()` เพื่อดึง **ประวัติ Position ที่ปิดแล้วในช่วงเวลาที่กำหนด** และ **ส่งออกข้อมูลเป็นไฟล์ภายนอก (CSV)**

ในตัวอย่างนี้เมธอดทำหน้าที่เป็นแหล่งข้อมูลย้อนหลัง ส่วนตรรกะสำหรับจัดรูปแบบ คำนวณ และบันทึกผลลัพธ์อยู่ในโค้ดของผู้ใช้ทั้งหมด

---

## ลายเซ็นเมธอด

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* `open_from` / `open_to` กำหนดช่วงเวลาเปิด Position
* `size=0` หมายถึงส่ง record ทั้งหมดกลับมาใน response เดียว
* เมธอดส่งกลับเฉพาะข้อมูลย้อนหลัง โดยไม่มีการรวมข้อมูล

---

## 🧩 ตัวอย่างโค้ด — ส่งออกประวัติ Position เป็น CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """ส่งออกประวัติ Position ที่ปิดแล้วเป็น CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'เวลาเปิด', 'เวลาปิด',
            'ปริมาณ', 'ราคาเปิด', 'ราคาปิด',
            'กำไร', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] ส่งออก Position {len(data.history_positions)} รายการไปยัง {filename} แล้ว")
```

ตัวอย่างนี้แสดงขั้นตอนส่งออกข้อมูลในฝั่งผู้ใช้ตั้งแต่ต้นจนจบ โดยใช้เมธอด low-level

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ เรียกใช้เมธอด positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

ในขั้นตอนนี้:

* ส่ง asynchronous request ไปยัง server หนึ่งครั้ง
* server กรองประวัติ Position ตามเวลาเปิด
* ส่งข้อมูลกลับมาเป็นรายการ `history_positions`

เมธอดไม่ได้คำนวณหรือแก้ไขข้อมูล

---

### 2️⃣ เตรียมไฟล์ CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

ขั้นตอนนี้เป็น ตรรกะของผู้ใช้ทั้งหมด:

* เลือกรูปแบบไฟล์ (CSV)
* กำหนด encoding
* กำหนดวิธีเขียนข้อมูล

API ไม่มีส่วนในกระบวนการนี้

---

### 3️⃣ เขียน Header

```python
writer.writerow([
    'Ticket', 'Symbol', 'เวลาเปิด', 'เวลาปิด',
    'ปริมาณ', 'ราคาเปิด', 'ราคาปิด',
    'กำไร', 'Commission', 'Swap', 'Total'
])
```

ชื่อคอลัมน์:

* ผู้ใช้กำหนดเอง
* แสดง field ที่เลือกไว้

---

### 4️⃣ วนดูประวัติ Position

```python
for pos in data.history_positions:
```

แต่ละรายการ `pos` แทน Position ที่ปิดแล้วหนึ่งรายการ และมีข้อมูล:

* ตัวระบุ
* ราคาเปิดและราคาปิด
* ค่าทางการเงิน

---

### 5️⃣ แปลงเวลา

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

ค่าเวลา:

* มาในรูปแบบ protobuf
* แปลงเป็น `datetime` เพื่อจัดรูปแบบได้สะดวก

---

### 6️⃣ คำนวณในฝั่งผู้ใช้

```python
total = pos.profit - pos.commission + pos.swap
```

การคำนวณผลลัพธ์สุดท้ายของ Position:

* ทำในฝั่ง client
* API ไม่ได้คำนวณค่ารวม

---

### 7️⃣ เขียนแถวข้อมูลลง CSV

```python
writer.writerow([...])
```

ในขั้นตอนนี้:

* เลือก field ของ Position ที่ต้องการ
* แปลงข้อมูลเป็น string
* สร้างข้อมูลหนึ่งแถวในไฟล์ CSV

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`positions_history()`**:

* ส่งกลับประวัติ Position ตาม filter ที่ระบุ
* เรียงลำดับและกรองตามเวลา
* ไม่วิเคราะห์หรือจัดรูปแบบข้อมูล

**โค้ดของผู้ใช้**:

* กำหนดรูปแบบการส่งออก
* คำนวณข้อมูล
* จัดการการส่งออกข้อมูล

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบมาตรฐานในการทำงานกับข้อมูลย้อนหลัง:

> **ดึงประวัติ → แปลงข้อมูล → บันทึกเป็นรูปแบบภายนอก**

เมธอด `positions_history()` เปิดให้เข้าถึงประวัติ Position ส่วนตรรกะสำหรับส่งออกและประมวลผลข้อมูลทั้งหมดอยู่ในโค้ดของผู้ใช้
