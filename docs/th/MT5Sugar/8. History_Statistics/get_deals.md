# ดึง Deal ย้อนหลัง (`get_deals`)

> **เมธอด Sugar:** ดึง Position ที่ปิดแล้ว (Deal) ในช่วงเวลาที่ระบุ

**ข้อมูล API:**

* **เมธอด:** `sugar.get_deals(period, from_date, to_date)`
* **ค่าที่คืน:** รายการออบเจ็กต์ Deal ที่ปิดแล้ว
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | รายการออบเจ็กต์ Deal ที่ปิดแล้ว (หากไม่มี Deal จะเป็นรายการว่าง) |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ดึง Position ที่ปิดแล้วจากประวัติ
- รองรับช่วงเวลาที่กำหนดไว้ล่วงหน้าผ่าน enum Period
- คืนรายละเอียด Position ทั้งหมด (ticket, symbol, profit, commission, swap และอื่น ๆ)
- ดึงข้อมูลได้สูงสุด 10,000 Position ต่อ request

**พฤติกรรมหลัก:**

- ใช้ positions_history (รวม profit/commission/swap)
- เรียงตามเวลาเปิดจากเก่าไปใหม่
- คืน list ว่างหากไม่มี Deal
- ช่วง CUSTOM ต้องระบุ from_date และ to_date

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_deals()
    ↓ แปลง period เป็นช่วง datetime
MT5Sugar._get_period_range()
    ↓ เรียกใช้
MT5Service.get_positions_history()
    ↓ เรียกใช้
MT5Account.positions_history()
    ↓ ส่งผ่าน gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar แปลง enum Period เป็นช่วง datetime
2. Sugar เรียก Service.get_positions_history() พร้อมช่วงวันที่
3. Service ส่งต่อไปยัง Account.positions_history()
4. Account ส่ง gRPC request ไปยัง terminal
5. คืนรายการ history_positions (สูงสุด 10,000 รายการ)

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## เมธอดอำนวยความสะดวก

เมธอดเหล่านี้เรียก `get_deals()` ภายใน โดยใช้ช่วงเวลาต่างกัน:

```python
# รายการซื้อขาย ของวันนี้
deals = await sugar.get_deals_today()
# เหมือนกับ: await sugar.get_deals(Period.TODAY)

# รายการซื้อขาย ของเมื่อวาน
deals = await sugar.get_deals_yesterday()
# เหมือนกับ: await sugar.get_deals(Period.YESTERDAY)

# รายการซื้อขาย ของสัปดาห์นี้ (วันจันทร์ถึงวันนี้)
deals = await sugar.get_deals_this_week()
# เหมือนกับ: await sugar.get_deals(Period.THIS_WEEK)

# รายการซื้อขาย ของเดือนนี้
deals = await sugar.get_deals_this_month()
# เหมือนกับ: await sugar.get_deals(Period.THIS_MONTH)

# กำหนดช่วงวันที่เอง
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# เหมือนกับ: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## ควรใช้เมื่อใด

**ใช้ `get_deals()` เมื่อ:**

- ต้องการวิเคราะห์ประวัติการเทรด
- ต้องการคำนวณสถิติ (อัตราชนะ กำไรเฉลี่ย และอื่น ๆ)
- ต้องการทบทวนการเทรดที่ผ่านมา
- ต้องการสร้างบันทึกการเทรด

**ไม่ควรใช้เมื่อ:**

- ต้องการเฉพาะกำไรรวม (ใช้ `get_profit()`)
- ต้องการ Position ที่เปิดอยู่ขณะนี้ (ใช้ `get_open_positions()`)
- ต้องการข้อมูล real-time (เมธอดนี้ใช้ข้อมูลย้อนหลัง)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: Deal ของวันนี้

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึง รายการซื้อขาย ของวันนี้
    deals = await sugar.get_deals(Period.TODAY)
    # หรือ: deals = await sugar.get_deals_today()

    print(f"จำนวน รายการซื้อขาย ของวันนี้: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"กำไร: ${deal.profit:.2f}")

# Output:
# Today's deals: 5
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$3.20
```

### ตัวอย่างที่ 2: ผลการเทรดสัปดาห์นี้

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึง รายการซื้อขาย ของสัปดาห์นี้
    deals = await sugar.get_deals_this_week()

    if deals:
        # คำนวณสถิติ
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"ผลการเทรดสัปดาห์นี้:")
        print(f"  จำนวน Trade ทั้งหมด: {total_trades}")
        print(f"  อัตราชนะ: {win_rate:.1f}%")
        print(f"  P&L รวม: ${total_profit:.2f}")
```

### ตัวอย่างที่ 3: วิเคราะห์ช่วงวันที่กำหนดเอง

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึง รายการซื้อขาย ของเดือนมกราคม 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # หรือ: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # วิเคราะห์แยกตาม Symbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("ผลเดือนมกราคม 2024 แยกตาม Symbol:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: จำนวน {len(symbol_deals)} Trade, ${profit:.2f}")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ไม่ระบุ from_date/to_date เมื่อเลือกช่วง CUSTOM**
```python
# ข้อผิดพลาด: CUSTOM จำเป็นต้องระบุวันที่
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**วิธีแก้:** ระบุวันที่ทุกครั้งเมื่อเลือก CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**ปัญหาที่ 2: คิดว่า list จะไม่ว่าง**
```python
# ข้อผิดพลาด: โปรแกรมจะหยุดทำงานหากไม่มี รายการซื้อขาย
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError หากรายการว่าง
```

**วิธีแก้:** ตรวจสอบว่ารายการว่างหรือไม่
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("วันนี้ไม่มี รายการซื้อขาย")
```

**ปัญหาที่ 3: เกินขีดจำกัด 10,000 Position**
```python
# ดึง รายการซื้อขาย ตลอดทั้งปี
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# คืนข้อมูลได้สูงสุด 10,000 Position
```

**วิธีแก้:** แบ่งช่วงวันที่ที่ยาวออกเป็นช่วงย่อย
```python
# ดึง รายการซื้อขาย แยกเป็นรายเดือนเมื่อต้องการช่วงเวลายาว
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: คำนวณอัตราชนะ**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"อัตราชนะ: {win_rate:.1f}%")
```

**เคล็ดลับที่ 2: หา Trade ที่ดีที่สุด/แย่ที่สุด**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Trade ที่ดีที่สุด: #{best.ticket} ${best.profit:.2f}")
    print(f"Trade ที่แย่ที่สุด: #{worst.ticket} ${worst.profit:.2f}")
```

**เคล็ดลับที่ 3: คำนวณกำไรเฉลี่ยต่อ Trade**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"กำไรเฉลี่ยต่อ Trade: ${avg_profit:.2f}")
```

---

## 📚 ดูเพิ่มเติม

- [get_profit](get_profit.md) — ดึงกำไรรวมของช่วงเวลา
- [get_daily_stats](get_daily_stats.md) — สถิติรายวันโดยละเอียด
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) — Position ปัจจุบัน
