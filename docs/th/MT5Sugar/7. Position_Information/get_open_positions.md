# ดึง Position ที่เปิดอยู่ทั้งหมด (`get_open_positions`)

> **เมธอด Sugar:** คืนรายการ Position ทั้งหมดที่เปิดอยู่ในขณะนี้

**ข้อมูล API:**

* **เมธอด:** `sugar.get_open_positions()`
* **ค่าที่คืน:** รายการออบเจ็กต์ Position
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_open_positions(self)
```

---

## 🔽 พารามิเตอร์ขาเข้า

None

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `list[PositionInfo]` | รายการ Position ที่เปิดอยู่ทั้งหมด (หากไม่มี จะเป็นรายการว่าง) |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ดึง Position ทั้งหมดที่เปิดอยู่จาก terminal
- คืนข้อมูลเป็น Python list
- แต่ละ Position มีข้อมูลครบถ้วน (ticket, symbol, volume, profit และอื่น ๆ)
- คืน list ว่างหากไม่มี Position เปิดอยู่

**พฤติกรรมหลัก:**

- คืน object ของ Position จริง ไม่ใช่ข้อมูลสรุป
- list อาจว่างได้เมื่อไม่มี Position
- แต่ละ Position มี ticket, symbol, type, volume, price_open, profit, sl, tp และข้อมูลอื่น ๆ
- เรียงตาม โหมดการเรียงลำดับเริ่มต้น (0)

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_open_positions()
    ↓ เรียกใช้
MT5Service.get_opened_orders(sort_mode=0)
    ↓ เรียกใช้
MT5Account.opened_orders()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ ไปยัง MT5 Terminal
    ↓ ส่งคืนรายการ position_infos
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_opened_orders() โดยกำหนด sort_mode=0
2. Service ส่งต่อไปยัง Account.opened_orders()
3. Account ส่ง gRPC request ไปยัง terminal
4. terminal คืน Position ที่เปิดอยู่ทั้งหมด
5. Sugar แปลง position_infos เป็น Python list
6. คืน list ซึ่งอาจว่างได้

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## ควรใช้เมื่อใด

**ใช้ `get_open_positions()` เมื่อ:**

- ต้องการวนดู Position ทั้งหมด
- ต้องการตรวจสอบรายละเอียด Position
- ต้องการสร้างตัวกรอง Position แบบกำหนดเอง
- ต้องการติดตามการเทรดที่กำลังดำเนินอยู่ทั้งหมด

**ไม่ควรใช้เมื่อ:**

- ต้องการเพียงจำนวน Position (ใช้ `count_open_positions()`)
- ต้องการตรวจสอบเพียงว่ามี Position หรือไม่ (ใช้ `has_open_position()`)
- ต้องการเฉพาะ Position ที่ระบุ (ใช้ `get_position_by_ticket()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: แสดงรายการ Position ทั้งหมด

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึง Position ทั้งหมด
    positions = await sugar.get_open_positions()

    if not positions:
        print("ไม่มี Position ที่เปิดอยู่")
    else:
        print(f"Position ที่เปิดอยู่: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"กำไร: ${pos.profit:.2f}")

# Output:
# Open positions: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```

### ตัวอย่างที่ 2: คำนวณสถิติ

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # คำนวณสถิติ
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"จำนวน Position ทั้งหมด: {len(positions)}")
        print(f"ปริมาณ รวม: {total_volume} lots")
        print(f"กำไรรวม: ${total_profit:.2f}")
        print(f"มีกำไร: {profitable}, ขาดทุน: {losing}")
```

### ตัวอย่างที่ 3: ปิด Position ที่มีกำไรทั้งหมด

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"ปิด #{pos.ticket} โดยได้กำไร ${pos.profit:.2f}")

    print(f"ปิด Position ที่มีกำไรแล้ว {closed_count} รายการ")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: คิดว่ารายการ Position จะไม่ว่าง**
```python
# ข้อผิดพลาด: โปรแกรมจะหยุดทำงานหากไม่มี Position
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError หากรายการว่าง
```

**วิธีแก้:** ตรวจสอบเสมอว่ารายการว่างหรือไม่
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("ไม่มี Position เปิดอยู่")
```

**ปัญหาที่ 2: แก้ไขรายการระหว่างวนดูข้อมูล**
```python
# ข้อผิดพลาด: แก้ไข list ระหว่างวนดูข้อมูล
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # list อาจเปลี่ยนแปลงระหว่างวนดูข้อมูล
```

**วิธีแก้:** วนอ่านสำเนาของรายการ หรือรวบรวม ticket ไว้ก่อน
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**ปัญหาที่ 3: ไม่จัดการชนิดของ Position**
```python
# ถือว่า Position ทั้งหมดเป็น BUY
for pos in positions:
    # pos.type อาจเป็น SELL!
    pass
```

**วิธีแก้:** ตรวจสอบประเภทของ Position
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Position BUY: {pos.symbol}")
    else:  # SELL
        print(f"Position SELL: {pos.symbol}")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: กรองด้วยหลายเงื่อนไข**
```python
positions = await sugar.get_open_positions()

# ดึง Position ของคู่เงิน EUR ที่มีกำไรสูง
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"พบ Position EUR ขนาดใหญ่ที่มีกำไร {len(eur_profitable)} รายการ")
```

**เคล็ดลับที่ 2: จัดกลุ่มตาม Symbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# จัดกลุ่ม Position ตาม Symbol
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} Position, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**เคล็ดลับที่ 3: เรียงตามกำไร**

```python
positions = await sugar.get_open_positions()

# เรียงตามกำไรจากมากไปน้อย
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("ผลงานดีที่สุด:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 ดูเพิ่มเติม

- [get_position_by_ticket](get_position_by_ticket.md) — ดึง Position ที่ระบุ
- [get_positions_by_symbol](get_positions_by_symbol.md) - กรองตาม Symbol
- [count_open_positions](count_open_positions.md) — นับจำนวน Position
- [has_open_position](has_open_position.md) — ตรวจสอบว่ามี Position หรือไม่
