# ดึงระดับ Margin (`get_margin_level`)

> **เมธอด Sugar:** คืนระดับ Margin เป็นเปอร์เซ็นต์ (Equity/Margin × 100) ด้วยการเรียกเพียงบรรทัดเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.get_margin_level()`
* **ค่าที่คืน:** ระดับ Margin ชนิด `float` (เปอร์เซ็นต์)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ ข้อมูลขาเข้าและขาออก

| ข้อมูลขาเข้า | ชนิด | คำอธิบาย |
|-------|------|-------------|
| *ไม่มี* | - | ไม่ต้องระบุพารามิเตอร์ |

| ข้อมูลขาออก | ชนิด | คำอธิบาย |
|--------|------|-------------|
| `margin_level` | `float` | ระดับ Margin เป็นเปอร์เซ็นต์ |

---

## 🏛️ ข้อมูลสำคัญ

* **คืออะไร:** อัตราส่วน Equity ต่อ Margin ที่ใช้ไป โดยแสดงเป็นเปอร์เซ็นต์
* **ทำไมจึงต้องใช้:** ติดตามสถานะบัญชีและหลีกเลี่ยง margin call
* **สูตร:** Margin Level = (Equity / Margin ที่ใช้ไป) × 100

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_margin_level()
    ↓ เรียกใช้
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ เรียกใช้
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ ส่งผ่าน gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ ไปยัง MT5 Terminal
```

**ขั้นตอนการทำงาน:**

1. **ชั้น Sugar:** เรียก service โดยใช้ constant ACCOUNT_MARGIN_LEVEL
2. **ชั้น Service:** ขอ property ระดับ Margin
3. **ชั้น Account:** เรียก gRPC ไปยัง terminal
4. **ผลลัพธ์:** ระดับ Margin ที่ MT5 คำนวณไว้แล้ว

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ควรใช้เมื่อใด

**ติดตามความเสี่ยง** — ตรวจสอบความปลอดภัยของบัญชีอย่างต่อเนื่อง

**ป้องกัน Stop-out** — หลีกเลี่ยงการถูกบังคับปิด Position

**จัดการ Position** — ตัดสินใจว่าจะปิดหรือลด Position เมื่อใด

**ขีดจำกัดการเทรด** — กำหนดระดับ Margin ขั้นต่ำ

**ระบบอัตโนมัติ** — เรียกใช้การแจ้งเตือนหรือ action ตามระดับ Margin

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ตรวจสอบระดับ Margin เบื้องต้น

```python
margin_level = await sugar.get_margin_level()
print(f"ระดับ Margin: {margin_level:.2f}%")

if margin_level < 200:
    print("WARNING: ระดับ Margin ต่ำ")
# Output: Margin Level: 450.00%
```

---

### 2) จัดการ position ตามความเสี่ยง

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("CRITICAL: ใกล้ถึง Stop-out แล้ว!")
    # ปิด Position ที่ขาดทุน
    await sugar.close_all_positions()
elif margin_level < 200:
    print("WARNING: ลดความเสี่ยงลง")
    # ปิด Position ครึ่งหนึ่ง
elif margin_level > 500:
    print("เทรดได้อย่างปลอดภัย")
```

---

### 3) Dashboard แสดงข้อมูล Margin ครบถ้วน

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("Dashboard สถานะ Margin")
print("=" * 40)
print(f"มูลค่า Equity:        ${equity:>10,.2f}")
print(f"Margin ที่ใช้ไป:   ${margin:>10,.2f}")
print(f"Free Margin ที่เหลือ:   ${free_margin:>10,.2f}")
print(f"ระดับ Margin:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"สถานะ: {status}")
```

---

## เมธอดที่เกี่ยวข้อง

**เมธอดวิเคราะห์ Margin:**

* `get_equity()` - มูลค่ารวมของบัญชี
* `get_margin()` - margin ที่ใช้ไป
* `get_free_margin()` - margin ที่ใช้ได้
* `get_balance()` - balance ของบัญชี
* `get_account_info()` - ข้อมูลบัญชีทั้งหมดในครั้งเดียว

**ทำความเข้าใจระดับ Margin:**
```python
# คำนวณด้วยตนเอง
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# หรือดึงค่าจาก MT5 โดยตรง
margin_level = await sugar.get_margin_level()

# ค่าทั้งสองควรตรงกัน
```

---

## ปัญหาที่พบบ่อย

### 1) ไม่เข้าใจเกณฑ์ระดับ Margin

```python
# ผิด: ไม่ทราบขีดจำกัดของโบรกเกอร์
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("ต้องปิด Position")  # ช้าเกินไป!

# ถูกต้อง: ลงมือจัดการตั้งแต่เนิ่น ๆ
if margin_level < 200:
    print("ลดความเสี่ยงลงทันที")
elif margin_level < 100:
    print("CRITICAL: ปิด Position ทันที")
```

### 2) มองข้ามกรณีที่ Margin เป็นศูนย์

```python
# ผิด: เกิดการหารด้วยศูนย์เมื่อไม่มี Position
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # เกิด error หาก margin = 0!

# ถูกต้อง: ใช้ get_margin_level() หรือตรวจสอบก่อน
margin_level = await sugar.get_margin_level()
# หรือคำนวณเองโดยตรวจสอบก่อน:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## เคล็ดลับ

1. **เกณฑ์ของโบรกเกอร์** — Stop-out มักอยู่ที่ 20–50% และ margin call ที่ 80–100%

2. **ติดตามอย่างต่อเนื่อง** — ระหว่างเทรดจริงควรตรวจสอบทุกสองสามนาที

3. **ตั้งการแจ้งเตือน** — เตือนเมื่อระดับอยู่ที่ 200%, 150% และ 100%

4. **จัดการตั้งแต่เนิ่น ๆ** — อย่ารอจนเกิด margin call ให้ลด Position เมื่อระดับอยู่ที่ 200%

5. **ศูนย์ = ไม่มี Position** — Margin Level เป็น 0 เมื่อไม่มี Position ที่เปิดอยู่

---

## 📚 ดูเพิ่มเติม

- [get_margin](get_margin.md) — ดึง Margin ที่ใช้ไป
- [get_free_margin](get_free_margin.md) — ดึง Margin ที่พร้อมใช้เทรด
- [get_equity](get_equity.md) — ดึง Equity (Balance + P/L ลอยตัว)
