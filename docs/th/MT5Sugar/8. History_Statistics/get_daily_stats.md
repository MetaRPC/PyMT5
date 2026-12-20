# ดึงสถิติรายวัน (`get_daily_stats`)

> **เมธอด Sugar:** คืนสถิติการเทรดโดยละเอียดของวันที่ระบุ

**ข้อมูล API:**

* **เมธอด:** `sugar.get_daily_stats(target_date)`
* **ค่าที่คืน:** dataclass `DailyStats` ซึ่งมีสถิติครบถ้วน
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | ไม่ | `None` | วันที่ต้องการดึงสถิติ (None = วันนี้) |

---

## ค่าที่คืน

dataclass `DailyStats` ซึ่งมีฟิลด์ดังต่อไปนี้:

| ฟิลด์ | ชนิด | คำอธิบาย |
|-------|------|-------------|
| `date` | `date` | วันที่ของสถิติเหล่านี้ |
| `deals_count` | `int` | จำนวน Position ที่ปิดแล้ว |
| `profit` | `float` | กำไร/ขาดทุนรวมก่อนหักค่าใช้จ่าย |
| `commission` | `float` | ค่าคอมมิชชันที่จ่ายทั้งหมด |
| `swap` | `float` | Swap (rollover) รวม |
| `volume` | `float` | Volume ที่เทรดรวม หน่วยเป็น lot |

**ฟิลด์ที่คำนวณได้:**

- `net_profit = profit + commission + swap` (calculate manually)

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ดึง Position ที่ปิดแล้วทั้งหมดของวันที่ระบุ
- คำนวณสถิติโดยละเอียด
- คืนออบเจ็กต์ `DailyStats` ที่จัดเก็บข้อมูลเป็นหมวดหมู่ชัดเจน
- แสดงรายละเอียดค่าคอมมิชชันและ Swap

**พฤติกรรมหลัก:**

- ใช้วันนี้เป็นค่าเริ่มต้นหากไม่ได้ระบุวันที่
- ดึงข้อมูลได้สูงสุด 10,000 Position
- ค่าคอมมิชชันมักเป็นค่าลบ
- Swap อาจเป็นค่าบวกหรือค่าลบ
- คืนสถิติแม้ไม่มี Deal (ทุกค่าเป็นศูนย์)

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_daily_stats()
    ↓ แปลง date เป็นช่วง datetime
    ↓ เรียกใช้
MT5Service.get_positions_history()
    ↓ วนอ่านข้อมูล Position
    ↓ รวมค่า profit, commission, swap และ volume
    ↓ ส่งคืน dataclass DailyStats
```

**ลำดับการเรียก:**

1. Sugar แปลง date เป็นช่วง datetime (00:00:00 ถึง 23:59:59)
2. Sugar เรียก Service.get_positions_history() ของวันนั้น
3. Sugar วนดู history_positions
4. Sugar รวมค่า profit, commission, swap และ volume
5. คืน dataclass `DailyStats` พร้อมข้อมูลสถิติ

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- dataclass DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## ควรใช้เมื่อใด

**ใช้ `get_daily_stats()` เมื่อ:**

- ต้องการรายละเอียดรายวันครบถ้วน
- ต้องการติดตามต้นทุนค่าคอมมิชชัน
- ต้องการวิเคราะห์กำไรสุทธิหลังหักค่าใช้จ่าย
- ต้องการรายงานผลการเทรดรายวัน
- ต้องการวิเคราะห์ Volume

**ไม่ควรใช้เมื่อ:**

- ต้องการเฉพาะกำไรก่อนหักค่าใช้จ่าย (ใช้ `get_profit()`)
- ต้องการรายละเอียด Deal (ใช้ `get_deals()`)
- ต้องการสถิติหลายวัน (เรียกแยกตามวัน)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: สถิติวันนี้ครบถ้วน

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึงสถิติของวันนี้
    stats = await sugar.get_daily_stats()

    # คำนวณกำไรสุทธิ
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"รายงานประจำวัน {stats.date}:")
    print(f"  จำนวน Trade: {stats.deals_count}")
    print(f"  ปริมาณการเทรด: {stats.volume} lots")
    print(f"  กำไรก่อนหักค่าใช้จ่าย: ${stats.profit:.2f}")
    print(f"  ค่าคอมมิชชัน: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  กำไรสุทธิ: ${net_profit:.2f}")

# Output:
# Daily Report for 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Gross Profit: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Net Profit: $163.10
```

### ตัวอย่างที่ 2: เปรียบเทียบหลายวัน

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึงข้อมูลย้อนหลัง 5 วัน
    print("ผลการเทรดย้อนหลัง 5 วัน:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: จำนวน {stats.deals_count} Trade, "
              f"${net:+.2f} net P&L")

# Output:
# Last 5 Days Performance:
# 2026-02-03: 12 trades, $+163.10 net P&L
# 2026-02-02: 8 trades, $-45.20 net P&L
# 2026-02-01: 15 trades, $+220.50 net P&L
```

### ตัวอย่างที่ 3: วิเคราะห์ต้นทุน

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # คำนวณต้นทุนต่อ Trade
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"วิเคราะห์ต้นทุน:")
        print(f"  ค่าคอมมิชชันเฉลี่ยต่อ Trade: ${avg_commission:.2f}")
        print(f"  ต้นทุนการเทรดรวม: ${total_costs:.2f}")
        print(f"  ต้นทุนคิดเป็นเปอร์เซ็นต์ของกำไรก่อนหักค่าใช้จ่าย: {costs_pct:.1f}%")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ลืมว่าค่าคอมมิชชันเป็นค่าลบ**
```python
stats = await sugar.get_daily_stats()

# ข้อผิดพลาด: ค่าคอมมิชชันเป็นค่าลบอยู่แล้ว อย่านำไปลบซ้ำ
net_profit = stats.profit - stats.commission  # ไม่ถูกต้อง!

# ถูกต้อง: ค่าคอมมิชชันเป็นค่าลบ จึงให้นำมาบวก
net_profit = stats.profit + stats.commission  # ถูกต้อง
```

**ปัญหาที่ 2: ไม่ตรวจสอบ deals_count**
```python
stats = await sugar.get_daily_stats()

# คำนวณค่าเฉลี่ยโดยไม่ตรวจสอบกรณีเป็นศูนย์
avg_profit = stats.profit / stats.deals_count  # เกิด ZeroDivisionError หากไม่มี deals
```

**วิธีแก้:** ตรวจสอบ deals_count ก่อนเสมอ
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**ปัญหาที่ 3: คิดว่าจะมีข้อมูลย้อนหลังเสมอ**
```python
# ระบุวันที่ก่อนวันที่บัญชีเริ่มใช้งาน
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# คืนค่าศูนย์ทั้งหมด ไม่ใช่ error
```

**วิธีแก้:** ตรวจสอบก่อนว่ามีข้อมูลหรือไม่
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("ไม่มีการเทรดในวันที่ระบุ")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: สร้าง helper สำหรับคำนวณกำไรสุทธิ**
```python
def calculate_net(stats):
    """คำนวณกำไรสุทธิจาก DailyStats"""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"กำไรสุทธิ: ${net:.2f}")
```

**เคล็ดลับที่ 2: สรุปรายสัปดาห์**
```python
from datetime import date, timedelta

async def weekly_summary():
    """รวบรวมสถิติรายสัปดาห์"""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # ดึงข้อมูลย้อนหลัง 7 วัน
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"สรุปรายสัปดาห์:")
    print(f"  จำนวน Trade ทั้งหมด: {total_deals}")
    print(f"  ปริมาณ รวม: {total_volume} lots")
    print(f"  กำไรสุทธิ: ${net_profit:.2f}")
```

**เคล็ดลับที่ 3: คำนวณ Profit Factor**
```python
async def profit_factor():
    """คำนวณ อัตราส่วนกำไร (กำไรก่อนหักค่าใช้จ่าย / ขาดทุนรวม)"""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # ดึงข้อมูลของเดือนนี้
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"อัตราส่วนกำไร: {pf:.2f}")
    else:
        print("ไม่มี Trade ที่ขาดทุน")
```

---

## 📚 ดูเพิ่มเติม

- [get_deals](get_deals.md) — ดึง Deal ย้อนหลัง
- [get_profit](get_profit.md) — ดึงกำไรก่อนหักค่าใช้จ่ายของช่วงเวลา
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — กำไรลอยตัว
