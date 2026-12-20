# ดึงกำไรย้อนหลัง (`get_profit`)

> **เมธอด Sugar:** คำนวณกำไร/ขาดทุนที่เกิดขึ้นจริงรวมในช่วงเวลาที่ระบุ

**ข้อมูล API:**

* **เมธอด:** `sugar.get_profit(period, from_date, to_date)`
* **ค่าที่คืน:** กำไรสุทธิในรูปแบบ float
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | ไม่ | `Period.TODAY` | enum ช่วงเวลา (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | ไม่ | `None` | วันที่เริ่มต้น (จำเป็นเมื่อ period=CUSTOM) |
| `to_date` | `Optional[date]` | ไม่ | `None` | วันที่สิ้นสุด (จำเป็นเมื่อ period=CUSTOM) |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `float` | กำไร/ขาดทุนที่เกิดขึ้นจริงรวมในสกุลเงินบัญชี (ค่าบวก = กำไร, ค่าลบ = ขาดทุน) |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ดึง Position ที่ปิดแล้วในช่วงเวลาที่ระบุ
- รวมฟิลด์ profit จาก Deal ทั้งหมด
- คืน P&L ที่เกิดขึ้นจริงรวม
- คืนค่า 0.0 หากไม่มี Deal

**พฤติกรรมหลัก:**

- นับเฉพาะ Position ที่ปิดแล้ว (กำไรที่เกิดขึ้นจริง)
- รวมทั้งกำไรและขาดทุน
- ไม่ได้หักค่าคอมมิชชัน/Swap (ใช้ `get_daily_stats` เพื่อดูยอดสุทธิ)
- คืนค่า 0.0 หากไม่มี Deal จะคืนค่า 0.0 (ไม่ใช่ None)

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_profit()
    ↓ เรียกใช้
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ รวมค่า order.profit ของ รายการซื้อขาย ทั้งหมด
    ↓ ส่งคืนผลรวม
```

**ลำดับการเรียก:**

1. Sugar เรียก get_deals() เพื่อดึง Position
2. Sugar รวมฟิลด์ order.profit จากทุก Position
3. คืนผลรวมทั้งหมด

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- เรียก get_deals():  `src/pymt5/mt5_sugar.py:1437`

---

## เมธอดอำนวยความสะดวก

เมธอดเหล่านี้เรียก `get_profit()` ภายใน โดยใช้ช่วงเวลาต่างกัน:

```python
# กำไรของวันนี้
profit = await sugar.get_profit_today()
# เหมือนกับ: await sugar.get_profit(Period.TODAY)

# กำไรของสัปดาห์นี้ (วันจันทร์ถึงวันนี้)
profit = await sugar.get_profit_this_week()
# เหมือนกับ: await sugar.get_profit(Period.THIS_WEEK)

# กำไรของเดือนนี้
profit = await sugar.get_profit_this_month()
# เหมือนกับ: await sugar.get_profit(Period.THIS_MONTH)

# กำหนดช่วงวันที่เอง
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## ควรใช้เมื่อใด

**ใช้ `get_profit()` เมื่อ:**

- ต้องการตรวจสอบกำไรของช่วงเวลาอย่างรวดเร็ว
- ต้องการติดตามผลรายวัน/รายสัปดาห์/รายเดือน
- ต้องการเปรียบเทียบกำไรระหว่างช่วงเวลา
- ต้องการรายงานผลการเทรด

**ไม่ควรใช้เมื่อ:**

- ต้องการรายละเอียด Deal (ใช้ `get_deals()`)
- ต้องการรายละเอียดค่าคอมมิชชัน/Swap (ใช้ `get_daily_stats()`)
- ต้องการกำไรลอยตัว (ใช้ `get_total_profit()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ผลการเทรดวันนี้

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึงกำไรของวันนี้
    profit = await sugar.get_profit(Period.TODAY)
    # หรือ: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"กำไรวันนี้: ${profit:.2f}")
    elif profit < 0:
        print(f"ขาดทุนวันนี้: ${abs(profit):.2f}")
    else:
        print("คุ้มทุนหรือไม่มีการเทรดวันนี้")

# Output:
# Today's profit: $125.50
```

### ตัวอย่างที่ 2: ติดตามผลรายสัปดาห์

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึงกำไรของสัปดาห์นี้
    weekly = await sugar.get_profit_this_week()

    # ดึง ยอดเงินคงเหลือ เพื่อคำนวณเปอร์เซ็นต์
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"ผลการเทรดสัปดาห์นี้:")
    print(f"  กำไร: ${weekly:.2f}")
    print(f"  ผลตอบแทน: {weekly_pct:+.2f}%")
```

### ตัวอย่างที่ 3: เปรียบเทียบรายเดือน

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # เปรียบเทียบย้อนหลัง 3 เดือน
    months = [
        ("January", date(2024, 1, 1), date(2024, 1, 31)),
        ("February", date(2024, 2, 1), date(2024, 2, 29)),
        ("March", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("ผลการเทรดรายเดือน:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Output:
# Monthly Performance:
#   January: $+250.30
#   February: $-45.20
#   March: $+180.50
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: สับสนกับกำไรลอยตัว**
```python
# get_profit() = กำไรที่เกิดขึ้นจริง (Position ที่ปิดแล้ว)
realized = await sugar.get_profit_today()

# get_total_profit() = กำไรลอยตัว (Position ที่เปิดอยู่)
floating = await sugar.get_total_profit()

# ทั้งสองค่าแตกต่างกัน!
print(f"เกิดขึ้นจริง: ${realized:.2f}")
print(f"ลอยตัว: ${floating:.2f}")
```

**ปัญหาที่ 2: คาดว่าจะได้ None แทน 0**
```python
# คืนค่า 0.0 หากไม่มีการเทรด ไม่ใช่ None
profit = await sugar.get_profit_today()

if profit:  # 0.0 จะถือเป็น False ในเงื่อนไข แต่เป็นค่าที่ใช้ได้
    print("มีกำไร/ขาดทุน")
```

**วิธีแก้:** เปรียบเทียบค่าโดยตรง
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"กำไร: ${profit:.2f}")
elif profit < 0:
    print(f"ขาดทุน: ${abs(profit):.2f}")
else:
    print("ไม่มีการเทรดหรืออยู่ที่จุดคุ้มทุน")
```

**ปัญหาที่ 3: ไม่คิดค่าคอมมิชชัน/Swap**
```python
# get_profit() รวมเฉพาะฟิลด์ order.profit
# ไม่ได้หักค่าคอมมิชชันและ Swap แยกต่างหาก
profit = await sugar.get_profit_today()
# ค่านี้คือกำไรก่อนหักค่าใช้จ่าย ไม่ใช่กำไรสุทธิ
```

**วิธีแก้:** ใช้ get_daily_stats เพื่อดูรายละเอียดแยกตามรายการ
```python
stats = await sugar.get_daily_stats()
print(f"กำไรก่อนหักค่าใช้จ่าย: ${stats.total_profit:.2f}")
print(f"ค่าคอมมิชชัน: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"กำไรสุทธิ: ${stats.net_profit:.2f}")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: กำหนดเป้าหมายกำไรรายวัน**
```python
# กำหนดเป้าหมายกำไรรายวัน
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"ถึงเป้าหมายแล้ว: ${profit:.2f}")

    # หยุดเทรดในวันนี้
    await sugar.close_all_positions()
```

**เคล็ดลับที่ 2: เปรียบเทียบวันนี้กับเมื่อวาน**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"วันนี้: ${today:.2f}")
print(f"เมื่อวาน: ${yesterday:.2f}")
print(f"เปลี่ยนแปลง: ${change:+.2f}")
```

**เคล็ดลับที่ 3: ดูกำไรแยกตามวันในสัปดาห์**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """คำนวณกำไรเฉลี่ยแยกตามวันในสัปดาห์"""
    from collections import defaultdict

    # ดึงข้อมูลของเดือนที่แล้ว
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Mon, 6=Sun
        by_weekday[weekday].append(deal.profit)

    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: เฉลี่ย ${avg:.2f}")
```

---

## 📚 ดูเพิ่มเติม

- [get_deals](get_deals.md) — ดึง Deal ย้อนหลัง (positions)
- [get_daily_stats](get_daily_stats.md) — สถิติรายวันโดยละเอียด พร้อมค่าคอมมิชชันและ Swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — กำไรลอยตัวจาก Position ที่เปิดอยู่
