# ดึง Equity ของบัญชี (`get_equity`)

> **เมธอด Sugar:** คืน Equity ปัจจุบัน (balance + P/L ลอยตัว) ด้วยการเรียกเพียงบรรทัดเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.get_equity()`
* **ค่าที่คืน:** Equity ปัจจุบัน ชนิด `float`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_equity(self) -> float
```

---

## ℹ️ ข้อมูลขาเข้าและขาออก

| ข้อมูลขาเข้า | ชนิด | คำอธิบาย |
|-------|------|-------------|
| *ไม่มี* | - | ไม่ต้องระบุพารามิเตอร์ |

| ข้อมูลขาออก | ชนิด | คำอธิบาย |
|--------|------|-------------|
| `equity` | `float` | Equity ปัจจุบัน (Balance + กำไรลอยตัว) |

---

## 🏛️ ข้อมูลสำคัญ

* **คืออะไร:** มูลค่าปัจจุบันของบัญชี ซึ่งรวมกำไร/ขาดทุนลอยตัวของ position ที่เปิดอยู่
* **ทำไมจึงต้องใช้:** ดูมูลค่าบัญชีแบบ ตามเวลาจริง คำนวณระดับ Margin และจัดการความเสี่ยง
* **สูตร:** Equity = Balance + กำไรลอยตัว - ขาดทุนลอยตัว

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_equity()
    ↓ เรียกใช้
MT5Service.get_account_summary()
    ↓ เรียกใช้
MT5Account.account_summary()
    ↓ ส่งผ่าน gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ ไปยัง MT5 Terminal
```

**ขั้นตอนการทำงาน:**

1. **ชั้น Sugar:** เมธอด async แบบง่ายที่ดึงฟิลด์ equity
2. **ชั้น Service:** คืน dataclass AccountSummary
3. **ชั้น Account:** เรียก gRPC ไปยัง terminal
4. **ผลลัพธ์:** Balance รวมกับ P/L ของ position ที่เปิดอยู่ทั้งหมด

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ควรใช้เมื่อใด

**การจัดการความเสี่ยง** — คำนวณระดับ Margin และเงินที่พร้อมใช้

**ติดตาม Position** — ติดตามมูลค่าบัญชีแบบ ตามเวลาจริง

**ป้องกัน Stop-out** — ติดตาม Equity เพื่อหลีกเลี่ยง margin call

**ติดตามผลการเทรด** — ดูมูลค่าบัญชีรวมถึงคำสั่งที่เปิดอยู่

**ก่อนเทรด** — ตรวจสอบว่า Equity เพียงพอสำหรับ position ใหม่

---

## 🔗 ตัวอย่างการใช้งาน

### 1) การใช้งานพื้นฐาน

```python
equity = await sugar.get_equity()
print(f"มูลค่า Equity: ${equity:.2f}")
# Output: Equity: $10250.50
```

---

### 2) เปรียบเทียบ Balance กับ Equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"ยอดเงินคงเหลือ:      ${balance:.2f}")
print(f"มูลค่า Equity:       ${equity:.2f}")
print(f"P/L ลอยตัว: ${floating_pl:+.2f}")

# Output:
# Balance:      $10000.00
# Equity:       $10250.50
# Floating P/L: +$250.50
```

---

### 3) ติดตามระดับ Margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"มูลค่า Equity:        ${equity:.2f}")
    print(f"Margin:        ${margin:.2f}")
    print(f"ระดับ Margin:  {margin_level:.2f}%")

    if margin_level < 100:
        print("WARNING: ระดับ Margin ต่ำ!")
```

---

## เมธอดที่เกี่ยวข้อง

**เมธอดอ่านมูลค่าบัญชี:**

* `get_balance()` - Balance โดยไม่รวม position ที่เปิดอยู่
* `get_floating_profit()` - เฉพาะ P/L จาก position ที่เปิดอยู่
* `get_margin()` - margin ที่ใช้ไป
* `get_margin_level()` - ระดับ Margin เป็นเปอร์เซ็นต์
* `get_account_info()` - ข้อมูลบัญชีทั้งหมดในครั้งเดียว

**ความแตกต่างหลัก:**
```python
# ยอดเงินคงเหลือ: เงินตั้งต้นบวกกำไร/ขาดทุนจากรายการที่ปิดแล้ว
balance = await sugar.get_balance()

# มูลค่า Equity: ยอดเงินคงเหลือ + P/L ลอยตัว (สะท้อนมูลค่าจริง)
equity = await sugar.get_equity()

# ส่วนต่างคือ P/L ของ Position ที่เปิดอยู่
floating = equity - balance
```

---

## ปัญหาที่พบบ่อย

### 1) ใช้ Balance แทน Equity ในการตรวจสอบ Margin

```python
# ผิด: ยอดเงินคงเหลือ ไม่สะท้อนผลของ Position ที่เปิดอยู่
balance = await sugar.get_balance()
if balance < 1000:
    print("เงินไม่เพียงพอ")  # อาจไม่ถูกต้อง!

# ถูกต้อง: มูลค่า Equity แสดงมูลค่าบัญชีจริง
equity = await sugar.get_equity()
if equity < 1000:
    print("เงินไม่เพียงพอ")  # ตรวจสอบได้ถูกต้อง
```

### 2) ไม่คำนึงถึงผลขาดทุนลอยตัว

```python
# ผิด: ตรวจสอบเฉพาะ ยอดเงินคงเหลือ
balance = await sugar.get_balance()
print(f"มีเงิน ${balance:.2f}")  # อาจทำให้เข้าใจผิดเมื่อ Position ขาดทุน

# ถูกต้อง: ตรวจสอบ มูลค่า Equity เพื่อดูมูลค่าจริง
equity = await sugar.get_equity()
print(f"มูลค่าจริง: ${equity:.2f}")  # แสดงสถานการณ์จริง
```

---

## เคล็ดลับ

1. **Equity สะท้อนมูลค่าปัจจุบัน** — ใช้ Equity เพื่อดูมูลค่าบัญชีปัจจุบัน

2. **สูตร Margin Level** — (Equity / Margin) × 100

3. **ระวัง Stop-out** — โบรกเกอร์จะปิด Position เมื่อ Margin Level ต่ำกว่าเกณฑ์ (โดยทั่วไป 20–50%)

4. **ใช้ get_account_info()** — ดึง Equity, Balance และ Margin ได้พร้อมกัน

5. **ติดตาม Equity** — ดูการเปลี่ยนแปลงตามเวลาเพื่อวัดผลการเทรด

---

## 📚 ดูเพิ่มเติม

- [get_balance](get_balance.md) — ดึงยอดเงินคงเหลือปัจจุบัน
- [get_floating_profit](get_floating_profit.md) — ดึงกำไร/ขาดทุนลอยตัวปัจจุบัน
- [get_margin_level](get_margin_level.md) — ดึงระดับ Margin เป็นเปอร์เซ็นต์
