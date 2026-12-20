## symbol_info_session_quote — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีดึง **ช่วงเวลา session ของราคาเสนอ** สำหรับ Symbol ด้วยเมธอด asynchronous ระดับ low-level `symbol_info_session_quote()`

ใช้เมธอดนี้เพื่อตรวจสอบว่า **terminal ส่งราคาเสนอของ Symbol ที่ระบุในช่วงเวลาใด** ของวันในสัปดาห์

ข้อควรทราบ:

* ข้อมูลนี้เกี่ยวกับ *ราคาเสนอ* ไม่ใช่ช่วงเวลาที่อนุญาตให้เทรด
* เวลา session อาจแตกต่างกันในแต่ละวัน
* ในหนึ่งวันอาจมีหลาย session

---

## ลายเซ็นเมธอด

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และต้องเรียกด้วย `await`
* `symbol` — ชื่อ Symbol สำหรับเทรด (เช่น `"EURUSD"`)
* `day_of_week` — วันที่ระบุในสัปดาห์
* `session_index` — ลำดับ session ภายในวัน (เริ่มนับจาก `0`)
* เมธอดส่งกลับ object ที่มีเวลาเริ่มต้นและสิ้นสุดของ session

---

## 🧩 ตัวอย่างโค้ด — ดึงทุก session ของราคาเสนอในหนึ่งสัปดาห์

```python
days = {
    market_info_pb2.SUNDAY: "วันอาทิตย์",
    market_info_pb2.MONDAY: "วันจันทร์",
    market_info_pb2.TUESDAY: "วันอังคาร",
    market_info_pb2.WEDNESDAY: "วันพุธ",
    market_info_pb2.THURSDAY: "วันพฤหัสบดี",
    market_info_pb2.FRIDAY: "วันศุกร์",
    market_info_pb2.SATURDAY: "วันเสาร์"
}

print("Quote Sessions ของ EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} ไม่มี session")
```

ตัวอย่างนี้ request **session แรกของราคาเสนอ (`session_index = 0`)** สำหรับแต่ละวันในสัปดาห์

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ วนดูแต่ละวันในสัปดาห์

```python
for day_enum, day_name in days.items():
```

โค้ดวนดูทุกวันในสัปดาห์ตามลำดับ

* ใช้ `day_enum` ตอนเรียก API
* ใช้ `day_name` สำหรับจัดรูปแบบข้อความที่แสดงเท่านั้น

ประมวลผลแต่ละวันแยกจากกัน

---

### 2️⃣ ส่ง request เพื่อดึงข้อมูล Quote Session

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

ในขั้นตอนนี้จะเรียก asynchronous call หนึ่งครั้ง

เมธอดนี้ตอบคำถามว่า:

> *วันนี้ Symbol นี้มี quote session ลำดับ 0 หรือไม่?*

หากมี session นี้:

* ส่งกลับ object ที่มีเวลาเริ่มต้นและสิ้นสุด

หากไม่มี session:

* server ส่ง error กลับมา
* การทำงานจะเข้าสู่ `except`

---

### 3️⃣ รูปแบบเวลา Session

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

เวลาเริ่มต้นและสิ้นสุดของ session ส่งกลับมาเป็น **จำนวนวินาทีนับจากเริ่มต้นวัน**

การแปลงเป็นรูปแบบ `HH:MM` ทำในโค้ดของผู้ใช้ทั้งหมด

API ส่งกลับเฉพาะค่าเวลาดิบ

---

### 4️⃣ แสดงข้อมูล Session

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

หากมี session นี้:

* แสดงวันในสัปดาห์
* แสดงช่วงเวลาที่มีการเสนอราคา

ส่วนนี้เป็นการนำข้อมูลมาแสดงผลเท่านั้น

---

### 5️⃣ จัดการเมื่อไม่มี Session

```python
except Exception:
    print(f"  {day_name:10s} ไม่มี session")
```

หากไม่มี quote session ลำดับ `0` ในวันที่ระบุ:

* ดักจับ exception
* แสดงข้อความ `No session`

การไม่มี session ถือเป็นสถานการณ์ปกติ

---

## สรุป

ตัวอย่างนี้ใช้ `symbol_info_session_quote()` เพื่อดึงข้อมูล quote session ของ Symbol สำหรับเทรด

เมธอดส่งกลับเวลาเริ่มต้นและสิ้นสุดของ session หนึ่งรายการตามวันและ index ที่ระบุ ส่วนตรรกะสำหรับวนดูวัน จัดรูปแบบเวลา และจัดการกรณีไม่มี session อยู่ในโค้ดของผู้ใช้ทั้งหมด
