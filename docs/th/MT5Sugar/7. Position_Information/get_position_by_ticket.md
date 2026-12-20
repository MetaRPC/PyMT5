# ดึง Position ด้วย Ticket (`get_position_by_ticket`)

> **เมธอด Sugar:** คืน Position ที่ระบุด้วยหมายเลข ticket

**ข้อมูล API:**

* **เมธอด:** `sugar.get_position_by_ticket(ticket)`
* **ค่าที่คืน:** ออบเจ็กต์ position หรือ `None` หากไม่พบ
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ใช่ | - | หมายเลข ticket ของ Position ที่ต้องการค้นหา |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `PositionInfo \| None` | ออบเจ็กต์ position หากพบ และ `None` หากไม่พบ |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ค้นหา Position ด้วยหมายเลข ticket ที่ระบุ
- คืนข้อมูล Position ทั้งหมดหากพบ
- คืนค่า `None` หากไม่พบ Position
- ค้นหาจาก Position ที่เปิดอยู่ทั้งหมด

**พฤติกรรมหลัก:**

- คืนค่า None (ไม่เกิด exception) หากไม่พบ
- ค้นหาเฉพาะ Position ที่เปิดอยู่ ไม่รวม Position ที่ปิดแล้ว
- คืนรายการที่ตรงกันรายการแรก (ticket ไม่ซ้ำกัน)
- ออบเจ็กต์ Position ที่มีข้อมูลครบทุกฟิลด์

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_position_by_ticket()
    ↓ เรียกใช้
MT5Service.get_opened_orders(sort_mode=0)
    ↓ วนดูรายการใน position_infos
    ↓ ค้นหารายการที่มี ticket ตรงกัน
    ↓ ส่งคืน Position ที่พบ หรือ None
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_opened_orders()
2. Sugar วนดูรายการ position_infos
3. เปรียบเทียบ pos.ticket แต่ละรายการกับ ticket เป้าหมาย
4. คืนออบเจ็กต์ Position เมื่อพบรายการที่ตรงกัน
5. คืนค่า None หากไม่พบรายการที่ตรงกัน

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## ควรใช้เมื่อใด

**ใช้ `get_position_by_ticket()` เมื่อ:**

- ต้องการรายละเอียดของ Position ที่ระบุ
- มีหมายเลข ticket จาก operation ก่อนหน้า
- ต้องการตรวจสอบว่า Position ที่ระบุยังเปิดอยู่หรือไม่
- ต้องการติดตามการเทรดที่ระบุ

**ไม่ควรใช้เมื่อ:**

- ต้องการ Position ทั้งหมด (ใช้ `get_open_positions()`)
- ต้องการตรวจสอบเพียงว่ามี Position หรือไม่ (ใช้ `has_open_position()`)
- ต้องการ Position ตาม Symbol (ใช้ `get_positions_by_symbol()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ตรวจสอบสถานะ Position

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # เปิด Position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"เปิด Position แล้ว หมายเลข #{ticket}")

    # ภายหลัง: ดึงรายละเอียด Position
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"พบ Position:")
        print(f"  Symbol: {position.symbol}")
        print(f"  ปริมาณ: {position.volume}")
        print(f"  กำไร: ${position.profit:.2f}")
    else:
        print(f"ไม่พบ Position หมายเลข #{ticket} (อาจปิดไปแล้ว)")
```

### ตัวอย่างที่ 2: ติดตาม Position จนถึงเป้าหมาย

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # เปิด Position
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"กำลังติดตาม Position หมายเลข #{ticket} จนกำไรถึง ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Position ถูกปิดแล้ว (ถึง SL/TP หรือปิดด้วยตนเอง)")
            break

        print(f"กำไรปัจจุบัน: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("ถึงเป้าหมายแล้ว กำลังปิด Position")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### ตัวอย่างที่ 3: ตรวจสอบ Position หลายรายการ

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # เปิด Position หลายรายการ
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # ภายหลัง: ตรวจสอบว่ายังเปิดอยู่ทั้งหมดหรือไม่
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"ยังเปิดอยู่: {len(still_open)}")
    print(f"ปิดแล้ว: {len(closed)}")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ไม่ตรวจสอบค่า None**
```python
# ข้อผิดพลาด: โปรแกรมจะหยุดทำงานหาก Position ถูกปิดแล้ว
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # เกิด AttributeError เมื่อเป็น None
```

**วิธีแก้:** ตรวจสอบค่า None ทุกครั้ง
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("ไม่พบ Position")
```

**ปัญหาที่ 2: ใช้ ticket ไม่ถูกต้อง**
```python
# Ticket ที่ได้จากการวางคำสั่งซื้อขาย (Pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# ข้อผิดพลาด: ticket ของ Pending order ไม่ใช่ ticket ของ Position
position = await sugar.get_position_by_ticket(order_ticket)
# คืนค่า None จนกว่า คำสั่งจะถูกจับคู่
```

**วิธีแก้:** แยก ticket ของ Order ออกจาก ticket ของ Position
```python
# เมื่อ Limit order ถูกจับคู่ จะกลายเป็น Position ที่ใช้ ticket เดิม
order_ticket = await sugar.buy_limit(price=1.0840)

# รอให้ คำสั่ง ถูกจับคู่...
# จากนั้น คำสั่งจะกลายเป็น Position
position = await sugar.get_position_by_ticket(order_ticket)
```

**ปัญหาที่ 3: เรียกซ้ำถี่เกินไปใน loop**
```python
# ไม่มีประสิทธิภาพ: ดึง Position ทั้งหมดซ้ำ ๆ
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # ดึง Position ทั้งหมดในทุกรอบของ loop
    await asyncio.sleep(0.1)  # 10 ครั้งต่อวินาที!
```

**วิธีแก้:** กำหนดช่วงเวลาตรวจสอบซ้ำให้เหมาะสม
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # ทุก 5 วินาที
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: เก็บข้อมูล Position ไว้ใช้ซ้ำ**

```python
# หลีกเลี่ยงการค้นหาซ้ำ
position = await sugar.get_position_by_ticket(ticket)

if position:
    # ใช้ข้อมูลที่เก็บไว้สำหรับหลาย operation
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**เคล็ดลับที่ 2: ติดตาม Position ต่อเนื่องระหว่าง operation**
```python
# เปิดและติดตาม Position
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# หลังจากผ่านไประยะหนึ่ง
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"เคลื่อนจากราคาเข้า {pips_moved:.1f} pips")
```

**เคล็ดลับที่ 3: ตรวจ ticket หลายรายการเป็นชุด**

```python
async def check_tickets(sugar, tickets):
    """ตรวจสอบหลาย ticket อย่างมีประสิทธิภาพ"""
    # ดึง Position ทั้งหมด once
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # กรองข้อมูลในหน่วยความจำ
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# วิธีใช้งาน
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"พบ Position {len(positions)} รายการจากทั้งหมด {len(tickets)} รายการ")
```

---

## 📚 ดูเพิ่มเติม

- [get_open_positions](get_open_positions.md) — ดึง Position ทั้งหมด
- [get_positions_by_symbol](get_positions_by_symbol.md) - กรองตาม Symbol
- [has_open_position](has_open_position.md) — ตรวจสอบว่ามี Position หรือไม่
- [close_position](../6.%20Position_Management/close_position.md) — ปิด Position
