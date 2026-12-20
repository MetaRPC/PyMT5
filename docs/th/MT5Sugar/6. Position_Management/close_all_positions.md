# ปิด Position ทั้งหมด (`close_all_positions`)

> **เมธอด Sugar:** ปิด Position ที่เปิดอยู่ทั้งหมด โดยเลือกกรองตาม Symbol ได้

**ข้อมูล API:**

* **เมธอด:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **ค่าที่คืน:** จำนวน Position ที่ปิดแล้ว (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ไม่ | `None` | หากระบุ จะปิดเฉพาะ Position ของ Symbol นี้ |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `int` | จำนวน Position ที่ปิดสำเร็จ |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ดึง Position ที่เปิดอยู่ทั้งหมดจาก terminal
- ปิด Position ทีละรายการ
- เลือกกรองตาม Symbol ได้
- ดำเนินการปิดต่อ แม้บางรายการจะล้มเหลว

**พฤติกรรมหลัก:**

- คืนจำนวน Position ที่ปิดสำเร็จ
- กรองตาม Symbol หากระบุไว้
- ดำเนินการต่อเมื่อบางรายการล้มเหลว (บันทึก error ไว้)
- รองรับกรณีไม่มี Position (คืนค่า 0)

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.close_all_positions()
    ↓ ดึงข้อมูล Position ทั้งหมด
MT5Service.get_opened_orders()
    ↓ วนปิด Position ทีละรายการ
MT5Sugar.close_position() (for each)
    ↓ เรียกใช้
MT5Service.close_order()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderClose()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_opened_orders() เพื่อดึง Position ทั้งหมด
2. Sugar วนดูรายการ position_infos
3. หากระบุ Symbol ไว้ ระบบจะข้าม Position ที่ไม่ตรงกับ Symbol นั้น
4. เรียก close_position() ภายในสำหรับแต่ละ Position
5. นับจำนวนที่ปิดสำเร็จ (close_position คืนค่า True)
6. ดำเนินการต่อแม้การปิดบางรายการล้มเหลว (บันทึก error ไว้)
7. คืนจำนวน Position ที่ปิดสำเร็จทั้งหมด

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- เมธอดปิดภายใน: `src/pymt5/mt5_sugar.py:1141`

---

## ควรใช้เมื่อใด

**ใช้ `close_all_positions()` เมื่อ:**

- ต้องการปิด Position ทั้งหมดเมื่อจบวันหรือ session การเทรด
- ต้องการออกจากทุก Position ในกรณีฉุกเฉิน
- รีเซ็ตหรือเริ่มกลยุทธ์ใหม่
- จัดการความเสี่ยงทั้งบัญชี

**ไม่ควรใช้เมื่อ:**

- ต้องการปิด Position ที่ระบุ (ใช้ `close_position()`)
- ต้องการปิดเพียงบางส่วน (ใช้ `close_position_partial()`)
- ต้องการคงบาง Position ไว้

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ปิด Position ทั้งหมด (ไม่กรอง)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position หลายรายการ
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"เปิด Position แล้ว: #{ticket1}, #{ticket2}, #{ticket3}")

    # ปิด Position ทั้งหมด
    closed_count = await sugar.close_all_positions()

    print(f"ปิด Position แล้ว {closed_count} รายการ")

# Output:
# Opened positions: #123456, #123457, #123458
# Closed 3 positions
```

### ตัวอย่างที่ 2: ปิด Position ของ Symbol ที่ระบุ

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position ในหลาย Symbol
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # ปิดเฉพาะ Position ของ EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"ปิด Position EURUSD แล้ว {eurusd_closed} รายการ")
    print("Position GBPUSD ยังเปิดอยู่")

# Output:
# Closed 2 EURUSD positions
# GBPUSD position still open
```

### ตัวอย่างที่ 3: ปิด Position เมื่อจบวัน

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ... ตรรกะการเทรดระหว่างวัน ...
    # (เปิด Position, ติดตามสถานะ และอื่น ๆ)

    # เวลา 17:00 น. ปิด Position ทั้งหมด
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("จบวันแล้ว กำลังปิด Position ทั้งหมด")

            closed_count = await sugar.close_all_positions()
            print(f"ปิด Position แล้ว {closed_count} รายการ")

            # แสดง ยอดเงินคงเหลือ สุดท้าย
            balance = await sugar.get_balance()
            print(f"ยอดเงินคงเหลือ สุดท้าย: ${balance}")

            break

        await asyncio.sleep(60)  # ตรวจสอบทุกนาที
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: คาดว่า Position ทั้งหมดจะปิดสำเร็จ**
```python
# Position บางรายการอาจปิดไม่สำเร็จ
closed = await sugar.close_all_positions()

# หากมี 5 Position อาจปิดสำเร็จเพียง 4 หรือ 3 รายการ
# (บางรายการอาจล้มเหลวจากสภาวะตลาด เป็นต้น)
```

**วิธีแก้:** ตรวจสอบค่าที่คืนมาและยืนยันผล
```python
# นับจำนวนก่อนปิด
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# ปิดทั้งหมด
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Warning: ปิดสำเร็จเพียง {closed_count}/{initial_count} รายการ")
    # ลองใหม่หรือตรวจสอบสาเหตุ
```

**ปัญหาที่ 2: ปิด Position ทั้งที่ยังมี Pending order**
```python
# close_all_positions() ปิดเฉพาะ POSITION ไม่ได้ปิด PENDING ORDER
await sugar.buy_limit(price=1.0840)  # pending order
await sugar.buy_market()              # เปิด position

closed = await sugar.close_all_positions()  # ปิดเฉพาะ position
# Pending order ยังคงมีผลอยู่!
```

**วิธีแก้:** ยกเลิก Pending order แยกต่างหาก
```python
# ปิด Position
await sugar.close_all_positions()

# หมายเหตุ: close_all_positions() ปิดเฉพาะ Position ที่เปิดอยู่ ส่วน Pending order
# จะไม่ได้รับผลกระทบและต้องยกเลิกผ่านชั้น service/account
```

**ปัญหาที่ 3: ไม่จัดการกรณีที่บางรายการล้มเหลว**
```python
# หากปิดไม่สำเร็จ 1 รายการจาก 5 รายการ อาจไม่ทันสังเกต
closed = await sugar.close_all_positions()
# เมธอดจะทำต่อโดยไม่หยุด และคืนค่า 4 แทน 5
```

**วิธีแก้:** บันทึกผลและตรวจสอบ
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"ปิด Position ไม่สำเร็จ {initial - closed} รายการ")

    # ตรวจสอบว่า Position ใดยังเปิดอยู่
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Position หมายเลข #{pos.ticket} ยังเปิดอยู่")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ตรวจสอบกำไรรวมก่อนปิด Position**
```python
# ตรวจสอบกำไร/ขาดทุนรวมก่อนปิดทั้งหมด
total_profit = await sugar.get_floating_profit()

print(f"P&L รวม: ${total_profit:.2f}")

# ปิด Position ทั้งหมด
closed = await sugar.close_all_positions()

print(f"ปิด Position แล้ว {closed} รายการ โดยมี ${total_profit:.2f} P&L")
```

**เคล็ดลับที่ 2: ปิด Position แยกตาม Symbol ตามลำดับ**
```python
# ปิด Position แยกตาม Symbol เพื่อควบคุมได้ง่ายขึ้น
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: ปิด Position แล้ว {count} รายการ")
    total_closed += count

print(f"ปิดทั้งหมด: {total_closed}")
```

**เคล็ดลับที่ 3: ลองใหม่เมื่อปิดได้เพียงบางส่วน**
```python
# ลองปิด Position ที่เหลืออีกครั้ง
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("ปิด Position ทั้งหมดแล้ว")
        break

    print(f"ครั้งที่ {attempt + 1}: กำลังปิด Position ที่เหลือ {remaining} รายการ")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("ปิด Position ทั้งหมดแล้ว")
        break

    await asyncio.sleep(2)  # รอก่อนลองอีกครั้ง
```

---

## 📚 ดูเพิ่มเติม

- [close_position](close_position.md) — ปิด Position ที่ระบุด้วย ticket
- [close_position_partial](close_position_partial.md) — ปิด Position บางส่วน
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — ดึงกำไรลอยตัวรวม
