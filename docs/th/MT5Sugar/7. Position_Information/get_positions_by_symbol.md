# ดึง Position ตาม Symbol (`get_positions_by_symbol`)

> **เมธอด Sugar:** คืน Position ทั้งหมดของ Symbol ที่ระบุ

**ข้อมูล API:**

* **เมธอด:** `sugar.get_positions_by_symbol(symbol)`
* **ค่าที่คืน:** รายการ position ของ symbol ซึ่งอาจไม่มีรายการเลย
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ใช่ | - | Symbol ที่ใช้เทรด (เช่น "EURUSD") |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `list[PositionInfo]` | รายการ Position ของ Symbol ที่ระบุ (หากไม่มี จะเป็นรายการว่าง) |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- กรอง Position ที่เปิดอยู่ทั้งหมดตาม Symbol
- คืนรายการ Position ที่ตรงกัน
- คืน list ว่างหากไม่มีรายการที่ตรงกัน
- การจับคู่ชื่อ Symbol แยกตัวพิมพ์เล็กและใหญ่

**พฤติกรรมหลัก:**

- คืน list ซึ่งอาจว่างได้
- ชื่อ Symbol ต้องตรงกันทุกตัว
- รวมทั้ง Position BUY และ SELL
- รองรับหลาย Position ของ Symbol เดียวกัน

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_positions_by_symbol()
    ↓ เรียกใช้
MT5Service.get_opened_orders(sort_mode=0)
    ↓ กรองรายการ position_infos
    ↓ เลือก pos ที่ pos.symbol ตรงกับ symbol
    ↓ ส่งคืนรายการที่กรองแล้ว
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_opened_orders()
2. Sugar กรอง position_infos ตาม Symbol
3. คืนรายการ Position ที่ตรงกัน
4. คืน list ว่างหากไม่มีรายการที่ตรงกัน

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## ควรใช้เมื่อใด

**ใช้ `get_positions_by_symbol()` เมื่อ:**

- ต้องการจัดการ Position ของ Symbol ที่ระบุ
- ต้องการคำนวณความเสี่ยงของแต่ละ Symbol
- ต้องการปิด Position ทั้งหมดของ Symbol นั้น
- กำลังใช้กลยุทธ์ที่เน้น Symbol ใด Symbol หนึ่ง

**ไม่ควรใช้เมื่อ:**

- ต้องการ Position ทั้งหมด (ใช้ `get_open_positions()`)
- ต้องการเพียงจำนวน (ใช้ `count_open_positions(symbol)`)
- ต้องการตรวจสอบเพียงว่ามี Position หรือไม่ (ใช้ `has_open_position(symbol)`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ดึง Position ของ EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึง Position EURUSD ทั้งหมด
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("ไม่มี Position EURUSD")
    else:
        print(f"Position EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# EURUSD positions: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### ตัวอย่างที่ 2: ปิด Position ทั้งหมดของ Symbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # ดึง Position GBPUSD ทั้งหมด
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"กำลังปิด Position {len(positions)} จำนวน {symbol} รายการ...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"ปิดแล้ว #{pos.ticket}")

    print(f"ปิดแล้ว {closed}/{len(positions)} Position")
```

### ตัวอย่างที่ 3: วิเคราะห์ความเสี่ยงแยกตาม Symbol

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # คำนวณความเสี่ยงสุทธิ
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # คำนวณ P&L
        total_profit = sum(p.profit for p in positions)

        print(f"ความเสี่ยงของ {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  สุทธิ: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ตัวพิมพ์เล็กและใหญ่มีผล**
```python
# ข้อผิดพลาด: ตัวพิมพ์เล็กและใหญ่ของ Symbol มีผล
positions = await sugar.get_positions_by_symbol("eurusd")
# คืน [] หาก Symbol ของ Position เป็น "EURUSD"
```

**วิธีแก้:** ใช้ชื่อ Symbol ตัวพิมพ์ใหญ่
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# or
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**ปัญหาที่ 2: คิดว่า list จะไม่ว่าง**
```python
# ข้อผิดพลาด: โปรแกรมจะหยุดทำงานหากไม่มี Position
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError หากรายการว่าง
```

**วิธีแก้:** ตรวจสอบว่ารายการว่างหรือไม่
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("ไม่มี Position EURUSD")
```

**ปัญหาที่ 3: แก้ไขรายการระหว่างวนดูข้อมูล**
```python
# ข้อผิดพลาด: ปิด Position ระหว่างวนดูข้อมูล
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # list จะไม่อัปเดตระหว่างวนดูข้อมูล
```

**วิธีแก้:** รวบรวม ticket ไว้ก่อน
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: คำนวณ Position สุทธิ**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# คำนวณความเสี่ยงสุทธิ (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"LONG สุทธิ: {net} lots")
elif net < 0:
    print(f"SHORT สุทธิ: {abs(net)} lots")
else:
    print("ไม่มี Position สุทธิ (hedged)")
```

**เคล็ดลับที่ 2: ค้นหา Position ที่ใหญ่ที่สุด**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Position ที่ใหญ่ที่สุด: #{largest.ticket} ({largest.volume} lots)")
```

**เคล็ดลับที่ 3: ตรวจสอบทุก Symbol พร้อมกัน**
```python
async def analyze_all_symbols(sugar):
    """วิเคราะห์ exposure ของ Symbol ที่เทรดทั้งหมด"""
    all_positions = await sugar.get_open_positions()

    # จัดกลุ่มตาม Symbol
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} Position, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 ดูเพิ่มเติม

- [get_open_positions](get_open_positions.md) — ดึง Position ทั้งหมด
- [get_position_by_ticket](get_position_by_ticket.md) — ดึง Position ที่ระบุ
- [count_open_positions](count_open_positions.md) — นับจำนวนแยกตาม Symbol
- [get_profit_by_symbol](get_profit_by_symbol.md) — กำไรของ Symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — ปิด position ทั้งหมดของ symbol
