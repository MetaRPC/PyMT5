# ดึงกำไรลอยตัวรวม (`get_total_profit`)

> **เมธอด Sugar:** คืนกำไร/ขาดทุนลอยตัวรวมของ Position ที่เปิดอยู่ทั้งหมด

**ข้อมูล API:**

* **เมธอด:** `sugar.get_total_profit()`
* **ค่าที่คืน:** ค่า P&L ลอยตัวรวมในรูปแบบ float
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_total_profit(self) -> float
```

---

## 🔽 พารามิเตอร์ขาเข้า

None

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `float` | กำไร/ขาดทุนลอยตัวรวมในสกุลเงินบัญชี (ค่าบวก = กำไร, ค่าลบ = ขาดทุน) |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- รวมกำไร/ขาดทุนจาก Position ที่เปิดอยู่ทั้งหมด
- คืน P&L ลอยตัวรวม
- คืนค่า 0.0 หากไม่มี Position
- คำนวณเป็นสกุลเงินของบัญชี (USD, EUR, etc.)

**พฤติกรรมหลัก:**

- รวม Position ที่เปิดอยู่ทั้งหมด
- ค่าบวก = กำไรรวม
- ค่าลบ = ขาดทุนรวม
- คืนค่า 0.0 หากไม่มี Position (ไม่ใช่ None)
- นับเฉพาะ P&L ลอยตัวที่ยังไม่เกิดขึ้นจริง

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_total_profit()
    ↓ เรียกใช้
MT5Service.get_opened_orders(sort_mode=0)
    ↓ รวมค่า pos.profit ของทุก Position
    ↓ ส่งคืนผลรวม
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_opened_orders()
2. Sugar วนดู position_infos
3. รวมค่า pos.profit ของแต่ละ Position
4. คืนผลรวมทั้งหมด

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## ควรใช้เมื่อใด

**ใช้ `get_total_profit()` เมื่อ:**

- ต้องการติดตามผลการเทรดโดยรวมของบัญชี
- จัดการความเสี่ยง (ปิดทั้งหมดหากขาดทุนสูงเกินไป)
- ต้องการติดตามกำไร/ขาดทุนรายวัน
- ต้องการกำหนดขีดจำกัด P&L ทั้งบัญชี

**ไม่ควรใช้เมื่อ:**

- ต้องการกำไรของ Symbol ที่ระบุ (ใช้ `get_profit_by_symbol()`)
- ต้องการกำไรที่เกิดขึ้นจริงแล้ว (ใช้เมธอด history)
- ต้องการค่า profit ลอยตัวของบัญชี (ใช้ `get_floating_profit()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ตรวจ P&L เบื้องต้น

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึงกำไรรวม
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"กำไรรวม: ${total:.2f}")
    elif total < 0:
        print(f"ขาดทุนรวม: ${abs(total):.2f}")
    else:
        print("คุ้มทุนหรือไม่มี Position")
```

### ตัวอย่างที่ 2: Stop Loss สำหรับทุก Position

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # ปิดทั้งหมดหากขาดทุนเกิน $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"P&L ปัจจุบัน: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"ถึงขีดจำกัดขาดทุน (${total_profit:.2f}) แล้ว กำลังปิด Position ทั้งหมด")
            closed = await sugar.close_all_positions()
            print(f"ปิด Position แล้ว {closed} รายการ")
            break

        await asyncio.sleep(5)
```

### ตัวอย่างที่ 3: เป้าหมายกำไร

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # เปิด Position หลายรายการ
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"กำลังติดตามจนกำไรรวมถึง ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"ถึงเป้าหมายแล้ว: ${total:.2f}")

            # ปิดทั้งหมดเพื่อล็อกกำไร
            await sugar.close_all_positions()
            break

        print(f"ปัจจุบัน: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: สับสนกับ property floating_profit**
```python
# ทั้งสองวิธีให้ผลเหมือนกัน แต่ใช้รูปแบบการเรียกต่างกัน
total1 = await sugar.get_total_profit()      # Method
total2 = await sugar.get_floating_profit()   # เป็น method ใน Account_Properties ด้วย

# ใช้ get_floating_profit() จากกลุ่ม Account_Properties
```

**ปัญหาที่ 2: คาดว่าจะได้ None แทน 0**
```python
# คืนค่า 0.0 หากไม่มี Position ไม่ใช่ None
profit = await sugar.get_total_profit()

if profit:  # 0.0 จะถือเป็น False ในเงื่อนไข แต่เป็นค่าที่ใช้ได้
    print("มีกำไร/ขาดทุน")
```

**วิธีแก้:** เปรียบเทียบค่าโดยตรง
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("ไม่มี P&L หรือไม่มี Position")
```

**ปัญหาที่ 3: ใช้เมธอดนี้อ่านกำไรที่เกิดขึ้นจริงแล้ว**
```python
# ข้อผิดพลาด: get_total_profit() แสดงเฉพาะ Position ที่เปิดอยู่
# ไม่รวมกำไรจาก Position ที่ปิดแล้ว
profit = await sugar.get_total_profit()
# ค่านี้เป็นกำไรลอยตัวที่ยังไม่เกิดขึ้นจริงเท่านั้น
```

**วิธีแก้:** ใช้เมธอด history เพื่อดูผลกำไรที่รับรู้แล้ว
```python
# กำไรลอยตัว (Position ที่เปิดอยู่)
floating = await sugar.get_total_profit()

# กำไรที่เกิดขึ้นจริง (ปิดวันนี้)
# realized = await sugar.get_profit_today()

print(f"ลอยตัว: ${floating:.2f}")
# print(f"เกิดขึ้นจริง: ${realized:.2f}")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: คำนวณเปอร์เซ็นต์กำไร**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"P&L ลอยตัว: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**เคล็ดลับที่ 2: เปรียบเทียบกับ Margin ที่ใช้ไป**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"ผลตอบแทนต่อ Margin: {return_on_margin:+.2f}%")
```

**เคล็ดลับที่ 3: บันทึกการเปลี่ยนแปลงของกำไร**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # บันทึก log หากการเปลี่ยนแปลง >= $1
            print(f"P&L เปลี่ยนแปลง: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 ดูเพิ่มเติม

- [get_profit_by_symbol](get_profit_by_symbol.md) — กำไรของ Symbol ที่ระบุ
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — ให้ผลเหมือน get_total_profit
- [get_open_positions](get_open_positions.md) — ดึง Position ทั้งหมด
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — ปิดทั้งหมด
