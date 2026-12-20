# ดึงยอดเงินคงเหลือของบัญชี (`get_balance`)

> **เมธอด Sugar:** คืนยอดเงินคงเหลือปัจจุบันของบัญชีด้วยการเรียกเพียงบรรทัดเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.get_balance()`
* **ค่าที่คืน:** ยอดเงินคงเหลือปัจจุบัน ชนิด `float`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_balance(self) -> float
```

---

## ℹ️ ข้อมูลขาเข้าและขาออก

| ข้อมูลขาเข้า | ชนิด | คำอธิบาย |
|-------|------|-------------|
| *ไม่มี* | - | ไม่ต้องระบุพารามิเตอร์ |

| ข้อมูลขาออก | ชนิด | คำอธิบาย |
|--------|------|-------------|
| `balance` | `float` | ยอดเงินคงเหลือปัจจุบันของบัญชี |

---

## 🏛️ ข้อมูลสำคัญ

* **คืออะไร:** อ่านยอดเงินคงเหลือในบัญชี โดยยังไม่รวมผลของ position ที่เปิดอยู่
* **ทำไมจึงต้องใช้:** ตรวจสอบเงินที่มี คำนวณจำนวนเงินสำหรับความเสี่ยง และตรวจสอบก่อนเทรด
* **ข้อสังเกต:** Balance <= Equity (Equity รวม P/L ลอยตัวแล้ว)

---

## ⚡ การทำงานเบื้องหลัง

เมธอดนี้แสดงให้เห็นการทำงานของสถาปัตยกรรม 3 ชั้น:

```
MT5Sugar.get_balance()
    ↓ เรียกใช้
MT5Service.get_account_summary()
    ↓ เรียกใช้
MT5Account.account_summary()
    ↓ ส่งผ่าน gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ ไปยัง MT5 Terminal
```

**ขั้นตอนการทำงาน:**

1. **ชั้น Sugar:** เมธอด async แบบง่ายที่ไม่มีพารามิเตอร์
2. **ชั้น Service:** เรียก `account_summary()` แล้วดึงฟิลด์ `balance` จาก dataclass AccountSummary
3. **ชั้น Account:** เรียก gRPC ไปยัง MT5 terminal และคืนออบเจ็กต์ protobuf Data
4. **ผลลัพธ์:** ค่า float ที่พร้อมนำไปใช้

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ควรใช้เมื่อใด

**ก่อนเทรด** — ตรวจสอบว่ามีเงินเพียงพอหรือไม่

**คำนวณความเสี่ยง** — คำนวณขนาด position จาก Balance

**ติดตามสถานะ** — ติดตามมูลค่าบัญชี

**รายงาน** — สร้างรายงานบัญชี

**ตรวจสอบความพร้อม** — ยืนยันว่ามีเงินเพียงพอสำหรับเทรด

---

## 🔗 ตัวอย่างการใช้งาน

### 1) การใช้งานพื้นฐาน

```python
balance = await sugar.get_balance()
print(f"ยอดเงินคงเหลือ: ${balance:.2f}")
# Output: Balance: $10000.00
```

---

### 2) ตรวจสอบก่อนเทรด

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("ยอดเงินคงเหลือ ไม่เพียงพอสำหรับเทรด")
    return

print("ยอดเงินคงเหลือ เพียงพอ กำลังดำเนินการเทรด")
```

---

### 3) คำนวณจำนวนเงินสำหรับความเสี่ยง

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"ยอดเงินคงเหลือ:     ${balance:.2f}")
print(f"ความเสี่ยง (2%):   ${risk_amount:.2f}")

# ทางที่ดีกว่า: ใช้ calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"ขนาด Lot:    {lot_size:.2f}")
```

---

## เมธอดที่เกี่ยวข้อง

**เมธอดอื่นที่เกี่ยวกับ Balance:**

* `get_equity()` - Balance รวม P/L ลอยตัว
* `get_margin()` - margin ที่ใช้ไป
* `get_free_margin()` - Margin ที่พร้อมใช้เทรด
* `get_floating_profit()` - กำไร/ขาดทุนลอยตัวปัจจุบัน
* `get_account_info()` - ดูข้อมูลบัญชีทั้งหมดในครั้งเดียว

**รูปแบบที่แนะนำ:**

```python
# แทนการเรียก get_balance, get_equity และเมธอดอื่นแยกกัน:
account_info = await sugar.get_account_info()
# ตอนนี้มี balance, equity, margin, free_margin, profit และค่าอื่น ๆ พร้อมใช้
```

---

## ปัญหาที่พบบ่อย

### 1) สับสนระหว่าง Balance กับ Equity

```python
# ผิด: ใช้ ยอดเงินคงเหลือ ทั้งที่ต้องใช้ มูลค่า Equity
balance = await sugar.get_balance()  # ไม่รวม position ที่เปิดอยู่!

# ถูกต้อง: ใช้ มูลค่า Equity เพื่อดูมูลค่าบัญชีรวม
equity = await sugar.get_equity()  # รวม P/L ลอยตัว
```

### 2) ไม่ได้ใช้ await

```python
# ผิด: ลืมใช้ await
balance = sugar.get_balance()  # ส่งกลับ coroutine ไม่ใช่ float!

# ถูกต้อง: ใช้ await กับเมธอด async เสมอ
balance = await sugar.get_balance()
```

---

## เคล็ดลับ

1. **ใช้ get_account_info()** — มีประสิทธิภาพกว่าการเรียกหลายเมธอด

2. **ใช้ Balance คำนวณความเสี่ยง** — ใช้ Balance (ไม่ใช่ Equity) ในการกำหนดขนาด Position

3. **ตรวจสอบก่อนเทรด** — ยืนยันว่ามี Balance เพียงพอทุกครั้ง

4. **ติดตามการเปลี่ยนแปลง** — ดูการเปลี่ยนแปลงของ Balance เพื่อวัดผลการเทรด

5. **Equity สะท้อนมูลค่าปัจจุบัน** — Balance เป็นยอดเดิม ส่วน Equity เป็นมูลค่าปัจจุบัน

---

## 📚 ดูเพิ่มเติม

- [get_equity](get_equity.md) — ดึง Equity (Balance + P/L ลอยตัว)
- [get_account_info](get_account_info.md) — ดึงข้อมูลบัญชีทั้งหมดในครั้งเดียว
