# ดึงกำไรลอยตัว (`get_floating_profit`)

> **เมธอด Sugar:** คืน P/L ที่ยังไม่เกิดขึ้นจริงรวมจาก position ที่เปิดอยู่ทั้งหมด

**ข้อมูล API:**

* **เมธอด:** `sugar.get_floating_profit()`
* **ค่าที่คืน:** กำไร/ขาดทุนลอยตัว ชนิด `float`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ ข้อมูลขาเข้าและขาออก

| ข้อมูลขาเข้า | ชนิด | คำอธิบาย |
|-------|------|-------------|
| *ไม่มี* | - | ไม่ต้องระบุพารามิเตอร์ |

| ข้อมูลขาออก | ชนิด | คำอธิบาย |
|--------|------|-------------|
| `profit` | `float` | กำไรลอยตัวรวม (ค่าบวก) หรือขาดทุน (ค่าลบ) |

---

## 🏛️ ข้อมูลสำคัญ

* **คืออะไร:** ผลรวมกำไร/ขาดทุนที่ยังไม่เกิดขึ้นจริงจาก position ที่เปิดอยู่ทั้งหมด
* **ทำไมจึงต้องใช้:** ติดตามผลการเทรดแบบ ตามเวลาจริง โดยไม่ต้องปิด position
* **สูตร:** Floating P/L = Equity - Balance

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_floating_profit()
    ↓ เรียกใช้
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ เรียกใช้
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ ส่งผ่าน gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ ไปยัง MT5 Terminal
```

**ขั้นตอนการทำงาน:**

1. **ชั้น Sugar:** เรียก service โดยใช้ constant ACCOUNT_PROFIT
2. **ชั้น Service:** ขอ property profit จาก account
3. **ชั้น Account:** เรียก gRPC ไปยัง terminal
4. **ผลลัพธ์:** ผลรวม P/L ของ position ที่เปิดอยู่ทั้งหมด ซึ่งอัปเดตทุก Tick

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ควรใช้เมื่อใด

**ติดตามผลการเทรด** — ติดตามกำไรโดยไม่ต้องปิด position

**จัดการความเสี่ยง** — ตรวจสอบว่าผลขาดทุนเกินขีดจำกัดหรือไม่

**ตัดสินใจ Take Profit** — พิจารณาว่าควรปิด position ที่มีกำไรเมื่อใด

**ติดตาม Stop Loss** — ตรวจสอบว่าผลขาดทุนยังอยู่ในเกณฑ์ที่ยอมรับได้หรือไม่

**แสดงบน Dashboard** — แสดง P/L บัญชีแบบ ตามเวลาจริง

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ตรวจสอบ P/L ลอยตัวเบื้องต้น

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"กำไร: +${profit:.2f}")
else:
    print(f"ขาดทุน: ${profit:.2f}")

# Output: Profit: +$125.50
```

---

### 2) ติดตามผลการเทรดเทียบกับ Balance

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# ตรวจสอบว่า equity ควรเท่ากับ balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Starting ยอดเงินคงเหลือ: ${balance:.2f}")
print(f"P/L ลอยตัว:     ${floating_pl:+.2f}")
print(f"มูลค่า Equity ปัจจุบัน:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"ผลตอบแทน:           {profit_percent:+.2f}%")
```

---

### 3) จัดการความเสี่ยง: ปิดเมื่อขาดทุนเกินขีดจำกัด

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"ยอดเงินคงเหลือ:      ${balance:.2f}")
print(f"P/L ลอยตัว: ${floating_pl:+.2f}")
print(f"ขาดทุนสูงสุด:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("ขาดทุนเกินขีดจำกัด กำลังปิด Position ทั้งหมด")
    await sugar.close_all_positions()
```

---

## เมธอดที่เกี่ยวข้อง

**เมธอดติดตาม P/L:**

* `get_balance()` - เงินทุนเริ่มต้นรวมกับผลจากรายการที่ปิดแล้ว
* `get_equity()` - Balance รวม P/L ลอยตัว
* `get_total_profit()` - ชื่อเรียกอีกแบบของ get_floating_profit()
* `get_profit_by_symbol()` - P/L ของ symbol ที่ระบุ
* `get_profit()` - กำไรย้อนหลังตามช่วงเวลา

**ความสัมพันธ์ของ P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# ทั้งสองวิธีนี้ให้ผลเท่ากัน:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## ปัญหาที่พบบ่อย

### 1) สับสนระหว่างกำไรลอยตัวกับกำไรที่เกิดขึ้นจริง

```python
# ผิด: กำไรลอยตัวยังไม่ใช่กำไรที่เกิดขึ้นจริง
floating_pl = await sugar.get_floating_profit()
print(f"กำไรที่ได้: ${floating_pl:.2f}")  # ยังไม่ใช่!

# ถูกต้อง: กำไรจะเกิดขึ้นจริงเมื่อปิด Position แล้ว
balance_before = await sugar.get_balance()
# ... ปิด Position ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"กำไรที่เกิดขึ้นจริง: ${realized_profit:.2f}")
```

### 2) ไม่จัดการค่าติดลบ

```python
# ผิด: คิดว่ากำไรเป็นค่าบวกเสมอ
profit = await sugar.get_floating_profit()
print(f"กำไร: ${profit:.2f}")  # อาจทำให้สับสนเมื่อค่าเป็นลบ!

# ถูกต้อง: แสดงเครื่องหมายให้ชัดเจน
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"กำไร: +${profit:.2f}")
else:
    print(f"ขาดทุน: ${profit:.2f}")
```

---

## เคล็ดลับ

1. **อัปเดตแบบ ตามเวลาจริง** — Floating P/L เปลี่ยนแปลงตามราคาในแต่ละ Tick

2. **ยังไม่เกิดขึ้นจริงจนกว่าจะปิด** — กำไรลอยตัวอาจหายไปก่อนปิด Position

3. **ใช้ติดตามสถานะ** — ติดตามค่าได้ แต่อย่าใช้เป็นข้อมูลเดียวในการตัดสินใจ

4. **สูตร Equity** — Equity = Balance + Floating P/L เสมอ

5. **ติดตามแยกตาม Symbol** — ใช้ `get_profit_by_symbol()` เพื่อดูแต่ละ Symbol

---

## 📚 ดูเพิ่มเติม

- [get_equity](get_equity.md) — ดึง Equity (Balance + P/L ลอยตัว)
- [get_balance](get_balance.md) — ดึงยอดเงินคงเหลือปัจจุบัน
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) — ดึงกำไรของ Symbol ที่ระบุ
