## account_info_string — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีดึง **คุณสมบัติชนิด string ของบัญชีเทรด** ด้วยเมธอด asynchronous ระดับ low-level `account_info_string()`

เมธอดนี้ใช้ request ค่าที่ MetaTrader แสดงเป็น string เช่น ชื่อ server ชื่อบัญชี สกุลเงินฝาก และพารามิเตอร์ข้อความอื่น ๆ

เมธอดทำ **หนึ่ง request** และส่งกลับ **ค่า string (`str`) หนึ่งค่า**

---

## ลายเซ็นเมธอด

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และต้องเรียกด้วย `await`
* `property_id` ระบุ **คุณสมบัติชนิด string ที่ต้องการ request**
* `deadline` และ `cancellation_event` ใช้ควบคุมระยะเวลาการทำงาน
* ผลลัพธ์จะส่งกลับเป็น string (`str`) ปกติของ Python

---

## 🧩 ตัวอย่างโค้ด — ตรวจสอบการเชื่อมต่อกับ Server

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] เชื่อมต่อกับ {server} แต่คาดว่าจะเป็น {expected_server}")
        return False

    print(f"[OK] ยืนยันแล้ว: เชื่อมต่อกับ {server}")
    return True
```

ตัวอย่างนี้ใช้ `account_info_string()` เพื่อดึงชื่อ server แล้วตรวจสอบต่อว่าบัญชีเชื่อมต่อกับสภาพแวดล้อมการเทรดที่คาดไว้หรือไม่

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ Request คุณสมบัติชนิด String

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

ในขั้นตอนนี้จะ request คุณสมบัติชนิด string ของบัญชีหนึ่งรายการ

* `ACCOUNT_SERVER` ระบุ **ค่าที่ต้องการดึง**
* เมธอดรอ response แบบ asynchronous
* ผลลัพธ์เป็น string ปกติของ Python

สิ่งที่ **ไม่ได้** เกิดขึ้นในขั้นตอนนี้:

* ไม่มีการตรวจสอบเนื้อหาของ string
* ไม่มีการปรับตัวพิมพ์เล็กหรือใหญ่ให้เป็นรูปแบบเดียวกัน
* ไม่มีการตีความค่า

เมธอดเพียงส่งกลับข้อความที่ได้รับจาก terminal

---

### 2️⃣ ใช้ค่า String ที่ได้รับ

```python
if server.lower() != expected_server.lower():
```

หลังจากได้รับค่าแล้ว จะเริ่มทำงานตาม ตรรกะของแอปพลิเคชันผู้ใช้

ในตัวอย่างนี้:

* `server` — ชื่อ server จริงที่ได้รับจาก terminal
* `expected_server` — ชื่อ server ที่ผู้ใช้หรือ Strategy คาดหวัง

ทั้งสองค่าจะถูกแปลงเป็นตัวพิมพ์เล็ก เพื่อให้การเปรียบเทียบไม่แยกตัวพิมพ์เล็กและใหญ่

---

### 3️⃣ ดำเนินการตามผลการตรวจสอบ

```python
print(f"[WARNING] เชื่อมต่อกับ {server} แต่คาดว่าจะเป็น {expected_server}")
return False
```

หากชื่อ server ไม่ตรงกัน:

* แสดงข้อความเตือน
* ฟังก์ชันส่งกลับ `False`

นี่เป็นการตัดสินใจที่กำหนดไว้ในโค้ดแอปพลิเคชัน ส่วนเมธอด `account_info_string()` เอง:

* ไม่ทราบว่า server ใดถือว่าถูกต้อง
* ไม่ได้ตัดสินว่าการเชื่อมต่อถูกต้องหรือไม่

---

```python
print(f"[OK] ยืนยันแล้ว: เชื่อมต่อกับ {server}")
return True
```

หากชื่อ server ตรงกัน:

* แสดงข้อความยืนยัน
* ฟังก์ชันส่งกลับ `True`

---

## สรุป

ตัวอย่างนี้ใช้ `account_info_string()` เป็นแหล่งข้อมูลพารามิเตอร์บัญชีชนิด string

เมธอดส่งกลับค่า string หนึ่งค่า ส่วนตรรกะสำหรับตรวจสอบและการดำเนินการตามผลลัพธ์ทั้งหมดอยู่ในโค้ดที่เรียกใช้เมธอดนี้
