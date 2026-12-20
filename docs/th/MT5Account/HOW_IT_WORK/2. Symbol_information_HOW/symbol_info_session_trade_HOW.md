## symbol_info_session_trade — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีตรวจสอบว่า **ขณะนี้อนุญาตให้เทรด Symbol หรือไม่** ด้วยเมธอด asynchronous ระดับ low-level `symbol_info_session_trade()`

Trading session ตอบคำถามต่างจาก quote session:

> *ตอนนี้สามารถ **เปิดและปิดออร์เดอร์** ของ Symbol นี้ได้หรือไม่?*

นี่เป็นการตรวจสอบความปลอดภัยทั่วไปก่อนส่งออร์เดอร์

---

## ลายเซ็นเมธอด

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* `symbol` — ชื่อ Symbol สำหรับเทรด
* `day_of_week` — วันที่ต้องการตรวจสอบ trading session
* `session_index` — ลำดับ trading session ภายในวัน (เริ่มนับจาก `0`)
* เมธอดส่งกลับ object ที่มีเวลาเริ่มต้นและสิ้นสุดของ trading session

---

## 🧩 ตัวอย่างโค้ด — ตรวจสอบว่าขณะนี้เทรดได้หรือไม่

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # วันอาทิตย์
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

ตัวอย่างนี้ใช้เมธอดตรวจสอบ **trading session หนึ่งรายการ** ณ เวลาปัจจุบัน

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ระบุวันปัจจุบันในสัปดาห์

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

ส่วนนี้เตรียมข้อมูลสำหรับเรียก API

* `datetime.weekday()` ส่งกลับตัวเลขตั้งแต่ `0` (วันจันทร์) ถึง `6` (วันอาทิตย์)
* enum `DayOfWeek` ใน MT5 กำหนดค่าไว้ดังนี้:

  * `0` — วันอาทิตย์
  * `1` — วันจันทร์
  * …

โค้ดแปลงค่าให้อยู่ในรูปแบบที่เมธอด `symbol_info_session_trade()` ต้องการ

---

### 2️⃣ ส่ง request เพื่อดึงข้อมูล Trading Session

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

ในขั้นตอนนี้จะเรียก asynchronous call หนึ่งครั้ง

เมธอดนี้ตอบคำถามว่า:

> *วันนี้ Symbol นี้มี trading session ลำดับ 0 หรือไม่?*

หากมี session นี้:

* ส่งกลับ object ที่มีเวลาเริ่มต้นและสิ้นสุดของการเทรด

หากไม่มี session นี้:

* server ส่ง error กลับมา
* การทำงานจะเข้าสู่บล็อก `except`

---

### 3️⃣ แปลงเวลาปัจจุบันเป็นรูปแบบ API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

เวลา trading session ส่งกลับมาเป็น **จำนวนวินาทีนับจากเริ่มต้นวัน**

ต้องแปลงเวลาปัจจุบันให้อยู่ในรูปแบบเดียวกัน จึงจะเปรียบเทียบกับขอบเขตเวลาของ session ได้ถูกต้อง

---

### 4️⃣ ตรวจสอบว่าเวลาอยู่ในช่วง Session หรือไม่

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

นี่คือการตรวจสอบหลักของตัวอย่างนี้

* หากเวลาปัจจุบันอยู่ในช่วง trading session
* ถือว่าอนุญาตให้เทรด

หากเวลาปัจจุบันอยู่นอกช่วงดังกล่าว จะถือว่าปิดการเทรด

---

### 5️⃣ จัดการกรณีไม่มี Trading Session

```python
except Exception:
    return False
```

หากเกิดกรณีใดกรณีหนึ่งต่อไปนี้:

* ไม่มี trading session
* วันนั้นไม่ใช่วันเทรด
* ไม่มี session ตาม index ที่ระบุ

ฟังก์ชันส่งกลับ `False`

การไม่มี trading session ถือเป็นสถานการณ์ปกติ

---

## สรุป

ตัวอย่างนี้ใช้ `symbol_info_session_trade()` ตรวจสอบว่าขณะนี้อนุญาตให้เทรด Symbol หรือไม่

เมธอดส่งกลับขอบเขตเวลาของ trading session หนึ่งรายการ ส่วนตรรกะสำหรับระบุเวลาปัจจุบัน เปรียบเทียบ และตีความผลลัพธ์ทำในโค้ดของผู้ใช้ทั้งหมด
