## account_info_integer — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีดึง **คุณสมบัติบัญชีชนิดจำนวนเต็ม** ด้วยเมธอด asynchronous ระดับ low-level `account_info_integer()`

เมธอดนี้ใช้ request เพื่อดึงค่าที่ MetaTrader แสดงเป็นจำนวนเต็ม เช่น อนุญาตให้เทรดหรือไม่ ค่า leverage หมายเลข login ของบัญชี trade mode รวมถึง flag หรือพารามิเตอร์อื่น ๆ

เมธอดนี้ต่างจาก `account_info_double()` ตรงที่ส่งกลับ **จำนวนเต็ม (`int`)** เสมอ

---

## ลายเซ็นเมธอด

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**ประเด็นสำคัญ:**

* เมธอดนี้ทำงานแบบ asynchronous และต้องเรียกด้วย `await`
* `property_id` ระบุ **คุณสมบัติชนิดจำนวนเต็มของบัญชีที่ต้องการ request**
* `deadline` และ `cancellation_event` ใช้ควบคุมระยะเวลาการทำงานของ call
* ผลลัพธ์จะส่งกลับเป็น `int` ปกติของ Python

---

## 🧩 ตัวอย่างโค้ด — ตรวจสอบความพร้อมของบัญชีก่อนเทรด

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # ตรวจสอบว่าบัญชีอนุญาตให้เทรดหรือไม่
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] บัญชีนี้ปิดการเทรด")
        return False

    # ตรวจสอบว่าตั้งค่า leverage ถูกต้องหรือไม่
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] ตั้งค่า leverage ไม่ถูกต้อง")
        return False

    print(f"[OK] บัญชีพร้อมเทรด (อัตราทด: 1:{leverage})")
    return True
```

ตัวอย่างนี้ใช้ `account_info_integer()` เป็นแหล่งข้อมูล **flag และพารามิเตอร์** สำหรับตรวจสอบเบื้องต้นว่าบัญชีพร้อมเทรดหรือไม่

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ตรวจสอบสิทธิ์ในการเทรด

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

ตรงนี้เป็นการ request คุณสมบัติบัญชีชนิดจำนวนเต็มหนึ่งรายการ ซึ่งเป็น flag ระบุว่าบัญชีอนุญาตให้เทรดหรือไม่

* เมธอดทำงานแบบ asynchronous call
* ค่าที่ส่งกลับเป็นจำนวนเต็ม (`int`)

ในการใช้งานจริง ค่านี้ใช้เป็น flag แบบ boolean:

* `0` — ปิดการเทรด
* ค่าอื่นที่ไม่ใช่ศูนย์ — อนุญาตให้เทรด

ตัวเมธอดเอง **ไม่ตีความ** ค่านี้ แต่ส่งกลับเป็นตัวเลขเท่านั้น

---

### 2️⃣ ใช้ค่าในตรรกะของแอปพลิเคชัน

```python
if not trade_allowed:
    print("[ERROR] บัญชีนี้ปิดการเทรด")
    return False
```

จากจุดนี้จะเริ่มทำงานตาม ตรรกะของแอปพลิเคชันผู้ใช้:

* นำค่าที่ได้จาก `account_info_integer()` ไปใช้ในเงื่อนไข
* เมื่อปิดการเทรด ฟังก์ชันจะหยุดทำงาน

การตัดสินใจนี้ **อยู่นอกขอบเขตความรับผิดชอบของ low-level API** ทั้งหมด

---

### 3️⃣ ตรวจสอบ Leverage

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

ตรงนี้เรียกเมธอดเดิมเป็นครั้งที่สอง แต่ใช้ `property_id` คนละค่า

ข้อควรทราบ:

* แต่ละ call จะ request **ได้ครั้งละหนึ่ง property เท่านั้น**
* เมธอดนี้ไม่ cache ค่า
* แต่ละค่าจะถูกดึงแยกจากกัน

---

### 4️⃣ ใช้เงื่อนไขตรวจสอบ

```python
if leverage < 1:
    print("[ERROR] ตั้งค่า leverage ไม่ถูกต้อง")
    return False
```

นำค่าที่ได้รับมาใช้ได้โดยตรง:

* เปรียบเทียบกับค่าเกณฑ์ที่กำหนดไว้
* หากค่าไม่ถูกต้อง ระบบจะหยุดการทำงาน

เช่นเดียวกับกรณีก่อนหน้า:

* เมธอดไม่ทราบว่า leverage ระดับใดถือว่ายอมรับได้
* โค้ดที่เรียกใช้เมธอดเป็นผู้รับผิดชอบในการตีความค่า

---

## สรุป

ตัวอย่างนี้ใช้ `account_info_integer()` เป็นแหล่งข้อมูลพารามิเตอร์บัญชีชนิดจำนวนเต็ม

เมธอดนี้ถูกเรียกหลายครั้งโดยใช้ `property_id` ต่างกัน ส่วนตรรกะสำหรับตัดสินใจทั้งหมดจะสร้างขึ้นจากค่าที่เมธอดส่งกลับมา

แนวทางนี้ช่วยให้:

* แยกการดึงข้อมูลออกจากการตีความ
* นำ low-level API กลับไปใช้ซ้ำใน Strategy ต่าง ๆ
* ควบคุมการทำงานของ ตรรกะการเทรดได้อย่างชัดเจน
