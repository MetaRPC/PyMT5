# ดึง Margin ที่ใช้ไป (`get_margin`)

> **เมธอด Sugar:** คืน Margin ที่ใช้อยู่ (เงินที่ถูกกันไว้) ด้วยการเรียกเพียงบรรทัดเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.get_margin()`
* **ค่าที่คืน:** Margin ที่ใช้ไป ชนิด `float`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_margin(self) -> float
```

---

## ℹ️ ข้อมูลขาเข้าและขาออก

| ข้อมูลขาเข้า | ชนิด | คำอธิบาย |
|-------|------|-------------|
| *ไม่มี* | - | ไม่ต้องระบุพารามิเตอร์ |

| ข้อมูลขาออก | ชนิด | คำอธิบาย |
|--------|------|-------------|
| `margin` | `float` | Margin ที่กำลังใช้อยู่ |

---

## 🏛️ ข้อมูลสำคัญ

* **คืออะไร:** ผลรวม Margin ที่ถูกกันไว้สำหรับ position ที่เปิดอยู่ทั้งหมด
* **ทำไมจึงต้องใช้:** ตรวจสอบ Margin ที่เหลือก่อนเปิดคำสั่งใหม่ และคำนวณระดับ Margin
* **สูตร:** Margin รวมที่ต้องใช้เพื่อคง position ปัจจุบันที่เปิดอยู่

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_margin()
    ↓ เรียกใช้
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ เรียกใช้
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ ส่งผ่าน gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ ไปยัง MT5 Terminal
```

**ขั้นตอนการทำงาน:**

1. **ชั้น Sugar:** เรียก service โดยใช้ constant ACCOUNT_MARGIN
2. **ชั้น Service:** เรียก account ด้วย property_id ของ Margin
3. **ชั้น Account:** เรียก gRPC พร้อม property enum ที่ระบุ
4. **ผลลัพธ์:** Margin ที่ใช้ไปในรูปแบบ float

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ควรใช้เมื่อใด

**ก่อนเทรด** — ตรวจสอบว่ามี Free Margin สำหรับ position ใหม่หรือไม่

**จัดการความเสี่ยง** — ติดตามการใช้ Margin เทียบกับขนาดบัญชี

**คำนวณระดับ Margin** — คำนวณ (Equity / Margin) * 100

**กำหนดขนาด Position** — ตรวจสอบไม่ให้ใช้ Margin เกินขีดจำกัด

**หลาย Position** — ติดตาม Margin รวมที่ต้องใช้

---

## 🔗 ตัวอย่างการใช้งาน

### 1) การใช้งานพื้นฐาน

```python
margin = await sugar.get_margin()
print(f"Margin ที่ใช้ไป: ${margin:.2f}")
# Output: Used Margin: $500.00
```

---

### 2) ตรวจสอบ Margin ที่เหลือก่อนเทรด

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"มูลค่า Equity:        ${equity:.2f}")
print(f"Margin ที่ใช้ไป:   ${margin:.2f}")
print(f"Free Margin ที่เหลือ:   ${free_margin:.2f}")

if free_margin < 100:
    print("Free Margin ที่เหลือ ไม่เพียงพอสำหรับเทรด")
```

---

### 3) คำนวณระดับ Margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"ระดับ Margin: {margin_level:.2f}%")

    if margin_level < 200:
        print("WARNING: ระดับ Margin ต่ำ")
    elif margin_level < 100:
        print("DANGER: เสี่ยงต่อ Stop-out!")
else:
    print("ไม่มี Position ที่เปิดอยู่")
```

---

## เมธอดที่เกี่ยวข้อง

**เมธอดเกี่ยวกับ Margin:**

* `get_free_margin()` - Margin ที่พร้อมใช้เทรด
* `get_margin_level()` - ระดับ Margin เป็นเปอร์เซ็นต์
* `get_equity()` - มูลค่าบัญชีปัจจุบัน
* `calculate_required_margin()` - คำนวณ margin สำหรับคำสั่งซื้อขายที่วางแผนไว้
* `get_account_info()` - ข้อมูลบัญชีทั้งหมดรวมถึง margin

**การคำนวณ Margin:**

```python
# คำนวณด้วยตนเอง
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# หรือใช้เมธอดที่เตรียมไว้
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## ปัญหาที่พบบ่อย

### 1) สับสนระหว่าง Margin กับ Balance

```python
# ผิด: Margin ไม่ใช่ ยอดเงินคงเหลือ
margin = await sugar.get_margin()
print(f"มีเงิน ${margin:.2f}")  # เงินส่วนนี้ถูกกันไว้ จึงยังใช้ไม่ได้!

# ถูกต้อง: ใช้ ยอดเงินคงเหลือ หรือ มูลค่า Equity
balance = await sugar.get_balance()
print(f"ยอดเงินคงเหลือ: ${balance:.2f}")
```

### 2) ไม่ตรวจสอบ Margin ก่อนเทรด

```python
# ผิด: เปิดคำสั่งเทรดโดยไม่ตรวจสอบ Margin
ticket = await sugar.buy_market("EURUSD", 1.0)  # อาจล้มเหลว!

# ถูกต้อง: ตรวจ Free Margin ที่เหลือ ก่อน
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Margin ไม่เพียงพอ")
```

---

## เคล็ดลับ

1. **Margin เป็นศูนย์ = ไม่มี Position** — เมื่อไม่มี Position ที่เปิดอยู่ Margin จะเป็น 0

2. **Leverage มีผลต่อ Margin** — Leverage ต่ำลงหมายถึงต้องใช้ Margin มากขึ้น

3. **ติดตาม Margin Level** — รักษาให้อยู่สูงกว่า 200% เพื่อความปลอดภัย

4. **ใช้ get_free_margin()** — สะดวกกว่าคำนวณ Equity ลบ Margin เอง

5. **คำนวณก่อนเทรด** — ใช้ `calculate_required_margin()` เพื่อวางแผนคำสั่ง

---

## 📚 ดูเพิ่มเติม

- [get_free_margin](get_free_margin.md) — ดึง Margin ที่พร้อมใช้เทรด
- [get_margin_level](get_margin_level.md) — ดึงระดับ Margin เป็นเปอร์เซ็นต์
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — คำนวณ Margin ที่ต้องใช้สำหรับการเทรด
