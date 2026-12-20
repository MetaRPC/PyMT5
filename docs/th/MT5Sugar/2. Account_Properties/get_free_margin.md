# ดึง Free Margin (`get_free_margin`)

> **เมธอด Sugar:** คืน Margin ที่พร้อมใช้เปิด position ใหม่ด้วยการเรียกเพียงบรรทัดเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.get_free_margin()`
* **ค่าที่คืน:** Free Margin ชนิด `float`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ ข้อมูลขาเข้าและขาออก

| ข้อมูลขาเข้า | ชนิด | คำอธิบาย |
|-------|------|-------------|
| *ไม่มี* | - | ไม่ต้องระบุพารามิเตอร์ |

| ข้อมูลขาออก | ชนิด | คำอธิบาย |
|--------|------|-------------|
| `free_margin` | `float` | Margin ที่พร้อมใช้เทรด |

---

## 🏛️ ข้อมูลสำคัญ

* **คืออะไร:** Equity ลบด้วย Margin ที่ใช้ไป คือเงินที่เหลือสำหรับเปิด position ใหม่
* **ทำไมจึงต้องใช้:** ตรวจสอบว่า Margin เพียงพอก่อนเปิดคำสั่งเทรด
* **สูตร:** Free Margin = Equity - Margin ที่ใช้ไป

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_free_margin()
    ↓ เรียกใช้
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ เรียกใช้
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ ส่งผ่าน gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ ไปยัง MT5 Terminal
```

**ขั้นตอนการทำงาน:**

1. **ชั้น Sugar:** เรียก service โดยใช้ constant ACCOUNT_MARGIN_FREE
2. **ชั้น Service:** ขอ property ที่ระบุจาก account
3. **ชั้น Account:** เรียก gRPC พร้อม property enum
4. **ผลลัพธ์:** Margin ที่พร้อมใช้ซึ่ง MT5 คำนวณให้

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ควรใช้เมื่อใด

**ก่อนเทรด** — ตรวจสอบทุกครั้งก่อนเปิด position ใหม่

**กำหนดขนาด Position** — คำนวณ Volume สูงสุดที่ปลอดภัย

**จัดการความเสี่ยง** — รักษา Margin สำรองให้เพียงพอ

**หลาย Order** — ตรวจสอบ Margin สำหรับคำสั่งที่วางแผนไว้

**ป้องกันความล้มเหลว** — หลีกเลี่ยง error "not enough money"

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ตรวจสอบก่อนเปิด position

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Margin ไม่เพียงพอสำหรับเทรด")
    return

# ดำเนินการต่อได้อย่างปลอดภัย
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) คำนวณขนาด position สูงสุด

```python
free_margin = await sugar.get_free_margin()
# สมมติว่า 1 lot ใช้ Margin ประมาณ 1000
max_lots = free_margin / 1000

print(f"Free Margin ที่เหลือ:  ${free_margin:.2f}")
print(f"จำนวน Lot สูงสุด:     {max_lots:.2f}")

# ทางที่ดีกว่า: ใช้ calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) ติดตามสถานะ Margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"มูลค่า Equity:       ${equity:.2f}")
print(f"Margin ที่ใช้ไป:  ${margin:.2f}")
print(f"Free Margin ที่เหลือ:  ${free_margin:.2f}")
print(f"ระดับ Margin: {margin_level:.0f}%")

if free_margin < 500:
    print("WARNING: Free Margin ที่เหลือ ต่ำ!")
```

---

## เมธอดที่เกี่ยวข้อง

**เมธอดเกี่ยวกับ Margin:**

* `get_margin()` - Margin ที่กำลังใช้อยู่
* `get_equity()` - มูลค่ารวมของบัญชี
* `get_margin_level()` - ระดับ Margin เป็นเปอร์เซ็นต์
* `calculate_required_margin()` - คำนวณ margin สำหรับคำสั่งซื้อขายที่วางแผนไว้
* `can_open_position()` - ตรวจสอบว่าสามารถส่งคำสั่งซื้อขายได้หรือไม่

**รูปแบบการตรวจสอบ Margin:**
```python
# ตรวจสอบด้วยตนเอง
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # เทรดได้อย่างปลอดภัย
    pass

# หรือใช้ helper
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## ปัญหาที่พบบ่อย

### 1) ไม่ตรวจสอบ Margin ก่อนเทรด

```python
# ผิด: เทรดโดยไม่ตรวจสอบ Margin
ticket = await sugar.buy_market("EURUSD", 1.0)  # อาจล้มเหลว!

# ถูกต้อง: ตรวจ Free Margin ที่เหลือ ก่อน
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # เป็นค่าประมาณคร่าว ๆ
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) ใช้ค่า Margin ที่ล้าสมัย

```python
# ผิด: ตรวจสอบครั้งเดียวแล้วนำค่ามาใช้ซ้ำ
free_margin = await sugar.get_free_margin()
# ... ในภายหลัง ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # ค่า Margin อาจเปลี่ยนไปแล้ว!

# ถูกต้อง: ตรวจสอบก่อนเทรดทุกครั้ง
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## เคล็ดลับ

1. **ตรวจสอบทุกครั้ง** — อย่าเทรดโดยไม่ตรวจ Free Margin

2. **ใช้ calculate_required_margin()** — แม่นยำกว่าการประเมินคร่าว ๆ

3. **เผื่อ Margin สำรอง** — อย่าใช้ Free Margin ทั้งหมด ควรเหลือไว้ 20–30% เพื่อความปลอดภัย

4. **Margin เปลี่ยนแปลงได้** — Free Margin อัปเดตตามราคาในทุก Tick

5. **ใช้ can_open_position()** — ตรวจสอบ Margin ร่วมกับเงื่อนไขอื่น

---

## 📚 ดูเพิ่มเติม

- [get_margin](get_margin.md) — ดึง Margin ที่ใช้ไป
- [get_margin_level](get_margin_level.md) — ดึงระดับ Margin เป็นเปอร์เซ็นต์
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — คำนวณ Margin ที่ต้องใช้สำหรับการเทรด
