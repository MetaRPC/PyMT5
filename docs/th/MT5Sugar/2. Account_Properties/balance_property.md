# property balance (`balance`)

> **property แบบ async:** รูปแบบการเรียกอีกแบบของ `get_balance()`

**ข้อมูล API:**

* **property:** `await sugar.balance`
* **ค่าที่คืน:** ยอดเงินคงเหลือปัจจุบัน ชนิด `float`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบ property

```python
@property
async def balance(self) -> float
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

* **คืออะไร:** รูปแบบ Property ของ Python สำหรับอ่านยอดเงินคงเหลือ
* **ทำไมจึงใช้:** รูปแบบกระชับและเป็นธรรมชาติตามแนวทาง Python มากกว่า `get_balance()`
* **ความแตกต่าง:** `await sugar.balance` และ `await sugar.get_balance()` ให้ผลเหมือนกัน

---

## ⚡ การทำงานเบื้องหลัง

```
await sugar.balance
    ↓ เรียกใช้ภายใน
sugar.get_balance()
    ↓ เรียกใช้
MT5Service.get_account_summary()
    ↓ เรียกใช้
MT5Account.account_summary()
    ↓ ส่งผ่าน gRPC protobuf
MT5 Terminal
```

**ขั้นตอนการทำงาน:**

1. **property:** ส่งต่อไปยังเมธอด `get_balance()`
2. **ใช้ลำดับการทำงานเดียวกัน:** เหมือนกับการเรียก `get_balance()` โดยตรง

**ไฟล์ที่เกี่ยวข้อง:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## ควรใช้เมื่อใด

**รูปแบบกระชับกว่า** — เมื่อต้องการเรียกแบบ Property

**เรียกใช้ได้รวดเร็ว** — เขียนโค้ดตรวจสอบ Balance ได้สั้นลง

**โค้ดตามแนวทาง Python** — รูปแบบการเขียนที่เป็นธรรมชาติกว่า

---

## 🔗 ตัวอย่างการใช้งาน

### 1) รูปแบบ Property เทียบกับรูปแบบเมธอด

```python
# ใช้ Property (รูปแบบกระชับกว่า)
balance = await sugar.balance
print(f"ยอดเงินคงเหลือ: ${balance:.2f}")

# ใช้เมธอด (รูปแบบดั้งเดิม)
balance = await sugar.get_balance()
print(f"ยอดเงินคงเหลือ: ${balance:.2f}")

# ทั้งสองวิธีให้ผลเหมือนกัน
```

---

### 2) ใช้ใน expression

```python
# รูปแบบ Property ดูกระชับกว่า
if await sugar.balance < 1000:
    print("ยอดเงินคงเหลือ ต่ำ")

# เทียบกับรูปแบบเมธอด
if await sugar.get_balance() < 1000:
    print("ยอดเงินคงเหลือ ต่ำ")
```

---

### 3) ใช้หลาย Property ร่วมกัน

```python
# ใช้ Property แล้วโค้ดกระชับมาก
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"ยอดเงินคงเหลือ: ${balance:.2f}")
print(f"มูลค่า Equity:  ${equity:.2f}")
print(f"กำไร:  ${profit:+.2f}")
```

---

## Property ที่เกี่ยวข้อง

**property แบบ async อื่น ๆ:**

* `equity` - equity ปัจจุบัน
* `margin` - margin ที่ใช้ไป
* `free_margin` - margin ที่ใช้ได้
* `margin_level` - Margin level %
* `profit` - Floating profit/loss

**เมธอดที่ให้ผลลัพธ์เดียวกัน:**

* `get_balance()` - ผลลัพธ์เหมือนกัน แต่เขียนคนละรูปแบบ
* `get_account_info()` - ดูข้อมูลบัญชีทั้งหมดในครั้งเดียว

---

## ปัญหาที่พบบ่อย

### 1) ลืมใช้ await

```python
# ผิด: ลืมใส่ await
balance = sugar.balance  # ส่งกลับ coroutine!

# ถูกต้อง: ใช้ await กับ Property เสมอ
balance = await sugar.balance
```

### 2) พยายามกำหนดค่าให้ Property

```python
# ผิด: Property อ่านได้อย่างเดียว
sugar.balance = 10000  # ไม่อนุญาต!

# Property ใช้สำหรับอ่านค่าเท่านั้น
balance = await sugar.balance  # ถูกต้อง
```

---

## เคล็ดลับ

1. **เลือกรูปแบบที่ถนัด** — Property และเมธอดทำงานเหมือนกัน

2. **ยังเป็น async** — ต้องใช้ await กับ Property เช่นเดียวกับเมธอด

3. **อ่านได้อย่างเดียว** — กำหนดค่าผ่าน Property ไม่ได้

4. **รองรับ IDE** — Property จะแสดงในรายการ auto-completion

5. **ใช้ get_account_info()** — มีประสิทธิภาพกว่าเมื่อต้องอ่านหลายค่า

---

## 📚 ดูเพิ่มเติม

- [get_balance](get_balance.md) — เรียกอ่าน Balance ผ่านเมธอด
- [get_equity](get_equity.md) — ดึง Equity (Balance + P/L ลอยตัว)
