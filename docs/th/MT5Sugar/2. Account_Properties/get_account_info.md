# ดึงข้อมูลบัญชี (`get_account_info`)

> **เมธอด Sugar:** คืนข้อมูลบัญชีทั้งหมดในรูปแบบ dataclass ที่มีโครงสร้างชัดเจน

**ข้อมูล API:**

* **เมธอด:** `sugar.get_account_info()`
* **ค่าที่คืน:** `AccountInfo` dataclass ซึ่งมี 10 ฟิลด์
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ ข้อมูลขาเข้าและขาออก

| ข้อมูลขาเข้า | ชนิด | คำอธิบาย |
|-------|------|-------------|
| *ไม่มี* | - | ไม่ต้องระบุพารามิเตอร์ |

| ข้อมูลขาออก | ชนิด | คำอธิบาย |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | ข้อมูลบัญชีครบถ้วน |

**ฟิลด์ของ AccountInfo:**

- `login` (int) - หมายเลขบัญชี
- `balance` (float) - balance ของบัญชี
- `equity` (float) - equity ปัจจุบัน
- `profit` (float) - Floating P/L
- `margin` (float) - margin ที่ใช้ไป
- `free_margin` (float) - margin ที่ใช้ได้
- `margin_level` (float) - Margin level %
- `leverage` (int) - leverage ของบัญชี
- `currency` (str) - สกุลเงินของบัญชี
- `company` (str) - ชื่อ broker

---

## 🏛️ ข้อมูลสำคัญ

* **คืออะไร:** เมธอดเดียวที่ใช้ดึงข้อมูลบัญชีทั้งหมดได้ในครั้งเดียว
* **ทำไมจึงต้องใช้:** มีประสิทธิภาพกว่าการเรียกเมธอดแยกกันมากกว่า 10 ครั้ง
* **ข้อดี:** เรียก API เพียงครั้งเดียวแทนการส่งหลาย request

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_account_info()
    ↓ เรียกใช้
MT5Service.get_account_summary()
    ↓ เรียกใช้ multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ ส่งผ่าน gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ ไปยัง MT5 Terminal
```

**ขั้นตอนการทำงาน:**

1. **ชั้น Sugar:** เรียก service แล้วบรรจุผลลัพธ์ใน dataclass AccountInfo
2. **ชั้น Service:** เรียก gRPC ภายใน 5 ครั้ง แล้วคืนค่า AccountSummary
3. **ชั้น Account:** รวม account_summary() กับการเรียก account_info_double() อีก 4 ครั้ง
4. **ผลลัพธ์:** ภาพรวมข้อมูลบัญชีทั้งหมดใน dataclass เดียว

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ควรใช้เมื่อใด

**Dashboard บัญชี** — แสดงตัวชี้วัดของบัญชีทั้งหมด

**ตรวจสอบความเสี่ยง** — ตรวจสอบพารามิเตอร์หลายรายการพร้อมกัน

**Logging** — บันทึกสถานะบัญชีทั้งหมด

**ตัดสินใจ** — เข้าถึงข้อมูลทั้งหมดเพื่อใช้ประกอบตรรกะการเทรด

**เพิ่มประสิทธิภาพ** — ใช้แทนการเรียกแยกหลายครั้ง

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดึงข้อมูลบัญชีทั้งหมดในครั้งเดียว

```python
info = await sugar.get_account_info()

print(f"บัญชี:      {info.login}")
print(f"ยอดเงินคงเหลือ:      ${info.balance:.2f}")
print(f"มูลค่า Equity:       ${info.equity:.2f}")
print(f"กำไร:       ${info.profit:+.2f}")
print(f"Free Margin ที่เหลือ:  ${info.free_margin:.2f}")
print(f"ระดับ Margin: {info.margin_level:.2f}%")
print(f"อัตราทด:     1:{info.leverage}")
print(f"สกุลเงิน:     {info.currency}")
```

---

### 2) เปรียบเทียบวิธีที่มีประสิทธิภาพกับวิธีที่ไม่มีประสิทธิภาพ

```python
# ไม่มีประสิทธิภาพ: เรียกแยก 6 ครั้ง
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# มีประสิทธิภาพ: เรียกครั้งเดียวเพื่อดึงข้อมูลทั้งหมด
info = await sugar.get_account_info()
# เข้าถึงได้ด้วย info.balance, info.equity, info.margin และค่าอื่น ๆ
```

---

### 3) ตรวจสอบสถานะบัญชีอย่างครบถ้วน

```python
info = await sugar.get_account_info()

print("=" * 50)
print("รายงานสถานะบัญชี")
print("=" * 50)
print(f"โบรกเกอร์:        {info.company}")
print(f"บัญชี:       {info.login}")
print(f"สกุลเงิน:      {info.currency}")
print(f"อัตราทด:      1:{info.leverage}")
print("-" * 50)
print(f"ยอดเงินคงเหลือ:       ${info.balance:>12,.2f}")
print(f"มูลค่า Equity:        ${info.equity:>12,.2f}")
print(f"กำไร/ขาดทุน:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Margin ที่ใช้ไป:   ${info.margin:>12,.2f}")
print(f"Free Margin ที่เหลือ:   ${info.free_margin:>12,.2f}")
print(f"ระดับ Margin:  {info.margin_level:>11.2f}%")
print("=" * 50)

# ประเมินสถานะบัญชี
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"สถานะ: {status}")
```

---

## เมธอดที่เกี่ยวข้อง

**เมธอด getter สำหรับค่าแต่ละรายการ (มีประสิทธิภาพน้อยกว่า):**

* `get_balance()` - ดูเฉพาะ balance
* `get_equity()` - ดูเฉพาะ equity
* `get_margin()` - ดูเฉพาะ margin
* `get_free_margin()` - ดูเฉพาะ free margin
* `get_margin_level()` - ดูเฉพาะ margin level
* `get_floating_profit()` - ดูเฉพาะ P/L ลอยตัว

**แนวทางที่แนะนำ:**

```python
# หากต้องการเพียง 1–2 ค่า:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# หากต้องการตั้งแต่ 3 ค่าขึ้นไป:
info = await sugar.get_account_info()
# ใช้ info.balance, info.equity, info.margin และค่าอื่น ๆ
```

---

## ปัญหาที่พบบ่อย

### 1) เรียกหลายครั้งทั้งที่เรียกครั้งเดียวก็พอ

```python
# ผิด: สิ้นเปลืองการเรียก
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# ต้องส่ง gRPC แยกกัน 4 รอบ

# ถูกต้อง: มีประสิทธิภาพ
info = await sugar.get_account_info()
# เรียกครั้งเดียวแล้วเข้าถึงทุกฟิลด์ได้
```

### 2) ใช้ dataclass ไม่ถูกวิธี

```python
# ผิด: สร้างข้อมูลขึ้นใหม่ทั้งที่มีอยู่แล้ว
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# ใช้ info ได้โดยตรง

# ถูกต้อง: ใช้ dataclass ตามเดิม
info = await sugar.get_account_info()
print(f"ยอดเงินคงเหลือ: ${info.balance:.2f}")
print(f"มูลค่า Equity: ${info.equity:.2f}")
```

---

## เคล็ดลับ

1. **ใช้กับ Dashboard** — เหมาะสำหรับแสดงสถานะบัญชีทั้งหมด

2. **เก็บผลลัพธ์ไว้ใช้ซ้ำ** — หากต้องใช้หลายฟิลด์ ให้เรียกครั้งเดียวแล้วนำผลลัพธ์กลับมาใช้

3. **ข้อดีของ dataclass** — มี type hint และช่วยเติมโค้ดอัตโนมัติใน IDE

4. **ตรวจสอบสถานะ Margin** — ใช้ `margin_level` และ `free_margin` เพื่อติดตามความเสี่ยง

5. **ข้อดีของการเรียกครั้งเดียว** — มีประสิทธิภาพกว่าการเรียกเมธอดแยกหลายครั้ง

---

## 📚 ดูเพิ่มเติม

- [get_balance](get_balance.md) — ดึงยอดเงินคงเหลือปัจจุบัน
- [get_equity](get_equity.md) — ดึง Equity (Balance + P/L ลอยตัว)
- [get_margin](get_margin.md) — ดึง Margin ที่ใช้ไป
