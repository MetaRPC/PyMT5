## account_info_double — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีดึง **คุณสมบัติตัวเลขของบัญชีหนึ่งรายการ** ด้วยเมธอด asynchronous ระดับ low-level `account_info_double()`

เมธอดนี้ใช้ request **ค่าบัญชีเพียงหนึ่งค่าเท่านั้น** ซึ่งจัดเก็บเป็นเลขทศนิยมแบบ floating-point (เช่น balance, equity หรือระดับ margin)

เมธอดทำ **หนึ่ง request** และส่งกลับ **ค่าชนิด `float` หนึ่งค่า**

เมธอดนี้ไม่มีการรวมข้อมูล ตรวจสอบความถูกต้อง หรือดำเนินตรรกะการเทรด

พูดง่าย ๆ คือ:

> เมธอดจะ request เพียงว่า *"ขอคุณสมบัติตัวเลขของบัญชีรายการนี้"*
> แล้วส่งผลลัพธ์กลับมาเป็น `float` ปกติของ Python

---

## ลายเซ็นเมธอด

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**ประเด็นสำคัญ:**

* เมธอดนี้ทำงานแบบ **asynchronous** และต้องเรียกด้วย `await`
* `property_id` ระบุ **คุณสมบัติของบัญชีที่ต้องการ request**
* `deadline` และ `cancellation_event` ใช้ควบคุม **ระยะเวลาการทำงานของ call**
* ค่าที่ส่งกลับเป็น **`float` ปกติของ Python**

---

## 🧩 ตัวอย่างโค้ด — ตรวจสอบระดับ Margin ก่อนเทรด

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"ระดับ Margin: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"ระดับ Margin {margin_level:.2f}% ต่ำกว่าค่าขั้นต่ำ {min_level:.2f}%"
        )

    return True
```

ในตัวอย่างนี้ใช้ `account_info_double()` เป็น **ส่วนประกอบพื้นฐาน** สำหรับตรวจสอบความปลอดภัยก่อนเปิดออร์เดอร์

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ การเรียกใช้เมธอด

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

บรรทัดนี้ส่ง **หนึ่ง request** เพื่อขอคุณสมบัติตัวเลขของบัญชีหนึ่งรายการ

* `ACCOUNT_MARGIN_LEVEL` ระบุ **ค่าที่ต้องการดึง**
* เมธอดรอ response จาก terminal แบบ asynchronous
* หากทำงานสำเร็จ เมธอดจะส่งค่า `float` กลับมา

ในขั้นตอนนี้:

* ไม่มีการตรวจสอบความถูกต้องของค่า
* ไม่มีการตีความค่าที่ได้รับ
* ส่งกลับตัวเลขตามที่ terminal ให้มาโดยตรง

---

### 2️⃣ การใช้ค่าที่ส่งกลับ

```python
print(f"ระดับ Margin: {margin_level:.2f}%")
```

ค่าที่ส่งกลับเป็น **ตัวเลขปกติของ Python**

* ไม่มี protobuf object
* ไม่มีโครงสร้างซ้อนกัน
* ไม่ต้องแยกวิเคราะห์ข้อมูลเพิ่มเติม

นำค่านี้ไปใช้ในการคำนวณ บันทึก log หรือกำหนดเงื่อนไขได้ทันที

---

### 3️⃣ การนำตรรกะทางธุรกิจมาใช้

```python
if margin_level < min_level:
    raise ValueError(...)
```

เมื่อได้รับค่าตัวเลขแล้ว ก็เริ่มใช้ **ตรรกะของแอปพลิเคชันตามปกติ**

ในตัวอย่างนี้:

* `margin_level` คือค่าที่ `account_info_double()` ส่งกลับมา
* `min_level` คือค่าเกณฑ์ที่กำหนดไว้ใน ตรรกะของ Strategy หรือการจัดการความเสี่ยง

โค้ดเพียงเปรียบเทียบตัวเลขสองค่าแล้วตัดสินใจ:

* หากระดับ margin ต่ำกว่าค่าที่ยอมรับได้ ระบบจะหยุดการทำงาน
* หากผ่านเงื่อนไข ฟังก์ชันจะทำงานสำเร็จจนจบ

ควรเข้าใจขอบเขตความรับผิดชอบของเมธอดนี้ให้ชัดเจน:

* `account_info_double()` **ทำหน้าที่ส่งกลับตัวเลขเท่านั้น**
* การเปรียบเทียบ ตีความ และตอบสนองต่อค่า **ไม่ใช่หน้าที่ของ API**

นี่คือแนวทางการใช้เมธอดระดับ low-level: ใช้เป็นแหล่งข้อมูล แล้วนำข้อมูลไปสร้าง ตรรกะของ Strategy ที่คุณสร้างเอง

---

## เมธอดนี้ทำอะไร

* Request **คุณสมบัติตัวเลขของบัญชีหนึ่งรายการ**
* ทำ **หนึ่ง asynchronous call**
* ส่งกลับ **ค่าชนิด `float` หนึ่งค่า**

ตัวอย่างการใช้งานทั่วไป:

* ตรวจสอบ balance
* ติดตาม equity
* ตรวจสอบ margin และ free margin
* ใช้เป็นเงื่อนไขจัดการความเสี่ยง


---

## สรุป

* `account_info_double()` เป็น **getter ระดับ low-level** สำหรับคุณสมบัติตัวเลขของบัญชี
* แต่ละ call จะดึง **คุณสมบัติเพียงหนึ่งรายการเท่านั้น**
* เมธอดส่งกลับ **`float` ของ Python ที่พร้อมใช้งาน**
* ตรรกะสำหรับการตัดสินใจทั้งหมดอยู่ในโค้ดที่เรียกใช้เมธอดนี้
