## account_summary — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีดึง **ข้อมูลสรุปบัญชีเทรด** ด้วยเมธอด asynchronous ระดับ low-level `account_summary()`

ต่างจากเมธอด `account_info_*` ที่ส่งกลับค่าเฉพาะหนึ่งค่า ให้ใช้ `account_summary()` เมื่อต้องการ **พารามิเตอร์บัญชีหลายรายการที่เกี่ยวข้องกันในครั้งเดียว**

เมธอดทำ **หนึ่ง request** และส่งกลับ object ที่รวบรวมข้อมูลสถานะบัญชีไว้แล้ว

---

## ลายเซ็นเมธอด

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และต้องเรียกด้วย `await`
* พารามิเตอร์ `deadline` และ `cancellation_event` ใช้ควบคุมระยะเวลาการทำงาน
* เมธอดนี้ไม่รับ `property_id` เพราะส่งกลับ **ชุดข้อมูลหลายค่า** ไม่ใช่ field เดียว

---

## 🧩 ตัวอย่างโค้ด — ประเมินความเสี่ยงในการเทรด

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # คำนวณปัจจัยความเสี่ยง
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # คะแนนความเสี่ยง
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # ตรวจสอบผลขาดทุนปัจจุบัน
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"การประเมินความเสี่ยง: {risk}")
    print(f"  อัตราทด: 1:{leverage}")
    print(f"  ยอดเงินคงเหลือ: ${balance:.2f}")
    print(f"  มูลค่า Equity: ${equity:.2f}")

    return risk
```

ตัวอย่างนี้ใช้ `account_summary()` เพื่อดึงสถานะบัญชีปัจจุบัน แล้วนำมาประเมินระดับความเสี่ยงในการเทรด

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ดึงข้อมูลสรุปบัญชี

```python
summary = await account.account_summary()
```

ในขั้นตอนนี้จะเรียก asynchronous call หนึ่งครั้ง

* เมธอด request สถานะบัญชีทั้งหมด
* ผลลัพธ์เป็น `summary` object
* ไม่ต้องเรียก API ซ้ำเพื่ออ่านแต่ละ field

หลังบรรทัดนี้ ข้อมูลที่จำเป็นทั้งหมดพร้อมใช้งานในเครื่องแล้ว

---

### 2️⃣ แยกค่าจากข้อมูลสรุป

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

ขั้นตอนนี้ไม่มีการสื่อสารกับ server

* `summary` เป็น object ปกติของ Python
* เข้าถึงค่าได้ผ่าน attribute
* การอ่าน field เป็นการทำงานภายในเครื่อง

แต่ละบรรทัดเพียงดึงพารามิเตอร์ที่ต้องการจาก snapshot สถานะบัญชีที่ได้รับมาแล้ว

---

### 3️⃣ ประเมินความเสี่ยงเบื้องต้นจาก Leverage

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

จากจุดนี้จะเริ่มใช้ ตรรกะของแอปพลิเคชันเพื่อประเมินความเสี่ยง

* ใช้เฉพาะค่า leverage
* กำหนดค่าเกณฑ์ไว้
* เลือกระดับความเสี่ยงเบื้องต้น

ค่าเกณฑ์เหล่านี้เป็นส่วนหนึ่งของ ตรรกะที่ผู้ใช้กำหนด ไม่เกี่ยวกับการทำงานของ API

---

### 4️⃣ ตรวจสอบผลขาดทุนปัจจุบันเพิ่มเติม

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

การตรวจสอบครั้งที่สองนี้ช่วยเสริมการประเมินเบื้องต้น

* เปรียบเทียบ equity ปัจจุบันกับ balance
* หากผลขาดทุนเกินค่าเกณฑ์ที่กำหนด ระดับความเสี่ยงจะสูงขึ้น

ขั้นตอนนี้ใช้การเปรียบเทียบทางคณิตศาสตร์ทั่วไป โดยไม่มีเงื่อนไขพิเศษ

---

### 5️⃣ แสดงผลและส่งค่ากลับ

```python
print(f"การประเมินความเสี่ยง: {risk}")
...
return risk
```

เมื่อฟังก์ชันทำงานถึงตอนท้าย:

* แสดงผลการประเมินความเสี่ยงขั้นสุดท้าย
* ส่งกลับระดับความเสี่ยงเป็นค่า string

โค้ดที่เรียกใช้จะเป็นผู้กำหนดว่าจะนำผลลัพธ์นี้ไปทำอะไรต่อ

---

## สรุป

ตัวอย่างนี้ใช้ `account_summary()` เป็นแหล่งข้อมูล **snapshot สถานะบัญชี**

API call เพียงครั้งเดียวจะส่งกลับชุดพารามิเตอร์ที่เกี่ยวข้องกัน จากนั้นการวิเคราะห์และตรรกะการตัดสินใจทั้งหมดจะทำงานในเครื่อง โดยไม่ต้อง request ข้อมูลจาก server เพิ่ม
