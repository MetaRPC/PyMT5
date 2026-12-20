## order_calc_margin — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด low-level `order_calc_margin()` เพื่อ **ประเมินขนาด Position ที่เหมาะสมตามระดับความเสี่ยงที่กำหนด**

ข้อควรทราบ: ตัวอย่างนี้ **ไม่ได้ดำเนินการเทรดจริง** เมธอดใช้เพื่อคำนวณเท่านั้น ทำหน้าที่เหมือนเครื่องคิดเลข ไม่ได้ส่งคำสั่งเทรด

เป้าหมายหลักของตัวอย่างนี้:

> ประเมินว่าจะเปิด Position ด้วย volume เท่าใดโดยไม่เกินระดับความเสี่ยงที่กำหนดไว้สำหรับบัญชี

---

## ลายเซ็นเมธอด

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous
* ไม่เปิดออร์เดอร์
* ไม่กันเงินไว้
* ไม่เปลี่ยนสถานะบัญชี
* ส่งกลับเฉพาะค่า Margin ที่คำนวณได้

---

## 🧩 ตัวอย่างโค้ด — กำหนดขนาด Position ตามความเสี่ยง

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """คำนวณขนาด Position ตามเปอร์เซ็นต์ความเสี่ยง"""

    # ดึงข้อมูลสรุปบัญชี
    summary = await account.account_summary()

    # จำนวนเงินสูงสุดของความเสี่ยงที่ยอมรับได้
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"กำหนดขนาด Position ตามความเสี่ยงสำหรับ {symbol}:")
    print(f"  ยอดเงินคงเหลือ ของบัญชี: ${summary.account_balance:,.2f}")
    print(f"  ความเสี่ยง: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # ตรวจสอบ volume ที่เป็นไปได้หลายค่า
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'ปริมาณ':<10} {'Margin':<15} {'% of ยอดเงินคงเหลือ':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # ราคาที่คำนวณได้
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ดึง Balance ของบัญชี

```python
summary = await account.account_summary()
```

ในขั้นตอนนี้:

* ดึง Balance ปัจจุบันของบัญชี
* ใช้ค่านี้เป็นฐานในการคำนวณความเสี่ยง

นี่เป็นข้อมูลต้นทาง ไม่ใช่การดำเนินการเทรด

---

### 2️⃣ แปลงความเสี่ยงจากเปอร์เซ็นต์เป็นจำนวนเงิน

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

ตัวอย่าง:

* balance = $10,000
* risk = 2%
* ความเสี่ยงที่ยอมรับได้ = $200

นี่เป็น **ตรรกะทางธุรกิจที่ผู้ใช้กำหนดเองทั้งหมด** ไม่ใช่ส่วนหนึ่งของ API

---

### 3️⃣ กำหนดรายการเทรดสมมติ

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

สิ่งสำคัญที่ควรเข้าใจ:

* **ไม่ได้เปิดออร์เดอร์จริง**
* ใช้พารามิเตอร์เพื่อคำนวณเท่านั้น
* `open_price` อาจเป็นค่าที่สมมติขึ้น

request นี้อธิบายรายการเทรดที่ *วางแผนไว้* ไม่ใช่การดำเนินการจริง

---

### 4️⃣ คำนวณ Margin ที่ต้องใช้

```python
result = await account.order_calc_margin(request)
```

ในขั้นตอนนี้:

* server คำนวณ Margin
* นำการตั้งค่าบัญชี Symbol และประเภท Order มาคำนวณด้วย
* ส่งกลับตัวเลขหนึ่งค่า คือ `result.margin`

ระหว่างกระบวนการนี้ไม่มีการเปลี่ยนสถานะบัญชี

---

### 5️⃣ เปรียบเทียบกับความเสี่ยงที่ยอมรับได้

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

ในส่วนนี้ โค้ดของผู้ใช้จะ:

* เปรียบเทียบ Margin ที่คำนวณได้กับความเสี่ยงที่ยอมรับได้
* ตัดสินใจว่า volume นี้ยอมรับได้หรือไม่

API ไม่มีส่วนในขั้นตอนนี้

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`order_calc_margin()`**:

* คำนวณ Margin ที่ฝั่ง server
* ไม่เปิดออร์เดอร์
* ไม่กระทบบัญชี

**โค้ดของผู้ใช้**:

* กำหนดระดับความเสี่ยง
* เลือก volume
* ตีความผลลัพธ์
* ตัดสินใจเรื่องการเทรด

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบการทำงานที่ปลอดภัยและถูกต้อง:

> **วางแผนเทรด → คำนวณ Margin → ประเมินความเสี่ยง → ตัดสินใจ**

เมธอด `order_calc_margin()` มีไว้สำหรับขั้นตอนวางแผนโดยเฉพาะ จึงควรใช้ **ก่อนเปิดออร์เดอร์** ไม่ใช่หลังจากนั้น

เมธอดนี้ช่วยให้ตัดสินใจได้โดยไม่เสี่ยงเปลี่ยนสถานะบัญชี
